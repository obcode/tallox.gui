<script lang="ts">
	import PageIntro from '#lib/components/PageIntro.svelte';
	import { resolve } from '$app/paths';
	import { stackedTable } from '#lib/stackedTable.ts';
	import { flushSync } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import {
		candidateValue,
		candidateLabel,
		cohortsWithContractLecturers,
		contractLecturersFrom,
		candidateSections,
		candidatesFor,
		commonNote,
		wishNoteToAdopt,
		commonValue,
		moduleBlocks,
		pooledInstances,
		cohortGroups,
		fillProgress,
		currentValue,
		partHours,
		partsSummary,
		savedHint,
		cohortsToSettle,
		cohortsStillOpen,
		isContested,
		isOnlyIfNeeded,
		isWideOpen,
		instancesOfTab,
		instancesOfProgramme,
		mayShowProgrammeView,
		programmeViewChoices,
		countableGroups,
		instancesListedAsCie,
		instancesOfDegree,
		programmeSections,
		programmesWithoutDegree,
		mayOnlyFileUnfiled,
		offersUnfiledTab,
		unfiledModules,
		mayShowGaps,
		MIXED_CHOICE,
		UNFILED,
		type AssignmentLike,
		type CohortGroup,
		cohortLabel,
		ownRows,
		isArranged,
		divisionDefault
	} from '#lib/assignment.ts';
	import {
		ALL_DEGREES,
		DEGREE_LABELS,
		degreeParam,
		formatHours,
		programmeLabel
	} from '#lib/catalogue.ts';
	import { askBeforeLeave, trackSaves } from '#lib/saveOnLeave.ts';
	import { basketValue, cohortBasketOptions, cohortsInBasket, orderParam } from '#lib/basket.ts';
	import CohortLanguage from '#lib/components/CohortLanguage.svelte';
	import GearIcon from '#lib/components/GearIcon.svelte';
	import { facultiesElsewhere } from '#lib/demand.ts';
	import {
		WISH_PRIORITY_LABELS,
		WISH_PRIORITY_TINTS,
		wisherLabel,
		wishersByPriority
	} from '#lib/wishes.ts';
	import {
		CONFIRMATION_BADGES,
		CONFIRMATION_HINTS,
		CONFIRMATION_LABELS,
		confirmationsByPerson,
		holderStates,
		type ConfirmationState
	} from '#lib/confirmation.ts';
	import { PHASE_HINTS, PHASE_LABELS, semesterName, semesterShortName } from '#lib/semester.ts';
	import {
		CIE_HINT,
		DELIVERY_LABELS,
		MAX_TOPIC_LENGTH,
		hoursLabel,
		withTopic
	} from '#lib/demand.ts';
	import { formatMoment } from '#lib/tokens.ts';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	/**
	 * Newest first, so the semester being planned is not at the far right behind a scrollbar.
	 * The backend answers newest-first and the planning semester is the *earliest* one offered,
	 * which is the one people are looking for.
	 */
	const semesterTabs = $derived([...data.semesters].reverse());
	// Where each holder's confirmation stands, for the people whose assignments this page shows.
	// Shown beside the holder, never counted: a tally of who has confirmed is a sum over people's
	// assignments, and this page shows none.
	const confirmationStates = $derived(
		confirmationsByPerson(
			data.confirmations.map((c) => ({ personId: c.personId, state: c.state as ConfirmationState }))
		)
	);
	const askedToConfirm = $derived(!!data.semester?.assignmentConfirmationDue);

	/** Own subjects first — a preselection and not a rule, so the rest stays on the page. */
	const groupTabs = $derived(
		[...data.subjectGroups].sort((a, b) => {
			const mine = Number(data.myGroups.includes(b.id)) - Number(data.myGroups.includes(a.id));
			return mine !== 0 ? mine : a.name.localeCompare(b.name, 'de');
		})
	);

	/**
	 * The instances of the chosen subject group.
	 *
	 * Filtered here rather than in the query because `courseInstances` has no subject group
	 * argument — the group is derived through the module, and adding a filter for it to the demand
	 * API would be a second place for that derivation to live.
	 */
	/** The chosen tab: a subject group id, the sentinel for "in no group", or nothing. */
	const tab = $derived(data.selected.group === '' ? null : data.selected.group);

	/** Whether the tab in the address is the one for instances nobody has filed. */
	const unfiled = $derived(tab === UNFILED);

	const roles = $derived(data.session?.effectiveRoles ?? []);

	/**
	 * Whether to offer that tab at all: to the two roles that may fill such an instance, and to a
	 * subject group lead, who may take its module into their group.
	 */
	const offerUnfiled = $derived(offersUnfiledTab(roles, data.led));

	/** Whether that tab shows the filing action instead of the table — for the lead who may not fill. */
	const onlyFiling = $derived(unfiled && mayOnlyFileUnfiled(roles, data.led));

	/** The groups this person may file the modules of that tab into. */
	const filingTargets = $derived(
		data.subjectGroups
			.filter((g) => data.led.some((l) => l.id === g.id))
			.sort((a, b) => a.name.localeCompare(b.name, 'de'))
	);

	/** The study programmes offered as a view of their own, across every subject group. */
	const programmeChoices = $derived(
		programmeViewChoices(roles, data.myProgrammes, data.programmes)
	);

	/** The programme named in the address, if any — whether it may be shown is the next question. */
	const programmeCode = $derived(data.selected.programme);

	/**
	 * Whether the page shows one study programme instead of one subject group. Only for a programme
	 * whose rows all reach this person: anywhere else it would be a view of withheld rows.
	 */
	const programmeView = $derived(
		mayShowProgrammeView(programmeCode, roles, data.myProgrammes, data.programmes)
	);

	/** The programme being shown, with its title. */
	const shownProgramme = $derived(
		programmeView ? (programmeChoices.find((p) => p.code === programmeCode) ?? null) : null
	);

	/** The instances of the tab, before the degree filter: what the notice below is about. */
	const tabInstances = $derived(
		programmeView
			? instancesOfProgramme(data.instances, programmeCode)
			: instancesOfTab(data.instances, tab)
	);

	/** The modules waiting on the unfiled tab for a lead to file them. */
	const waiting = $derived(onlyFiling ? unfiledModules(tabInstances) : []);

	/** What the table shows: the tab, cut to one degree, to CiE and to a basket where chosen. */
	/** Who teaches on contract, from the teacher list the page loaded: „LB“ and its filter. */
	const contract = $derived(contractLecturersFrom([...data.everyone, ...data.found]));

	const shown = $derived(
		cohortsWithContractLecturers(
			cohortsInBasket(
				instancesListedAsCie(
					instancesOfDegree(tabInstances, data.selected.degree),
					data.selected.onlyCie
				),
				data.selected.basket
			),
			data.assignments,
			contract,
			data.selected.onlyContract
		)
	);

	/** The chosen basket as the address carries it, or empty for „alle“. */
	const basketParam = $derived(
		data.selected.basket === null
			? ''
			: basketValue(data.selected.basket.programme, data.selected.basket.basket)
	);

	/**
	 * The baskets of the tab's cohorts, for the "Korb" selection. A choice that names no basket on
	 * this tab — a link from another subject group — stays selectable, so the empty table explains
	 * itself and can be undone.
	 */
	const baskets = $derived.by(() => {
		const options = cohortBasketOptions(tabInstances);
		const chosen = data.selected.basket;
		if (chosen !== null && !options.some((o) => o.value === basketParam))
			options.push({ value: basketParam, label: `${chosen.programme} · ${chosen.basket}` });
		return options;
	});

	const groups: CohortGroup[] = $derived(cohortGroups(shown, data.assignments as AssignmentLike[]));
	/**
	 * Only the cohorts whose assignments all reach this person count: a cohort the backend withholds
	 * looks unfilled, and counting it would be false.
	 */
	const counted = $derived(
		countableGroups(groups, {
			published: data.semester?.assignmentsPublishedAt != null,
			roles,
			ledGroups: data.led.map((g) => g.id),
			ledProgrammes: data.myProgrammes.map((p) => p.code)
		})
	);
	const progress = $derived(fillProgress(counted.groups));

	/**
	 * The programmes a degree filter leaves out because nobody has recorded theirs. Named on the
	 * page rather than dropped without a word: a cohort that vanished is a cohort nobody fills.
	 */
	const withoutDegree = $derived(
		data.selected.degree === null ? [] : programmesWithoutDegree(tabInstances)
	);

	/**
	 * The table's sections: one per study programme where somebody asked for that, otherwise one
	 * without a heading — the module blocks as they always were. Opt-in, because a group such as
	 * mathematics fills one module across several programmes in a single block.
	 */
	/**
	 * The order without the grouping by programme. „nach Korb“ needs one programme's regulations to
	 * go by, so it falls back to the name there; „Pflicht zuerst, nach SWS“ works across programmes.
	 */
	const ungroupedOrder = $derived(data.selected.order === 'basket' ? 'name' : data.selected.order);

	const sections = $derived(
		data.selected.byProgramme || programmeView
			? programmeSections(groups, data.selected.order)
			: [{ programme: null, blocks: moduleBlocks(groups, ungroupedOrder) }]
	);

	/**
	 * How many cohorts each module has on this tab, across sections. Whether a cohort offers a
	 * topic field depends on it, and cutting the table by programme must not take the field away.
	 */
	const cohortsOfModule = $derived(
		groups.reduce(
			(count, g) => count.set(g.instance.module.id, (count.get(g.instance.module.id) ?? 0) + 1),
			new Map<string, number>()
		)
	);

	const members = $derived(data.group?.members ?? []);
	const desired = $derived(
		new Map(data.desired.map((d) => [d.person.id, { min: d.minHours, max: d.maxHours }] as const))
	);
	const load = $derived(new Map(data.load.map((l) => [l.person.id, l.total] as const)));

	/**
	 * Whether this subject group is still taking wishes.
	 *
	 * The list is the exceptions: a group nobody has switched is open. Read the other way round it
	 * would shut every group in the faculty, which is why it is derived here once and not inline.
	 */
	const roundOpen = $derived(
		data.group === null ||
			!data.windows.some((w) => w.subjectGroup.id === data.group?.id && !w.open)
	);

	/**
	 * Whether this tab has a wish round to switch.
	 *
	 * A module in no subject group has no door and is always open — absent means open, and there
	 * is no group whose lead could shut it. Rendering the switch here would offer a control that
	 * belongs to nobody.
	 */
	const hasWishRound = $derived(data.group !== null);

	/**
	 * When this subject group's lead showed the group its wishes, or null.
	 *
	 * A fact about the process like the round itself, public to everybody signed in.
	 */
	const groupWishesShownAt = $derived(
		data.windows.find((w) => w.subjectGroup.id === data.group?.id)?.wishesPublishedAt ?? null
	);

	/**
	 * The instances of this subject group that are still entirely open: no interest, nobody holds
	 * them.
	 *
	 * Only for a subject group this person **leads** — there they read the entries anyway, so
	 * this is a re-sorting of existing rows and not new information. Anywhere else the list
	 * would be silently wrong: the `wishes` are filtered server-side, so for everybody else
	 * they are only their own, and „niemand eingetragen“ would then be a lie and a leak at
	 * once.
	 *
	 * And no number, anywhere: names of tracks, nothing counted, nothing coloured, nothing
	 * sorted by it.
	 */
	const showGaps = $derived(
		programmeView
			? // The view of a programme is only offered where every wish of it reaches this person.
				true
			: mayShowGaps(tab, roles, data.led)
	);

	const gaps = $derived(showGaps ? cohortsStillOpen(groups, data.wishes) : []);

	/**
	 * Cohorts with a clash of „unbedingt“, or with nothing but „notfalls“ and nobody holding them.
	 * Behind the same gate and under the same three conditions as the gap list above.
	 */
	const toSettle = $derived(showGaps ? cohortsToSettle(groups, data.wishes) : []);

	/** Which row a refusal belongs to, so it can be rendered in that row and nowhere else. */
	const refusalFor = $derived(new Map((form?.refusals ?? []).map((r) => [r.partId, r.message])));

	/**
	 * Whether anything may be filled at all.
	 *
	 * Since 2026-08-28 that is one question with one answer: until the semester is finished.
	 * Filling used to wait for the assignment phase; the wish round turned out to belong to the
	 * subject group rather than to the faculty, and its lead — the same person who fills the
	 * instances — shuts it with the switch below.
	 */
	const open = $derived(data.semester !== null && data.semester.phase !== 'FINAL');
	const published = $derived(data.semester?.assignmentsPublishedAt != null);

	// Saving, the same arrangement the wish screen uses: three events on the form itself, because
	// all three bubble — otherwise every one of a few hundred cells would need a listener.
	let formElement: HTMLFormElement | undefined = $state();

	/**
	 * The cohorts whose dropdowns offer everybody who teaches here.
	 *
	 * A few hundred names in every dropdown of a subject group is a page of megabytes, so the list
	 * is added to a cohort when somebody reaches for it. Synchronously, because a pointer press opens
	 * the native list right after this handler and it should open with the names in it. The whole
	 * cohort and not the one dropdown: the cohort's choice is copied down onto its parts, and a part
	 * without the option could not take it.
	 */
	const widened = new SvelteSet<string>();
	function widen(cohort: string) {
		if (!widened.has(cohort)) flushSync(() => widened.add(cohort));
	}
	let saving = $state(false);
	let savedOnce = $state(false);
	// Neither is $state: nothing renders them, and making them reactive would only invite somebody
	// to render them.
	let dirty = false;
	let queued = false;

	function saveNow() {
		if (!open) return;
		if (saving) {
			// One submission in flight at a time. Two carry the *whole* form state each, so the
			// older one landing second would write an outdated cell over a newer one.
			queued = true;
			return;
		}
		// Synchronously, not after the response: the focusout that follows a change would otherwise
		// see the flag still set and send a second time.
		dirty = false;
		formElement?.requestSubmit();
	}

	function saveIfDirty() {
		if (dirty) saveNow();
	}

	/**
	 * „aus dem Wunsch übernehmen“: puts the wish's note into the cohort's note field and hands the
	 * field the focus, so that the lead can shorten it. Saved like any typing, when the field is left.
	 */
	function adoptWishNote(instanceId: string, note: string) {
		const field = formElement?.querySelector<HTMLInputElement>(
			`input[name="allnote:${CSS.escape(instanceId)}"]`
		);
		if (!field) return;
		// Focus first: moving the focus off the button is a focusout, and with the field already
		// dirty that would save the long note at once and the re-render would undo the shortening.
		field.focus();
		field.value = note.slice(0, 500);
		field.dispatchEvent(new Event('input', { bubbles: true }));
	}

	/**
	 * Whether an event comes from inside a row menu.
	 *
	 * The menus' fields belong to the table's form — a popover cannot hold a form of its own inside
	 * another one — so their changes bubble to the same listeners. They are not cells: typing the
	 * hours of a piece is not something to autosave, and saving would re-render the menu under the
	 * person typing in it.
	 */
	const inRowMenu = (target: EventTarget | null) =>
		target instanceof Element && target.closest('[popover]') !== null;

	/** Closes every open row menu. Popovers are browser state, not component state. */
	function closeRowMenus() {
		for (const menu of document.querySelectorAll<HTMLElement>('[popover]')) {
			if (menu.matches(':popover-open')) menu.hidePopover();
		}
	}

	/**
	 * The view, as the query parameters it is made of — the same arrangement as on `/bedarf`.
	 *
	 * Every GET form on this page owns some of these and has to carry the rest across, or choosing
	 * a subject group silently drops the degree. Written once here so that "what is the view made
	 * of" has a single answer, and each form says which parts it provides itself. An empty value
	 * is left out: absent and empty mean the same for all of them.
	 */
	const filterFields = $derived([
		{ name: 'semester', value: data.semester?.code ?? data.selected.semester },
		{ name: 'fachgruppe', value: data.selected.group },
		{ name: 'studiengang', value: data.selected.programme },
		{ name: 'q', value: data.selected.search },
		{ name: 'abschluss', value: degreeParam(data.selected.degree) },
		{ name: 'nach', value: data.selected.byProgramme ? 'studiengang' : '' },
		{ name: 'cie', value: data.selected.onlyCie ? '1' : '' },
		{ name: 'lb', value: data.selected.onlyContract ? '1' : '' },
		{ name: 'korb', value: basketParam },
		{ name: 'sortierung', value: orderParam(data.selected.order) }
	]);

	/**
	 * The address a POST goes to. Without JavaScript the browser navigates there, and `?/save`
	 * replaces the page's query string — so the whole view travels in the action's address, and
	 * the page comes back where it was rather than on the planning semester with no group.
	 */
	const actionUrl = (name: string) =>
		`?/${name}` +
		filterFields
			.filter((field) => field.value !== '')
			.map((field) => `&${field.name}=${encodeURIComponent(field.value)}`)
			.join('');

	/**
	 * Which cohorts show their parts, where somebody has said so.
	 *
	 * Without an entry the data decides: a cohort whose parts are held by different people opens,
	 * because that is precisely what the one dropdown above it cannot say. Once somebody has opened
	 * or shut one themselves their answer stands — otherwise it would fold up under them the moment
	 * a save made the parts agree, which is the moment they were looking at it.
	 */
	let expanded: Record<string, boolean> = $state({});
	const expandedFor = (id: string, byDefault: boolean) => expanded[id] ?? byDefault;

	/**
	 * Keep a cohort's dropdown and its parts saying the same thing.
	 *
	 * For the browser only. The server ranks the two by comparing them with what is stored and needs
	 * no help — but every save carries both, and a cohort naming somebody while a part below it
	 * names somebody else is a form that contradicts itself between two saves.
	 *
	 * On the elements rather than through state, because these selects are uncontrolled: their value
	 * is the rendered default and the browser owns it afterwards, which is what lets a save leave
	 * the rest of the form untouched.
	 */
	function harmonise(target: EventTarget | null) {
		if (!(target instanceof HTMLSelectElement)) return;

		const section = target.closest('[data-cohort]');
		if (section === null) return;

		const all = section.querySelector<HTMLSelectElement>('select[name^="all:"]');
		const parts = [...section.querySelectorAll<HTMLSelectElement>('select[name^="who:"]')];
		if (all === null || parts.length === 0) return;

		if (target === all) {
			// "Leave them as they are" is the one choice that says nothing about a single part.
			if (all.value === MIXED_CHOICE) return;
			for (const part of parts) part.value = all.value;
			return;
		}

		const values = new Set(parts.map((part) => part.value));
		all.value = values.size === 1 ? [...values][0] : MIXED_CHOICE;
	}
