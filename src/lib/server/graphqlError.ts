/**
 * What may reach the user from a failed backend call.
 *
 * The backend delivers refusals as GraphQL errors with an `extensions.code` and a German
 * sentence. The **code** is the contract between the two repositories; the sentence is the
 * half somebody rewords after a support question. This file therefore reads the code and only
 * passes the sentence through — it makes no decision based on the text.
 *
 * And it is where the rule from CLAUDE.md hangs: **no raw backend error strings on write
 * paths**. Anything not recognisable as a deliberately worded refusal becomes a generic
 * sentence — a uniqueness violation passed through verbatim would otherwise reveal that
 * somebody has already registered.
 */

/** A refusal, in the shape the page displays it. */
export type BackendRefusal = {
	/** The machine-readable code from `extensions.code`, or `UNKNOWN`. */
	code: string;
	/** The sentence to display. German, from the backend or from here. */
	message: string;
	/**
	 * Whether the sentence is the generic one rather than the backend's own.
	 *
	 * A page that shows the generic sentence should show the code beside it. "Das hat nicht
	 * geklappt" on its own is unanswerable — for the person reading it and for whoever they ask
	 * about it afterwards — while the code is the one thing that identifies what happened.
	 */
	generic: boolean;
};

/**
 * The codes whose text we take from the backend.
 *
 * An allowlist and not a denylist: an error with no known code is by definition one nobody has
 * thought about, and its text is exactly the one that must not reach the page. New codes are
 * added here deliberately — that is the moment somebody reads what the text gives away.
 */
