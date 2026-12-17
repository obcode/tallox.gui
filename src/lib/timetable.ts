import type { DutyStatus, InstancePartKind, TeacherKind } from '#lib/gql/__generated__/graphql.ts';
import { PART_KIND_LABELS, formatHours } from '#lib/catalogue.ts';
import { cohortLabel, coverageHostLabel } from '#lib/demand.ts';

/**
 * The timetabling view (`/zuteilung/stundenplanung`): every cohort of a semester with who holds
 * which part, for the people who enter the timetable by hand into the ZPA, and their tick „ins ZPA
 * übernommen“ per cohort.
 *
 * What the reader may see is the backend's to decide. The timetabling office and the dean's office
 * read every assignment, before publication too; the page says when the assignment is not yet
 * published, and until every programme has reported its review as done that the view is
 * preliminary. Nothing here computes a permission.
 *
 * Whether a tick still holds is decided by the backend as well (`TimetableTransfer.changes`): the
 * cohort changed since it was ticked, and these are the aspects that changed.
 */

/** A cohort as the page asks for it. */
export type TimetableInstance = {
	id: string;
	track: string;
	programmeSemester?: number | null;
	topic?: string | null;
	delivery: 'WEEKLY' | 'BLOCK';
	cie: boolean;
	taughtInEnglish: boolean;
	programme: { code: string; title: string };
	/** Compulsory or elective in this cohort's own programme; null outside its catalogue. */
	dutyStatus?: DutyStatus | null;
	module: {
		id: string;
		name: string;
		/** Where the module counts, one entry per version of a programme's regulations. */
		offerings?: readonly { isDuty: boolean; spo: { programme: { code: string } } }[];
	};
	parts: {
		id: string;
		kind: InstancePartKind;
		teachingHours?: number | null;
		taughtBy?: string | null;
		sharedAcrossTracks?: boolean;
	}[];
	borrowedParts?: {
		part: { id: string; kind: InstancePartKind; teachingHours?: number | null };
		fromTrack: string;
		fromProgramme?: { code: string } | null;
	}[];
	coveredBy?: {
		acceptedAt?: string | null;
		allTracks?: boolean | null;
		tracks?: readonly string[] | null;
		instance: { track: string; programmeSemester?: number | null; programme: { code: string } };
	} | null;
};

/** An assignment as the page asks for it. */
export type TimetableAssignment = {
	/** The assignment's id: what a tick on its note refers to. */
	id?: string;
	part: { id: string };
	assignee: { name: string; teacherId?: string | null; mail?: string | null };
	/** The subject group lead's note on the assignment; empty for none. */
	note?: string | null;
};

/**
 * The timetabling office's tick on an assignment's note, as the backend answers it. The backend
 * decides whether it still holds: a note rewritten after the tick is open again.
 */
export type TimetableAssignmentTick = { assignmentId: string; done: boolean };

/** A note from the assignment, as a line under the office's own note in the row. */
export type AssignmentNoteLine = {
	assignmentId: string;
	/** „Vorlesung 2 SWS“: the part the note belongs to. */
	partLabel: string;
	body: string;
	done: boolean;
};

/**
 * A teacher as the page asks for it: what the marker beside a name needs. The kind is the
 * backend's (`Teacher.kind`), folded from the ZPA's flags and faculty; nothing here decides it.
 */
export type TimetableTeacher = {
	id: string;
	mail?: string | null;
	kind: TeacherKind;
	faculty?: string | null;
};

/**
 * The marker beside a name: a short text that says it without colour, the colour, and the
 * sentence for the legend and the tooltip. Professors of this faculty are the default and carry
 * none, as asked by the timetabling office; so do staff and accounts the ZPA does not list.
 */
export type TeacherMark = { short: string; colour: string; label: string };

