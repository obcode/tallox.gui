/* eslint-disable */
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** Which mount a request came through. */
export type AccessDoor =
  /** A person in a browser, behind the authentication proxy. */
  | 'INTERACTIVE'
  /** A Personal Access Token: a script, a notebook, a cron job. */
  | 'TOKEN';

/**
 * Narrows a page of the log. Everything is optional; omitting all of it means the whole log,
 * newest first.
 */
export type AccessLogFilter = {
  /** One door — the browser or a Personal Access Token. */
  door?: AccessDoor | null | undefined;
  /** Only entries at or after this moment. */
  from?: string | null | undefined;
  /** A substring of the mail address — for the support question that starts with half an address. */
  mail?: string | null | undefined;
  /** Only entries that changed something. */
  onlyMutations?: boolean | null | undefined;
  /** Only entries that did not end in `OK`. */
  onlyRefused?: boolean | null | undefined;
  /** One person, by id. */
  personId?: string | number | null | undefined;
  /** Only entries strictly before this moment. */
  until?: string | null | undefined;
};

/**
 * How a request ended.
 *
 * Three kinds of refusal rather than one, because they are three different events with three
 * different answers. A refused sign-in is somebody who cannot get in at all. A scope refusal is a
 * colleague's script asking for something its token was not minted for, and the fix is a new
 * token. An interactive-only refusal is a script reaching for personnel data, and the fix is not a
 * new token — it is the person, in a browser.
 */
export type AccessOutcome =
  /** The operation ran and failed. */
  | 'ERROR'
  /** The operation ran and returned no error. */
  | 'OK'
  /**
   * The request never reached the schema: an unknown identity, a deactivated person, an expired or
   * revoked token. The only outcome that appears without a person.
   */
  | 'REFUSED_AUTH'
  /** A token reached for a field that is available only in an interactive session. */
  | 'REFUSED_INTERACTIVE'
  /** The token's scopes did not cover what the operation asked for. */
  | 'REFUSED_SCOPE';

/**
 * Where an advance wish stands. Derived when it is read: a cohort declared after the release changes
 * it without anybody touching the advance wish.
 */
export type AdvanceWishStatus =
  /** Has become a wish on each cohort of the module in that programme — change those from now on. */
  | 'CONVERTED'
  /**
   * The study programme released its demand without a cohort of the module: not in the demand, as
   * things stand. Becomes `CONVERTED` should a cohort still be declared. Also what one noted down
   * after the release reads until then — the lead sees who would teach it should the demand grow.
   */
  | 'NOT_OFFERED'
  /**
   * Waiting for the study programme to release its demand with a cohort of the module — or, for one
   * noted down after the release, for the module's wish round to be open when the cohort comes.
   */
  | 'PENDING';

/** An audience, on the way in. */
export type AnnouncementAudienceInput = {
  /** Which kind of audience. */
  kind: AnnouncementAudienceKind;
  /** For `PROGRAMME`: the study programme's code. */
  programme?: string | null | undefined;
  /** For `PROGRAMME`: four digits, a hyphen and SS or WS. */
  semester?: string | null | undefined;
  /** For `SUBJECT_GROUP`. */
  subjectGroupId?: string | number | null | undefined;
};

/** Who an announcement goes to. */
export type AnnouncementAudienceKind =
  /** Every active account, whatever its roles. Sent by an administrator. */
  | 'ALL_ACCOUNTS'
  /** Every colleague with an account in a role that teaches or plans. Sent by the dean's office. */
  | 'COLLEAGUES'
  /**
   * Everybody who leads: subject group leads, study programme leads and the dean's office. Sent by
   * any of them.
   */
  | 'LEADS'
  /**
   * Everybody teaching or wishing to teach in one study programme in one semester: whoever holds a
   * part of one of its instances or has registered interest in one. Sent by its lead and the dean's
   * office, who read both anyway.
   */
  | 'PROGRAMME'
  /** The members of one subject group. Sent by its lead. */
  | 'SUBJECT_GROUP';

/** Where one person's confirmation of their assignments in a semester stands. */
export type AssignmentConfirmationState =
  /** Confirmed, and what they hold is still what they confirmed. */
  | 'CONFIRMED'
  /** Not confirmed in this semester. */
  | 'OPEN'
  /** Confirmed, but their assignments have changed since — they are asked again. */
  | 'STALE';

/** Why a course counts as big. */
export type BigCourseReason =
  /** It reaches the whole cohort and the professor holds the lecture. */
  | 'BY_COHORT'
  /** The professor holds at least 6 hours of it. */
  | 'BY_HOURS';

/** Whether a professor meets the target of the rule. */
export type BigCourseStatus =
  /** At least as many big courses as the target. */
  | 'FULFILLED'
  /** Under 10 hours on average: the rule asks for nothing. */
  | 'NOT_APPLICABLE'
  /** Fewer big courses than the target. */
  | 'NOT_FULFILLED';

/** The two statements a competence can be. */
export type CompetenceLevel =
  /** Kann ich halten, wenn es brennt. Counts towards the minimum, and the assignment reads it first. */
  | 'CAN_TEACH'
  /** Würde ich in Zukunft gern halten. Confidential for the reason a wish is. */
  | 'WOULD_LIKE';

/**
 * How the teaching of a module is broken up, as the catalogue describes it.
 *
 * The template a module's split is proposed from, and nothing more: it does not say how the hours
 * divide and it does not say how many parallel groups there are. The first is stated once per
 * module in `ModuleComponent`; the second is decided per instance.
 */
export type CourseType =
  /** The catalogue declining to say, for a slot whose content varies. Also the value anything unrecognised becomes. */
  | 'DEPENDS_ON_SUBJECT'
  /** An exercise class on its own. */
  | 'EXERCISE'
  /** A laboratory on its own. */
  | 'LAB'
  /** A project. */
  | 'PROJECT'
  /** Independent work — a thesis, a study project. Usually carries no hours per week at all. */
  | 'SELF_STUDY'
  /** A seminar. */
  | 'SEMINAR'
  /** Seminar-style teaching on its own. */
  | 'SU'
  /** Seminar-style teaching with an exercise class. */
  | 'SU_WITH_EXERCISE'
  /** Seminar-style teaching with a laboratory. The largest group in the catalogue. */
  | 'SU_WITH_LAB';

/** A demand about to be declared. */
export type DeclareCourseInstanceInput = {
  /**
   * The module, by id.
   *
   * The instance's parts are made from the module's confirmed split. A module whose split nobody has
   * confirmed answers `MODULE_NOT_DECOMPOSED`; the repair is `setModuleComponents`. Independent
   * work — a thesis — is not planned and answers `MODULE_NOT_PLANNED` (see `Module.independentWork`).
   * A course this faculty entered and took out of the lists (`changeLocalModule` with
   * `active: false`) answers `MODULE_INACTIVE`; the repair is taking it back in.
   */
  moduleId: string | number;
  /** The sentence beside the row. At most 2000 characters; surrounding whitespace is dropped. */
  note?: string | null | undefined;
  /** The study programme whose demand this is, by its short code. */
  programme: string;
  /**
   * The cohort year, or `null` to take what the programme's regulations say — the earliest semester
   * the module may be taken in, across every version of them.
   */
  programmeSemester?: number | null | undefined;
  /** Four digits, a hyphen and SS or WS, for example `2027-SS`. Upper-cased and trimmed for you. */
  semester: string;
  /**
   * The parallel cohort, or empty for a module that runs once. One to three characters, upper-cased
   * and trimmed for you.
   *
   * Leave it empty at first: turning one cohort into two is `duplicateCourseInstance`, which names
   * both letters at once.
   */
  track?: string | null | undefined;
};

/**
 * What a study programme leads to.
 *
 * Two values and no third: a programme whose degree nobody has recorded has a null `degree`
 * rather than an `UNKNOWN` one, so that a filter for one of these never quietly includes it.
 */
export type Degree =
  | 'BACHELOR'
  | 'MASTER';

/** How a cohort's teaching is spread over the semester. */
export type DeliveryFormat =
  /** Concentrated in a block — a week, or a few days. */
  | 'BLOCK'
  /** Across the semester, week by week. The default. */
  | 'WEEKLY';

/** One row of a demand table: this module, in these cohorts. */
export type DemandEntryInput = {
  /**
   * Withdraw this module's cohorts even where colleagues have registered interest in them: their
   * wishes lapse with the cohort. Default `false`, which refuses such a cohort with
   * `INSTANCE_IN_USE` and cause `WISHES`, as it always did.
   *
   * Only wishes lapse. A cohort somebody is assigned to is still refused (cause `ASSIGNMENT`): an
   * assignment is resolved deliberately, in the assignment, never as a side effect of the demand.
   * Cohorts that merge into a sibling hand their wishes over and are not affected. Every wish that
   * lapses is recorded, and its owner can be told by mail (`MODULE_WITHDRAWN` for `MY_WISHES`).
   */
  dropWishes?: boolean | null | undefined;
  /** The module this row is about. */
  moduleId: string | number;
  /**
   * The sentence beside the row, for every cohort of this module. `null` leaves what is stored;
   * the empty string clears it. At most 2000 characters; surrounding whitespace is dropped.
   */
  note?: string | null | undefined;
  /**
   * The cohort year for every cohort of this module, or `null` to leave what is stored — and, for a
   * new instance, to take what the regulations say.
   */
  programmeSemester?: number | null | undefined;
  /**
   * The cohorts to offer. **An empty list is the row whose tick was taken away** and means the
   * module is not offered — its instances are withdrawn.
   *
   * That is the whole difference between "leave it alone" and "withdraw it": a module the call does
   * not mention at all is untouched.
   */
  tracks?: Array<DemandTrackInput>;
};

/** One cohort of a module, on the way in: a letter and a number of parallel groups. */
export type DemandTrackInput = {
  /**
   * How many parallel groups of the practical unit this cohort runs — laboratories, exercises, or
   * the seminar of a module that is nothing else.
   *
   * A module that is nothing but a lecture has no such unit, and there this figure has no effect
   * rather than being an error: a screen that sends the same number for every row must not fail on
   * the one it cannot apply to.
   */
  groups?: number;
  /**
   * The cohort letter — the A in IF3A — or empty for a module that runs once.
   *
   * Upper-cased and trimmed for you. One to three characters.
   */
  track?: string;
};

/**
 * Whether a module is compulsory or elective in a study programme.
 *
 * Three-valued rather than a boolean, because asked about a programme without naming a version of
 * its regulations the honest answer is sometimes neither. Measured over the whole catalogue, four
 * modules are compulsory under one version and elective under another — picking one silently would
 * be wrong for those four and unexplainable to whoever is looking at them.
 */
export type DutyStatus =
  /** Compulsory under every version of the regulations asked about. */
  | 'COMPULSORY'
  /** Elective under every version asked about. */
  | 'ELECTIVE'
  /** Compulsory under some versions and elective under others. */
  | 'MIXED';

/**
 * How often a module is offered.
 *
 * Useful as a filter: a module taught only in the summer is not a candidate for a winter
 * semester's demand, and 89 of them are. Three of the values say nothing about the term and
 * together are more than half the catalogue, so a term filter that hid them would remove most of
 * what somebody is looking for — see the note on `ModuleFilter.frequency`.
 */
export type Frequency =
  /**
   * Takes turns with other subjects of the same subject group. Which term it lands in is a
   * decision inside the group rather than a rule, so it is not a term restriction.
   */
  | 'ALTERNATING_WITHIN_SUBJECT_GROUP'
  /** Offered in both terms. */
  | 'EVERY_SEMESTER'
  /** Offered in summer terms only. */
  | 'EVERY_SUMMER_SEMESTER'
  /** Offered in winter terms only. */
  | 'EVERY_WINTER_SEMESTER'
  /** Offered when it is announced. The largest group in the catalogue. */
  | 'ON_ANNOUNCEMENT'
  /**
   * The catalogue says nothing, or says something this version of the software does not
   * recognise. The two are distinguished on the import page rather than here.
   */
  | 'UNKNOWN';

/**
 * One assignable unit of teaching.
 *
 * The same vocabulary describes a module's canonical split and the parts an actual offering runs,
 * because the second is made from the first. Two lists that had to agree without a compiler saying
 * so would drift.
 */
export type InstancePartKind =
  /** An exercise group. */
  | 'EXERCISE'
  /** A laboratory group. Usually the part that exists several times over. */
  | 'LAB'
  /** A lecture. The part that can be held once for several parallel cohorts. */
  | 'LECTURE'
  /** Anything the five above do not name. */
  | 'OTHER'
  /** A project group. */
  | 'PROJECT'
  /** A seminar group. */
  | 'SEMINAR';

/**
 * What keeps a cohort from being withdrawn, where a refusal can say so.
 *
 * Only ever reported to somebody who may write that programme's demand — who may read its
 * unpublished wishes and its assignments anyway (every mutation here is `@fullReach`). It names the
 * kind of thing, never who or how many.
 */
export type InstanceUse =
  /** Somebody is assigned to one of its parts. Resolve the assignment first. */
  | 'ASSIGNMENT'
  /** Colleagues have registered interest in the cohort. `dropWishes` withdraws it anyway. */
  | 'WISHES';

/** A course the faculty enters itself, on the way in. */
export type LocalModuleInput = {
  /**
   * False takes it out of every list without deleting anything.
   *
   * There is no delete and there will not be one: instances point at a module, and later wishes
   * will point at their parts. This is how a course nobody needs any more is retired — once it is
   * in no running semester's demand any more, see `changeLocalModule`.
   */
  active?: boolean;
  /**
   * The split. Without it no instance can be declared of the module — that is refused with
   * `MODULE_NOT_DECOMPOSED` until `setModuleComponents` states one.
   */
  components?: Array<ModuleComponentInput> | null | undefined;
  /** Contact hours a student attends per week. Not teaching load — see `Module.components`. */
  contactHoursPerWeek?: number | null | undefined;
  /**
   * How the teaching breaks up, in the examination office's own vocabulary.
   *
   * It decides what `proposedComponents` suggests, so it is worth getting right even when a split
   * is stated here as well.
   */
  courseType: CourseType;
  /** ECTS credits, or `null` where nobody has said. */
  credits?: number | null | undefined;
  /** How often it runs. `ON_ANNOUNCEMENT` is the honest answer for most placeholders. */
  frequency?: Frequency;
  /** An ordinary course, or a placeholder for an elective. */
  kind?: ModuleKind;
  /** What it is called. Unique within the programme, case-insensitively — that is its identity. */
  name: string;
  /**
   * The programme it is at home in, by its short code — and therefore who may enter it.
   *
   * Only on the way in. `changeLocalModule` does not accept it: the home programme is what the
   * permission is judged against, so allowing it to move would let somebody push a row out of
   * their own reach in the same request.
   */
  programme: string;
};

/** Somebody who teaches and whom the ZPA does not list yet, on the way in. */
export type LocalTeacherInput = {
  /**
   * False takes the row out of the lists without deleting anything: assignments and competences may
   * point at it. Only `changeLocalTeacher` reads it; a new row is always active.
   */
  active?: boolean;
  /** The given name, or empty. */
  givenName?: string;
  /** Teaches on a contract (Lehrbeauftragte). The usual case for somebody entered by hand. */
  isLecturerOnContract?: boolean;
  /**
   * The address. Required, and the row's identity: it is unique among everybody who teaches and
   * everybody with an account, and it is how the nightly import recognises the person once the ZPA
   * lists them.
   */
  mail: string;
  /** The surname. Required. */
  surname: string;
};

/** One unit of a module's split, on the way in. */
export type ModuleComponentInput = {
  /** What kind of teaching this unit is. */
  kind: InstancePartKind;
  /** Hours per week for one unit of this kind. Greater than zero. */
  teachingHours: number;
};

/**
 * Which modules to list.
 *
 * An input type rather than separate arguments, unlike `people(search:, includeInactive:)`
 * elsewhere in this schema: six filters is past the point where positional arguments read, the set
 * will grow as subject groups and competences arrive, and an interface's form maps onto it field
 * for field.
 */
export type ModuleFilter = {
  /**
   * Keep only the modules relevant for a programme of this degree.
   *
   * The same two halves as `programme`, over every programme of the degree: at home in one, or
   * counting in one of its regulations. A module that counts in a bachelor's and a master's
   * matches both. A programme whose `degree` is null matches neither.
   */
  degree?: Degree | null | undefined;
  /**
   * Compulsory or elective. Requires `programme`, and is ignored without it — the answer is a
   * property of a module *in a programme*, not of a module.
   */
  duty?: DutyStatus | null | undefined;
  /**
   * Keep only modules with one of these frequencies.
   *
   * To find what could run in a winter semester, ask for `EVERY_WINTER_SEMESTER`,
   * `EVERY_SEMESTER`, `ALTERNATING_WITHIN_SUBJECT_GROUP`, `ON_ANNOUNCEMENT` and `UNKNOWN` — the
   * last three say nothing about the term and are together more than half the catalogue, so
   * leaving them out hides far more than it removes.
   */
  frequency?: Array<Frequency> | null | undefined;
  /** Include modules the examination office has retired. About a hundred of them. */
  includeInactive?: boolean | null | undefined;
  /**
   * Relevant for this study programme, by its short code.
   *
   * Two things at once, and the second half is not redundant: the module counts in one of the
   * programme's sets of regulations, **or** the programme is its home. Twenty-six active modules
   * are only reachable through the second half, ten of them in the faculty's largest programme —
   * and the first thing somebody does is look for a module they are responsible for.
   */
  programme?: string | null | undefined;
  /**
   * Keep only the modules marked as practice-accompanying courses (PBLV, `projectBased`) when
   * true, only the unmarked ones when false. Null, the default, keeps both.
   *
   * The mark is set once per module by the faculty, so this is the one place to see which modules
   * carry it.
   */
  projectBased?: boolean | null | undefined;
  /** Only the modules this person is responsible for, by teacher id. */
  responsible?: string | number | null | undefined;
  /**
   * The words of the name, in any order and any inflection, or a substring of the name or of
   * one of the module codes. Case-insensitive.
   *
   * Words are compared by their German stem, so "Digitale Transformation" also finds
   * "Grundlagen der Digitalen Transformation". A word cut short ("Datenb") still matches as a
   * substring of the whole search, but not as one word among several.
   */
  search?: string | null | undefined;
  /**
   * Narrow to one version of the regulations.
   *
   * No default, deliberately. Unfiltered, a programme's list is the union over every version it
   * has: a module dropped from the newest one is still being taught to the students of the older.
   */
  spo?: string | number | null | undefined;
  /** Keep only the modules of one subject group, by id. */
  subjectGroup?: string | number | null | undefined;
  /**
   * Keep only modules whose split nobody has confirmed yet — where `splitIsEstimated` is true.
   *
   * The work list: these modules cannot be planned until somebody confirms their split. A bounded,
   * finishable task rather than an open form.
   */
  withoutComponents?: boolean | null | undefined;
  /**
   * Keep only modules that are in no subject group yet.
   *
   * The other half of the same work list, and the one October starts with: an instance can be
   * declared without a subject group, but nobody can be shown their own subjects on the wish screen
   * until the modules are in one.
   */
  withoutSubjectGroup?: boolean | null | undefined;
};

/** What a catalogue row stands for. */
export type ModuleKind =
  /**
   * A placeholder for an elective nobody has chosen yet: "we need three, ideally something
   * technical".
   *
   * Planned like any other module, so that the demand, the hours and later the wishes work on it
   * unchanged. Colleagues register interest in one of its cohorts with a concrete subject in mind.
   */
  | 'FWP_PLACEHOLDER'
  /** An ordinary module. */
  | 'MODULE';

/** Where a catalogue row comes from. */
export type ModuleSource =
  /**
   * Entered by the faculty: a course that is not in the examination office's catalogue — or not
   * yet — and the FWP placeholders.
   *
   * The import never touches such a row, and it never carries a `zpaId`.
   */
  | 'LOCAL'
  /** Written by the import from the examination office's catalogue. */
  | 'ZPA';

/** When the mails of a subscription go out. */
export type NotificationDelivery =
  /** Once a day, in the morning, as one mail. */
  | 'DAILY'
  /** A few minutes after the event, bundled with whatever else arrived for you at the same time. */
  | 'IMMEDIATE';

/** What a subscription is about: one kind of official event. */
export type NotificationKind =
  /**
   * One of your advance wishes has been resolved by its programme's release: it became a wish, or
   * the module turned out not to be offered there.
   */
  | 'ADVANCE_WISH_RESOLVED'
  /** A semester's assignments have been published. */
  | 'ASSIGNMENTS_PUBLISHED'
  /**
   * The dean's office has set the date by which everybody confirms their assignments, and again
   * three days before it while your own confirmation is still open or out of date.
   */
  | 'CONFIRMATION_DUE'
  /** A study programme has released its demand for a semester (`setDemandComplete`). */
  | 'DEMAND_RELEASED'
  /** The dean's office has frozen the desired teaching hours of a semester. */
  | 'DESIRED_HOURS_FROZEN'
  /** The dean's office has published the desired teaching hours of a semester. */
  | 'DESIRED_HOURS_PUBLISHED'
  /**
   * A module is offered in a semester: an instance of it stands in a study programme's demand and
   * the programme has released that demand. An instance declared after the release counts once it
   * is declared. Withdrawing a release announces nothing — see `MODULE_WITHDRAWN`.
   */
  | 'MODULE_OFFERED'
  /** An instance that was announced as offered has been withdrawn from the demand. */
  | 'MODULE_WITHDRAWN'
  /** A semester has moved to its next phase. */
  | 'PHASE_ADVANCED'
  /** A study programme has announced its review of a semester as done (`setReviewComplete`). */
  | 'REVIEW_COMPLETED'
  /**
   * A course instance marked as transferred to the examination office's system has changed since:
   * which aspects, never who. For the timetabling office and the dean's office only — before the
   * assignments are published that a cohort's teachers changed is the planning's business. Checked
   * again when the mail goes out: a subscription does not outlive the role.
   */
  | 'TIMETABLE_CHANGED'
  /** A semester's wishes have been published. */
  | 'WISHES_PUBLISHED'
  /** A subject group has opened or shut its wish round for a semester (`setWishWindow`). */
  | 'WISH_WINDOW_CHANGED';

/** A new subscription. At most one of `moduleId`, `programme`, `subjectGroupId` and `targetSet`. */
export type NotificationSubscriptionInput = {
  /** When its mails go out. */
  delivery?: NotificationDelivery;
  /** Which events. */
  kind: NotificationKind;
  /** Only events about this module. */
  moduleId?: string | number | null | undefined;
  /** Only events about this study programme, by its code. */
  programme?: string | null | undefined;
  /** Four digits, a hyphen and SS or WS; leave out for every semester. */
  semester?: string | null | undefined;
  /** Only events about this subject group. */
  subjectGroupId?: string | number | null | undefined;
  /** Only events about the rows of this set. */
  targetSet?: NotificationTargetSet | null | undefined;
};

/**
 * A set a subscription follows instead of one module, programme or subject group: worked out each
 * time an event arrives, so something added to it later is covered without subscribing again.
 *
 * Every one of them is about **your own** rows. There is deliberately no set over other people's —
 * "every advance wish in my programme" would mail what the confidentiality rule keeps behind a
 * signed-in session, and before publication it would be a count.
 */
