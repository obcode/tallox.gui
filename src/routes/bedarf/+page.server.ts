import {
	trackWithdrawalRefusal,
	trackWithdrawnLine,
	wishedRefusals,
	withDroppedWishes
} from '#lib/demandRefusals.ts';
import { error, fail, redirect } from '@sveltejs/kit';
import { ALL_PART_KINDS, frequenciesForTerm, localCourseGroupOptions } from '#lib/catalogue.ts';
import {
	cieChangesAroundFormat,
	cohortLabel,
	formatChanges,
	previousComparableSemester,
	topicChanges,
	withoutEmptyParams,
	type DemandOrder
} from '#lib/demand.ts';
import { graphql } from '#lib/gql/__generated__/index.ts';
import type {
	CourseType,
	CoverageCandidatesQuery,
	DemandEntryInput,
	DutyStatus,
	Frequency,
	InstancePartKind
} from '#lib/gql/__generated__/graphql.ts';

/** One instance the picker may offer as the holder of somebody else's demand. */
type CoverageCandidate = CoverageCandidatesQuery['courseInstances'][number];
import { backendRequest } from '#lib/server/backend.ts';
import { applyModuleSplit, previewModuleSplit } from '#lib/server/splitApplication.ts';
import { toRefusal } from '#lib/server/graphqlError.ts';
import { semesterTerm } from '#lib/semester.ts';
import type { Actions, PageServerLoad } from './$types';

/**
 * The demand of one study programme in one semester, as one table.
 *
 * The faculty has always planned a semester this way: one row per module, a tick, the cohorts,
 * the groups in each — their spreadsheet for the winter of 2026/27 has 346 such rows. So this
 * page is that table, and the three steps that used to be three screens (pick a module, declare
 * it, add its groups) are three fields in a row.
 *
 * Semester and study programme travel in the URL, like every filter on the catalogue page: a
 * view somebody is looking at is a thing they send to a colleague.
 */
const DemandDocument = graphql(`
	query DemandTable(
		$semester: String!
		$programme: String!
		$programmeFilter: String
		$previous: String!
		$filter: ModuleFilter
		$foreignSearch: String
		$withForeign: Boolean!
		$withTable: Boolean!
		$withOverview: Boolean!
		$withPrevious: Boolean!
	) {
		semesters {
			code
			phase
			isPlanningSemester
		}
		planningSemester {
			code
		}
		me {
			roles
			programmes {
				code
				title
			}
			# Which subject groups this person leads.
			subjectGroupsLed {
				id
				code
				name
			}
		}
		# What the "eigene Lehrveranstaltung" form offers as the new course's subject group:
		# every active one, to whoever may plan. A course created in no group reaches no subject
		# group lead on the assignment page, so choosing one here is the difference between a
		# short-notice FWP that its group staffs and one that waits under "ohne Fachgruppe".
		# Readable by anybody with an account, so this costs nothing extra.
		subjectGroups {
			id
			code
			name
			active
		}
		programmes {
			code
			title
			active
		}
		semester(code: $semester) @include(if: $withOverview) {
			code
			phase
			wishesPublishedAt
		}
		# Which programmes have announced their demand as settled. An announcement and not a lock:
		# what it does is tell the colleagues that registering interest here is worth the effort.
		demandCompletions(semester: $semester) @include(if: $withOverview) {
			completedAt
			programme {
				code
			}
		}
		# The same kind of announcement after the assignment: the programme lead has gone over the
		# whole once more, and the figures stand.
		reviewCompletions(semester: $semester) @include(if: $withOverview) {
			completedAt
			programme {
				code
			}
		}
		modules(filter: $filter) @include(if: $withTable) {
			id
			name
			zpaId
			source
			kind
			active
			contactHoursPerWeek
			splitIsEstimated
			plannable
			independentWork
			practicalKind
			components {
				kind
				teachingHours
			}
			proposedComponents {
				kind
				teachingHours
			}
			dutyStatus(programme: $programme)
			baskets(programme: $programme)
			projectBased
			englishPossible
			programmeSemester(programme: $programme)
			# Whose split this is to state: the home programme's lead and the subject group's.
			# A module that counts here may be at home elsewhere, and then "bestätigen" is not
			# this programme lead's to press.
			homeProgramme {
				code
			}
			subjectGroup {
				id
			}
		}
		courseInstances(semester: $semester, programme: $programmeFilter) @include(if: $withOverview) {
			id
			track
			programmeSemester
			note
			teachingHours
			delivery
			taughtInEnglish
			taughtInEnglishOverridden
			cie
			topic
			programme {
				code
				title
			}
			# The same fields the catalogue query asks for, on purpose and not by accident.
			#
			# The overview reads the module off the instance rather than off the catalogue list,
			# because the two are not the same set: an instance may point at a module the filter
			# does not return — one of another programme, one the term filter excludes — and a row
			# that only exists in the list would be invisible on the very screen that could take
			# it back. It costs nothing: the backend loads the module for the instance either way.
			module {
				id
				name
				zpaId
				source
				kind
				splitIsEstimated
				plannable
				independentWork
				practicalKind
				components {
					kind
					teachingHours
				}
				proposedComponents {
					kind
					teachingHours
				}
				dutyStatus(programme: $programme)
				baskets(programme: $programme)
				projectBased
				englishPossible
				programmeSemester(programme: $programme)
			}
			parts {
				id
				kind
				teachingHours
				sharedAcrossTracks
				dividedFrom
				taughtBy
			}
			borrowedParts {
				fromTrack
				fromProgramme {
					code
				}
				part {
					id
					kind
					teachingHours
				}
			}
			# Who holds this cohort's teaching, and whose this one holds. Asked for on the
			# previous semester's block too: the prefill is built from it, and a covered cohort
			# proposed as an ordinary one would silently offer to plan teaching twice.
			coveredBy {
				acceptedAt
				allTracks
				tracks
				instance {
					id
					track
					programmeSemester
					programme {
						code
					}
				}
			}
			covers {
				acceptedAt
				allTracks
				tracks
				instance {
					id
					track
					programmeSemester
					programme {
						code
					}
				}
			}
			# The same module, offered by somebody else and held there. The case a coupling was
			# possible and nobody noticed — and the only thing that ever surfaces it.
			alsoPlannedSeparately {
				id
				track
				programmeSemester
				programme {
					code
				}
			}
		}
		# The whole catalogue, searched — deliberately without a programme filter, because the
		# point of this list is the modules the programme's own catalogue does not contain.
		# Only asked for when somebody typed something: it is a second pass over 500 modules.
		foreign: modules(filter: { search: $foreignSearch }) @include(if: $withForeign) {
			id
			name
			zpaId
			source
			kind
			plannable
			independentWork
			splitIsEstimated
			homeProgramme {
				code
				title
			}
		}
		previous: courseInstances(semester: $previous, programme: $programmeFilter)
			@include(if: $withPrevious) {
			id
			track
			programmeSemester
			note
			teachingHours
			module {
				id
			}
			parts {
				id
				kind
				teachingHours
				sharedAcrossTracks
				dividedFrom
				taughtBy
			}
			borrowedParts {
				fromTrack
				fromProgramme {
					code
				}
				part {
					id
					kind
					teachingHours
				}
			}
			# Who holds this cohort's teaching, and whose this one holds. Asked for on the
			# previous semester's block too: the prefill is built from it, and a covered cohort
			# proposed as an ordinary one would silently offer to plan teaching twice.
			coveredBy {
				acceptedAt
				allTracks
				tracks
				instance {
					id
					track
					programmeSemester
					programme {
						code
					}
				}
			}
			covers {
				acceptedAt
				allTracks
				tracks
				instance {
					id
					track
					programmeSemester
					programme {
						code
					}
				}
			}
			# The same module, offered by somebody else and held there. The case a coupling was
			# possible and nobody noticed — and the only thing that ever surfaces it.
			alsoPlannedSeparately {
				id
				track
				programmeSemester
				programme {
					code
				}
			}
		}
	}
`);

