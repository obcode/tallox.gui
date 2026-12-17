import { PART_KIND_LABELS, formatHours, mayFileModules } from '#lib/catalogue.ts';
import { COMPETENCE_LEVEL_OTHERS } from '#lib/competences.ts';
import type { Degree, DutyStatus, InstancePartKind } from '#lib/gql/__generated__/graphql.ts';
import {
	compareBySize,
	compareFirstBaskets,
	dutyRank,
	firstOf,
	type CohortOrder
} from '#lib/basket.ts';
import { withTopic, type DeliveryFormat } from '#lib/demand.ts';
import { desiredRangeLabel, type DesiredRange } from '#lib/desiredHours.ts';
import { desiredHoursLabel, shareLabel, trackLimitLabel } from '#lib/wishes.ts';

/**
 * The assignment screen: who holds which part of which instance.
 *
 * What this module must never contain: anything that counts. No "2 von 3 besetzt", no progress
 * bar, no sorting by how full a cohort is, no colouring that depends on somebody else's
 * assignment. Before publication that is the confidential fact with the names taken out, and the
 * planning screen is exactly where such a number looks like an ordinary convenience.
 *
 * The same rule the wish screen follows, and the same reason it is written at the top of the file
 * rather than in a review comment. See `no-wish-aggregates` in the memory directory.
 *
 * The numbers that *are* allowed here are about teaching hours, which come from the demand and are
 * not confidential at all: what a part is worth, and what a cohort costs.
 */

/** A part of an instance, as much of it as this module needs. */
export type PartLike = {
	id: string;
	kind: InstancePartKind;
	teachingHours?: number | null;
	sharedAcrossTracks?: boolean;
	/** The part this one was cut from, where it is a piece of one. */
	dividedFrom?: string | null;
	/** The other faculty that teaches this part. Nobody here is put on it. */
	taughtBy?: string | null;
};

/** An instance, as much of it as this module needs. */
export type InstanceLike = {
	id: string;
	track: string;
	programmeSemester?: number | null;
	teachingHours: number;
	/** `degree` is null where the dean's office has not recorded one yet. */
	programme: { code: string; title?: string; degree?: Degree | null };
	module: {
		id: string;
		name: string;
		subjectGroup?: { id: string; code: string } | null;
		/** A practice-accompanying course (PBLV, `projectBased` is the older name): given out last. */
		projectBased?: boolean;
		/** Whether the module description names English; see `englishClosed` in `#lib/demand`. */
		englishPossible?: boolean;
	};
	parts: PartLike[];
	/** How the cohort is taught; see `formatChanges` in `#lib/demand`. */
	delivery?: DeliveryFormat;
	taughtInEnglish?: boolean;
	/** Whether the language is a decision about this cohort rather than the catalogue's. */
	taughtInEnglishOverridden?: boolean;
	/** Whether the cohort is listed as a course in English (CiE), set by hand. */
	cie?: boolean;
	/** Which seminar the cohort is, for an umbrella module; see `withTopic` in `#lib/demand`. */
	topic?: string | null;
	/** The baskets the module sits in within this cohort's programme; see `#lib/basket`. */
	baskets?: readonly string[] | null;
	/** Compulsory or elective in this cohort's programme; the order „Pflicht zuerst, nach SWS“. */
	dutyStatus?: DutyStatus | null;
	/**
	 * The other study programmes' demands this cohort meets, where any are agreed.
	 *
	 * The event is held once, so the interest registered for those cohorts is interest in *this*
	 * teaching. It is read where the decision is taken rather than left on a screen the person
	 * filling the part never opens.
	 */
	covers?: readonly {
		acceptedAt?: string | null;
		instance: { id: string; programme: { code: string } };
	}[];
};

/** An assignment as the page reads it. */
export type AssignmentLike = {
	id: string;
	note: string;
	assignee: {
		personId?: string | null;
		teacherId?: string | null;
		name: string;
		mail?: string | null;
	};
	part: { id?: string };
};

/** A wish on an instance, as much of it as the candidate list needs. */
export type WishLike = {
	priority: string;
	note: string;
	person: { id: string; name: string; mail?: string | null };
	instance: { id: string; teachingHours?: number | null };
	/** „Of these cohorts, at most this many“ — see `trackLimitLabel`. */
	trackLimit?: number | null;
	/** „4 von 8 SWS“: the owner's share of the cohort, null for the whole — see `shareLabel`. */
	shareHours?: number | null;
};

/** One statement of a module's competence pool, as much of it as the candidate list needs. */
export type PoolEntryLike = {
	level: string;
	note: string;
	holder: {
		personId?: string | null;
		teacherId?: string | null;
		name: string;
		mail?: string | null;
	};
};

/** One row of the table: a part, and whoever holds it. */
export type PartRow = {
	part: PartLike;
	/** `Vorlesung`, `Praktikum 2` — numbered only where there is more than one of a kind. */
	heading: string;
	/** The assignment on this part, or null while nobody holds it. */
	assignment: AssignmentLike | null;
};

/** One group of rows: a cohort of a module, with its parts under it. */
export type CohortGroup = {
	instance: InstanceLike;
	/** `IF1A` as the faculty says it, assembled here and never stored. */
	label: string;
	rows: PartRow[];
};

/**
 * The heading of one part, numbered within its kind.
 *
 * `Vorlesung` on its own, `Praktikum 1` and `Praktikum 2` where there are two — numbered only
 * where the number distinguishes something. A lone "Praktikum 1" invites the question which other
 * one there is.
 */
export function partHeading(part: PartLike, index: number, sameKind: number): string {
	const kind = PART_KIND_LABELS[part.kind];
	return sameKind > 1 ? `${kind} ${index + 1}` : kind;
}

/**
 * The heading of a piece cut off a part: `Vorlesung – Anteil`, numbered where there are several.
 *
 * Named after the part it was cut from, because that is what it is — half of that lecture — and
 * not a second lecture, which is what `Vorlesung 2` would claim.
 */
export function pieceHeading(of: string, index: number, pieces: number): string {
	return pieces > 1 ? `${of} – Anteil ${index + 1}` : `${of} – Anteil`;
}

/**
 * The rows somebody here can be put on: every part another faculty does not teach.
 *
 * What the cohort's own dropdown stands for. "One person holds the cohort" means one person holds
 * our share of it; another faculty's half is arranged, not staffed, and writing a name onto it
 * would be refused.
 */
export function ownRows(rows: readonly PartRow[]): PartRow[] {
	return rows.filter((row) => !row.part.taughtBy);
}

/**
 * Whether a cohort has been arranged out of the ordinary — a part cut in two, or one another
 * faculty teaches — so that its parts are shown rather than folded away. The one dropdown above
 * them cannot say either.
 */
