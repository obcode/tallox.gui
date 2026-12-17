import { describe, expect, it } from 'vitest';
import type { InstancePartKind } from '#lib/gql/__generated__/graphql.ts';
import {
	borrowedFromLabel,
	englishClosed,
	byProgramme,
	byYear,
	cohortLabel,
	compareWithPrevious,
	demandRows,
	facultiesElsewhere,
	groupParts,
	groupsOf,
	taughtEntirelyElsewhere,
	hoursLabel,
	instanceRows,
	instancesByYear,
	moduleRows,
	alsoPlannedLabel,
	alsoPlannedShort,
	cohortCount,
	coverageLabel,
	coverageHostLabel,
	coversLabel,
	poolOffers,
	trackRange,
	formatBadges,
	formatChanges,
	cieChanges,
	cieChangesAroundFormat,
	englishHeldByCie,
	rowListsCie,
	partGroupLabel,
	partLabel,
	plannedHours,
	splitDrift,
	storedTrackHours,
	previousComparableSemester,
	separatelyPlannedIn,
	splitSummary,
	sharingState,
	trackLetters,
	topicChanges,
	withTopic,
	MAX_TRACKS,
	arrangeByBasket,
	basketOptions,
	firstBasket,
	inBasket,
	sortByBasket,
	tickedEstimates,
	withoutEmptyParams,
	type DemandRow,
	type InstanceLike,
	type ModuleLike,
	type ReadInstanceLike
} from './demand';

describe('cohortLabel', () => {
	it('assembles the label the faculty reads', () => {
		expect(cohortLabel('IF', 3, 'A')).toBe('IF3A');
		expect(cohortLabel('IF', 1, '')).toBe('IF1');
	});

	// IF3A and IFA differ by one character and mean different things. A label that quietly left
	// the year out would be read as a name rather than as a gap.
	it('spells out a missing cohort year instead of leaving it out', () => {
		expect(cohortLabel('IF', null, 'A')).toBe('IF?A');
		expect(cohortLabel('IF', undefined, '')).toBe('IF?');
	});
});

describe('partLabel', () => {
	it('names the kind and the hours', () => {
		expect(partLabel({ kind: 'LECTURE', teachingHours: 2 })).toBe('Vorlesung 2 SWS');
		expect(partLabel({ kind: 'LAB', teachingHours: 2.5 })).toBe('Praktikum 2,5 SWS');
	});

	// Zero is a statement — this part credits nobody with anything — and it is not the same
	// statement as "nobody has said yet", which is the ordinary state of a fresh declaration.
	it('says when nobody has stated the hours rather than showing a zero', () => {
		expect(partLabel({ kind: 'LAB', teachingHours: null })).toBe('Praktikum (SWS offen)');
	});
});

describe('hoursLabel', () => {
	it('renders whole numbers without decimals', () => {
		expect(hoursLabel(8)).toBe('8 SWS');
		expect(hoursLabel(2.5)).toBe('2,5 SWS');
	});
});

describe('borrowedFromLabel', () => {
	it('names the cohort that holds the part', () => {
		expect(borrowedFromLabel('IF', 'A')).toBe('IF…A');
	});

	// Halfway through splitting one cohort into two the sibling has no letter yet. Inventing one
	// would be worse than saying less.
	it('says less when the sibling has no letter yet', () => {
		expect(borrowedFromLabel('IF', '')).toBe('einem anderen Zug');
	});

	// The first argument is the *reading* cohort's programme. Where the part is held by another
	// programme entirely, rendering it would be a confident lie: "DE…A" for a part held by GS.
	it('names the other study programme where one holds the part', () => {
		expect(borrowedFromLabel('GS', 'A', 'DE')).toBe('DE…A');
		expect(borrowedFromLabel('GS', '', 'DE')).toBe('DE');
	});
});

describe('alsoPlannedLabel', () => {
	it('says nothing when nobody else offers it', () => {
		expect(alsoPlannedLabel([])).toBe('');
	});

	// The case the whole area exists to make avoidable, and which nothing said out loud until now:
	// two programmes running the same event separately because neither knew about the other.
	it('names who else is offering the module separately', () => {
		expect(
			alsoPlannedLabel([{ id: 'a', track: '', programmeSemester: 5, programme: { code: 'GS' } }])
		).toBe('auch in GS5 geplant (getrennt)');
	});

	it('names all of them where there are several', () => {
		expect(
			alsoPlannedLabel([
				{ id: 'a', track: '', programmeSemester: 5, programme: { code: 'GS' } },
				{ id: 'b', track: 'A', programmeSemester: 3, programme: { code: 'ID' } }
			])
		).toBe('auch in GS5, ID3A geplant (getrennt)');
	});

	// The planning table's columns are narrow. The long form wrapped to five lines beside a
	// stepper, and the only part carrying anything is the list in the middle.
	it('drops the sentence where there is no room for one', () => {
		const others = [
			{ id: 'a', track: '', programmeSemester: 5, programme: { code: 'GS' } },
			{ id: 'b', track: 'A', programmeSemester: 3, programme: { code: 'ID' } }
		];
		expect(alsoPlannedShort(others)).toBe('auch: GS5, ID3A');
		expect(alsoPlannedShort([])).toBe('');
	});
});

describe('separatelyPlannedIn', () => {
	const other = (id: string, code: string) => ({
		id,
		track: '',
		programmeSemester: 5,
		programme: { code }
	});
	const rowWith = (...tracks: { alsoPlannedSeparately: ReturnType<typeof other>[] }[]) =>
		({
			module: module('m'),
			programmeSemester: 1,
			planned: true,
			teachingHours: 0,
			tracks: tracks.map((t, i) => ({
				track: String.fromCharCode(65 + i),
				groups: 1,
				borrowedKinds: [],
				...t
			}))
		}) as unknown as DemandRow;

	// The backend answers per instance, because that is what it has. "Somebody else also offers
	// this" is true of the module, so the row asks once — rendering it per cohort said the same
	// sentence twice for a module with two of them.
	it('folds the cohorts into one list', () => {
		const row = rowWith(
			{ alsoPlannedSeparately: [other('x', 'GS')] },
			{ alsoPlannedSeparately: [other('x', 'GS')] }
		);
		expect(separatelyPlannedIn(row).map((o) => o.id)).toEqual(['x']);
	});

	it('keeps what only one cohort names', () => {
		const row = rowWith(
			{ alsoPlannedSeparately: [other('x', 'GS')] },
			{ alsoPlannedSeparately: [other('y', 'ID')] }
		);
		expect(separatelyPlannedIn(row).map((o) => o.id)).toEqual(['x', 'y']);
	});

	it('is empty where nobody else offers it', () => {
		expect(separatelyPlannedIn(rowWith({ alsoPlannedSeparately: [] }))).toEqual([]);
	});
});