/** How a cohort is taught. The operation name differs from the assignment screen's: names are global. */
const SetFormatDocument = graphql(`
	mutation SetCohortFormatFromDemand($id: ID!, $delivery: DeliveryFormat!, $english: Boolean) {
		setCourseInstanceFormat(id: $id, delivery: $delivery, taughtInEnglish: $english) {
			id
		}
	}
`);

/** Whether a cohort is listed as a course in English (CiE). */
const SetCieDocument = graphql(`
	mutation SetCohortCieFromDemand($id: ID!, $cie: Boolean!) {
		setCourseInstanceCiE(id: $id, cie: $cie) {
			id
		}
	}
`);

const SetTopicDocument = graphql(`
	mutation SetCohortTopicFromDemand($id: ID!, $topic: String!) {
		setCourseInstanceTopic(id: $id, topic: $topic) {
			id
		}
	}
`);

const PlanDocument = graphql(`
	mutation PlanDemand(
		$semester: String!
		$programme: String!
		$entries: [DemandEntryInput!]!
		$dryRun: Boolean!
	) {
		planDemand(semester: $semester, programme: $programme, entries: $entries, dryRun: $dryRun) {
			dryRun
			teachingHours
			created {
				moduleName
				track
			}
			withdrawn {
				moduleName
				track
			}
			# Cohorts that arrived already held with another programme's event, and cohorts of
			# *other* programmes that took a withdrawn event over. The second is the only thing a
			# save does outside the programme it was called for, so it is the one thing the report
			# cannot leave out.
			coupled {
				moduleName
				track
			}
			promoted {
				moduleName
				track
				programme {
					code
				}
			}
			changed {
				moduleName
				track
				trackBefore
				groupsBefore
				groupsAfter
			}
			refused {
				moduleId
				moduleName
				track
				code
				message
				cause
			}
		}
	}
`);

const SetDemandCompleteDocument = graphql(`
	mutation SetDemandComplete($semester: String!, $programme: String!, $complete: Boolean!) {
		setDemandComplete(semester: $semester, programme: $programme, complete: $complete) {
			completedAt
		}
	}
`);