export function isArranged(rows: readonly PartRow[]): boolean {
	return rows.some((row) => !!row.part.dividedFrom || !!row.part.taughtBy);
}

/**
 * What the hours field for cutting a part offers: anything strictly between nothing and all of
 * it, and half by default — which is what the request was.
 */
export function divisionDefault(part: PartLike): number | null {
	if (part.teachingHours == null || part.teachingHours <= 0) return null;
	return Math.round((part.teachingHours / 2) * 100) / 100;
}

/**
 * The hours somebody typed for a piece, or null where that is not a number. A comma is a decimal
 * point here; the browser's number field sends a dot, the field without JavaScript may not.
 */
export function parseHours(raw: string): number | null {
	const value = Number(raw.trim().replace(',', '.'));
	return raw.trim() !== '' && Number.isFinite(value) ? value : null;
}

/**
 * What a part is worth to whoever holds it, as a sentence.
 *
 * `instance_part.teaching_hours` and not the module's contact hours: three quantities could be
 * called SWS and this is the one a lecturer is credited with. A part whose hours nobody has stated
 * says so rather than showing a zero — zero credits nobody with anything, and "not settled yet" is
 * an ordinary state.
 */
export function partHours(part: PartLike): string {
	if (part.teachingHours == null) return 'SWS offen';
	return `${formatHours(part.teachingHours)} SWS`;
}

/** The cohort label: the programme's code, the cohort year, and the track letter. */
export function cohortLabel(
	instance: Pick<InstanceLike, 'programme' | 'programmeSemester' | 'track'>
): string {
	const year = instance.programmeSemester == null ? '' : String(instance.programmeSemester);
	return `${instance.programme.code}${year}${instance.track}`;
}

/**
 * The table: one group per cohort, one row per part.
 *
 * Grouped rather than flat, because the unit somebody works through is a cohort — "wer macht IF1A"
 * — while the unit they decide is a part. A flat list would repeat the module name on every row
 * and make the lecture and its laboratories look unrelated.
 *
 * Instances with no parts are dropped: there is nothing to fill, and a heading with nothing under
 * it reads as a mistake rather than as a cohort whose split nobody has stated.
 */
export function cohortGroups(
	instances: InstanceLike[],
	assignments: AssignmentLike[]
): CohortGroup[] {
	const byPart = new Map<string, AssignmentLike>();
	for (const a of assignments) {
		if (a.part?.id) byPart.set(a.part.id, a);
	}

	const groups: CohortGroup[] = [];
	for (const instance of instances) {
		if (instance.parts.length === 0) continue;

		// Numbered among the undivided parts only: a lecture cut in two is still the one lecture,
		// and its pieces are named after it rather than counted as a second one.
		const counts = new Map<string, number>();
		for (const p of instance.parts) {
			if (!p.dividedFrom) counts.set(p.kind, (counts.get(p.kind) ?? 0) + 1);
		}
		const pieces = new Map<string, number>();
		for (const p of instance.parts) {
			if (p.dividedFrom) pieces.set(p.dividedFrom, (pieces.get(p.dividedFrom) ?? 0) + 1);
		}

		const seen = new Map<string, number>();
		const headings = new Map<string, string>();
		const cut = new Map<string, number>();
		const rows: PartRow[] = instance.parts.map((part) => {
			let heading: string;
			if (part.dividedFrom) {
				const index = cut.get(part.dividedFrom) ?? 0;
				cut.set(part.dividedFrom, index + 1);
				heading = pieceHeading(
					headings.get(part.dividedFrom) ?? PART_KIND_LABELS[part.kind],
					index,
					pieces.get(part.dividedFrom) ?? 1
				);
			} else {
				const index = seen.get(part.kind) ?? 0;
				seen.set(part.kind, index + 1);
				heading = partHeading(part, index, counts.get(part.kind) ?? 1);
				headings.set(part.id, heading);
			}
			return { part, heading, assignment: byPart.get(part.id) ?? null };
		});

		groups.push({ instance, label: withTopic(cohortLabel(instance), instance.topic), rows });
	}
	return groups;
}

/** One module and every cohort of it this subject group has to fill. */
export type ModuleBlock = {
	id: string;
	name: string;
	/** A PBLV, sorted after everything else and marked so. */
	projectBased: boolean;
	/** The basket the block sorts under with the order „nach Korb“, or null for none. */
	basket: string | null;
	/** The strongest duty over its cohorts, as `dutyRank` counts it; for the order `size`. */
	dutyRank: number;
	/** What its cohorts in this block cost together, in SWS; for the order `size`. */
	hours: number;
	cohorts: CohortGroup[];
};

/**
 * The cohorts of one subject group, gathered under their modules.
 *
 * The screen is one table: a row per cohort, and the module written once at the head of its
 * cohorts rather than again on every row. "Softwareentwicklung II" three times over is three
 * chances to read it as three different things, and the eye has to compare the strings to find
 * out that it is not.
 *
 * Sorted here rather than left in whatever order the demand answered in, because the grouping
 * only works if the cohorts of a module are next to each other — and by name rather than by id,
 * because that is the order somebody reads down the first column looking for a module.
 *
 * With the order `basket` the blocks sort by their first basket before the name, blocks without a
 * basket after those with one, and the PBLVs still last. Only meaningful within one programme —
 * a basket belongs to one programme's regulations — which is why the page offers it only together
 * with the grouping by programme; the block's basket is read off its first cohort.
 *
 * With the order `size` — „Pflicht zuerst, nach SWS“ — the blocks sort compulsory first, then
 * compulsory under some versions of the regulations, then the rest, and within each by the hours
 * the block's cohorts cost together, most first: the load there is to distribute, laboratory
 * groups included, not the hours a student attends. A block of cohorts from several programmes
 * counts as compulsory if it is compulsory in any of them. The PBLVs still last. Both keys come
 * from the catalogue and the demand, never from who wishes for or holds a part.
 */
