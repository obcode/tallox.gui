import { fail } from '@sveltejs/kit';
import { graphql } from '#lib/gql/__generated__/index.ts';
import { backendRequest } from '#lib/server/backend.ts';
import { toRefusal } from '#lib/server/graphqlError.ts';
import type { Actions, PageServerLoad } from './$types';

/**
 * Service accounts: other systems that fetch exports from Tallox with a token of their own — the
 * ZPA's timetabling, taking a semester's plan over (2026-12-10).
 *
 * Every field here is `@interactiveOnly` and ADMIN in the backend, which is the whole gate: this
 * page only shows what `serviceAccounts` answers. What a service account's token may reach — the
 * export and nothing else — is decided there too, and is stated here rather than chosen: there is
 * no scope dialog, because there is nothing to choose.
 */

const ServiceAccounts = graphql(`
	query ServiceAccounts {
		serviceAccounts {
			id
			name
			active
			createdAt
			tokens {
				id
				description
				createdAt
				expiresAt
				lastUsedAt
				revokedAt
				scopes
				fullReach
			}
		}
	}
`);

const CreateServiceAccount = graphql(`
	mutation CreateServiceAccount($name: String!) {
		createServiceAccount(name: $name) {
			id
		}
	}
`);

const CreateServiceAccountToken = graphql(`
	mutation CreateServiceAccountToken($account: ID!, $description: String!, $expiresInDays: Int) {
		createServiceAccountToken(
			account: $account
			description: $description
			expiresInDays: $expiresInDays
		) {
			secret
			token {
				id
				description
			}
		}
	}
`);

const SetServiceAccountActive = graphql(`
	mutation SetServiceAccountActive($id: ID!, $active: Boolean!) {
		setServiceAccountActive(id: $id, active: $active) {
			id
			active
		}
	}
`);

const RevokeServiceAccountToken = graphql(`
	mutation RevokeServiceAccountToken($id: ID!) {
		revokeServiceAccountToken(id: $id) {
			id
		}
	}
`);

/**
 * `serviceAccounts` is nullable: through a token it answers `null`. This page runs through the
 * browser door; a refusal (not an administrator) is shown as such rather than as an empty list.
 */
export const load: PageServerLoad = async () => {
	try {
		const data = await backendRequest(ServiceAccounts);
		return { accounts: data.serviceAccounts ?? [], refused: null };
	} catch (error) {
		return { accounts: [], refused: toRefusal(error) };
	}
};

export const actions: Actions = {
	createAccount: async ({ request }) => {
		const form = await request.formData();
		const name = String(form.get('name') ?? '');
		try {
			await backendRequest(CreateServiceAccount, { name });
			return { accountCreated: name.trim() };
		} catch (error) {
			return fail(400, { ...toRefusal(error), name });
		}
	},

	createToken: async ({ request }) => {
		const form = await request.formData();
		const account = String(form.get('account') ?? '');
		const description = String(form.get('description') ?? '');
		const rawDays = String(form.get('expiresInDays') ?? '').trim();

		// The lifetime is the backend's rule (365 days, at most 365); here only a field is read.
		const expiresInDays = rawDays === '' ? null : Number(rawDays);
		if (expiresInDays !== null && !Number.isInteger(expiresInDays)) {
			return fail(400, {
				code: 'TOKEN_LIFETIME_OUT_OF_RANGE',
				message: 'Bitte eine ganze Zahl von Tagen angeben.',
				generic: false,
				account
			});
		}

		try {
			const data = await backendRequest(CreateServiceAccountToken, {
				account,
				description,
				expiresInDays
			});
			// The secret exists in this response and nowhere else — not in a cookie, not in the log.
			return { created: data.createServiceAccountToken, account };
		} catch (error) {
			return fail(400, { ...toRefusal(error), account });
		}
	},

	setActive: async ({ request }) => {
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		const active = form.get('active') === 'yes';
		try {
			await backendRequest(SetServiceAccountActive, { id, active });
			return { switched: id };
		} catch (error) {
			return fail(400, toRefusal(error));
		}
	},

	revoke: async ({ request }) => {
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		try {
			await backendRequest(RevokeServiceAccountToken, { id });
			return { revoked: id };
		} catch (error) {
			return fail(400, toRefusal(error));
		}
	}
};