const SetReviewCompleteDocument = graphql(`
	mutation SetReviewComplete($semester: String!, $programme: String!, $complete: Boolean!) {
		setReviewComplete(semester: $semester, programme: $programme, complete: $complete) {
			completedAt
		}
	}
`);

/**
 * The track a „zurückziehen“ is about, read before it goes, so that the answer can say which one
 * it was — afterwards there is nothing left to read.
 */
const TrackToWithdrawDocument = graphql(`
	query TrackToWithdraw($id: ID!) {
		courseInstance(id: $id) {
			id
			track
			programmeSemester
			programme {
				code
			}
			module {
				name
			}
		}
	}
`);

const WithdrawTrackDocument = graphql(`
	mutation WithdrawTrackFromTable($id: ID!) {
		withdrawCourseInstance(id: $id)
	}
`);

const SharePartDocument = graphql(`
	mutation SharePartFromTable($id: ID!) {
		shareInstancePartAcrossTracks(id: $id) {
			id
		}
	}
`);

const RequestCoverageDocument = graphql(`
	mutation RequestCoverageFromTable($id: ID!, $coveredBy: ID!, $allTracks: Boolean!) {
		requestInstanceCoverage(id: $id, coveredBy: $coveredBy, allTracks: $allTracks) {
			id
		}
	}
`);

const AcceptCoverageDocument = graphql(`
	mutation AcceptCoverageFromTable($id: ID!) {
		acceptInstanceCoverage(id: $id) {
			id
		}
	}
`);

const ReleaseCoverageDocument = graphql(`
	mutation ReleaseCoverageFromTable($id: ID!) {
		releaseInstanceCoverage(id: $id) {
			id
		}
	}
`);

// The instances another programme could hold this one's demand with.
//
// A separate query behind a URL parameter rather than part of the page load: it is only ever
// wanted for the one cohort somebody is pointing at, and asking for every row's candidates would
// be one join per line of a table that is mostly untouched catalogue.
const CoverageCandidatesDocument = graphql(`
	query CoverageCandidates($semester: String!, $module: ID!) {
		courseInstances(semester: $semester, module: $module) {
			id
			track
			programmeSemester
			teachingHours
			programme {
				code
				title
			}
			coveredBy {
				acceptedAt
			}
			covers {
				acceptedAt
			}
		}
	}
`);

const SplitPartDocument = graphql(`
	mutation SplitPartFromTable($id: ID!) {
		splitInstancePartAcrossTracks(id: $id) {
			id
		}
	}
`);

const CreateLocalDocument = graphql(`
	mutation CreateLocalCourse($in: LocalModuleInput!, $subjectGroup: ID) {
		createLocalModule(input: $in, subjectGroup: $subjectGroup) {
			id
			name
			kind
		}
	}
`);

const DeclareDocument = graphql(`
	mutation DeclareFromSearch($in: DeclareCourseInstanceInput!) {
		declareCourseInstance(input: $in) {
			id
			module {
				name
			}
		}
	}
`);

const ConfirmSplitDocument = graphql(`
	mutation ConfirmSplit($moduleId: ID!, $components: [ModuleComponentInput!]!) {
		setModuleComponents(moduleId: $moduleId, components: $components) {
			id
			splitIsEstimated
		}
	}
`);

const DUTY_VALUES: DutyStatus[] = ['COMPULSORY', 'ELECTIVE', 'MIXED'];

/**
 * A group count from a form field: a non-negative whole number, or zero for anything else.
 *
 * `Number()` alone lets `NaN` through (JSON `null`) and `Infinity` as a float, both of which the
 * backend refuses — correctly, but generically. Zero is what an emptied field means here, so
 * garbage reads as an emptied field rather than as a sentence nobody can act on.
 */
function wholeNumberOrZero(raw: FormDataEntryValue | null): number {
	const n = Number(raw ?? 0);
	return Number.isInteger(n) && n >= 0 ? n : 0;
}