export const TEACHER_MARKS: Record<TeacherKind, TeacherMark | null> = {
	OWN_PROFESSOR: null,
	OTHER: null,
	LECTURER_ON_CONTRACT: { short: 'LB', colour: 'badge-accent', label: 'Lehrbeauftragte' },
	HONORARY_PROFESSOR: {
		short: 'Hon.-Prof.',
		colour: 'badge-accent',
		label: 'Honorarprofessur'
	},
	OTHER_FACULTY_PROFESSOR: {
		short: 'andere Fakultät',
		colour: 'badge-info',
		label: 'Professur einer anderen Fakultät'
	},
	PROFESSOR_FACULTY_UNKNOWN: {
		short: 'Fakultät?',
		colour: 'badge-outline',
		label: 'Professur, Fakultät im ZPA nicht angegeben'
	}
};

/** The kinds the legend explains, in its order. */
export const MARKED_KINDS: TeacherKind[] = [
	'LECTURER_ON_CONTRACT',
	'HONORARY_PROFESSOR',
	'OTHER_FACULTY_PROFESSOR',
	'PROFESSOR_FACULTY_UNKNOWN'
];

/** A holder's marker as the row shows it; null where the holder carries none. */
export type HolderMark = TeacherMark & { kind: TeacherKind; title: string };

/**
 * The marker for a teacher: for another faculty the badge names it (FK04) — visible without
 * hovering, so that it works on a phone too — and the tooltip repeats it.
 */
export function holderMark(teacher: TimetableTeacher | undefined): HolderMark | null {
	if (!teacher) return null;
	const mark = TEACHER_MARKS[teacher.kind];
	if (!mark) return null;
	const faculty = teacher.faculty?.trim() || null;
	if (teacher.kind === 'OTHER_FACULTY_PROFESSOR' && faculty) {
		return {
			...mark,
			short: faculty,
			kind: teacher.kind,
			title: `${mark.label}: ${faculty}`
		};
	}
	return { ...mark, kind: teacher.kind, title: mark.label };
}

/** A tick as the backend answers it. */
export type TimetableMark = {
	courseInstanceId: string;
	transferredAt: string;
	transferredBy?: string | null;
	changedSince: boolean;
	changes: readonly string[];
};

/**
 * The timetabling office's note on a cohort: a text for itself and whether it is done. One per
 * cohort, shared by the whole office; the dean's office reads it.
 */
export type TimetableNote = {
	courseInstanceId: string;
	body: string;
	done: boolean;
	updatedAt: string;
	updatedBy?: string | null;
};

/** What has changed since a cohort was ticked, in the words of the GUI. */
export const CHANGE_LABELS: Record<string, string> = {
	TRACK: 'Zug',
	TOPIC: 'Thema',
	DELIVERY: 'Block oder wöchentlich',
	CIE: 'CiE',
	LANGUAGE: 'Sprache',
	COVERAGE: 'gemeinsame Veranstaltung',
	PARTS: 'Teile',
	HOURS: 'SWS',
	ASSIGNEES: 'Lehrende'
};

/** One part of a cohort, as a line of the row. */
export type TimetablePart = {
	id: string;
	/** „Vorlesung 2 SWS“. */
	label: string;
	/** Who holds it, the other faculty that teaches it, or null where nobody does yet. */
	holder: string | null;
	/** True where `holder` is another faculty rather than a person. */
	elsewhere: boolean;
	/** The holder's address for the copy button; null where there is none or no person holds it. */
	holderMail: string | null;
	/** The marker beside the holder's name: lecturer on contract, another faculty, … */
	holderMark: HolderMark | null;
	/** „gemeinsam mit IF1A“ for a part held by a sibling cohort, else null. */
	heldWith: string | null;
};

/** Where a cohort's tick stands. */
export type TransferState = 'open' | 'transferred' | 'changed';

const byText = (a: string, b: string) => a.localeCompare(b, 'de', { numeric: true });

/** A programme the module counts in, and whether it is compulsory there. */
export type ProgrammeDuty = { code: string; duty: DutyStatus };

/** The short mark beside a programme code, explained by the legend above the table. */
export const DUTY_SHORT: Record<DutyStatus, string> = {
	COMPULSORY: 'P',
	ELECTIVE: 'WP',
	MIXED: 'P/WP'
};