export function moduleBlocks(
	groups: readonly CohortGroup[],
	order: CohortOrder = 'name'
): ModuleBlock[] {
	const blocks = new Map<string, ModuleBlock>();

	for (const group of groups) {
		const module = group.instance.module;
		const block = blocks.get(module.id) ?? {
			id: module.id,
			name: module.name,
			projectBased: module.projectBased ?? false,
			basket: firstOf(group.instance.baskets),
			dutyRank: dutyRank(group.instance.dutyStatus),
			hours: 0,
			cohorts: []
		};
		block.dutyRank = Math.min(block.dutyRank, dutyRank(group.instance.dutyStatus));
		block.hours += group.instance.teachingHours;
		block.cohorts.push(group);
		blocks.set(module.id, block);
	}

	for (const block of blocks.values()) {
		// Inside a module: the study programme, then the cohort year, then the track letter — the
		// order the label itself reads in, so the column runs IF2A, IF2B and not IF2B, IF2A.
		block.cohorts.sort((a, b) => a.label.localeCompare(b.label, 'de', { numeric: true }));
	}

	// The PBLVs last: the process gives them out after everything else, so that they are not
	// snapped up as gap fillers, and the screen is read top to bottom.
	return [...blocks.values()].sort(
		(a, b) =>
			Number(a.projectBased) - Number(b.projectBased) ||
			(order === 'basket' ? compareFirstBaskets(a.basket, b.basket) : 0) ||
			(order === 'size' ? compareBySize(a, b) : 0) ||
			a.name.localeCompare(b.name, 'de')
	);
}

/** The cohorts of one study programme, gathered under their modules like the whole table. */
export type ProgrammeSection = {
	programme: { code: string; title?: string; degree?: Degree | null };
	blocks: ModuleBlock[];
};

/**
 * The table cut by study programme: one section per programme, the module blocks inside it.
 *
 * For somebody who fills a subject group's bachelor's and master's modules as two separate jobs.
 * A module that serves two programmes appears in both sections, each time with that programme's
 * cohorts: that is the point of cutting by programme, and a module held across both is still one
 * name per cohort. Inside a section `moduleBlocks` decides the order, so the PBLVs stay last.
 *
 * The sections run bachelor's, master's, then the programmes nobody has recorded a degree for —
 * the order the faculty reads its programmes in — and by code within each.
 */
export function programmeSections(
	groups: readonly CohortGroup[],
	order: CohortOrder = 'name'
): ProgrammeSection[] {
	const byCode = new Map<
		string,
		{ programme: ProgrammeSection['programme']; groups: CohortGroup[] }
	>();
	for (const group of groups) {
		const programme = group.instance.programme;
		const entry = byCode.get(programme.code) ?? { programme, groups: [] };
		entry.groups.push(group);
		byCode.set(programme.code, entry);
	}

	const rank = (degree: Degree | null | undefined) =>
		degree === 'BACHELOR' ? 0 : degree === 'MASTER' ? 1 : 2;

	return [...byCode.values()]
		.sort(
			(a, b) =>
				rank(a.programme.degree) - rank(b.programme.degree) ||
				a.programme.code.localeCompare(b.programme.code, 'de')
		)
		.map((entry) => ({ programme: entry.programme, blocks: moduleBlocks(entry.groups, order) }));
}

/** Somebody who can be put on a part. */
export type Candidate = {
	/** Exactly one of these is set, which is what the mutation takes. */
	personId?: string;
	teacherId?: string;
	name: string;
	/** Why they are in the list: shown after the name, so the reason is visible in the dropdown. */
	hint?: string;
	/** Which section of the dropdown they stand in. See `candidateSections`. */
	kind: CandidateKind;
};

/**
 * Why somebody is offered, strongest reason first. The dropdown groups by it, so that the people
 * who asked for a cohort stand apart from everybody else who could be put on it.
 */
export type CandidateKind = 'wish' | 'pool' | 'member' | 'other';

const CANDIDATE_SECTION_LABELS: Record<CandidateKind, string> = {
	wish: 'Gewünscht',
	pool: 'Kompetenz',
	member: 'Fachgruppe',
	other: 'Weitere Lehrende'
};

/**
 * The candidates as the dropdown's option groups, in the order `candidatesFor` produced them and
 * without the empty ones.
 */
export function candidateSections(
	candidates: readonly Candidate[]
): { label: string; candidates: Candidate[] }[] {
	return (Object.keys(CANDIDATE_SECTION_LABELS) as CandidateKind[])
		.map((kind) => ({
			label: CANDIDATE_SECTION_LABELS[kind],
			candidates: candidates.filter((c) => c.kind === kind)
		}))
		.filter((section) => section.candidates.length > 0);
}

/**
 * A candidate as the dropdown shows them: the name, why they are listed, and — where the reader may
 * see them — the range of hours they would like to teach this semester and what they already hold.
 *
 * Both figures come from the backend already filtered: the leads of the person's subject groups
 * and the dean's office read them while the planning runs, everybody once they are published. A
 * candidate not in a map has no figure, or the reader may not see it, and the two look the same on
 * purpose. The load counts every subject group, so "8 eingeplant" may well be somebody else's
 * group — that is what it is for.
 */
export function candidateLabel(
	candidate: Candidate,
	desired: ReadonlyMap<string, DesiredRange>,
	load: ReadonlyMap<string, number> = new Map()
): string {
	const notes: string[] = [];
	if (candidate.hint) notes.push(candidate.hint);
	const range = candidate.personId === undefined ? undefined : desired.get(candidate.personId);
	if (range !== undefined) notes.push(`möchte ${desiredRangeLabel(range.min, range.max)} SWS`);
	const held = candidate.personId === undefined ? undefined : load.get(candidate.personId);
	if (held !== undefined) notes.push(`${desiredHoursLabel(held)} eingeplant`);
	return notes.length === 0 ? candidate.name : `${candidate.name} (${notes.join(', ')})`;
}

/** How much somebody wants an instance, in words. */
const WISH_WORDS: Record<string, string> = {
	FIRST_CHOICE: 'unbedingt',
	HAPPY_TO: 'gerne',
	IF_NEEDED: 'notfalls'
};

/**
 * One cohort plus the cohorts whose demand it covers, as the candidate list reads them.
 *
 * The event is held once, so the interest registered for a covered cohort is interest in this
 * teaching. Only agreed coverage: an unanswered request has changed nothing yet, and the cohort
 * that asked still holds its own parts and fills them itself.
 *
 * The holding cohort is always first, which is what lets the list tell "registered here" from
 * "registered over there" without carrying a second flag per candidate.
 */
export function pooledInstances(instance: InstanceLike): {
	ids: string[];
	programmes: Map<string, string>;
} {
	const ids = [instance.id];
	const programmes = new Map<string, string>();
	for (const covered of instance.covers ?? []) {
		if (!covered.acceptedAt) continue;
		ids.push(covered.instance.id);
		programmes.set(covered.instance.id, covered.instance.programme.code);
	}
	return { ids, programmes };
}

/**
 * What a cohort's parts are called, as one line: `Vorlesung · Praktikum 1 · Praktikum 2`.
 *
 * It stands next to the one dropdown that fills all of them, and it is there to say what "all of
 * them" is. Without it the single control is a promise the page has not shown the extent of.
 */
export function partsSummary(rows: readonly PartRow[]): string {
	return rows
		.map((row) => (row.part.taughtBy ? `${row.heading} (${row.part.taughtBy})` : row.heading))
		.join(' · ');
}