export type NotificationTargetSet =
  /** The modules you have noted an advance wish for, and your advance wishes themselves. */
  | 'MY_ADVANCE_WISHES'
  /** The parts you have been assigned, and your confirmation. */
  | 'MY_ASSIGNMENTS'
  /** The modules in your competence profile. */
  | 'MY_COMPETENCES'
  /** The study programmes you lead (`PROGRAMME_LEAD`). Empty for everybody else. */
  | 'MY_PROGRAMMES'
  /** The subject groups you are a member of. */
  | 'MY_SUBJECT_GROUPS'
  /** The instances you have registered interest in, and their subject groups' wish rounds — and one withdrawn with your wish on it (`MODULE_WITHDRAWN`), which lets the wish lapse. */
  | 'MY_WISHES';

/**
 * Where a semester stands in the planning process.
 *
 * The phase is stored and switched deliberately, never derived from the calendar. Dates slip,
 * and a process that moves on because a Tuesday arrived is one nobody trusts — this way the
 * switch is an act somebody performs, visibly and at a moment everyone can point at.
 *
 * One switch is a consequence rather than a click: the first study programme that releases its
 * demand for wishes (`setDemandComplete`) moves a semester in `DEMAND_PLANNING` on to `WISHES`.
 * That is still an act somebody performs, just not the dean's office. Every other step is
 * `advanceSemesterPhase`.
 *
 * A semester moves **one step at a time**, forwards or backwards. Backwards is the correction:
 * reopening a plan is a normal thing for a faculty to do, and it should happen in the tool rather
 * than around it.
 */
export type Phase =
  /** The subject group leads fill the instances. */
  | 'ASSIGNMENT'
  /** The programme leads declare which instances have to be offered. */
  | 'DEMAND_PLANNING'
  /** The semester is over. Its plan is the record of what was taught, and nothing is written any more. */
  | 'FINAL'
  /**
   * The programme leads go over the whole once more: the cut of the demand, who teaches what, and
   * what it costs against the quota. Everything stays writable, and stays so until the semester is
   * over — a colleague falling ill before the first lecture is handled here.
   */
  | 'REVIEW'
  /**
   * Lecturers register interest. Entries are confidential until they are published — which is a separate decision, see `wishesPublishedAt`.
   *
   * Reached by itself when the first study programme releases its demand for wishes (`setDemandComplete`).
   */
  | 'WISHES';

/** Whether this faculty plans a study programme. */
export type ProgrammeStatus =
  /**
   * This faculty's, and it has run out.
   *
   * Kept apart from `NOT_OURS` although the two do the same thing today: this one has demand on
   * record and students still finishing, and "what did we offer in it" is a question it has to be
   * able to answer.
   */
  | 'DISCONTINUED'
  /** Somebody else's programme. It is in the catalogue because its regulations mention modules. */
  | 'NOT_OURS'
  /** This faculty plans it. The default for a programme the import has just brought in. */
  | 'PLANNED';

/**
 * A role somebody holds. Everybody holds `LECTURER`; the others come on top of it.
 *
 * The values are English. The interface shows the German terms the faculty uses: Dozierende,
 * Fachgruppenleitung, Studiengangsleitung, Dekanat, Partnerfakultät, Einsicht, Stundenplanung.
 */
export type Role =
  /** Administers people, roles and tokens. Not a reader of unpublished wishes. */
  | 'ADMIN'
  /**
   * Reads across programmes and every unpublished wish of the faculty, switches the phases, publishes
   * the wishes and the assignments, and freezes, corrects and publishes the desired teaching hours.
   */
  | 'DEANS_OFFICE'
  /** Teaches, keeps a profile and a competence profile, registers interest in instances. */
  | 'LECTURER'
  /**
   * Follows the whole planning without taking part in it, for a limited time — somebody building a
   * neighbouring system. Held alone it reads what any account reads, all programmes, plus the module
   * import; no other people's wishes, desired or assigned teaching hours, not even published ones;
   * and writes nothing (`OBSERVER_READS_ONLY`). Always granted with an expiry of at most 180 days
   * (`OBSERVER_GRANT_MUST_EXPIRE`). On no exception list of the confidentiality rule.
   */
  | 'OBSERVER'
  /**
   * A partner faculty following the study programmes it shares with this one. Held alone it reads
   * less than an ordinary account — the demand, the controlling and the published assignments of its
   * programmes, and no wishes — and writes nothing.
   */
  | 'PARTNER_READER'
  /** Declares the demand of one study programme: which instances are needed, and the catalogues. */
  | 'PROGRAMME_LEAD'
  /** Assigns the instances of one subject group. */
  | 'SUBJECT_GROUP_LEAD'
  /**
   * The timetabling office: builds the timetable from the planning and enters it, by hand, into the
   * examination office's system. Reads every assignment of every programme — before publication too,
   * with full reach — and the timetable view (`timetable`), and marks which course instances it has
   * transferred (`markTimetableTransferred`, `clearTimetableTransfer`), with a note per instance
   * (`setTimetableNote`), and ticks off the notes on assignments (`setTimetableAssignmentNoteDone`). Held alone it reads no other people's wishes, desired or assigned teaching
   * hours, not even published ones, and writes nothing else (`TIMETABLER_READS_ONLY`); the one
   * subscription it may make is `TIMETABLE_CHANGED`. Faculty-wide and permanent.
   */
  | 'TIMETABLER';

/**
 * The part of the API a scope refers to.
 *
 * Deliberately coarse: these are meant to be ticked in a dialog by somebody whose mind is on the
 * evaluation script they are about to write.
 */
export type ScopeArea =
  /**
   * Running the installation: user and role administration, the subject groups, the module
   * import, and the access log. All of it needs ADMIN (reading the import also the dean's office).
   *
   * Split by the Kind directives. Who has an account, which roles it holds, admitting teachers
   * without one, and the access log are `@interactiveOnly` — granting access and reading the record
   * of what tokens did stay tied to a sign-in. The subject groups and the module import are
   * `@fullReach`: an administrator may run them from a token minted with full reach.
   *
   * The import is here rather than under `PLANNING` because what these fields expose is the
   * operation — did the nightly job run, what did it change, run it now, what did it make of the
   * untidy parts — and not the catalogue it produces. The catalogue itself is planning data and
   * lives under `PLANNING`. An area of its own was considered and rejected when every field it
   * could hold was unreachable through a token; it may be worth having now that the import is
   * reachable with full reach, and would arrive with the scope dialog that needs it.
   *
   * Fields: `people`, `person`, `roleGrants`, `diagnoseAccess`, `teacherAccounts`,
   * `createPerson`, `renamePerson`, `setPersonRoles`, `setPersonActive`, `setPersonProgrammes`,
   * `setTeacherAdmitted`, `zpaSyncRuns`, `zpaSyncRun`, `zpaChanges`, `zpaCatalogueProjections`,
   * `syncZpaNow`, `projectZpaCatalogue`, `accessLog`, `accessSummary`,
   * `createSubjectGroup`, `renameSubjectGroup`, `setSubjectGroupActive`,
   * `setSubjectGroupMembers`, `setSubjectGroupLeads`,
   * `serviceAccounts`, `createServiceAccount`, `setServiceAccountActive`,
   * `createServiceAccountToken`, `revokeServiceAccountToken`.
   */
  | 'ADMIN'
  /**
   * Handing the plan of a semester over to another system: one field that returns the whole
   * semester in a fixed document format.
   *
   * The only area a service account's token reaches (besides `PUBLIC`) — see `ServiceAccount`. An
   * ordinary token reaches it too, unless its scopes leave it out; what the document contains is
   * decided by the same visibility rules as the course instances and assignments of `PLANNING`.
   *
   * Fields: `zpaExport`.
   */
  | 'EXPORT'
  /**
   * The planning process: which semesters exist, where each one stands, the faculty's subject
   * groups, and — as they arrive — the demand, the assignments and the statistics.
   *
   * The first area worth narrowing a token to. `PUBLIC` and `PROFILE` are you describing
   * yourself; `TOKENS` is unreachable through a token at all, and `ADMIN` partly.
   *
   * Every planning move is in this area, and the ones whose refusals answer questions about other
   * people's rows are `@fullReach`: a plain token reads them, a token minted with full reach
   * also makes them.
   *
   * Fields: `semesters`, `semester`, `planningSemester`, `programmes`, `programme`, `modules`,
   * `module`, `teachers`,
   * `courseInstances`, `courseInstance`, `teachingLoad`, `studyYearLoad`, `bigCourseOverview`, `programmeQuotas`, `setProgrammeQuota`,
   * `advanceSemesterPhase`, `setPlanningSemester`,
   * `publishWishes`, `publishAssignments`, `setAssignmentConfirmationDue`,
   * # setAssignment and clearAssignment are here and are @fullReach: their refusals answer
   * # "is this part taken", which through a plain token the read rule would not.
   *
   * `assignments`, `myAssignments`, `myAssignmentConfirmation`, `assignmentConfirmations`,
   * `confirmMyAssignments`, `assignedTeachingHours`, `setAssignment`, `clearAssignment`, `setCourseInstanceFormat`, `setCourseInstanceCiE`,
   * `setModuleComponents`, `applyModuleSplitToInstances`, `setModuleProjectBased`,
   * `setModuleSemesterSpan`, `createLocalModule`, `changeLocalModule`,
   * `createLocalTeacher`, `changeLocalTeacher`,
   * `setProgrammePlanningStatus`, `setProgrammeDegree`, `declareCourseInstance`, `duplicateCourseInstance`,
   * `changeCourseInstance`, `setCourseInstanceTopic`, `withdrawCourseInstance`, `addInstancePart`, `changeInstancePart`,
   * `removeInstancePart`, `shareInstancePartAcrossTracks`, `splitInstancePartAcrossTracks`,
   *
   * # Dividing a part and handing it to another faculty are @fullReach like setAssignment:
   * # both answer PART_ASSIGNED, which says whether somebody holds the part.
   *
   * `divideInstancePart`, `rejoinInstancePart`, `setInstancePartTaughtBy`,
   *
   * # The coverage handshake is here and is @fullReach for the same reason setAssignment is:
   * # agreeing can answer `PART_ASSIGNED`, which says a part of the asking cohort is already filled.
   * # With full reach that reveals nothing to somebody who may already read that programme's
   * # assignments; through a plain token it would.
   *
   * `requestInstanceCoverage`, `acceptInstanceCoverage`, `releaseInstanceCoverage`,
   * `copyDemandFromSemester`, `planDemand`,
   * `demandCompletions`, `wishWindows`, `setDemandComplete`, `setWishWindow`,
   * `publishSubjectGroupWishes`,
   * `reviewCompletions`, `setReviewComplete`,
   * `subjectGroups`, `subjectGroup`, `mySubjectGroups`, `modulesWithoutSubjectGroup`,
   * `subjectGroupsWithoutLead`, `setMySubjectGroups`, `setModulesSubjectGroup`,
   *
   * # The dean's office's three acts on the desired teaching hours, all @fullReach: there is no
   * # unfreezing and no un-publishing, and a correction changes somebody else's statement. The
   * # correction refuses a plain token in the domain rather than by the directive, whose null
   * # would read as "taken back".
   *
   * `freezeDesiredHours`, `publishDesiredHours`, `correctDesiredTeachingHours`,
   *
   * # The timetabling view and its mark, both @fullReach: the view sits beside unpublished
   * # assignments, and the mark's refusals answer which instances a semester holds.
   *
   * `timetable`, `markTimetableTransferred`, `clearTimetableTransfer`, `setTimetableNote`,
   * `setTimetableAssignmentNoteDone`,
   *
   * # Announcements: reading them is open to every door, previewing and sending is
   * # @interactiveOnly — a mail to the faculty in somebody's name belongs to a sign-in.
   *
   * `announcementAudiences`, `announcements`, `previewAnnouncement`, `sendAnnouncement`.
   */
  | 'PLANNING'
  /**
   * Your own identity and session: who you are, which roles you hold, and which of them you are
   * being judged by.
   *
   * Fields: `me`, `session`,
   * `myNotificationSubscriptions`, `myNotificationSettings`, `subscribeNotification`,
   * `subscribeRecommendedNotifications`, `setNotificationDelivery`, `unsubscribeNotification`,
   * `pauseNotifications`.
   */
  | 'PROFILE'
  /**
   * What answers without an identity. Useful for checking that a route and a credential work
   * when everything else is refused: if this answers and nothing else does, the problem is the
   * token and not the connection.
   *
   * **A scope list cannot take this away.** What is behind it answers without any credential, so
   * a token scoped away from it would reach less than an anonymous caller — and would lose the
   * one field that tells a broken credential from a broken route. Listing it is never necessary.
   *
   * Fields: `buildInfo`.
   */
  | 'PUBLIC'
  /**
   * Personal Access Token management. Not reachable through a token at all — those fields are
   * `@interactiveOnly`, so that a leaked token cannot mint its successors.
   *
   * Fields: `myTokens`, `createPersonalAccessToken`, `revokePersonalAccessToken`.
   */
  | 'TOKENS'
  /**
   * Registering interest in instance parts, stating which modules you can teach or would like to,
   * and reading what may be read of other people's.
   *
   * Its own area rather than part of `PLANNING`, because it is the one part of the planning somebody
   * might sensibly want a token narrowed *to*: "this script keeps my wishes in step with my
   * calendar" is a sentence a colleague would say, and it should not carry the demand of the whole
   * faculty with it. The reverse matters more — an evaluation script scoped to `PLANNING` does not
   * thereby reach anybody's wishes.
   *
   * What this area does **not** do is decide what is visible. Through a plain token the wish rule
   * collapses to your own entries whatever the scope says; through one minted with full reach it
   * is what your roles allow in the browser. The area bounds the surface, the policy bounds the
   * rows.
   *
   * Competences are here and not under `PROFILE` because "würde ich gern halten" is a wish without a
   * semester, and confidential for the same reason. The desired teaching hours are here because
   * they are stated on the wish screen, beside the wishes they belong to.
   *
   * Fields: `myWishes`, `wishes`, `setWish`, `withdrawWish`, `setWishTrackLimit`,
   * `myAdvanceWishes`, `advanceWishes`, `setAdvanceWish`, `withdrawAdvanceWish`,
   * `myCompetences`, `myCompetenceStatus`, `myCompetenceTotal`,
   * `competences`, `competenceMemberStatus`, `modulesWithoutCompetence`, `setMyCompetence`,
   * `withdrawMyCompetence`, `setTeacherCompetence`, `withdrawTeacherCompetence`,
   * `myDesiredTeachingHours`, `desiredTeachingHours`, `desiredHoursOverview`,
   * `setDesiredTeachingHours`.
   */
  | 'WISHES';

/** One `area: verb` pair, when creating a token. */
export type ScopeGrantInput = {
  /** Which part of the API. The fields belonging to each area are listed on `ScopeArea`. */
  area: ScopeArea;
  /** `READ` for queries, `WRITE` for mutations — and `WRITE` includes `READ` in the same area. */
  verb: ScopeVerb;
};

/** Whether a scope permits reading or changing. */
export type ScopeVerb =
  /** Queries. */
  | 'READ'
  /** Mutations — and queries in the same area, because a token that may change something and not look at it is not a capability anybody wants. */
  | 'WRITE';

/**
 * The kind of a teacher, folded from `isProfessor`, `isHonoraryProfessor`, `isLecturerOnContract`
 * and `faculty`.
 *
 * An honorary professorship outranks a contract, and both outrank a professorship: somebody the
 * source flags as professor and as lecturer on contract teaches here on the contract. The same
 * reading the big-courses rule takes.
 */
export type TeacherKind =
  /** An honorary professor. */
  | 'HONORARY_PROFESSOR'
  /** A lecturer on contract (Lehrbeauftragte). */
  | 'LECTURER_ON_CONTRACT'
  /** None of the above — staff, or a record without any of the flags. */
  | 'OTHER'
  /** A professor whose record names another faculty. */
  | 'OTHER_FACULTY_PROFESSOR'
  /** A professor whose record names this faculty. */
  | 'OWN_PROFESSOR'
  /**
   * A professor whose record names no faculty — more than half of the records. Not guessed either
   * way: an interface shows it as unknown.
   */
  | 'PROFESSOR_FACULTY_UNKNOWN';

/** A term: the winter or the summer semester, as in a semester code. */
export type Term =
  /** The summer semester, `2027-SS`. */
  | 'SS'
  /** The winter semester, `2026-WS`. */
  | 'WS';

/** One aspect of a course instance that has changed since it was marked as transferred. */
export type TimetableChange =
  /** Who holds a part. */
  | 'ASSIGNEES'
  /** The listing as a course in English (CiE). */
  | 'CIE'
  /** Whether another study programme's event covers the cohort. */
  | 'COVERAGE'
  /** Weekly or block. */
  | 'DELIVERY'
  /** The teaching hours of a part. */
  | 'HOURS'
  /** Whether the cohort is taught in English. */
  | 'LANGUAGE'
  /** A part added, removed, divided, shared with the sibling cohorts, or taught by another faculty. */
  | 'PARTS'
  /** The seminar title of the cohort. */
  | 'TOPIC'
  /** The cohort letter (IF1 became IF1A). */
  | 'TRACK';

/**
 * How much somebody wants an instance.
 *
 * Three fixed levels rather than a rank. A rank is more expressive and costs a reordering dance on
 * every insert in the middle, and a number nobody can read off a list without a legend. Ties are the
 * common case: somebody wants four things equally and would rather say so than invent an order.
 */
export type WishPriority =
  /** Unbedingt — what somebody is actually asking for. */
  | 'FIRST_CHOICE'
  /** Gerne. The default, because it is the honest answer to a form being filled in for the first time. */
  | 'HAPPY_TO'
  /** Notfalls — held to fill a gap, and the level the assignment reads last. */
  | 'IF_NEEDED';

/** What happened to one object in one run. */
export type ZpaChangeType =
  /** Seen for the first time. */
  | 'APPEARED'
  /** Already held, and its content differs. */
  | 'CHANGED'
  /**
   * A successful fetch no longer mentions it.
   *
   * Only ever recorded after a fetch that succeeded and returned something, so that one bad night
   * cannot retire a whole catalogue.
   */
  | 'DISAPPEARED'
  /** It had disappeared and is back. The same record, with the day it was first seen intact. */
  | 'REAPPEARED';

/** What kind of object the examination office's interface published. */
export type ZpaObjectKind =
  /**
   * A catalogue slot inside one version of a programme's examination regulations — compulsory or
   * elective, and possibly belonging to a specialisation.
   */
  | 'BASKET'
  /** A module in the catalogue, with its home programme, course type and credits. */
  | 'MODULE'
  /**
   * The association between a module, a set of examination regulations and a basket. The module
   * code and the earliest programme semester live here rather than on the module, because both
   * differ between the programmes a module appears in.
   */
  | 'MSBA'
  /** One version of one programme's examination regulations. */
  | 'SPO'
  /**
   * Somebody who teaches. The list a module's responsible person is named from — and, alone
   * among the five, an endpoint whose values are actually typed.
   *
   * Importing these grants nobody access: who may use this installation is a separate, curated
   * list.
   */
  | 'TEACHER';

/**
 * One decision the projection made about input the examination office left untidy.
 *
 * Every one of these is a decision with a reason, and none of them is a silent drop: a projection
 * that quietly discarded rows would be indistinguishable from a catalogue that never had them, and
 * the first person to notice would be a programme lead who cannot find a module they are
 * responsible for.
 */
export type ZpaProjectionFinding =
  /**
   * Not projected: the association points at regulations the source no longer publishes.
   *
   * The largest of these by far, and mostly historical. There is no path from such a row to a
   * programme, so it cannot become an entry in a module's list of where it counts.
   */
  | 'ASSOCIATION_WITH_UNKNOWN_REGULATIONS'
  /** The same, for how the teaching is broken up. */
  | 'COURSE_TYPE_UNMAPPED'
  /**
   * The one that is an alarm rather than a note, and it should always be absent.
   *
   * A module's entry per set of regulations is folded from up to four catalogue slots, and that
   * fold is only safe because the slots never disagree about compulsory-or-elective — measured at
   * zero conflicts across the whole catalogue. If this appears, the fold has been picking an
   * answer.
   */
  | 'DUTY_CONFLICT'
  /** Became `UNKNOWN`: a phrase for how often a module runs that this version does not recognise. */
  | 'FREQUENCY_UNMAPPED'
  /** Read as German: a default language of a module that this version does not recognise. */
  | 'LANGUAGE_UNMAPPED'
  /**
   * Merged: somebody entered by hand (`createLocalTeacher`) whom the source now lists under the same
   * address. The row keeps its id, so everything planned with it stays, and takes the source's names
   * and flags. The sample is the source's teacher ids.
   */
  | 'LOCAL_TEACHER_ADOPTED'
  /** Folded with the lower value: the catalogue slots of one set of regulations disagree about the earliest semester. */
  | 'MIN_SEMESTER_CONFLICT'
  /** Kept and flagged: the examination office has retired the module. */
  | 'MODULE_INACTIVE'
  /**
   * Not stored: the source names a responsible person the teacher list does not contain.
   *
   * About one module in thirty. Either a placeholder rather than a person, or the address of
   * somebody who is not in the list. The value stays in the cached payload; carrying it into the
   * catalogue would put a mail address in the tables about modules.
   */
  | 'MODULE_RESPONSIBLE_UNKNOWN'
  /** Skipped: the source names no home programme for the module, and every module has exactly one. */
  | 'MODULE_WITHOUT_HOME_PROGRAMME'
  /**
   * Kept with an empty name: the source's module record carries none, and this module appears in no
   * set of regulations to borrow one from.
   */
  | 'MODULE_WITHOUT_NAME'
  /** Skipped, with its modules: a programme code this system cannot store. */
  | 'PROGRAMME_CODE_MALFORMED'
  /**
   * Kept, and marked inactive: a programme named only by the modules that call it home.
   *
   * Its modules stay planable, which is why it is kept at all rather than treated as an error.
   */
  | 'PROGRAMME_WITHOUT_REGULATIONS'
  /**
   * Kept: somebody who teaches and for whom the source gives no address.
   *
   * The address is the link to somebody who signs in, so such a person can never be connected to
   * one — worth seeing, not worth refusing.
   */
  | 'TEACHER_WITHOUT_MAIL';

/**
 * How a projection of the catalogue ended.
 *
 * Three values rather than the import's four. There is no `PARTIAL`: the whole projection is one
 * transaction, so either the catalogue moved or it did not.
 */
export type ZpaProjectionStatus =
  /** Nothing was written. The catalogue is exactly as it was. */
  | 'FAILED'
  /** Still going, or the process that started it did not finish. */
  | 'RUNNING'
  /** The catalogue was rebuilt. */
  | 'SUCCEEDED';

/** How an import run ended. */
export type ZpaSyncStatus =
  /** Nothing was applied. */
  | 'FAILED'
  /**
   * Some endpoints were applied and others failed.
   *
   * Not a failure: the ones that arrived are correctly up to date, and nothing belonging to an
   * endpoint that failed was retired.
   */
  | 'PARTIAL'
  /** Still going, or the process that started it did not finish. */
  | 'RUNNING'
  /** Every endpoint was fetched and applied. */
  | 'SUCCEEDED';

/** What started an import run. */
export type ZpaSyncTrigger =
  /** Somebody asked for it. */
  | 'MANUAL'
  /** The nightly job. */
  | 'SCHEDULE';