/**
 * Compulsory or elective per programme, folded over every version of its regulations — the same
 * fold as the backend's `dutyStatus`: compulsory in all versions, elective in all, or mixed.
 * Sorted by code. The examination office's catalogue knows only these two levels.
 */
export function dutyByProgramme(
	offerings: readonly { isDuty: boolean; spo: { programme: { code: string } } }[]
): ProgrammeDuty[] {
	const seen = new Map<string, { duty: boolean; elective: boolean }>();
	for (const offering of offerings) {
		const code = offering.spo.programme.code;
		const entry = seen.get(code) ?? { duty: false, elective: false };
		if (offering.isDuty) entry.duty = true;
		else entry.elective = true;
		seen.set(code, entry);
	}
	return [...seen.entries()]
		.map(([code, { duty, elective }]) => ({
			code,
			duty: (duty && elective ? 'MIXED' : duty ? 'COMPULSORY' : 'ELECTIVE') as DutyStatus
		}))
		.sort((a, b) => byText(a.code, b.code));
}

/** One row: one cohort. */
export type TimetableRow = {
	instanceId: string;
	moduleId: string;
	/** The name of the course as the timetable lists it: the module, or the seminar's own title. */
	course: string;
	/** The module's name where `course` is a seminar title, else null. */
	moduleName: string | null;
	/** IF1A, as the faculty writes it. */
	cohort: string;
	programmeCode: string;
	programmeTitle: string;
	/** Compulsory or elective in the row's own programme; null outside its catalogue. */
	ownDuty: DutyStatus | null;
	/** The other programmes whose catalogue the module is in, by code. */
	alsoIn: ProgrammeDuty[];
	block: boolean;
	cie: boolean;
	english: boolean;
	/** „gemeinsam mit IF1A“ where another programme's cohort holds this one's teaching. */
	coveredBy: string | null;
	parts: TimetablePart[];
	/** Everybody who holds a part, once each, in the order of the parts. */
	teachers: string[];
	state: TransferState;
	/** The labels of what changed since the tick; empty unless `state` is `changed`. */
	changes: string[];
	transferredAt: string | null;
	transferredBy: string | null;
	/** The office's note, or null when there is none. */
	note: TimetableNote | null;
	/** The notes the subject group lead wrote on the assignments of the row's parts. */
	assignmentNotes: AssignmentNoteLine[];
};

function partLabel(kind: InstancePartKind, hours: number | null | undefined): string {
	return hours != null
		? `${PART_KIND_LABELS[kind]} ${formatHours(hours)} SWS`
		: PART_KIND_LABELS[kind];
}

