/**
 * The module catalogue, in the language the faculty speaks it.
 *
 * The same translation `#lib/semester.ts` and `#lib/zpa.ts` do, and for the same reason: the
 * backend is English throughout, and the mapping to the words people read happens once, here.
 *
 * Svelte-free on purpose, so vitest can check the parts that are easy to get wrong — the
 * cohort label and the reading of "compulsory or elective", both of which say something the
 * reader will act on.
 */

import type {
	CourseType,
	Degree,
	DutyStatus,
	Frequency,
	InstancePartKind,
	ModuleKind,
	ProgrammeStatus,
	ZpaProjectionFinding
} from '#lib/gql/__generated__/graphql.ts';

export const FREQUENCY_LABELS: Record<Frequency, string> = {
	EVERY_SEMESTER: 'jedes Semester',
	EVERY_WINTER_SEMESTER: 'nur Wintersemester',
	EVERY_SUMMER_SEMESTER: 'nur Sommersemester',
	ALTERNATING_WITHIN_SUBJECT_GROUP: 'im Wechsel in der Fachgruppe',
	ON_ANNOUNCEMENT: 'nach Ankündigung',
	UNKNOWN: 'ohne Angabe'
};

/**
 * What the PBLV mark means, in one sentence: the tooltip on the badge and the button that sets
 * it, on the module page and beside the catalogue filter. The longer answer is in the help.
 */
export const PBLV_HINT =
	'Praxisbegleitende Lehrveranstaltung: wird nach Verabredung der Fakultät zuletzt vergeben, damit sie nicht als Lückenfüller weggeschnappt wird. Die Fakultät kennzeichnet sie einmal je Modul, weil das ZPA das nur in einzelnen Studiengängen als Korb führt.';

export const COURSE_TYPE_LABELS: Record<CourseType, string> = {
	SU_WITH_LAB: 'SU mit Praktikum',
	SU_WITH_EXERCISE: 'SU mit Übung',
	SEMINAR: 'Seminar',
	LAB: 'Praktikum',
	SU: 'SU',
	EXERCISE: 'Übung',
	PROJECT: 'Projekt',
	SELF_STUDY: 'selbständiges Arbeiten',
	DEPENDS_ON_SUBJECT: 'je nach Fach'
};

export const PART_KIND_LABELS: Record<InstancePartKind, string> = {
	LECTURE: 'Vorlesung',
	LAB: 'Praktikum',
	EXERCISE: 'Übung',
	SEMINAR: 'Seminar',
	PROJECT: 'Projekt',
	OTHER: 'Sonstiges'
};

/**
 * Compulsory or elective, in words.
 *
 * `MIXED` gets a sentence rather than a word, because a reader who sees only "Pflicht" for a
 * module that is compulsory in one version of the regulations and elective in another has been
 * told something false. Measured against the real catalogue, 74 modules are in that state
 * across programmes and three within a single one.
 */
export const DUTY_LABELS: Record<DutyStatus, string> = {
	COMPULSORY: 'Pflicht',
	ELECTIVE: 'Wahlpflicht',
	MIXED: 'Pflicht (nicht in allen SPOs)'
};

/**
 * The classes a duty badge gets — the colour **and** the two that let it wrap.
 *
 * MIXED is a neutral badge rather than a warning: it is not a problem with the data, it is what
 * the regulations say. Colouring it like a fault would teach people that this column has errors
 * in it.
 *
 * The whole class list rather than the colour alone, because the other half is what was wrong.
 * daisyUI gives `.badge` a **fixed** height (`height: var(--size)`) and does not set
 * `white-space`, so "Pflicht (nicht in allen SPOs)" in a narrow table cell wrapped to two lines
 * inside a pill 18px tall and spilled out of its own background — measured at 27px of text in
 * 18px of box. `h-auto` and a little vertical padding let the pill grow with its label instead.
 *
 * Returning both together is the point: the label and the box that has to hold it were decided
 * in two different files, and the filter on the demand page had already drifted the same way.
 */
export function dutyBadge(status: DutyStatus | null | undefined): string {
	return `badge badge-sm h-auto py-0.5 text-left ${dutyBadgeColour(status)}`;
}

/**
 * The basket an elective sits in, for the line under its name: "WPF Anwendungen des maschinellen
 * Lernens". Null for a compulsory module — "Pflichtmodule" beside a "Pflicht" badge says nothing
 * twice — and for one the catalogue files nowhere.
 */