export type BuildInfoQueryVariables = Exact<{ [key: string]: never; }>;


export type BuildInfoQuery = { buildInfo: { version: string, commit: string, builtAt: string } };

export type PlanningSemesterPhaseQueryVariables = Exact<{ [key: string]: never; }>;


export type PlanningSemesterPhaseQuery = { planningSemester: { code: string, phase: Phase, demandRelease: { released: number, planned: number }, wishRounds: { closed: number, groups: number } } | null };

export type SessionQueryVariables = Exact<{ [key: string]: never; }>;


export type SessionQuery = { session: { narrowed: boolean, interactive: boolean, effectiveRoles: Array<Role>, grantedRoles: Array<Role>, person: { id: string, mail: string, name: string } | null } };

export type ApplyModuleSplitToInstancesMutationVariables = Exact<{
  moduleId: string | number;
  dryRun: boolean;
}>;


export type ApplyModuleSplitToInstancesMutation = { applyModuleSplitToInstances: { dryRun: boolean, unchanged: number, changed: Array<{ teachingHoursBefore: number, teachingHoursAfter: number, instance: { id: string, semester: string, track: string, programmeSemester: number | null, programme: { code: string } } }>, refused: Array<{ kind: InstancePartKind, code: string, message: string, instance: { id: string, semester: string, track: string, programmeSemester: number | null, programme: { code: string } } }> } };

export type StartOverviewQueryVariables = Exact<{ [key: string]: never; }>;


export type StartOverviewQuery = { programmes: Array<{ code: string, title: string, leads: Array<{ id: string, name: string, mail: string }> }>, subjectGroups: Array<{ id: string, code: string, name: string, moduleCount: number, leads: Array<{ id: string, name: string, mail: string }>, modules: Array<{ id: string, name: string, homeProgrammeCode: string }> }> };

export type OwnSetupQueryVariables = Exact<{ [key: string]: never; }>;


export type OwnSetupQuery = { planningSemester: { code: string, phase: Phase, desiredHoursFrozenAt: string | null, assignmentConfirmationDue: string | null } | null, mySubjectGroups: Array<{ id: string, name: string }>, myCompetenceTotal: { canTeachCompulsory: number, minimum: number }, myDesiredTeachingHours: Array<{ semester: string }> };

export type OwnConfirmationStatusQueryVariables = Exact<{
  semester: string;
}>;


export type OwnConfirmationStatusQuery = { myAssignmentConfirmation: { state: AssignmentConfirmationState }, myAssignments: Array<{ id: string, instance: { id: string, semester: string } }> };

export type OwnAdvanceWishStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type OwnAdvanceWishStatusQuery = { myAdvanceWishes: Array<{ id: string, semester: string, status: AdvanceWishStatus, programme: { code: string }, module: { id: string, name: string } }> };

export type DemandTableQueryVariables = Exact<{
  semester: string;
  programme: string;
  programmeFilter?: string | null | undefined;
  previous: string;
  filter?: ModuleFilter | null | undefined;
  foreignSearch?: string | null | undefined;
  withForeign: boolean;
  withTable: boolean;
  withOverview: boolean;
  withPrevious: boolean;
}>;


export type DemandTableQuery = { semesters: Array<{ code: string, phase: Phase, isPlanningSemester: boolean }>, planningSemester: { code: string } | null, me: { roles: Array<Role>, programmes: Array<{ code: string, title: string }>, subjectGroupsLed: Array<{ id: string, code: string, name: string }> } | null, subjectGroups: Array<{ id: string, code: string, name: string, active: boolean }>, programmes: Array<{ code: string, title: string, active: boolean }>, semester?: { code: string, phase: Phase, wishesPublishedAt: string | null }, demandCompletions?: Array<{ completedAt: string, programme: { code: string } }>, reviewCompletions?: Array<{ completedAt: string, programme: { code: string } }>, modules?: Array<{ id: string, name: string, zpaId: string | null, source: ModuleSource, kind: ModuleKind, active: boolean, contactHoursPerWeek: number | null, splitIsEstimated: boolean, plannable: boolean, independentWork: boolean, practicalKind: InstancePartKind | null, dutyStatus: DutyStatus | null, baskets: Array<string>, projectBased: boolean, englishPossible: boolean, programmeSemester: number | null, components: Array<{ kind: InstancePartKind, teachingHours: number }>, proposedComponents: Array<{ kind: InstancePartKind, teachingHours: number }>, homeProgramme: { code: string }, subjectGroup: { id: string } | null }>, courseInstances?: Array<{ id: string, track: string, programmeSemester: number | null, note: string, teachingHours: number, delivery: DeliveryFormat, taughtInEnglish: boolean, taughtInEnglishOverridden: boolean, cie: boolean, topic: string | null, programme: { code: string, title: string }, module: { id: string, name: string, zpaId: string | null, source: ModuleSource, kind: ModuleKind, splitIsEstimated: boolean, plannable: boolean, independentWork: boolean, practicalKind: InstancePartKind | null, dutyStatus: DutyStatus | null, baskets: Array<string>, projectBased: boolean, englishPossible: boolean, programmeSemester: number | null, components: Array<{ kind: InstancePartKind, teachingHours: number }>, proposedComponents: Array<{ kind: InstancePartKind, teachingHours: number }> }, parts: Array<{ id: string, kind: InstancePartKind, teachingHours: number | null, sharedAcrossTracks: boolean, dividedFrom: string | null, taughtBy: string | null }>, borrowedParts: Array<{ fromTrack: string, fromProgramme: { code: string } | null, part: { id: string, kind: InstancePartKind, teachingHours: number | null } }>, coveredBy: { acceptedAt: string | null, allTracks: boolean, tracks: Array<string>, instance: { id: string, track: string, programmeSemester: number | null, programme: { code: string } } } | null, covers: Array<{ acceptedAt: string | null, allTracks: boolean, tracks: Array<string>, instance: { id: string, track: string, programmeSemester: number | null, programme: { code: string } } }>, alsoPlannedSeparately: Array<{ id: string, track: string, programmeSemester: number | null, programme: { code: string } }> }>, foreign?: Array<{ id: string, name: string, zpaId: string | null, source: ModuleSource, kind: ModuleKind, plannable: boolean, independentWork: boolean, splitIsEstimated: boolean, homeProgramme: { code: string, title: string } }>, previous?: Array<{ id: string, track: string, programmeSemester: number | null, note: string, teachingHours: number, module: { id: string }, parts: Array<{ id: string, kind: InstancePartKind, teachingHours: number | null, sharedAcrossTracks: boolean, dividedFrom: string | null, taughtBy: string | null }>, borrowedParts: Array<{ fromTrack: string, fromProgramme: { code: string } | null, part: { id: string, kind: InstancePartKind, teachingHours: number | null } }>, coveredBy: { acceptedAt: string | null, allTracks: boolean, tracks: Array<string>, instance: { id: string, track: string, programmeSemester: number | null, programme: { code: string } } } | null, covers: Array<{ acceptedAt: string | null, allTracks: boolean, tracks: Array<string>, instance: { id: string, track: string, programmeSemester: number | null, programme: { code: string } } }>, alsoPlannedSeparately: Array<{ id: string, track: string, programmeSemester: number | null, programme: { code: string } }> }> };

export type SetCohortFormatFromDemandMutationVariables = Exact<{
  id: string | number;
  delivery: DeliveryFormat;
  english?: boolean | null | undefined;
}>;


export type SetCohortFormatFromDemandMutation = { setCourseInstanceFormat: { id: string } };

export type SetCohortCieFromDemandMutationVariables = Exact<{
  id: string | number;
  cie: boolean;
}>;


export type SetCohortCieFromDemandMutation = { setCourseInstanceCiE: { id: string } };

export type SetCohortTopicFromDemandMutationVariables = Exact<{
  id: string | number;
  topic: string;
}>;


export type SetCohortTopicFromDemandMutation = { setCourseInstanceTopic: { id: string } };

export type PlanDemandMutationVariables = Exact<{
  semester: string;
  programme: string;
  entries: Array<DemandEntryInput> | DemandEntryInput;
  dryRun: boolean;
}>;


export type PlanDemandMutation = { planDemand: { dryRun: boolean, teachingHours: number, created: Array<{ moduleName: string, track: string }>, withdrawn: Array<{ moduleName: string, track: string }>, coupled: Array<{ moduleName: string, track: string }>, promoted: Array<{ moduleName: string, track: string, programme: { code: string } | null }>, changed: Array<{ moduleName: string, track: string, trackBefore: string | null, groupsBefore: number | null, groupsAfter: number | null }>, refused: Array<{ moduleId: string, moduleName: string, track: string, code: string, message: string, cause: InstanceUse | null }> } };

export type SetDemandCompleteMutationVariables = Exact<{
  semester: string;
  programme: string;
  complete: boolean;
}>;


export type SetDemandCompleteMutation = { setDemandComplete: { completedAt: string } | null };

export type SetReviewCompleteMutationVariables = Exact<{
  semester: string;
  programme: string;
  complete: boolean;
}>;


export type SetReviewCompleteMutation = { setReviewComplete: { completedAt: string } | null };

export type TrackToWithdrawQueryVariables = Exact<{
  id: string | number;
}>;


export type TrackToWithdrawQuery = { courseInstance: { id: string, track: string, programmeSemester: number | null, programme: { code: string }, module: { name: string } } | null };

export type WithdrawTrackFromTableMutationVariables = Exact<{
  id: string | number;
}>;


export type WithdrawTrackFromTableMutation = { withdrawCourseInstance: string };

export type SharePartFromTableMutationVariables = Exact<{
  id: string | number;
}>;


export type SharePartFromTableMutation = { shareInstancePartAcrossTracks: { id: string } };

export type RequestCoverageFromTableMutationVariables = Exact<{
  id: string | number;
  coveredBy: string | number;
  allTracks: boolean;
}>;


export type RequestCoverageFromTableMutation = { requestInstanceCoverage: { id: string } };

export type AcceptCoverageFromTableMutationVariables = Exact<{
  id: string | number;
}>;


export type AcceptCoverageFromTableMutation = { acceptInstanceCoverage: { id: string } };

export type ReleaseCoverageFromTableMutationVariables = Exact<{
  id: string | number;
}>;


export type ReleaseCoverageFromTableMutation = { releaseInstanceCoverage: { id: string } };

export type CoverageCandidatesQueryVariables = Exact<{
  semester: string;
  module: string | number;
}>;


export type CoverageCandidatesQuery = { courseInstances: Array<{ id: string, track: string, programmeSemester: number | null, teachingHours: number, programme: { code: string, title: string }, coveredBy: { acceptedAt: string | null } | null, covers: Array<{ acceptedAt: string | null }> }> };

export type SplitPartFromTableMutationVariables = Exact<{
  id: string | number;
}>;


export type SplitPartFromTableMutation = { splitInstancePartAcrossTracks: { id: string } };

export type CreateLocalCourseMutationVariables = Exact<{
  in: LocalModuleInput;
  subjectGroup?: string | number | null | undefined;
}>;


export type CreateLocalCourseMutation = { createLocalModule: { id: string, name: string, kind: ModuleKind } };

export type DeclareFromSearchMutationVariables = Exact<{
  in: DeclareCourseInstanceInput;
}>;


export type DeclareFromSearchMutation = { declareCourseInstance: { id: string, module: { name: string } } };

export type ConfirmSplitMutationVariables = Exact<{
  moduleId: string | number;
  components: Array<ModuleComponentInput> | ModuleComponentInput;
}>;


export type ConfirmSplitMutation = { setModuleComponents: { id: string, splitIsEstimated: boolean } };

export type ExportSemesterQueryVariables = Exact<{
  semester: string;
}>;


export type ExportSemesterQuery = { semester: { code: string, assignmentsPublishedAt: string | null }, courseInstances: Array<{ id: string, track: string, programmeSemester: number | null, note: string, delivery: DeliveryFormat, taughtInEnglish: boolean, cie: boolean, topic: string | null, programme: { code: string }, module: { name: string, zpaId: string | null, subjectGroup: { name: string } | null }, parts: Array<{ id: string, kind: InstancePartKind, position: number, teachingHours: number | null, sharedAcrossTracks: boolean, dividedFrom: string | null, taughtBy: string | null }>, coveredBy: { acceptedAt: string | null, allTracks: boolean, tracks: Array<string>, instance: { id: string, track: string, programmeSemester: number | null, programme: { code: string } } } | null, covers: Array<{ acceptedAt: string | null, allTracks: boolean, tracks: Array<string>, instance: { id: string, track: string, programmeSemester: number | null, programme: { code: string } } }> }>, assignments: Array<{ note: string, assignee: { name: string, personId: string | null }, part: { id: string } }>, assignmentConfirmations: Array<{ personId: string, state: AssignmentConfirmationState }>, teachingLoad: Array<{ teachingHours: number, ownHours: number, instanceCount: number, fwpInstanceCount: number, fwpHours: number, partsWithoutHours: number, externalHours: number, yearlyQuota: number | null, semesterQuota: number | null, balance: number | null, programme: { code: string, title: string, planningStatus: ProgrammeStatus }, shares: Array<{ teachingHours: number, instanceCount: number, homeProgramme: { code: string, title: string } }> }> };

export type MyNotificationsQueryVariables = Exact<{ [key: string]: never; }>;


export type MyNotificationsQuery = { me: { mail: string } | null, myNotificationSubscriptions: Array<{ id: string, kind: NotificationKind, semester: string | null, targetSet: NotificationTargetSet | null, delivery: NotificationDelivery, createdAt: string, module: { id: string, name: string, homeProgrammeCode: string } | null, programme: { code: string, title: string } | null, subjectGroup: { id: string, name: string } | null }>, myNotificationSettings: { pausedUntil: string | null }, programmes: Array<{ code: string, title: string }>, subjectGroups: Array<{ id: string, name: string }>, semesters: Array<{ code: string }>, planningSemester: { code: string } | null };

export type SubscribeNotificationMutationVariables = Exact<{
  input: NotificationSubscriptionInput;
}>;


export type SubscribeNotificationMutation = { subscribeNotification: { id: string } };

export type SubscribeRecommendedNotificationsMutationVariables = Exact<{ [key: string]: never; }>;


export type SubscribeRecommendedNotificationsMutation = { subscribeRecommendedNotifications: Array<{ id: string }> };

export type SetNotificationDeliveryMutationVariables = Exact<{
  id: string | number;
  delivery: NotificationDelivery;
}>;


export type SetNotificationDeliveryMutation = { setNotificationDelivery: { id: string, delivery: NotificationDelivery } };

export type UnsubscribeNotificationMutationVariables = Exact<{
  id: string | number;
}>;


export type UnsubscribeNotificationMutation = { unsubscribeNotification: boolean };

export type PauseNotificationsMutationVariables = Exact<{
  until?: string | null | undefined;
}>;


export type PauseNotificationsMutation = { pauseNotifications: { pausedUntil: string | null } };

export type OwnSubjectGroupsQueryVariables = Exact<{ [key: string]: never; }>;


export type OwnSubjectGroupsQuery = { subjectGroups: Array<{ id: string, code: string, name: string, moduleCount: number, leads: Array<{ id: string, name: string, sortName: string | null }>, modules: Array<{ id: string, name: string, homeProgrammeCode: string }> }>, mySubjectGroups: Array<{ id: string, code: string }> };

export type SetMySubjectGroupsMutationVariables = Exact<{
  subjectGroupIds: Array<string | number> | string | number;
}>;


export type SetMySubjectGroupsMutation = { setMySubjectGroups: Array<{ id: string, code: string }> };

export type OwnCompetencesQueryVariables = Exact<{ [key: string]: never; }>;


export type OwnCompetencesQuery = { mySubjectGroups: Array<{ id: string, code: string, name: string, modules: Array<{ id: string, name: string, homeProgrammeCode: string, compulsory: boolean, independentWork: boolean }> }>, myCompetences: Array<{ id: string, level: CompetenceLevel, note: string, outsideSubjectGroups: boolean, module: { id: string, name: string, compulsory: boolean, subjectGroup: { code: string } | null } }>, myCompetenceStatus: Array<{ canTeachCompulsory: number, subjectGroup: { id: string } }>, myCompetenceTotal: { canTeachCompulsory: number, minimum: number } };

export type MyCompetencesForSavingQueryVariables = Exact<{ [key: string]: never; }>;


export type MyCompetencesForSavingQuery = { myCompetences: Array<{ id: string, level: CompetenceLevel, note: string, module: { id: string } }> };

export type SetMyCompetenceMutationVariables = Exact<{
  module: string | number;
  level: CompetenceLevel;
  note?: string | null | undefined;
}>;


export type SetMyCompetenceMutation = { setMyCompetence: { id: string } };

export type WithdrawMyCompetenceMutationVariables = Exact<{
  id: string | number;
}>;


export type WithdrawMyCompetenceMutation = { withdrawMyCompetence: string };

export type MyRolesQueryVariables = Exact<{ [key: string]: never; }>;


export type MyRolesQuery = { me: { id: string, mail: string, name: string, roles: Array<Role>, programmes: Array<{ code: string, title: string }>, subjectGroupsLed: Array<{ id: string, code: string, name: string, active: boolean }> } | null, mySubjectGroups: Array<{ id: string, code: string, name: string }> };

export type MyTokensQueryVariables = Exact<{ [key: string]: never; }>;


export type MyTokensQuery = { myTokens: Array<{ id: string, description: string, createdAt: string, expiresAt: string, lastUsedAt: string | null, revokedAt: string | null, scopes: Array<string>, fullReach: boolean }> | null };

export type CreatePersonalAccessTokenMutationVariables = Exact<{
  description: string;
  expiresInDays?: number | null | undefined;
  scopes?: Array<ScopeGrantInput> | ScopeGrantInput | null | undefined;
  fullReach: boolean;
}>;


export type CreatePersonalAccessTokenMutation = { createPersonalAccessToken: { secret: string, token: { id: string, description: string, createdAt: string, expiresAt: string, lastUsedAt: string | null, revokedAt: string | null, scopes: Array<string>, fullReach: boolean } } };

export type RevokePersonalAccessTokenMutationVariables = Exact<{
  id: string | number;
}>;


export type RevokePersonalAccessTokenMutation = { revokePersonalAccessToken: { id: string } };

export type MyAssignmentsQueryVariables = Exact<{ [key: string]: never; }>;


export type MyAssignmentsQuery = { myAssignments: Array<{ id: string, note: string, part: { id: string, kind: InstancePartKind, teachingHours: number | null }, instance: { id: string, semester: string, track: string, topic: string | null, programmeSemester: number | null, delivery: DeliveryFormat, taughtInEnglish: boolean, cie: boolean, programme: { code: string }, module: { id: string, name: string, englishPossible: boolean } } }>, semesters: Array<{ code: string, phase: Phase, assignmentsPublishedAt: string | null, assignmentConfirmationDue: string | null }> };

export type MyCieOffersQueryVariables = Exact<{ [key: string]: never; }>;


export type MyCieOffersQuery = { myWishes: Array<{ cie: boolean, instance: { id: string } }> };

export type MyAssignmentConfirmationQueryVariables = Exact<{
  semester: string;
}>;


export type MyAssignmentConfirmationQuery = { myAssignmentConfirmation: { semester: string, state: AssignmentConfirmationState, confirmedAt: string | null } };

export type ConfirmMyAssignmentsMutationVariables = Exact<{
  semester: string;
}>;


export type ConfirmMyAssignmentsMutation = { confirmMyAssignments: { semester: string, state: AssignmentConfirmationState, confirmedAt: string | null } };

export type SetMyCohortCiEMutationVariables = Exact<{
  id: string | number;
  cie: boolean;
}>;


export type SetMyCohortCiEMutation = { setCourseInstanceCiE: { id: string, cie: boolean } };

export type AnnouncementsQueryVariables = Exact<{ [key: string]: never; }>;


export type AnnouncementsQuery = { announcements: Array<{ id: string, subject: string, body: string, bodyHtml: string, sentAt: string, recipientCount: number | null, sender: { id: string, name: string, mail: string }, audience: { kind: AnnouncementAudienceKind, semester: string | null, subjectGroup: { id: string, name: string } | null, programme: { code: string, title: string } | null } }>, announcementAudiences: Array<{ kind: AnnouncementAudienceKind, semester: string | null, subjectGroup: { id: string, name: string } | null, programme: { code: string, title: string } | null }>, me: { id: string } | null };

export type PreviewAnnouncementQueryVariables = Exact<{
  audience: AnnouncementAudienceInput;
  subject: string;
  body: string;
}>;


export type PreviewAnnouncementQuery = { previewAnnouncement: { subject: string, html: string, recipientCount: number } };

export type SendAnnouncementMutationVariables = Exact<{
  audience: AnnouncementAudienceInput;
  subject: string;
  body: string;
}>;


export type SendAnnouncementMutation = { sendAnnouncement: { id: string, recipientCount: number | null } };

export type CatalogueQueryVariables = Exact<{
  filter?: ModuleFilter | null | undefined;
  programme: string;
}>;


export type CatalogueQuery = { modulesWithoutSubjectGroup: number, programmes: Array<{ code: string, title: string, active: boolean, planningStatus: ProgrammeStatus, degree: Degree | null, spos: Array<{ id: string, version: number, primussId: string | null }> }>, modules: Array<{ id: string, name: string, zpaId: string | null, source: ModuleSource, handbookUrl: string | null, active: boolean, courseType: CourseType, frequency: Frequency, contactHoursPerWeek: number | null, semesterSpan: number, credits: number | null, componentHours: number | null, dutyStatus: DutyStatus | null, projectBased: boolean, baskets: Array<string>, inCatalogue: boolean, homeProgramme: { code: string }, subjectGroup: { id: string, code: string, name: string, active: boolean } | null, responsible: { id: string, sortName: string } | null, components: Array<{ id: string, kind: InstancePartKind, teachingHours: number }> }>, subjectGroups: Array<{ id: string, code: string, name: string, active: boolean }>, me: { subjectGroupsLed: Array<{ id: string }>, programmes: Array<{ code: string }> } | null };

export type SetModulesSubjectGroupMutationVariables = Exact<{
  moduleIds: Array<string | number> | string | number;
  subjectGroup?: string | number | null | undefined;
}>;


export type SetModulesSubjectGroupMutation = { setModulesSubjectGroup: { modulesAssigned: number, modulesWithoutSubjectGroup: number, subjectGroup: { name: string } | null } };

export type ModuleQueryVariables = Exact<{
  id: string | number;
}>;


export type ModuleQuery = { myNotificationSubscriptions: Array<{ id: string, kind: NotificationKind, semester: string | null, targetSet: NotificationTargetSet | null, module: { id: string, name: string, homeProgrammeCode: string } | null, programme: { code: string } | null, subjectGroup: { id: string, name: string } | null }>, me: { roles: Array<Role>, programmes: Array<{ code: string }>, subjectGroupsLed: Array<{ id: string }> } | null, subjectGroups: Array<{ id: string, code: string, name: string, active: boolean }>, module: { id: string, name: string, source: ModuleSource, kind: ModuleKind, projectBased: boolean, zpaId: string | null, handbookUrl: string | null, active: boolean, official: boolean, retiredAt: string | null, courseType: CourseType, frequency: Frequency, contactHoursPerWeek: number | null, semesterSpan: number, contactHoursPerSemester: number | null, credits: number | null, componentHours: number | null, splitIsEstimated: boolean, homeProgramme: { code: string, title: string }, subjectGroup: { id: string, code: string, name: string, active: boolean } | null, responsible: { id: string, name: string, sortName: string, mail: string | null, isProfessor: boolean, isLecturerOnContract: boolean, isHonoraryProfessor: boolean, isStaff: boolean, active: boolean, faculty: string | null, lastSemester: string | null, isUser: boolean } | null, components: Array<{ id: string, kind: InstancePartKind, teachingHours: number, position: number }>, proposedComponents: Array<{ kind: InstancePartKind, teachingHours: number }>, offerings: Array<{ isDuty: boolean, moduleCodes: Array<string>, focuses: Array<string>, minProgrammeSemester: number | null, spo: { id: string, version: number, validFrom: string | null, primussId: string | null, programme: { code: string } } }> } | null };