/**
 * What every part of a cohort holds, or null where they do not all hold the same.
 *
 * Null is the interesting value: it is the exception this screen is built to keep exceptional,
 * and it is what the cohort's own dropdown shows instead of a name.
 */
export function commonValue(rows: readonly PartRow[]): string | null {
	if (rows.length === 0) return null;
	const first = currentValue(rows[0].assignment);
	return rows.every((row) => currentValue(row.assignment) === first) ? first : null;
}

/**
 * The note of the wish whose owner holds every part of the cohort the page lets the lead fill, for
 * the button „aus dem Wunsch übernehmen“ beside the cohort's note. Null where the parts are held by
 * nobody, by a teacher without an account, or by different people, where that person wished without
 * a note, and where the cohort's note already says exactly that.
 *
 * The wish's note is whatever the backend handed this page: it is empty for a reader who may not
 * see it, so nothing here widens who reads it. Copying it into the assignment's note is the lead's
 * deliberate act, and that note is read by the timetabling office too.
 */
export function wishNoteToAdopt(
	rows: readonly PartRow[],
	wishes: readonly Pick<WishLike, 'note' | 'person' | 'instance'>[],
	instanceId: string
): string | null {
	if (rows.length === 0) return null;
	const personId = rows[0].assignment?.assignee.personId;
	if (!personId) return null;
	if (!rows.every((row) => row.assignment?.assignee.personId === personId)) return null;
	const note = wishes
		.find((w) => w.instance.id === instanceId && w.person.id === personId)
		?.note?.trim();
	if (!note) return null;
	return commonNote(rows)?.trim() === note ? null : note;
}

/** The note every part of a cohort carries, or null where they do not all carry the same. */
export function commonNote(rows: readonly PartRow[]): string | null {
	if (rows.length === 0) return null;
	const first = rows[0].assignment?.note ?? '';
	return rows.every((row) => (row.assignment?.note ?? '') === first) ? first : null;
}

/**
 * The list a part's dropdown offers, in the order it offers it.
 *
 * Whoever registered interest in this cohort comes first and carries how much they want it. That
 * is the point of the whole screen: the assignment is made *from* the wishes, so the wishes have
 * to be where the decision is taken rather than on another page somebody compares against.
 *
 * Then who has said they can teach the module, then who would like to — the competence pool, which
 * is what is left to go on when a wish round leaves a gap. Then the members of the module's subject
 * group, then whoever the search turned up, then the person currently holding the part if none of
 * the above named them, then everybody else who teaches here. Deduplicated by identity — and by
 * address, because the same colleague is a `Person` in a wish and a `Teacher` in the full list —
 * so somebody who wished for it and is in the subject group appears once, with the reason that
 * says more.
 *
 * **Not a permission.** A name being absent from this list does not mean somebody may not hold the
 * part; it means the page did not think to offer them, which is what the search field is for.
 */
export function candidatesFor(
	instanceIds: readonly string[],
	wishes: WishLike[],
	members: { id: string; name: string; mail?: string | null }[],
	found: { id: string; name: string; mail?: string | null }[],
	/**
	 * Whoever already holds something here.
	 *
	 * The whole cohort's assignments and not just this part's: the cohort is filled by one
	 * dropdown, and a list that offered somebody for the lecture but not for the laboratory could
	 * not be copied down onto both.
	 */
	current: readonly AssignmentLike[],
	/**
	 * Which programme a wish's own cohort belongs to, for the cohorts that are not the first.
	 *
	 * Only consulted for pooled ids, so an ordinary part — one cohort, one id — renders exactly
	 * as it did.
	 */
	programmeOf: ReadonlyMap<string, string> = new Map(),
	/**
	 * The module's competence pool, as far as the backend let the caller read it.
	 *
	 * Last and optional so that every existing call reads as it did. Stronger statements are
	 * offered first whatever order they arrive in.
	 */
	pool: readonly PoolEntryLike[] = [],
	/**
	 * Everybody who teaches here, offered last under their own heading.
	 *
	 * The page passes it only for a cohort somebody is working on: a few hundred names in every
	 * dropdown of a subject group is a page of megabytes.
	 */
	everyone: readonly { id: string; name: string; mail?: string | null }[] = [],
	/** Who teaches on contract, to mark them „LB“ in the dropdown. See `contractLecturersFrom`. */
	contract: ContractLecturers = NO_CONTRACT_LECTURERS
): Candidate[] {
	const out: Candidate[] = [];
	const seen = new Set<string>();

	const add = (c: Candidate, mail?: string | null) => {
		const key = c.personId ?? `t:${c.teacherId}`;
		const address = mail ? `m:${mail.toLowerCase()}` : undefined;
		if (seen.has(key) || (address && seen.has(address))) return;
		seen.add(key);
		if (address) seen.add(address);
		out.push(
			isContractLecturer({ teacherId: c.teacherId, mail }, contract)
				? { ...c, hint: c.hint ? `${CONTRACT_LECTURER_MARK} · ${c.hint}` : CONTRACT_LECTURER_MARK }
				: c
		);
	};

	for (const wish of wishes) {
		if (!instanceIds.includes(wish.instance.id)) continue;

		// Where the interest was registered, named when it was not this cohort. That prefix is the
		// whole reason to pool rather than to merge silently: the person deciding is choosing
		// between two programmes' colleagues for one event, and they should know it.
		const from = wish.instance.id === instanceIds[0] ? '' : programmeOf.get(wish.instance.id);
		const words = WISH_WORDS[wish.priority] ?? '';
		// „nur einen der Züge“ belongs beside the level: whoever fills IF4B should know that the
		// same person may be offering themselves for IF4A instead.
		const bound = trackLimitLabel(wish.trackLimit);
		// „4 von 8 SWS“: the person offers part of the cohort, and the note says which part. The
		// lead divides the part with „abtrennen“ and fills both pieces.
		const share = shareLabel(wish.shareHours, wish.instance.teachingHours);
		const base = [words, share, bound, wish.note].filter((w) => w !== '').join(' · ');
		add(
			{
				personId: wish.person.id,
				name: wish.person.name,
				hint: from ? `Wunsch aus ${from} · ${base}` : base,
				kind: 'wish'
			},
			wish.person.mail
		);
	}

	for (const level of ['CAN_TEACH', 'WOULD_LIKE'] as const) {
		for (const c of pool) {
			if (c.level !== level) continue;
			const words = COMPETENCE_LEVEL_OTHERS[level];
			add(
				{
					personId: c.holder.personId ?? undefined,
					teacherId: c.holder.personId ? undefined : (c.holder.teacherId ?? undefined),
					name: c.holder.name,
					hint: c.note ? `${words} · ${c.note}` : words,
					kind: 'pool'
				},
				c.holder.mail
			);
		}
	}

	for (const member of members) {
		add(
			{ personId: member.id, name: member.name, hint: 'Fachgruppe', kind: 'member' },
			member.mail
		);
	}

	// Whoever the search turned up, offered by their teacher id whether or not they hold an
	// account. The backend canonicalises on the way in — a teacher who has one is stored as the
	// account — so the page does not need to know which, and cannot get it wrong by knowing
	// something that was true when it rendered.
	for (const teacher of found) {
		add({ teacherId: teacher.id, name: teacher.name, hint: 'Suche', kind: 'other' }, teacher.mail);
	}

	for (const held of current) {
		add(
			{
				personId: held.assignee.personId ?? undefined,
				teacherId: held.assignee.teacherId ?? undefined,
				name: held.assignee.name,
				hint: 'zugeteilt',
				kind: 'other'
			},
			held.assignee.mail
		);
	}

	// Same as the search: by teacher id, canonicalised by the backend.
	for (const teacher of everyone) {
		add({ teacherId: teacher.id, name: teacher.name, kind: 'other' }, teacher.mail);
	}
	return out;
}

