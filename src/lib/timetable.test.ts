import { describe, expect, it } from 'vitest';
import {
	MARKED_KINDS,
	NOBODY_YET,
	TEACHER_MARKS,
	holderMark,
	dutyByProgramme,
	hasOpenNote,
	hiddenRowsKey,
	parseHiddenRows,
	parseTimetableOrder,
	teachersText,
	timetableGroups,
	timetableOrderParam,
	timetableRows,
	transferCounts,
	visibleGroups,
	type TimetableInstance
} from '#lib/timetable.ts';

const programme = { code: 'IF', title: 'Informatik' };

function instance(over: Partial<TimetableInstance> & { id: string }): TimetableInstance {
	return {
		track: '',
		programmeSemester: 1,
		topic: null,
		delivery: 'WEEKLY',
		cie: false,
		taughtInEnglish: false,
		programme,
		module: { id: 'm-swe', name: 'Softwareentwicklung I' },
		parts: [],
		...over
	};
}

const ifa = instance({
	id: 'ifa',
	track: 'A',
	parts: [
		{ id: 'ifa-v', kind: 'LECTURE', teachingHours: 2 },
		{ id: 'ifa-p1', kind: 'LAB', teachingHours: 2 },
		{ id: 'ifa-p2', kind: 'LAB', teachingHours: 2 }
	]
});
const ifb = instance({
	id: 'ifb',
	track: 'B',
	delivery: 'BLOCK',
	cie: true,
	parts: [{ id: 'ifb-p1', kind: 'LAB', teachingHours: 2 }],
	borrowedParts: [{ part: { id: 'ifa-v', kind: 'LECTURE', teachingHours: 2 }, fromTrack: 'A' }]
});
const math = instance({
	id: 'ma',
	programme: { code: 'DC', title: 'Data Science' },
	module: { id: 'm-ma', name: 'Mathematik I' },
	parts: [{ id: 'ma-v', kind: 'LECTURE', teachingHours: 4, taughtBy: 'FK 04' }]
});
const seminar = instance({
	id: 'sem',
	module: { id: 'm-sem', name: 'Seminar' },
	topic: 'Verteilte Systeme',
	parts: [{ id: 'sem-s', kind: 'SEMINAR', teachingHours: 2 }]
});

const assignments = [
	{ part: { id: 'ifa-v' }, assignee: { name: 'Prof. Eins' } },
	{ part: { id: 'ifa-p1' }, assignee: { name: 'Prof. Zwei' } },
	{ part: { id: 'ifa-p2' }, assignee: { name: 'Prof. Eins' } },
	{ part: { id: 'ifb-p1' }, assignee: { name: 'Prof. Drei' } }
];

describe('timetableRows', () => {
	const rows = timetableRows([ifa, ifb, math, seminar], assignments, [
		{
			courseInstanceId: 'ifa',
			transferredAt: '2026-11-29T10:00:00Z',
			transferredBy: 'Vier',
			changedSince: false,
			changes: []
		},
		{
			courseInstanceId: 'ifb',
			transferredAt: '2026-11-29T10:00:00Z',
			changedSince: true,
			changes: ['ASSIGNEES', 'DELIVERY', 'SOMETHING_NEW']
		}
	]);
	const [a, b, m, s] = rows;

	it('labels the cohort and lists every part with who holds it', () => {
		expect(a.cohort).toBe('IF1A');
		expect(a.parts.map((p) => [p.label, p.holder])).toEqual([
			['Vorlesung 2 SWS', 'Prof. Eins'],
			['Praktikum 2 SWS', 'Prof. Zwei'],
			['Praktikum 2 SWS', 'Prof. Eins']
		]);
		expect(a.teachers).toEqual(['Prof. Eins', 'Prof. Zwei']);
	});

	it('shows a lecture held with the sibling cohort in that cohort too', () => {
		expect(b.parts.map((p) => [p.label, p.holder, p.heldWith])).toEqual([
			['Praktikum 2 SWS', 'Prof. Drei', null],
			['Vorlesung 2 SWS', 'Prof. Eins', 'gemeinsam mit IF1A']
		]);
		expect(b.teachers).toEqual(['Prof. Drei', 'Prof. Eins']);
		expect(b.block).toBe(true);
		expect(b.cie).toBe(true);
	});

	it('names another faculty as the holder, but not as a teacher', () => {
		expect(m.parts[0]).toMatchObject({ holder: 'FK 04', elsewhere: true });
		expect(m.teachers).toEqual([]);
	});

	it('lists a seminar under its own title', () => {
		expect(s.course).toBe('Verteilte Systeme');
		expect(s.moduleName).toBe('Seminar');
		expect(a.moduleName).toBeNull();
	});

	it('derives the state of the tick, and names what changed in words', () => {
		expect(a.state).toBe('transferred');
		expect(a.transferredBy).toBe('Vier');
		expect(a.changes).toEqual([]);
		expect(b.state).toBe('changed');
		expect(b.changes).toEqual(['Lehrende', 'Block oder wöchentlich', 'SOMETHING_NEW']);
		expect(m.state).toBe('open');
		expect(transferCounts(rows)).toEqual({ open: 2, transferred: 1, changed: 1 });
	});

	it('puts the people on the clipboard one per line', () => {
		expect(teachersText(a)).toBe('Prof. Eins\nProf. Zwei');
	});
});