export const load: PageServerLoad = async ({ url }) => {
	// A basket of „alle“ and the order „nach Name“ are the absence of a choice, and the address
	// says so by not naming them: the basket form sends its selects empty, and a link sent on
	// should read the same as one typed. Before anything is loaded, so the redirect costs nothing.
	const clean = withoutEmptyParams(url.searchParams, ['korb', 'sortierung']);
	if (clean !== null) {
		const query = clean.toString();
		redirect(303, query === '' ? url.pathname : `${url.pathname}?${query}`);
	}
	const semester = url.searchParams.get('semester') ?? '';
	const programme = url.searchParams.get('studiengang') ?? '';
	const search = url.searchParams.get('q') ?? '';
	const duty = url.searchParams.get('art') ?? '';
	// The term follows the semester, and the only choice about it is whether to widen.
	//
	// It used to be a three-way select — winter, summer, all — and two of the three were
	// nonsense: with a winter semester chosen, "Sommersemester" asks for the modules that
	// cannot run in it. What somebody actually wants is the modules of *this* term, and
	// occasionally the ones of the other as well, so that is what it offers.
	const bothTerms = url.searchParams.get('turnus') === 'alle';
	const term = bothTerms ? '' : semesterTerm(semester);
	const onlyEstimated = url.searchParams.get('offen') === '1';
	const onlyPlanned = url.searchParams.get('geplant') === '1';
	// The basket filter and order, in the address like the other filters so a link to one
	// programme's basket can be sent on. Applied on the page to rows already loaded, as with
	// `offen` and `geplant`: the baskets are catalogue data and come with every row.
	const basket = (url.searchParams.get('korb') ?? '').trim();
	const order: DemandOrder = url.searchParams.get('sortierung') === 'korb' ? 'basket' : 'name';
	const onlyCie = url.searchParams.get('cie') === '1';
	// The edit mode, as a parameter rather than as browser state: two views under one address
	// cannot be sent to a colleague, and the back button would leave the wrong one showing.
	const editing = url.searchParams.get('bearbeiten') === '1';
	// The search for a module outside this programme's catalogue. In the address like every
	// other filter, so the list somebody is looking at survives a reload and a save.
	const foreignSearch = (url.searchParams.get('fremd') ?? '').trim();
	// Which cohort is looking for somebody to hold its teaching. In the address like the edit mode
	// and the foreign search, and for the same reason: the picker is a view, and a view somebody
	// is looking at is a thing they can reload, send on, and back out of.
	const coverageFor = (url.searchParams.get('deckung') ?? '').trim();

	// The overview needs a semester and nothing else — "what does the faculty offer next term" is
	// a question somebody asks before they know which programme a module belongs to. The planning
	// table needs a programme too, because planDemand writes exactly one.
	const withOverview = semester !== '';
	const withTable = editing && withOverview && programme !== '';
	const previous = previousComparableSemester(semester);

	let data;
	try {
		data = await backendRequest(DemandDocument, {
			semester,
			programme,
			// Null rather than the empty string: no programme means every programme here, and the
			// empty string would be a programme code nothing matches.
			programmeFilter: programme === '' ? null : programme,
			previous,
			withTable,
			withOverview,
			foreignSearch: foreignSearch === '' ? null : foreignSearch,
			withForeign: withTable && foreignSearch !== '',
			// A previous semester is only asked for when there is one to ask about — and only
			// when it could hold anything, which a code the backend would refuse cannot.
			withPrevious: withOverview && previous !== '',
			filter: {
				programme: programme === '' ? null : programme,
				search: search === '' ? null : search,
				duty: DUTY_VALUES.includes(duty as DutyStatus) ? (duty as DutyStatus) : null,
				// A search names the module, and a name beats the term. The case: a module that
				// moves from the winter to the summer is still "in jedem Wintersemester" to the
				// examination office until its regulations change — and somebody typing its name
				// into the summer's table got an empty list and a hint about the term filter,
				// which reads as "does not exist" to a person who knows it does.
				frequency: search === '' ? frequenciesForTerm(term) : null
			}
		});
	} catch (err) {
		// A refusal here is "no account", which the root layout already shows as its own page, or
		// a semester code a hand-edited URL invented. Both are worth a sentence rather than an
		// empty table that looks like a programme with nothing to plan.
		error(403, toRefusal(err).message);
	}

	// Arriving without a semester lands on the one the faculty is planning.
	//
	// A redirect rather than a quiet default, because the choice belongs in the address: this
	// page's whole arrangement is that a view somebody is looking at is a thing they send to a
	// colleague, and a default that lives only in the load would make two people with the same
	// link see different screens once the mark moves. It also keeps the back button, a reload
	// and the path without JavaScript all saying the same thing.
	//
	// Outside the try above on purpose — SvelteKit's redirect is thrown, and a catch that turned
	// it into a 403 would be a very confusing bug.
	if (semester === '' && data.planningSemester) {
		const to = new URLSearchParams(url.searchParams);
		to.set('semester', data.planningSemester.code);
		// Only when there is exactly one. Two is a question this page cannot answer for
		// somebody, and none — the dean's office, a lecturer — means "all of them", which is a
		// view in its own right.
		const mine = data.me?.programmes ?? [];
		if (programme === '' && mine.length === 1) {
			to.set('studiengang', mine[0].code);
		}
		redirect(303, `/bedarf?${to}`);
	}

	// The candidates for the one cohort somebody is pointing at.
	//
	// After the main load rather than beside it: the module is read off the instance the parameter
	// names, so there is nothing to ask until that instance is in hand. One extra round trip on
	// the one screen that opened a picker, and none on every other.
	let coverageCandidates: CoverageCandidate[] = [];
	const coverageSubject = (data.courseInstances ?? []).find((i) => i.id === coverageFor);
	if (coverageSubject) {
		try {
			const found = await backendRequest(CoverageCandidatesDocument, {
				semester,
				module: coverageSubject.module.id
			});
			// The cohort itself and anything already spoken for are dropped here rather than in
			// the query: "not itself covered" is the schema's condition, and "not me" is this
			// screen's. A menu whose entries fail on click is worse than a short menu.
			coverageCandidates = found.courseInstances.filter(
				(c) =>
					c.id !== coverageSubject.id &&
					c.programme.code !== coverageSubject.programme.code &&
					!c.coveredBy
			);
		} catch {
			// A picker that cannot be filled is an empty picker, not a broken page: the demand
			// behind it is still readable and still worth showing.
			coverageCandidates = [];
		}
	}

	return {
		semesters: data.semesters,
		planningSemester: data.planningSemester?.code ?? '',
		myProgrammes: data.me?.programmes ?? [],
		led: data.me?.subjectGroupsLed ?? [],
		// The subject groups a new local course may be filed under: every active one. The form
		// only appears for somebody who may plan the programme, and for them the backend accepts
		// any active group — see `localCourseGroupOptions`.
		filingGroups: localCourseGroupOptions(data.subjectGroups),
		coverageFor,
		coverageCandidates,
		programmes: data.programmes,
		current: data.semester ?? null,
		modules: data.modules ?? [],
		foreignMatches: data.foreign ?? [],
		instances: data.courseInstances ?? [],
		previousInstances: data.previous ?? [],
		completions: data.demandCompletions ?? [],
		reviews: data.reviewCompletions ?? [],
		selected: {
			semester,
			programme,
			previous,
			search,
			duty,
			onlyEstimated,
			onlyPlanned,
			basket,
			order,
			onlyCie,
			bothTerms,
			editing,
			foreignSearch,
			coverageFor
		}
	};
};