export function basketLabel(
	status: DutyStatus | null | undefined,
	baskets: readonly string[] | null | undefined
): string | null {
	if (status === 'COMPULSORY' || !baskets || baskets.length === 0) return null;
	return baskets.join(' · ');
}

/** Just the colour. Separate so the reasoning above sits beside the shape and not the hue. */
function dutyBadgeColour(status: DutyStatus | null | undefined): string {
	switch (status) {
		case 'COMPULSORY':
			return 'badge-primary';
		case 'ELECTIVE':
			return 'badge-ghost';
		case 'MIXED':
			return 'badge-secondary';
		default:
			return 'badge-ghost';
	}
}

/**
 * The modules a picker offers for planning: without independent work.
 *
 * A thesis, the practical semester and the bachelor seminar are arranged directly between students
 * and a teacher and are not planned at all — the backend refuses a demand, a competence or an
 * advance wish for them with MODULE_NOT_PLANNED. Offering them anyway made them look like
 * ordinary compulsory modules. `keep` names the ones somebody already has an entry for: that
 * entry stays visible, so it can be read and withdrawn.
 */
export function plannedModules<T extends { id: string; independentWork?: boolean }>(
	modules: readonly T[],
	keep: ReadonlySet<string> = new Set()
): T[] {
	return modules.filter((m) => !m.independentWork || keep.has(m.id));
}

/** The badge of a module that is not planned, where one is still shown. */
export const NOT_PLANNED_BADGE = 'wird nicht geplant';

/**
 * What a module is called when the examination office gives it no name.
 *
 * Seventeen modules of the real catalogue are in this state, six of them active. Rendering an
 * empty cell would make them look like a fault in this page; rendering the identifier makes
 * them findable and says where the gap is.
 */
export function moduleName(module: { name: string; zpaId?: string | null }): string {
	if (module.name.trim() !== '') return module.name;
	if (module.zpaId) return `Modul ohne Namen (ZPA ${module.zpaId})`;
	return 'Modul ohne Namen';
}

/**
 * The module's page in the public module handbook, if the backend names one and it is a web
 * address.
 *
 * The backend builds it from its own configuration, so this is not a defence against the user —
 * it is the one place an `href` is filled from an API value rather than from `resolve()`, and a
 * scheme other than http(s) would turn a link into script.
 */
export function handbookHref(module: { handbookUrl?: string | null }): string | undefined {
	const url = module.handbookUrl;
	if (!url) return undefined;
	try {
		const { protocol } = new URL(url);
		return protocol === 'https:' || protocol === 'http:' ? url : undefined;
	} catch {
		return undefined;
	}
}

/**
 * The label of one version of a programme's examination regulations.
 *
 * An unfinished version is marked, because it holds a fraction of its eventual modules — a
 * filter set to it would look like a catalogue that had lost most of itself.
 */
export function spoLabel(spo: { version: number; primussId?: string | null }): string {
	return spo.primussId ? `SPO ${spo.version}` : `SPO ${spo.version} (im Aufbau)`;
}

/** Hours per week, without a trailing `.00` on the whole numbers most of them are. */
export function formatHours(hours: number): string {
	return Number.isInteger(hours)
		? String(hours)
		: hours.toFixed(2).replace(/0+$/, '').replace('.', ',');
}

/**
 * The split of a module, as one line: `Vorlesung 2 + Praktikum 2 = 4 SWS`.
 */
export function componentSummary(
	components: readonly { kind: InstancePartKind; teachingHours: number }[]
): string {
	if (components.length === 0) return '';
	const parts = components.map(
		(c) => `${PART_KIND_LABELS[c.kind]} ${formatHours(c.teachingHours)}`
	);
	const total = components.reduce((sum, c) => sum + c.teachingHours, 0);
	return `${parts.join(' + ')} = ${formatHours(total)} SWS`;
}

/**
 * Whether the split disagrees with what the examination office states for the module.
 *
 * A note, never a refusal. Twelve modules of the real catalogue carry no hours at all in the
 * source and several carry a figure that does not match what is taught — a hard rule would make
 * exactly those unplannable, which is where somebody most needs to enter the truth.
 */
