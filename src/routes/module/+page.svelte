<script lang="ts">
	import { stackedTable } from '#lib/stackedTable.ts';
	import { resolve } from '$app/paths';
	import {
		ALL_DEGREES,
		COURSE_TYPE_LABELS,
		DEGREE_LABELS,
		DUTY_LABELS,
		basketLabel,
		FREQUENCY_LABELS,
		PROGRAMME_STATUS_LABELS,
		componentSummary,
		contactHoursLabel,
		dutyBadge,
		degreeParam,
		filingGroupsFor,
		filterGroupOptions,
		mayFileModules,
		mayRefileModule,
		mayWriteModuleSplit,
		moduleName,
		PBLV_HINT,
		spoLabel
	} from '#lib/catalogue.ts';
	import HandbookLink from '#lib/components/HandbookLink.svelte';
	import SortHeader from '#lib/components/SortHeader.svelte';
	import { askBeforeLeave } from '#lib/saveOnLeave.ts';
	import { hasAnyRole } from '#lib/roles.ts';
	import { nextSort, sortRows, type SortState } from '#lib/sorting.ts';
	import type { ActionData, PageData } from './$types';

	type ModuleSortKey = 'name' | 'home' | 'group' | 'responsible' | 'frequency';
	type CatalogueModule = PageData['modules'][number];
	let moduleSort = $state<SortState<ModuleSortKey>>(null);
	const onModuleSort = (key: ModuleSortKey) => (moduleSort = nextSort(moduleSort, key));
	const moduleKeys = {
		name: (m: CatalogueModule) => moduleName(m),
		home: (m: CatalogueModule) => m.homeProgramme.code,
		group: (m: CatalogueModule) => m.subjectGroup?.name,
		responsible: (m: CatalogueModule) => m.responsible?.sortName,
		frequency: (m: CatalogueModule) => FREQUENCY_LABELS[m.frequency]
	};

	let { data, form }: { data: PageData; form: ActionData } = $props();

	// Cosmetic, like every role check in this application — the backend refuses the mutation
	// anyway, and it refuses it on the token path too. Worth doing so that a lecturer is not shown
	// a column of checkboxes whose button always fails.
	//
	// An administrator and the dean's office file across every group. A subject group lead files
	// into the groups she leads: she pulls in modules that are in no group and releases her own.
	const roles = $derived(data.session?.effectiveRoles ?? []);
	const mayAssign = $derived(mayFileModules(roles, data.led));
	const asLead = $derived(!hasAnyRole(roles, ['ADMIN', 'DEANS_OFFICE']));

	const refusal = $derived(form && 'message' in form ? form : null);
	const assigned = $derived(form && 'assigned' in form ? form.assigned : null);

	// The versions of the regulations belonging to the programme currently filtered by. The SPO
	// filter is meaningless without one, so it only appears once a programme has been chosen.
	const spos = $derived(data.programmes.find((p) => p.code === data.filter.programme)?.spos ?? []);

	// How many of the listed modules are the programme's own without counting in any of its
	// regulations. Twenty-six active modules of the real catalogue are in that state, and
	// somebody who does not know it reads the list as incomplete.
	const onlyAtHome = $derived(
		data.filter.programme === '' ? 0 : data.modules.filter((m) => !m.inCatalogue).length
	);

	const withoutSplit = $derived(data.modules.filter((m) => m.components.length === 0).length);

	// The groups offered for assignment. Retired ones are left out — a wound-up group is not
	// somewhere to put a module — but a module already sitting in one still renders as such,
	// which is what the `active` flag on the reference is for.
	const assignableGroups = $derived(
		filingGroupsFor(
			roles,
			data.subjectGroups.filter((g) => g.active),
			data.led
		)
	);

	// The groups the filter offers: every active one. Not `assignableGroups` — reading a group's
	// modules is not filing into it, and that list is empty for anybody who files nothing.
	const filterGroups = $derived(filterGroupOptions(data.subjectGroups, data.filter.subjectGroup));

	// Which programmes the degree filter leaves out because nobody has recorded theirs.
	const withoutDegree = $derived(
		data.filter.degree === ''
			? []
			: data.programmes.filter((p) => p.planningStatus === 'PLANNED' && !p.degree)
	);

	// The number of columns, so that the empty row spans the table however it is configured.
	const columnCount = $derived(7 + (data.filter.programme !== '' ? 1 : 0) + (mayAssign ? 1 : 0));
</script>