describe('coverageLabel and coversLabel', () => {
	const asked = {
		acceptedAt: null,
		instance: { id: 'i', track: 'A', programmeSemester: 3, programme: { code: 'DE' } }
	};
	const agreed = {
		acceptedAt: '2026-08-27T10:00:00Z',
		instance: { id: 'i', track: 'A', programmeSemester: 3, programme: { code: 'DE' } }
	};

	// An unanswered request and a standing agreement are different states, and the cohort looks
	// the same in both — no parts either way while the request is pending is *not* true, but the
	// badge is what tells the two apart at a glance.
	it('tells an unanswered request from an agreement', () => {
		expect(coverageLabel(agreed)).toBe('gemeinsam mit DE3A, dort gehalten');
		expect(coverageLabel(asked)).toBe('Anfrage an DE3A läuft');
	});

	it('says it the other way round on the side that holds the event', () => {
		expect(coversLabel(agreed)).toBe('hält auch für DE3A');
		expect(coversLabel(asked)).toBe('Anfrage von DE3A');
	});
});

describe('pools: coverage by every cohort of the holder', () => {
	const pool = (acceptedAt: string | null, tracks: string[]) => ({
		acceptedAt,
		allTracks: true,
		tracks,
		instance: { id: 'i', track: 'A', programmeSemester: 6, programme: { code: 'PA' } }
	});

	it('writes cohort letters as runs', () => {
		expect(trackRange(['A', 'B', 'C', 'D'])).toBe('A–D');
		expect(trackRange(['B', 'A'])).toBe('A, B');
		expect(trackRange(['A', 'B', 'C', 'E'])).toBe('A–C, E');
		expect(trackRange(['C'])).toBe('C');
		expect(trackRange([''])).toBe('');
	});

	it('names the holder by its cohorts, not by the anchor', () => {
		expect(coverageHostLabel(pool(null, ['A', 'B', 'C']))).toBe('PA6 A–C (Pool)');
		expect(coverageLabel(pool('2026-12-15T10:00:00Z', ['A', 'B', 'C']))).toBe(
			'gemeinsam mit PA6 A–C (Pool), dort gehalten'
		);
		expect(coverageLabel(pool(null, ['A', 'B']))).toBe('Anfrage an PA6 A, B (Pool) läuft');
		// An ordinary link still names its one cohort.
		expect(coverageHostLabel({ ...pool(null, ['A']), allTracks: false })).toBe('PA6A');
	});

	it('says on each holding cohort that it is a pool', () => {
		const guest = {
			acceptedAt: '2026-12-15T10:00:00Z',
			allTracks: true,
			tracks: ['A', 'B'],
			instance: { id: 'g', track: '', programmeSemester: 6, programme: { code: 'PB' } }
		};
		expect(coversLabel(guest)).toBe('hält auch für PB6 (Pool über alle Züge)');
		expect(coversLabel({ ...guest, acceptedAt: null })).toBe(
			'Anfrage von PB6 (Pool über alle Züge)'
		);
	});

	it('offers a pool for each programme with two or more cohorts', () => {
		const c = (id: string, code: string, track: string) => ({
			id,
			track,
			programmeSemester: 6,
			programme: { code }
		});
		expect(
			poolOffers([c('b', 'PA', 'B'), c('a', 'PA', 'A'), c('z', 'PZ', ''), c('c', 'PA', 'C')])
		).toEqual([{ anchorId: 'a', tracks: ['A', 'B', 'C'], label: 'PA6 A–C (Pool)' }]);
	});
});

// A module of the catalogue, with only what the table reads.
function module(id: string, overrides: Partial<ModuleLike> = {}): ModuleLike {
	return {
		id,
		name: `Modul ${id}`,
		practicalKind: 'LAB',
		splitIsEstimated: true,
		plannable: true,
		components: [],
		proposedComponents: [
			{ kind: 'LECTURE', teachingHours: 2 },
			{ kind: 'LAB', teachingHours: 2 }
		],
		programmeSemester: 1,
		...overrides
	};
}

// The instance carries its whole module, the way the query hands it over: an instance may point
// at a module the catalogue filter does not return, and then this is where the module comes from.
function instance(
	moduleId: string,
	track: string,
	groups: number,
	overrides: Partial<InstanceLike<ModuleLike>> = {}
): InstanceLike<ModuleLike> {
	const parts: { kind: InstancePartKind; teachingHours: number; sharedAcrossTracks: boolean }[] = [
		{ kind: 'LECTURE', teachingHours: 2, sharedAcrossTracks: false }
	];
	for (let i = 0; i < groups; i++) {
		parts.push({ kind: 'LAB', teachingHours: 2, sharedAcrossTracks: false });
	}
	return {
		id: `${moduleId}-${track}`,
		track,
		programmeSemester: 1,
		teachingHours: 2 + groups * 2,
		module: module(moduleId),
		parts,
		borrowedParts: [],
		...overrides
	};
}

describe('groupsOf', () => {
	it('counts the parts of the practical kind', () => {
		expect(groupsOf(instance('m', '', 3).parts, 'LAB')).toBe(3);
	});

	// A lecture held for both cohorts is neither a group nor this cohort's, and counting it would
	// put a number in the stepper that nobody set.
	it('does not count a part held for the sibling cohorts', () => {
		const parts = [
			{ kind: 'LAB' as const, teachingHours: 2, sharedAcrossTracks: false },
			{ kind: 'LAB' as const, teachingHours: 2, sharedAcrossTracks: true }
		];
		expect(groupsOf(parts, 'LAB')).toBe(1);
	});

	// Half a laboratory given by another faculty is still one laboratory group. The backend counts
	// the same way; a stepper that counted the piece would add a group on the next save.
	it('does not count a piece cut off a group', () => {
		const parts = [
			{ id: 'lab', kind: 'LAB' as const, teachingHours: 1 },
			{ kind: 'LAB' as const, teachingHours: 1, dividedFrom: 'lab', taughtBy: 'FK 04' }
		];
		expect(groupsOf(parts, 'LAB')).toBe(1);
	});

	// A module that is nothing but a lecture has no practical unit, and the stepper is not shown.
	it('counts nothing where there is no practical kind', () => {
		expect(groupsOf(instance('m', '', 2).parts, null)).toBe(0);
	});
});