/**
 * Who teaches on contract (Lehrbeauftragte), by teacher id and by address.
 *
 * The examination office says it about a teacher record; an assignment or a wish names either that
 * record or the account, and the account is the same human being through the address — the rule
 * `candidatesFor` already uses to keep one colleague from standing in the list twice.
 */
export type ContractLecturers = {
	teacherIds: ReadonlySet<string>;
	mails: ReadonlySet<string>;
};

export const NO_CONTRACT_LECTURERS: ContractLecturers = { teacherIds: new Set(), mails: new Set() };

/** The mark a lecturer on contract carries in the dropdown and beside an assigned name. */
export const CONTRACT_LECTURER_MARK = 'LB';

export function contractLecturersFrom(
	teachers: readonly { id: string; mail?: string | null; isLecturerOnContract: boolean }[]
): ContractLecturers {
	const lecturers = teachers.filter((t) => t.isLecturerOnContract);
	return {
		teacherIds: new Set(lecturers.map((t) => t.id)),
		mails: new Set(lecturers.flatMap((t) => (t.mail ? [t.mail.toLowerCase()] : [])))
	};
}

export function isContractLecturer(
	who: { teacherId?: string | null; mail?: string | null },
	contract: ContractLecturers
): boolean {
	if (who.teacherId && contract.teacherIds.has(who.teacherId)) return true;
	return !!who.mail && contract.mails.has(who.mail.toLowerCase());
}

/**
 * The cohorts with a part held by a lecturer on contract, where somebody asked for only those —
 * the filter „nur Lehrbeauftragte“.
 *
 * A cut of the rows the page already shows, read from the assignments the backend let this person
 * read; nothing is counted, so it says no more than the table it shortens.
 */
export function cohortsWithContractLecturers<T extends { parts: readonly { id: string }[] }>(
	instances: readonly T[],
	assignments: readonly {
		part: { id: string };
		assignee: { teacherId?: string | null; mail?: string | null };
	}[],
	contract: ContractLecturers,
	only: boolean
): T[] {
	if (!only) return [...instances];
	const held = new Set(
		assignments.filter((a) => isContractLecturer(a.assignee, contract)).map((a) => a.part.id)
	);
	return instances.filter((i) => i.parts.some((p) => held.has(p.id)));
}

/** The value a dropdown option carries: which kind of id, and which one. */
export function candidateValue(c: Candidate): string {
	return c.personId ? `p:${c.personId}` : `t:${c.teacherId}`;
}

/** What a row's dropdown currently shows. Empty means nobody holds the part. */
export function currentValue(assignment: AssignmentLike | null): string {
	if (!assignment) return '';
	if (assignment.assignee.personId) return `p:${assignment.assignee.personId}`;
	if (assignment.assignee.teacherId) return `t:${assignment.assignee.teacherId}`;
	return '';
}

/** One cell of the form, as the page submits it. */
export type AssignmentEntry = {
	/** `p:<uuid>` or `t:<uuid>`, or empty for "nobody". */
	choice: string;
	note: string;
};

/**
 * What a cohort's own dropdown says when its parts do not all hold the same person.
 *
 * A sentinel and not an absence, because the value space is already full: `''` means "nobody",
 * and this has to mean "leave each part with whoever it has". Chosen so that it can never
 * collide with `p:<uuid>` or `t:<uuid>`.
 */
export const MIXED_CHOICE = '*';

/** What the cohort's own two controls submit. */
export type CombinedEntry = {
	/** The parts it stands for, in the order the page rendered them. */
	partIds: string[];
	/** `p:<id>`, `t:<id>`, `''` for nobody, or MIXED_CHOICE. */
	choice: string;
	/** The note for every part, or null where the page did not offer the field. */
	note: string | null;
};

/**
 * The cohort's dropdown written down onto its parts, where it says something new.
 *
 * # Why the cohort has a control at all
 *
 * A cohort is normally held by one person: the same colleague takes the lecture and its
 * laboratories, and splitting them is the arrangement somebody makes on purpose. A screen that
 * asks for every part separately makes the ordinary case the laborious one and the exception the
 * cheap one, which is the wrong way round.
 *
 * # Why "where it says something new"
 *
 * Both controls are always submitted — the parts live in a `<details>`, and a closed one still
 * carries its fields — so the two have to be ranked without a hidden flag saying which the person
 * used. The rule is that the cohort's dropdown acts only when it differs from what its parts
 * already hold in common. Somebody working in the open detail view leaves it showing exactly that
 * common value, so it stays silent and the parts decide; somebody choosing a name at the top
 * changes it, so it wins.
 *
 * That also makes the control work with no JavaScript at all, which the autosave does not: the
 * form posts, and the server works out the same thing from the same fields.
 *
 * The note is ranked separately, because clearing a note is a change and `''` is its value. It is
 * only offered where the parts agree — where they do not, there is no common note to edit, and
 * the field is not rendered rather than rendered lying.
 */
export function mergeCombined(
	combined: readonly CombinedEntry[],
	entries: Map<string, AssignmentEntry>,
	stored: ReadonlyMap<string, AssignmentLike>
): Map<string, AssignmentEntry> {
	const merged = new Map(entries);

	for (const block of combined) {
		const held = block.partIds.map((id) => stored.get(id) ?? null);
		const values = new Set(held.map(currentValue));
		const notes = new Set(held.map((a) => a?.note ?? ''));
		const common = values.size === 1 ? [...values][0] : null;
		const commonNote = notes.size === 1 ? [...notes][0] : null;

		const setsChoice = block.choice !== MIXED_CHOICE && block.choice !== common;
		const setsNote = block.note !== null && block.note !== commonNote;
		if (!setsChoice && !setsNote) continue;

		for (const partId of block.partIds) {
			const row = stored.get(partId) ?? null;
			const entry = merged.get(partId) ?? {
				choice: currentValue(row),
				note: row?.note ?? ''
			};
			merged.set(partId, {
				choice: setsChoice ? block.choice : entry.choice,
				note: setsNote ? (block.note ?? '') : entry.note
			});
		}
	}
	return merged;
}