describe('timetableGroups', () => {
	const rows = timetableRows([ifb, math, ifa, seminar], assignments, []);

	it('groups by course, every cohort a row of its own', () => {
		const groups = timetableGroups(rows, 'course');
		expect(groups.map((g) => g.heading)).toEqual([
			'Mathematik I',
			'Softwareentwicklung I',
			'Verteilte Systeme'
		]);
		expect(groups[1].rows.map((r) => r.cohort)).toEqual(['IF1A', 'IF1B']);
	});

	it('groups by programme', () => {
		const groups = timetableGroups(rows, 'programme');
		expect(groups.map((g) => g.heading)).toEqual(['DC · Data Science', 'IF · Informatik']);
		expect(groups[1].rows.map((r) => `${r.course} ${r.cohort}`)).toEqual([
			'Softwareentwicklung I IF1A',
			'Softwareentwicklung I IF1B',
			'Verteilte Systeme IF1'
		]);
	});

	it('groups by teacher, a row under each of its people, nobody last', () => {
		const groups = timetableGroups(rows, 'teacher');
		expect(groups.map((g) => [g.heading, g.rows.map((r) => r.cohort)])).toEqual([
			['Prof. Drei', ['IF1B']],
			['Prof. Eins', ['IF1A', 'IF1B']],
			['Prof. Zwei', ['IF1A']],
			[NOBODY_YET, ['DC1', 'IF1']]
		]);
	});
});

describe('the programmes a course counts in', () => {
	const offered = (code: string, isDuty: boolean) => ({ isDuty, spo: { programme: { code } } });

	it('folds the versions of each programme: compulsory, elective or mixed, sorted by code', () => {
		expect(
			dutyByProgramme([
				offered('GS', false),
				offered('DE', false),
				offered('WT', true),
				offered('GN', true),
				offered('GN', false),
				offered('DE', false)
			])
		).toEqual([
			{ code: 'DE', duty: 'ELECTIVE' },
			{ code: 'GN', duty: 'MIXED' },
			{ code: 'GS', duty: 'ELECTIVE' },
			{ code: 'WT', duty: 'COMPULSORY' }
		]);
		expect(dutyByProgramme([])).toEqual([]);
	});

	it('lists the other programmes beside the own one, and copies their codes', () => {
		const algo = instance({
			id: 'algo',
			programme: { code: 'WT', title: 'Wirtschaftsinformatik' },
			dutyStatus: 'COMPULSORY',
			module: {
				id: 'm-algo',
				name: 'Algorithmen und Datenstrukturen',
				offerings: [offered('WT', true), offered('GS', false), offered('DE', false)]
			}
		});
		const [row, plain] = timetableRows([algo, ifa], [], []);
		expect(row.ownDuty).toBe('COMPULSORY');
		expect(row.alsoIn).toEqual([
			{ code: 'DE', duty: 'ELECTIVE' },
			{ code: 'GS', duty: 'ELECTIVE' }
		]);
		// Without catalogue data: nothing to show, and no guess.
		expect(plain.ownDuty).toBeNull();
		expect(plain.alsoIn).toEqual([]);
	});

	it('links a course heading to its module only when the group is one module', () => {
		const other = instance({
			id: 'own',
			programme: { code: 'DC', title: 'Data Science' },
			module: { id: 'm-own', name: 'Softwareentwicklung I' }
		});
		const groups = timetableGroups(timetableRows([ifa, ifb, math, other], [], []), 'course');
		expect(groups.map((g) => [g.heading, g.moduleId])).toEqual([
			['Mathematik I', 'm-ma'],
			['Softwareentwicklung I', null]
		]);
		expect(timetableGroups(timetableRows([ifa], [], []), 'programme')[0].moduleId).toBeNull();
	});
});