describe('demandRows', () => {
	// A thesis is not planned: no row to tick, and no proposal from last year either.
	it('leaves independent work out of the catalogue rows', () => {
		const rows = demandRows(
			[module('m'), module('thesis', { independentWork: true, plannable: false })],
			[],
			[instance('thesis', '', 1)],
			'2026-WS'
		);
		expect(rows.map((r) => r.module.id)).toEqual(['m']);
	});

	// Declared before the rule: still real demand, and only a visible row can be taken out.
	it('keeps independent work that is already planned', () => {
		const thesis = module('thesis', { independentWork: true, plannable: false });
		const rows = demandRows([thesis], [{ ...instance('thesis', '', 1), module: thesis }], []);
		expect(rows).toHaveLength(1);
		expect(rows[0].planned).toBe(true);
		expect(rows[0].foreign).toBeFalsy();
	});

	it('shows the cohorts a module is planned in', () => {
		const rows = demandRows(
			[module('m')],
			[instance('m', 'A', 3), instance('m', 'B', 2)],
			[],
			'2026-WS'
		);
		expect(rows[0].planned).toBe(true);
		expect(rows[0].tracks).toEqual([
			{
				track: 'A',
				groups: 3,
				instanceId: 'm-A',
				borrowedKinds: [],
				lecturePartId: undefined,
				sharedPartId: undefined,
				coveredBy: null,
				covers: [],
				alsoPlannedSeparately: []
			},
			{
				track: 'B',
				groups: 2,
				instanceId: 'm-B',
				borrowedKinds: [],
				lecturePartId: undefined,
				sharedPartId: undefined,
				coveredBy: null,
				covers: [],
				alsoPlannedSeparately: []
			}
		]);
		expect(rows[0].teachingHours).toBe(14);
	});

	// The takeover, as a prefilled row rather than a button: what the module had a year ago,
	// marked as a proposal, and worth nothing until somebody saves it.
	it('proposes what the previous comparable semester had', () => {
		const rows = demandRows([module('m')], [], [instance('m', '', 2)], '2026-WS');
		expect(rows[0].planned).toBe(false);
		expect(rows[0].proposedFrom).toBe('2026-WS');
		expect(rows[0].tracks).toEqual([{ track: '', groups: 2, borrowedKinds: [] }]);
		// A proposal costs the faculty nothing, because it is not planned.
		expect(rows[0].teachingHours).toBe(0);
	});

	it('leaves a module nobody has planned or had before empty', () => {
		const rows = demandRows([module('m')], [], [], '2026-WS');
		expect(rows[0].tracks).toEqual([]);
		expect(rows[0].proposedFrom).toBeUndefined();
	});

	// What is planned wins over what was: somebody who has already changed this semester must not
	// see last year's numbers back.
	it('prefers this semester over the previous one', () => {
		const rows = demandRows(
			[module('m')],
			[instance('m', '', 1)],
			[instance('m', '', 3)],
			'2026-WS'
		);
		expect(rows[0].tracks[0].groups).toBe(1);
	});
});

describe('trackLetters', () => {
	// One cohort has no letter: IF1 rather than IF1A, which is what the faculty says.
	it('gives a single cohort no letter', () => {
		expect(trackLetters(1)).toEqual(['']);
	});

	it('letters two or more', () => {
		expect(trackLetters(2)).toEqual(['A', 'B']);
		expect(trackLetters(3)).toEqual(['A', 'B', 'C']);
	});

	// Raising the number must not rename what is there — the letters people already say out loud.
	it('keeps the letters that exist', () => {
		expect(trackLetters(3, ['A', 'B'])).toEqual(['A', 'B', 'C']);
		expect(trackLetters(2, ['A', 'B', 'C'])).toEqual(['A', 'B']);
	});

	// The one rename that has to happen: a cohort with no letter beside a second one.
	it('letters an unlettered cohort when a second appears', () => {
		expect(trackLetters(2, [''])).toEqual(['A', 'B']);
	});

	// Two cohorts of one module are two instances of one identity, and the backend refuses the
	// whole save for it. Filling the free slots by position produced exactly that as soon as the
	// letters in use were not A, B, C from the start.
	it('never proposes a letter that is already in use', () => {
		expect(trackLetters(3, ['B', 'C'])).toEqual(['B', 'C', 'A']);
		expect(trackLetters(2, ['B'])).toEqual(['B', 'A']);
		expect(new Set(trackLetters(4, ['C'])).size).toBe(4);
	});

	// An umbrella seminar planned as one cohort per seminar uses the whole alphabet, and every
	// letter it proposes has to be one the backend accepts: a single capital, none twice.
	it('letters as many cohorts as the backend allows', () => {
		const letters = trackLetters(MAX_TRACKS, ['N', 'A']);
		expect(letters).toHaveLength(26);
		expect(new Set(letters).size).toBe(26);
		expect(letters.every((l) => /^[A-Z]$/.test(l))).toBe(true);
	});

	it('keeps a single cohort as it is', () => {
		expect(trackLetters(1, ['A'])).toEqual(['A']);
		expect(trackLetters(0)).toEqual([]);
	});
});

describe('byYear', () => {
	it('groups by cohort year and sums the hours', () => {
		const rows = demandRows(
			[module('m'), module('n', { programmeSemester: 3 })],
			[instance('m', '', 2), instance('n', '', 1, { programmeSemester: 3 })],
			[],
			'2026-WS'
		);
		const groups = byYear(rows);
		expect(groups.map((g) => g.programmeSemester)).toEqual([1, 3]);
		expect(groups[0].teachingHours).toBe(6);
		expect(groups[1].teachingHours).toBe(4);
	});

	it('puts the rows without a year last', () => {
		const rows = demandRows(
			[module('m', { programmeSemester: null }), module('n')],
			[],
			[],
			'2026-WS'
		);
		expect(byYear(rows).map((g) => g.programmeSemester)).toEqual([1, null]);
	});
});

describe('compareWithPrevious', () => {
	it('counts the modules that came and went, and the hours', () => {
		const now = [instance('a', '', 2), instance('b', '', 1)];
		const before = [instance('a', '', 1), instance('c', '', 1)];
		expect(compareWithPrevious(now, before)).toEqual({
			added: 1,
			removed: 1,
			hoursBefore: 8,
			hoursAfter: 10
		});
	});
});

describe('previousComparableSemester', () => {
	// The same term a year earlier, never the semester immediately before: 89 modules of the real
	// catalogue run only in the winter, and prefilling a summer from the winter before it would
	// propose a list of modules that cannot run.
	it('is the same term a year earlier', () => {
		expect(previousComparableSemester('2027-SS')).toBe('2026-SS');
		expect(previousComparableSemester('2026-WS')).toBe('2025-WS');
	});

	it('answers nothing for a code that is not one', () => {
		expect(previousComparableSemester('WS 2026')).toBe('');
	});
});

describe('demandRows and the modules the filter does not return', () => {
	// The defect this fixes: the header counted the instance and the table had no row for it,
	// so the page said "3 Instanzen" above two lines. Worse than the arithmetic — a row that is
	// not on the screen cannot have its tick taken away, and planDemand only touches what it is
	// told about, so the instance could not be withdrawn at all.
	it('makes a row for an instance whose module is not in the catalogue list', () => {
		const rows = demandRows([module('a')], [instance('foreign', '', 2)], [], '2026-WS');

		expect(rows).toHaveLength(2);
		const extra = rows.find((r) => r.module.id === 'foreign');
		expect(extra?.foreign).toBe(true);
		expect(extra?.planned).toBe(true);
		expect(extra?.tracks).toHaveLength(1);
		// Its hours are the instance's, so the column and the header agree.
		expect(extra?.teachingHours).toBe(6);
	});

	// The ordinary rows are not marked, or the badge would say nothing.
	it('marks only the rows the catalogue did not produce', () => {
		const rows = demandRows([module('a')], [instance('a', '', 1)], [], '2026-WS');
		expect(rows).toHaveLength(1);
		expect(rows[0].foreign).toBeUndefined();
	});

	// Two cohorts of one unlisted module are one row with two cohorts, exactly as for a listed
	// one — the extra rows go through the same builder.
	it('folds the cohorts of an unlisted module into one row', () => {
		const rows = demandRows(
			[],
			[instance('foreign', 'A', 2), instance('foreign', 'B', 1)],
			[],
			'2026-WS'
		);
		expect(rows).toHaveLength(1);
		expect(rows[0].tracks.map((t) => t.track)).toEqual(['A', 'B']);
	});
});

