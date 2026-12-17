<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { resolve } from '$app/paths';
	import { enhance } from '#lib/enhance.ts';
	import { stackedTable } from '#lib/stackedTable.ts';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import { semesterName } from '#lib/semester.ts';
	import { formatMoment } from '#lib/tokens.ts';
	import { DUTY_LABELS } from '#lib/catalogue.ts';
	import type { DutyStatus } from '#lib/gql/__generated__/graphql.ts';
	import {
		DUTY_SHORT,
		MARKED_KINDS,
		TEACHER_MARKS,
		hasOpenNote,
		hiddenRowsKey,
		parseHiddenRows,
		teachersText,
		timetableGroups,
		timetableOrderParam,
		timetableRows,
		transferCounts,
		visibleGroups
	} from '#lib/timetable.ts';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	/** The tick is the timetabling office's; the dean's office reads it. The backend decides. */
	const mayMark = $derived((data.session?.effectiveRoles ?? []).includes('TIMETABLER'));

	const rows = $derived(
		timetableRows(
			data.instances,
			data.assignments,
			data.timetable?.transfers ?? [],
			data.timetable?.notes ?? [],
			data.teachers,
			data.timetable?.assignmentNotes ?? []
		)
	);
	const openNotes = $derived(rows.filter(hasOpenNote).length);
	const counts = $derived(transferCounts(rows));
	const groups = $derived(timetableGroups(rows, data.selected.order));

	let hideTransferred = $state(false);
	let onlyOpenNotes = $state(false);
	const hidden = new SvelteSet<string>();
	let loadedFor = '';

	/** Hidden rows live in this browser only, per semester. */
	function loadHidden() {
		if (typeof localStorage === 'undefined') return;
		loadedFor = data.selected.semester;
		hidden.clear();
		for (const id of parseHiddenRows(localStorage.getItem(hiddenRowsKey(loadedFor))))
			hidden.add(id);
	}
	function storeHidden() {
		if (typeof localStorage === 'undefined') return;
		localStorage.setItem(hiddenRowsKey(data.selected.semester), JSON.stringify([...hidden]));
	}
	onMount(loadHidden);
	$effect(() => {
		if (data.selected.semester !== loadedFor) loadHidden();
	});

	function hide(id: string) {
		hidden.add(id);
		storeHidden();
	}
	function showAll() {
		hidden.clear();
		storeHidden();
	}

	const shown = $derived(visibleGroups(groups, { hideTransferred, hidden, onlyOpenNotes }));
	const semesterTabs = $derived([...data.semesters].reverse());

	const saving = new SvelteSet<string>();
	function save(id: string) {
		return () => {
			saving.add(id);
			return async ({ update }: { update: (options?: { reset?: boolean }) => Promise<void> }) => {
				await update({ reset: false });
				saving.delete(id);
			};
		};
	}
	/** The badge colour per level; the short mark beside the code says the same without colour. */
	const dutyColour: Record<DutyStatus, string> = {
		COMPULSORY: 'badge-primary',
		ELECTIVE: 'badge-ghost',
		MIXED: 'badge-secondary'
	};

	function refusalFor(id: string): string | null {
		return form && form.id === id && form.error ? form.error : null;
	}
</script>

<svelte:head>
	<title>Zuteilung · Stundenplanung · Tallox</title>
</svelte:head>