describe('visibleGroups', () => {
	const rows = timetableRows([ifa, ifb], assignments, [
		{ courseInstanceId: 'ifa', transferredAt: 'x', changedSince: false, changes: [] },
		{ courseInstanceId: 'ifb', transferredAt: 'x', changedSince: true, changes: ['HOURS'] }
	]);
	const groups = timetableGroups(rows, 'course');

	it('hides what holds, never what changed', () => {
		const shown = visibleGroups(groups, { hideTransferred: true, hidden: new Set() });
		expect(shown[0].rows.map((r) => r.cohort)).toEqual(['IF1B']);
	});

	it('hides single rows, and drops a group with nothing left', () => {
		expect(
			visibleGroups(groups, { hideTransferred: false, hidden: new Set(['ifa', 'ifb']) })
		).toEqual([]);
	});
});

describe('notes', () => {
	const rows = timetableRows(
		[ifa, ifb, math],
		assignments,
		[],
		[
			{ courseInstanceId: 'ifa', body: 'Raum klären', done: false, updatedAt: 'x' },
			{ courseInstanceId: 'ifb', body: 'Blocktermine', done: true, updatedAt: 'x' }
		]
	);
	const groups = timetableGroups(rows, 'programme');

	it('puts each note on its row, and none where there is none', () => {
		const byId = new Map(rows.map((r) => [r.instanceId, r]));
		expect(byId.get('ifa')?.note?.body).toBe('Raum klären');
		expect(byId.get('ma')?.note).toBeNull();
		expect(rows.filter(hasOpenNote).map((r) => r.instanceId)).toEqual(['ifa']);
	});

	it('shows only rows with an open note when asked', () => {
		const shown = visibleGroups(groups, {
			hideTransferred: false,
			hidden: new Set(),
			onlyOpenNotes: true
		});
		expect(shown.flatMap((g) => g.rows.map((r) => r.instanceId))).toEqual(['ifa']);
	});
});

describe('notes from the assignment', () => {
	const noted = [
		{ id: 'a-v', part: { id: 'ifa-v' }, assignee: { name: 'Prof. Eins' }, note: ' nur dienstags ' },
		{ id: 'a-p1', part: { id: 'ifa-p1' }, assignee: { name: 'Prof. Zwei' }, note: '' },
		{
			id: 'a-p2',
			part: { id: 'ifa-p2' },
			assignee: { name: 'Prof. Eins' },
			note: 'vertretungsweise'
		},
		{ id: 'a-b', part: { id: 'ifb-p1' }, assignee: { name: 'Prof. Drei' }, note: 'Block im März' }
	];
	const rows = timetableRows(
		[ifa, ifb, math],
		noted,
		[],
		[],
		[],
		[
			{ assignmentId: 'a-v', done: true },
			{ assignmentId: 'a-p2', done: false },
			{ assignmentId: 'a-b', done: true }
		]
	);
	const byId = new Map(rows.map((r) => [r.instanceId, r]));

	it('lists every non-empty note with its part, and the tick the backend answers', () => {
		expect(byId.get('ifa')?.assignmentNotes).toEqual([
			{ assignmentId: 'a-v', partLabel: 'Vorlesung 2 SWS', body: 'nur dienstags', done: true },
			{ assignmentId: 'a-p2', partLabel: 'Praktikum 2 SWS', body: 'vertretungsweise', done: false }
		]);
		expect(byId.get('ma')?.assignmentNotes).toEqual([]);
	});

	it("carries a shared lecture's note into the sibling cohort as well", () => {
		expect(byId.get('ifb')?.assignmentNotes.map((n) => n.assignmentId)).toEqual(['a-b', 'a-v']);
	});

	it('counts a note not ticked off as an open note, for the filter too', () => {
		expect(rows.filter(hasOpenNote).map((r) => r.instanceId)).toEqual(['ifa']);
		const shown = visibleGroups(timetableGroups(rows, 'programme'), {
			hideTransferred: false,
			hidden: new Set(),
			onlyOpenNotes: true
		});
		expect(shown.flatMap((g) => g.rows.map((r) => r.instanceId))).toEqual(['ifa']);
	});

	it('reads a note without a tick as open', () => {
		const [row] = timetableRows([ifa], noted, []);
		expect(row.assignmentNotes.every((n) => !n.done)).toBe(true);
		expect(hasOpenNote(row)).toBe(true);
	});
});

describe('the address and the browser', () => {
	it('reads and writes the order', () => {
		expect(parseTimetableOrder(null)).toBe('course');
		expect(parseTimetableOrder('studiengang')).toBe('programme');
		expect(parseTimetableOrder('lehrende')).toBe('teacher');
		expect(parseTimetableOrder('quatsch')).toBe('course');
		expect(timetableOrderParam('course')).toBe('');
		expect(timetableOrderParam('teacher')).toBe('lehrende');
		expect(timetableOrderParam('programme')).toBe('studiengang');
	});

	it('keeps hidden rows per semester and survives garbage', () => {
		expect(hiddenRowsKey('2026-WS')).toContain('2026-WS');
		expect(parseHiddenRows(null)).toEqual([]);
		expect(parseHiddenRows('{')).toEqual([]);
		expect(parseHiddenRows('{"a":1}')).toEqual([]);
		expect(parseHiddenRows('["a", 2, "b"]')).toEqual(['a', 'b']);
	});
});