describe('sharingState', () => {
	const rowOf = (tracks: { track: string; groups: number; parts: InstanceLike['parts'] }[]) =>
		demandRows(
			[module('m')],
			tracks.map((t, i) => ({
				id: `m-${i}`,
				track: t.track,
				programmeSemester: 1,
				teachingHours: 4,
				module: module('m'),
				parts: t.parts,
				borrowedParts: []
			})),
			[],
			'2026-WS'
		)[0];

	const lecture = (id: string, shared = false) => ({
		id,
		kind: 'LECTURE' as const,
		teachingHours: 2,
		sharedAcrossTracks: shared
	});
	const lab = { id: 'lab', kind: 'LAB' as const, teachingHours: 2, sharedAcrossTracks: false };

	// With one cohort there is nobody to share with, and the backend says so too.
	it('offers nothing for a module that runs once', () => {
		expect(sharingState(rowOf([{ track: '', groups: 1, parts: [lecture('a'), lab] }]))).toEqual({});
	});

	it('offers the first cohort’s lecture for merging', () => {
		const state = sharingState(
			rowOf([
				{ track: 'A', groups: 1, parts: [lecture('a'), lab] },
				{ track: 'B', groups: 1, parts: [lecture('b'), lab] }
			])
		);
		expect(state).toEqual({ mergeablePartId: 'a' });
	});

	// Once it is shared, what is offered is the way back — sharing is a judgement that gets
	// revised, and the undo has to be as easy as the merge.
	it('offers the shared lecture for splitting again', () => {
		const state = sharingState(
			rowOf([
				{ track: 'A', groups: 1, parts: [lecture('a', true), lab] },
				{ track: 'B', groups: 1, parts: [lab] }
			])
		);
		expect(state).toEqual({ sharedPartId: 'a' });
	});
});

describe('plannedHours', () => {
	const split = [
		{ kind: 'LECTURE' as const, teachingHours: 4 },
		{ kind: 'LAB' as const, teachingHours: 2 }
	];

	// The number the faculty pays: a six-hour module with two laboratory groups is eight hours of
	// teaching, not six. Summing the module's own figure is the plausible-looking wrong answer.
	it('multiplies the practical unit by the groups', () => {
		expect(plannedHours(split, 'LAB', [{ groups: 2 }])).toBe(8);
		expect(plannedHours(split, 'LAB', [{ groups: 1 }])).toBe(6);
	});

	it('adds up over the cohorts', () => {
		expect(plannedHours(split, 'LAB', [{ groups: 3 }, { groups: 2 }])).toBe(10 + 8);
	});

	// A lecture held once for both cohorts is counted at the cohort that holds it and nowhere
	// else. Counting it twice is exactly the mistake the shared part exists to prevent.
	it('does not count what a sibling cohort holds', () => {
		expect(
			plannedHours(split, 'LAB', [{ groups: 1 }, { groups: 1, borrowedKinds: ['LECTURE'] }])
		).toBe(6 + 2);
	});

	it('is nothing without a split', () => {
		expect(plannedHours([], 'LAB', [{ groups: 2 }])).toBe(0);
	});

	// A cohort another study programme holds costs nothing at all: the event happens once and is
	// counted at the programme that holds it.
	it('counts nothing for a cohort another programme holds', () => {
		expect(plannedHours(split, 'LAB', [{ groups: 1 }, { groups: 1, covered: true }])).toBe(6);
	});

	// Its own flag rather than trusting the borrowed list to name every unit of the split. The
	// borrowed list is what the holding cohort actually holds; a split naming a unit that cohort
	// does not run would otherwise be charged to a cohort holding no teaching whatsoever — which
	// is how a covered cohort ends up with a plausible-looking non-zero number.
	it('counts nothing even where the split names a unit the holder does not run', () => {
		const withExercise = [...split, { kind: 'EXERCISE' as const, teachingHours: 1 }];
		expect(
			plannedHours(withExercise, 'LAB', [
				{ groups: 1, covered: true, borrowedKinds: ['LECTURE', 'LAB'] }
			])
		).toBe(0);
	});

	// A module that is nothing but a lecture has no practical unit, so the figure multiplies
	// nothing and the lecture is counted once.
	it('ignores the groups where there is no practical unit', () => {
		expect(plannedHours([{ kind: 'LECTURE', teachingHours: 4 }], null, [{ groups: 3 }])).toBe(4);
	});
});

describe('splitDrift', () => {
	// The reported case: a placeholder planned as lecture 2 + lab 4 with two groups, the lab
	// corrected to 2 afterwards. The parts keep 2 + 4 + 4 = 10; the split says 2 + 2 + 2 = 6.
	const corrected = {
		splitIsEstimated: false,
		practicalKind: 'LAB' as const,
		components: [
			{ kind: 'LECTURE' as const, teachingHours: 2 },
			{ kind: 'LAB' as const, teachingHours: 2 }
		]
	};

	it('reports stored parts that no longer follow the split', () => {
		expect(splitDrift(corrected, 10, [{ groups: 2 }])).toEqual({ stored: 10, bySplit: 6 });
	});

	it('is null where the parts follow the split', () => {
		expect(splitDrift(corrected, 6, [{ groups: 2 }])).toBeNull();
	});

	// An estimate cannot be carried over — the backend refuses with MODULE_NOT_DECOMPOSED — so
	// there is nothing to offer and nothing to say.
	it('is null for an estimated or missing split', () => {
		expect(splitDrift({ ...corrected, splitIsEstimated: true }, 10, [{ groups: 2 }])).toBeNull();
		expect(splitDrift({ ...corrected, components: [] }, 10, [{ groups: 2 }])).toBeNull();
	});

	it('is null for a row with no stored cohort', () => {
		expect(splitDrift(corrected, 0, [])).toBeNull();
	});

	it('tolerates the rounding of decimal hours', () => {
		const decimal = {
			...corrected,
			components: [{ kind: 'LECTURE' as const, teachingHours: 0.1 }]
		};
		expect(
			splitDrift(decimal, 0.30000000000000004, [{ groups: 0 }, { groups: 0 }, { groups: 0 }])
		).toBeNull();
	});

	// A lecture held once for two cohorts and a cohort another programme holds are not drift:
	// both are already part of what the split gives the stored cohorts.
	it('reads a shared lecture and a covered cohort the way the stored sum does', () => {
		const tracks = [
			storedTrackHours(
				{
					parts: [
						{ kind: 'LECTURE', teachingHours: 2, sharedAcrossTracks: true },
						{ kind: 'LAB', teachingHours: 2 }
					]
				},
				'LAB'
			),
			storedTrackHours(
				{
					parts: [{ kind: 'LAB', teachingHours: 2 }],
					borrowedParts: [{ part: { kind: 'LECTURE' } }]
				},
				'LAB'
			),
			storedTrackHours({ parts: [], coveredBy: { acceptedAt: '2026-10-01T00:00:00Z' } }, 'LAB')
		];
		expect(splitDrift(corrected, 6, tracks)).toBeNull();
	});

	// A divided lab is still one group, and its pieces add up to the hours it had.
	it('counts a divided part once', () => {
		const track = storedTrackHours(
			{
				parts: [
					{ kind: 'LECTURE', teachingHours: 2 },
					{ id: 'lab', kind: 'LAB', teachingHours: 1 },
					{ kind: 'LAB', teachingHours: 1, dividedFrom: 'lab', taughtBy: 'FK 04' }
				]
			},
			'LAB'
		);
		expect(track.groups).toBe(1);
		expect(splitDrift(corrected, 4, [track])).toBeNull();
	});
});

