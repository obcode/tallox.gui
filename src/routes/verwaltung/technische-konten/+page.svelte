<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { enhance } from '#lib/enhance.ts';
	import { askBeforeLeave } from '#lib/saveOnLeave.ts';
	import { stackedTable } from '#lib/stackedTable.ts';
	import { describeScopes } from '#lib/scopes.ts';
	import {
		expiresIn,
		formatExpiry,
		formatMoment,
		neverExpires,
		STATUS_BADGE,
		STATUS_LABEL,
		tokenStatus
	} from '#lib/tokens.ts';
	import { exportRequest } from '#lib/serviceAccounts.ts';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	// The freshly minted secret lives in this variable alone, until the page is reloaded.
	const created = $derived(form && 'created' in form ? form.created : null);
	const refusal = $derived(form && 'message' in form ? form : null);
	const refusalFor = $derived(refusal && 'account' in refusal ? refusal.account : null);

	let copied = $state(false);
	async function copy(text: string) {
		await navigator.clipboard.writeText(text);
		copied = true;
		setTimeout(() => (copied = false), 3000);
	}

	// Where the other system sends its request: the token door of this installation, under the
	// address this page was opened at.
	const request = $derived(exportRequest(page.url.origin));
</script>

<div class="flex flex-col gap-4">
	<div>
		<h1 class="text-2xl font-semibold">Technische Konten</h1>
		<p class="text-base-content/80 text-sm">
			Für ein anderes System, das Daten aus Tallox abruft — etwa die Stundenplanung im ZPA, die den
			Stand eines Semesters übernimmt. Ein technisches Konto ist keine Person: Es kann sich nicht
			anmelden, hat keine Rollen und bekommt keine Mails. Seine Tokens lesen nur den Export (<code
				>zpaExport</code
			>) und sonst nichts: Bedarf und, nach der Veröffentlichung, die Zuteilungen; nie Wünsche oder
			SWS-Angaben aus dem Kollegium. Persönliche Tokens stehen unter
			<a class="link" href={resolve('/konto/tokens')}>Tokens</a>.
		</p>
	</div>

	{#if data.refused}
		<div class="border-base-300 bg-base-100 rounded-lg border p-4">
			<p class="text-base-content/90 text-sm">
				<span class="badge badge-error badge-sm align-middle">Nicht erlaubt</span>
				{data.refused.message}
			</p>
		</div>
	{:else}
		{#if created}
			<div class="border-success bg-base-100 flex flex-col gap-3 rounded-lg border-2 p-4">
				<div>
					<h2 class="flex items-center gap-2 font-medium">
						<span aria-hidden="true">🔑</span> Token angelegt: {created.token.description}
					</h2>
					<p class="text-base-content/90 text-sm">
						Jetzt kopieren und dem anderen System übergeben — das Token wird
						<strong>nicht wieder angezeigt</strong>. Tallox speichert davon nur eine Prüfsumme.
						Verloren? Dann hier widerrufen und ein neues anlegen.
					</p>
				</div>
				<div class="flex flex-col gap-2 sm:flex-row">
					<input
						class="input input-bordered w-full font-mono text-sm"
						value={created.secret}
						readonly
						aria-label="Neues Token"
						onfocus={(event) => event.currentTarget.select()}
					/>
					<button class="btn btn-primary" onclick={() => copy(created.secret)}>
						{copied ? 'Kopiert' : 'Kopieren'}
					</button>
				</div>
			</div>
		{/if}

		{#if refusal && !refusalFor}
			<div class="border-base-300 bg-base-100 rounded-lg border p-4">
				<p class="text-base-content/90 text-sm">
					<span class="badge badge-error badge-sm align-middle">Fehlgeschlagen</span>
					{refusal.message}
				</p>
			</div>
		{/if}

		{#each data.accounts as account (account.id)}
			<section class="border-base-300 bg-base-100 flex flex-col gap-3 rounded-lg border p-4">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<h2 class="flex flex-wrap items-center gap-2 font-medium">
						<span aria-hidden="true">🤖</span>
						{account.name}
						{#if account.active}
							<span class="badge badge-success badge-sm">aktiv</span>
						{:else}
							<span class="badge badge-warning badge-sm">abgeschaltet</span>
						{/if}
					</h2>
					<form method="POST" action="?/setActive" use:enhance>
						<input type="hidden" name="id" value={account.id} />
						<input type="hidden" name="active" value={account.active ? 'no' : 'yes'} />
						<button class="btn btn-ghost btn-sm">
							{account.active ? 'Abschalten' : 'Wieder einschalten'}
						</button>
					</form>
				</div>
				{#if !account.active}
					<p class="text-base-content/80 text-sm">
						Abgeschaltet: Keines seiner Tokens funktioniert. Wieder eingeschaltet gelten die, die
						weder abgelaufen noch widerrufen sind.
					</p>
				{/if}

				{#if refusal && refusalFor === account.id}
					<p class="text-base-content/90 text-sm">
						<span class="badge badge-error badge-sm align-middle">Fehlgeschlagen</span>
						{refusal.message}
					</p>
				{/if}

				<form
					method="POST"
					action="?/createToken"
					use:askBeforeLeave={{ label: `Token für ${account.name}`, canSave: false }}
					class="flex flex-col gap-3 sm:flex-row"
				>
					<input type="hidden" name="account" value={account.id} />
					<label class="flex flex-1 flex-col gap-1">
						<span class="text-base-content/90 text-sm">Neues Token — wo wird es benutzt?</span>
						<input
							class="input input-bordered w-full"
							name="description"
							required
							maxlength="200"
							placeholder="z. B. Testsystem oder Betrieb"
						/>
					</label>
					<label class="flex flex-col gap-1 sm:w-48">
						<span class="text-base-content/90 text-sm">Gültig für (Tage)</span>
						<input
							class="input input-bordered w-full"
							name="expiresInDays"
							type="number"
							min="1"
							max="365"
							placeholder="unbefristet"
						/>
						<span class="text-base-content/80 text-xs"
							>Leer lassen: unbefristet. Sonst 1 bis 365.</span
						>
					</label>
					<button class="btn btn-primary self-end">Token anlegen</button>
				</form>

				{#if account.tokens.length === 0}
					<p class="text-base-content/80 text-sm">Noch kein Token.</p>
				{:else}
					<div class="overflow-x-auto">
						<table class="table-zebra table min-w-[40rem] text-sm table-stack" use:stackedTable>
							<thead>
								<tr>
									<th>Beschreibung</th>
									<th>Reichweite</th>
									<th>Status</th>
									<th>Läuft ab</th>
									<th>Zuletzt benutzt</th>
									<th><span class="sr-only">Aktion</span></th>
								</tr>
							</thead>
							<tbody>
								{#each account.tokens as token (token.id)}
									{@const status = tokenStatus(token)}
									<tr>
										<td>
											<div>{token.description}</div>
											<div class="text-base-content/80 font-mono text-xs">{token.id}</div>
										</td>
										<td class="text-base-content/90">{describeScopes(token.scopes)}</td>
										<td>
											<span class="badge badge-sm {STATUS_BADGE[status]}"
												>{STATUS_LABEL[status]}</span
											>
										</td>
										<td class="whitespace-nowrap">
											{formatExpiry(token.expiresAt)}
											{#if status === 'active' && !neverExpires(token.expiresAt)}
												<div class="text-base-content/80 text-xs">{expiresIn(token.expiresAt)}</div>
											{/if}
										</td>
										<td class="whitespace-nowrap">{formatMoment(token.lastUsedAt)}</td>
										<td>
											{#if status !== 'revoked'}
												<form method="POST" action="?/revoke" use:enhance>
													<input type="hidden" name="id" value={token.id} />
													<button class="btn btn-ghost btn-xs">Widerrufen</button>
												</form>
											{/if}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			</section>
		{/each}

		<div class="border-base-300 bg-base-100 rounded-lg border p-4">
			<h2 class="mb-2 flex items-center gap-2 font-medium">
				<span aria-hidden="true">➕</span> Neues technisches Konto
			</h2>
			<form
				method="POST"
				action="?/createAccount"
				use:askBeforeLeave={{ label: 'Neues technisches Konto' }}
				class="flex flex-col gap-3 sm:flex-row"
			>
				<label class="flex flex-1 flex-col gap-1">
					<span class="text-base-content/90 text-sm">Wofür?</span>
					<input
						class="input input-bordered w-full"
						name="name"
						required
						maxlength="200"
						placeholder="z. B. ZPA Stundenplanung"
						value={refusal && 'name' in refusal ? refusal.name : ''}
					/>
				</label>
				<button class="btn btn-primary self-end">Anlegen</button>
			</form>
		</div>

		<div class="border-base-300 bg-base-100 flex flex-col gap-2 rounded-lg border p-4">
			<h2 class="flex items-center gap-2 font-medium">
				<span aria-hidden="true">📨</span> So ruft das andere System ab
			</h2>
			<p class="text-base-content/80 text-sm">
				Eine Anfrage je Semester an die Token-Schnittstelle, mit dem Token im Kopf. Die Antwort
				enthält unter <code>data.zpaExport</code> genau das Dokument, das sonst als Datei übergeben
				wird (Format <code>tallox-zpa-export</code>, Version 1). Bereit zur Übernahme ist ein
				Studiengang, wenn er „Review fertig“ gemeldet hat und die Zuteilung veröffentlicht ist; bis
				zum Semesterende bleibt alles änderbar.
			</p>
			<pre class="bg-base-200 overflow-x-auto rounded p-3 text-xs"><code>{request}</code></pre>
			<div>
				<button class="btn btn-ghost btn-sm" onclick={() => copy(request)}>Anfrage kopieren</button>
			</div>
		</div>
	{/if}
</div>