describe('the marker and the address beside a name', () => {
	const people = [
		{
			part: { id: 'ifa-v' },
			assignee: { name: 'Prof. Eins', teacherId: 't-eins', mail: 'prof.eins@example.org' }
		},
		// An account: no ZPA id on the assignment, found by its address, whatever the case.
		{
			part: { id: 'ifa-p1' },
			assignee: { name: 'Lehrbeauftragte Zwei', mail: 'LB.Zwei@example.org' }
		},
		{ part: { id: 'ifa-p2' }, assignee: { name: 'Prof. Drei', teacherId: 't-drei', mail: null } },
		{
			part: { id: 'ifb-p1' },
			assignee: { name: 'Prof. Vier', teacherId: 't-vier', mail: 'prof.vier@example.org' }
		},
		{
			part: { id: 'sem-s' },
			assignee: { name: 'Fünf', teacherId: 't-unknown', mail: 'fuenf@example.org' }
		}
	];
	const teachers = [
		{
			id: 't-eins',
			mail: 'prof.eins@example.org',
			kind: 'OWN_PROFESSOR' as const,
			faculty: 'FK07'
		},
		{ id: 't-zwei', mail: 'lb.zwei@example.org', kind: 'LECTURER_ON_CONTRACT' as const },
		{ id: 't-drei', mail: null, kind: 'OTHER_FACULTY_PROFESSOR' as const, faculty: 'FK04' },
		{ id: 't-vier', mail: 'prof.vier@example.org', kind: 'PROFESSOR_FACULTY_UNKNOWN' as const }
	];
	const rows = timetableRows([ifa, ifb, math, seminar], people, [], [], teachers);
	const part = (cohort: string, id: string) =>
		rows.find((r) => r.instanceId === cohort)!.parts.find((p) => p.id === id)!;

	it('leaves a professor of this faculty unmarked and offers the address', () => {
		expect(part('ifa', 'ifa-v').holderMark).toBeNull();
		expect(part('ifa', 'ifa-v').holderMail).toBe('prof.eins@example.org');
	});

	it('marks a lecturer on contract, found through the address of an account', () => {
		expect(part('ifa', 'ifa-p1').holderMark).toMatchObject({
			short: 'LB',
			kind: 'LECTURER_ON_CONTRACT'
		});
	});

	it('names the other faculty in the badge and the tooltip, and offers no address it lacks', () => {
		expect(part('ifa', 'ifa-p2').holderMark).toMatchObject({
			short: 'FK04',
			title: 'Professur einer anderen Fakultät: FK04'
		});
		expect(part('ifa', 'ifa-p2').holderMail).toBeNull();
	});

	it('says when the faculty is unknown rather than guessing, also on a borrowed lecture', () => {
		expect(part('ifb', 'ifb-p1').holderMark?.kind).toBe('PROFESSOR_FACULTY_UNKNOWN');
		expect(part('ifb', 'ifa-v').holderMail).toBe('prof.eins@example.org');
	});

	it('marks nobody the teacher list does not know, and nothing another faculty holds', () => {
		expect(part('sem', 'sem-s').holderMark).toBeNull();
		expect(part('sem', 'sem-s').holderMail).toBe('fuenf@example.org');
		expect(part('ma', 'ma-v')).toMatchObject({ holderMark: null, holderMail: null });
	});

	it('works without a teacher list at all', () => {
		const bare = timetableRows([ifa], people, []);
		expect(bare[0].parts.every((p) => p.holderMark === null)).toBe(true);
	});
});

describe('holderMark', () => {
	it('falls back to the plain label where another faculty is not named', () => {
		expect(holderMark({ id: 'x', kind: 'OTHER_FACULTY_PROFESSOR', faculty: ' ' })).toMatchObject({
			short: 'andere Fakultät'
		});
	});
	it('has a marker for every kind the legend lists, and none for the default', () => {
		for (const kind of MARKED_KINDS) expect(TEACHER_MARKS[kind]).not.toBeNull();
		expect(holderMark({ id: 'x', kind: 'OWN_PROFESSOR' })).toBeNull();
		expect(holderMark({ id: 'x', kind: 'OTHER' })).toBeNull();
		expect(holderMark(undefined)).toBeNull();
	});
});