describe('splitSummary', () => {
	it('writes the unit once, at the end', () => {
		expect(
			splitSummary([
				{ kind: 'LECTURE', teachingHours: 4 },
				{ kind: 'LAB', teachingHours: 2 }
			])
		).toBe('Vorlesung 4 + Praktikum 2 SWS');
	});

	it('marks a part with no hours as a gap rather than a zero', () => {
		expect(splitSummary([{ kind: 'LAB', teachingHours: null }])).toBe('Praktikum ? SWS');
	});

	it('is empty for a module with nothing to show', () => {
		expect(splitSummary([])).toBe('');
	});
});

// An instance as the overview reads it: module and programme come with it.
function readInstance(
	moduleId: string,
	track: string,
	groups: number,
	overrides: Partial<ReadInstanceLike> = {}
): ReadInstanceLike {
	const parts: { kind: InstancePartKind; teachingHours: number; sharedAcrossTracks: boolean }[] = [
		{ kind: 'LECTURE', teachingHours: 2, sharedAcrossTracks: false }
	];
	for (let i = 0; i < groups; i++) {
		parts.push({ kind: 'LAB', teachingHours: 2, sharedAcrossTracks: false });
	}
	return {
		id: `${moduleId}-${track}`,
		track,
		programmeSemester: 1,
		teachingHours: 2 + 2 * groups,
		module: module(moduleId),
		programme: { code: 'IF', title: 'Informatik' },
		parts,
		borrowedParts: [],
		...overrides
	};
}

describe('another faculty', () => {
	const ours = { kind: 'LECTURE' as const, teachingHours: 2 };
	const theirs = { kind: 'LAB' as const, teachingHours: 2, taughtBy: 'FK 04' };

	it('names each faculty once', () => {
		expect(facultiesElsewhere([ours, theirs, { ...theirs }])).toEqual(['FK 04']);
		expect(facultiesElsewhere([ours])).toEqual([]);
	});

	// A cohort with no parts is covered or unfinished — its teaching is ours, or not settled.
	it('teaches a cohort entirely only where every part is theirs', () => {
		expect(taughtEntirelyElsewhere([theirs, { ...theirs, kind: 'LECTURE' }])).toBe(true);
		expect(taughtEntirelyElsewhere([ours, theirs])).toBe(false);
		expect(taughtEntirelyElsewhere([])).toBe(false);
	});
});

describe('groupParts', () => {
	// Four identical laboratory lines is not what anybody is reading — the number is.
	it('folds parts of the same kind and size into one entry with a count', () => {
		const groups = groupParts([
			{ kind: 'LECTURE', teachingHours: 2 },
			{ kind: 'LAB', teachingHours: 2 },
			{ kind: 'LAB', teachingHours: 2 },
			{ kind: 'LAB', teachingHours: 2 }
		]);
		expect(groups).toEqual([
			{ kind: 'LECTURE', teachingHours: 2, count: 1, shared: false },
			{ kind: 'LAB', teachingHours: 2, count: 3, shared: false }
		]);
	});

	// The order is the split's, not the alphabet's: the lecture is what people know a module by.
	it('keeps the order the parts arrive in', () => {
		const groups = groupParts([
			{ kind: 'LAB', teachingHours: 2 },
			{ kind: 'LECTURE', teachingHours: 4 }
		]);
		expect(groups.map((g) => g.kind)).toEqual(['LAB', 'LECTURE']);
	});

	// A shared lecture is a different thing from an unshared one of the same size, and folding
	// the two together would hide which cohort holds it.
	it('keeps a shared part apart from an identical unshared one', () => {
		const groups = groupParts([
			{ kind: 'LECTURE', teachingHours: 2, sharedAcrossTracks: true },
			{ kind: 'LECTURE', teachingHours: 2, sharedAcrossTracks: false }
		]);
		expect(groups).toHaveLength(2);
		expect(groups[0].shared).toBe(true);
	});

	// Another faculty's half of a lecture is not ours, and folding it into our line would hide that.
	it('keeps a part another faculty teaches apart, and says who', () => {
		const groups = groupParts([
			{ kind: 'LECTURE', teachingHours: 2 },
			{ kind: 'LECTURE', teachingHours: 2, taughtBy: 'FK 04' }
		]);
		expect(groups).toEqual([
			{ kind: 'LECTURE', teachingHours: 2, count: 1, shared: false },
			{ kind: 'LECTURE', teachingHours: 2, count: 1, shared: false, taughtBy: 'FK 04' }
		]);
		expect(partGroupLabel(groups[1])).toBe('Vorlesung 2 SWS, hält FK 04');
	});

	// A lecture of 2 + 2 held divided is one lecture, not "Vorlesung 2 SWS ×2".
	it('keeps a piece apart from the part it was cut from', () => {
		const groups = groupParts([
			{ id: 'l', kind: 'LECTURE', teachingHours: 2 },
			{ kind: 'LECTURE', teachingHours: 2, dividedFrom: 'l' }
		]);
		expect(groups.map(partGroupLabel)).toEqual(['Vorlesung 2 SWS', 'Vorlesung – Anteil 2 SWS']);
	});

	// Two groups of different sizes are two facts, not one with a count of two.
	it('does not fold parts of the same kind and different sizes', () => {
		const groups = groupParts([
			{ kind: 'LAB', teachingHours: 2 },
			{ kind: 'LAB', teachingHours: 4 }
		]);
		expect(groups.map((g) => g.count)).toEqual([1, 1]);
	});
});

describe('partGroupLabel', () => {
	it('adds a multiplier only where there is more than one', () => {
		expect(partGroupLabel({ kind: 'LAB', teachingHours: 2, count: 3, shared: false })).toBe(
			'Praktikum 2 SWS ×3'
		);
		expect(partGroupLabel({ kind: 'LECTURE', teachingHours: 2, count: 1, shared: false })).toBe(
			'Vorlesung 2 SWS'
		);
	});

	it('says when a part is held for every cohort', () => {
		expect(partGroupLabel({ kind: 'LECTURE', teachingHours: 2, count: 1, shared: true })).toBe(
			'Vorlesung 2 SWS, für alle Züge'
		);
	});

	it('spells an unsettled figure as a gap rather than a zero', () => {
		expect(partGroupLabel({ kind: 'LAB', teachingHours: null, count: 2, shared: false })).toBe(
			'Praktikum (SWS offen) ×2'
		);
	});
});