<div class="flex flex-col gap-4">
	<div>
		<h1 class="text-2xl font-semibold">Modulkatalog</h1>
		<p class="text-base-content/80 max-w-3xl text-sm">
			Die Module, wie das ZPA sie führt. Geplant werden nicht Module, sondern Instanzen — hier
			steht, woraus sich Instanzen bilden lassen.
		</p>
		<p class="text-base-content/80 mt-2 max-w-3xl text-sm">
			<strong>Die SWS-Aufteilung steht nicht im ZPA.</strong> Das ZPA nennt eine Zahl je Modul („4 SWS“)
			und beschreibt die Lehrform als Fließtext; ob das zwei Stunden Vorlesung und zwei Stunden Praktikum
			sind oder drei und eine, weiß nur die Fakultät. Deshalb wird die Aufteilung hier in Tallox eingetragen.
		</p>
		<p class="text-base-content/80 mt-2 max-w-3xl text-sm">
			<strong>Einmal je Modul, nicht jedes Semester neu.</strong> Sie ist eine Eigenschaft des
			Moduls und bleibt stehen — auch über SPO-Wechsel hinweg. Aus ihr entstehen beim Anmelden des
			Bedarfs die Teile einer Instanz; wie viele Praktikumsgruppen ein Zug bekommt, ist dann eine
			Entscheidung je Semester und steht beim <a class="link" href={resolve('/bedarf')}>Bedarf</a>.
			Der Import fasst die Aufteilung nie an.
		</p>
		<p class="text-base-content/80 mt-2 max-w-3xl text-sm">
			<strong>Jedes Modul gehört genau einer Fachgruppe</strong> — oder noch keiner. Die Zuordnung
			trifft die Administration hier stapelweise oder auf der Modulseite einzeln; umhängen
			verschiebt, ein Modul ist nie in zwei Gruppen. Die Leitung einer Fachgruppe nimmt Module ohne
			Fachgruppe in ihre auf und gibt eigene frei, das Dekanat hängt wie die Administration über
			alle Gruppen um. An ihr hängt, wer die Instanzen des Moduls besetzt. Die Gruppen selbst, ihre
			Leitung und Mitglieder stehen unter
			<a class="link" href={resolve('/verwaltung/fachgruppen')}>Fachgruppen</a>.
		</p>
	</div>

	<form
		method="GET"
		class="border-base-300 bg-base-100 flex flex-wrap items-end gap-3 rounded-lg border p-4"
	>
		<label class="form-control">
			<span class="label-text text-sm">Studiengang</span>
			<select name="studiengang" class="select select-bordered select-sm">
				<option value="">alle</option>
				<!--
					Including the ones the faculty does not plan, and marked: this is the catalogue, and
					their modules are still taught. What cannot be planned for is said by the demand
					page — there they are not even offered.
				-->
				{#each data.programmes as programme (programme.code)}
					<option value={programme.code} selected={programme.code === data.filter.programme}>
						{programme.code}{programme.title ? ` — ${programme.title}` : ''}{programme.active
							? ''
							: ' (ohne SPO)'}{programme.degree
							? ` · ${DEGREE_LABELS[programme.degree]}`
							: ''}{programme.planningStatus === 'PLANNED'
							? ''
							: ` (${PROGRAMME_STATUS_LABELS[programme.planningStatus]})`}
					</option>
				{/each}
			</select>
		</label>

		<label class="form-control">
			<span class="label-text text-sm">Abschluss</span>
			<select name="abschluss" aria-label="Abschluss" class="select select-bordered select-sm">
				<option value="">alle</option>
				{#each ALL_DEGREES as degree (degree)}
					<option value={degreeParam(degree)} selected={data.filter.degree === degreeParam(degree)}>
						{DEGREE_LABELS[degree]}
					</option>
				{/each}
			</select>
		</label>

		{#if spos.length > 0}
			<label class="form-control">
				<span class="label-text text-sm">Prüfungsordnung</span>
				<select name="spo" class="select select-bordered select-sm">
					<!-- No default, deliberately: unfiltered is the union over all versions.
					     A module that has dropped out of the newest one is still taught to the
					     students of the older ones. -->
					<option value="">alle Fassungen</option>
					{#each spos as spo (spo.id)}
						<option value={spo.id} selected={spo.id === data.filter.spo}>{spoLabel(spo)}</option>
					{/each}
				</select>
			</label>
		{/if}

		<label class="form-control">
			<span class="label-text text-sm">Turnus</span>
			<select name="turnus" class="select select-bordered select-sm">
				<option value="">alle</option>
				<option value="WS" selected={data.filter.term === 'WS'}>passt ins Wintersemester</option>
				<option value="SS" selected={data.filter.term === 'SS'}>passt ins Sommersemester</option>
			</select>
		</label>

		{#if data.filter.programme !== ''}
			<label class="form-control">
				<span class="label-text text-sm">Art</span>
				<!-- As on the demand page: without `aria-label` the accessible name of a wrapping
				     label is its entire text content, i.e. the option list itself. -->
				<select name="art" aria-label="Art" class="select select-bordered select-sm">
					<option value="">alle</option>
					<option value="COMPULSORY" selected={data.filter.duty === 'COMPULSORY'}>Pflicht</option>
					<option value="ELECTIVE" selected={data.filter.duty === 'ELECTIVE'}>Wahlpflicht</option>
					<option value="MIXED" selected={data.filter.duty === 'MIXED'}>uneinheitlich</option>
				</select>
			</label>
		{/if}

		<label class="form-control">
			<span class="label-text text-sm">Suchen</span>
			<input
				name="q"
				type="search"
				value={data.filter.search}
				placeholder="Name oder Modulcode"
				class="input input-bordered input-sm"
			/>
		</label>

		<label class="flex items-center gap-2 pb-1 text-sm">
			<input
				name="ohne-aufteilung"
				type="checkbox"
				value="1"
				checked={data.filter.withoutComponents}
				class="checkbox checkbox-sm"
			/>
			ohne SWS-Aufteilung
		</label>

		<label class="flex items-center gap-2 pb-1 text-sm">
			<input
				name="ohne-fachgruppe"
				type="checkbox"
				value="1"
				checked={data.filter.withoutSubjectGroup}
				class="checkbox checkbox-sm"
			/>
			ohne Fachgruppe
		</label>

		<label class="flex items-center gap-2 pb-1 text-sm" title={PBLV_HINT}>
			<input
				name="pblv"
				type="checkbox"
				value="1"
				checked={data.filter.onlyProjectBased}
				class="checkbox checkbox-sm"
			/>
			nur PBLV
		</label>

		<label class="form-control">
			<span class="label-text text-sm">Fachgruppe</span>
			<select name="fachgruppe" class="select select-bordered select-sm">
				<option value="" selected={data.filter.subjectGroup === ''}>alle</option>
				{#each filterGroups as group (group.id)}
					<option value={group.id} selected={data.filter.subjectGroup === group.id}>
						{group.name}
					</option>
				{/each}
			</select>
		</label>

		<label class="flex items-center gap-2 pb-1 text-sm">
			<input
				name="inaktiv"
				type="checkbox"
				value="1"
				checked={data.filter.includeInactive}
				class="checkbox checkbox-sm"
			/>
			zurückgezogene und stillgelegte anzeigen
		</label>

		<button type="submit" class="btn btn-sm">Anwenden</button>
	</form>

	{#if withoutDegree.length > 0}
		<p class="text-base-content/80 text-sm">
			<span class="badge badge-warning badge-sm align-middle">Abschluss fehlt</span>
			Ohne eingetragenen Abschluss und deshalb nicht im Filter:
			{withoutDegree.map((p) => p.code).join(', ')}. Den Abschluss trägt das Dekanat unter
			<a class="link" href={resolve('/verwaltung/studiengaenge')}>Studiengänge</a> ein.
		</p>
	{/if}

	<div class="text-base-content/80 flex flex-wrap gap-x-4 gap-y-1 text-sm">
		<span>{data.modules.length} Module</span>
		{#if withoutSplit > 0}
			<span>
				<span class="badge badge-warning badge-sm align-middle">{withoutSplit}</span>
				ohne SWS-Aufteilung — daraus lässt sich noch keine Instanz bilden
			</span>
		{/if}
		{#if data.modulesWithoutSubjectGroup > 0}
			<span>
				<span class="badge badge-warning badge-sm align-middle">
					{data.modulesWithoutSubjectGroup}
				</span>
				Module im Katalog ohne Fachgruppe
			</span>
		{/if}
		{#if onlyAtHome > 0}
			<span>
				{onlyAtHome} davon gehören dem Studiengang, stehen aber in keiner seiner Prüfungsordnungen
			</span>
		{/if}
	</div>

	{#if refusal}
		<div class="border-base-300 bg-base-100 rounded-lg border p-4">
			<p class="text-base-content/90 text-sm">
				<span class="badge badge-error badge-sm align-middle">Nicht gespeichert</span>
				{refusal.message}
			</p>
		</div>
	{/if}

	{#if assigned}
		<div class="border-base-300 bg-base-100 rounded-lg border p-4">
			<p class="text-base-content/90 text-sm">
				<!--
					Zero is reported too. „Nichts passiert“ and „hat nicht geklappt“ are otherwise the
					same thing to the person who pressed the button.
				-->
				{assigned.modulesAssigned}
				{assigned.modulesAssigned === 1 ? 'Modul' : 'Module'}
				{#if assigned.subjectGroup}
					nach {assigned.subjectGroup.name} verschoben.
				{:else}
					aus ihrer Fachgruppe genommen.
				{/if}
				Es fehlen noch {assigned.modulesWithoutSubjectGroup}.
			</p>
		</div>
	{/if}

	<!--
		Ticked modules are a selection, not a state — sending them is the decision the button
		stands for, and the target is whatever the drop-down happens to show. So leaving with some
		ticked asks, and the dialog does not offer to send them.
	-->
	<form
		method="POST"
		action="?/assignSubjectGroup"
		use:askBeforeLeave={{ label: 'Ausgewählte Module, noch nicht zugeordnet', canSave: false }}
	>
		{#if mayAssign}
			<!--
				Above the table and not below it. With 500 rows the checkboxes are at the very top, and
				a control panel that only becomes visible after scrolling explains them to nobody —
				then the column is a way to tick things with no recognisable purpose.
			-->
			<div
				class="border-base-300 bg-base-100 mb-2 flex flex-wrap items-end gap-2 rounded-lg border p-4"
			>
				<label class="form-control">
					<span class="label-text text-sm">Ausgewählte Module zuordnen zu</span>
					<select name="subjectGroup" class="select select-bordered select-sm">
						{#each assignableGroups as group (group.id)}
							<option value={group.id}>{group.name}</option>
						{/each}
						<option value="">
							{asLead ? '— keiner Fachgruppe (freigeben) —' : '— keiner Fachgruppe —'}
						</option>
					</select>
				</label>
				<button type="submit" class="btn btn-sm btn-primary">Zuordnen</button>
				{#if asLead}
					<!--
						Both ends of a move have to be within reach: taking in what is in no subject group,
						releasing what is in one's own. Modules of other subject groups are therefore not
						tickable — a batch that contained one of them would be rejected as a
						whole.
					-->
					<p class="text-base-content/80 w-full max-w-3xl text-sm">
						Als Fachgruppenleitung kannst Du Module <strong>ohne Fachgruppe</strong> in eine Deiner
						Fachgruppen aufnehmen und Module Deiner Fachgruppe wieder <strong>freigeben</strong>.
						Module anderer Fachgruppen lassen sich nicht ankreuzen; freigeben kann sie nur deren
						Leitung. Die noch offenen findest Du mit dem Filter „ohne Fachgruppe“.
					</p>
				{/if}
				<p class="text-base-content/80 w-full text-sm">
					In der ersten Spalte lassen sich mehrere Module ankreuzen und gemeinsam einer Fachgruppe
					zuordnen — der Katalog hat rund 500 Einträge, und einzeln wäre das keine Aufgabe, die
					jemand zu Ende bringt.
				</p>
				{#if !asLead}
					<p class="text-base-content/80 w-full text-sm">
						Ein Modul gehört zu genau einer Fachgruppe. Ein bereits zugeordnetes wird
						<strong>verschoben</strong>, in einem Schritt — es gibt keinen Moment, in dem es zu
						keiner gehört. Fachgruppen werden in der
						<a class="link" href={resolve('/verwaltung/fachgruppen')}>Verwaltung</a> angelegt.
					</p>
				{/if}
			</div>
		{/if}
		<div class="border-base-300 bg-base-100 overflow-x-auto rounded-lg border">
			<table class="table table-sm table-stack" use:stackedTable>
				<thead>
					<tr>
						{#if mayAssign}
							<!--
								Visibly labelled, not sr-only. A column of checkboxes without a heading is a
								control whose purpose one has to guess.
							-->
							<th>Auswahl</th>
						{/if}
						<SortHeader label="Modul" key="name" sort={moduleSort} onsort={onModuleSort} />
						<SortHeader label="Heimat" key="home" sort={moduleSort} onsort={onModuleSort} />
						<SortHeader label="Fachgruppe" key="group" sort={moduleSort} onsort={onModuleSort} />
						{#if data.filter.programme !== ''}
							<th>Art</th>
						{/if}
						<SortHeader
							label="Verantwortlich"
							key="responsible"
							sort={moduleSort}
							onsort={onModuleSort}
						/>
						<SortHeader label="Turnus" key="frequency" sort={moduleSort} onsort={onModuleSort} />
						<th>Lehrform</th>
						<th>SWS-Aufteilung</th>
					</tr>
				</thead>
				<tbody>
					{#each sortRows(data.modules, moduleSort, moduleKeys) as module (module.id)}
						<tr>
							{#if mayAssign}
								{@const filable = mayRefileModule(roles, data.led, module.subjectGroup?.id)}
								<td>
									<input
										type="checkbox"
										name="moduleId"
										value={module.id}
										disabled={!filable}
										title={filable ? undefined : 'Gehört zu einer Fachgruppe, die Du nicht leitest'}
										aria-label="{moduleName(module)} auswählen"
										class="checkbox checkbox-sm"
									/>
								</td>
							{/if}
							<td>
								<a class="link font-medium" href={resolve('/module/[id]', { id: module.id })}>
									{moduleName(module)}
								</a>
								<HandbookLink {module} compact />
								<!-- "zurückgezogen" is the ZPA's statement; a course of the faculty's own was
								     taken out of the lists by the faculty itself. -->
								{#if !module.active}
									<span class="badge badge-ghost badge-sm ml-1">
										{module.source === 'LOCAL' ? 'stillgelegt' : 'zurückgezogen'}
									</span>
								{/if}
							</td>
							<td>
								{module.homeProgramme.code}
								{#if data.filter.programme !== '' && !module.inCatalogue}
									<span
										class="badge badge-ghost badge-sm ml-1"
										title="Gehört diesem Studiengang, steht aber in keiner seiner Prüfungsordnungen"
									>
										nur Heimat
									</span>
								{/if}
							</td>
							<td class="text-base-content/90">
								{#if module.subjectGroup}
									<span>{module.subjectGroup.name}</span>
									{#if !module.subjectGroup.active}
										<span class="badge badge-ghost badge-sm ml-1">stillgelegt</span>
									{/if}
								{:else}
									<span class="badge badge-warning badge-sm">fehlt</span>
								{/if}
							</td>
							{#if data.filter.programme !== ''}
								<td>
									{#if module.dutyStatus}
										<span class={dutyBadge(module.dutyStatus)}>
											{DUTY_LABELS[module.dutyStatus]}
										</span>
										{#if module.projectBased}
											<span class="badge badge-secondary badge-sm" title="wird zuletzt vergeben">
												PBLV
											</span>
										{/if}
										{#if basketLabel(module.dutyStatus, module.baskets)}
											<span class="text-base-content/80 block text-xs">
												{basketLabel(module.dutyStatus, module.baskets)}
											</span>
										{/if}
									{:else}
										<span class="text-base-content/80">—</span>
									{/if}
								</td>
							{/if}
							<td class="text-base-content/90">
								{#if module.responsible}
									{module.responsible.sortName}
								{:else}
									<!--
									About one module in thirty. Two reasons, which are not told apart here: the ZPA
									names a placeholder instead of a person, or an address that is not in the list of
									teachers. Both are shown on the import page.
								-->
									<span class="text-base-content/80">—</span>
								{/if}
							</td>
							<td class="text-base-content/90">{FREQUENCY_LABELS[module.frequency]}</td>
							<td class="text-base-content/90">
								{COURSE_TYPE_LABELS[module.courseType]}
								{#if module.contactHoursPerWeek != null}
									<span class="text-base-content/80">
										, {contactHoursLabel(module.contactHoursPerWeek, module.semesterSpan)}
									</span>
								{/if}
							</td>
							<td>
								{#if module.components.length > 0}
									<span class="text-base-content/90">{componentSummary(module.components)}</span>
								{:else if mayWriteModuleSplit(roles, data.myProgrammes, data.led, module)}
									<!--
									A badge, not a text colour. `link-warning` on `base-100` reaches 1.35:1 and is
									simply not readable on the light themes — daisyUI pairs the semantic colours with
									their `*-content` only as a background.
								-->
									<a class="link" href={resolve('/module/[id]', { id: module.id })}>
										<span class="badge badge-warning badge-sm">fehlt</span>
										<span class="ml-1">eintragen</span>
									</a>
								{:else}
									<!-- No link for somebody who may not save: it would lead into a form
									     that only refuses when saving. -->
									<span class="badge badge-warning badge-sm">fehlt</span>
								{/if}
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan={columnCount} class="text-base-content/80 text-sm">
								Kein Modul passt zu diesen Filtern. Ist der Katalog schon importiert worden?
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</form>
</div>