export type SetModuleSubjectGroupMutationVariables = Exact<{
  moduleIds: Array<string | number> | string | number;
  subjectGroup?: string | number | null | undefined;
}>;


export type SetModuleSubjectGroupMutation = { setModulesSubjectGroup: { modulesAssigned: number, modulesWithoutSubjectGroup: number, subjectGroup: { code: string, name: string } | null } };

export type SetModuleProjectBasedMutationVariables = Exact<{
  moduleId: string | number;
  projectBased: boolean;
}>;


export type SetModuleProjectBasedMutation = { setModuleProjectBased: { id: string, projectBased: boolean } };

export type SetModuleSemesterSpanMutationVariables = Exact<{
  moduleId: string | number;
  semesters: number;
}>;


export type SetModuleSemesterSpanMutation = { setModuleSemesterSpan: { id: string, semesterSpan: number } };

export type SetModuleComponentsMutationVariables = Exact<{
  moduleId: string | number;
  components: Array<ModuleComponentInput> | ModuleComponentInput;
}>;


export type SetModuleComponentsMutation = { setModuleComponents: { id: string, componentHours: number | null, components: Array<{ id: string, kind: InstancePartKind, teachingHours: number }> } };

export type StoredLocalModuleQueryVariables = Exact<{
  id: string | number;
}>;


export type StoredLocalModuleQuery = { module: { id: string, source: ModuleSource, name: string, kind: ModuleKind, courseType: CourseType, frequency: Frequency, contactHoursPerWeek: number | null, credits: number | null, active: boolean, homeProgramme: { code: string }, components: Array<{ kind: InstancePartKind, teachingHours: number }> } | null };

export type ChangeLocalModuleMutationVariables = Exact<{
  id: string | number;
  input: LocalModuleInput;
}>;


export type ChangeLocalModuleMutation = { changeLocalModule: { id: string, name: string, active: boolean } };

export type ModuleBellOnMutationVariables = Exact<{
  input: NotificationSubscriptionInput;
}>;


export type ModuleBellOnMutation = { subscribeNotification: { id: string } };

export type ModuleBellOffMutationVariables = Exact<{
  id: string | number;
}>;


export type ModuleBellOffMutation = { unsubscribeNotification: boolean };

export type SemestersQueryVariables = Exact<{ [key: string]: never; }>;


export type SemestersQuery = { semesters: Array<{ code: string, phase: Phase, isPlanningSemester: boolean, reachablePhases: Array<Phase>, wishesPublishedAt: string | null, desiredHoursFrozenAt: string | null, desiredHoursPublishedAt: string | null, assignmentConfirmationDue: string | null, demandRelease: { released: number, planned: number }, wishRounds: { closed: number, groups: number } }> };

export type SetAssignmentConfirmationDueMutationVariables = Exact<{
  code: string;
  due?: string | null | undefined;
}>;


export type SetAssignmentConfirmationDueMutation = { setAssignmentConfirmationDue: { code: string, assignmentConfirmationDue: string | null } };

export type AdvanceSemesterPhaseMutationVariables = Exact<{
  code: string;
  to: Phase;
}>;


export type AdvanceSemesterPhaseMutation = { advanceSemesterPhase: { code: string, phase: Phase } };

export type SetPlanningSemesterMutationVariables = Exact<{
  code: string;
}>;


export type SetPlanningSemesterMutation = { setPlanningSemester: { code: string, isPlanningSemester: boolean } };

export type PublishWishesMutationVariables = Exact<{
  code: string;
}>;


export type PublishWishesMutation = { publishWishes: { code: string, wishesPublishedAt: string | null } };

export type FreezeDesiredHoursMutationVariables = Exact<{
  code: string;
}>;


export type FreezeDesiredHoursMutation = { freezeDesiredHours: { code: string, desiredHoursFrozenAt: string | null } };

export type PublishDesiredHoursMutationVariables = Exact<{
  code: string;
}>;


export type PublishDesiredHoursMutation = { publishDesiredHours: { code: string, desiredHoursPublishedAt: string | null } };

export type ControllingSemestersQueryVariables = Exact<{ [key: string]: never; }>;


export type ControllingSemestersQuery = { semesters: Array<{ code: string, isPlanningSemester: boolean }>, planningSemester: { code: string } | null };

export type ControllingLoadQueryVariables = Exact<{
  semester: string;
}>;


export type ControllingLoadQuery = { teachingLoad: Array<{ teachingHours: number, ownHours: number, instanceCount: number, fwpInstanceCount: number, fwpHours: number, partsWithoutHours: number, externalHours: number, contractLecturerHours: number | null, yearlyQuota: number | null, semesterQuota: number | null, balance: number | null, programme: { code: string, title: string, planningStatus: ProgrammeStatus }, shares: Array<{ teachingHours: number, instanceCount: number, homeProgramme: { code: string, title: string } }> }> };

export type ControllingImportsQueryVariables = Exact<{
  semester: string;
  programme: string;
}>;


export type ControllingImportsQuery = { courseInstances: Array<{ id: string, track: string, programmeSemester: number | null, teachingHours: number, coveredBy: { acceptedAt: string | null } | null, module: { name: string, zpaId: string | null, kind: ModuleKind, dutyStatus: DutyStatus | null, homeProgramme: { code: string, title: string } } }> };

export type ControllingBasketsQueryVariables = Exact<{
  semester: string;
  programme: string;
}>;


export type ControllingBasketsQuery = { courseInstances: Array<{ id: string, track: string, programmeSemester: number | null, teachingHours: number, coveredBy: { acceptedAt: string | null } | null, module: { name: string, zpaId: string | null, kind: ModuleKind, dutyStatus: DutyStatus | null, baskets: Array<string> } }> };

export type ControllingStudyYearQueryVariables = Exact<{
  studyYear: number;
  semester: string;
}>;


export type ControllingStudyYearQuery = { studyYearLoad: Array<{ yearlyQuota: number | null, winterHours: number, summerHours: number, remaining: number | null, partsWithoutHours: number, programme: { code: string, title: string, planningStatus: ProgrammeStatus } }>, reviewCompletions: Array<{ programme: { code: string } }> };

export type ControllingProgrammesQueryVariables = Exact<{ [key: string]: never; }>;


export type ControllingProgrammesQuery = { programmes: Array<{ code: string, title: string }>, me: { programmes: Array<{ code: string }> } | null };

export type BigCourseChoicesQueryVariables = Exact<{ [key: string]: never; }>;


export type BigCourseChoicesQuery = { semesters: Array<{ code: string }>, planningSemester: { code: string } | null, subjectGroups: Array<{ id: string, code: string, name: string }> };

export type BigCourseOverviewQueryVariables = Exact<{
  studyYear: number;
  term?: Term | null | undefined;
}>;


export type BigCourseOverviewQuery = { bigCourseOverview: { studyYear: number, term: Term | null, provisional: boolean, winterPlanned: boolean, summerPlanned: boolean, rows: Array<{ winterHours: number, summerHours: number, averageHours: number, target: number, actual: number, status: BigCourseStatus, professor: { personId: string | null, teacherId: string | null, name: string }, subjectGroups: Array<{ id: string, code: string, name: string }>, courses: Array<{ semester: string, moduleId: string, moduleName: string, teachingHours: number, reason: BigCourseReason, programmes: Array<{ code: string, title: string }> }> }> } };

export type DiagnoseAccessQueryVariables = Exact<{
  mail: string;
}>;


export type DiagnoseAccessQuery = { diagnoseAccess: { active: boolean, person: { id: string, mail: string, name: string, roles: Array<Role> }, grants: Array<{ role: Role, grantedAt: string, expiresAt: string | null, grantedBy: { mail: string, name: string } | null }>, decisions: Array<{ rule: string, allowed: boolean, reason: string }> } | null };

export type SubjectGroupsAdministrationQueryVariables = Exact<{ [key: string]: never; }>;


export type SubjectGroupsAdministrationQuery = { subjectGroupsWithoutLead: number, modulesWithoutSubjectGroup: number, subjectGroups: Array<{ id: string, code: string, name: string, active: boolean, moduleCount: number, leads: Array<{ id: string, mail: string, name: string }>, members: Array<{ id: string, mail: string, name: string }> }> };

export type SubjectGroupCandidatesQueryVariables = Exact<{ [key: string]: never; }>;


export type SubjectGroupCandidatesQuery = { people: Array<{ id: string, mail: string, name: string, sortName: string | null, active: boolean, roles: Array<Role> }> | null };

export type CreateSubjectGroupMutationVariables = Exact<{
  code: string;
  name: string;
}>;


export type CreateSubjectGroupMutation = { createSubjectGroup: { id: string, code: string } };

export type RenameSubjectGroupMutationVariables = Exact<{
  id: string | number;
  name: string;
}>;


export type RenameSubjectGroupMutation = { renameSubjectGroup: { id: string, name: string } };

export type SetSubjectGroupActiveMutationVariables = Exact<{
  id: string | number;
  active: boolean;
}>;


export type SetSubjectGroupActiveMutation = { setSubjectGroupActive: { id: string, active: boolean } };

export type SetSubjectGroupLeadsMutationVariables = Exact<{
  id: string | number;
  personIds: Array<string | number> | string | number;
}>;


export type SetSubjectGroupLeadsMutation = { setSubjectGroupLeads: { id: string, leads: Array<{ id: string }> } };

export type SetSubjectGroupMembersMutationVariables = Exact<{
  id: string | number;
  personIds: Array<string | number> | string | number;
}>;


export type SetSubjectGroupMembersMutation = { setSubjectGroupMembers: { id: string, members: Array<{ id: string }> } };

export type TeacherAccountsQueryVariables = Exact<{ [key: string]: never; }>;


export type TeacherAccountsQuery = { teacherAccounts: Array<{ teacher: { id: string, name: string, sortName: string, mail: string | null, isProfessor: boolean, isLecturerOnContract: boolean, isHonoraryProfessor: boolean, isStaff: boolean, active: boolean, faculty: string | null }, account: { id: string, mail: string, active: boolean, roles: Array<Role>, programmes: Array<{ code: string }>, partnerProgrammes: Array<{ code: string }> } | null }> | null, programmes: Array<{ code: string, title: string, active: boolean }> };

export type PeopleQueryVariables = Exact<{
  search?: string | null | undefined;
  includeInactive?: boolean | null | undefined;
}>;


export type PeopleQuery = { people: Array<{ id: string, mail: string, name: string, sortName: string | null, active: boolean, roles: Array<Role>, programmes: Array<{ code: string }>, partnerProgrammes: Array<{ code: string }> }> | null, programmes: Array<{ code: string, title: string, active: boolean }> };

export type CreatePersonMutationVariables = Exact<{
  mail: string;
  name?: string | null | undefined;
}>;


export type CreatePersonMutation = { createPerson: { id: string, mail: string } };

export type SetPersonRolesMutationVariables = Exact<{
  id: string | number;
  roles: Array<Role> | Role;
  expiresAt?: string | null | undefined;
}>;


export type SetPersonRolesMutation = { setPersonRoles: { id: string, roles: Array<Role> } };

export type SetPersonProgrammesMutationVariables = Exact<{
  id: string | number;
  programmes: Array<string> | string;
  role?: Role | null | undefined;
}>;


export type SetPersonProgrammesMutation = { setPersonProgrammes: { id: string, programmes: Array<{ code: string }>, partnerProgrammes: Array<{ code: string }> } };

export type SetPersonActiveMutationVariables = Exact<{
  id: string | number;
  active: boolean;
}>;


export type SetPersonActiveMutation = { setPersonActive: { id: string } };

export type SetTeacherAdmittedMutationVariables = Exact<{
  teacherId: string | number;
  admitted: boolean;
}>;


export type SetTeacherAdmittedMutation = { setTeacherAdmitted: { teacher: { id: string }, account: { id: string, roles: Array<Role> } | null } };

export type AllProgrammesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllProgrammesQuery = { programmes: Array<{ code: string, title: string, active: boolean, planningStatus: ProgrammeStatus, degree: Degree | null, spos: Array<{ version: number }> }> };

export type ProgrammeQuotasQueryVariables = Exact<{
  studyYear: number;
}>;


export type ProgrammeQuotasQuery = { programmeQuotas: Array<{ teachingHours: number, programme: { code: string } }> };

export type QuotaPlanningSemesterQueryVariables = Exact<{ [key: string]: never; }>;


export type QuotaPlanningSemesterQuery = { planningSemester: { code: string } | null };

export type SetProgrammeQuotaMutationVariables = Exact<{
  programme: string;
  studyYear: number;
  teachingHours?: number | null | undefined;
}>;


export type SetProgrammeQuotaMutation = { setProgrammeQuota: { teachingHours: number } | null };

export type SetProgrammePlanningStatusMutationVariables = Exact<{
  code: string;
  status: ProgrammeStatus;
}>;


export type SetProgrammePlanningStatusMutation = { setProgrammePlanningStatus: { code: string, planningStatus: ProgrammeStatus } };

export type SetProgrammeDegreeMutationVariables = Exact<{
  code: string;
  degree?: Degree | null | undefined;
}>;


export type SetProgrammeDegreeMutation = { setProgrammeDegree: { code: string, degree: Degree | null } };

export type ServiceAccountsQueryVariables = Exact<{ [key: string]: never; }>;


export type ServiceAccountsQuery = { serviceAccounts: Array<{ id: string, name: string, active: boolean, createdAt: string, tokens: Array<{ id: string, description: string, createdAt: string, expiresAt: string, lastUsedAt: string | null, revokedAt: string | null, scopes: Array<string>, fullReach: boolean }> }> | null };

export type CreateServiceAccountMutationVariables = Exact<{
  name: string;
}>;


export type CreateServiceAccountMutation = { createServiceAccount: { id: string } };

export type CreateServiceAccountTokenMutationVariables = Exact<{
  account: string | number;
  description: string;
  expiresInDays?: number | null | undefined;
}>;


export type CreateServiceAccountTokenMutation = { createServiceAccountToken: { secret: string, token: { id: string, description: string } } };

export type SetServiceAccountActiveMutationVariables = Exact<{
  id: string | number;
  active: boolean;
}>;


export type SetServiceAccountActiveMutation = { setServiceAccountActive: { id: string, active: boolean } };

export type RevokeServiceAccountTokenMutationVariables = Exact<{
  id: string | number;
}>;


export type RevokeServiceAccountTokenMutation = { revokeServiceAccountToken: { id: string } };

export type ZpaSyncRunsQueryVariables = Exact<{ [key: string]: never; }>;


export type ZpaSyncRunsQuery = { zpaSyncRuns: Array<{ id: string, trigger: ZpaSyncTrigger, startedBy: string | null, startedAt: string, finishedAt: string | null, status: ZpaSyncStatus, fetched: number, appeared: number, changed: number, disappeared: number, error: string | null, kinds: Array<{ kind: ZpaObjectKind, status: ZpaSyncStatus, fetched: number, error: string | null }>, projection: { status: ZpaProjectionStatus, modulesAdded: number, addedModules: Array<string> } | null }> };

export type ZpaChangesQueryVariables = Exact<{
  runId: string | number;
}>;


export type ZpaChangesQuery = { zpaChanges: Array<{ id: string, kind: ZpaObjectKind, zpaId: string, label: string | null, change: ZpaChangeType, changedKeys: Array<string>, detectedAt: string }> };

export type ZpaCatalogueProjectionsQueryVariables = Exact<{ [key: string]: never; }>;


export type ZpaCatalogueProjectionsQuery = { zpaCatalogueProjections: Array<{ id: string, runId: string | null, startedAt: string, finishedAt: string | null, status: ZpaProjectionStatus, programmesWritten: number, modulesWritten: number, modulesAdded: number, addedModules: Array<string>, offeringsWritten: number, offeringsRemoved: number, error: string | null, notes: Array<{ finding: ZpaProjectionFinding, count: number, sample: Array<string> }> }> };

export type ProjectZpaCatalogueMutationVariables = Exact<{ [key: string]: never; }>;


export type ProjectZpaCatalogueMutation = { projectZpaCatalogue: { id: string, status: ZpaProjectionStatus } };

export type SyncZpaNowMutationVariables = Exact<{ [key: string]: never; }>;


export type SyncZpaNowMutation = { syncZpaNow: { id: string, status: ZpaSyncStatus } };

export type AccessLogQueryVariables = Exact<{
  filter?: AccessLogFilter | null | undefined;
  limit: number;
  before?: string | number | null | undefined;
}>;


export type AccessLogQuery = { accessLog: Array<{ id: string, at: string, personId: string | null, personName: string | null, mail: string | null, door: AccessDoor, tokenId: string | null, roles: Array<Role>, narrowedFrom: Array<Role> | null, operation: string | null, fields: Array<string>, mutation: boolean, outcome: AccessOutcome, errorCode: string | null, durationMs: number | null, sourceIp: string | null }> | null };

export type AccessSummaryQueryVariables = Exact<{
  from: string;
  until: string;
}>;


export type AccessSummaryQuery = { accessSummary: { from: string, until: string, counts: { total: number, interactive: number, token: number, mutations: number, errors: number, refusedAuth: number, refusedScope: number, refusedInteractive: number, people: number }, roles: Array<{ role: Role, operations: number }>, refused: Array<{ mail: string, tokenId: string, reason: string, door: AccessDoor, attempts: number, lastAt: string }>, mutations: Array<{ mail: string, field: string, calls: number, lastAt: string }> } | null };

export type WishScreenQueryVariables = Exact<{
  semester: string;
  withSemester: boolean;
}>;


export type WishScreenQuery = { planningSemester: { code: string } | null, semesters: Array<{ code: string, phase: Phase, isPlanningSemester: boolean }>, semester?: { code: string, phase: Phase, wishesPublishedAt: string | null, assignmentsPublishedAt: string | null, desiredHoursFrozenAt: string | null, desiredHoursPublishedAt: string | null }, mySubjectGroups: Array<{ id: string, code: string, name: string }>, courseInstances?: Array<{ id: string, track: string, programmeSemester: number | null, teachingHours: number, delivery: DeliveryFormat, taughtInEnglish: boolean, cie: boolean, topic: string | null, programme: { code: string, title: string }, module: { id: string, name: string, englishPossible: boolean, subjectGroup: { id: string, code: string, name: string } | null }, parts: Array<{ id: string, kind: InstancePartKind, teachingHours: number | null, sharedAcrossTracks: boolean, dividedFrom: string | null, taughtBy: string | null }>, coveredBy: { acceptedAt: string | null, instance: { id: string, track: string, programmeSemester: number | null, programme: { code: string } } } | null, covers: Array<{ acceptedAt: string | null, instance: { id: string, track: string, programmeSemester: number | null, programme: { code: string } } }> }>, myWishes: Array<{ id: string, priority: WishPriority, note: string, cie: boolean, shareHours: number | null, trackLimit: number | null, person: { mail: string, name: string }, instance: { id: string, semester: string, track: string, topic: string | null, programmeSemester: number | null, teachingHours: number, programme: { code: string }, module: { id: string, name: string } } }>, wishes?: Array<{ id: string, priority: WishPriority, note: string, cie: boolean, shareHours: number | null, trackLimit: number | null, person: { mail: string, name: string }, instance: { id: string, semester: string, track: string, topic: string | null, programmeSemester: number | null, teachingHours: number, programme: { code: string }, module: { id: string, name: string, subjectGroup: { id: string } | null } } }>, wishWindows?: Array<{ open: boolean, wishesPublishedAt: string | null, subjectGroup: { id: string, code: string, name: string } }>, myDesiredTeachingHours?: Array<{ minHours: number, maxHours: number, note: string, correctedBy: string }>, assignedTeachingHours?: Array<{ total: number, bySubjectGroup: Array<{ hours: number, subjectGroup: { name: string } | null }>, person: { id: string } }>, demandCompletions?: Array<{ completedAt: string, programme: { code: string } }>, me: { id: string, mail: string, subjectGroupsLed: Array<{ id: string, code: string }> } | null };

export type MyWishesForSavingQueryVariables = Exact<{
  semester: string;
}>;


export type MyWishesForSavingQuery = { myWishes: Array<{ id: string, priority: WishPriority, note: string, cie: boolean, shareHours: number | null, trackLimit: number | null, instance: { id: string } }> };

export type SetWishMutationVariables = Exact<{
  instance: string | number;
  priority: WishPriority;
  note?: string | null | undefined;
  cie: boolean;
  share?: number | null | undefined;
}>;


export type SetWishMutation = { setWish: { id: string, priority: WishPriority, note: string, cie: boolean, shareHours: number | null } };

export type SetDesiredHoursMutationVariables = Exact<{
  semester: string;
  minHours?: number | null | undefined;
  maxHours?: number | null | undefined;
  note?: string | null | undefined;
}>;


export type SetDesiredHoursMutation = { setDesiredTeachingHours: { minHours: number, maxHours: number } | null };

export type SetWishTrackLimitMutationVariables = Exact<{
  instance: string | number;
  maxTracks?: number | null | undefined;
}>;


export type SetWishTrackLimitMutation = { setWishTrackLimit: number | null };

export type WithdrawWishMutationVariables = Exact<{
  id: string | number;
}>;


export type WithdrawWishMutation = { withdrawWish: string };

export type DesiredHoursOverviewQueryVariables = Exact<{
  semester: string;
  withSemester: boolean;
}>;


export type DesiredHoursOverviewQuery = { planningSemester: { code: string } | null, semesters: Array<{ code: string, isPlanningSemester: boolean }>, semester?: { code: string, phase: Phase, assignmentsPublishedAt: string | null, desiredHoursFrozenAt: string | null, desiredHoursPublishedAt: string | null }, subjectGroups: Array<{ id: string, code: string, name: string }>, desiredHoursOverview?: Array<{ stated: boolean, minHours: number | null, maxHours: number | null, person: { id: string, name: string, sortName: string | null }, subjectGroups: Array<{ id: string, code: string, name: string }>, assignedLoad: { total: number, bySubjectGroup: Array<{ hours: number, subjectGroup: { name: string } | null }> } | null }>, me: { id: string } | null };

export type CorrectDesiredHoursMutationVariables = Exact<{
  semester: string;
  person: string | number;
  minHours?: number | null | undefined;
  maxHours?: number | null | undefined;
}>;


export type CorrectDesiredHoursMutation = { correctDesiredTeachingHours: { minHours: number, maxHours: number } | null };

export type AdvanceWishScreenQueryVariables = Exact<{
  programme: string;
  withProgramme: boolean;
}>;