/** The rows, one per cohort, with their parts, people and tick. Unsorted. */
export function timetableRows(
	instances: readonly TimetableInstance[],
	assignments: readonly TimetableAssignment[],
	marks: readonly TimetableMark[],
	notes: readonly TimetableNote[] = [],
	teachers: readonly TimetableTeacher[] = [],
	ticks: readonly TimetableAssignmentTick[] = []
): TimetableRow[] {
	const doneOf = new Map(ticks.map((t) => [t.assignmentId, t.done]));
	const byPart = new Map(assignments.map((a) => [a.part.id, a]));
	const noteLines = (parts: readonly TimetablePart[]): AssignmentNoteLine[] =>
		parts.flatMap((part) => {
			const assignment = byPart.get(part.id);
			const body = assignment?.note?.trim() ?? '';
			if (!assignment?.id || body === '' || part.elsewhere) return [];
			return [
				{
					assignmentId: assignment.id,
					partLabel: part.label,
					body,
					done: doneOf.get(assignment.id) ?? false
				}
			];
		});
	const holder = new Map(assignments.map((a) => [a.part.id, a.assignee.name]));
	const assigneeOf = new Map(assignments.map((a) => [a.part.id, a.assignee]));
	// An assignment names the ZPA record, or an account; an account is the same human as the
	// record with its address — the same link the backend draws.
	const teacherById = new Map(teachers.map((t) => [t.id, t]));
	const teacherByMail = new Map(
		teachers.filter((t) => t.mail).map((t) => [t.mail!.toLowerCase(), t])
	);
	const personal = (partId: string) => {
		const assignee = assigneeOf.get(partId);
		if (!assignee) return { holderMail: null, holderMark: null };
		const mail = assignee.mail?.trim() || null;
		const teacher =
			(assignee.teacherId ? teacherById.get(assignee.teacherId) : undefined) ??
			(mail ? teacherByMail.get(mail.toLowerCase()) : undefined);
		return { holderMail: mail, holderMark: holderMark(teacher) };
	};
	const markOf = new Map(marks.map((m) => [m.courseInstanceId, m]));
	const noteOf = new Map(notes.map((n) => [n.courseInstanceId, n]));

	return instances.map((instance) => {
		const code = instance.programme.code;
		const parts: TimetablePart[] = instance.parts.map((part) => ({
			id: part.id,
			label: partLabel(part.kind, part.teachingHours),
			holder: part.taughtBy ?? holder.get(part.id) ?? null,
			elsewhere: Boolean(part.taughtBy),
			...(part.taughtBy ? { holderMail: null, holderMark: null } : personal(part.id)),
			heldWith: null
		}));
		for (const borrowed of instance.borrowedParts ?? []) {
			const from = borrowed.fromProgramme?.code ?? code;
			parts.push({
				id: borrowed.part.id,
				label: partLabel(borrowed.part.kind, borrowed.part.teachingHours),
				holder: holder.get(borrowed.part.id) ?? null,
				elsewhere: false,
				...personal(borrowed.part.id),
				heldWith: `gemeinsam mit ${cohortLabel(from, instance.programmeSemester, borrowed.fromTrack)}`
			});
		}
		const teachers: string[] = [];
		for (const part of parts) {
			if (part.holder && !part.elsewhere && !teachers.includes(part.holder)) {
				teachers.push(part.holder);
			}
		}
		const host = instance.coveredBy?.acceptedAt ? instance.coveredBy : null;
		const mark = markOf.get(instance.id);
		const topic = instance.topic?.trim() || null;
		return {
			instanceId: instance.id,
			moduleId: instance.module.id,
			course: topic ?? instance.module.name,
			moduleName: topic ? instance.module.name : null,
			cohort: cohortLabel(code, instance.programmeSemester, instance.track),
			programmeCode: code,
			programmeTitle: instance.programme.title,
			ownDuty: instance.dutyStatus ?? null,
			alsoIn: dutyByProgramme(instance.module.offerings ?? []).filter((p) => p.code !== code),
			block: instance.delivery === 'BLOCK',
			cie: instance.cie,
			english: instance.taughtInEnglish,
			coveredBy: host ? `gemeinsam mit ${coverageHostLabel(host)}` : null,
			parts,
			teachers,
			state: !mark ? 'open' : mark.changedSince ? 'changed' : 'transferred',
			changes: mark?.changedSince ? mark.changes.map((c) => CHANGE_LABELS[c] ?? c) : [],
			transferredAt: mark?.transferredAt ?? null,
			transferredBy: mark?.transferredBy ?? null,
			note: noteOf.get(instance.id) ?? null,
			assignmentNotes: noteLines(parts)
		};
	});
}

/** How the rows are grouped: by course (the default), by study programme, or by teacher. */
export type TimetableOrder = 'course' | 'programme' | 'teacher';

/** Reads the order from the address; anything unknown is the default. */
export function parseTimetableOrder(raw: string | null): TimetableOrder {
	return raw === 'studiengang' ? 'programme' : raw === 'lehrende' ? 'teacher' : 'course';
}

/** The order as the address carries it; empty for the default. */
export function timetableOrderParam(order: TimetableOrder): string {
	return order === 'programme' ? 'studiengang' : order === 'teacher' ? 'lehrende' : '';
}

/** One group of rows under a heading. */
export type TimetableGroup = {
	key: string;
	heading: string;
	rows: TimetableRow[];
	/**
	 * The module page the heading links to: set when grouped by course and every row of the group
	 * is the same module. Two modules with the same name (an own course beside the examination
	 * office's) would make the link a guess, so they get none.
	 */
	moduleId: string | null;
};