/** What the save has to do to one part. */
export type AssignmentChange =
	| {
			kind: 'set';
			partId: string;
			personId?: string;
			teacherId?: string;
			note: string;
			replacing?: string;
	  }
	| { kind: 'clear'; partId: string; assignmentId: string };

/**
 * The difference between what the form says and what is stored.
 *
 * Worked out against the stored state read on the way in, not against a hidden field the page
 * rendered minutes ago — two tabs open on the same semester is the case that makes the distinction
 * real, and here it is more than a nicety: `replacing` is what the backend compares against, so a
 * stale id would be refused rather than silently overwriting.
 *
 * A cell whose choice and note both match what is stored produces nothing. Saving a screen nobody
 * changed should write nothing at all, or every visit would move `updatedAt` on every row and the
 * audit would stop meaning anything.
 */
export function assignmentChanges(
	entries: Map<string, AssignmentEntry>,
	stored: Map<string, AssignmentLike>
): AssignmentChange[] {
	const changes: AssignmentChange[] = [];

	for (const [partId, entry] of entries) {
		const held = stored.get(partId) ?? null;
		const before = currentValue(held);
		const note = entry.note.trim();

		if (entry.choice === '') {
			if (held) changes.push({ kind: 'clear', partId, assignmentId: held.id });
			continue;
		}
		if (entry.choice === before && note === (held?.note ?? '')) continue;

		const [kind, id] = entry.choice.split(':');
		changes.push({
			kind: 'set',
			partId,
			personId: kind === 'p' ? id : undefined,
			teacherId: kind === 't' ? id : undefined,
			note,
			replacing: held?.id
		});
	}
	return changes;
}

/**
 * What the page says about how many changes went through.
 *
 * Counts what this caller just did and nothing else, which is why it is safe: it is a statement
 * about their own clicks, not about the state of the plan.
 */
export function savedHint(count: number): string {
	if (count === 0) return 'Nichts zu speichern.';
	return count === 1 ? '1 Änderung gespeichert.' : `${count} Änderungen gespeichert.`;
}

/**
 * The query-string value for "the instances that are in no subject group at all".
 *
 * A word rather than an empty string, because empty already means "nothing chosen" — and the two
 * have to render differently: one asks somebody to pick, the other is a pick.
 */
export const UNFILED = 'ohne';

/**
 * Which instances a chosen tab shows.
 *
 * The subject group is derived through the module, so an instance whose module nobody has filed
 * yet matches **no** group — and the page used to compare against the chosen group's id and
 * therefore dropped it silently. That is not a rare case: a locally created module, which is how
 * a short-notice FWP is declared, arrives in no subject group, so the instance somebody just
 * declared was the one they could not fill.
 *
 * The backend never refused it — filling is a union of "leads the subject group" and "leads the
 * study programme", and the second axis does not need a group at all. Only this screen had
 * nowhere to put it.
 */
export function instancesOfTab<T extends { module: { subjectGroup?: { id: string } | null } }>(
	instances: readonly T[],
	tab: string | null
): T[] {
	if (tab === null) return [];
	if (tab === UNFILED) return instances.filter((i) => !i.module.subjectGroup);
	return instances.filter((i) => i.module.subjectGroup?.id === tab);
}

/**
 * The instances of the programmes of one degree; every instance where no degree is chosen.
 *
 * A programme whose degree nobody has recorded matches neither, the same rule the backend's
 * filters follow. The page names those programmes instead of dropping them silently — see
 * `programmesWithoutDegree`.
 *
 * Filtered here and not in the query for the reason the subject group is: the screen needs the
 * whole tab anyway, to say which programmes the filter left out.
 */
export function instancesOfDegree<T extends { programme: { degree?: Degree | null } }>(
	instances: readonly T[],
	degree: Degree | null
): T[] {
	if (degree === null) return [...instances];
	return instances.filter((i) => i.programme.degree === degree);
}

/**
 * The instances listed as a course in English (CiE), where somebody asked for only those.
 *
 * Like the degree, a cut of what the page already loaded: the filter `nur CiE`.
 */
export function instancesListedAsCie<T extends { cie?: boolean }>(
	instances: readonly T[],
	onlyCie: boolean
): T[] {
	if (!onlyCie) return [...instances];
	return instances.filter((i) => i.cie === true);
}

/**
 * The programmes among these instances whose degree nobody has recorded, each once, by code.
 *
 * What a degree filter leaves out. Shown as a sentence rather than hidden, because a cohort that
 * vanished from the screen without a word is a cohort nobody fills.
 */
export function programmesWithoutDegree<
	T extends { programme: { code: string; title?: string; degree?: Degree | null } }
>(instances: readonly T[]): { code: string; title?: string }[] {
	const out = new Map<string, { code: string; title?: string }>();
	for (const i of instances) {
		if (!i.programme.degree && !out.has(i.programme.code)) {
			out.set(i.programme.code, { code: i.programme.code, title: i.programme.title });
		}
	}
	return [...out.values()].sort((a, b) => a.code.localeCompare(b.code, 'de'));
}

/**
 * Whether to offer the "no subject group" tab at all.
 *
 * Only to the two roles that may fill such an instance. A subject group lead may not: her reach
 * is a group, and a module in none is outside every group she leads — offering her a tab whose
 * every row refuses her would teach her to ignore refusals.
 *
 * It is a convenience and not a boundary, like every other role check in this app: the backend
 * decides, and it decides the same way.
 */
export function mayFillUnfiled(roles: readonly string[]): boolean {
	return roles.includes('PROGRAMME_LEAD') || roles.includes('DEANS_OFFICE');
}

/**
 * Whether to offer the "no subject group" tab — to fill it, or to file its modules.
 *
 * A subject group lead may not fill such an instance (see `mayFillUnfiled`), but may take its
 * module into a group they lead (`policy.MayFileModule`), and from then on reads and fills it
 * under that group's tab like any other. Without the tab the lead had no way to learn which
 * instances of the semester were waiting for exactly that — asked for on 2026-11-19. So the lead
 * gets the tab, with the filing action instead of the table (`mayOnlyFileUnfiled`).
 *
 * An unscoped lead gets neither: leading no group, there is nothing to file into.
 */