export function componentMismatch(
	componentHours: number | null | undefined,
	contactHours: number | null | undefined,
	semesters = 1
): string | null {
	if (componentHours == null || contactHours == null) return null;
	// A module over two semesters is split per semester: 2 + 2 against a catalogue figure of 8
	// is the ordinary case, not a discrepancy.
	const perSemester = contactHours / Math.max(semesters, 1);
	if (Math.abs(componentHours - perSemester) < 0.001) return null;
	const catalogue =
		semesters > 1
			? `${contactHours}, also ${formatHours(perSemester)} je Semester`
			: String(contactHours);
	return `Die Aufteilung ergibt ${formatHours(componentHours)} SWS, der Modulkatalog nennt ${catalogue}.`;
}

/**
 * The catalogue's hours as a phrase: `8 SWS`, or `8 SWS über 2 Semester` for a module the
 * faculty marked as running over two — so nobody reads the 8 as one semester's teaching.
 */
export function contactHoursLabel(contactHours: number, semesters = 1): string {
	return semesters > 1 ? `${contactHours} SWS über ${semesters} Semester` : `${contactHours} SWS`;
}

/**
 * The findings of a catalogue projection, in the words an operator needs.
 *
 * Each one says what happened to the objects, not only what was wrong with them — "skipped",
 * "kept", "not transferred" — because the question being asked in front of this list is always
 * "so where are those modules now".
 */
export const FINDING_LABELS: Record<ZpaProjectionFinding, string> = {
	MODULE_WITHOUT_HOME_PROGRAMME: 'Module ohne Heimatstudiengang — nicht übernommen',
	PROGRAMME_CODE_MALFORMED: 'Studiengangskürzel, die nicht gespeichert werden können',
	ASSOCIATION_WITH_UNKNOWN_REGULATIONS:
		'Zuordnungen zu Prüfungsordnungen, die das ZPA nicht mehr ausliefert',
	PROGRAMME_WITHOUT_REGULATIONS: 'Studiengänge ohne Prüfungsordnung — als inaktiv übernommen',
	MODULE_WITHOUT_NAME: 'Module ohne Namen — mit Kennung übernommen',
	MODULE_INACTIVE: 'Vom ZPA zurückgezogene Module — übernommen und markiert',
	FREQUENCY_UNMAPPED: 'Unbekannte Angaben zum Turnus',
	COURSE_TYPE_UNMAPPED: 'Unbekannte Angaben zur Lehrform',
	LANGUAGE_UNMAPPED: 'Unbekannte Angaben zur Unterrichtssprache — als Deutsch gelesen',
	MIN_SEMESTER_CONFLICT: 'Widersprüchliche Angaben zum frühesten Fachsemester',
	DUTY_CONFLICT: 'Widersprüchliche Angaben zu Pflicht und Wahlpflicht',
	MODULE_RESPONSIBLE_UNKNOWN:
		'Module, deren Verantwortliche das ZPA nicht in der Lehrendenliste führt',
	TEACHER_WITHOUT_MAIL: 'Lehrende ohne Mailadresse — übernommen, aber nie verknüpfbar',
	LOCAL_TEACHER_ADOPTED:
		'Von Hand angelegte Lehrpersonen, die das ZPA jetzt führt — übernommen, Zuteilungen bleiben'
};

/**
 * Which findings are worth a warning badge.
 *
 * Exactly one is, and that is the point of the distinction. The others are decisions the
 * projection took on purpose and reports so that nobody has to wonder where the rows went;
 * colouring them as problems would train people to ignore the colour. DUTY_CONFLICT is
 * different: the way a module's entry per set of regulations is folded is only correct while
 * that number is zero.
 */
export function findingIsAlarming(finding: ZpaProjectionFinding): boolean {
	return finding === 'DUTY_CONFLICT';
}

/**
 * How somebody who teaches is described, for the line under their name.
 *
 * The four flags are not exclusive — somebody can be staff and hold an honorary professorship —
 * so this reads them all and joins what it finds rather than picking the first.
 */
export function teacherRole(teacher: {
	isProfessor: boolean;
	isLecturerOnContract: boolean;
	isHonoraryProfessor: boolean;
	isStaff: boolean;
}): string {
	const parts: string[] = [];
	if (teacher.isProfessor) parts.push('Professur');
	if (teacher.isHonoraryProfessor) parts.push('Honorarprofessur');
	if (teacher.isLecturerOnContract) parts.push('Lehrauftrag');
	if (teacher.isStaff) parts.push('Mitarbeit');
	return parts.join(', ');
}

/**
 * The kinds of teachable unit, in the order a split is usually written.
 *
 * A list rather than `Object.keys(PART_KIND_LABELS)`, because the order of that object is not
 * something the type system holds to and a form's dropdown should not reshuffle itself when
 * somebody adds a label.
 */