</script>

<svelte:head><title>Zuteilung · Tallox</title></svelte:head>

<PageIntro title="Zuteilung">
	{#snippet lead()}
		<p>
			Wer hält eine Instanz — im Regelfall eine Person für alle ihre Teile. Getrennt wird, wo es so
			abgesprochen ist. Die Eintragungen aus der Wunschphase stehen bei der Instanz, zu der sie
			gehören.
		</p>
	{/snippet}
	{#snippet more()}
		<p>
			Besetzt wird nach <strong>Fachgruppe</strong>: zuständig ist deren Leitung, daneben die
			Studiengangsleitung des Studiengangs und das Dekanat. Welcher Fachgruppe ein Modul gehört,
			steht im <a class="link" href={resolve('/module')}>Modulkatalog</a>. Auch Lehrende ohne
			Tallox-Konto sind zuteilbar; wer noch nicht im ZPA steht, legst Du unter
			<a class="link" href={resolve('/zuteilung/lehrpersonen')}>Lehrpersonen</a> an. Der Zwischenstand
			bleibt vertraulich, bis das Dekanat die Zuteilung veröffentlicht.
		</p>
		<p>
			Nach den Wünschen bietet jede Auswahl an, wer das Modul laut
			<a class="link" href={resolve('/zuteilung/kompetenzen')}>Kompetenzen</a> halten kann oder sich dafür
			interessiert. Dort steht auch, welche Module niemand abdeckt.
		</p>
	{/snippet}
</PageIntro>

<!--
	What the page is about, in one row: semester, then subject group or study programme. Selects and
	not tabs, because the faculty has more subject groups than fit a line, and every wrapped line
	pushed the table further down.

	One form per select: a form submits all of its fields, and a subject group and a study programme
	in the same address would contradict each other.
-->
<div class="mt-4 flex flex-wrap items-end gap-x-4 gap-y-2">
	<form method="GET" class="flex max-w-full flex-wrap items-end gap-2">
		{@render carriedOver(['semester'])}
		<label class="form-control max-w-full">
			<span class="label-text text-sm">Semester</span>
			<select
				name="semester"
				aria-label="Semester"
				class="select select-bordered select-sm max-w-full"
				onchange={(e) => e.currentTarget.form?.requestSubmit()}
			>
				{#if data.semester === null}<option value="">—</option>{/if}
				{#each semesterTabs as semester (semester.code)}
					<option value={semester.code} selected={semester.code === data.semester?.code}>
						{semesterShortName(semester.code)}{semester.isPlanningSemester ? ' (Planung)' : ''}
					</option>
				{/each}
			</select>
		</label>
		<noscript><button type="submit" class="btn btn-sm">Anzeigen</button></noscript>
	</form>

	{#if !data.unusable && data.semester !== null}
		<form method="GET" class="flex max-w-full flex-wrap items-end gap-2">
			{@render carriedOver(['fachgruppe', 'studiengang'])}
			<label class="form-control max-w-full">
				<span class="label-text text-sm">Fachgruppe</span>
				<select
					name="fachgruppe"
					aria-label="Fachgruppe"
					class="select select-bordered select-sm max-w-full"
					onchange={(e) => e.currentTarget.form?.requestSubmit()}
				>
					{#if !unfiled && !data.group}<option value="" selected>—</option>{/if}
					{#each groupTabs as group (group.id)}
						<option value={group.id} selected={group.id === data.group?.id}>
							{group.name}{data.myGroups.includes(group.id) ? ' (meine)' : ''}
						</option>
					{/each}
					{#if offerUnfiled}
						<!--
							Instances whose module is in no subject group. Not a special case one could argue
							away: a locally created module — that is how a short-notice FWP is registered —
							comes into the world without a subject group, and without this entry it fell out
							of every selection. Only for the two roles that may staff it via the programme.
						-->
						<option value={UNFILED} selected={unfiled}>ohne Fachgruppe</option>
					{/if}
				</select>
			</label>
			<noscript><button type="submit" class="btn btn-sm">Anzeigen</button></noscript>
		</form>

		{#if programmeChoices.length > 0}
			<!--
				Or one study programme across every subject group: for the programme lead, who otherwise
				clicks through every group to find the gaps of their programme. Offered for the programmes
				whose rows all reach this person, so it gathers what they read anyway.
			-->
			<form method="GET" class="flex max-w-full flex-wrap items-end gap-2">
				{@render carriedOver(['fachgruppe', 'studiengang'])}
				<label class="form-control max-w-full">
					<span class="label-text text-sm">oder ganzer Studiengang</span>
					<select
						name="studiengang"
						aria-label="Studiengang"
						class="select select-bordered select-sm max-w-full"
						onchange={(e) => e.currentTarget.form?.requestSubmit()}
					>
						<option value="">—</option>
						{#each programmeChoices as programme (programme.code)}
							<option value={programme.code} selected={programme.code === shownProgramme?.code}>
								{programme.code} – {programme.title}
							</option>
						{/each}
					</select>
				</label>
				<noscript><button type="submit" class="btn btn-sm">Anzeigen</button></noscript>
			</form>
		{/if}
	{/if}
</div>

{#if data.unusable}
	<div class="card bg-base-200 mt-4 max-w-prose">
		<div class="card-body">
			<h2 class="card-title text-base">Kein Semester</h2>
			<p>{data.unusable}</p>
		</div>
	</div>
{:else if data.semester === null}
	<div class="card bg-base-200 mt-4 max-w-prose">
		<div class="card-body">
			<h2 class="card-title text-base">Es ist kein Planungssemester festgelegt</h2>
			<p>Das Dekanat legt es fest.</p>
		</div>
	</div>
{:else}
	<p class="text-base-content/80 mt-3">
		<strong>{semesterName(data.semester.code)}</strong> · {PHASE_LABELS[data.semester.phase]} —
		{PHASE_HINTS[data.semester.phase]}
	</p>

	{#if !open}
		<div class="alert alert-info mt-3 max-w-prose">
			<span> Dieses Semester ist abgeschlossen. Zuteilungen lassen sich nicht mehr ändern. </span>
		</div>
	{/if}

	{#if published}
		<div class="alert alert-success mt-3 max-w-prose">
			<span>Die Zuteilungen dieses Semesters sind veröffentlicht und für alle sichtbar.</span>
		</div>
	{/if}

	{#if programmeCode !== '' && !programmeView}
		<div class="card bg-base-200 mt-4 max-w-prose">
			<div class="card-body">
				<h2 class="card-title text-base">Studiengang nicht verfügbar</h2>
				<p>
					Die Ansicht eines ganzen Studiengangs gibt es für die Studiengänge, die Du leitest, und
					für das Dekanat. Wähle oben eine Fachgruppe oder einen Deiner Studiengänge.
				</p>
			</div>
		</div>
	{:else if tab === null && !programmeView}
		<div class="card bg-base-200 mt-4 max-w-prose">
			<div class="card-body">
				<h2 class="card-title text-base">Fachgruppe wählen</h2>
				<p>
					Besetzt wird fachgruppenweise. Das ist auch die Einheit, in der die Zuständigkeit liegt —
					und eine Seite mit allen Instanzen der Fakultät und allen Lehrenden darin wäre keine.
				</p>
				{#if programmeChoices.length > 0}
					<p>
						Als Studiengangsleitung kannst Du stattdessen einen ganzen Studiengang wählen, über alle
						Fachgruppen hinweg.
					</p>
				{/if}
			</div>
		</div>
	{:else if onlyFiling}
		<!--
			A subject group lead on the unfiled tab. Filling these cohorts is the programme lead's or the
			dean's office's, and their wishes are withheld from the lead until the module is in one of
			their groups; what the lead can do is exactly that — file it. Afterwards the cohorts stand
			under that group's tab like every other.
		-->
		<section class="border-base-300 bg-base-100 mt-4 flex flex-col gap-3 rounded-lg border p-4">
			<h2 class="text-lg font-semibold">Module ohne Fachgruppe</h2>
			<p class="text-base-content/80 max-w-prose text-sm">
				Diese Module haben in diesem Semester Instanzen, gehören aber noch keiner Fachgruppe an.
				Besetzen können sie so nur die Studiengangsleitung und das Dekanat. Gehört ein Modul in
				Deine Fachgruppe, übernimm es hier: Dann steht es bei ihr, Du siehst die Wünsche darauf und
				besetzt es wie gewohnt.
			</p>
			{#if form && 'filed' in form && form.filed}
				<p class="text-sm" role="status">
					<span class="badge badge-success badge-sm align-middle">übernommen</span>
					{form.filed.count === 1 ? 'Ein Modul' : `${form.filed.count} Module`} jetzt in
					<strong>{form.filed.group}</strong>.
				</p>
			{:else if form && 'filing' in form && form.message}
				<p class="text-sm" role="alert">
					<span class="badge badge-error badge-sm align-middle">nicht übernommen</span>
					{form.message}
				</p>
			{/if}
			{#if waiting.length === 0}
				<p class="text-sm">In diesem Semester gibt es keine Instanzen ohne Fachgruppe.</p>
			{:else}
				<form
					method="POST"
					action="?/file"
					class="flex flex-col gap-3"
					use:askBeforeLeave={{
						label: 'Ausgewählte Module, noch nicht übernommen',
						canSave: false
					}}
				>
					<ul class="flex flex-col gap-2">
						{#each waiting as module (module.id)}
							<li>
								<label class="flex items-start gap-2">
									<input
										type="checkbox"
										name="moduleId"
										value={module.id}
										class="checkbox checkbox-sm mt-0.5"
									/>
									<span>
										<a class="link font-medium" href={resolve('/module/[id]', { id: module.id })}>
											{module.name}
										</a>
										<span class="text-base-content/80 text-sm">· {module.cohorts.join(', ')}</span>
									</span>
								</label>
							</li>
						{/each}
					</ul>
					<div class="flex flex-wrap items-end gap-2">
						{#if filingTargets.length === 1}
							<input type="hidden" name="subjectGroup" value={filingTargets[0].id} />
						{:else}
							<label class="form-control">
								<span class="label-text text-sm">übernehmen in</span>
								<select name="subjectGroup" class="select select-bordered select-sm max-w-full">
									{#each filingTargets as group (group.id)}
										<option value={group.id}>{group.name}</option>
									{/each}
								</select>
							</label>
						{/if}
						<button type="submit" class="btn btn-sm btn-primary">
							{filingTargets.length === 1 ? `In ${filingTargets[0].name} übernehmen` : 'Übernehmen'}
						</button>
					</div>
				</form>
			{/if}
		</section>
	{:else}
		<!--
			The view: only bachelor or only master, and grouped by programme on request. Both only
			cut what the page has already loaded — for a subject group like WI, whose lead staffs
			bachelor and master modules separately.
		-->
		<form method="GET" class="mt-5 flex flex-wrap items-end gap-3">
			{@render carriedOver([
				'abschluss',
				'nach',
				'cie',
				'lb',
				...(baskets.length > 0 ? ['korb'] : []),
				'sortierung'
			])}
			<label class="form-control">
				<span class="label-text text-sm">Abschluss</span>
				<select
					name="abschluss"
					aria-label="Abschluss"
					class="select select-bordered select-sm"
					onchange={(e) => e.currentTarget.form?.requestSubmit()}
				>
					<option value="">alle</option>
					{#each ALL_DEGREES as degree (degree)}
						<option value={degreeParam(degree)} selected={data.selected.degree === degree}>
							{DEGREE_LABELS[degree]}
						</option>
					{/each}
				</select>
			</label>
			{#if !programmeView}
				<label class="form-control">
					<span class="label-text text-sm">Gruppiert nach</span>
					<select
						name="nach"
						aria-label="Gruppiert nach"
						class="select select-bordered select-sm"
						onchange={(e) => e.currentTarget.form?.requestSubmit()}
					>
						<option value="">Modul</option>
						<option value="studiengang" selected={data.selected.byProgramme}>Studiengang</option>
					</select>
				</label>
			{/if}
			<label class="flex items-center gap-2 pb-1 text-sm">
				<input
					name="cie"
					type="checkbox"
					value="1"
					checked={data.selected.onlyCie}
					class="checkbox checkbox-sm"
					onchange={(e) => e.currentTarget.form?.requestSubmit()}
				/>
				nur CiE
			</label>
			<!-- Cuts the rows to the cohorts with a part a lecturer on contract holds, out of the
			     assignments this page already shows. Nothing is counted. -->
			<label class="flex items-center gap-2 pb-1 text-sm">
				<input
					name="lb"
					type="checkbox"
					value="1"
					checked={data.selected.onlyContract}
					class="checkbox checkbox-sm"
					onchange={(e) => e.currentTarget.form?.requestSubmit()}
				/>
				nur Lehrbeauftragte
			</label>
			{#if baskets.length > 0}
				<label class="form-control">
					<span class="label-text text-sm">Korb</span>
					<select
						name="korb"
						aria-label="Korb"
						class="select select-bordered select-sm max-w-full"
						onchange={(e) => e.currentTarget.form?.requestSubmit()}
					>
						<option value="">alle</option>
						{#each baskets as option (option.value)}
							<option value={option.value} selected={basketParam === option.value}>
								{option.label}
							</option>
						{/each}
					</select>
				</label>
			{/if}
			<!-- „nach Korb“ only with the grouping by programme: a basket belongs to one programme's
			     regulations. The other two orders work on the whole tab. -->
			<label class="form-control">
				<span class="label-text text-sm">Sortierung</span>
				<select
					name="sortierung"
					aria-label="Sortierung"
					class="select select-bordered select-sm"
					onchange={(e) => e.currentTarget.form?.requestSubmit()}
				>
					<option value="">nach Name</option>
					{#if baskets.length > 0 && (data.selected.byProgramme || programmeView)}
						<option value="korb" selected={data.selected.order === 'basket'}>nach Korb</option>
					{/if}
					<option value="sws" selected={data.selected.order === 'size'}>
						Pflicht zuerst, nach SWS
					</option>
				</select>
			</label>
			<noscript><button type="submit" class="btn btn-sm">Anzeigen</button></noscript>
		</form>
		<!-- What CiE means, once above the table rather than only as a tooltip on every box. -->
		<p class="text-base-content/80 mt-2 text-sm" data-testid="cie-hint">{CIE_HINT}</p>

		{#if data.selected.order === 'size'}
			<p class="text-base-content/80 mt-2 max-w-prose text-sm">
				Pflichtmodule zuerst, dann Module, die nur in manchen Fassungen der Prüfungsordnung Pflicht
				sind, dann Wahlpflicht und FWP – jeweils die mit den meisten SWS zuerst. Gezählt wird, was
				die Züge eines Moduls hier zusammen kosten, mit allen Praktikumsgruppen. PBLVs stehen wie
				immer am Ende.
			</p>
		{/if}

		{#if withoutDegree.length > 0}
			<p class="text-base-content/80 mt-2 max-w-prose text-sm">
				<span class="badge badge-warning badge-sm align-middle">Abschluss fehlt</span>
				Ohne eingetragenen Abschluss und deshalb nicht im Filter:
				{withoutDegree.map((p) => programmeLabel(p)).join(', ')}. Den Abschluss trägt das Dekanat
				unter <a class="link" href={resolve('/verwaltung/studiengaenge')}>Studiengänge</a> ein.
			</p>
		{/if}

		<!--
			The switch for this subject group's wish phase. Its own form and its own action: saving
			the table is a bundle of small decisions, this is a decision about the round itself —
			and an accidental click should not travel along with every automatic save.
		-->
		<!--
			The parameters are in the action URL, not only in the body. Without `use:enhance` the
			browser really navigates to `?/window` — and that replaces the page's query string, so
			afterwards one lands on the planning semester without a semester and without a subject
			group. The body carries them anyway, because the action reads them from there.
		-->
		{#if hasWishRound && data.group}
			<form method="POST" action={actionUrl('window')} class="mt-5">
				<input type="hidden" name="semester" value={data.semester.code} />
				<input type="hidden" name="fachgruppe" value={data.group.id} />
				<input type="hidden" name="open" value={roundOpen ? 'false' : 'true'} />
				<div class="alert {roundOpen ? 'alert-info' : 'alert-warning'}">
					<span>
						{#if roundOpen}
							Die Wunschphase von <strong>{data.group.name}</strong> ist offen — es können noch Eintragungen
							dazukommen.
						{:else}
							Die Wunschphase von <strong>{data.group.name}</strong> ist geschlossen.
							{#if data.semester.wishesPublishedAt}
								Die Wünsche sind schon veröffentlicht: wer jetzt wieder öffnet, macht jede neue
								Eintragung sofort für alle sichtbar. Bitte nur in Absprache mit dem Dekanat.
							{/if}
						{/if}
					</span>
					<!-- Reopening after publication is the one switch here with a consequence nobody
					     can take back, so it gets the second click the semester page gives publishing. -->
					{#if !roundOpen && data.semester.wishesPublishedAt}
						<details>
							<summary class="btn btn-sm">Wunschphase öffnen …</summary>
							<button type="submit" class="btn btn-sm btn-warning mt-2">
								Ja, trotz Veröffentlichung öffnen
							</button>
						</details>
					{:else}
						<button type="submit" class="btn btn-sm">
							{roundOpen ? 'Wunschphase schließen' : 'Wunschphase öffnen'}
						</button>
					{/if}
				</div>
			</form>
			<!--
				Showing the group its wishes. Only once the round is shut — the backend refuses it
				before — and only while the semester has not been published, after which there is
				nothing left to show. It cannot be taken back, so it gets the second click.
			-->
			{#if groupWishesShownAt}
				<p class="text-base-content/80 mt-2 max-w-prose text-sm">
					<span class="badge badge-info badge-sm align-middle">In der Fachgruppe gezeigt</span>
					Seit {formatMoment(groupWishesShownAt)} sehen alle in <strong>{data.group.name}</strong>
					auf der Wunschseite, wer sich auf die Module der Fachgruppe eingetragen hat.
				</p>
			{:else if !roundOpen && !data.semester.wishesPublishedAt}
				<form method="POST" action={actionUrl('showGroupWishes')} class="mt-2">
					<input type="hidden" name="semester" value={data.semester.code} />
					<input type="hidden" name="fachgruppe" value={data.group.id} />
					<details class="max-w-prose">
						<summary class="btn btn-sm">Wünsche in der Fachgruppe zeigen …</summary>
						<p class="text-base-content/80 mt-2 text-sm">
							Danach sehen alle in <strong>{data.group.name}</strong> auf der Wunschseite, wer sich auf
							welche Module der Fachgruppe eingetragen hat, mit Stufe, aber ohne Notiz. Wünsche auf Modulen
							anderer Fachgruppen bleiben vertraulich, und wer nicht zur Fachgruppe gehört, sieht nichts.
							Das lässt sich nicht zurücknehmen.
						</p>
						<button type="submit" class="btn btn-sm btn-warning mt-2">
							Ja, allen in der Fachgruppe zeigen
						</button>
					</details>
				</form>
			{/if}
		{:else if programmeView && shownProgramme}
			<div class="alert alert-info mt-5 max-w-prose">
				<span>
					Alle Züge von <strong>{shownProgramme.code} – {shownProgramme.title}</strong>, über alle
					Fachgruppen hinweg. Die Wunschphase schließt jede Fachgruppenleitung für ihre Fachgruppe;
					den Stand siehst Du, wenn Du die Fachgruppe auswählst.
				</span>
			</div>
		{:else}
			<div class="alert alert-info mt-5 max-w-prose">
				<span>
					Diese Instanzen gehören zu Modulen, die noch <strong>keiner Fachgruppe</strong>
					zugeordnet sind — so kommt ein lokal angelegtes Modul auf die Welt. Besetzen lässt sich das
					über den Studiengang. Eine Wunschrunde haben sie nicht: die gehört einer Fachgruppe, und ohne
					Fachgruppe ist sie immer offen. Einsortieren im
					<a class="link" href={resolve('/module')}>Modulkatalog</a>.
				</span>
			</div>
		{/if}

		<form method="GET" class="mt-5 flex flex-wrap items-end gap-2">
			{@render carriedOver(['q'])}
			<label class="form-control">
				<span class="label-text text-sm">Weitere Person suchen</span>
				<input
					type="search"
					name="q"
					value={data.selected.search}
					placeholder="Name oder Adresse"
					class="input input-bordered input-sm w-64"
				/>
			</label>
			<button type="submit" class="btn btn-sm">Suchen</button>
			{#if data.selected.search !== ''}
				<span class="text-base-content/70 text-sm">
					{data.found.length}
					{data.found.length === 1 ? 'Treffer' : 'Treffer'} — stehen in jeder Auswahl unten.
				</span>
			{/if}
		</form>

		<!-- Side by side from lg: three notes about the table, not three steps before it. -->
		<div class="mt-5 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
			{#if showGaps && gaps.length > 0}
				<!--
				No number, no colouring, no sorting by it — the names of the tracks and nothing
				else. Visible only to the lead of this subject group, who reads the entries on
				them anyway.
			-->
				<div class="border-base-300 bg-base-100 rounded-lg border p-4">
					<h2 class="text-lg font-semibold">Noch ganz offen</h2>
					<p class="text-base-content/80 mt-1 text-sm">
						Sichtbar, weil Du die Eintragungen {programmeView
							? 'dieses Studiengangs'
							: 'dieser Fachgruppe'}
						ohnehin liest; für alle anderen bleiben sie bis zur Veröffentlichung unsichtbar.
					</p>
					<details class="mt-1 text-sm">
						<summary class="text-base-content/80 cursor-pointer">Was heißt das?</summary>
						<p class="text-base-content/80 mt-1">
							Diese Züge sind noch nicht besetzt, und gewünscht hat sie sich bisher niemand —
							dieselben, die unten als „ganz offen“ markiert sind, nur zusammengefasst. Was Du
							besetzt, fällt aus der Liste heraus, auch ohne Wunsch.
						</p>
					</details>
					<ul class="mt-2 flex flex-col gap-1">
						{#each gaps as instance (instance.id)}
							<li class="text-sm">
								<span class="font-mono font-medium">
									{withTopic(cohortLabel(instance), instance.topic)}
								</span>
								<span class="text-base-content/90">— {instance.module.name}</span>
							</li>
						{/each}
					</ul>
				</div>
			{/if}

			{#if showGaps && toSettle.length > 0}
				<!--
				The twin of the gap list: names of tracks and what is to be settled there, no number,
				no sorting by interest. Only for the lead of this subject group.
			-->
				<div class="border-base-300 bg-base-100 rounded-lg border p-4">
					<h2 class="text-lg font-semibold">Zu klären</h2>
					<p class="text-base-content/80 mt-1 text-sm">
						Sichtbar nur für die Leitung {programmeView
							? 'dieses Studiengangs'
							: 'dieser Fachgruppe'} und das Dekanat, die diese Eintragungen ohnehin lesen.
					</p>
					<details class="mt-1 text-sm">
						<summary class="text-base-content/80 cursor-pointer">Was heißt das?</summary>
						<p class="text-base-content/80 mt-1">
							„mehrfach unbedingt“: mehrere haben sich mit „unbedingt“ eingetragen. „nur notfalls“:
							alle Eintragungen sagen „notfalls“, und noch ist niemand eingeteilt — vielleicht lohnt
							es sich, eine lehrbeauftragte Person anzusprechen.
						</p>
					</details>
					<ul class="mt-2 flex flex-col gap-1">
						{#each toSettle as item (item.group.instance.id)}
							<li class="text-sm">
								<span class="font-mono font-medium">
									{withTopic(cohortLabel(item.group.instance), item.group.instance.topic)}
								</span>
								<span class="text-base-content/90">— {item.group.instance.module.name}:</span>
								{#if item.contested}<span class="badge badge-warning badge-sm">
										mehrfach unbedingt
									</span>{/if}
								{#if item.onlyIfNeeded}<span class="badge badge-info badge-sm">
										nur notfalls
									</span>{/if}
							</li>
						{/each}
					</ul>
				</div>
			{/if}

			{#if progress.parts > 0}
				<!-- What is shown, filled so far: the filter above decides what "shown" is. -->
				<div class="border-base-300 bg-base-100 rounded-lg border p-4">
					<h2 class="text-lg font-semibold">Stand der Besetzung</h2>
					<p class="text-base-content/90 mt-1 text-sm">
						<strong>{progress.filledParts}</strong> von {progress.parts}
						{progress.parts === 1 ? 'Teil' : 'Teilen'} besetzt · {formatHours(progress.filledHours)} von
						{formatHours(progress.hours)} SWS
					</p>
					<progress
						class="progress progress-primary mt-2 h-2 w-full"
						value={progress.filledParts}
						max={progress.parts}
						aria-label="Besetzte Teile"
					></progress>
					{#if counted.partial}
						<p class="text-base-content/80 mt-2 text-sm">
							Gezählt sind nur die Züge, deren Besetzung Du vor der Veröffentlichung schon siehst —
							etwa die Deiner Studiengänge.
						</p>
					{/if}
				</div>
			{/if}
		</div>

		{#if groups.length === 0 && data.selected.basket !== null && tabInstances.length > 0}
			<div class="card bg-base-200 mt-4 max-w-prose">
				<div class="card-body">
					<h2 class="card-title text-base">Nichts zu besetzen</h2>
					<p>
						Im Korb <strong>
							{data.selected.basket.programme} · {data.selected.basket.basket}
						</strong>
						hat <strong>{data.group?.name ?? shownProgramme?.code ?? 'diese Auswahl'}</strong> mit dieser
						Auswahl keine Instanz. Mit „alle“ bei „Korb“ stehen die übrigen wieder da.
					</p>
				</div>
			</div>
		{:else if groups.length === 0 && data.selected.degree !== null && tabInstances.length > 0}
			<div class="card bg-base-200 mt-4 max-w-prose">
				<div class="card-body">
					<h2 class="card-title text-base">Nichts zu besetzen</h2>
					<p>
						Im Abschluss <strong>{DEGREE_LABELS[data.selected.degree]}</strong> hat
						<strong>{data.group?.name ?? shownProgramme?.code ?? 'diese Auswahl'}</strong> in diesem Semester
						keine Instanz. Mit „alle“ stehen die übrigen wieder da.
					</p>
				</div>
			</div>
		{:else if groups.length === 0}
			<div class="card bg-base-200 mt-4 max-w-prose">
				<div class="card-body">
					<h2 class="card-title text-base">Nichts zu besetzen</h2>
					<p>
						Für <strong>
							{data.group?.name ?? shownProgramme?.code ?? 'Module ohne Fachgruppe'}
						</strong>
						ist in diesem Semester keine Instanz mit Teilen angemeldet. Das ist eine Aussage über den
						Bedarf, nicht über die Zuteilung — auf der
						<a class="link" href="{resolve('/bedarf')}?semester={data.semester.code}">
							Bedarfsseite
						</a>
						steht, was angeboten wird.
					</p>
				</div>
			</div>
		{:else}
			<form
				method="POST"
				action={actionUrl('save')}
				bind:this={formElement}
				onchange={(event) => {
					if (inRowMenu(event.target)) return;
					harmonise(event.target);
					saveNow();
				}}
				oninput={(event) => {
					if (!inRowMenu(event.target)) dirty = true;
				}}
				onfocusout={(event) => {
					if (!inRowMenu(event.target)) saveIfDirty();
				}}
				use:trackSaves={{
					waiting: () => open && (dirty || queued),
					flush: saveNow,
					submit: ({ action }) => {
						saving = true;
						const fromMenu = !action.search.startsWith('?/save');
						return async ({ update }) => {
							// reset:false — a reset puts every field back to its rendered default, which
							// is the state before the save rather than after it.
							await update({ reset: false });
							if (fromMenu) closeRowMenus();
							saving = false;
							savedOnce = true;
							if (queued) {
								queued = false;
								saveNow();
							}
						};
					}
				}}
			>
				<!-- The action's query string replaces the page's, so the semester has to travel in
				     the body. Reading it from the URL in the action looked right and silently
				     saved nothing. -->
				<input type="hidden" name="semester" value={data.semester.code} />

				<!--
					One table for the whole subject group, not one per cohort.

					The module is written once at the head of its cohorts and the rows underneath carry only
					the cohort — "Softwareentwicklung II" three times over is three chances to read it as
					three different things. The parts are rows too, hidden until somebody asks for them.
				-->
				<p class="text-base-content/80 mt-6 text-sm">
					Die Notiz zu einer Zuteilung liest auch die Stundenplanung, nach der Veröffentlichung
					alle, die die Zuteilung sehen. Steht im Wunsch der eingeteilten Person eine Notiz, lässt
					sie sich mit „übernehmen“ in die Notiz holen und dort kürzen.
				</p>
				<div class="mt-2 overflow-x-auto">
					<table class="table-stack table" use:stackedTable>
						<thead>
							<tr>
								<th class="w-48">Modul</th>
								<th class="w-20">Zug</th>
								<th class="w-20 text-right">SWS</th>
								<th class="w-80 xl:min-w-72">Wer</th>
								<th class="xl:min-w-60">Notiz und Durchführung</th>
								<th class="w-24 text-right">Teile</th>
							</tr>
						</thead>
						{#each sections as section (section.programme?.code ?? '')}
							{#if section.programme}
								<!-- One heading per programme when grouped by it. A tbody of its own, because
								     every track below it needs its own. -->
								<tbody class="border-base-300 border-t-2">
									<tr>
										<th colspan="6" scope="colgroup" class="bg-base-200 pt-4 text-base">
											{programmeLabel(section.programme)} ·
											{section.programme.degree
												? DEGREE_LABELS[section.programme.degree]
												: 'Abschluss nicht eingetragen'}
										</th>
									</tr>
								</tbody>
							{/if}
							{#each section.blocks as block (block.id)}
								{#each block.cohorts as group, position (group.instance.id)}
									{@const wishesHere = data.wishes.filter(
										(w) => w.instance.id === group.instance.id
									)}
									{@const pooled = pooledInstances(group.instance)}
									{@const held = group.rows
										.map((row) => row.assignment)
										.filter((a): a is AssignmentLike => a !== null)}
									{@const holders = holderStates(held, confirmationStates)}
									<!-- One candidate list for the whole cohort, so that a name offered for the
								     lecture is offered for its laboratories too. The cohort is filled by one
								     dropdown; a list that differed between the rows could not be written down
								     onto them. -->
									{@const candidates = candidatesFor(
										pooled.ids,
										wishesHere,
										members,
										data.found,
										held,
										pooled.programmes,
										data.competences.filter((c) => c.module.id === group.instance.module.id),
										widened.has(group.instance.id) ? data.everyone : [],
										contract
									)}
									{@const sections = candidateSections(candidates)}
									<!-- What the cohort's own dropdown stands for: our share of it. A part
								     another faculty teaches is arranged, not staffed. -->
									{@const own = ownRows(group.rows)}
									{@const elsewhere = facultiesElsewhere(group.instance.parts)}
									{@const shared = commonValue(own)}
									{@const sharedNote = commonNote(own)}
									{@const adoptable =
										sharedNote !== null
											? wishNoteToAdopt(own, data.wishes, group.instance.id)
											: null}
									{@const refusals = group.rows
										.map((row) => refusalFor.get(row.part.id))
										.filter((message) => message !== undefined)}
									{@const divisible = group.rows.length > 1}
									{@const split = expandedFor(
										group.instance.id,
										shared === null || refusals.length > 0 || isArranged(group.rows)
									)}
									<!--
									A tbody per cohort, which is what scopes the disclosure below: the part rows
									are shown by `tbody:has(.split-toggle:checked)`, so the checkbox reaches its own
									parts and no others. A checkbox rather than a <details> because <details> cannot
									hold table rows — and rather than a button, because this way the fold works with
									no JavaScript, exactly like the rest of the screen.
								-->
									<tbody
										data-cohort={group.instance.id}
										class="border-base-300 {position === 0 ? 'border-t-2' : 'border-t'}"
									>
										<tr>
											<td class="align-top font-medium">
												<!-- Written once per module above sm; on a phone every cohort is a card
												     of its own and needs it. -->
												<span class={position === 0 ? '' : 'sm:hidden'}>{block.name}</span>
												{#if position === 0 && block.projectBased}
													<span
														class="badge badge-secondary badge-sm ml-1 align-middle"
														title="Praxisbegleitende Lehrveranstaltung — wird zuletzt vergeben"
													>
														PBLV
													</span>
												{/if}
												<!-- Which parts the cohort's dropdown stands for. The server writes one
											     choice onto all of them, and reading them out of the form is what lets
											     it do that without any JavaScript on this page. -->
												<input
													type="hidden"
													name="parts:{group.instance.id}"
													value={own.map((row) => row.part.id).join(',')}
												/>
											</td>
											<td class="align-top font-medium whitespace-nowrap">
												{group.label}
												<!-- Only for the lead of this group, who reads every entry on it anyway —
											     the same three conditions as the list above. A badge rather than a
											     tint: semantic colours are background colours here. -->
												{#if showGaps && isWideOpen(wishesHere, held, own.length > 0)}
													<span
														class="badge badge-warning badge-sm mt-1 block w-fit"
														title="Noch kein Wunsch und noch niemand eingeteilt"
													>
														ganz offen
													</span>
												{/if}
												{#if showGaps && isContested(wishesHere)}
													<span
														class="badge badge-warning badge-sm mt-1 block w-fit"
														title="Mehrere haben sich mit „unbedingt“ eingetragen"
													>
														mehrfach unbedingt
													</span>
												{/if}
												{#if showGaps && own.length > 0 && isOnlyIfNeeded(wishesHere, held)}
													<span
														class="badge badge-info badge-sm mt-1 block w-fit"
														title="Alle Eintragungen sagen „notfalls“, und noch ist niemand eingeteilt"
													>
														nur notfalls
													</span>
												{/if}
											</td>
											<td class="align-top text-right whitespace-nowrap">
												{hoursLabel(group.instance.teachingHours)}
											</td>
											<td class="align-top">
												{#if own.length === 0}
													<!-- Nothing here is ours to fill. Said rather than left blank, or the
												     cohort reads as one nobody has staffed yet. -->
													<span class="badge badge-ghost whitespace-normal">
														hält {elsewhere.join(', ')}
													</span>
												{:else}
													<select
														name="all:{group.instance.id}"
														class="select select-bordered select-sm w-full"
														aria-label="Wer hält alle Teile von {block.name} in {group.label}"
														disabled={!open}
														value={shared ?? MIXED_CHOICE}
														onfocus={() => widen(group.instance.id)}
														onpointerdown={() => widen(group.instance.id)}
													>
														<option value="">— nicht besetzt —</option>
														<!-- "Lass jeden Teil bei dem, der ihn hat." Always offered, because the
												     dropdown has to be able to *show* it: a cohort whose parts are held
												     by different people has no one name to put here. -->
														<option value={MIXED_CHOICE}>— je Teil verschieden —</option>
														{#each sections as section (section.label)}
															<optgroup label={section.label}>
																{#each section.candidates as candidate (candidateValue(candidate))}
																	<option value={candidateValue(candidate)}>
																		{candidateLabel(candidate, desired, load)}
																	</option>
																{/each}
															</optgroup>
														{/each}
													</select>
													{#if elsewhere.length > 0}
														<p class="text-base-content/80 mt-1 text-xs">
															Ein Teil hält {elsewhere.join(', ')}.
														</p>
													{/if}
												{/if}
												{#if wishesHere.length > 0}
													<!-- Each entry with its level, most wanted first. One hue in three
												     strengths as on the wish page, and the word always beside it, so
												     the colour is never the only carrier. -->
													<p
														class="text-base-content/80 mt-1 flex flex-wrap items-center gap-1 text-xs"
													>
														<span>Gewünscht von:</span>
														{#each wishersByPriority(wishesHere) as wish (wish.id)}
															<span
																class="border-base-300 text-base-content rounded border px-1.5 py-0.5 {WISH_PRIORITY_TINTS[
																	wish.priority
																]}"
																data-priority={wish.priority}
															>
																{wisherLabel(wish)} · {WISH_PRIORITY_LABELS[wish.priority]}
															</span>
														{/each}
													</p>
												{/if}
												<!-- Once the dean's office has asked, or once somebody confirmed anyway. -->
												{#if holders.length > 0 && (askedToConfirm || holders.some((h) => h.state !== 'OPEN'))}
													<p class="mt-1 flex flex-wrap items-center gap-1 text-xs">
														{#each holders as h (h.personId)}
															<span
																class="badge {CONFIRMATION_BADGES[h.state]} badge-sm"
																title={CONFIRMATION_HINTS[h.state]}
															>
																{holders.length > 1 ? `${h.name}: ` : ''}{CONFIRMATION_LABELS[
																	h.state
																]}
															</span>
														{/each}
													</p>
												{/if}
												<!-- A refusal belongs to a part, and the parts may be folded away. Where
											     they are, it is said here instead of nowhere. -->
												{#if !split}
													{#each [...new Set(refusals)] as message (message)}
														<span class="badge badge-error mt-1 whitespace-normal">{message}</span>
													{/each}
												{/if}
											</td>
											<td class="align-top">
												<!-- Only where the parts carry the same note: where they do not, there is
											     no one note to edit, and a field showing an empty one would claim
											     otherwise. -->
												{#if own.length === 0}
													<!-- No note to give: nobody here holds anything. -->
												{:else if sharedNote !== null}
													<input
														type="text"
														name="allnote:{group.instance.id}"
														value={sharedNote}
														maxlength="500"
														placeholder="z. B. vertretungsweise"
														class="input input-bordered input-sm w-full"
														aria-label="Notiz zu allen Teilen von {block.name} in {group.label}"
														disabled={!open}
													/>
												{:else}
													<span class="text-base-content/80 text-xs">Notizen stehen je Teil.</span>
												{/if}
												{#if adoptable && open}
													<p class="text-base-content/80 mt-1 text-xs" data-testid="wish-note">
														Notiz im Wunsch: „{adoptable}“
														<button
															type="button"
															class="btn btn-ghost btn-xs"
															aria-label="Notiz aus dem Wunsch für {block.name} in {group.label} übernehmen"
															onclick={() => adoptWishNote(group.instance.id, adoptable)}
														>
															übernehmen
														</button>
													</p>
												{/if}
												<!-- How the cohort is taught, for all of its parts. The originals travel
											     beside the controls: an unticked box sends nothing, and the save only
											     writes a cohort whose controls differ from what was drawn. -->
												{#if group.instance.delivery}
													{@const formatRefusal =
														refusalFor.get(`format:${group.instance.id}`) ??
														refusalFor.get(`cie:${group.instance.id}`)}
													<input
														type="hidden"
														name="fmt0:{group.instance.id}"
														value={group.instance.delivery}
													/>
													<input
														type="hidden"
														name="en0:{group.instance.id}"
														value={String(group.instance.taughtInEnglish ?? false)}
													/>
													<input
														type="hidden"
														name="cie0:{group.instance.id}"
														value={String(group.instance.cie ?? false)}
													/>
													<div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
														<select
															name="fmt:{group.instance.id}"
															class="select select-bordered select-xs w-40"
															aria-label="Durchführung von {block.name} in {group.label}"
															disabled={!open}
															value={group.instance.delivery}
														>
															{#each Object.entries(DELIVERY_LABELS) as [value, label] (value)}
																<option {value}>{label}</option>
															{/each}
														</select>
														<CohortLanguage
															id={group.instance.id}
															subject="{block.name} in {group.label}"
															englishPossible={group.instance.module.englishPossible}
															taughtInEnglish={group.instance.taughtInEnglish}
															taughtInEnglishOverridden={group.instance.taughtInEnglishOverridden}
															cie={group.instance.cie}
															disabled={!open}
														/>
													</div>
													{#if formatRefusal}
														<span class="badge badge-error mt-1 whitespace-normal">
															{formatRefusal}
														</span>
													{/if}
												{/if}
												<!-- Which seminar the cohort is, for an umbrella module planned as one cohort
											     per seminar: the title is often settled with the lecturer at the
											     staffing. Only where the module has several cohorts here or a topic is
											     already set, like on the demand page. -->
												{#if (cohortsOfModule.get(block.id) ?? 0) > 1 || group.instance.topic}
													{@const topicRefusal = refusalFor.get(`topic:${group.instance.id}`)}
													<input
														type="hidden"
														name="topic0:{group.instance.id}"
														value={group.instance.topic ?? ''}
													/>
													<input
														type="text"
														name="topic:{group.instance.id}"
														value={group.instance.topic ?? ''}
														maxlength={MAX_TOPIC_LENGTH}
														placeholder="Thema"
														title="Welches Seminar dieser Zug ist, etwa bei einem Sammelmodul."
														class="input input-bordered input-xs mt-1 w-full"
														aria-label="Thema von {block.name} in {group.label}"
														disabled={!open}
													/>
													{#if topicRefusal}
														<span class="badge badge-error mt-1 whitespace-normal">
															{topicRefusal}
														</span>
													{/if}
												{/if}
											</td>
											<td class="align-top text-right">
												<div class="flex items-center justify-end gap-2">
													{#if divisible}
														<label
															class="flex items-center justify-end gap-1 text-xs whitespace-nowrap"
															title={partsSummary(group.rows)}
														>
															<input
																type="checkbox"
																class="split-toggle checkbox checkbox-xs"
																aria-label="Die {group.rows
																	.length} Teile von {group.label} einzeln besetzen"
																checked={split}
																onchange={(event) =>
																	(expanded[group.instance.id] = event.currentTarget.checked)}
															/>
															{group.rows.length} Teile
														</label>
													{/if}
													{#if open}
														{@render rowMenu(group, block.name)}
													{/if}
												</div>
											</td>
										</tr>

										{#if divisible}
											{#each group.rows as row (row.part.id)}
												{@const refusal = refusalFor.get(row.part.id)}
												<!-- Rendered whether or not they are shown: the save carries every field,
											     and it is that which lets the cohort's dropdown and the parts be
											     ranked by what they say. -->
												<tr data-collapsed>
													<td class="text-base-content/80 pl-8 align-top text-sm" data-label="Teil">
														{row.heading}
														{#if row.part.sharedAcrossTracks}
															<span
																class="badge badge-ghost badge-xs ml-1"
																title="Wird für beide Züge gehalten und zählt einmal."
															>
																zugübergreifend
															</span>
														{/if}
													</td>
													<td></td>
													<td class="align-top text-right text-sm whitespace-nowrap">
														{partHours(row.part)}
													</td>
													<td>
														{#if row.part.taughtBy}
															<!-- Another faculty's: no dropdown, because there is nobody here to
														     put on it, and the backend would refuse a name. -->
															<span class="badge badge-ghost whitespace-normal">
																hält {row.part.taughtBy}
															</span>
														{:else}
															<!-- The value is `p:<id>` or `t:<id>`; the backend takes exactly one
													     of the two and canonicalises a teacher who has an account. -->
															<select
																name="who:{row.part.id}"
																class="select select-bordered select-sm w-full"
																aria-label="Wer hält {row.heading} in {group.label}, {block.name}"
																disabled={!open}
																value={currentValue(row.assignment)}
																onfocus={() => widen(group.instance.id)}
																onpointerdown={() => widen(group.instance.id)}
															>
																<option value="">— nicht besetzt —</option>
																{#each sections as section (section.label)}
																	<optgroup label={section.label}>
																		{#each section.candidates as candidate (candidateValue(candidate))}
																			<option value={candidateValue(candidate)}>
																				{candidateLabel(candidate, desired, load)}
																			</option>
																		{/each}
																	</optgroup>
																{/each}
															</select>
														{/if}
														{#if refusal}
															<span class="badge badge-error mt-1 whitespace-normal">
																{refusal}
															</span>
														{/if}
													</td>
													<td>
														{#if !row.part.taughtBy}
															<input
																type="text"
																name="note:{row.part.id}"
																value={row.assignment?.note ?? ''}
																maxlength="500"
																placeholder="z. B. vertretungsweise"
																class="input input-bordered input-sm w-full"
																aria-label="Notiz zu {row.heading} in {group.label}"
																disabled={!open}
															/>
														{/if}
													</td>
													<td></td>
												</tr>
											{/each}
										{/if}
									</tbody>
								{/each}
							{/each}
						{/each}
					</table>
				</div>

				<div
					class="bg-base-100 border-base-300 sticky bottom-0 mt-6 flex items-center gap-3 border-t py-3"
				>
					<button type="submit" class="btn btn-ghost btn-sm">Alles speichern</button>
					<span class="text-base-content/70 text-sm" aria-live="polite">
						{#if saving}
							Wird gespeichert …
						{:else if form?.message}
							{form.message}
						{:else if savedOnce || form}
							{savedHint(form?.saved ?? 0)}
							{#if (form?.refusals ?? []).length > 0}
								{(form?.refusals ?? []).length} Zeile(n) nicht — siehe oben.
							{/if}
						{:else}
							Änderungen werden automatisch gespeichert.
						{/if}
					</span>
				</div>
			</form>
		{/if}
	{/if}
{/if}

<!--
	The exception to the exception, behind a cog: splitting a part — the lecture half with
	us, half with another faculty — and leaving a part to another faculty.

	A popover and not a dropdown list, for the same reason as in the demand planning: the
	table sits in `overflow-x-auto`, and a dropdown would be cut off at the edge. Without
	JavaScript: the browser does the opening via `popovertarget`, and the buttons belong to
	the table's form, with their own `formaction`. The fields inside carry the part in their
	name, because they travel along with every submission of the table and only those
	belonging to the pressed button are read.

	Deliberately without the words of the table row in the buttons: the content is hidden
	but is in the document, and a second „3 Teile“ would make every locator on it ambiguous.
	-->
{#snippet carriedOver(own: readonly string[])}
	{#each filterFields as field (field.name)}
		{#if !own.includes(field.name) && field.value !== ''}
			<input type="hidden" name={field.name} value={field.value} />
		{/if}
	{/each}
{/snippet}

{#snippet rowMenu(group: CohortGroup, moduleName: string)}
	{@const menuId = `part-menu-${group.instance.id}`}
	<button
		type="button"
		class="btn btn-xs"
		popovertarget={menuId}
		aria-label="Teile von {moduleName} in {group.label} aufteilen oder abgeben"
		title="Aufteilen oder an eine andere Fakultät abgeben"
	>
		<GearIcon class="size-4" />
	</button>
	<div
		id={menuId}
		popover="auto"
		class="border-base-300 bg-base-100 text-base-content m-auto w-[min(32rem,92vw)] rounded-lg border p-4 text-left shadow-lg backdrop:bg-neutral/30"
	>
		<div class="flex flex-col gap-3 text-sm">
			<div class="flex items-start justify-between gap-2">
				<h3 class="font-medium">{moduleName} · {group.label}</h3>
				<button
					type="button"
					class="btn btn-ghost btn-xs"
					popovertarget={menuId}
					popovertargetaction="hide"
					aria-label="Menü schließen"
				>
					✕
				</button>
			</div>
			<p class="text-base-content/80">
				Für den Ausnahmefall: einen Teil zwischen zwei Personen aufteilen, oder einen Teil einer
				anderen Fakultät überlassen. Die SWS der Instanz bleiben dabei gleich; was eine andere
				Fakultät hält, wird hier nicht besetzt und zählt nicht zum SWS-Controlling.
			</p>

			{#each group.rows as row (row.part.id)}
				{@const half = divisionDefault(row.part)}
				<section class="border-base-300 flex flex-col gap-2 border-t pt-2">
					<h4 class="font-medium">
						{row.heading}
						<span class="text-base-content/80 font-normal">· {partHours(row.part)}</span>
					</h4>

					{#if row.part.taughtBy}
						<div class="flex flex-wrap items-center gap-2">
							<span>Hält {row.part.taughtBy}.</span>
							<button
								type="submit"
								formaction={actionUrl('taughtBy')}
								name="clearPart"
								value={row.part.id}
								class="btn btn-xs"
							>
								Wieder selbst halten
							</button>
						</div>
					{:else}
						{#if half !== null && row.part.teachingHours != null && row.part.teachingHours > 0.25}
							<div class="flex flex-wrap items-center gap-2">
								<label class="flex items-center gap-1">
									<input
										type="number"
										name="divide:{row.part.id}"
										value={half}
										min="0.25"
										max={row.part.teachingHours - 0.25}
										step="0.25"
										class="input input-bordered input-xs w-20"
										aria-label="SWS, die von {row.heading} abgetrennt werden"
									/>
									SWS
								</label>
								<button
									type="submit"
									formaction={actionUrl('divide')}
									name="partId"
									value={row.part.id}
									class="btn btn-xs"
								>
									abtrennen
								</button>
							</div>
							{#if row.assignment}
								<p class="text-base-content/80 text-xs">
									{row.assignment.assignee.name} behält dann den Rest.
								</p>
							{/if}
						{/if}

						<div class="flex flex-wrap items-center gap-2">
							<input
								type="text"
								name="taughtBy:{row.part.id}"
								maxlength="80"
								placeholder="z. B. FK 04"
								class="input input-bordered input-xs w-32"
								aria-label="Fakultät, die {row.heading} hält"
							/>
							<button
								type="submit"
								formaction={actionUrl('taughtBy')}
								name="partId"
								value={row.part.id}
								class="btn btn-xs"
								disabled={row.assignment !== null}
								title={row.assignment !== null
									? 'Erst die Zuteilung lösen — besetzte Teile werden nicht abgegeben.'
									: undefined}
							>
								an andere Fakultät
							</button>
						</div>
					{/if}

					{#if row.part.dividedFrom}
						<div>
							<button
								type="submit"
								formaction={actionUrl('rejoin')}
								name="partId"
								value={row.part.id}
								class="btn btn-xs"
								disabled={row.assignment !== null}
							>
								wieder zusammenführen
							</button>
						</div>
					{/if}
				</section>
			{/each}
		</div>
	</div>
{/snippet}