export function offersUnfiledTab(
	roles: readonly string[],
	led: readonly { id: string }[]
): boolean {
	return mayFillUnfiled(roles) || mayFileModules(roles, led);
}

/**
 * Whether the unfiled tab shows the filing action instead of the assignment table.
 *
 * For whoever may file but not fill: the table would offer a control on every row that the
 * backend refuses, and show no wishes — they are withheld from a subject group lead on a module in
 * no group, and stay so until the module is filed.
 */
export function mayOnlyFileUnfiled(
	roles: readonly string[],
	led: readonly { id: string }[]
): boolean {
	return !mayFillUnfiled(roles) && mayFileModules(roles, led);
}

/** One module on the unfiled tab, with the cohorts of this semester that wait for it. */
export type UnfiledModule = { id: string; name: string; cohorts: string[] };

/**
 * The modules behind the instances of the unfiled tab — the unit that is filed, because the
 * subject group belongs to the module and not to a cohort. Sorted by name; the cohorts of each in
 * label order.
 */
export function unfiledModules(
	instances: readonly Pick<InstanceLike, 'module' | 'programme' | 'programmeSemester' | 'track'>[]
): UnfiledModule[] {
	const byId = new Map<string, UnfiledModule>();
	for (const i of instances) {
		if (i.module.subjectGroup) continue;
		let m = byId.get(i.module.id);
		if (!m) {
			m = { id: i.module.id, name: i.module.name, cohorts: [] };
			byId.set(m.id, m);
		}
		const label = cohortLabel(i);
		if (!m.cohorts.includes(label)) m.cohorts.push(label);
	}
	const out = [...byId.values()];
	for (const m of out) m.cohorts.sort((a, b) => a.localeCompare(b, 'de', { numeric: true }));
	return out.sort((a, b) => a.name.localeCompare(b.name, 'de'));
}

/**
 * The cohorts of this tab that are still entirely open: nobody has registered interest and
 * nobody holds them — the same test as the „ganz offen“ mark in the row (`isWideOpen`).
 *
 * Until 2026-11-24 this was „no interest“ alone, so a cohort the lead had filled without a wish
 * stayed on the list. Read next to „53 von 53 Teilen besetzt“ that looked like a filling that
 * had not been saved. The list is a to-do list, and a filled cohort is not on it.
 *
 * What it is for: a subject group lead asked for it in so many words — she wants to approach
 * part-time lecturers early, and a week either way decides whether one is still available.
 * Reading it off the candidate dropdowns one at a time is the work this replaces.
 *
 * # Why this is not the aggregate the rules forbid
 *
 * "Noch niemand hat sich eingetragen" is on the list of things this interface must never say,
 * and the reason is that it gives away the first-come-first-served information in full without
 * naming anybody. It is sayable here, and only here, because of three things that have to hold
 * together — and the caller is responsible for the first:
 *
 * 1. **Only for a subject group this person leads.** She may already read every entry on its
 *    modules; this is a rearrangement of rows she has, not a new disclosure. `mayShowGaps`
 *    below is that check, and it reads the groups she *leads* — membership grants nothing.
 * 2. **From the wishes the backend sent**, which are filtered by the same rule. For anybody
 *    else that list is their own entries alone, so "nobody registered" would be false as well
 *    as leaky — which is why condition 1 is not a nicety.
 * 3. **No number.** Names of cohorts, nothing counted, nothing coloured, nothing sorted by
 *    interest. A gap is "this one has none", never "that one has three".
 *
 * The same rows are marked in the table as well, under the same three conditions — see
 * `isWideOpen`. Still no tint and no ordering by interest.
 */
export function cohortsStillOpen(
	groups: readonly CohortGroup[],
	wishes: readonly { instance: { id: string } }[]
): InstanceLike[] {
	const wanted = new Set(wishes.map((w) => w.instance.id));
	return groups
		.filter((g) => {
			const own = ownRows(g.rows);
			const held = g.rows.filter((row) => row.assignment !== null);
			// Cohorts wholly taught elsewhere have nothing for us to fill, as in the row.
			return isWideOpen(wanted.has(g.instance.id) ? [g] : [], held, own.length > 0);
		})
		.map((g) => g.instance);
}

/**
 * Whether a cohort is still entirely open: nobody has registered interest and nobody holds it.
 *
 * Asked for on 2026-10-19 — the lead wants to see at a glance, in the row, what still needs a
 * person, rather than reading a separate list and finding the rows again. Both halves matter: a
 * cohort the lead has already filled without a wish (somebody asked in the corridor) is no longer
 * open, and a cohort with a wish but no assignment yet has a name to start from.
 *
 * Under the same conditions as `cohortsStillOpen` — the caller checks `mayShowGaps` first,
 * because for anybody else the wishes are their own alone and "nobody" would be false and leaky.
 */
export function isWideOpen(
	wishesHere: readonly unknown[],
	held: readonly unknown[],
	hasPartsToFill: boolean
): boolean {
	return hasPartsToFill && wishesHere.length === 0 && held.length === 0;
}

/**
 * Whether two or more people have asked for this cohort with „unbedingt“.
 *
 * Asked for so that a lead can settle such a clash early rather than discover it while filling
 * the cohort. Distinct people, by mail: one person's entry is one entry.
 *
 * Under the same conditions as `isWideOpen` — the caller checks `mayShowGaps` first. For anybody
 * else the list holds their own entries only, and the answer would be false as well as a hint
 * about entries they may not read. A yes/no and never a number: „mehrfach“, not „3×“.
 */
export function isContested(
	wishesHere: readonly { priority: string; person: { mail: string } }[]
): boolean {
	const firstChoice = new Set(
		wishesHere.filter((w) => w.priority === 'FIRST_CHOICE').map((w) => w.person.mail)
	);
	return firstChoice.size >= 2;
}

/**
 * Whether every entry on this cohort says „notfalls“ and nobody holds it yet.
 *
 * „notfalls“ usually means overtime, so a cohort that only has such offers is one where the lead
 * may want to approach a part-time lecturer first. Once somebody holds it, the question has been
 * answered and the hint would only be noise.
 *
 * Same conditions as `isContested`: only behind `mayShowGaps`.
 */
export function isOnlyIfNeeded(
	wishesHere: readonly { priority: string }[],
	held: readonly unknown[]
): boolean {
	return (
		wishesHere.length > 0 &&
		held.length === 0 &&
		wishesHere.every((w) => w.priority === 'IF_NEEDED')
	);
}

/** One cohort for the „Zu klären“ box, with what is to be settled there. */
export type CohortToSettle = {
	group: CohortGroup;
	contested: boolean;
	onlyIfNeeded: boolean;
};