describe('instanceRows', () => {
	it('makes one row per instance, labelled the way the faculty reads it', () => {
		const rows = instanceRows([readInstance('m', 'A', 3), readInstance('m', 'B', 2)]);

		expect(rows.map((r) => r.label)).toEqual(['IF1A', 'IF1B']);
		expect(rows[0].parts).toEqual([
			{ kind: 'LECTURE', teachingHours: 2, count: 1, shared: false },
			{ kind: 'LAB', teachingHours: 2, count: 3, shared: false }
		]);
		expect(rows[0].teachingHours).toBe(8);
	});

	// The two cohorts of one module have to stand together, or the line that borrows a lecture
	// sits nowhere near the line that holds it and reads as a cohort with no lecture at all.
	it('sorts by cohort year, then module, then cohort', () => {
		const rows = instanceRows([
			readInstance('b', 'B', 0, { module: module('b'), programmeSemester: 3 }),
			readInstance('a', '', 0, { module: module('a'), programmeSemester: 3 }),
			readInstance('b', 'A', 0, { module: module('b'), programmeSemester: 3 }),
			readInstance('c', '', 0, { module: module('c'), programmeSemester: 1 })
		]);
		expect(rows.map((r) => `${r.module.id}${r.track}`)).toEqual(['c', 'a', 'bA', 'bB']);
	});

	// Rows with no cohort year come last: they are the work still to do, and a list that opened
	// with them would read as a list of problems. "No year" means neither the instance nor the
	// regulations say one — the regulations are asked second, exactly as the planning table does.
	it('puts the rows nobody has filed under a year at the end', () => {
		const rows = instanceRows([
			readInstance('a', '', 0, {
				programmeSemester: null,
				module: module('a', { programmeSemester: null })
			}),
			readInstance('b', '', 0, { programmeSemester: 5 })
		]);
		expect(rows.map((r) => r.programmeSemester)).toEqual([5, null]);
	});

	it('falls back to what the regulations say when the instance names no year', () => {
		const rows = instanceRows([
			readInstance('a', '', 0, {
				programmeSemester: null,
				module: module('a', { programmeSemester: 4 })
			})
		]);
		expect(rows[0].programmeSemester).toBe(4);
		expect(rows[0].label).toBe('IF4');
	});

	it('carries the borrowed parts, with the cohort that holds them', () => {
		const rows = instanceRows([
			readInstance('m', 'B', 2, {
				borrowedParts: [{ fromTrack: 'A', part: { kind: 'LECTURE', teachingHours: 2 } }]
			})
		]);
		expect(rows[0].borrowed).toEqual([{ fromTrack: 'A', fromProgramme: null, kind: 'LECTURE' }]);
	});

	// The cross-programme case: the line has no parts and 0 SWS, and without saying who holds its
	// teaching it reads as a cohort somebody forgot to finish.
	it('says who holds the teaching of a covered cohort', () => {
		const coverage = {
			acceptedAt: '2026-08-27T10:00:00Z',
			instance: { id: 'host', track: '', programme: { code: 'DE' } }
		};
		const rows = instanceRows([
			readInstance('m', '', 2, {
				parts: [],
				teachingHours: 0,
				borrowedParts: [
					{
						fromTrack: '',
						fromProgramme: { code: 'DE' },
						part: { kind: 'LECTURE', teachingHours: 2 }
					}
				],
				coveredBy: coverage
			})
		]);
		expect(rows[0].teachingHours).toBe(0);
		expect(rows[0].parts).toEqual([]);
		expect(rows[0].coveredBy).toEqual(coverage);
		expect(rows[0].borrowed).toEqual([{ fromTrack: '', fromProgramme: 'DE', kind: 'LECTURE' }]);
	});
});

describe('instancesByYear', () => {
	it('groups by cohort year and sums what each one costs', () => {
		const groups = instancesByYear(
			moduleRows([
				readInstance('a', '', 1, { programmeSemester: 1 }),
				readInstance('b', '', 2, { programmeSemester: 3 })
			])
		);
		expect(groups.map((g) => g.programmeSemester)).toEqual([1, 3]);
		expect(groups.map((g) => g.teachingHours)).toEqual([4, 6]);
	});
});

describe('byProgramme', () => {
	// "What does the faculty offer next semester" is asked before anybody knows which programme
	// a module belongs to, so the overview groups by one rather than insisting on one.
	it('groups by study programme, by code, and sums each one', () => {
		const groups = byProgramme(
			moduleRows([
				readInstance('a', '', 1, { programme: { code: 'IG', title: 'Wirtschaftsinformatik' } }),
				readInstance('b', '', 1, { programme: { code: 'IF', title: 'Informatik' } }),
				readInstance('c', '', 2, { programme: { code: 'IF', title: 'Informatik' } })
			])
		);
		expect(groups.map((g) => g.code)).toEqual(['IF', 'IG']);
		expect(groups[0].teachingHours).toBe(10);
		expect(groups[0].title).toBe('Informatik');
	});

	// A programme whose title the catalogue does not carry is still a programme.
	it('falls back to the code when there is no title', () => {
		const groups = byProgramme(
			moduleRows([readInstance('a', '', 0, { programme: { code: 'WA' } })])
		);
		expect(groups[0].title).toBe('WA');
	});
});

describe('moduleRows', () => {
	// The correction: a module offered in two cohorts is one subject offered twice, not two
	// subjects. The planning table has always shown it once, and a reader who moves between the
	// two screens has to find the same list on each.
	it('shows a module once, with its cohorts inside it', () => {
		const rows = moduleRows([readInstance('m', 'A', 3), readInstance('m', 'B', 2)]);

		expect(rows).toHaveLength(1);
		expect(rows[0].cohorts.map((c) => c.label)).toEqual(['IF1A', 'IF1B']);
		// The hours are the module's total, and the column says exactly that.
		expect(rows[0].teachingHours).toBe(8 + 6);
	});

	// What differs between the cohorts stays visible: three laboratory groups against two.
	it('keeps the parts each cohort holds itself', () => {
		const rows = moduleRows([readInstance('m', 'A', 3), readInstance('m', 'B', 2)]);
		expect(rows[0].cohorts[0].parts.at(-1)?.count).toBe(3);
		expect(rows[0].cohorts[1].parts.at(-1)?.count).toBe(2);
	});

	// A cohort with a topic is one seminar of an umbrella module, and a row of its own; the
	// module's cohorts without one stay together.
	it('gives a cohort with a topic a row of its own', () => {
		const rows = moduleRows([
			readInstance('m', 'A', 0, { topic: 'Design Thinking' }),
			readInstance('m', 'B', 0, { topic: 'AI Fundamentals' }),
			readInstance('m', 'C', 0),
			readInstance('m', 'D', 0, { topic: '  ' })
		]);
		expect(rows.map((r) => [r.topic, r.cohorts.map((c) => c.label)])).toEqual([
			['Design Thinking', ['IF1A']],
			['AI Fundamentals', ['IF1B']],
			[undefined, ['IF1C', 'IF1D']]
		]);
	});

	// Two programmes offering one module are two demands — the difference between them is what
	// the dean's office's import/export figures are about.
	it('keeps the same module apart when two programmes offer it', () => {
		const rows = moduleRows([
			readInstance('m', '', 1, { programme: { code: 'IF' } }),
			readInstance('m', '', 1, { programme: { code: 'IG' } })
		]);
		expect(rows).toHaveLength(2);
		expect(rows.map((r) => r.programme.code).sort()).toEqual(['IF', 'IG']);
	});

	it('keeps the order instanceRows sorted them into', () => {
		const rows = moduleRows([
			readInstance('b', '', 0, { module: module('b'), programmeSemester: 3 }),
			readInstance('a', '', 0, { module: module('a'), programmeSemester: 1 })
		]);
		expect(rows.map((r) => r.module.id)).toEqual(['a', 'b']);
	});
});