export type AdvanceWishScreenQuery = { programmes: Array<{ code: string, title: string }>, mySubjectGroups: Array<{ id: string }>, modules?: Array<{ id: string, name: string, independentWork: boolean, subjectGroup: { id: string, name: string } | null }>, myAdvanceWishes: Array<{ id: string, semester: string, priority: WishPriority, note: string, maxTracks: number | null, status: AdvanceWishStatus, convertedAt: string | null, programme: { code: string, title: string }, module: { id: string, name: string } }> };

export type SetAdvanceWishMutationVariables = Exact<{
  semester: string;
  module: string | number;
  programme: string;
  priority: WishPriority;
  note?: string | null | undefined;
  maxTracks?: number | null | undefined;
}>;


export type SetAdvanceWishMutation = { setAdvanceWish: { id: string } };

export type WithdrawAdvanceWishMutationVariables = Exact<{
  id: string | number;
}>;


export type WithdrawAdvanceWishMutation = { withdrawAdvanceWish: string };

export type AssignmentScreenQueryVariables = Exact<{
  semester: string;
  withSemester: boolean;
  group: string | number;
  withGroup: boolean;
  search: string;
  withSearch: boolean;
  withProgramme: boolean;
}>;


export type AssignmentScreenQuery = { planningSemester: { code: string } | null, semesters: Array<{ code: string, phase: Phase, isPlanningSemester: boolean }>, semester?: { code: string, phase: Phase, wishesPublishedAt: string | null, assignmentsPublishedAt: string | null, assignmentConfirmationDue: string | null }, subjectGroups: Array<{ id: string, code: string, name: string }>, mySubjectGroups: Array<{ id: string, code: string }>, courseInstances?: Array<{ id: string, track: string, programmeSemester: number | null, teachingHours: number, delivery: DeliveryFormat, taughtInEnglish: boolean, taughtInEnglishOverridden: boolean, cie: boolean, topic: string | null, baskets: Array<string>, dutyStatus: DutyStatus | null, programme: { code: string, title: string, degree: Degree | null }, module: { id: string, name: string, projectBased: boolean, englishPossible: boolean, subjectGroup: { id: string, code: string } | null }, parts: Array<{ id: string, kind: InstancePartKind, teachingHours: number | null, sharedAcrossTracks: boolean, dividedFrom: string | null, taughtBy: string | null }>, covers: Array<{ acceptedAt: string | null, instance: { id: string, programme: { code: string } } }> }>, assignments?: Array<{ id: string, note: string, assignee: { personId: string | null, teacherId: string | null, name: string, mail: string | null }, part: { id: string }, instance: { id: string } }>, assignmentConfirmations?: Array<{ personId: string, state: AssignmentConfirmationState }>, desiredTeachingHours?: Array<{ minHours: number, maxHours: number, person: { id: string } }>, assignedTeachingHours?: Array<{ total: number, person: { id: string } }>, wishes?: Array<{ id: string, priority: WishPriority, cie: boolean, shareHours: number | null, note: string, trackLimit: number | null, person: { id: string, name: string, mail: string }, instance: { id: string, teachingHours: number } }>, subjectGroup?: { id: string, code: string, name: string, members: Array<{ id: string, name: string, mail: string }> } | null, wishWindows?: Array<{ open: boolean, wishesPublishedAt: string | null, subjectGroup: { id: string } }>, competences?: Array<{ id: string, level: CompetenceLevel, note: string, module: { id: string }, holder: { personId: string | null, teacherId: string | null, name: string, mail: string | null } }>, programmeCompetences?: Array<{ id: string, level: CompetenceLevel, note: string, module: { id: string }, holder: { personId: string | null, teacherId: string | null, name: string, mail: string | null } }>, programmes: Array<{ code: string, title: string }>, teachers?: Array<{ id: string, name: string, mail: string | null, isLecturerOnContract: boolean }>, everyone?: Array<{ id: string, name: string, mail: string | null, isLecturerOnContract: boolean }>, me: { mail: string, subjectGroupsLed: Array<{ id: string }>, programmes: Array<{ code: string, title: string }> } | null };

export type AssignmentsForSavingQueryVariables = Exact<{
  semester: string;
}>;


export type AssignmentsForSavingQuery = { assignments: Array<{ id: string, note: string, assignee: { personId: string | null, teacherId: string | null, name: string }, part: { id: string } }> };

export type SetAssignmentMutationVariables = Exact<{
  part: string | number;
  person?: string | number | null | undefined;
  teacher?: string | number | null | undefined;
  note?: string | null | undefined;
  replacing?: string | number | null | undefined;
}>;


export type SetAssignmentMutation = { setAssignment: { id: string } };

export type SetCohortTopicFromAssignmentMutationVariables = Exact<{
  id: string | number;
  topic: string;
}>;


export type SetCohortTopicFromAssignmentMutation = { setCourseInstanceTopic: { id: string } };

export type SetCourseInstanceFormatMutationVariables = Exact<{
  id: string | number;
  delivery: DeliveryFormat;
  english?: boolean | null | undefined;
}>;


export type SetCourseInstanceFormatMutation = { setCourseInstanceFormat: { id: string } };

export type SetCourseInstanceCiEMutationVariables = Exact<{
  id: string | number;
  cie: boolean;
}>;


export type SetCourseInstanceCiEMutation = { setCourseInstanceCiE: { id: string } };

export type ClearAssignmentMutationVariables = Exact<{
  id: string | number;
}>;


export type ClearAssignmentMutation = { clearAssignment: string };

export type DivideInstancePartMutationVariables = Exact<{
  id: string | number;
  hours: number;
}>;


export type DivideInstancePartMutation = { divideInstancePart: { id: string } };

export type RejoinInstancePartMutationVariables = Exact<{
  id: string | number;
}>;


export type RejoinInstancePartMutation = { rejoinInstancePart: { id: string } };

export type SetInstancePartTaughtByMutationVariables = Exact<{
  id: string | number;
  faculty?: string | null | undefined;
}>;


export type SetInstancePartTaughtByMutation = { setInstancePartTaughtBy: { id: string } };

export type SetWishWindowMutationVariables = Exact<{
  semester: string;
  group: string | number;
  open: boolean;
}>;


export type SetWishWindowMutation = { setWishWindow: { open: boolean } };

export type PublishSubjectGroupWishesMutationVariables = Exact<{
  semester: string;
  group: string | number;
}>;


export type PublishSubjectGroupWishesMutation = { publishSubjectGroupWishes: { wishesPublishedAt: string | null } };

export type FileUnfiledModulesMutationVariables = Exact<{
  moduleIds: Array<string | number> | string | number;
  subjectGroup?: string | number | null | undefined;
}>;


export type FileUnfiledModulesMutation = { setModulesSubjectGroup: { modulesAssigned: number, subjectGroup: { name: string } | null } };

export type CompetencePoolQueryVariables = Exact<{
  group: string | number;
  withGroup: boolean;
  search: string;
  withSearch: boolean;
}>;


export type CompetencePoolQuery = { session: { effectiveRoles: Array<Role> }, subjectGroups: Array<{ id: string, code: string, name: string }>, me: { subjectGroupsLed: Array<{ id: string }> } | null, subjectGroup?: { id: string, code: string, name: string, modules: Array<{ id: string, name: string, homeProgrammeCode: string, compulsory: boolean, independentWork: boolean }> } | null, competences?: Array<{ id: string, level: CompetenceLevel, note: string, module: { id: string }, holder: { personId: string | null, teacherId: string | null, name: string } }>, teachers?: Array<{ id: string, name: string, mail: string | null, isUser: boolean }> };

export type CompetenceGroupCountsQueryVariables = Exact<{
  group: string | number;
}>;


export type CompetenceGroupCountsQuery = { competenceMemberStatus: Array<{ canTeachCompulsory: number, member: { personId: string | null, name: string } }>, modulesWithoutCompetence: Array<{ id: string, name: string, compulsory: boolean }> };

export type SetTeacherCompetenceMutationVariables = Exact<{
  module: string | number;
  teacher: string | number;
  level: CompetenceLevel;
  note?: string | null | undefined;
}>;


export type SetTeacherCompetenceMutation = { setTeacherCompetence: { id: string } };

export type WithdrawTeacherCompetenceMutationVariables = Exact<{
  id: string | number;
}>;


export type WithdrawTeacherCompetenceMutation = { withdrawTeacherCompetence: string };

export type LocalTeachersQueryVariables = Exact<{ [key: string]: never; }>;


export type LocalTeachersQuery = { teachers: Array<{ id: string, name: string, sortName: string, mail: string | null, isLecturerOnContract: boolean, active: boolean, enteredByHand: boolean }> };

export type CreateLocalTeacherMutationVariables = Exact<{
  input: LocalTeacherInput;
}>;


export type CreateLocalTeacherMutation = { createLocalTeacher: { id: string, name: string } };

export type ChangeLocalTeacherMutationVariables = Exact<{
  id: string | number;
  input: LocalTeacherInput;
}>;


export type ChangeLocalTeacherMutation = { changeLocalTeacher: { id: string, name: string, active: boolean } };

export type TimetablePageQueryVariables = Exact<{
  semester: string;
  withSemester: boolean;
}>;


export type TimetablePageQuery = { planningSemester: { code: string } | null, semesters: Array<{ code: string }>, timetable?: { semester: string, assignmentsPublished: boolean, programmes: number, reviewed: number, reviewsComplete: boolean, transfers: Array<{ courseInstanceId: string, transferredAt: string, transferredBy: string | null, changedSince: boolean, changes: Array<TimetableChange> }>, notes: Array<{ courseInstanceId: string, body: string, done: boolean, updatedAt: string, updatedBy: string | null }>, assignmentNotes: Array<{ assignmentId: string, done: boolean }> }, courseInstances?: Array<{ id: string, track: string, programmeSemester: number | null, topic: string | null, delivery: DeliveryFormat, cie: boolean, taughtInEnglish: boolean, dutyStatus: DutyStatus | null, programme: { code: string, title: string }, module: { id: string, name: string, offerings: Array<{ isDuty: boolean, spo: { programme: { code: string } } }> }, parts: Array<{ id: string, kind: InstancePartKind, teachingHours: number | null, taughtBy: string | null, sharedAcrossTracks: boolean }>, borrowedParts: Array<{ fromTrack: string, part: { id: string, kind: InstancePartKind, teachingHours: number | null }, fromProgramme: { code: string } | null }>, coveredBy: { acceptedAt: string | null, allTracks: boolean, tracks: Array<string>, instance: { track: string, programmeSemester: number | null, programme: { code: string } } } | null }>, assignments?: Array<{ id: string, note: string, part: { id: string }, assignee: { name: string, teacherId: string | null, mail: string | null } }>, teachers?: Array<{ id: string, mail: string | null, kind: TeacherKind, faculty: string | null }> };

export type MarkTimetableTransferredMutationVariables = Exact<{
  semester: string;
  courseInstance: string | number;
}>;


export type MarkTimetableTransferredMutation = { markTimetableTransferred: { courseInstanceId: string } };

export type ClearTimetableTransferMutationVariables = Exact<{
  semester: string;
  courseInstance: string | number;
}>;


export type ClearTimetableTransferMutation = { clearTimetableTransfer: string };

export type SetTimetableNoteMutationVariables = Exact<{
  semester: string;
  courseInstance: string | number;
  body: string;
  done: boolean;
}>;


export type SetTimetableNoteMutation = { setTimetableNote: { courseInstanceId: string } };

export type SetTimetableAssignmentNoteDoneMutationVariables = Exact<{
  semester: string;
  assignment: string | number;
  done: boolean;
}>;


export type SetTimetableAssignmentNoteDoneMutation = { setTimetableAssignmentNoteDone: { assignmentId: string } };

export type AssignmentOverviewQueryVariables = Exact<{
  semester: string;
  withSemester: boolean;
  programme?: string | null | undefined;
  withAssignments: boolean;
}>;


export type AssignmentOverviewQuery = { planningSemester: { code: string } | null, semesters: Array<{ code: string, isPlanningSemester: boolean }>, semester?: { code: string, assignmentsPublishedAt: string | null }, programmes: Array<{ code: string, title: string }>, courseInstances?: Array<{ id: string, track: string, programmeSemester: number | null, baskets: Array<string>, dutyStatus: DutyStatus | null, teachingHours: number, programme: { code: string, title: string }, module: { id: string, name: string, projectBased: boolean }, parts: Array<{ id: string, kind: InstancePartKind, teachingHours: number | null, taughtBy: string | null }>, coveredBy: { acceptedAt: string | null, allTracks: boolean, tracks: Array<string>, instance: { track: string, programmeSemester: number | null, programme: { code: string } } } | null }>, assignments?: Array<{ part: { id: string }, assignee: { name: string } }> };

export type AdvanceWishOverviewQueryVariables = Exact<{
  semester: string;
}>;


export type AdvanceWishOverviewQuery = { advanceWishes: Array<{ id: string, priority: WishPriority, note: string, maxTracks: number | null, status: AdvanceWishStatus, person: { name: string, mail: string }, programme: { code: string }, module: { id: string, name: string } }> };