<div class="flex flex-col gap-4">
	<div>
		<h1 class="text-2xl font-semibold">Stundenplanung</h1>
		<p class="text-base-content/80 max-w-3xl text-sm">
			Alle Veranstaltungen eines Semesters mit ihren Plangruppen, Teilen und Lehrenden, zum
			Übertragen ins ZPA. Tallox überträgt nichts selbst: Die Felder lassen sich mit dem Knopf
			daneben kopieren, der Name einer Veranstaltung führt auf ihre Seite unter Module, und der
			Haken „übernommen“ in der Spalte „ZPA“ hält fest, was schon drüben ist. Ändert sich danach
			etwas, steht dort „geändert seit Übernahme“ mit dem, was sich geändert hat. Zu jeder Zeile
			gibt es eine Anmerkung für Eure eigenen Todos; darunter stehen die Notizen, die die
			Fachgruppenleitung zur Zuteilung geschrieben hat, je Teil zum Abhaken. Unter
			<a class="link" href={resolve('/konto/benachrichtigungen')}>Benachrichtigungen</a> lässt sich eine
			Mail abonnieren, sobald sich etwas Übernommenes ändert.
		</p>
	</div>

	<form method="GET" class="flex flex-wrap items-end gap-2">
		<label class="flex flex-col gap-1">
			<span class="label-text text-sm">Semester</span>
			<select
				name="semester"
				onchange={(e) => e.currentTarget.form?.requestSubmit()}
				class="select select-sm w-56 max-w-full"
			>
				{#each semesterTabs as s (s.code)}
					<option value={s.code} selected={s.code === data.selected.semester}>
						{semesterName(s.code)}
					</option>
				{/each}
			</select>
		</label>
		<label class="flex flex-col gap-1">
			<span class="label-text text-sm">Gruppiert nach</span>
			<select
				name="sortierung"
				onchange={(e) => e.currentTarget.form?.requestSubmit()}
				class="select select-sm w-56 max-w-full"
			>
				<option value={timetableOrderParam('course')} selected={data.selected.order === 'course'}>
					Veranstaltung
				</option>
				<option
					value={timetableOrderParam('programme')}
					selected={data.selected.order === 'programme'}
				>
					Studiengang
				</option>
				<option value={timetableOrderParam('teacher')} selected={data.selected.order === 'teacher'}>
					Lehrende
				</option>
			</select>
		</label>
		<noscript><button type="submit" class="btn btn-sm">Anzeigen</button></noscript>
	</form>

	{#if data.selected.semester === ''}
		<p class="text-base-content/80 text-sm">Bitte ein Semester wählen.</p>
	{:else if data.timetable}
		{#if !data.timetable.reviewsComplete || !data.timetable.assignmentsPublished}
			<div class="border-base-300 bg-base-100 flex flex-col gap-1 rounded-lg border p-4 text-sm">
				{#if !data.timetable.reviewsComplete}
					<p class="text-base-content/90">
						<span class="badge badge-warning badge-sm align-middle">vorläufig</span>
						Review noch nicht abgeschlossen: {data.timetable.reviewed} von {data.timetable
							.programmes}
						Studiengängen haben „Review fertig“ gemeldet. Bis dahin kann sich noch einiges ändern.
					</p>
				{/if}
				{#if !data.timetable.assignmentsPublished}
					<p class="text-base-content/90">
						<span class="badge badge-ghost badge-sm align-middle">nicht veröffentlicht</span>
						Die Zuteilung ist noch nicht veröffentlicht; das Kollegium sieht sie noch nicht.
					</p>
				{/if}
			</div>
		{/if}

		<div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
			<p class="text-base-content/80">
				{rows.length} Plangruppen · {counts.transferred} übernommen · {counts.changed} geändert seit Übernahme
				· {counts.open} offen{#if openNotes > 0}
					· {openNotes} offene Anmerkungen{/if}
			</p>
			<label class="flex items-center gap-2">
				<input type="checkbox" class="checkbox checkbox-sm" bind:checked={hideTransferred} />
				Übernommene ausblenden
			</label>
			<label class="flex items-center gap-2">
				<input type="checkbox" class="checkbox checkbox-sm" bind:checked={onlyOpenNotes} />
				Nur offene Anmerkungen
			</label>
			{#if hidden.size > 0}
				<button type="button" class="btn btn-ghost btn-xs" onclick={showAll}>
					{hidden.size} ausgeblendete wieder einblenden
				</button>
			{/if}
		</div>

		<p class="text-base-content/80 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
			<span>„Studiengänge“ laut ZPA-Modulkatalog, der eigene zuerst:</span>
			{#each ['COMPULSORY', 'ELECTIVE', 'MIXED'] as const as level (level)}
				<span class="badge badge-sm {dutyColour[level]}">{DUTY_SHORT[level]}</span>
				<span>{DUTY_LABELS[level]}</span>
			{/each}
		</p>

		<p
			class="text-base-content/80 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
			data-testid="timetable-teacher-legend"
		>
			<span>Lehrende laut ZPA, ohne Markierung Professuren der FK07:</span>
			{#each MARKED_KINDS as kind (kind)}
				{@const mark = TEACHER_MARKS[kind]}
				{#if mark}
					<span class="badge badge-sm {mark.colour}">{mark.short}</span>
					<span>{mark.label}</span>
				{/if}
			{/each}
		</p>

		{#if rows.length === 0}
			<p class="text-base-content/80 text-sm">In diesem Semester ist nichts geplant.</p>
		{:else if shown.length === 0}
			<p class="text-base-content/80 text-sm">Alles ausgeblendet.</p>
		{/if}

		{#each shown as group (group.key)}
			<section class="border-base-300 bg-base-100 rounded-lg border p-4" aria-label={group.heading}>
				<h2 class="flex items-center gap-1 font-medium">
					{#if group.moduleId}
						<a class="link" href={resolve('/module/[id]', { id: group.moduleId })}>
							{group.heading}
						</a>
					{:else}
						{group.heading}
					{/if}
					<CopyButton text={group.heading} label={group.heading} />
				</h2>
				<div class="mt-3">
					<table class="table-sm table table-stack min-w-[48rem]" use:stackedTable>
						<thead>
							<tr>
								{#if data.selected.order !== 'course'}<th>Veranstaltung</th>{/if}
								<th>Plangruppe</th>
								<th>Teile und Lehrende</th>
								<th>Format</th>
								<th>Studiengänge</th>
								<th>ZPA</th>
								<!-- A fixed width, so that opening the editor does not push the other columns. -->
								<th class="w-48">Anmerkung</th>
								<th><span class="sr-only">Ausblenden</span></th>
							</tr>
						</thead>
						<tbody>
							{#each group.rows as row (row.instanceId)}
								<tr data-testid="timetable-row" data-cohort={row.cohort}>
									{#if data.selected.order !== 'course'}
										<td class="align-top">
											<a
												class="link font-medium"
												href={resolve('/module/[id]', { id: row.moduleId })}
											>
												{row.course}
											</a>
											<CopyButton text={row.course} label={row.course} />
										</td>
									{/if}
									<td class="align-top whitespace-nowrap">
										{row.cohort}
										<CopyButton text={row.cohort} label={row.cohort} />
										{#if row.moduleName || (data.selected.order === 'course' && !group.moduleId)}
											<!-- A seminar's module, or the module itself where the heading cannot link. -->
											<div class="text-base-content/80 text-xs">
												<a class="link" href={resolve('/module/[id]', { id: row.moduleId })}>
													{row.moduleName ?? row.course}
												</a>
											</div>
										{/if}
									</td>
									<td class="align-top">
										{#if row.coveredBy}
											<span class="text-base-content/80 text-sm">{row.coveredBy}</span>
										{:else if row.parts.length === 0}
											<span class="text-base-content/80 text-sm">keine Teile</span>
										{/if}
										<ul class="flex flex-col gap-0.5">
											{#each row.parts as part (part.id)}
												<li class="flex flex-wrap items-center gap-x-2">
													<span class="text-base-content/80 text-sm">{part.label}</span>
													{#if part.heldWith}
														<span class="text-base-content/80 text-xs">({part.heldWith})</span>
													{/if}
													{#if part.holder}
														<span>{part.holder}</span>
														{#if part.holderMark}
															<span
																class="badge badge-sm {part.holderMark.colour}"
																title={part.holderMark.title}
																data-testid="teacher-mark"
															>
																{part.holderMark.short}<span class="sr-only">
																	, {part.holderMark.title}
																</span>
															</span>
														{/if}
														<CopyButton text={part.holder} label={part.holder} />
														{#if part.holderMail}
															<span class="inline-flex items-center" data-testid="teacher-mail">
																<span class="text-base-content/80 text-xs">Mail</span>
																<CopyButton text={part.holderMail} label={part.holderMail} />
															</span>
														{/if}
													{:else}
														<span class="badge badge-warning badge-sm">nicht besetzt</span>
													{/if}
												</li>
											{/each}
										</ul>
										{#if row.teachers.length > 1}
											<div class="mt-1 flex items-center gap-1 text-xs">
												<span class="text-base-content/80">alle Lehrenden</span>
												<CopyButton
													text={teachersText(row)}
													label={`alle Lehrenden von ${row.cohort}`}
												/>
											</div>
										{/if}
									</td>
									<td class="align-top">
										<div class="flex flex-wrap gap-1">
											{#if row.cie}<span class="badge badge-info badge-sm">CiE</span>{/if}
											{#if row.block}<span class="badge badge-secondary badge-sm">Block</span>{/if}
											{#if row.english}<span class="badge badge-ghost badge-sm">Englisch</span>{/if}
											{#if !row.cie && !row.block && !row.english}
												<span class="text-base-content/80 text-sm">wöchentlich</span>
											{/if}
										</div>
									</td>
									<td class="align-top" data-testid="timetable-programmes">
										<ul class="flex flex-wrap items-center gap-1">
											{#if row.ownDuty}
												<li>
													<span
														class="badge badge-sm {dutyColour[row.ownDuty]} font-semibold"
														title={`${row.programmeCode} (eigener Studiengang): ${DUTY_LABELS[row.ownDuty]}`}
													>
														{row.programmeCode}
														{DUTY_SHORT[row.ownDuty]}<span class="sr-only">
															, eigener Studiengang, {DUTY_LABELS[row.ownDuty]}
														</span>
													</span>
												</li>
											{/if}
											{#each row.alsoIn as other (other.code)}
												<li>
													<span
														class="badge badge-sm {dutyColour[other.duty]}"
														title={`${other.code}: ${DUTY_LABELS[other.duty]}`}
													>
														{other.code}
														{DUTY_SHORT[other.duty]}<span class="sr-only">
															, {DUTY_LABELS[other.duty]}
														</span>
													</span>
												</li>
											{/each}
										</ul>
										{#if row.alsoIn.length === 0 && !row.ownDuty}
											<span class="text-base-content/80 text-sm">nicht im ZPA-Katalog</span>
										{/if}
									</td>
									<td class="align-top">
										{#if mayMark}
											<form
												method="POST"
												action={row.state === 'transferred' ? '?/clear' : '?/mark'}
												use:enhance={save(row.instanceId)}
											>
												<input type="hidden" name="semester" value={data.selected.semester} />
												<input type="hidden" name="courseInstance" value={row.instanceId} />
												<button
													type="submit"
													role="switch"
													aria-checked={row.state === 'transferred'}
													aria-label={`${row.cohort} ins ZPA übernommen`}
													disabled={saving.has(row.instanceId)}
													class="btn btn-xs whitespace-nowrap {row.state === 'transferred'
														? 'btn-primary'
														: 'btn-outline'}"
												>
													{#if saving.has(row.instanceId)}
														<span class="loading loading-spinner loading-xs" aria-hidden="true"
														></span>
													{/if}
													übernommen
												</button>
											</form>
										{:else if row.state === 'transferred'}
											<span class="badge badge-success badge-sm">übernommen</span>
										{:else if row.state === 'open'}
											<span class="text-base-content/80 text-sm">offen</span>
										{/if}
										{#if row.state === 'changed'}
											<div class="mt-1">
												<span class="badge badge-error badge-sm">geändert seit Übernahme</span>
												<p class="text-base-content/80 text-xs">
													{row.changes.join(', ')}
													{#if mayMark}· erneut abhaken, wenn im ZPA nachgezogen{/if}
												</p>
											</div>
										{/if}
										{#if row.transferredAt}
											<p class="text-base-content/80 text-xs">
												{formatMoment(row.transferredAt)}{row.transferredBy
													? ` · ${row.transferredBy}`
													: ''}
											</p>
										{/if}
										{#if refusalFor(row.instanceId)}
											<p class="text-base-content/80 text-xs" role="alert">
												<span class="badge badge-error badge-sm">nicht gespeichert</span>
												{refusalFor(row.instanceId)}
											</p>
										{/if}
									</td>
									<td class="align-top" data-testid="timetable-note">
										{#if row.note}
											<p
												class="text-sm whitespace-pre-line {row.note.done
													? 'line-through opacity-70'
													: ''}"
											>
												{row.note.body}
											</p>
											<p class="text-base-content/80 text-xs">
												{#if row.note.done}<span class="badge badge-success badge-sm">
														erledigt
													</span>{/if}
												{formatMoment(row.note.updatedAt)}{row.note.updatedBy
													? ` · ${row.note.updatedBy}`
													: ''}
											</p>
										{:else if !mayMark && row.assignmentNotes.length === 0}
											<span class="text-base-content/80 text-sm">–</span>
										{/if}
										{#if mayMark}
											<details class="mt-1">
												<summary class="link text-xs">
													{row.note ? 'Anmerkung bearbeiten' : 'Anmerkung schreiben'}
												</summary>
												<form
													method="POST"
													action="?/note"
													class="mt-1 flex flex-col gap-1"
													use:enhance={save(`note:${row.instanceId}`)}
												>
													<input type="hidden" name="semester" value={data.selected.semester} />
													<input type="hidden" name="courseInstance" value={row.instanceId} />
													<textarea
														name="body"
														rows="2"
														maxlength="2000"
														class="textarea textarea-bordered textarea-sm w-full"
														aria-label={`Anmerkung zu ${row.course} ${row.cohort}`}
														>{row.note?.body ?? ''}</textarea
													>
													<label class="flex items-center gap-2 text-xs">
														<input
															type="checkbox"
															name="done"
															class="checkbox checkbox-xs"
															checked={row.note?.done ?? false}
														/>
														erledigt
													</label>
													<button
														type="submit"
														class="btn btn-xs btn-outline self-start"
														disabled={saving.has(`note:${row.instanceId}`)}
													>
														Speichern
													</button>
													<p class="text-base-content/80 text-xs">
														Leer speichern entfernt die Anmerkung.
													</p>
												</form>
											</details>
										{/if}
										{#if row.assignmentNotes.length > 0}
											<div
												class="mt-2 flex flex-col gap-1"
												data-testid="timetable-assignment-notes"
											>
												<p class="text-base-content/80 text-xs font-medium">Aus der Zuteilung</p>
												<ul class="flex flex-col gap-1">
													{#each row.assignmentNotes as n (n.assignmentId)}
														<li data-testid="timetable-assignment-note">
															<p class="text-sm {n.done ? 'line-through opacity-70' : ''}">
																<span class="text-base-content/80 text-xs">{n.partLabel}:</span>
																{n.body}
															</p>
															{#if mayMark}
																<form
																	method="POST"
																	action="?/assignmentNote"
																	use:enhance={save(`anote:${n.assignmentId}`)}
																>
																	<input
																		type="hidden"
																		name="semester"
																		value={data.selected.semester}
																	/>
																	<input
																		type="hidden"
																		name="courseInstance"
																		value={row.instanceId}
																	/>
																	<input type="hidden" name="assignment" value={n.assignmentId} />
																	<input
																		type="hidden"
																		name="done"
																		value={n.done ? 'false' : 'true'}
																	/>
																	<button
																		type="submit"
																		role="switch"
																		aria-checked={n.done}
																		aria-label={`Notiz zu ${n.partLabel} in ${row.cohort} erledigt`}
																		disabled={saving.has(`anote:${n.assignmentId}`)}
																		class="btn btn-xs {n.done ? 'btn-success' : 'btn-outline'}"
																	>
																		erledigt
																	</button>
																</form>
															{:else if n.done}
																<span class="badge badge-success badge-sm">erledigt</span>
															{/if}
														</li>
													{/each}
												</ul>
											</div>
										{/if}
									</td>
									<td class="align-top" data-label="">
										<button
											type="button"
											class="btn btn-ghost btn-xs"
											aria-label={`${row.course} ${row.cohort} ausblenden`}
											title="Ausblenden — nur in diesem Browser"
											onclick={() => hide(row.instanceId)}
										>
											ausblenden
										</button>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</section>
		{/each}
	{/if}
</div>