describe('cohortCount', () => {
	// The summary line says both figures — modules and instances — because they answer
	// different questions: how many subjects, and how many things to assign.
	it('counts the cohorts across the module rows', () => {
		const rows = moduleRows([
			readInstance('m', 'A', 1),
			readInstance('m', 'B', 1),
			readInstance('n', '', 1)
		]);
		expect(rows).toHaveLength(2);
		expect(cohortCount(rows)).toBe(3);
	});
});

describe('the note beside the row', () => {
	// One note per row, read off the first cohort: the table writes the same sentence to every
	// cohort of a module, so they agree unless somebody wrote them apart through the API.
	it('is read off the first cohort', () => {
		const rows = demandRows(
			[module('m')],
			[
				instance('m', 'A', 1, { note: 'IF4 (alt) und IF2 (neu)' }),
				instance('m', 'B', 1, { note: '' })
			],
			[],
			'2026-WS'
		);
		expect(rows[0].note).toBe('IF4 (alt) und IF2 (neu)');
	});

	// A proposal carries last year's note with last year's cohorts, as a copy does: a reason that
	// is a year out of date and visible beats one that went missing.
	it('is proposed along with the previous semester', () => {
		const rows = demandRows(
			[module('m')],
			[],
			[instance('m', '', 1, { note: 'einmalig doppelt' })],
			'2026-WS'
		);
		expect(rows[0].note).toBe('einmalig doppelt');
		expect(demandRows([module('m')], [], [], '2026-WS')[0].note).toBe('');
	});

	it('stands beside the module row of the overview', () => {
		const rows = moduleRows([
			readInstance('m', 'A', 1, { note: 'IF4 (alt) und IF2 (neu)' }),
			readInstance('m', 'B', 1, { note: 'IF4 (alt) und IF2 (neu)' })
		]);
		expect(rows).toHaveLength(1);
		expect(rows[0].note).toBe('IF4 (alt) und IF2 (neu)');
		expect(rows[0].cohorts.map((c) => c.note)).toEqual([
			'IF4 (alt) und IF2 (neu)',
			'IF4 (alt) und IF2 (neu)'
		]);
	});
});

describe('withTopic', () => {
	// The umbrella seminar: fourteen cohorts of one module are fourteen different seminars.
	it('names the seminar beside the cohort', () => {
		expect(withTopic('WI3A', 'Design Thinking')).toBe('WI3A · Design Thinking');
	});

	it('leaves every other cohort as it was', () => {
		expect(withTopic('IF3A', null)).toBe('IF3A');
		expect(withTopic('IF3A', undefined)).toBe('IF3A');
		expect(withTopic('IF3A', '  ')).toBe('IF3A');
	});
});

describe('topicChanges', () => {
	const formOf = (entries: [string, string][]) => {
		const form = new FormData();
		for (const [k, v] of entries) form.append(k, v);
		return form;
	};

	it('reports only the cohorts whose topic changed, trimmed', () => {
		const form = formOf([
			['topic0:a', 'AI Fundamentals'],
			['topic:a', 'AI Fundamentals '],
			['topic0:b', ''],
			['topic:b', ' Design Thinking'],
			['topic0:c', 'Green Software Engineering'],
			['topic:c', '']
		]);
		expect(topicChanges(form)).toEqual([
			{ instanceId: 'b', topic: 'Design Thinking' },
			// Emptied is a change, to no topic.
			{ instanceId: 'c', topic: '' }
		]);
	});

	// A cohort the page drew without the field (a disabled one sends nothing) is not an
	// instruction to clear it.
	it('ignores a cohort whose field was not sent', () => {
		expect(topicChanges(formOf([['topic0:a', 'AI Fundamentals']]))).toEqual([]);
	});
});

describe('formatChanges', () => {
	const formOf = (entries: [string, string][]) => {
		const form = new FormData();
		for (const [k, v] of entries) form.append(k, v);
		return form;
	};

	it('reports only the cohorts somebody touched', () => {
		const form = formOf([
			['fmt0:a', 'WEEKLY'],
			['en0:a', 'false'],
			['fmt:a', 'WEEKLY'],
			['fmt0:b', 'WEEKLY'],
			['en0:b', 'false'],
			['fmt:b', 'BLOCK'],
			['en:b', 'true']
		]);
		expect(formatChanges(form)).toEqual([
			{ instanceId: 'b', delivery: 'BLOCK', taughtInEnglish: true }
		]);
	});

	it('reads an unticked box as German', () => {
		const form = formOf([
			['fmt0:a', 'BLOCK'],
			['en0:a', 'true'],
			['fmt:a', 'BLOCK']
		]);
		expect(formatChanges(form)).toEqual([
			{ instanceId: 'a', delivery: 'BLOCK', taughtInEnglish: false }
		]);
	});

	it('keeps the rendered delivery where the select was disabled and sent nothing', () => {
		const form = formOf([
			['fmt0:a', 'BLOCK'],
			['en0:a', 'false']
		]);
		expect(formatChanges(form)).toEqual([]);
	});

	it('ignores a value the backend would not know', () => {
		const form = formOf([
			['fmt0:a', 'WEEKLY'],
			['en0:a', 'false'],
			['fmt:a', 'ONLINE']
		]);
		expect(formatChanges(form)).toEqual([]);
	});
});

describe('formatBadges', () => {
	it('marks nothing on the ordinary cohort', () => {
		expect(formatBadges({ delivery: 'WEEKLY', taughtInEnglish: false })).toEqual([]);
	});
	it('marks a block in English twice', () => {
		expect(formatBadges({ delivery: 'BLOCK', taughtInEnglish: true })).toEqual([
			'Block',
			'Englisch'
		]);
	});
	it('marks a CiE listing on its own, independent of the language', () => {
		expect(formatBadges({ delivery: 'WEEKLY', taughtInEnglish: false, cie: true })).toEqual([
			'CiE'
		]);
	});
});

describe('cieChanges', () => {
	const formOf = (entries: [string, string][]) => {
		const form = new FormData();
		for (const [k, v] of entries) form.append(k, v);
		return form;
	};

	it('reports only the cohorts whose box changed', () => {
		const form = formOf([
			['cie0:a', 'false'],
			['cie0:b', 'false'],
			['cie:b', 'true'],
			['cie0:c', 'true'],
			['cie:c', 'true']
		]);
		expect(cieChanges(form)).toEqual([{ instanceId: 'b', cie: true }]);
	});

	it('reads an unticked box as taken off the list', () => {
		expect(cieChanges(formOf([['cie0:a', 'true']]))).toEqual([{ instanceId: 'a', cie: false }]);
	});

	it('ignores a box without its original', () => {
		expect(cieChanges(formOf([['cie:a', 'true']]))).toEqual([]);
	});
});