/**
 * The entries of a plan, read out of the table's fields.
 *
 * Every row of the screen sends its module id, ticked or not — that is what tells the backend
 * "this row was on the screen and its tick is off" rather than "I did not mention it". Silence
 * means untouched, which is what makes a filtered table safe to save.
 *
 * The cohort letters travel as fields of their own rather than being derived here, because the
 * page renders them and what is saved has to be what was shown.
 */
function entriesFrom(form: FormData): DemandEntryInput[] {
	const offered = new Set(form.getAll('offer').map(String));

	return form
		.getAll('module')
		.map(String)
		.map((moduleId) => {
			if (!offered.has(moduleId)) {
				return { moduleId, tracks: [] };
			}

			const tracks = [];
			for (let i = 0; form.has(`track:${moduleId}:${i}`); i++) {
				tracks.push({
					track: String(form.get(`track:${moduleId}:${i}`) ?? ''),
					groups: wholeNumberOrZero(form.get(`groups:${moduleId}:${i}`))
				});
			}

			const year = String(form.get(`semester:${moduleId}`) ?? '').trim();
			// The note travels only where the table showed a field for it. `null` is "the screen
			// said nothing", which the backend leaves alone; the empty string is a cleared field.
			const note = form.has(`note:${moduleId}`) ? String(form.get(`note:${moduleId}`)) : null;
			return {
				moduleId,
				tracks,
				programmeSemester: year === '' ? null : Number(year),
				note
			};
		});
}

/**
 * A refusal, in the shape the page renders it.
 *
 * The code travels with the sentence because the generic sentence — the one for a refusal nobody
 * has thought about yet — says nothing anybody can act on. Beside the code it becomes a thing
 * that can be reported, looked up, and fixed.
 */
function refusalFor(err: unknown) {
	const refusal = toRefusal(err);
	return { error: refusal.message, code: refusal.code, generic: refusal.generic };
}

/** The three things a save needs to know, in the order the page asks them. */
type PlanVariables = {
	semester: string;
	programme: string;
	entries: DemandEntryInput[];
	dryRun: boolean;
};

async function runPlan(variables: PlanVariables) {
	const data = await backendRequest(PlanDocument, variables);
	return data.planDemand;
}

