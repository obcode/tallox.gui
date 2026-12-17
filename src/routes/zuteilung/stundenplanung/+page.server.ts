import { error, fail, redirect } from '@sveltejs/kit';
import { graphql } from '#lib/gql/__generated__/index.ts';
import { backendRequest } from '#lib/server/backend.ts';
import { toRefusal } from '#lib/server/graphqlError.ts';
import { parseTimetableOrder } from '#lib/timetable.ts';
import type { Actions, PageServerLoad } from './$types';

/**
 * The timetabling view: every cohort of a semester with who holds which part, and the tick „ins ZPA
 * übernommen“. Beside the office's own note per cohort it shows the notes the subject group leads
 * wrote on the assignments, each with a tick „erledigt“. For the timetabling office and the dean's office; the backend refuses everybody else
 * (`timetable` is behind policy.MayReadTimetable), and that refusal is the page's 403.
 *
 * Instances and assignments come from the ordinary queries. The timetabling office reads every
 * assignment there, published or not — the backend's filter, not a choice made here.
 */
const TimetableDocument = graphql(`
	query TimetablePage($semester: String!, $withSemester: Boolean!) {
		planningSemester {
			code
		}
		semesters {
			code
		}
		timetable(semester: $semester) @include(if: $withSemester) {
			semester
			assignmentsPublished
			programmes
			reviewed
			reviewsComplete
			transfers {
				courseInstanceId
				transferredAt
				transferredBy
				changedSince
				changes
			}
			notes {
				courseInstanceId
				body
				done
				updatedAt
				updatedBy
			}
			assignmentNotes {
				assignmentId
				done
			}
		}
		courseInstances(semester: $semester) @include(if: $withSemester) {
			id
			track
			programmeSemester
			topic
			delivery
			cie
			taughtInEnglish
			dutyStatus
			programme {
				code
				title
			}
			module {
				id
				name
				offerings {
					isDuty
					spo {
						programme {
							code
						}
					}
				}
			}
			parts {
				id
				kind
				teachingHours
				taughtBy
				sharedAcrossTracks
			}
			borrowedParts {
				part {
					id
					kind
					teachingHours
				}
				fromTrack
				fromProgramme {
					code
				}
			}
			coveredBy {
				acceptedAt
				allTracks
				tracks
				instance {
					track
					programmeSemester
					programme {
						code
					}
				}
			}
		}
		assignments(semester: $semester) @include(if: $withSemester) {
			id
			# The subject group lead's note, read by whoever reads the assignment. Never a wish's note.
			note
			part {
				id
			}
			assignee {
				name
				teacherId
				mail
			}
		}
		# Who is a lecturer on contract or from another faculty: the marker beside a name. The
		# list every account reads; joined to the assignments by id or address in timetable.ts.
		teachers(includeInactive: true) @include(if: $withSemester) {
			id
			mail
			kind
			faculty
		}
	}
`);

const MarkDocument = graphql(`
	mutation MarkTimetableTransferred($semester: String!, $courseInstance: ID!) {
		markTimetableTransferred(semester: $semester, courseInstance: $courseInstance) {
			courseInstanceId
		}
	}
`);

const ClearDocument = graphql(`
	mutation ClearTimetableTransfer($semester: String!, $courseInstance: ID!) {
		clearTimetableTransfer(semester: $semester, courseInstance: $courseInstance)
	}
`);

const NoteDocument = graphql(`
	mutation SetTimetableNote(
		$semester: String!
		$courseInstance: ID!
		$body: String!
		$done: Boolean!
	) {
		setTimetableNote(
			semester: $semester
			courseInstance: $courseInstance
			body: $body
			done: $done
		) {
			courseInstanceId
		}
	}
`);

const AssignmentNoteDocument = graphql(`
	mutation SetTimetableAssignmentNoteDone($semester: String!, $assignment: ID!, $done: Boolean!) {
		setTimetableAssignmentNoteDone(semester: $semester, assignment: $assignment, done: $done) {
			assignmentId
		}
	}
`);

export const load: PageServerLoad = async ({ url }) => {
	const semester = url.searchParams.get('semester') ?? '';
	const order = parseTimetableOrder(url.searchParams.get('sortierung'));

	let data;
	try {
		data = await backendRequest(TimetableDocument, { semester, withSemester: semester !== '' });
	} catch (err) {
		error(403, toRefusal(err).message);
	}
	// Arriving without a semester lands on the one being planned, and the address says so.
	if (semester === '' && data.planningSemester) {
		redirect(303, `/zuteilung/stundenplanung?semester=${data.planningSemester.code}`);
	}

	return {
		selected: { semester, order },
		semesters: data.semesters,
		timetable: data.timetable ?? null,
		instances: data.courseInstances ?? [],
		assignments: data.assignments ?? [],
		teachers: data.teachers ?? []
	};
};

/** Both actions answer with the instance id, so that a refusal is shown in its row. */
async function toggle(request: Request, transferred: boolean) {
	const form = await request.formData();
	const semester = String(form.get('semester') ?? '');
	const courseInstance = String(form.get('courseInstance') ?? '');
	if (semester === '' || courseInstance === '') {
		return fail(400, { id: courseInstance, error: 'Diese Veranstaltung gibt es nicht.' });
	}
	try {
		if (transferred) await backendRequest(MarkDocument, { semester, courseInstance });
		else await backendRequest(ClearDocument, { semester, courseInstance });
	} catch (err) {
		return fail(400, { id: courseInstance, error: toRefusal(err).message });
	}
	return { id: courseInstance, error: null };
}

/** The note of one row: an empty text removes it — the backend decides that, too. */
async function note(request: Request) {
	const form = await request.formData();
	const semester = String(form.get('semester') ?? '');
	const courseInstance = String(form.get('courseInstance') ?? '');
	const body = String(form.get('body') ?? '');
	const done = form.get('done') === 'on';
	if (semester === '' || courseInstance === '') {
		return fail(400, { id: courseInstance, error: 'Diese Veranstaltung gibt es nicht.' });
	}
	try {
		await backendRequest(NoteDocument, { semester, courseInstance, body, done });
	} catch (err) {
		return fail(400, { id: courseInstance, error: toRefusal(err).message });
	}
	return { id: courseInstance, error: null };
}

/**
 * The tick on a note from the assignment. Answers with the row's id, so that a refusal is shown in
 * its row.
 */
async function assignmentNote(request: Request) {
	const form = await request.formData();
	const semester = String(form.get('semester') ?? '');
	const courseInstance = String(form.get('courseInstance') ?? '');
	const assignment = String(form.get('assignment') ?? '');
	const done = form.get('done') === 'true';
	if (semester === '' || assignment === '') {
		return fail(400, { id: courseInstance, error: 'Diese Zuteilung gibt es nicht.' });
	}
	try {
		await backendRequest(AssignmentNoteDocument, { semester, assignment, done });
	} catch (err) {
		return fail(400, { id: courseInstance, error: toRefusal(err).message });
	}
	return { id: courseInstance, error: null };
}

export const actions: Actions = {
	mark: async ({ request }) => toggle(request, true),
	clear: async ({ request }) => toggle(request, false),
	note: async ({ request }) => note(request),
	assignmentNote: async ({ request }) => assignmentNote(request)
};