/**
 * Whether the faculty plans a study programme, in words.
 *
 * Three values rather than a boolean, because the two that are not planned mean different
 * things: one is somebody else's programme, the other was ours and has run out. On the day
 * somebody asks what we offered in it, the two need different answers.
 */
export const PROGRAMME_STATUS_LABELS: Record<ProgrammeStatus, string> = {
	PLANNED: 'wird geplant',
	NOT_OURS: 'nicht unserer',
	DISCONTINUED: 'ausgelaufen'
};

export const PROGRAMME_STATUS_HINTS: Record<ProgrammeStatus, string> = {
	PLANNED: 'Die Fakultät plant diesen Studiengang. Er steht in jeder Auswahl.',
	NOT_OURS:
		'Ein Studiengang, den jemand anderes betreibt. Er steht im Katalog, weil seine SPO ' +
		'Module nennt, und wird hier nicht geplant.',
	DISCONTINUED:
		'War unserer und ist ausgelaufen. Der bereits angemeldete Bedarf bleibt lesbar, neuer ' +
		'kommt nicht mehr dazu.'
};

/**
 * What a study programme leads to, as the faculty says it.
 *
 * The dean's office records it per programme, because nothing the examination office delivers
 * says it. A programme without one has a null degree and matches neither in a filter.
 */
export const DEGREE_LABELS: Record<Degree, string> = {
	BACHELOR: 'Bachelor',
	MASTER: 'Master'
};

/** The degrees in the order a choice offers them. */
export const ALL_DEGREES: readonly Degree[] = ['BACHELOR', 'MASTER'];

/**
 * The degree a URL asks for: `?abschluss=bachelor` or `?abschluss=master`.
 *
 * Lower case in the URL, like every other parameter of these screens, and anything else reads as
 * "every degree" rather than as an error — a link that has gone stale should still open the page.
 */
export function parseDegreeParam(value: string | null | undefined): Degree | null {
	const v = (value ?? '').trim().toUpperCase();
	return ALL_DEGREES.find((d) => d === v) ?? null;
}

/** The URL spelling of a degree; the inverse of `parseDegreeParam`. */
export function degreeParam(degree: Degree | null): string {
	return degree === null ? '' : degree.toLowerCase();
}

/**
 * The badge a status gets.
 *
 * A background colour, never `text-*`: the semantic colours reach 1.35:1 as text on the light
 * themes. Only the planned one is coloured — the other two are states rather than warnings, and
 * three coloured badges in one list teach people to stop seeing the colour.
 */
export function programmeStatusBadge(status: ProgrammeStatus): string {
	return status === 'PLANNED' ? 'badge-success' : 'badge-ghost';
}

/**
 * The vocabularies a form has to offer, in the order it offers them.
 *
 * Written out rather than derived from the label records: an object's key order is a property
 * nobody should have to reason about, and the order these are read in is a decision — the
 * common cases first.
 */
export const ALL_COURSE_TYPES: readonly CourseType[] = [
	'SU_WITH_LAB',
	'SU_WITH_EXERCISE',
	'SU',
	'SEMINAR',
	'LAB',
	'EXERCISE',
	'PROJECT',
	'SELF_STUDY',
	'DEPENDS_ON_SUBJECT'
];

export const ALL_FREQUENCIES: readonly Frequency[] = [
	'ON_ANNOUNCEMENT',
	'EVERY_SEMESTER',
	'EVERY_WINTER_SEMESTER',
	'EVERY_SUMMER_SEMESTER',
	'ALTERNATING_WITHIN_SUBJECT_GROUP',
	'UNKNOWN'
];

/**
 * What a catalogue row stands for, in words.
 *
 * A placeholder is a module in every mechanical respect — it has hours, a split, cohorts — so
 * the difference is only ever a badge. Naming it matters anyway: somebody reading a plan has to
 * be able to tell "FWP-Platzhalter (technisch)" from a subject with that name.
 */
export const MODULE_KIND_LABELS: Record<ModuleKind, string> = {
	MODULE: 'Lehrveranstaltung',
	FWP_PLACEHOLDER: 'FWP-Platzhalter'
};

export const ALL_PART_KINDS: readonly InstancePartKind[] = [
	'LECTURE',
	'LAB',
	'EXERCISE',
	'SEMINAR',
	'PROJECT',
	'OTHER'
];