const PASS_THROUGH = new Set([
	'INTERACTIVE_ONLY',
	'FULL_REACH_REQUIRED',
	'TOKEN_DESCRIPTION_REQUIRED',
	'TOKEN_DESCRIPTION_TOO_LONG',
	'TOKEN_LIFETIME_OUT_OF_RANGE',
	'TOKEN_NOT_FOUND',
	'UNAUTHENTICATED',
	// Administration. Unlike the wish write path nothing here gives anything away: whoever
	// gets to see these sentences is looking at a list that shows every person anyway.
	// "This person already exists" is simply the more useful answer there.
	'FORBIDDEN',
	'LAST_ADMIN',
	// An administrator giving themselves a wish-reading role without an expiry: about the
	// caller's own grant, and the sentence says what to do.
	'SELF_GRANT_MUST_EXPIRE',
	'INVALID_MAIL',
	'INVALID_ID',
	'PERSON_EXISTS',
	// The service accounts (2026-12-10). An administrator's screen, like PERSON_EXISTS: the name
	// is the administrator's own, so saying it is taken tells nobody anything.
	'SERVICE_ACCOUNT_EXISTS',
	'SERVICE_ACCOUNT_NAME_REQUIRED',
	'SERVICE_ACCOUNT_NOT_FOUND',
	'PERSON_NOT_FOUND',
	'NAME_TOO_LONG',
	'UNKNOWN_ROLE',
	'GRANT_EXPIRY_OUT_OF_RANGE',
	// The semester workflow. Nothing here is confidential either — which semesters exist and
	// where each one stands is visible to everybody signed in — and the sentences are the useful
	// answer: PHASE_MOVED_ON in particular asks for a reload, which is exactly what the reader
	// has to do.
	'SEMESTER_CODE_INVALID',
	'SEMESTER_EXISTS',
	'SEMESTER_NOT_FOUND',
	'PHASE_NOT_ADJACENT',
	'PHASE_MOVED_ON',
	'PHASE_UNKNOWN',
	// Publishing the wishes while a subject group's round is open. It names the open groups,
	// which every colleague can read in the list of subject groups anyway.
	'WISH_WINDOWS_OPEN',
	// Showing a subject group its wishes while that group's round is open. About the round, which
	// every colleague sees on the wish page, and the sentence says what to do first.
	'WISH_WINDOW_OPEN',
	// The module catalogue. Published by the examination office and not confidential, so the
	// sentences give nothing away — and two of them are the whole point of having distinct
	// codes at all.
	//
	// PROGRAMME_SCOPE_MISSING says "nobody has assigned you a study programme", where the
	// generic refusal would send a study programme lead to ask for a role they already hold.
	// NOT_A_PROGRAMME_LEAD says "grant the role first", which is the administrator's next step.
	'MODULE_NOT_FOUND',
	'NOT_YOUR_PROGRAMME',
	'PROGRAMME_SCOPE_MISSING',
	// The split's own refusal: it has two axes, the home programme and the subject group, and
	// the sentence names both.
	'NOT_YOUR_MODULE',
	'COMPONENTS_INVALID',
	// The faculty's own courses. The name is unique only within one programme and the catalogue
	// lists every name anyway; MODULE_IN_DEMAND names its repair, which is on the demand page.
	'LOCAL_MODULE_INVALID',
	'MODULE_NAME_TAKEN',
	'MODULE_IN_DEMAND',
	'UNKNOWN_PROGRAMME',
	'NOT_A_PROGRAMME_LEAD',
	// The partner faculty: two administration refusals with a repair, and the one a partner meets
	// on every write path. All three are about the caller's own account or the person being edited.
	'NOT_A_PARTNER_READER',
	'ROLE_NOT_PROGRAMME_SCOPED',
	'PARTNER_READS_ONLY',
	// The observer: the refusal on every write path, and the administration's when the grant has
	// no end date. Both about the caller's own account or the person being edited.
	'OBSERVER_READS_ONLY',
	'OBSERVER_GRANT_MUST_EXPIRE',
	// The timetabling office: the refusal on every write path but its own mark. About the caller's
	// own account.
	'TIMETABLER_READS_ONLY',
	// The admission screen. TEACHER_HAS_NO_MAIL is the one refusal there that nobody can act on,
	// and its sentence says why — a generic "that did not work" would send an administrator
	// looking for a mistake they did not make.
	'TEACHER_NOT_FOUND',
	'TEACHER_HAS_NO_MAIL',
	// Teachers entered by hand. TEACHER_MAIL_TAKEN is one sentence for "somebody who teaches has
	// it" and "somebody with an account has it", by the backend's design, and it reaches only the
	// full-reach doors this page is on; its repair is picking that person in the list instead.
	'TEACHER_ENTRY_REFUSED',
	'TEACHER_MAIL_TAKEN',
	'LOCAL_TEACHER_INVALID',
	'SPO_ID_INVALID',
	// The demand. Not confidential either — it is what the wish phase is about — and every
	// sentence here is the useful answer rather than a fact about the database.
	//
	// Two of them are the reason the codes are separate at all. MODULE_NOT_DECOMPOSED names its
	// own repair, which is entering the module's split. INSTANCE_IN_USE deliberately names
	// nothing: "this instance has three wishes" would be the confidential fact with the names
	// taken out, so the backend's sentence says only that something hangs off it — and passing
	// that sentence through is safe precisely because it says no more.
	'DEMAND_PHASE_CLOSED',
	'MODULE_NOT_DECOMPOSED',
	// Independent work — a thesis — is not planned: the sentence says so, which is the whole answer.
	'MODULE_NOT_PLANNED',
	// A course the faculty entered and took out of the lists; the sentence names the repair,
	// taking it back in on its catalogue page.
	'MODULE_INACTIVE',
	'TRACK_TAKEN',
	'TRACK_INVALID',
	'PROGRAMME_SEMESTER_INVALID',
	'INSTANCE_IN_USE',
	'INSTANCE_NOT_FOUND',
	'DELIVERY_INVALID',
	'TOPIC_TOO_LONG',
	'PART_NOT_FOUND',
	'PART_INVALID',
	'TOO_MANY_PARTS',
	'NO_SIBLING_TRACKS',
	'NOT_SHARED_ACROSS_TRACKS',
	'PROGRAMME_NOT_FOUND',
	'SAME_SEMESTER',
	'SEMESTER_OUT_OF_RANGE',
	// The shape of a whole plan. They were missing until somebody met one and got the generic
	// sentence — which for "ein Modul steht zweimal in der Liste" is the least useful answer
	// possible, because the person cannot see the list the software sent.
	'DUPLICATE_ENTRY',
	'TOO_MANY_TRACKS',
	'TOO_MANY_GROUPS',
	// The programme quota. A figure per programme, nothing about anybody; both sentences are the
	// repair — "between 0 and 10000", "that year is too far away".
	'QUOTA_INVALID',
	'STUDY_YEAR_OUT_OF_RANGE',
	// The wish phase — the one write path where this allowlist is doing security work rather
	// than being useful. Every sentence below was read for what it gives away before it was
	// added here.
	//
	// WISH_PHASE_CLOSED and the two validation refusals say nothing about anybody: a phase is
	// public, and a note being too long is a fact about what the caller typed.
	//
	// WISH_NOT_FOUND covers "there is no such wish" *and* "it is not yours", deliberately, and
	// the backend gives both the same sentence. Passing it through is safe precisely because
	// it cannot tell them apart — which of the two it is, is whose the wish is.
	//
	// What is **not** here and must not be: any refusal that would reveal that somebody else
	// has already registered. There is no uniqueness violation on this path at all — setWish is
	// an upsert, so registering twice is a correction rather than a collision — and if that
	// ever changes, the refusal belongs in the generic bucket and not in this list.
	'WISH_PHASE_CLOSED',
	// The subject group's own door, which since 2026-08-28 is what actually ends a wish round.
	// Safe to pass through and worth passing through: the sentence names who can open it again,
	// which is the repair, and a generic message would send somebody to the dean's office about a
	// switch their own subject group lead holds.
	'WISH_WINDOW_CLOSED',
	// The programme has not released its demand for wishes: names the programme lead, who is the
	// repair. About the process, never about anybody's interest.
	'WISHES_NOT_RELEASED',
	'WISH_NOT_FOUND',
	'WISH_NOTE_TOO_LONG',
	// The bound on one's own cohorts: the refusal reads only the caller's own wishes.
	'WISH_TRACK_LIMIT_INVALID',
	'WISH_TRACK_LIMIT_WITHOUT_WISHES',
	'WISH_PRIORITY_INVALID',
	// Advance wishes („Vormerkungen“): only the caller's own rows are ever read on this path. The
	// release and the demand's cohorts are public; "already converted" and "not there or not
	// yours" are about the caller's own entry, the second deliberately the same sentence for both,
	// like WISH_NOT_FOUND.
	'ADVANCE_WISH_RELEASED',
	'ADVANCE_WISH_CONVERTED',
	'ADVANCE_WISH_NOT_FOUND',
	// The desired teaching hours: the range, a finished semester, the freeze. All are about the
	// caller's own figure or about the semester's state, which every colleague reads, so none says
	// anything about a colleague. The correction by the dean's office can answer PERSON_NOT_FOUND,
	// which says only that an id is no account.
	'DESIRED_HOURS_OUT_OF_RANGE',
	'DESIRED_HOURS_RANGE',
	'DESIRED_HOURS_PHASE_CLOSED',
	'DESIRED_HOURS_FROZEN',
	'DESIRED_HOURS_NOT_FROZEN',
	'SEMESTER_REQUIRED',
	// The assignment phase, read the same way and with one entry that needed arguing.
	//
	// ASSIGNMENT_NOT_FOUND covers "there is no such assignment" *and* "not yours to see", and the
	// backend gives both the same sentence — safe for the same reason WISH_NOT_FOUND is.
	//
	// PART_ALREADY_ASSIGNED and PART_ASSIGNED both say that somebody holds a part, which sounds
	// like exactly what this list is supposed to keep out. They are here because of who can reach
	// them: both are produced only for a caller who may write in that subject or programme, and
	// anybody who may write there may read the assignment they collided with. The backend asserts
	// that rather than assuming it — see TestPartAssignedTellsNobodySomethingNew. If the write
	// rule ever widens, these two move to the generic bucket in the same commit.
	//
	// ASSIGNMENT_MOVED_ON says a decision changed under the caller, and that is the point of it:
	// they are about to overwrite something they never saw.
	'ASSIGNMENT_PHASE_CLOSED',
	'ASSIGNMENT_NOT_FOUND',
	'ASSIGNMENT_MOVED_ON',
	'ASSIGNMENT_NOTE_TOO_LONG',
	'NOT_YOUR_SUBJECT',
	'PART_ALREADY_ASSIGNED',
	'PART_ASSIGNED',
	'ASSIGNEE_INVALID',
	'ASSIGNEE_NOT_FOUND',
	// Confirming one's own assignments with nothing to confirm: a fact about the caller's own
	// timetable, which they read anyway.
	'NOTHING_TO_CONFIRM',
	// A part cut in two, or one another faculty teaches. Facts about the demand, which is not
	// confidential; PART_TAUGHT_ELSEWHERE says who holds a part — nobody here — and the instance
	// shows that to everybody anyway. INSTANCE_TAUGHT_ELSEWHERE answers a wish with a statement about
	// the instance and none about anybody's interest in it.
	'PART_TAUGHT_ELSEWHERE',
	'PART_DIVIDED',
	'PART_NOT_DIVIDED',
	'TAUGHT_BY_TOO_LONG',
	'INSTANCE_TAUGHT_ELSEWHERE',
	// English, or CiE, where the module description does not name English. A fact about the
	// catalogue, which everybody reads, and none about anybody's interest.
	'ENGLISH_NOT_OFFERED',
	// German on a cohort listed as a course in English. About the cohort's own listing, which
	// everybody reads.
	'CIE_NEEDS_ENGLISH',
	// The two planning marks. Nothing confidential on this path at all: which programmes have
	// settled their demand and which subjects take entries is public to anybody with an account,
	// and the refusals name which lead to go and see.
	'NOT_YOUR_SUBJECT_GROUP',
	'SUBJECT_GROUP_SCOPE_MISSING',
	'SUBJECT_GROUP_NOT_FOUND',
	// The competence profile. "Würde gern" is confidential like a wish, so the same care applies —
	// and none of these can say anything about somebody else's statement. The backend upserts, so
	// no uniqueness violation exists on this path; COMPETENCE_NOT_FOUND covers "not there", "not
	// yours" and "not a row you may remove" with one sentence. COMPETENCE_TEACHER_HAS_ACCOUNT says
	// that a teacher can sign in, which `teachers { isUser }` tells every signed-in caller anyway.
	'COMPETENCE_NOT_FOUND',
	'COMPETENCE_OUTSIDE_GROUPS',
	'COMPETENCE_FOR_TEACHER_REFUSED',
	'COMPETENCE_TEACHER_HAS_ACCOUNT',
	'COMPETENCE_MODULE_RETIRED',
	'COMPETENCE_LEVEL_INVALID',
	'COMPETENCE_NOTE_TOO_LONG',
	'COMPETENCE_GROUP_REFUSED',
	// Subscriptions and announcements. All about the caller's own subscription or about whether
	// they may write to an audience — none says who would have received anything.
	'SUBSCRIPTION_INVALID',
	'TOO_MANY_SUBSCRIPTIONS',
	'SUBSCRIPTION_NOT_FOUND',
	'ONLOOKER_SUBSCRIBES',
	'AUDIENCE_NOT_ALLOWED',
	'AUDIENCE_EMPTY',
	'ANNOUNCEMENT_INVALID',
	'RATE_LIMITED'
]);