/**
 * The cohorts on display that carry either hint, in the order of the table.
 *
 * The twin of `cohortsStillOpen`, and under its three conditions: only behind
 * `mayShowGaps`, only from the wishes the backend sent, and no number — the box names cohorts and
 * what is to be settled, it neither counts entries nor sorts by them.
 */
export function cohortsToSettle(
	groups: readonly CohortGroup[],
	wishes: readonly { priority: string; person: { mail: string }; instance: { id: string } }[]
): CohortToSettle[] {
	const settle: CohortToSettle[] = [];
	for (const group of groups) {
		const wishesHere = wishes.filter((w) => w.instance.id === group.instance.id);
		const held = group.rows.map((row) => row.assignment).filter((a) => a != null);
		const contested = isContested(wishesHere);
		const onlyIfNeeded = isOnlyIfNeeded(wishesHere, held);
		if (contested || onlyIfNeeded) settle.push({ group, contested, onlyIfNeeded });
	}
	return settle;
}

/**
 * Whether the gap list may be shown for the tab somebody is looking at.
 *
 * The chosen tab has to be a subject group **this person leads**. Not one she is a member of —
 * membership grants nothing and the backend does not read it — and not the unfiled tab, whose
 * modules belong to no group and therefore reach no lead at all.
 *
 * The dean's office reads every entry before publication, so it passes too; the check is
 * against what the server would answer, not against a shorter rule that happens to agree today.
 */
export function mayShowGaps(
	tab: string | null,
	roles: readonly string[],
	led: readonly { id: string }[]
): boolean {
	if (tab === null || tab === UNFILED) return false;
	if (roles.includes('DEANS_OFFICE')) return true;
	// Both: the led groups come from `me`, which the role preview does not narrow, while the
	// wish list the gaps are computed from does get narrowed. A lead previewing the lecturer's
	// view would otherwise be shown "nobody wished" for cohorts whose wishes were simply
	// withheld — wrong, and wrong in the direction that gets somebody an unwanted assignment.
	return roles.includes('SUBJECT_GROUP_LEAD') && led.some((g) => g.id === tab);
}

/** How far a selection of cohorts is filled, by parts and by hours. */
export type FillProgress = {
	parts: number;
	filledParts: number;
	hours: number;
	filledHours: number;
};

/**
 * How much of what is shown is filled: the progress line above the assignment table.
 *
 * Counts assignments, which the person filling them sees anyway — nothing about wishes. A part
 * another faculty teaches is nobody's to fill here and is left out of both sides; a part without
 * stated hours counts as a part and as zero hours, the same as everywhere else.
 */
export function fillProgress(groups: readonly CohortGroup[]): FillProgress {
	const progress: FillProgress = { parts: 0, filledParts: 0, hours: 0, filledHours: 0 };
	for (const group of groups) {
		for (const row of group.rows) {
			if (row.part.taughtBy) continue;
			const hours = row.part.teachingHours ?? 0;
			progress.parts++;
			progress.hours += hours;
			if (row.assignment) {
				progress.filledParts++;
				progress.filledHours += hours;
			}
		}
	}
	return progress;
}

/** A study programme as the programme selection offers it. */
export type ProgrammeChoice = { code: string; title: string };

/**
 * The study programmes whose cohorts this person may see gathered in one view across every
 * subject group: all of them for the dean's office, the led ones for a programme lead, none for
 * anybody else.
 *
 * Asked for by a programme lead who otherwise had to click through every subject group to find
 * the gaps in their programme. By the *effective* roles, for the reason `mayShowGaps` gives: the
 * led programmes come from `me`, which the role preview does not narrow, while the rows it would
 * gather do get narrowed — a lead previewing the lecturer's view would otherwise get a view, and a
 * progress line, built from withheld rows.
 */
export function programmeViewChoices(
	roles: readonly string[],
	mine: readonly ProgrammeChoice[],
	all: readonly ProgrammeChoice[]
): ProgrammeChoice[] {
	const chosen = roles.includes('DEANS_OFFICE')
		? all
		: roles.includes('PROGRAMME_LEAD')
			? mine
			: [];
	return [...chosen].sort((a, b) => a.code.localeCompare(b.code, 'de'));
}

/**
 * Whether this programme may be shown as a view of its own. Mirrors the backend's
 * `AssignmentFilter.CoversProgramme`: only where every assignment and every wish of the programme
 * reaches this person anyway, so the view rearranges rows they already have and adds nothing.
 */
export function mayShowProgrammeView(
	code: string,
	roles: readonly string[],
	mine: readonly ProgrammeChoice[],
	all: readonly ProgrammeChoice[]
): boolean {
	return code !== '' && programmeViewChoices(roles, mine, all).some((p) => p.code === code);
}

/** The cohorts of one study programme, across every subject group — and in no group. */
export function instancesOfProgramme<T extends { programme: { code: string } }>(
	instances: readonly T[],
	code: string
): T[] {
	if (code === '') return [];
	return instances.filter((i) => i.programme.code === code);
}

/** What decides whose assignments reach somebody before publication. */
export type AssignmentReach = {
	published: boolean;
	roles: readonly string[];
	/** Subject groups this person leads, by id. */
	ledGroups: readonly string[];
	/** Study programmes this person leads, by code. */
	ledProgrammes: readonly string[];
};

/**
 * Whether every assignment of this cohort reaches this person: the backend's rule in
 * `CanSeeAssignment`, read for a whole cohort. After publication everybody's; before it the dean's
 * office's, and a lead's for the cohorts of their subject group or programme.
 *
 * The progress line counts only such cohorts. A cohort whose assignments the backend withholds
 * looks unfilled, and counting it would say something false — a programme lead on another subject
 * group's tab saw that group's other programmes as empty.
 */
export function reachesAssignmentsOf(
	instance: Pick<InstanceLike, 'programme' | 'module'>,
	reach: AssignmentReach
): boolean {
	if (reach.published) return true;
	if (reach.roles.includes('DEANS_OFFICE')) return true;
	const group = instance.module.subjectGroup?.id;
	if (reach.roles.includes('SUBJECT_GROUP_LEAD') && group && reach.ledGroups.includes(group))
		return true;
	return (
		reach.roles.includes('PROGRAMME_LEAD') && reach.ledProgrammes.includes(instance.programme.code)
	);
}

/**
 * The cohorts the progress line may count, and whether that is all of them — so the page can say
 * that it counted only some.
 */
export function countableGroups(
	groups: readonly CohortGroup[],
	reach: AssignmentReach
): { groups: CohortGroup[]; partial: boolean } {
	const countable = groups.filter((g) => reachesAssignmentsOf(g.instance, reach));
	return { groups: countable, partial: countable.length < groups.length };
}