/**
 * The frequencies a module may have if it can run in a given term.
 *
 * Three of the six values say nothing about the term and are together more than half the
 * catalogue — a module offered "nach Ankündigung" is exactly the sort somebody is looking for
 * when they have a gap to fill. Leaving them out would hide far more than it removes.
 *
 * Shared by the catalogue and the demand, which ask the same question: the demand of a winter
 * semester has no business proposing the 89 modules that run only in summer.
 */
export function frequenciesForTerm(term: string): Frequency[] | null {
	const indefinite: Frequency[] = [
		'EVERY_SEMESTER',
		'ALTERNATING_WITHIN_SUBJECT_GROUP',
		'ON_ANNOUNCEMENT',
		'UNKNOWN'
	];
	if (term === 'WS') return ['EVERY_WINTER_SEMESTER', ...indefinite];
	if (term === 'SS') return ['EVERY_SUMMER_SEMESTER', ...indefinite];
	return null;
}

/** A subject group as the filing picker needs it. */
export type FilingGroup = { id: string; code: string; name: string };

/**
 * Which subject groups somebody may file a module into.
 *
 * The same rule as `policy.FilingScope` in the backend, and — as with every role check in this
 * app — it decides what to *offer*, never what is allowed. An administrator and the dean's
 * office reach every group; a subject group lead reaches the ones she leads; everybody else
 * reaches none, and then the control is not rendered at all rather than rendered empty.
 *
 * Offering a lead a group she does not lead would be offering her a refusal, and that is how
 * people learn to ignore refusals.
 *
 * The led groups are taken *out of* `all` rather than returned as they are, so the order is the
 * page's and a retired group a lead still holds is not offered as a target: `all` is whatever the
 * page considers somewhere a module may go.
 */
export function filingGroupsFor(
	roles: readonly string[],
	all: readonly FilingGroup[],
	led: readonly { id: string }[]
): FilingGroup[] {
	if (filingReachesEveryGroup(roles)) return [...all];
	const ids = new Set(led.map((g) => g.id));
	return all.filter((g) => ids.has(g.id));
}

/**
 * The subject groups a *filter* offers: every active one, whoever is looking.
 *
 * Not `filingGroupsFor`: which groups somebody may file a module into is a write permission, and
 * reading the catalogue of a group is not one. Using the filing list here left a lecturer or a
 * programme lead with nothing but "alle". A retired group still appears while it is the one
 * selected, so a link to it shows what it filters by instead of silently showing everything.
 */
export function filterGroupOptions<G extends FilingGroup & { active: boolean }>(
	all: readonly G[],
	selectedId: string
): G[] {
	return all
		.filter((g) => g.active || g.id === selectedId)
		.sort((a, b) => a.name.localeCompare(b.name, 'de'));
}

/**
 * The subject groups the "eigene Lehrveranstaltung" form on the demand page offers: every active
 * one, to everybody who may plan the programme.
 *
 * Not `filingGroupsFor`. Filing a module that already exists moves it between groups and wants
 * both ends in reach; filing a course in the same step that creates it takes it from nowhere, so
 * the backend lets anybody who may plan the programme choose any active group
 * (`createLocalModule(subjectGroup:)`). The planning permission is the page's question — the form
 * only appears where it holds — so this takes no roles. A retired group is not offered: the
 * backend refuses it like one that does not exist.
 */
export function localCourseGroupOptions<G extends FilingGroup & { active: boolean }>(
	all: readonly G[]
): G[] {
	return all.filter((g) => g.active).sort((a, b) => a.name.localeCompare(b.name, 'de'));
}

/** ADMIN and the dean's office file across every group — `policy.FilingScope`'s `All`. */
function filingReachesEveryGroup(roles: readonly string[]): boolean {
	return roles.includes('ADMIN') || roles.includes('DEANS_OFFICE');
}

/**
 * Whether somebody may file modules at all — whether a filing control belongs on the page.
 *
 * A lead nobody has given a group reaches nothing, the same reading the backend takes: an
 * unscoped lead may do nothing, not everything.
 */
export function mayFileModules(roles: readonly string[], led: readonly { id: string }[]): boolean {
	return filingReachesEveryGroup(roles) || (roles.includes('SUBJECT_GROUP_LEAD') && led.length > 0);
}

/**
 * Whether somebody may move this one module out of the group it is in today.
 *
 * The other half of `policy.MayFileModule`, the one `filingGroupsFor` cannot express: filing
 * touches two groups, and the backend wants **both** ends in reach. A lead may pull in a module
 * that is in no group yet and let go of one that is hers, and may do nothing to one filed under
 * a colleague's group — "move this into mine" would otherwise be a unilateral act against
 * another group.
 *
 * Cosmetic like the rest: it decides which rows can be ticked, so that a batch is not refused as
 * a whole for one row the person could not have moved. The backend decides.
 */