export const actions: Actions = {
	/**
	 * Save the table.
	 *
	 * A dry run first, always. If it would take nothing away, the save follows immediately and
	 * the whole thing is one click — ticking modules and setting groups is the ordinary case and
	 * deserves no ceremony. If it would withdraw something, the preview comes back for
	 * confirmation instead: a tick taken away is a statement, and from the wish phase onwards
	 * somebody's entry may be behind it.
	 */
	/**
	 * Announce this programme's demand as settled for the semester, or withdraw the announcement.
	 *
	 * Blocks nothing either way — declaring another instance afterwards stays possible and is the
	 * ordinary case. What it changes is what the wish screen can say about this programme.
	 */
	complete: async ({ request }) => {
		const form = await request.formData();
		const semester = String(form.get('semester') ?? '');
		const programme = String(form.get('programme') ?? '');
		const complete = String(form.get('complete') ?? '') === 'true';

		if (semester === '' || programme === '') {
			return fail(400, { error: 'Kein Semester oder kein Studiengang gewählt.' });
		}

		try {
			await backendRequest(SetDemandCompleteDocument, { semester, programme, complete });
		} catch (err) {
			return fail(403, refusalFor(err));
		}
		return { announced: complete };
	},

	/** The review announcement, the twin of `complete` above, said after the assignment. */
	review: async ({ request }) => {
		const form = await request.formData();
		const semester = String(form.get('semester') ?? '');
		const programme = String(form.get('programme') ?? '');
		const complete = String(form.get('complete') ?? '') === 'true';

		if (semester === '' || programme === '') {
			return fail(400, { error: 'Kein Semester oder kein Studiengang gewählt.' });
		}

		try {
			await backendRequest(SetReviewCompleteDocument, { semester, programme, complete });
		} catch (err) {
			return fail(403, refusalFor(err));
		}
		return { reviewed: complete };
	},

	plan: async ({ request }) => {
		const form = await request.formData();

		// How the cohorts are taught, before the plan: its own mutation per touched cohort, and
		// not part of planDemand, because it is the assignment's rule — a subject group lead may
		// set it too, on the assignment screen. A cohort the plan then withdraws loses it with
		// everything else.
		try {
			// The CiE listing beside it, under the same rule: a listing taken off before the
			// format, a listing set after it — a course in English runs in English, and German is
			// refused while the cohort is still listed.
			const cie = cieChangesAroundFormat(form);
			for (const change of cie.off) {
				await backendRequest(SetCieDocument, { id: change.instanceId, cie: change.cie });
			}
			for (const change of formatChanges(form)) {
				await backendRequest(SetFormatDocument, {
					id: change.instanceId,
					delivery: change.delivery,
					english: change.taughtInEnglish
				});
			}
			for (const change of cie.on) {
				await backendRequest(SetCieDocument, { id: change.instanceId, cie: change.cie });
			}
			// Which seminar a cohort of an umbrella module is — the same pattern, and the same
			// reason it is not part of planDemand: the subject group lead may write it too.
			for (const change of topicChanges(form)) {
				await backendRequest(SetTopicDocument, { id: change.instanceId, topic: change.topic });
			}
		} catch (err) {
			return fail(400, refusalFor(err));
		}
		const variables: PlanVariables = {
			semester: String(form.get('semester') ?? ''),
			programme: String(form.get('programme') ?? ''),
			entries: entriesFrom(form),
			dryRun: true
		};

		try {
			const preview = await runPlan(variables);
			// Also a cohort the preview refused only for its wishes: the dialog offers to let them
			// lapse, behind a tick of its own.
			if (preview.withdrawn.length > 0 || wishedRefusals(preview.refused).length > 0) {
				return {
					preview,
					// What the confirmation re-submits. Server-built, so the second call plans
					// exactly what the first one previewed rather than whatever the page looks
					// like by then.
					payload: JSON.stringify(variables.entries)
				};
			}
			return { report: await runPlan({ ...variables, dryRun: false }) };
		} catch (err) {
			return fail(400, refusalFor(err));
		}
	},

	/** Write what the preview showed. */
	apply: async ({ request }) => {
		const form = await request.formData();

		let entries: DemandEntryInput[];
		try {
			entries = JSON.parse(String(form.get('payload') ?? '[]'));
		} catch {
			return fail(400, {
				error: 'Die Vorschau ist nicht mehr lesbar. Bitte erneut speichern.',
				code: '',
				generic: false
			});
		}

		// The modules whose wishes the dialog's ticks let lapse. Only those get dropWishes.
		entries = withDroppedWishes(entries, form.getAll('dropWishes').map(String));

		try {
			return {
				report: await runPlan({
					semester: String(form.get('semester') ?? ''),
					programme: String(form.get('programme') ?? ''),
					entries,
					dryRun: false
				})
			};
		} catch (err) {
			return fail(400, refusalFor(err));
		}
	},

	/**
	 * Take a module into this programme's demand that its own catalogue does not list.
	 *
	 * `declareCourseInstance` rather than a row in the big table, because there is no row yet:
	 * the table is built from the catalogue query, and this module is precisely the one it does
	 * not return. Once declared, the instance puts it there — every reload after this one shows
	 * it as an ordinary row, marked, and it can be unticked like any other.
	 *
	 * One cohort and no letter, which is the ordinary case and what the stepper starts from.
	 */
	adopt: async ({ request }) => {
		const form = await request.formData();

		try {
			const data = await backendRequest(DeclareDocument, {
				in: {
					semester: String(form.get('semester') ?? ''),
					programme: String(form.get('programme') ?? ''),
					moduleId: String(form.get('moduleId') ?? '')
				}
			});
			return { adopted: data.declareCourseInstance.module.name };
		} catch (err) {
			return fail(400, refusalFor(err));
		}
	},

	/**
	 * Enter a course this faculty offers and the examination office's catalogue does not list.
	 *
	 * Two things at once, deliberately: the course is entered *and* declared for this semester.
	 * Somebody who opens this form has already decided to offer it — a course that appears in
	 * the catalogue and not in the demand would be a second, invisible step to remember.
	 *
	 * The split is stated here rather than left to the proposal, because a placeholder with no
	 * hours in the catalogue is refused with MODULE_NOT_DECOMPOSED when the instance is
	 * declared, and that refusal would arrive at the second of the two calls.
	 */
	createLocal: async ({ request }) => {
		const form = await request.formData();

		const kind =
			String(form.get('kind') ?? '') === 'FWP_PLACEHOLDER' ? 'FWP_PLACEHOLDER' : 'MODULE';
		const hours = Number(String(form.get('hours') ?? '').replace(',', '.'));
		const semester = String(form.get('semester') ?? '');
		const programme = String(form.get('programme') ?? '');

		if (!Number.isFinite(hours) || hours <= 0 || hours > 30) {
			return fail(400, {
				error: 'Die SWS müssen eine Zahl zwischen 0 und 30 sein.',
				code: '',
				generic: false
			});
		}

		// The cohort year, and the one field of this form that belongs to the instance rather than
		// to the course. Empty is a value and means nobody has said — a local course is in no set
		// of regulations, so there is nothing to seed it from either way.
		//
		// Checked here rather than left to the backend, which refuses the same range: the refusal
		// would arrive at the *second* of the two calls, and the course would already exist. A
		// form that is rejected has to leave nothing behind.
		const year = String(form.get('year') ?? '').trim();
		const programmeSemester = year === '' ? null : Number(year);
		if (
			programmeSemester !== null &&
			(!Number.isInteger(programmeSemester) || programmeSemester < 1 || programmeSemester > 12)
		) {
			return fail(400, {
				error: 'Das Fachsemester muss eine ganze Zahl zwischen 1 und 12 sein — oder leer bleiben.',
				code: '',
				generic: false
			});
		}

		const practical = String(form.get('practical') ?? '');
		const components: { kind: InstancePartKind; teachingHours: number }[] =
			practical === '' || hours <= 2
				? [{ kind: 'LECTURE', teachingHours: hours }]
				: [
						{ kind: 'LECTURE', teachingHours: hours - 2 },
						{ kind: practical as InstancePartKind, teachingHours: 2 }
					];

		// The subject group, if somebody chose one. Passed with the creation rather than filed in a
		// call of its own: the backend files it in the same transaction, so an unknown or retired
		// group leaves nothing behind instead of a course that silently stayed in no group.
		const chosenGroup = String(form.get('fachgruppe') ?? '');

		try {
			const created = await backendRequest(CreateLocalDocument, {
				subjectGroup: chosenGroup === '' ? null : chosenGroup,
				in: {
					programme,
					name: String(form.get('name') ?? ''),
					kind,
					courseType: String(form.get('courseType') ?? 'SU') as CourseType,
					frequency: 'ON_ANNOUNCEMENT' as Frequency,
					contactHoursPerWeek: Math.round(hours),
					components
				}
			});
			await backendRequest(DeclareDocument, {
				in: { semester, programme, moduleId: created.createLocalModule.id, programmeSemester }
			});
			return { adopted: created.createLocalModule.name };
		} catch (err) {
			const refusal = refusalFor(err);
			if (refusal.code === 'SUBJECT_GROUP_NOT_FOUND') {
				// The group was retired between loading the page and sending the form. The
				// backend's sentence is right but says nothing about the course; this one says
				// that nothing was created, which is what the reader needs to know to try again.
				return fail(400, {
					...refusal,
					error:
						'Diese Fachgruppe gibt es nicht mehr oder sie ist stillgelegt. Angelegt wurde nichts — bitte die Seite neu laden und eine andere Fachgruppe oder „noch keine“ wählen.'
				});
			}
			return fail(400, refusal);
		}
	},

	/**
	 * Hold one lecture for all the cohorts of its module — or stop.
	 *
	 * The case the cohort model exists for: one person gives the lecture for IF3A and IF3B, it
	 * happens once, and its hours count once. Never the default, so this is where somebody says
	 * otherwise; and the way back is the same button, because a sabbatical revises the judgement.
	 */
	sharePart: async ({ request }) => {
		const form = await request.formData();
		const id = String(form.get('partId') ?? '');

		try {
			// Two documents rather than one with a flag: they are two mutations, and the
			// generated types are two types — a variable holding either would be neither.
			if (form.has('split')) {
				await backendRequest(SplitPartDocument, { id });
			} else {
				await backendRequest(SharePartDocument, { id });
			}
		} catch (err) {
			return fail(400, refusalFor(err));
		}
		return { shared: id };
	},

	/**
	 * Withdraw one chosen track of a module with several, from the row it is in.
	 *
	 * `withdrawCourseInstance` rather than a save with one track fewer: a save can only say how
	 * many tracks there are, and fewer means the last letters go. Here the others keep their
	 * letter, topic and whoever holds them, and a later „+“ fills the gap. The backend hands the
	 * track's wishes and a lecture it holds for the others to a remaining track.
	 *
	 * A form of its own (`withdraw-track`), so the table's draft does not travel along.
	 */
	withdrawTrack: async ({ request }) => {
		const form = await request.formData();
		const id = String(form.get('instanceId') ?? '');

		let subject;
		try {
			subject = (await backendRequest(TrackToWithdrawDocument, { id })).courseInstance;
		} catch (err) {
			return fail(400, refusalFor(err));
		}
		if (!subject) {
			return fail(404, {
				error: 'Diesen Zug gibt es nicht mehr. Lade die Seite neu.',
				code: 'INSTANCE_NOT_FOUND',
				generic: false
			});
		}
		const label = cohortLabel(subject.programme.code, subject.programmeSemester, subject.track);

		try {
			await backendRequest(WithdrawTrackDocument, { id });
		} catch (err) {
			const refusal = refusalFor(err);
			if (refusal.generic) return fail(400, refusal);
			return fail(400, {
				...refusal,
				error: trackWithdrawalRefusal(refusal.code, refusal.error, label, subject.module.name)
			});
		}
		return { withdrawnTrack: trackWithdrawnLine(label, subject.module.name) };
	},

	/**
	 * The coverage handshake, from the row it is about.
	 *
	 * Three mutations and one action, because the row shows exactly one of the three at a time —
	 * a cohort with no link offers "ask", a cohort with an unanswered one offers "withdraw", and
	 * the holding cohort offers "agree" or "decline". Which button was pressed is a field.
	 *
	 * The refusal comes back through refusalFor like every other write here, so a
	 * COVERAGE_WOULD_CHAIN reaches the screen as its own sentence rather than as "es hat nicht
	 * geklappt".
	 */
	coverage: async ({ request }) => {
		const form = await request.formData();

		// The button that was pressed carries both which of the three this is and which cohort it
		// is about, because a submit button sends only its own name. A shared hidden field plus a
		// click handler would work with JavaScript and silently do the wrong thing without it.
		const accept = form.get('accept');
		const release = form.get('release');
		const ask = form.get('ask');

		try {
			if (release) {
				await backendRequest(ReleaseCoverageDocument, { id: String(release) });
			} else if (accept) {
				await backendRequest(AcceptCoverageDocument, { id: String(accept) });
			} else {
				// `pool` is the button that asks for every cohort of the other programme; its value is
				// one of them, which the backend keeps as the anchor.
				const pool = form.get('pool');
				await backendRequest(RequestCoverageDocument, {
					id: String(ask ?? ''),
					coveredBy: String(pool ?? form.get('coveredBy') ?? ''),
					allTracks: pool !== null
				});
			}
		} catch (err) {
			return fail(400, refusalFor(err));
		}
		return { coverage: String(accept ?? release ?? ask ?? '') };
	},

	/**
	 * Confirm one proposed split, from the row it is shown in.
	 *
	 * The estimate is good enough to plan with, so this is not a gate — it is the moment the
	 * faculty takes the number over from the software. One row at a time and deliberately no
	 * "confirm everything": a proposal is looked at and then confirmed, or the tick means
	 * nothing.
	 */
	confirmSplit: async ({ request }) => {
		const form = await request.formData();
		const moduleId = String(form.get('moduleId') ?? '');

		// Named per module, because this button lives inside the big table form — HTML has no
		// nested forms, so `formaction` sends the whole screen and the action picks out the one
		// row it is about.
		const kinds = form.getAll(`kind:${moduleId}`).map(String);
		const hours = form.getAll(`hours:${moduleId}`).map(String);

		const components: { kind: InstancePartKind; teachingHours: number }[] = [];
		for (let i = 0; i < kinds.length; i++) {
			const kind = kinds[i];
			const raw = (hours[i] ?? '').replace(',', '.').trim();

			// An empty field, or a 0, is how somebody removes an entry — the same reading the
			// module page takes. This editor has no button for it, and a beta tester who typed a
			// 0 got a refusal from the backend and a field that sprang back; "2 Vorlesung + 2
			// Vorlesung" was the best they could do from there.
			if (raw === '' || Number(raw) === 0) continue;
			if (!(ALL_PART_KINDS as readonly string[]).includes(kind)) {
				return fail(400, {
					error: 'Unbekannte Art von Lehrveranstaltung.',
					code: '',
					generic: false
				});
			}
			const teachingHours = Number(raw);
			if (!Number.isFinite(teachingHours)) {
				return fail(400, { error: `„${hours[i]}“ ist keine Zahl.`, code: '', generic: false });
			}
			components.push({ kind: kind as InstancePartKind, teachingHours });
		}

		if (components.length === 0) {
			return fail(400, {
				error:
					'Eine Aufteilung braucht mindestens einen Teil. Zum Verwerfen der ganzen Aufteilung die Modulseite benutzen.',
				code: '',
				generic: false
			});
		}

		try {
			await backendRequest(ConfirmSplitDocument, { moduleId, components });
		} catch (err) {
			return fail(400, refusalFor(err));
		}
		// The existing instances keep their parts, and nobody would notice from here: the row
		// shows the split, not the parts. So the preview is asked for at once, the same one the
		// module page asks for after saving a split, and the page offers to carry it over.
		const splitReport = await previewModuleSplit(moduleId);
		return { confirmed: moduleId, splitModuleId: moduleId, splitReport };
	},

	/**
	 * Carry a module's split over to its existing instances — `dryRun=1` for the preview, `0` to do
	 * it. The same mutation and the same two submits as on the module page, reached from a row
	 * whose stored parts have drifted from the split, or from the question after changing it.
	 *
	 * Whether this person may is `policy.MayWriteModuleSplit`, asked by the backend — the same
	 * people who may change the split.
	 */
	applySplit: async ({ request }) => {
		const form = await request.formData();
		const moduleId = String(form.get('moduleId') ?? '');
		const dryRun = form.get('dryRun') !== '0';
		try {
			return { splitModuleId: moduleId, splitReport: await applyModuleSplit(moduleId, dryRun) };
		} catch (err) {
			return fail(400, refusalFor(err));
		}
	}
};