/** The heading of the group of rows nobody holds yet, when grouped by teacher. */
export const NOBODY_YET = 'noch niemand eingeteilt';

/**
 * The rows in groups, the way the timetabling office reads them.
 *
 * - **By course** (asked for by the timetabling office): one group per course name, each cohort a
 *   row of its own, cohorts in label order. Two programmes offering the same module are one group,
 *   because it is one course in the timetable.
 * - **By programme**: one group per programme, rows by course and cohort.
 * - **By teacher**: one group per person, and a row with several people appears under each of
 *   them; rows nobody holds yet come last, under „noch niemand eingeteilt“.
 */
export function timetableGroups(
	rows: readonly TimetableRow[],
	order: TimetableOrder
): TimetableGroup[] {
	const groups = new Map<string, TimetableGroup>();
	const add = (key: string, heading: string, row: TimetableRow) => {
		let group = groups.get(key);
		if (!group) {
			group = { key, heading, rows: [], moduleId: null };
			groups.set(key, group);
		}
		group.rows.push(row);
	};

	for (const row of rows) {
		if (order === 'programme') {
			add(row.programmeCode, `${row.programmeCode} · ${row.programmeTitle}`, row);
		} else if (order === 'teacher') {
			if (row.teachers.length === 0) add('￿', NOBODY_YET, row);
			for (const teacher of row.teachers) add(teacher, teacher, row);
		} else {
			add(row.course, row.course, row);
		}
	}

	const out = [...groups.values()].sort((a, b) => byText(a.key, b.key));
	for (const group of out) {
		if (order === 'course') {
			const ids = new Set(group.rows.map((row) => row.moduleId));
			group.moduleId = ids.size === 1 ? group.rows[0].moduleId : null;
		}
		group.rows.sort(
			(a, b) => (order === 'course' ? 0 : byText(a.course, b.course)) || byText(a.cohort, b.cohort)
		);
	}
	return out;
}

/** What the reader chose to see. */
export type TimetableFilter = {
	/** Hide every row whose tick holds. */
	hideTransferred: boolean;
	/** Rows the reader hid one by one. */
	hidden: ReadonlySet<string>;
	/** Show only rows with a note not done yet: the office's own, or one from the assignment. */
	onlyOpenNotes?: boolean;
};

/** The groups with the hidden rows taken out, and empty groups dropped. */
export function visibleGroups(
	groups: readonly TimetableGroup[],
	filter: TimetableFilter
): TimetableGroup[] {
	return groups
		.map((group) => ({
			...group,
			rows: group.rows.filter(
				(row) =>
					!filter.hidden.has(row.instanceId) &&
					!(filter.hideTransferred && row.state === 'transferred') &&
					!(filter.onlyOpenNotes && !hasOpenNote(row))
			)
		}))
		.filter((group) => group.rows.length > 0);
}

/**
 * Whether a row carries a note that is not done yet — a todo still open: the office's own note, or
 * a note from the assignment it has not ticked off.
 */
export function hasOpenNote(row: TimetableRow): boolean {
	return (row.note !== null && !row.note.done) || row.assignmentNotes.some((n) => !n.done);
}

/** How many rows stand where: for the line above the table. */
export function transferCounts(rows: readonly TimetableRow[]): Record<TransferState, number> {
	const counts: Record<TransferState, number> = { open: 0, transferred: 0, changed: 0 };
	for (const row of rows) counts[row.state] += 1;
	return counts;
}

/**
 * The key the hidden rows are kept under in the browser, per semester. Hiding is the reader's own
 * view of the list and never reaches the backend.
 */
export function hiddenRowsKey(semester: string): string {
	return `tallox.stundenplanung.ausgeblendet.${semester}`;
}

/** Reads the hidden rows back; anything unreadable is nothing hidden. */
export function parseHiddenRows(raw: string | null): string[] {
	if (!raw) return [];
	try {
		const parsed: unknown = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
	} catch {
		return [];
	}
}

/** The text a row's copy button puts on the clipboard for its people: one name per line. */
export function teachersText(row: TimetableRow): string {
	return row.teachers.join('\n');
}