// A course in English runs in English: the CiE box holds the language, the English box of a listed
// cohort is disabled (and sends nothing), and the writes are ordered so that German never meets a
// cohort that is still listed.
describe('a course in English runs in English', () => {
	const formOf = (entries: [string, string][]) => {
		const form = new FormData();
		for (const [k, v] of entries) form.append(k, v);
		return form;
	};

	it('holds the English box only while CiE is ticked', () => {
		expect(englishHeldByCie(true)).toBe(true);
		expect(englishHeldByCie(false)).toBe(false);
		expect(englishHeldByCie(undefined)).toBe(false);
	});

	it('reads a ticked CiE box as English, whatever the disabled English box sent', () => {
		// Ticking CiE on a German cohort: the language moves with it.
		const ticked = formOf([
			['fmt0:a', 'WEEKLY'],
			['fmt:a', 'WEEKLY'],
			['en0:a', 'false'],
			['cie0:a', 'false'],
			['cie:a', 'true']
		]);
		expect(formatChanges(ticked)).toEqual([
			{ instanceId: 'a', delivery: 'WEEKLY', taughtInEnglish: true }
		]);

		// A listed cohort whose delivery changes keeps English, though its English box is disabled.
		const listed = formOf([
			['fmt0:b', 'WEEKLY'],
			['fmt:b', 'BLOCK'],
			['en0:b', 'true'],
			['en:b', 'true'],
			['cie0:b', 'true'],
			['cie:b', 'true']
		]);
		expect(formatChanges(listed)).toEqual([
			{ instanceId: 'b', delivery: 'BLOCK', taughtInEnglish: true }
		]);
	});

	it('takes a listing off before the format and sets one after it', () => {
		const form = formOf([
			['cie0:a', 'true'],
			['cie0:b', 'false'],
			['cie:b', 'true'],
			['cie0:c', 'true'],
			['cie:c', 'true']
		]);
		expect(cieChangesAroundFormat(form)).toEqual({
			off: [{ instanceId: 'a', cie: false }],
			on: [{ instanceId: 'b', cie: true }]
		});
	});
});

describe('rowListsCie', () => {
	const format = (cie: boolean) => ({ cie });
	it('keeps a row where any cohort is listed', () => {
		expect(rowListsCie({ tracks: [{ format: format(false) }, { format: format(true) }] })).toBe(
			true
		);
	});
	it('drops a row where none is, and one without formats', () => {
		expect(rowListsCie({ tracks: [{ format: format(false) }] })).toBe(false);
		expect(rowListsCie({ tracks: [{}] })).toBe(false);
	});
});

describe('baskets', () => {
	const row = (
		name: string,
		baskets: string[] | null,
		programmeSemester = 1,
		teachingHours = 2
	) => ({
		name,
		programmeSemester,
		teachingHours,
		module: { baskets }
	});
	const rows = [
		row('Alpha', ['Korb B']),
		row('Beta', null),
		row('Gamma', ['Korb C', 'Korb A']),
		row('Delta', ['Korb B']),
		row('Epsilon', ['Pflichtmodule'], 2, 5)
	];
	const names = (list: readonly { name: string }[]) => list.map((r) => r.name);

	it('offers every basket once, in reading order', () => {
		expect(basketOptions(rows)).toEqual(['Korb A', 'Korb B', 'Korb C', 'Pflichtmodule']);
		expect(basketOptions([row('x', null), row('y', [])])).toEqual([]);
	});

	it('matches a module in two baskets under both, and everything under no choice', () => {
		expect(inBasket(rows[2], 'Korb A')).toBe(true);
		expect(inBasket(rows[2], 'Korb C')).toBe(true);
		expect(inBasket(rows[2], 'Korb B')).toBe(false);
		expect(inBasket(rows[1], 'Korb A')).toBe(false);
		expect(inBasket(rows[1], '')).toBe(true);
	});

	it('sorts a module under its first basket, rows without one last, and keeps the order inside', () => {
		expect(firstBasket(rows[2])).toBe('Korb A');
		expect(firstBasket(rows[1])).toBeNull();
		expect(names(sortByBasket(rows))).toEqual(['Gamma', 'Alpha', 'Delta', 'Epsilon', 'Beta']);
	});

	it('filters, and sorts only when asked', () => {
		expect(names(arrangeByBasket(rows, 'Korb B', 'name'))).toEqual(['Alpha', 'Delta']);
		expect(names(arrangeByBasket(rows, '', 'name'))).toEqual(names(rows));
		expect(names(arrangeByBasket(rows, 'Korb A', 'basket'))).toEqual(['Gamma']);
	});

	it('leaves the year groups and their totals as they are when sorting', () => {
		const plain = byYear(rows as unknown as DemandRow[]);
		const sorted = byYear(sortByBasket(rows) as unknown as DemandRow[]);
		expect(sorted.map((g) => [g.programmeSemester, g.teachingHours, g.rows.length])).toEqual(
			plain.map((g) => [g.programmeSemester, g.teachingHours, g.rows.length])
		);
	});
});

describe('withoutEmptyParams', () => {
	it('drops the named parameters that are present but empty, and keeps the rest', () => {
		const params = new URLSearchParams('semester=2029-WS&korb=&sortierung=&art=');
		expect(withoutEmptyParams(params, ['korb', 'sortierung'])?.toString()).toBe(
			'semester=2029-WS&art='
		);
	});

	it('answers null when there is nothing to drop', () => {
		expect(
			withoutEmptyParams(new URLSearchParams('korb=Korb+A&sortierung=korb'), ['korb', 'sortierung'])
		).toBeNull();
		expect(withoutEmptyParams(new URLSearchParams('semester=2029-WS'), ['korb'])).toBeNull();
	});

	it('treats blanks as empty', () => {
		expect(withoutEmptyParams(new URLSearchParams('korb=+'), ['korb'])?.toString()).toBe('');
	});
});

describe('englishClosed', () => {
	it('closes an unticked box where the module description names no English', () => {
		expect(englishClosed(false, false)).toBe(true);
		expect(englishClosed(false, undefined)).toBe(true);
	});

	it('leaves a box open that is ticked already, so it can be taken back', () => {
		expect(englishClosed(false, true)).toBe(false);
	});

	it('leaves it open where English is possible, or nothing is known', () => {
		expect(englishClosed(true, false)).toBe(false);
		expect(englishClosed(undefined, false)).toBe(false);
		expect(englishClosed(null, false)).toBe(false);
	});
});

describe('tickedEstimates', () => {
	const row = (id: string, splitIsEstimated: boolean) =>
		({
			module: module(id, { splitIsEstimated }),
			programmeSemester: 1,
			planned: false,
			teachingHours: 0,
			note: '',
			tracks: []
		}) as DemandRow;

	// The badge used to count the whole catalogue, so a module that was only filtered for and
	// never ticked showed up as an estimate somebody had to deal with.
	it('counts only ticked modules whose split is an estimate', () => {
		const rows = [row('a', true), row('b', true), row('c', false)];
		const ticked = new Set(['a', 'c']);
		expect(tickedEstimates(rows, (r) => ticked.has(r.module.id))).toBe(1);
	});

	it('is zero while nothing is ticked', () => {
		expect(tickedEstimates([row('a', true), row('b', true)], () => false)).toBe(0);
	});
});