export const BuildInfoDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BuildInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"buildInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"version"}},{"kind":"Field","name":{"kind":"Name","value":"commit"}},{"kind":"Field","name":{"kind":"Name","value":"builtAt"}}]}}]}}]} as unknown as DocumentNode<BuildInfoQuery, BuildInfoQueryVariables>;
export const PlanningSemesterPhaseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PlanningSemesterPhase"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"planningSemester"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"demandRelease"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"released"}},{"kind":"Field","name":{"kind":"Name","value":"planned"}}]}},{"kind":"Field","name":{"kind":"Name","value":"wishRounds"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"closed"}},{"kind":"Field","name":{"kind":"Name","value":"groups"}}]}}]}}]}}]} as unknown as DocumentNode<PlanningSemesterPhaseQuery, PlanningSemesterPhaseQueryVariables>;
export const SessionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Session"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"session"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"narrowed"}},{"kind":"Field","name":{"kind":"Name","value":"interactive"}},{"kind":"Field","name":{"kind":"Name","value":"effectiveRoles"}},{"kind":"Field","name":{"kind":"Name","value":"grantedRoles"}},{"kind":"Field","name":{"kind":"Name","value":"person"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<SessionQuery, SessionQueryVariables>;
export const ApplyModuleSplitToInstancesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ApplyModuleSplitToInstances"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"moduleId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"dryRun"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applyModuleSplitToInstances"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"moduleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"moduleId"}}},{"kind":"Argument","name":{"kind":"Name","value":"dryRun"},"value":{"kind":"Variable","name":{"kind":"Name","value":"dryRun"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dryRun"}},{"kind":"Field","name":{"kind":"Name","value":"unchanged"}},{"kind":"Field","name":{"kind":"Name","value":"changed"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"teachingHoursBefore"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHoursAfter"}}]}},{"kind":"Field","name":{"kind":"Name","value":"refused"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]} as unknown as DocumentNode<ApplyModuleSplitToInstancesMutation, ApplyModuleSplitToInstancesMutationVariables>;
export const StartOverviewDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"StartOverview"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"leads"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"moduleCount"}},{"kind":"Field","name":{"kind":"Name","value":"leads"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}}]}},{"kind":"Field","name":{"kind":"Name","value":"modules"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"homeProgrammeCode"}}]}}]}}]}}]} as unknown as DocumentNode<StartOverviewQuery, StartOverviewQueryVariables>;
export const OwnSetupDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OwnSetup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"planningSemester"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"desiredHoursFrozenAt"}},{"kind":"Field","name":{"kind":"Name","value":"assignmentConfirmationDue"}}]}},{"kind":"Field","name":{"kind":"Name","value":"mySubjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"myCompetenceTotal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"canTeachCompulsory"}},{"kind":"Field","name":{"kind":"Name","value":"minimum"}}]}},{"kind":"Field","name":{"kind":"Name","value":"myDesiredTeachingHours"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"semester"}}]}}]}}]} as unknown as DocumentNode<OwnSetupQuery, OwnSetupQueryVariables>;
export const OwnConfirmationStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OwnConfirmationStatus"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myAssignmentConfirmation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}}]}},{"kind":"Field","name":{"kind":"Name","value":"myAssignments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}}]}}]}}]}}]} as unknown as DocumentNode<OwnConfirmationStatusQuery, OwnConfirmationStatusQueryVariables>;
export const OwnAdvanceWishStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OwnAdvanceWishStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myAdvanceWishes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<OwnAdvanceWishStatusQuery, OwnAdvanceWishStatusQueryVariables>;
export const DemandTableDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"DemandTable"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"programme"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"programmeFilter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"previous"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ModuleFilter"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"foreignSearch"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withForeign"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withTable"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withOverview"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withPrevious"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"semesters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"isPlanningSemester"}}]}},{"kind":"Field","name":{"kind":"Name","value":"planningSemester"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"roles"}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroupsLed"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}},{"kind":"Field","name":{"kind":"Name","value":"semester"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withOverview"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"wishesPublishedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"demandCompletions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withOverview"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"completedAt"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"reviewCompletions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withOverview"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"completedAt"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"modules"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filter"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTable"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"zpaId"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"contactHoursPerWeek"}},{"kind":"Field","name":{"kind":"Name","value":"splitIsEstimated"}},{"kind":"Field","name":{"kind":"Name","value":"plannable"}},{"kind":"Field","name":{"kind":"Name","value":"independentWork"}},{"kind":"Field","name":{"kind":"Name","value":"practicalKind"}},{"kind":"Field","name":{"kind":"Name","value":"components"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}},{"kind":"Field","name":{"kind":"Name","value":"proposedComponents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dutyStatus"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}]},{"kind":"Field","name":{"kind":"Name","value":"baskets"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}]},{"kind":"Field","name":{"kind":"Name","value":"projectBased"}},{"kind":"Field","name":{"kind":"Name","value":"englishPossible"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}]},{"kind":"Field","name":{"kind":"Name","value":"homeProgramme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"courseInstances"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programmeFilter"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withOverview"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"delivery"}},{"kind":"Field","name":{"kind":"Name","value":"taughtInEnglish"}},{"kind":"Field","name":{"kind":"Name","value":"taughtInEnglishOverridden"}},{"kind":"Field","name":{"kind":"Name","value":"cie"}},{"kind":"Field","name":{"kind":"Name","value":"topic"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"zpaId"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"splitIsEstimated"}},{"kind":"Field","name":{"kind":"Name","value":"plannable"}},{"kind":"Field","name":{"kind":"Name","value":"independentWork"}},{"kind":"Field","name":{"kind":"Name","value":"practicalKind"}},{"kind":"Field","name":{"kind":"Name","value":"components"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}},{"kind":"Field","name":{"kind":"Name","value":"proposedComponents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dutyStatus"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}]},{"kind":"Field","name":{"kind":"Name","value":"baskets"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}]},{"kind":"Field","name":{"kind":"Name","value":"projectBased"}},{"kind":"Field","name":{"kind":"Name","value":"englishPossible"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}]}]}},{"kind":"Field","name":{"kind":"Name","value":"parts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"sharedAcrossTracks"}},{"kind":"Field","name":{"kind":"Name","value":"dividedFrom"}},{"kind":"Field","name":{"kind":"Name","value":"taughtBy"}}]}},{"kind":"Field","name":{"kind":"Name","value":"borrowedParts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"fromTrack"}},{"kind":"Field","name":{"kind":"Name","value":"fromProgramme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"part"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"coveredBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}},{"kind":"Field","name":{"kind":"Name","value":"allTracks"}},{"kind":"Field","name":{"kind":"Name","value":"tracks"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"covers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}},{"kind":"Field","name":{"kind":"Name","value":"allTracks"}},{"kind":"Field","name":{"kind":"Name","value":"tracks"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"alsoPlannedSeparately"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}},{"kind":"Field","alias":{"kind":"Name","value":"foreign"},"name":{"kind":"Name","value":"modules"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"search"},"value":{"kind":"Variable","name":{"kind":"Name","value":"foreignSearch"}}}]}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withForeign"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"zpaId"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"plannable"}},{"kind":"Field","name":{"kind":"Name","value":"independentWork"}},{"kind":"Field","name":{"kind":"Name","value":"splitIsEstimated"}},{"kind":"Field","name":{"kind":"Name","value":"homeProgramme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}}]}},{"kind":"Field","alias":{"kind":"Name","value":"previous"},"name":{"kind":"Name","value":"courseInstances"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"previous"}}},{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programmeFilter"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withPrevious"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"parts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"sharedAcrossTracks"}},{"kind":"Field","name":{"kind":"Name","value":"dividedFrom"}},{"kind":"Field","name":{"kind":"Name","value":"taughtBy"}}]}},{"kind":"Field","name":{"kind":"Name","value":"borrowedParts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"fromTrack"}},{"kind":"Field","name":{"kind":"Name","value":"fromProgramme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"part"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"coveredBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}},{"kind":"Field","name":{"kind":"Name","value":"allTracks"}},{"kind":"Field","name":{"kind":"Name","value":"tracks"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"covers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}},{"kind":"Field","name":{"kind":"Name","value":"allTracks"}},{"kind":"Field","name":{"kind":"Name","value":"tracks"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"alsoPlannedSeparately"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}}]}}]} as unknown as DocumentNode<DemandTableQuery, DemandTableQueryVariables>;
export const SetCohortFormatFromDemandDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetCohortFormatFromDemand"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"delivery"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DeliveryFormat"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"english"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setCourseInstanceFormat"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"delivery"},"value":{"kind":"Variable","name":{"kind":"Name","value":"delivery"}}},{"kind":"Argument","name":{"kind":"Name","value":"taughtInEnglish"},"value":{"kind":"Variable","name":{"kind":"Name","value":"english"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SetCohortFormatFromDemandMutation, SetCohortFormatFromDemandMutationVariables>;
export const SetCohortCieFromDemandDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetCohortCieFromDemand"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cie"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setCourseInstanceCiE"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"cie"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cie"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SetCohortCieFromDemandMutation, SetCohortCieFromDemandMutationVariables>;
export const SetCohortTopicFromDemandDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetCohortTopicFromDemand"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"topic"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setCourseInstanceTopic"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"topic"},"value":{"kind":"Variable","name":{"kind":"Name","value":"topic"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SetCohortTopicFromDemandMutation, SetCohortTopicFromDemandMutationVariables>;
export const PlanDemandDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"PlanDemand"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"programme"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"entries"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DemandEntryInput"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"dryRun"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"planDemand"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}},{"kind":"Argument","name":{"kind":"Name","value":"entries"},"value":{"kind":"Variable","name":{"kind":"Name","value":"entries"}}},{"kind":"Argument","name":{"kind":"Name","value":"dryRun"},"value":{"kind":"Variable","name":{"kind":"Name","value":"dryRun"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dryRun"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"created"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"moduleName"}},{"kind":"Field","name":{"kind":"Name","value":"track"}}]}},{"kind":"Field","name":{"kind":"Name","value":"withdrawn"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"moduleName"}},{"kind":"Field","name":{"kind":"Name","value":"track"}}]}},{"kind":"Field","name":{"kind":"Name","value":"coupled"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"moduleName"}},{"kind":"Field","name":{"kind":"Name","value":"track"}}]}},{"kind":"Field","name":{"kind":"Name","value":"promoted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"moduleName"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"changed"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"moduleName"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"trackBefore"}},{"kind":"Field","name":{"kind":"Name","value":"groupsBefore"}},{"kind":"Field","name":{"kind":"Name","value":"groupsAfter"}}]}},{"kind":"Field","name":{"kind":"Name","value":"refused"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"moduleId"}},{"kind":"Field","name":{"kind":"Name","value":"moduleName"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"cause"}}]}}]}}]}}]} as unknown as DocumentNode<PlanDemandMutation, PlanDemandMutationVariables>;
export const SetDemandCompleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetDemandComplete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"programme"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"complete"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setDemandComplete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}},{"kind":"Argument","name":{"kind":"Name","value":"complete"},"value":{"kind":"Variable","name":{"kind":"Name","value":"complete"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"completedAt"}}]}}]}}]} as unknown as DocumentNode<SetDemandCompleteMutation, SetDemandCompleteMutationVariables>;
export const SetReviewCompleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetReviewComplete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"programme"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"complete"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setReviewComplete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}},{"kind":"Argument","name":{"kind":"Name","value":"complete"},"value":{"kind":"Variable","name":{"kind":"Name","value":"complete"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"completedAt"}}]}}]}}]} as unknown as DocumentNode<SetReviewCompleteMutation, SetReviewCompleteMutationVariables>;
export const TrackToWithdrawDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TrackToWithdraw"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"courseInstance"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<TrackToWithdrawQuery, TrackToWithdrawQueryVariables>;
export const WithdrawTrackFromTableDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"WithdrawTrackFromTable"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"withdrawCourseInstance"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}]}}]} as unknown as DocumentNode<WithdrawTrackFromTableMutation, WithdrawTrackFromTableMutationVariables>;
export const SharePartFromTableDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SharePartFromTable"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"shareInstancePartAcrossTracks"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SharePartFromTableMutation, SharePartFromTableMutationVariables>;
export const RequestCoverageFromTableDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RequestCoverageFromTable"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"coveredBy"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"allTracks"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"requestInstanceCoverage"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"coveredBy"},"value":{"kind":"Variable","name":{"kind":"Name","value":"coveredBy"}}},{"kind":"Argument","name":{"kind":"Name","value":"allTracks"},"value":{"kind":"Variable","name":{"kind":"Name","value":"allTracks"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<RequestCoverageFromTableMutation, RequestCoverageFromTableMutationVariables>;
export const AcceptCoverageFromTableDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AcceptCoverageFromTable"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptInstanceCoverage"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<AcceptCoverageFromTableMutation, AcceptCoverageFromTableMutationVariables>;
export const ReleaseCoverageFromTableDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ReleaseCoverageFromTable"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"releaseInstanceCoverage"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<ReleaseCoverageFromTableMutation, ReleaseCoverageFromTableMutationVariables>;
export const CoverageCandidatesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CoverageCandidates"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"module"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"courseInstances"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"module"},"value":{"kind":"Variable","name":{"kind":"Name","value":"module"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"coveredBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"covers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}}]}}]}}]}}]} as unknown as DocumentNode<CoverageCandidatesQuery, CoverageCandidatesQueryVariables>;
export const SplitPartFromTableDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SplitPartFromTable"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"splitInstancePartAcrossTracks"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SplitPartFromTableMutation, SplitPartFromTableMutationVariables>;
export const CreateLocalCourseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateLocalCourse"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"in"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LocalModuleInput"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"subjectGroup"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createLocalModule"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"in"}}},{"kind":"Argument","name":{"kind":"Name","value":"subjectGroup"},"value":{"kind":"Variable","name":{"kind":"Name","value":"subjectGroup"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}}]}}]}}]} as unknown as DocumentNode<CreateLocalCourseMutation, CreateLocalCourseMutationVariables>;
export const DeclareFromSearchDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeclareFromSearch"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"in"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DeclareCourseInstanceInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"declareCourseInstance"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"in"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<DeclareFromSearchMutation, DeclareFromSearchMutationVariables>;
export const ConfirmSplitDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ConfirmSplit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"moduleId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"components"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ModuleComponentInput"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setModuleComponents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"moduleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"moduleId"}}},{"kind":"Argument","name":{"kind":"Name","value":"components"},"value":{"kind":"Variable","name":{"kind":"Name","value":"components"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"splitIsEstimated"}}]}}]}}]} as unknown as DocumentNode<ConfirmSplitMutation, ConfirmSplitMutationVariables>;
export const ExportSemesterDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ExportSemester"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"semester"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"assignmentsPublishedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"courseInstances"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"delivery"}},{"kind":"Field","name":{"kind":"Name","value":"taughtInEnglish"}},{"kind":"Field","name":{"kind":"Name","value":"cie"}},{"kind":"Field","name":{"kind":"Name","value":"topic"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"zpaId"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"parts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"position"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"sharedAcrossTracks"}},{"kind":"Field","name":{"kind":"Name","value":"dividedFrom"}},{"kind":"Field","name":{"kind":"Name","value":"taughtBy"}}]}},{"kind":"Field","name":{"kind":"Name","value":"coveredBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}},{"kind":"Field","name":{"kind":"Name","value":"allTracks"}},{"kind":"Field","name":{"kind":"Name","value":"tracks"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"covers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}},{"kind":"Field","name":{"kind":"Name","value":"allTracks"}},{"kind":"Field","name":{"kind":"Name","value":"tracks"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"assignments"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"assignee"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"personId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"part"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"assignmentConfirmations"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"personId"}},{"kind":"Field","name":{"kind":"Name","value":"state"}}]}},{"kind":"Field","name":{"kind":"Name","value":"teachingLoad"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"planningStatus"}}]}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"ownHours"}},{"kind":"Field","name":{"kind":"Name","value":"instanceCount"}},{"kind":"Field","name":{"kind":"Name","value":"fwpInstanceCount"}},{"kind":"Field","name":{"kind":"Name","value":"fwpHours"}},{"kind":"Field","name":{"kind":"Name","value":"partsWithoutHours"}},{"kind":"Field","name":{"kind":"Name","value":"externalHours"}},{"kind":"Field","name":{"kind":"Name","value":"shares"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"homeProgramme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"instanceCount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"yearlyQuota"}},{"kind":"Field","name":{"kind":"Name","value":"semesterQuota"}},{"kind":"Field","name":{"kind":"Name","value":"balance"}}]}}]}}]} as unknown as DocumentNode<ExportSemesterQuery, ExportSemesterQueryVariables>;
export const MyNotificationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyNotifications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mail"}}]}},{"kind":"Field","name":{"kind":"Name","value":"myNotificationSubscriptions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"targetSet"}},{"kind":"Field","name":{"kind":"Name","value":"delivery"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"homeProgrammeCode"}}]}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"myNotificationSettings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pausedUntil"}}]}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"semesters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"planningSemester"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]} as unknown as DocumentNode<MyNotificationsQuery, MyNotificationsQueryVariables>;
export const SubscribeNotificationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SubscribeNotification"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"NotificationSubscriptionInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"subscribeNotification"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SubscribeNotificationMutation, SubscribeNotificationMutationVariables>;
export const SubscribeRecommendedNotificationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SubscribeRecommendedNotifications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"subscribeRecommendedNotifications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SubscribeRecommendedNotificationsMutation, SubscribeRecommendedNotificationsMutationVariables>;
export const SetNotificationDeliveryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetNotificationDelivery"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"delivery"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"NotificationDelivery"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setNotificationDelivery"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"delivery"},"value":{"kind":"Variable","name":{"kind":"Name","value":"delivery"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"delivery"}}]}}]}}]} as unknown as DocumentNode<SetNotificationDeliveryMutation, SetNotificationDeliveryMutationVariables>;
export const UnsubscribeNotificationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UnsubscribeNotification"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"unsubscribeNotification"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}]}}]} as unknown as DocumentNode<UnsubscribeNotificationMutation, UnsubscribeNotificationMutationVariables>;
export const PauseNotificationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"PauseNotifications"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"until"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Date"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pauseNotifications"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"until"},"value":{"kind":"Variable","name":{"kind":"Name","value":"until"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pausedUntil"}}]}}]}}]} as unknown as DocumentNode<PauseNotificationsMutation, PauseNotificationsMutationVariables>;
export const OwnSubjectGroupsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OwnSubjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"subjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"moduleCount"}},{"kind":"Field","name":{"kind":"Name","value":"leads"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"sortName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"modules"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"homeProgrammeCode"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"mySubjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]} as unknown as DocumentNode<OwnSubjectGroupsQuery, OwnSubjectGroupsQueryVariables>;
export const SetMySubjectGroupsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetMySubjectGroups"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"subjectGroupIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setMySubjectGroups"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"subjectGroupIds"},"value":{"kind":"Variable","name":{"kind":"Name","value":"subjectGroupIds"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]} as unknown as DocumentNode<SetMySubjectGroupsMutation, SetMySubjectGroupsMutationVariables>;
export const OwnCompetencesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OwnCompetences"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mySubjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"modules"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"homeProgrammeCode"}},{"kind":"Field","name":{"kind":"Name","value":"compulsory"}},{"kind":"Field","name":{"kind":"Name","value":"independentWork"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"myCompetences"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"outsideSubjectGroups"}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"compulsory"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"myCompetenceStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"canTeachCompulsory"}}]}},{"kind":"Field","name":{"kind":"Name","value":"myCompetenceTotal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"canTeachCompulsory"}},{"kind":"Field","name":{"kind":"Name","value":"minimum"}}]}}]}}]} as unknown as DocumentNode<OwnCompetencesQuery, OwnCompetencesQueryVariables>;
export const MyCompetencesForSavingDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyCompetencesForSaving"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myCompetences"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]} as unknown as DocumentNode<MyCompetencesForSavingQuery, MyCompetencesForSavingQueryVariables>;
export const SetMyCompetenceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetMyCompetence"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"module"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"level"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CompetenceLevel"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"note"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setMyCompetence"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"moduleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"module"}}},{"kind":"Argument","name":{"kind":"Name","value":"level"},"value":{"kind":"Variable","name":{"kind":"Name","value":"level"}}},{"kind":"Argument","name":{"kind":"Name","value":"note"},"value":{"kind":"Variable","name":{"kind":"Name","value":"note"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SetMyCompetenceMutation, SetMyCompetenceMutationVariables>;
export const WithdrawMyCompetenceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"WithdrawMyCompetence"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"withdrawMyCompetence"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}]}}]} as unknown as DocumentNode<WithdrawMyCompetenceMutation, WithdrawMyCompetenceMutationVariables>;
export const MyRolesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyRoles"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"roles"}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroupsLed"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"mySubjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<MyRolesQuery, MyRolesQueryVariables>;
export const MyTokensDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyTokens"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myTokens"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"lastUsedAt"}},{"kind":"Field","name":{"kind":"Name","value":"revokedAt"}},{"kind":"Field","name":{"kind":"Name","value":"scopes"}},{"kind":"Field","name":{"kind":"Name","value":"fullReach"}}]}}]}}]} as unknown as DocumentNode<MyTokensQuery, MyTokensQueryVariables>;
export const CreatePersonalAccessTokenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreatePersonalAccessToken"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"description"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"expiresInDays"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"scopes"}},"type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ScopeGrantInput"}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"fullReach"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPersonalAccessToken"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"description"},"value":{"kind":"Variable","name":{"kind":"Name","value":"description"}}},{"kind":"Argument","name":{"kind":"Name","value":"expiresInDays"},"value":{"kind":"Variable","name":{"kind":"Name","value":"expiresInDays"}}},{"kind":"Argument","name":{"kind":"Name","value":"scopes"},"value":{"kind":"Variable","name":{"kind":"Name","value":"scopes"}}},{"kind":"Argument","name":{"kind":"Name","value":"fullReach"},"value":{"kind":"Variable","name":{"kind":"Name","value":"fullReach"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"secret"}},{"kind":"Field","name":{"kind":"Name","value":"token"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"lastUsedAt"}},{"kind":"Field","name":{"kind":"Name","value":"revokedAt"}},{"kind":"Field","name":{"kind":"Name","value":"scopes"}},{"kind":"Field","name":{"kind":"Name","value":"fullReach"}}]}}]}}]}}]} as unknown as DocumentNode<CreatePersonalAccessTokenMutation, CreatePersonalAccessTokenMutationVariables>;
export const RevokePersonalAccessTokenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RevokePersonalAccessToken"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"revokePersonalAccessToken"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<RevokePersonalAccessTokenMutation, RevokePersonalAccessTokenMutationVariables>;
export const MyAssignmentsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyAssignments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myAssignments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"part"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"topic"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"delivery"}},{"kind":"Field","name":{"kind":"Name","value":"taughtInEnglish"}},{"kind":"Field","name":{"kind":"Name","value":"cie"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"englishPossible"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"semesters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"assignmentsPublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"assignmentConfirmationDue"}}]}}]}}]} as unknown as DocumentNode<MyAssignmentsQuery, MyAssignmentsQueryVariables>;
export const MyCieOffersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyCieOffers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myWishes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cie"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]} as unknown as DocumentNode<MyCieOffersQuery, MyCieOffersQueryVariables>;
export const MyAssignmentConfirmationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyAssignmentConfirmation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myAssignmentConfirmation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"confirmedAt"}}]}}]}}]} as unknown as DocumentNode<MyAssignmentConfirmationQuery, MyAssignmentConfirmationQueryVariables>;
export const ConfirmMyAssignmentsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ConfirmMyAssignments"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmMyAssignments"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"confirmedAt"}}]}}]}}]} as unknown as DocumentNode<ConfirmMyAssignmentsMutation, ConfirmMyAssignmentsMutationVariables>;
export const SetMyCohortCiEDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetMyCohortCiE"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cie"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setCourseInstanceCiE"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"cie"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cie"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"cie"}}]}}]}}]} as unknown as DocumentNode<SetMyCohortCiEMutation, SetMyCohortCiEMutationVariables>;
export const AnnouncementsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Announcements"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"announcements"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"subject"}},{"kind":"Field","name":{"kind":"Name","value":"body"}},{"kind":"Field","name":{"kind":"Name","value":"bodyHtml"}},{"kind":"Field","name":{"kind":"Name","value":"sentAt"}},{"kind":"Field","name":{"kind":"Name","value":"recipientCount"}},{"kind":"Field","name":{"kind":"Name","value":"sender"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}}]}},{"kind":"Field","name":{"kind":"Name","value":"audience"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"announcementAudiences"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<AnnouncementsQuery, AnnouncementsQueryVariables>;
export const PreviewAnnouncementDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PreviewAnnouncement"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"audience"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AnnouncementAudienceInput"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"subject"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"body"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"previewAnnouncement"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"audience"},"value":{"kind":"Variable","name":{"kind":"Name","value":"audience"}}},{"kind":"Argument","name":{"kind":"Name","value":"subject"},"value":{"kind":"Variable","name":{"kind":"Name","value":"subject"}}},{"kind":"Argument","name":{"kind":"Name","value":"body"},"value":{"kind":"Variable","name":{"kind":"Name","value":"body"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"subject"}},{"kind":"Field","name":{"kind":"Name","value":"html"}},{"kind":"Field","name":{"kind":"Name","value":"recipientCount"}}]}}]}}]} as unknown as DocumentNode<PreviewAnnouncementQuery, PreviewAnnouncementQueryVariables>;
export const SendAnnouncementDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SendAnnouncement"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"audience"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AnnouncementAudienceInput"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"subject"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"body"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sendAnnouncement"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"audience"},"value":{"kind":"Variable","name":{"kind":"Name","value":"audience"}}},{"kind":"Argument","name":{"kind":"Name","value":"subject"},"value":{"kind":"Variable","name":{"kind":"Name","value":"subject"}}},{"kind":"Argument","name":{"kind":"Name","value":"body"},"value":{"kind":"Variable","name":{"kind":"Name","value":"body"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"recipientCount"}}]}}]}}]} as unknown as DocumentNode<SendAnnouncementMutation, SendAnnouncementMutationVariables>;
export const CatalogueDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Catalogue"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ModuleFilter"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"programme"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programmes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"includeUnplanned"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"planningStatus"}},{"kind":"Field","name":{"kind":"Name","value":"degree"}},{"kind":"Field","name":{"kind":"Name","value":"spos"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"version"}},{"kind":"Field","name":{"kind":"Name","value":"primussId"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"modules"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filter"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"zpaId"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"handbookUrl"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"courseType"}},{"kind":"Field","name":{"kind":"Name","value":"frequency"}},{"kind":"Field","name":{"kind":"Name","value":"contactHoursPerWeek"}},{"kind":"Field","name":{"kind":"Name","value":"semesterSpan"}},{"kind":"Field","name":{"kind":"Name","value":"credits"}},{"kind":"Field","name":{"kind":"Name","value":"componentHours"}},{"kind":"Field","name":{"kind":"Name","value":"homeProgramme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}},{"kind":"Field","name":{"kind":"Name","value":"responsible"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"sortName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"components"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dutyStatus"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}]},{"kind":"Field","name":{"kind":"Name","value":"projectBased"}},{"kind":"Field","name":{"kind":"Name","value":"baskets"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}]},{"kind":"Field","name":{"kind":"Name","value":"inCatalogue"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}]}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}},{"kind":"Field","name":{"kind":"Name","value":"modulesWithoutSubjectGroup"}},{"kind":"Field","name":{"kind":"Name","value":"me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"subjectGroupsLed"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}}]} as unknown as DocumentNode<CatalogueQuery, CatalogueQueryVariables>;
export const SetModulesSubjectGroupDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetModulesSubjectGroup"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"moduleIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"subjectGroup"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setModulesSubjectGroup"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"moduleIds"},"value":{"kind":"Variable","name":{"kind":"Name","value":"moduleIds"}}},{"kind":"Argument","name":{"kind":"Name","value":"subjectGroup"},"value":{"kind":"Variable","name":{"kind":"Name","value":"subjectGroup"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"modulesAssigned"}},{"kind":"Field","name":{"kind":"Name","value":"modulesWithoutSubjectGroup"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<SetModulesSubjectGroupMutation, SetModulesSubjectGroupMutationVariables>;
export const ModuleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Module"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myNotificationSubscriptions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"targetSet"}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"homeProgrammeCode"}}]}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"roles"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroupsLed"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"projectBased"}},{"kind":"Field","name":{"kind":"Name","value":"zpaId"}},{"kind":"Field","name":{"kind":"Name","value":"handbookUrl"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"official"}},{"kind":"Field","name":{"kind":"Name","value":"retiredAt"}},{"kind":"Field","name":{"kind":"Name","value":"courseType"}},{"kind":"Field","name":{"kind":"Name","value":"frequency"}},{"kind":"Field","name":{"kind":"Name","value":"contactHoursPerWeek"}},{"kind":"Field","name":{"kind":"Name","value":"semesterSpan"}},{"kind":"Field","name":{"kind":"Name","value":"contactHoursPerSemester"}},{"kind":"Field","name":{"kind":"Name","value":"credits"}},{"kind":"Field","name":{"kind":"Name","value":"componentHours"}},{"kind":"Field","name":{"kind":"Name","value":"homeProgramme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}},{"kind":"Field","name":{"kind":"Name","value":"responsible"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"sortName"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"isProfessor"}},{"kind":"Field","name":{"kind":"Name","value":"isLecturerOnContract"}},{"kind":"Field","name":{"kind":"Name","value":"isHonoraryProfessor"}},{"kind":"Field","name":{"kind":"Name","value":"isStaff"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"faculty"}},{"kind":"Field","name":{"kind":"Name","value":"lastSemester"}},{"kind":"Field","name":{"kind":"Name","value":"isUser"}}]}},{"kind":"Field","name":{"kind":"Name","value":"components"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"position"}}]}},{"kind":"Field","name":{"kind":"Name","value":"splitIsEstimated"}},{"kind":"Field","name":{"kind":"Name","value":"proposedComponents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}},{"kind":"Field","name":{"kind":"Name","value":"offerings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"isDuty"}},{"kind":"Field","name":{"kind":"Name","value":"moduleCodes"}},{"kind":"Field","name":{"kind":"Name","value":"focuses"}},{"kind":"Field","name":{"kind":"Name","value":"minProgrammeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"spo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"version"}},{"kind":"Field","name":{"kind":"Name","value":"validFrom"}},{"kind":"Field","name":{"kind":"Name","value":"primussId"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ModuleQuery, ModuleQueryVariables>;
export const SetModuleSubjectGroupDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetModuleSubjectGroup"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"moduleIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"subjectGroup"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setModulesSubjectGroup"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"moduleIds"},"value":{"kind":"Variable","name":{"kind":"Name","value":"moduleIds"}}},{"kind":"Argument","name":{"kind":"Name","value":"subjectGroup"},"value":{"kind":"Variable","name":{"kind":"Name","value":"subjectGroup"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"modulesAssigned"}},{"kind":"Field","name":{"kind":"Name","value":"modulesWithoutSubjectGroup"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<SetModuleSubjectGroupMutation, SetModuleSubjectGroupMutationVariables>;
export const SetModuleProjectBasedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetModuleProjectBased"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"moduleId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"projectBased"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setModuleProjectBased"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"moduleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"moduleId"}}},{"kind":"Argument","name":{"kind":"Name","value":"projectBased"},"value":{"kind":"Variable","name":{"kind":"Name","value":"projectBased"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"projectBased"}}]}}]}}]} as unknown as DocumentNode<SetModuleProjectBasedMutation, SetModuleProjectBasedMutationVariables>;
export const SetModuleSemesterSpanDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetModuleSemesterSpan"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"moduleId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semesters"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setModuleSemesterSpan"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"moduleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"moduleId"}}},{"kind":"Argument","name":{"kind":"Name","value":"semesters"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semesters"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"semesterSpan"}}]}}]}}]} as unknown as DocumentNode<SetModuleSemesterSpanMutation, SetModuleSemesterSpanMutationVariables>;
export const SetModuleComponentsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetModuleComponents"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"moduleId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"components"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ModuleComponentInput"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setModuleComponents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"moduleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"moduleId"}}},{"kind":"Argument","name":{"kind":"Name","value":"components"},"value":{"kind":"Variable","name":{"kind":"Name","value":"components"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"componentHours"}},{"kind":"Field","name":{"kind":"Name","value":"components"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}}]}}]}}]} as unknown as DocumentNode<SetModuleComponentsMutation, SetModuleComponentsMutationVariables>;
export const StoredLocalModuleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"StoredLocalModule"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"module"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"courseType"}},{"kind":"Field","name":{"kind":"Name","value":"frequency"}},{"kind":"Field","name":{"kind":"Name","value":"contactHoursPerWeek"}},{"kind":"Field","name":{"kind":"Name","value":"credits"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"homeProgramme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"components"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}}]}}]}}]} as unknown as DocumentNode<StoredLocalModuleQuery, StoredLocalModuleQueryVariables>;
export const ChangeLocalModuleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ChangeLocalModule"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LocalModuleInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"changeLocalModule"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}}]}}]} as unknown as DocumentNode<ChangeLocalModuleMutation, ChangeLocalModuleMutationVariables>;
export const ModuleBellOnDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ModuleBellOn"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"NotificationSubscriptionInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"subscribeNotification"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<ModuleBellOnMutation, ModuleBellOnMutationVariables>;
export const ModuleBellOffDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ModuleBellOff"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"unsubscribeNotification"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}]}}]} as unknown as DocumentNode<ModuleBellOffMutation, ModuleBellOffMutationVariables>;
export const SemestersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Semesters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"semesters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"demandRelease"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"released"}},{"kind":"Field","name":{"kind":"Name","value":"planned"}}]}},{"kind":"Field","name":{"kind":"Name","value":"wishRounds"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"closed"}},{"kind":"Field","name":{"kind":"Name","value":"groups"}}]}},{"kind":"Field","name":{"kind":"Name","value":"isPlanningSemester"}},{"kind":"Field","name":{"kind":"Name","value":"reachablePhases"}},{"kind":"Field","name":{"kind":"Name","value":"wishesPublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"desiredHoursFrozenAt"}},{"kind":"Field","name":{"kind":"Name","value":"desiredHoursPublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"assignmentConfirmationDue"}}]}}]}}]} as unknown as DocumentNode<SemestersQuery, SemestersQueryVariables>;
export const SetAssignmentConfirmationDueDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetAssignmentConfirmationDue"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"due"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Date"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setAssignmentConfirmationDue"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}},{"kind":"Argument","name":{"kind":"Name","value":"due"},"value":{"kind":"Variable","name":{"kind":"Name","value":"due"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"assignmentConfirmationDue"}}]}}]}}]} as unknown as DocumentNode<SetAssignmentConfirmationDueMutation, SetAssignmentConfirmationDueMutationVariables>;
export const AdvanceSemesterPhaseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AdvanceSemesterPhase"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"to"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Phase"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"advanceSemesterPhase"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}},{"kind":"Argument","name":{"kind":"Name","value":"to"},"value":{"kind":"Variable","name":{"kind":"Name","value":"to"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}}]}}]}}]} as unknown as DocumentNode<AdvanceSemesterPhaseMutation, AdvanceSemesterPhaseMutationVariables>;
export const SetPlanningSemesterDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetPlanningSemester"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setPlanningSemester"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"isPlanningSemester"}}]}}]}}]} as unknown as DocumentNode<SetPlanningSemesterMutation, SetPlanningSemesterMutationVariables>;
export const PublishWishesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"PublishWishes"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"publishWishes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"wishesPublishedAt"}}]}}]}}]} as unknown as DocumentNode<PublishWishesMutation, PublishWishesMutationVariables>;
export const FreezeDesiredHoursDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"FreezeDesiredHours"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"freezeDesiredHours"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"desiredHoursFrozenAt"}}]}}]}}]} as unknown as DocumentNode<FreezeDesiredHoursMutation, FreezeDesiredHoursMutationVariables>;
export const PublishDesiredHoursDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"PublishDesiredHours"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"publishDesiredHours"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"desiredHoursPublishedAt"}}]}}]}}]} as unknown as DocumentNode<PublishDesiredHoursMutation, PublishDesiredHoursMutationVariables>;
export const ControllingSemestersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ControllingSemesters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"semesters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"isPlanningSemester"}}]}},{"kind":"Field","name":{"kind":"Name","value":"planningSemester"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]} as unknown as DocumentNode<ControllingSemestersQuery, ControllingSemestersQueryVariables>;
export const ControllingLoadDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ControllingLoad"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"teachingLoad"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"planningStatus"}}]}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"ownHours"}},{"kind":"Field","name":{"kind":"Name","value":"instanceCount"}},{"kind":"Field","name":{"kind":"Name","value":"fwpInstanceCount"}},{"kind":"Field","name":{"kind":"Name","value":"fwpHours"}},{"kind":"Field","name":{"kind":"Name","value":"partsWithoutHours"}},{"kind":"Field","name":{"kind":"Name","value":"externalHours"}},{"kind":"Field","name":{"kind":"Name","value":"contractLecturerHours"}},{"kind":"Field","name":{"kind":"Name","value":"shares"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"homeProgramme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"instanceCount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"yearlyQuota"}},{"kind":"Field","name":{"kind":"Name","value":"semesterQuota"}},{"kind":"Field","name":{"kind":"Name","value":"balance"}}]}}]}}]} as unknown as DocumentNode<ControllingLoadQuery, ControllingLoadQueryVariables>;
export const ControllingImportsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ControllingImports"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"programme"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"courseInstances"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}},{"kind":"Argument","name":{"kind":"Name","value":"foreignHome"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"coveredBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"zpaId"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"homeProgramme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dutyStatus"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}]}]}}]}}]}}]} as unknown as DocumentNode<ControllingImportsQuery, ControllingImportsQueryVariables>;
export const ControllingBasketsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ControllingBaskets"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"programme"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"courseInstances"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"coveredBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"zpaId"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"dutyStatus"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}]},{"kind":"Field","name":{"kind":"Name","value":"baskets"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}]}]}}]}}]}}]} as unknown as DocumentNode<ControllingBasketsQuery, ControllingBasketsQueryVariables>;
export const ControllingStudyYearDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ControllingStudyYear"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"studyYear"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"studyYearLoad"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"studyYear"},"value":{"kind":"Variable","name":{"kind":"Name","value":"studyYear"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"planningStatus"}}]}},{"kind":"Field","name":{"kind":"Name","value":"yearlyQuota"}},{"kind":"Field","name":{"kind":"Name","value":"winterHours"}},{"kind":"Field","name":{"kind":"Name","value":"summerHours"}},{"kind":"Field","name":{"kind":"Name","value":"remaining"}},{"kind":"Field","name":{"kind":"Name","value":"partsWithoutHours"}}]}},{"kind":"Field","name":{"kind":"Name","value":"reviewCompletions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}}]} as unknown as DocumentNode<ControllingStudyYearQuery, ControllingStudyYearQueryVariables>;
export const ControllingProgrammesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ControllingProgrammes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}}]} as unknown as DocumentNode<ControllingProgrammesQuery, ControllingProgrammesQueryVariables>;
export const BigCourseChoicesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BigCourseChoices"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"semesters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"planningSemester"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<BigCourseChoicesQuery, BigCourseChoicesQueryVariables>;
export const BigCourseOverviewDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BigCourseOverview"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"studyYear"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"term"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Term"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bigCourseOverview"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"studyYear"},"value":{"kind":"Variable","name":{"kind":"Name","value":"studyYear"}}},{"kind":"Argument","name":{"kind":"Name","value":"term"},"value":{"kind":"Variable","name":{"kind":"Name","value":"term"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"studyYear"}},{"kind":"Field","name":{"kind":"Name","value":"term"}},{"kind":"Field","name":{"kind":"Name","value":"provisional"}},{"kind":"Field","name":{"kind":"Name","value":"winterPlanned"}},{"kind":"Field","name":{"kind":"Name","value":"summerPlanned"}},{"kind":"Field","name":{"kind":"Name","value":"rows"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"professor"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"personId"}},{"kind":"Field","name":{"kind":"Name","value":"teacherId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"winterHours"}},{"kind":"Field","name":{"kind":"Name","value":"summerHours"}},{"kind":"Field","name":{"kind":"Name","value":"averageHours"}},{"kind":"Field","name":{"kind":"Name","value":"target"}},{"kind":"Field","name":{"kind":"Name","value":"actual"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"courses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"moduleId"}},{"kind":"Field","name":{"kind":"Name","value":"moduleName"}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"reason"}}]}}]}}]}}]}}]} as unknown as DocumentNode<BigCourseOverviewQuery, BigCourseOverviewQueryVariables>;
export const DiagnoseAccessDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"DiagnoseAccess"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"mail"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"diagnoseAccess"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"mail"},"value":{"kind":"Variable","name":{"kind":"Name","value":"mail"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"person"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"roles"}}]}},{"kind":"Field","name":{"kind":"Name","value":"grants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"role"}},{"kind":"Field","name":{"kind":"Name","value":"grantedAt"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"grantedBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"decisions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rule"}},{"kind":"Field","name":{"kind":"Name","value":"allowed"}},{"kind":"Field","name":{"kind":"Name","value":"reason"}}]}}]}}]}}]} as unknown as DocumentNode<DiagnoseAccessQuery, DiagnoseAccessQueryVariables>;
export const SubjectGroupsAdministrationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"SubjectGroupsAdministration"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"subjectGroups"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"includeInactive"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"moduleCount"}},{"kind":"Field","name":{"kind":"Name","value":"leads"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"members"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroupsWithoutLead"}},{"kind":"Field","name":{"kind":"Name","value":"modulesWithoutSubjectGroup"}}]}}]} as unknown as DocumentNode<SubjectGroupsAdministrationQuery, SubjectGroupsAdministrationQueryVariables>;
export const SubjectGroupCandidatesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"SubjectGroupCandidates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"people"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"sortName"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"roles"}}]}}]}}]} as unknown as DocumentNode<SubjectGroupCandidatesQuery, SubjectGroupCandidatesQueryVariables>;
export const CreateSubjectGroupDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateSubjectGroup"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createSubjectGroup"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]} as unknown as DocumentNode<CreateSubjectGroupMutation, CreateSubjectGroupMutationVariables>;
export const RenameSubjectGroupDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RenameSubjectGroup"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"renameSubjectGroup"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<RenameSubjectGroupMutation, RenameSubjectGroupMutationVariables>;
export const SetSubjectGroupActiveDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetSubjectGroupActive"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"active"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setSubjectGroupActive"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"active"},"value":{"kind":"Variable","name":{"kind":"Name","value":"active"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}}]}}]} as unknown as DocumentNode<SetSubjectGroupActiveMutation, SetSubjectGroupActiveMutationVariables>;
export const SetSubjectGroupLeadsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetSubjectGroupLeads"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"personIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setSubjectGroupLeads"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"personIds"},"value":{"kind":"Variable","name":{"kind":"Name","value":"personIds"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"leads"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]} as unknown as DocumentNode<SetSubjectGroupLeadsMutation, SetSubjectGroupLeadsMutationVariables>;
export const SetSubjectGroupMembersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetSubjectGroupMembers"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"personIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setSubjectGroupMembers"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"personIds"},"value":{"kind":"Variable","name":{"kind":"Name","value":"personIds"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"members"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]} as unknown as DocumentNode<SetSubjectGroupMembersMutation, SetSubjectGroupMembersMutationVariables>;
export const TeacherAccountsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TeacherAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"teacherAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"teacher"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"sortName"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"isProfessor"}},{"kind":"Field","name":{"kind":"Name","value":"isLecturerOnContract"}},{"kind":"Field","name":{"kind":"Name","value":"isHonoraryProfessor"}},{"kind":"Field","name":{"kind":"Name","value":"isStaff"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"faculty"}}]}},{"kind":"Field","name":{"kind":"Name","value":"account"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"roles"}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"partnerProgrammes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}}]}}]} as unknown as DocumentNode<TeacherAccountsQuery, TeacherAccountsQueryVariables>;
export const PeopleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"People"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"search"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"includeInactive"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"people"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"search"},"value":{"kind":"Variable","name":{"kind":"Name","value":"search"}}},{"kind":"Argument","name":{"kind":"Name","value":"includeInactive"},"value":{"kind":"Variable","name":{"kind":"Name","value":"includeInactive"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"sortName"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"roles"}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"partnerProgrammes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}}]}}]} as unknown as DocumentNode<PeopleQuery, PeopleQueryVariables>;
export const CreatePersonDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreatePerson"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"mail"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPerson"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"mail"},"value":{"kind":"Variable","name":{"kind":"Name","value":"mail"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}}]}}]}}]} as unknown as DocumentNode<CreatePersonMutation, CreatePersonMutationVariables>;
export const SetPersonRolesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetPersonRoles"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"roles"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Role"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"expiresAt"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Time"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setPersonRoles"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"roles"},"value":{"kind":"Variable","name":{"kind":"Name","value":"roles"}}},{"kind":"Argument","name":{"kind":"Name","value":"expiresAt"},"value":{"kind":"Variable","name":{"kind":"Name","value":"expiresAt"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"roles"}}]}}]}}]} as unknown as DocumentNode<SetPersonRolesMutation, SetPersonRolesMutationVariables>;
export const SetPersonProgrammesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetPersonProgrammes"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"programmes"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"role"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Role"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setPersonProgrammes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"programmes"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programmes"}}},{"kind":"Argument","name":{"kind":"Name","value":"role"},"value":{"kind":"Variable","name":{"kind":"Name","value":"role"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"partnerProgrammes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}}]} as unknown as DocumentNode<SetPersonProgrammesMutation, SetPersonProgrammesMutationVariables>;
export const SetPersonActiveDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetPersonActive"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"active"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setPersonActive"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"active"},"value":{"kind":"Variable","name":{"kind":"Name","value":"active"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SetPersonActiveMutation, SetPersonActiveMutationVariables>;
export const SetTeacherAdmittedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetTeacherAdmitted"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"teacherId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"admitted"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setTeacherAdmitted"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"teacherId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"teacherId"}}},{"kind":"Argument","name":{"kind":"Name","value":"admitted"},"value":{"kind":"Variable","name":{"kind":"Name","value":"admitted"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"teacher"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"account"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"roles"}}]}}]}}]}}]} as unknown as DocumentNode<SetTeacherAdmittedMutation, SetTeacherAdmittedMutationVariables>;
export const AllProgrammesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AllProgrammes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programmes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"includeUnplanned"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"planningStatus"}},{"kind":"Field","name":{"kind":"Name","value":"degree"}},{"kind":"Field","name":{"kind":"Name","value":"spos"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"version"}}]}}]}}]}}]} as unknown as DocumentNode<AllProgrammesQuery, AllProgrammesQueryVariables>;
export const ProgrammeQuotasDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ProgrammeQuotas"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"studyYear"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programmeQuotas"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"studyYear"},"value":{"kind":"Variable","name":{"kind":"Name","value":"studyYear"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}}]}}]} as unknown as DocumentNode<ProgrammeQuotasQuery, ProgrammeQuotasQueryVariables>;
export const QuotaPlanningSemesterDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"QuotaPlanningSemester"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"planningSemester"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]} as unknown as DocumentNode<QuotaPlanningSemesterQuery, QuotaPlanningSemesterQueryVariables>;
export const SetProgrammeQuotaDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetProgrammeQuota"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"programme"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"studyYear"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"teachingHours"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setProgrammeQuota"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}},{"kind":"Argument","name":{"kind":"Name","value":"studyYear"},"value":{"kind":"Variable","name":{"kind":"Name","value":"studyYear"}}},{"kind":"Argument","name":{"kind":"Name","value":"teachingHours"},"value":{"kind":"Variable","name":{"kind":"Name","value":"teachingHours"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}}]}}]} as unknown as DocumentNode<SetProgrammeQuotaMutation, SetProgrammeQuotaMutationVariables>;
export const SetProgrammePlanningStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetProgrammePlanningStatus"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"status"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ProgrammeStatus"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setProgrammePlanningStatus"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}},{"kind":"Argument","name":{"kind":"Name","value":"status"},"value":{"kind":"Variable","name":{"kind":"Name","value":"status"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"planningStatus"}}]}}]}}]} as unknown as DocumentNode<SetProgrammePlanningStatusMutation, SetProgrammePlanningStatusMutationVariables>;
export const SetProgrammeDegreeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetProgrammeDegree"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"degree"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Degree"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setProgrammeDegree"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}},{"kind":"Argument","name":{"kind":"Name","value":"degree"},"value":{"kind":"Variable","name":{"kind":"Name","value":"degree"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"degree"}}]}}]}}]} as unknown as DocumentNode<SetProgrammeDegreeMutation, SetProgrammeDegreeMutationVariables>;
export const ServiceAccountsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ServiceAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"serviceAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"tokens"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"lastUsedAt"}},{"kind":"Field","name":{"kind":"Name","value":"revokedAt"}},{"kind":"Field","name":{"kind":"Name","value":"scopes"}},{"kind":"Field","name":{"kind":"Name","value":"fullReach"}}]}}]}}]}}]} as unknown as DocumentNode<ServiceAccountsQuery, ServiceAccountsQueryVariables>;
export const CreateServiceAccountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateServiceAccount"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createServiceAccount"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<CreateServiceAccountMutation, CreateServiceAccountMutationVariables>;
export const CreateServiceAccountTokenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateServiceAccountToken"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"account"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"description"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"expiresInDays"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createServiceAccountToken"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"account"},"value":{"kind":"Variable","name":{"kind":"Name","value":"account"}}},{"kind":"Argument","name":{"kind":"Name","value":"description"},"value":{"kind":"Variable","name":{"kind":"Name","value":"description"}}},{"kind":"Argument","name":{"kind":"Name","value":"expiresInDays"},"value":{"kind":"Variable","name":{"kind":"Name","value":"expiresInDays"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"secret"}},{"kind":"Field","name":{"kind":"Name","value":"token"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"description"}}]}}]}}]}}]} as unknown as DocumentNode<CreateServiceAccountTokenMutation, CreateServiceAccountTokenMutationVariables>;
export const SetServiceAccountActiveDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetServiceAccountActive"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"active"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setServiceAccountActive"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"active"},"value":{"kind":"Variable","name":{"kind":"Name","value":"active"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}}]}}]} as unknown as DocumentNode<SetServiceAccountActiveMutation, SetServiceAccountActiveMutationVariables>;
export const RevokeServiceAccountTokenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RevokeServiceAccountToken"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"revokeServiceAccountToken"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<RevokeServiceAccountTokenMutation, RevokeServiceAccountTokenMutationVariables>;
export const ZpaSyncRunsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ZpaSyncRuns"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"zpaSyncRuns"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"20"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"trigger"}},{"kind":"Field","name":{"kind":"Name","value":"startedBy"}},{"kind":"Field","name":{"kind":"Name","value":"startedAt"}},{"kind":"Field","name":{"kind":"Name","value":"finishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"fetched"}},{"kind":"Field","name":{"kind":"Name","value":"appeared"}},{"kind":"Field","name":{"kind":"Name","value":"changed"}},{"kind":"Field","name":{"kind":"Name","value":"disappeared"}},{"kind":"Field","name":{"kind":"Name","value":"error"}},{"kind":"Field","name":{"kind":"Name","value":"kinds"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"fetched"}},{"kind":"Field","name":{"kind":"Name","value":"error"}}]}},{"kind":"Field","name":{"kind":"Name","value":"projection"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"modulesAdded"}},{"kind":"Field","name":{"kind":"Name","value":"addedModules"}}]}}]}}]}}]} as unknown as DocumentNode<ZpaSyncRunsQuery, ZpaSyncRunsQueryVariables>;
export const ZpaChangesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ZpaChanges"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"runId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"zpaChanges"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"runId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"runId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"zpaId"}},{"kind":"Field","name":{"kind":"Name","value":"label"}},{"kind":"Field","name":{"kind":"Name","value":"change"}},{"kind":"Field","name":{"kind":"Name","value":"changedKeys"}},{"kind":"Field","name":{"kind":"Name","value":"detectedAt"}}]}}]}}]} as unknown as DocumentNode<ZpaChangesQuery, ZpaChangesQueryVariables>;
export const ZpaCatalogueProjectionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ZpaCatalogueProjections"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"zpaCatalogueProjections"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"10"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"runId"}},{"kind":"Field","name":{"kind":"Name","value":"startedAt"}},{"kind":"Field","name":{"kind":"Name","value":"finishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"programmesWritten"}},{"kind":"Field","name":{"kind":"Name","value":"modulesWritten"}},{"kind":"Field","name":{"kind":"Name","value":"modulesAdded"}},{"kind":"Field","name":{"kind":"Name","value":"addedModules"}},{"kind":"Field","name":{"kind":"Name","value":"offeringsWritten"}},{"kind":"Field","name":{"kind":"Name","value":"offeringsRemoved"}},{"kind":"Field","name":{"kind":"Name","value":"error"}},{"kind":"Field","name":{"kind":"Name","value":"notes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"finding"}},{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"sample"}}]}}]}}]}}]} as unknown as DocumentNode<ZpaCatalogueProjectionsQuery, ZpaCatalogueProjectionsQueryVariables>;
export const ProjectZpaCatalogueDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ProjectZpaCatalogue"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"projectZpaCatalogue"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"status"}}]}}]}}]} as unknown as DocumentNode<ProjectZpaCatalogueMutation, ProjectZpaCatalogueMutationVariables>;
export const SyncZpaNowDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SyncZpaNow"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"syncZpaNow"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"status"}}]}}]}}]} as unknown as DocumentNode<SyncZpaNowMutation, SyncZpaNowMutationVariables>;
export const AccessLogDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AccessLog"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"AccessLogFilter"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"before"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accessLog"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filter"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"before"},"value":{"kind":"Variable","name":{"kind":"Name","value":"before"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"at"}},{"kind":"Field","name":{"kind":"Name","value":"personId"}},{"kind":"Field","name":{"kind":"Name","value":"personName"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"door"}},{"kind":"Field","name":{"kind":"Name","value":"tokenId"}},{"kind":"Field","name":{"kind":"Name","value":"roles"}},{"kind":"Field","name":{"kind":"Name","value":"narrowedFrom"}},{"kind":"Field","name":{"kind":"Name","value":"operation"}},{"kind":"Field","name":{"kind":"Name","value":"fields"}},{"kind":"Field","name":{"kind":"Name","value":"mutation"}},{"kind":"Field","name":{"kind":"Name","value":"outcome"}},{"kind":"Field","name":{"kind":"Name","value":"errorCode"}},{"kind":"Field","name":{"kind":"Name","value":"durationMs"}},{"kind":"Field","name":{"kind":"Name","value":"sourceIp"}}]}}]}}]} as unknown as DocumentNode<AccessLogQuery, AccessLogQueryVariables>;
export const AccessSummaryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AccessSummary"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"from"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Time"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"until"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Time"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accessSummary"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"from"},"value":{"kind":"Variable","name":{"kind":"Name","value":"from"}}},{"kind":"Argument","name":{"kind":"Name","value":"until"},"value":{"kind":"Variable","name":{"kind":"Name","value":"until"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"from"}},{"kind":"Field","name":{"kind":"Name","value":"until"}},{"kind":"Field","name":{"kind":"Name","value":"counts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"interactive"}},{"kind":"Field","name":{"kind":"Name","value":"token"}},{"kind":"Field","name":{"kind":"Name","value":"mutations"}},{"kind":"Field","name":{"kind":"Name","value":"errors"}},{"kind":"Field","name":{"kind":"Name","value":"refusedAuth"}},{"kind":"Field","name":{"kind":"Name","value":"refusedScope"}},{"kind":"Field","name":{"kind":"Name","value":"refusedInteractive"}},{"kind":"Field","name":{"kind":"Name","value":"people"}}]}},{"kind":"Field","name":{"kind":"Name","value":"roles"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"role"}},{"kind":"Field","name":{"kind":"Name","value":"operations"}}]}},{"kind":"Field","name":{"kind":"Name","value":"refused"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"tokenId"}},{"kind":"Field","name":{"kind":"Name","value":"reason"}},{"kind":"Field","name":{"kind":"Name","value":"door"}},{"kind":"Field","name":{"kind":"Name","value":"attempts"}},{"kind":"Field","name":{"kind":"Name","value":"lastAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"mutations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"field"}},{"kind":"Field","name":{"kind":"Name","value":"calls"}},{"kind":"Field","name":{"kind":"Name","value":"lastAt"}}]}}]}}]}}]} as unknown as DocumentNode<AccessSummaryQuery, AccessSummaryQueryVariables>;
export const WishScreenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"WishScreen"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"planningSemester"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"semesters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"isPlanningSemester"}}]}},{"kind":"Field","name":{"kind":"Name","value":"semester"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"wishesPublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"assignmentsPublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"desiredHoursFrozenAt"}},{"kind":"Field","name":{"kind":"Name","value":"desiredHoursPublishedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"mySubjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"courseInstances"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"delivery"}},{"kind":"Field","name":{"kind":"Name","value":"taughtInEnglish"}},{"kind":"Field","name":{"kind":"Name","value":"cie"}},{"kind":"Field","name":{"kind":"Name","value":"topic"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"englishPossible"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"parts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"sharedAcrossTracks"}},{"kind":"Field","name":{"kind":"Name","value":"dividedFrom"}},{"kind":"Field","name":{"kind":"Name","value":"taughtBy"}}]}},{"kind":"Field","name":{"kind":"Name","value":"coveredBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"covers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"myWishes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"priority"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"cie"}},{"kind":"Field","name":{"kind":"Name","value":"shareHours"}},{"kind":"Field","name":{"kind":"Name","value":"trackLimit"}},{"kind":"Field","name":{"kind":"Name","value":"person"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"topic"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"wishes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"priority"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"cie"}},{"kind":"Field","name":{"kind":"Name","value":"shareHours"}},{"kind":"Field","name":{"kind":"Name","value":"trackLimit"}},{"kind":"Field","name":{"kind":"Name","value":"person"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"topic"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"wishWindows"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"open"}},{"kind":"Field","name":{"kind":"Name","value":"wishesPublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"myDesiredTeachingHours"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"minHours"}},{"kind":"Field","name":{"kind":"Name","value":"maxHours"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"correctedBy"}}]}},{"kind":"Field","name":{"kind":"Name","value":"assignedTeachingHours"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"bySubjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hours"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"person"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"demandCompletions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"completedAt"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroupsLed"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}}]} as unknown as DocumentNode<WishScreenQuery, WishScreenQueryVariables>;
export const MyWishesForSavingDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyWishesForSaving"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myWishes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"priority"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"cie"}},{"kind":"Field","name":{"kind":"Name","value":"shareHours"}},{"kind":"Field","name":{"kind":"Name","value":"trackLimit"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]} as unknown as DocumentNode<MyWishesForSavingQuery, MyWishesForSavingQueryVariables>;
export const SetWishDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetWish"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"instance"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"priority"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"WishPriority"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"note"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cie"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"share"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setWish"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"courseInstanceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"instance"}}},{"kind":"Argument","name":{"kind":"Name","value":"priority"},"value":{"kind":"Variable","name":{"kind":"Name","value":"priority"}}},{"kind":"Argument","name":{"kind":"Name","value":"note"},"value":{"kind":"Variable","name":{"kind":"Name","value":"note"}}},{"kind":"Argument","name":{"kind":"Name","value":"cie"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cie"}}},{"kind":"Argument","name":{"kind":"Name","value":"shareHours"},"value":{"kind":"Variable","name":{"kind":"Name","value":"share"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"priority"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"cie"}},{"kind":"Field","name":{"kind":"Name","value":"shareHours"}}]}}]}}]} as unknown as DocumentNode<SetWishMutation, SetWishMutationVariables>;
export const SetDesiredHoursDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetDesiredHours"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"minHours"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"maxHours"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"note"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setDesiredTeachingHours"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"minHours"},"value":{"kind":"Variable","name":{"kind":"Name","value":"minHours"}}},{"kind":"Argument","name":{"kind":"Name","value":"maxHours"},"value":{"kind":"Variable","name":{"kind":"Name","value":"maxHours"}}},{"kind":"Argument","name":{"kind":"Name","value":"note"},"value":{"kind":"Variable","name":{"kind":"Name","value":"note"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"minHours"}},{"kind":"Field","name":{"kind":"Name","value":"maxHours"}}]}}]}}]} as unknown as DocumentNode<SetDesiredHoursMutation, SetDesiredHoursMutationVariables>;
export const SetWishTrackLimitDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetWishTrackLimit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"instance"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"maxTracks"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setWishTrackLimit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"courseInstanceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"instance"}}},{"kind":"Argument","name":{"kind":"Name","value":"maxTracks"},"value":{"kind":"Variable","name":{"kind":"Name","value":"maxTracks"}}}]}]}}]} as unknown as DocumentNode<SetWishTrackLimitMutation, SetWishTrackLimitMutationVariables>;
export const WithdrawWishDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"WithdrawWish"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"withdrawWish"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}]}}]} as unknown as DocumentNode<WithdrawWishMutation, WithdrawWishMutationVariables>;
export const DesiredHoursOverviewDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"DesiredHoursOverview"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"planningSemester"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"semesters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"isPlanningSemester"}}]}},{"kind":"Field","name":{"kind":"Name","value":"semester"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"assignmentsPublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"desiredHoursFrozenAt"}},{"kind":"Field","name":{"kind":"Name","value":"desiredHoursPublishedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"desiredHoursOverview"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"person"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"sortName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"stated"}},{"kind":"Field","name":{"kind":"Name","value":"minHours"}},{"kind":"Field","name":{"kind":"Name","value":"maxHours"}},{"kind":"Field","name":{"kind":"Name","value":"assignedLoad"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"bySubjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hours"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<DesiredHoursOverviewQuery, DesiredHoursOverviewQueryVariables>;
export const CorrectDesiredHoursDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CorrectDesiredHours"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"person"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"minHours"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"maxHours"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"correctDesiredTeachingHours"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"person"},"value":{"kind":"Variable","name":{"kind":"Name","value":"person"}}},{"kind":"Argument","name":{"kind":"Name","value":"minHours"},"value":{"kind":"Variable","name":{"kind":"Name","value":"minHours"}}},{"kind":"Argument","name":{"kind":"Name","value":"maxHours"},"value":{"kind":"Variable","name":{"kind":"Name","value":"maxHours"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"minHours"}},{"kind":"Field","name":{"kind":"Name","value":"maxHours"}}]}}]}}]} as unknown as DocumentNode<CorrectDesiredHoursMutation, CorrectDesiredHoursMutationVariables>;
export const AdvanceWishScreenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AdvanceWishScreen"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"programme"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withProgramme"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"mySubjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"modules"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}]}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withProgramme"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"independentWork"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"myAdvanceWishes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"priority"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"maxTracks"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"convertedAt"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<AdvanceWishScreenQuery, AdvanceWishScreenQueryVariables>;
export const SetAdvanceWishDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetAdvanceWish"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"module"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"programme"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"priority"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"WishPriority"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"note"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"maxTracks"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setAdvanceWish"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"module"},"value":{"kind":"Variable","name":{"kind":"Name","value":"module"}}},{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}},{"kind":"Argument","name":{"kind":"Name","value":"priority"},"value":{"kind":"Variable","name":{"kind":"Name","value":"priority"}}},{"kind":"Argument","name":{"kind":"Name","value":"note"},"value":{"kind":"Variable","name":{"kind":"Name","value":"note"}}},{"kind":"Argument","name":{"kind":"Name","value":"maxTracks"},"value":{"kind":"Variable","name":{"kind":"Name","value":"maxTracks"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SetAdvanceWishMutation, SetAdvanceWishMutationVariables>;
export const WithdrawAdvanceWishDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"WithdrawAdvanceWish"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"withdrawAdvanceWish"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}]}}]} as unknown as DocumentNode<WithdrawAdvanceWishMutation, WithdrawAdvanceWishMutationVariables>;
export const AssignmentScreenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AssignmentScreen"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"group"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withGroup"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"search"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withSearch"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withProgramme"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"planningSemester"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"semesters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"isPlanningSemester"}}]}},{"kind":"Field","name":{"kind":"Name","value":"semester"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"wishesPublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"assignmentsPublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"assignmentConfirmationDue"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"mySubjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"courseInstances"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"delivery"}},{"kind":"Field","name":{"kind":"Name","value":"taughtInEnglish"}},{"kind":"Field","name":{"kind":"Name","value":"taughtInEnglishOverridden"}},{"kind":"Field","name":{"kind":"Name","value":"cie"}},{"kind":"Field","name":{"kind":"Name","value":"topic"}},{"kind":"Field","name":{"kind":"Name","value":"baskets"}},{"kind":"Field","name":{"kind":"Name","value":"dutyStatus"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"degree"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"projectBased"}},{"kind":"Field","name":{"kind":"Name","value":"englishPossible"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"parts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"sharedAcrossTracks"}},{"kind":"Field","name":{"kind":"Name","value":"dividedFrom"}},{"kind":"Field","name":{"kind":"Name","value":"taughtBy"}}]}},{"kind":"Field","name":{"kind":"Name","value":"covers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"assignments"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"assignee"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"personId"}},{"kind":"Field","name":{"kind":"Name","value":"teacherId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}}]}},{"kind":"Field","name":{"kind":"Name","value":"part"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"assignmentConfirmations"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"personId"}},{"kind":"Field","name":{"kind":"Name","value":"state"}}]}},{"kind":"Field","name":{"kind":"Name","value":"desiredTeachingHours"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"minHours"}},{"kind":"Field","name":{"kind":"Name","value":"maxHours"}},{"kind":"Field","name":{"kind":"Name","value":"person"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"assignedTeachingHours"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"person"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"wishes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"priority"}},{"kind":"Field","name":{"kind":"Name","value":"cie"}},{"kind":"Field","name":{"kind":"Name","value":"shareHours"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"trackLimit"}},{"kind":"Field","name":{"kind":"Name","value":"person"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}}]}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"group"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withGroup"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"members"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"wishWindows"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"open"}},{"kind":"Field","name":{"kind":"Name","value":"wishesPublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"competences"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"subjectGroup"},"value":{"kind":"Variable","name":{"kind":"Name","value":"group"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withGroup"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"holder"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"personId"}},{"kind":"Field","name":{"kind":"Name","value":"teacherId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}}]}}]}},{"kind":"Field","alias":{"kind":"Name","value":"programmeCompetences"},"name":{"kind":"Name","value":"competences"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withProgramme"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"holder"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"personId"}},{"kind":"Field","name":{"kind":"Name","value":"teacherId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"teachers"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"search"},"value":{"kind":"Variable","name":{"kind":"Name","value":"search"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSearch"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"isLecturerOnContract"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"everyone"},"name":{"kind":"Name","value":"teachers"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"isLecturerOnContract"}}]}},{"kind":"Field","name":{"kind":"Name","value":"me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroupsLed"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}}]}}]}}]} as unknown as DocumentNode<AssignmentScreenQuery, AssignmentScreenQueryVariables>;
export const AssignmentsForSavingDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AssignmentsForSaving"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"assignments"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"assignee"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"personId"}},{"kind":"Field","name":{"kind":"Name","value":"teacherId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"part"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]} as unknown as DocumentNode<AssignmentsForSavingQuery, AssignmentsForSavingQueryVariables>;
export const SetAssignmentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetAssignment"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"part"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"person"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"teacher"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"note"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"replacing"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setAssignment"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"instancePartId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"part"}}},{"kind":"Argument","name":{"kind":"Name","value":"personId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"person"}}},{"kind":"Argument","name":{"kind":"Name","value":"teacherId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"teacher"}}},{"kind":"Argument","name":{"kind":"Name","value":"note"},"value":{"kind":"Variable","name":{"kind":"Name","value":"note"}}},{"kind":"Argument","name":{"kind":"Name","value":"replacing"},"value":{"kind":"Variable","name":{"kind":"Name","value":"replacing"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SetAssignmentMutation, SetAssignmentMutationVariables>;
export const SetCohortTopicFromAssignmentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetCohortTopicFromAssignment"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"topic"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setCourseInstanceTopic"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"topic"},"value":{"kind":"Variable","name":{"kind":"Name","value":"topic"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SetCohortTopicFromAssignmentMutation, SetCohortTopicFromAssignmentMutationVariables>;
export const SetCourseInstanceFormatDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetCourseInstanceFormat"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"delivery"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DeliveryFormat"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"english"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setCourseInstanceFormat"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"delivery"},"value":{"kind":"Variable","name":{"kind":"Name","value":"delivery"}}},{"kind":"Argument","name":{"kind":"Name","value":"taughtInEnglish"},"value":{"kind":"Variable","name":{"kind":"Name","value":"english"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SetCourseInstanceFormatMutation, SetCourseInstanceFormatMutationVariables>;
export const SetCourseInstanceCiEDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetCourseInstanceCiE"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cie"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setCourseInstanceCiE"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"cie"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cie"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SetCourseInstanceCiEMutation, SetCourseInstanceCiEMutationVariables>;
export const ClearAssignmentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ClearAssignment"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"clearAssignment"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}]}}]} as unknown as DocumentNode<ClearAssignmentMutation, ClearAssignmentMutationVariables>;
export const DivideInstancePartDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DivideInstancePart"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hours"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"divideInstancePart"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"teachingHours"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hours"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<DivideInstancePartMutation, DivideInstancePartMutationVariables>;
export const RejoinInstancePartDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RejoinInstancePart"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rejoinInstancePart"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<RejoinInstancePartMutation, RejoinInstancePartMutationVariables>;
export const SetInstancePartTaughtByDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetInstancePartTaughtBy"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"faculty"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setInstancePartTaughtBy"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"faculty"},"value":{"kind":"Variable","name":{"kind":"Name","value":"faculty"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SetInstancePartTaughtByMutation, SetInstancePartTaughtByMutationVariables>;
export const SetWishWindowDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetWishWindow"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"group"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"open"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setWishWindow"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"subjectGroupId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"group"}}},{"kind":"Argument","name":{"kind":"Name","value":"open"},"value":{"kind":"Variable","name":{"kind":"Name","value":"open"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"open"}}]}}]}}]} as unknown as DocumentNode<SetWishWindowMutation, SetWishWindowMutationVariables>;
export const PublishSubjectGroupWishesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"PublishSubjectGroupWishes"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"group"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"publishSubjectGroupWishes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"subjectGroupId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"group"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"wishesPublishedAt"}}]}}]}}]} as unknown as DocumentNode<PublishSubjectGroupWishesMutation, PublishSubjectGroupWishesMutationVariables>;
export const FileUnfiledModulesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"FileUnfiledModules"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"moduleIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"subjectGroup"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setModulesSubjectGroup"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"moduleIds"},"value":{"kind":"Variable","name":{"kind":"Name","value":"moduleIds"}}},{"kind":"Argument","name":{"kind":"Name","value":"subjectGroup"},"value":{"kind":"Variable","name":{"kind":"Name","value":"subjectGroup"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"modulesAssigned"}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<FileUnfiledModulesMutation, FileUnfiledModulesMutationVariables>;
export const CompetencePoolDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CompetencePool"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"group"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withGroup"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"search"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withSearch"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"session"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"effectiveRoles"}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"subjectGroupsLed"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"subjectGroup"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"group"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withGroup"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"modules"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"homeProgrammeCode"}},{"kind":"Field","name":{"kind":"Name","value":"compulsory"}},{"kind":"Field","name":{"kind":"Name","value":"independentWork"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"competences"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"subjectGroup"},"value":{"kind":"Variable","name":{"kind":"Name","value":"group"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withGroup"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"holder"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"personId"}},{"kind":"Field","name":{"kind":"Name","value":"teacherId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"teachers"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"search"},"value":{"kind":"Variable","name":{"kind":"Name","value":"search"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSearch"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"isUser"}}]}}]}}]} as unknown as DocumentNode<CompetencePoolQuery, CompetencePoolQueryVariables>;
export const CompetenceGroupCountsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CompetenceGroupCounts"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"group"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"competenceMemberStatus"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"subjectGroup"},"value":{"kind":"Variable","name":{"kind":"Name","value":"group"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"member"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"personId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"canTeachCompulsory"}}]}},{"kind":"Field","name":{"kind":"Name","value":"modulesWithoutCompetence"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"subjectGroup"},"value":{"kind":"Variable","name":{"kind":"Name","value":"group"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"compulsory"}}]}}]}}]} as unknown as DocumentNode<CompetenceGroupCountsQuery, CompetenceGroupCountsQueryVariables>;
export const SetTeacherCompetenceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetTeacherCompetence"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"module"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"teacher"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"level"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CompetenceLevel"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"note"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setTeacherCompetence"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"moduleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"module"}}},{"kind":"Argument","name":{"kind":"Name","value":"teacherId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"teacher"}}},{"kind":"Argument","name":{"kind":"Name","value":"level"},"value":{"kind":"Variable","name":{"kind":"Name","value":"level"}}},{"kind":"Argument","name":{"kind":"Name","value":"note"},"value":{"kind":"Variable","name":{"kind":"Name","value":"note"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<SetTeacherCompetenceMutation, SetTeacherCompetenceMutationVariables>;
export const WithdrawTeacherCompetenceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"WithdrawTeacherCompetence"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"withdrawTeacherCompetence"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}]}}]} as unknown as DocumentNode<WithdrawTeacherCompetenceMutation, WithdrawTeacherCompetenceMutationVariables>;
export const LocalTeachersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"LocalTeachers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"teachers"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"includeInactive"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"sortName"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"isLecturerOnContract"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"enteredByHand"}}]}}]}}]} as unknown as DocumentNode<LocalTeachersQuery, LocalTeachersQueryVariables>;
export const CreateLocalTeacherDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateLocalTeacher"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LocalTeacherInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createLocalTeacher"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<CreateLocalTeacherMutation, CreateLocalTeacherMutationVariables>;
export const ChangeLocalTeacherDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ChangeLocalTeacher"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LocalTeacherInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"changeLocalTeacher"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}}]}}]} as unknown as DocumentNode<ChangeLocalTeacherMutation, ChangeLocalTeacherMutationVariables>;
export const TimetablePageDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TimetablePage"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"planningSemester"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"semesters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"timetable"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"semester"}},{"kind":"Field","name":{"kind":"Name","value":"assignmentsPublished"}},{"kind":"Field","name":{"kind":"Name","value":"programmes"}},{"kind":"Field","name":{"kind":"Name","value":"reviewed"}},{"kind":"Field","name":{"kind":"Name","value":"reviewsComplete"}},{"kind":"Field","name":{"kind":"Name","value":"transfers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"courseInstanceId"}},{"kind":"Field","name":{"kind":"Name","value":"transferredAt"}},{"kind":"Field","name":{"kind":"Name","value":"transferredBy"}},{"kind":"Field","name":{"kind":"Name","value":"changedSince"}},{"kind":"Field","name":{"kind":"Name","value":"changes"}}]}},{"kind":"Field","name":{"kind":"Name","value":"notes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"courseInstanceId"}},{"kind":"Field","name":{"kind":"Name","value":"body"}},{"kind":"Field","name":{"kind":"Name","value":"done"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedBy"}}]}},{"kind":"Field","name":{"kind":"Name","value":"assignmentNotes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"assignmentId"}},{"kind":"Field","name":{"kind":"Name","value":"done"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"courseInstances"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"topic"}},{"kind":"Field","name":{"kind":"Name","value":"delivery"}},{"kind":"Field","name":{"kind":"Name","value":"cie"}},{"kind":"Field","name":{"kind":"Name","value":"taughtInEnglish"}},{"kind":"Field","name":{"kind":"Name","value":"dutyStatus"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"offerings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"isDuty"}},{"kind":"Field","name":{"kind":"Name","value":"spo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"parts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"taughtBy"}},{"kind":"Field","name":{"kind":"Name","value":"sharedAcrossTracks"}}]}},{"kind":"Field","name":{"kind":"Name","value":"borrowedParts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"part"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}}]}},{"kind":"Field","name":{"kind":"Name","value":"fromTrack"}},{"kind":"Field","name":{"kind":"Name","value":"fromProgramme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"coveredBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}},{"kind":"Field","name":{"kind":"Name","value":"allTracks"}},{"kind":"Field","name":{"kind":"Name","value":"tracks"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"assignments"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"part"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"assignee"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"teacherId"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"teachers"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"includeInactive"},"value":{"kind":"BooleanValue","value":true}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"faculty"}}]}}]}}]} as unknown as DocumentNode<TimetablePageQuery, TimetablePageQueryVariables>;
export const MarkTimetableTransferredDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"MarkTimetableTransferred"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"courseInstance"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"markTimetableTransferred"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"courseInstance"},"value":{"kind":"Variable","name":{"kind":"Name","value":"courseInstance"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"courseInstanceId"}}]}}]}}]} as unknown as DocumentNode<MarkTimetableTransferredMutation, MarkTimetableTransferredMutationVariables>;
export const ClearTimetableTransferDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ClearTimetableTransfer"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"courseInstance"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"clearTimetableTransfer"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"courseInstance"},"value":{"kind":"Variable","name":{"kind":"Name","value":"courseInstance"}}}]}]}}]} as unknown as DocumentNode<ClearTimetableTransferMutation, ClearTimetableTransferMutationVariables>;
export const SetTimetableNoteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetTimetableNote"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"courseInstance"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"body"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"done"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setTimetableNote"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"courseInstance"},"value":{"kind":"Variable","name":{"kind":"Name","value":"courseInstance"}}},{"kind":"Argument","name":{"kind":"Name","value":"body"},"value":{"kind":"Variable","name":{"kind":"Name","value":"body"}}},{"kind":"Argument","name":{"kind":"Name","value":"done"},"value":{"kind":"Variable","name":{"kind":"Name","value":"done"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"courseInstanceId"}}]}}]}}]} as unknown as DocumentNode<SetTimetableNoteMutation, SetTimetableNoteMutationVariables>;
export const SetTimetableAssignmentNoteDoneDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetTimetableAssignmentNoteDone"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"assignment"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"done"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setTimetableAssignmentNoteDone"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"assignment"},"value":{"kind":"Variable","name":{"kind":"Name","value":"assignment"}}},{"kind":"Argument","name":{"kind":"Name","value":"done"},"value":{"kind":"Variable","name":{"kind":"Name","value":"done"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"assignmentId"}}]}}]}}]} as unknown as DocumentNode<SetTimetableAssignmentNoteDoneMutation, SetTimetableAssignmentNoteDoneMutationVariables>;
export const AssignmentOverviewDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AssignmentOverview"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"programme"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withAssignments"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"planningSemester"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"semesters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"isPlanningSemester"}}]}},{"kind":"Field","name":{"kind":"Name","value":"semester"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withSemester"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"assignmentsPublishedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"programmes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"courseInstances"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withAssignments"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"baskets"}},{"kind":"Field","name":{"kind":"Name","value":"dutyStatus"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"projectBased"}}]}},{"kind":"Field","name":{"kind":"Name","value":"parts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"teachingHours"}},{"kind":"Field","name":{"kind":"Name","value":"taughtBy"}}]}},{"kind":"Field","name":{"kind":"Name","value":"coveredBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}},{"kind":"Field","name":{"kind":"Name","value":"allTracks"}},{"kind":"Field","name":{"kind":"Name","value":"tracks"}},{"kind":"Field","name":{"kind":"Name","value":"instance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"track"}},{"kind":"Field","name":{"kind":"Name","value":"programmeSemester"}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"assignments"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}},{"kind":"Argument","name":{"kind":"Name","value":"programme"},"value":{"kind":"Variable","name":{"kind":"Name","value":"programme"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withAssignments"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"part"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"assignee"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<AssignmentOverviewQuery, AssignmentOverviewQueryVariables>;
export const AdvanceWishOverviewDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AdvanceWishOverview"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"semester"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"advanceWishes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"semester"},"value":{"kind":"Variable","name":{"kind":"Name","value":"semester"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"priority"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"maxTracks"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"person"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"mail"}}]}},{"kind":"Field","name":{"kind":"Name","value":"programme"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"module"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<AdvanceWishOverviewQuery, AdvanceWishOverviewQueryVariables>;