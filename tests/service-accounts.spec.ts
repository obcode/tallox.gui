import { test, expect, PERSONAS, gotoRendered } from './fixtures';

/**
 * Service accounts, against the real stack: the administrator creates one in the browser, mints
 * its token, and the token then reaches the export through the token door — and nothing else.
 * Only the whole chain shows that: the page, the identity relay, the mutation, the hashing, and
 * the scope check of a caller that is not a person.
 */
const endpoint = `${process.env.TALLOX_SERVER?.replace('/query', '') ?? 'http://localhost:8080'}/api/graphql`;

test.describe('Technische Konten', () => {
	test('an administrator hands another system a token that reads the export only', async ({
		asPersona,
		checkA11y
	}) => {
		const page = await asPersona(PERSONAS.sechs);
		await gotoRendered(page, '/verwaltung/technische-konten');
		await checkA11y(page);

		const name = `ZPA E2E ${Date.now()}`;
		await page.getByLabel('Wofür?').fill(name);
		await page.getByRole('button', { name: 'Anlegen', exact: true }).click();

		const account = page.locator('section', { hasText: name });
		await expect(account).toBeVisible();
		await account.getByLabel('Neues Token — wo wird es benutzt?').fill('Testsystem');
		await account.getByRole('button', { name: 'Token anlegen' }).click();

		const secret = await page.getByLabel('Neues Token', { exact: true }).inputValue();
		expect(secret).toMatch(/^tallox_/);

		const ask = (query: string, variables: Record<string, unknown> = {}) =>
			page.request.post(endpoint, {
				headers: { Authorization: `Bearer ${secret}` },
				data: { query, variables }
			});

		const exported = await (
			await ask('query($s: String!) { zpaExport(semester: $s) }', { s: '2027-SS' })
		).json();
		expect(exported.errors).toBeUndefined();
		expect(exported.data.zpaExport).toMatchObject({ format: 'tallox-zpa-export', version: 1 });

		// Not even the caller's own profile: a service account is not a person.
		const me = await (await ask('{ me { mail } }')).json();
		expect(me.errors?.[0]?.extensions?.code).toBe('INSUFFICIENT_SCOPE');

		// Revoked, it stops at once.
		await gotoRendered(page, '/verwaltung/technische-konten');
		await expect(page.getByLabel('Neues Token', { exact: true })).toHaveCount(0);
		// No days given, no end: the list says so instead of showing the year 9999.
		await expect(
			page.locator('section', { hasText: name }).getByRole('cell', { name: 'unbefristet' })
		).toBeVisible();
		await page
			.locator('section', { hasText: name })
			.getByRole('button', { name: 'Widerrufen' })
			.click();
		await expect(
			page.locator('section', { hasText: name }).getByRole('button', { name: 'Widerrufen' })
		).toHaveCount(0);
		const after = await ask('query($s: String!) { zpaExport(semester: $s) }', { s: '2027-SS' });
		expect(after.status()).toBe(401);
	});

	test('nobody but an administrator administers them', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.zwei);
		await gotoRendered(page, '/verwaltung/technische-konten');
		await expect(page.getByText('Nicht erlaubt')).toBeVisible();
		await expect(page.getByRole('button', { name: 'Token anlegen' })).toHaveCount(0);
	});
});