/** What is shown when the error is none of the known ones. */
export const GENERIC_MESSAGE = 'Das hat nicht geklappt. Bitte später erneut versuchen.';

type GraphQLErrorish = {
	message?: unknown;
	extensions?: { code?: unknown } | null;
};

/**
 * Translates an error thrown by `backendRequest` into something displayable.
 *
 * graphql-request throws a `ClientError` carrying `response.errors`; a network failure throws
 * something else entirely. Both end up here, and both have to become a sentence you can show
 * to a colleague.
 */
export function toRefusal(error: unknown): BackendRefusal {
	for (const entry of graphqlErrors(error)) {
		const code = typeof entry.extensions?.code === 'string' ? entry.extensions.code : '';
		const message = typeof entry.message === 'string' ? entry.message.trim() : '';

		if (PASS_THROUGH.has(code) && message) {
			return { code, message, generic: false };
		}
		if (code) {
			// Known code, unknown text (or the other way round): the code helps when searching
			// the log, the text stays generic.
			return { code, message: GENERIC_MESSAGE, generic: true };
		}
	}
	return { code: 'UNKNOWN', message: GENERIC_MESSAGE, generic: true };
}

/**
 * The HTTP status the backend refused under — or `undefined` when it did not answer at all.
 *
 * Needed because the refusals from `internal/auth` all carry the same code `UNAUTHENTICATED`,
 * and the difference between "there is no account for this login" (401) and "I cannot check
 * anybody right now, the database is restarting" (503) sits exactly in the status. Without
 * that distinction a deploy turns into a wave of people who believe their access is gone.
 */
export function httpStatusOf(error: unknown): number | undefined {
	if (!error || typeof error !== 'object') return undefined;
	const status = (error as { response?: { status?: unknown } }).response?.status;
	return typeof status === 'number' ? status : undefined;
}

/** Digs the GraphQL error list out of whatever graphql-request threw. */
function graphqlErrors(error: unknown): GraphQLErrorish[] {
	if (!error || typeof error !== 'object') return [];

	const response = (error as { response?: { errors?: unknown } }).response;
	if (!response || !Array.isArray(response.errors)) return [];

	return response.errors.filter(
		(entry): entry is GraphQLErrorish => !!entry && typeof entry === 'object'
	);
}