export function mayRefileModule(
	roles: readonly string[],
	led: readonly { id: string }[],
	currentGroupId: string | null | undefined
): boolean {
	if (filingReachesEveryGroup(roles)) return true;
	if (!mayFileModules(roles, led)) return false;
	return currentGroupId == null || led.some((g) => g.id === currentGroupId);
}

/**
 * Whether somebody may correct a course of the faculty's own, or take it out of the lists.
 *
 * The mirror of what `changeLocalModule` checks: the row is `LOCAL`, and the caller is the lead of
 * its home programme or the dean's office. Narrower than the split on purpose — the subject group
 * lead files the course and may state its split, but what the course is called and whether it
 * exists at all is the programme's decision. Cosmetic like the rest; the backend refuses on both
 * doors.
 */
export function mayEditLocalModule(
	roles: readonly string[],
	programmes: readonly { code: string }[],
	module: { source: string; homeProgramme: { code: string } }
): boolean {
	if (module.source !== 'LOCAL') return false;
	if (roles.includes('DEANS_OFFICE')) return true;
	return (
		roles.includes('PROGRAMME_LEAD') && programmes.some((p) => p.code === module.homeProgramme.code)
	);
}

/** A local course as it is stored, in the fields `changeLocalModule` replaces. */
export type StoredLocalModule = {
	homeProgramme: { code: string };
	name: string;
	kind: ModuleKind;
	courseType: CourseType;
	frequency: Frequency;
	contactHoursPerWeek?: number | null;
	credits?: number | null;
	active: boolean;
	components: readonly { kind: InstancePartKind; teachingHours: number }[];
};

/**
 * The whole input for `changeLocalModule`, from what is stored and the fields that change.
 *
 * The mutation replaces the entire description, the split included, so everything a form does not
 * edit has to be sent back as it is — a field left out would be reset to its default, and an
 * omitted split would be a cleared one.
 */
export function localModuleInput(
	stored: StoredLocalModule,
	change: Partial<
		Pick<StoredLocalModule, 'name' | 'kind' | 'courseType' | 'contactHoursPerWeek' | 'active'>
	>
) {
	return {
		programme: stored.homeProgramme.code,
		name: change.name ?? stored.name,
		kind: change.kind ?? stored.kind,
		courseType: change.courseType ?? stored.courseType,
		frequency: stored.frequency,
		contactHoursPerWeek:
			change.contactHoursPerWeek !== undefined
				? change.contactHoursPerWeek
				: (stored.contactHoursPerWeek ?? null),
		credits: stored.credits ?? null,
		active: change.active ?? stored.active,
		components: stored.components.map((c) => ({ kind: c.kind, teachingHours: c.teachingHours }))
	};
}

/**
 * Whether somebody may state this module's split — whether the editor, and the "eintragen" link
 * to it, belong on the page.
 *
 * The mirror of `policy.MayWriteModuleSplit`: the lead of the module's home programme, the lead
 * of the subject group it is filed under, and the dean's office. ADMIN is not on the list, the
 * same decision the backend makes for planning. A lead nobody has given a programme or a group
 * reaches nothing.
 *
 * Cosmetic like the rest — the backend refuses on both doors. It exists because a lead followed
 * the link, filled in the form and was refused on saving, which is how people learn to ignore
 * the interface.
 */
export function mayWriteModuleSplit(
	roles: readonly string[],
	programmes: readonly { code: string }[],
	led: readonly { id: string }[],
	module: { homeProgramme: { code: string }; subjectGroup?: { id: string } | null }
): boolean {
	if (roles.includes('DEANS_OFFICE')) return true;
	const home =
		roles.includes('PROGRAMME_LEAD') &&
		programmes.some((p) => p.code === module.homeProgramme.code);
	const group =
		roles.includes('SUBJECT_GROUP_LEAD') &&
		module.subjectGroup != null &&
		led.some((g) => g.id === module.subjectGroup?.id);
	return home || group;
}

/**
 * A study programme as a choice reads it: `IF – Informatik`, or the code alone where the programme
 * has no title — a dash with nothing after it reads as a value that went missing.
 */
export function programmeLabel(p: { code: string; title?: string | null }): string {
	return p.title ? `${p.code} – ${p.title}` : p.code;
}
