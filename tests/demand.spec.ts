import { expect, type Locator } from '@playwright/test';
import { PERSONAS, gotoRendered, gotoInteractive, test } from './fixtures';
import { runSql } from './psql';
import { ASSIGNMENTS, CATALOGUE, DEMAND, SEMESTERS, demandResetSql } from './seed';
import { semesterShortName } from '../src/lib/semester';

/**
 * Planning a semester's demand, end to end.
 *
 * Serial, and the reason is the domain rather than the framework: these tests plan the same study
 * programme in the same semester, and an instance is unique in (semester, module, programme,
 * cohort). Two of them at once would meet on that constraint.
 */
test.describe.configure({ mode: 'serial' });

// Not only in the global setup: a retry re-runs this whole group, and without this the second
// attempt would start against what the first one saved.
test.beforeAll(() => {
	runSql(demandResetSql(), 'clearing the demand of the test programme');
});

// The planning table, not the overview. `/bedarf` opens read-only for everybody now, and the
// table is what these tests are about — so they ask for it the same way the toggle does.
const DEMAND_URL = `/bedarf?semester=${DEMAND.semester}&studiengang=${CATALOGUE.programme}&bearbeiten=1`;

/** A programme that exists only to be retired, so that no other spec's row moves under it. */
const RETIRABLE = 'E2R';

/**
 * The study programme that holds the shared event, and its instance of the split module.
 *
 * Its own, so that no other spec's arrangements and this one's can meet.
 */
const COVERAGE = {
	// Ids in the 90s: everything below is taken by seed.ts, and the first attempt at this fixture
	// picked one the assignment spec already owns.
	programme: 'E2H',
	instance: '0e2e0000-0000-4000-8000-000000000091'
} as const;

/** A SQL string literal. The fixture codes are ours, but building SQL by hand deserves the habit. */
function quoted(value: string): string {
	return `'${value.replaceAll("'", "''")}'`;
}

/**
 * Opens the row's menu — the popover with what a planned row seldom needs: the split, one
 * lecture for all cohorts, holding a cohort together with another programme.
 */
async function openRowMenu(row: Locator): Promise<void> {
	await row.getByRole('button', { name: /^Weitere Einstellungen für/ }).click();
}

/**
 * Asserts that a badge holds its own text and covers none of the controls beside it.
 *
 * daisyUI gives a badge the height of one line. A sentence that wraps in a narrow column then
 * spills out of its frame and over the stepper and select next to it — and the frame's bounding
 * box alone never shows that, because it stays one line high. So both: the text fits the box,
 * and the box meets no control in the same line of the cell.
 */
async function expectBadgeClearOfControls(badge: Locator): Promise<void> {
	const overflow = await badge.evaluate((el) => el.scrollHeight - el.clientHeight);
	expect(overflow, 'badge text spills out of its frame').toBeLessThanOrEqual(1);

	const box = await badge.boundingBox();
	expect(box).not.toBeNull();
	const controls = badge.locator('xpath=..').locator('input:not([type=hidden]), select, button');
	for (const control of await controls.all()) {
		if (!(await control.isVisible())) continue;
		const other = await control.boundingBox();
		if (!box || !other) continue;
		const overlaps =
			box.x < other.x + other.width - 1 &&
			other.x < box.x + box.width - 1 &&
			box.y < other.y + other.height - 1 &&
			other.y < box.y + box.height - 1;
		expect(overlaps, `badge overlaps ${await control.getAttribute('aria-label')}`).toBe(false);
	}
}

test.describe('the demand table', () => {
	test('arrives prefilled from the previous comparable semester', async ({
		asPersona,
		checkA11y
	}) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		await expect(page.getByRole('heading', { name: 'Bedarf' })).toBeVisible();

		// The takeover, as a prefilled row rather than a button: what this module had a year ago,
		// marked as a proposal and worth nothing until somebody saves.
		const row = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await expect(row.getByText('Vorschlag aus')).toBeVisible();
		// And the page says what that means before it happens: the table saves itself, so the
		// first change anybody makes adopts the proposal with it.
		await expect(
			page.getByText(/vorbelegt — wird mit der nächsten Änderung übernommen/)
		).toBeVisible();
		await expect(row.locator('input[name="offer"]')).toBeChecked();
		await expect(row.getByRole('spinbutton', { name: /^Gruppen von/ })).toHaveValue('2');

		// The cohort year is the axis the table is grouped by.
		await expect(page.getByRole('heading', { name: /1\. Fachsemester/ })).toBeVisible();

		// And a module nobody has split yet shows a guess, which says so — and cannot be ticked
		// until somebody confirms it: no instance is made from a guess.
		const guess = page.getByRole('row', { name: /E2E Modul zum Bestätigen/ }).first();
		await expect(guess.getByText('geschätzt')).toBeVisible();
		await expect(guess.locator('input[name="offer"]')).toBeDisabled();
		// Six hours, and the rule this morning changed: four of lecture and two of laboratory.
		await expect(guess.getByText('Vorlesung 4 + Praktikum 2 SWS')).toBeVisible();

		await checkA11y(page);
	});

	test('saves itself, with cohorts that need not be alike', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		// A second module beside the prefilled one. Its split is only a guess, so it is confirmed
		// first — from the row it is shown in — and the confirmed split is the one that was shown.
		const unconfirmed = page.getByRole('row', { name: /E2E Modul zum Bestätigen/ }).first();
		// Exact: the module is called "…zum Bestätigen", and every stepper in its row carries its
		// name — a substring match finds five buttons and none of them this one.
		await unconfirmed.getByRole('button', { name: 'bestätigen', exact: true }).click();
		const guess = page.getByRole('row', { name: /E2E Modul zum Bestätigen/ }).first();
		await expect(guess.getByText('geschätzt')).toHaveCount(0);
		await expect(guess.getByText('Vorlesung 4 + Praktikum 2 SWS')).toBeVisible();

		// Then the tick. Nothing else: the tick is a decision, and a decision that sits in a
		// browser waiting for a second act is one a closed tab undoes.
		await guess.locator('input[name="offer"]').check();

		// The SWS column answers before anything is saved: a six-hour module with one laboratory
		// group is six hours of teaching. It used to say "—" for every row of a semester nobody
		// had planned yet, which is every row on the day this page is most used.
		await expect(guess.getByText('6 SWS')).toBeVisible();

		await expect(page.getByText('2 angelegt')).toBeVisible({ timeout: 15_000 });
		// A four-hour module with two laboratory groups is six hours of teaching, and a six-hour
		// one with one group is six more.
		await expect(page.getByText('12 SWS geplant')).toBeVisible();

		// A second cohort for one of them, with three groups where the first has two.
		const row = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await row.getByRole('button', { name: /Ein Zug mehr/ }).click();
		await page.getByRole('spinbutton', { name: 'Gruppen von Zug B' }).fill('3');

		await expect(page.getByText('1 angelegt')).toBeVisible({ timeout: 15_000 });
		// E2E1A and E2E1B, and the first one was renamed rather than replaced.
		// Visible only: the row's menu names the cohorts too, and it is closed.
		await expect(page.getByText('E2E1A').filter({ visible: true })).toBeVisible();
		await expect(page.getByText('E2E1B').filter({ visible: true })).toBeVisible();
		await expect(page.getByRole('spinbutton', { name: 'Gruppen von Zug A' })).toHaveValue('2');
		await expect(page.getByRole('spinbutton', { name: 'Gruppen von Zug B' })).toHaveValue('3');
	});

	// Reported from Collab: once the wish round had run, two cohorts could not be merged into one
	// any more — the wish on the cohort that went held it in place, and the save said "1 nicht
	// möglich". The faculty plans iteratively, so the wishes now move to the cohort that stays.
	test('merges two cohorts after the wish round, and the wish moves along', async ({
		asPersona
	}) => {
		const onCohort = (track: string) =>
			`SELECT 1 FROM wish w
			   JOIN course_instance c ON c.id = w.course_instance_id
			   JOIN semester s ON s.id = c.semester_id
			   JOIN person p ON p.id = w.person_id
			  WHERE c.module_id = '${CATALOGUE.split}' AND c.track = ${quoted(track)}
			    AND s.code = ${quoted(DEMAND.semester)} AND p.mail = 'dekanat@example.org'`;
		const removeWish = `DELETE FROM wish WHERE course_instance_id IN
		    (SELECT id FROM course_instance WHERE module_id = '${CATALOGUE.split}')
		    AND person_id = (SELECT id FROM person WHERE mail = 'dekanat@example.org');`;

		// Fuenf, for the reason seed.ts gives: nobody asserts about Fuenf's own entries.
		runSql(
			`INSERT INTO wish (course_instance_id, person_id, priority, note)
			 SELECT c.id, p.id, 1, '' FROM course_instance c
			   JOIN semester s ON s.id = c.semester_id, person p
			  WHERE c.module_id = '${CATALOGUE.split}' AND c.track = 'B'
			    AND s.code = ${quoted(DEMAND.semester)} AND p.mail = 'dekanat@example.org';`,
			'a wish on the second cohort'
		);

		try {
			const page = await asPersona(PERSONAS.vier);
			await gotoRendered(page, DEMAND_URL);

			const row = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
			await row.getByRole('button', { name: /Ein Zug weniger/ }).click();

			const dialog = page.getByRole('dialog');
			await expect(dialog).toBeVisible({ timeout: 15_000 });
			await expect(dialog.getByText(/gehen Wünsche für einen wegfallenden Zug/)).toBeVisible();
			await dialog.getByRole('button', { name: 'Zurückziehen und speichern' }).click();

			await expect(page.getByText('1 zurückgezogen')).toBeVisible({ timeout: 15_000 });
			await expect(page.getByText(/nicht möglich/)).toHaveCount(0);
			await expect(page.getByRole('spinbutton', { name: 'Gruppen von Zug B' })).toHaveCount(0);

			// The wish is on the cohort that stayed — which lost its letter, since one cohort is
			// unlettered (E2E1A became E2E1). Asserted in the database: the lead's wish screen would
			// show it too, but that is a different page with its own spec.
			runSql(
				`DO $$ BEGIN
				   IF NOT EXISTS (${onCohort('')}) THEN
				     RAISE EXCEPTION 'the wish did not move to the cohort that stays';
				   END IF;
				 END $$;`,
				'checking that the wish moved to the cohort that stays'
			);

			// Back to two cohorts for the tests that follow, as "saves itself" left them.
			await page
				.getByRole('row', { name: /E2E Modul mit Aufteilung/ })
				.first()
				.getByRole('button', { name: /Ein Zug mehr/ })
				.click();
			await page.getByRole('spinbutton', { name: 'Gruppen von Zug B' }).fill('3');
			await expect(page.getByText('1 angelegt')).toBeVisible({ timeout: 15_000 });
		} finally {
			runSql(removeWish, 'removing the wish again');
		}
	});

	// The sentence beside the row, for the reader who would otherwise take four cohorts of one
	// module for a mistake. Kept while it is typed, saved when the field is left — a sentence is
	// not finished at its third letter — and shown where the demand is read, not only where it is
	// planned.
	test('keeps a sentence beside the row, and shows it where the demand is read', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		const note = page.getByRole('textbox', { name: 'Notiz zu E2E Modul mit Aufteilung' });
		await note.fill('E2E: IF4 (alt) und IF2 (neu)');
		await expect(page.locator('main').getByText('noch nicht gespeichert')).toBeVisible();
		await note.press('Tab');
		await expect(page.getByText('Gespeichert', { exact: true })).toBeVisible({ timeout: 15_000 });

		await gotoRendered(page, DEMAND_URL);
		await expect(
			page.getByRole('textbox', { name: 'Notiz zu E2E Modul mit Aufteilung' })
		).toHaveValue('E2E: IF4 (alt) und IF2 (neu)');

		// Both cohorts carry it, and the overview says it once, beside the module.
		await gotoRendered(
			page,
			`/bedarf?semester=${DEMAND.semester}&studiengang=${CATALOGUE.programme}`
		);
		await expect(page.getByText('E2E: IF4 (alt) und IF2 (neu)')).toBeVisible();
	});

	// A name beats the term. The seed's unsplit module runs only in the summer, and the demand
	// semester is a winter: without a search it is hidden, and with its name typed it is there —
	// without the switch that widens the term, which somebody who knows the module's name has
	// no reason to look for.
	test('finds a module of the other term by its name, without widening the term', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, `${DEMAND_URL}&q=ohne+Aufteilung`);

		await expect(page.getByRole('row', { name: /E2E Modul ohne Aufteilung/ })).toBeVisible();
		await expect(page.getByRole('checkbox', { name: /^auch Module/ })).not.toBeChecked();

		await gotoRendered(page, DEMAND_URL);
		await expect(page.getByRole('row', { name: /E2E Modul ohne Aufteilung/ })).toHaveCount(0);
	});

	// One lecture for both cohorts: it happens once and its hours count once. Never the default —
	// every cohort holds its own until somebody says otherwise — so the saying-so has to be here,
	// and so does the way back.
	test('holds one lecture for both cohorts, and undoes it', async ({ asPersona, checkA11y }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		const row = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await expect(row.getByText('14 SWS')).toBeVisible();

		// Behind the row's menu, not in the row: the table was full of buttons almost no row
		// ever needs. The menu is a popover — checked for accessibility while it is open, because
		// the regular sweep only ever sees it closed.
		await openRowMenu(row);
		await expect(page.getByRole('heading', { name: 'Vorlesung', exact: true })).toBeVisible();
		await checkA11y(page);
		await page.getByRole('button', { name: 'Vorlesung zusammenlegen' }).click();

		// Six hours instead of seven per cohort's worth: the lecture is held once now.
		await expect(page.getByText('Vorlesung geteilt').first()).toBeVisible();
		const merged = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await expect(merged.getByText('12 SWS')).toBeVisible();

		await openRowMenu(merged);
		await page.getByRole('button', { name: 'Vorlesung trennen' }).click();
		await expect(page.getByText('Vorlesung geteilt')).toHaveCount(0);
	});

	// The other half of the estimate: it is a guess, so it has to be correctable where it is
	// shown. "Four and two instead of three and three" is two fields, not a trip to another page —
	// least of all from a screen where fifteen ticks are waiting to be saved.
	test('corrects a split from the row it is shown in', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		// Its own module, because this writes: the seed clears its split before every run, so a
		// failure halfway leaves nothing behind for the next one to trip over.
		const row = page.getByRole('row', { name: /E2E Modul zum Ändern/ }).first();
		await expect(row.getByText('Vorlesung 2 + Praktikum 2 SWS')).toBeVisible();
		await expect(row.getByText('geschätzt')).toBeVisible();

		// Exact again: the module is called "…zum Ändern", so every stepper in its row carries the
		// word in its label.
		await row.getByRole('button', { name: 'ändern', exact: true }).click();
		await page.getByRole('textbox', { name: /SWS des 1\. Teils/ }).fill('3');
		await page.getByRole('textbox', { name: /SWS des 2\. Teils/ }).fill('1');
		// Exact: "Bedarf speichern" stands at the foot of the same form.
		await page.getByRole('button', { name: 'speichern', exact: true }).click();

		const corrected = page.getByRole('row', { name: /E2E Modul zum Ändern/ }).first();
		await expect(corrected.getByText('Vorlesung 3 + Praktikum 1 SWS')).toBeVisible();
		// And it is the faculty's own statement now, not a guess.
		await expect(corrected.getByText('geschätzt')).toHaveCount(0);
	});

	// Taking an entry away from the row: a 0 is how people say "none of this", and a beta tester
	// who typed one got a refusal and a field that sprang back — and saved "Vorlesung 2 +
	// Vorlesung 2" instead. The row says how an entry goes now, and a 0 does it.
	test('removes a part of the split with a 0, from the row', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		// Confirmed by the test before, so "ändern" has left the row for its menu: the trio
		// "geschätzt / bestätigen / ändern" stays inline only while there is still something to do.
		const row = page.getByRole('row', { name: /E2E Modul zum Ändern/ }).first();
		await expect(row.getByRole('button', { name: 'ändern', exact: true })).toHaveCount(0);
		await openRowMenu(row);
		await page.getByRole('button', { name: 'Aufteilung ändern' }).click();
		await expect(page.getByText('Leer oder 0 entfernt einen Teil.')).toBeVisible();
		await page.getByRole('textbox', { name: /SWS des 1\. Teils/ }).fill('4');
		await page.getByRole('textbox', { name: /SWS des 2\. Teils/ }).fill('0');
		await page.getByRole('button', { name: 'speichern', exact: true }).click();

		const shortened = page.getByRole('row', { name: /E2E Modul zum Ändern/ }).first();
		await expect(shortened.getByText('Vorlesung 4 SWS')).toBeVisible();
	});

	// A tick taken away is a statement, and from the wish phase onwards somebody's entry may be
	// behind it — so it is shown before it is acted on.
	test('asks before it withdraws anything', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		const row = page.getByRole('row', { name: /E2E Modul zum Bestätigen/ }).first();
		await row.locator('input[name="offer"]').uncheck();

		// The one change that does not happen by itself: it is shown before it is done.
		await expect(page.getByRole('heading', { name: /Bitte bestätigen/ })).toBeVisible({
			timeout: 15_000
		});
		await expect(page.getByText(/zieht 1 Instanz/)).toBeVisible();

		// Nothing has happened yet: the summary of a save is what says something did.
		await expect(page.getByText('zurückgezogen.')).toHaveCount(0);
		await expect(page.getByRole('row', { name: /E2E Modul zum Bestätigen/ }).first()).toBeVisible();

		await page.getByRole('button', { name: 'Zurückziehen und speichern' }).click();
		await expect(page.getByText('1 zurückgezogen')).toBeVisible();
	});

	// Reported: a module somebody had wished for could not be taken out of the demand, and the save
	// said only "1 nicht möglich". Now the refusal names module and reason, and a second tick in
	// the dialog withdraws it anyway, the wishes lapsing.
	test('names why a withdrawal failed, and withdraws despite wishes after a second tick', async ({
		asPersona
	}) => {
		const wished = `SELECT 1 FROM wish w
		   JOIN course_instance c ON c.id = w.course_instance_id
		  WHERE c.module_id = '${CATALOGUE.confirmable}'`;
		const cleanUp = `DELETE FROM wish WHERE course_instance_id IN
		    (SELECT id FROM course_instance WHERE module_id = '${CATALOGUE.confirmable}');
		  DELETE FROM lapsed_wish WHERE module_id = '${CATALOGUE.confirmable}';`;

		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);
		const row = () => page.getByRole('row', { name: /E2E Modul zum Bestätigen/ }).first();

		// Offered again — the test before withdrew it — and then somebody wishes for it. Fuenf, for
		// the reason seed.ts gives.
		await row().locator('input[name="offer"]').check();
		await expect(page.getByText('1 angelegt')).toBeVisible({ timeout: 15_000 });
		runSql(
			`INSERT INTO wish (course_instance_id, person_id, priority, note)
			 SELECT c.id, p.id, 1, '' FROM course_instance c
			   JOIN semester s ON s.id = c.semester_id, person p
			  WHERE c.module_id = '${CATALOGUE.confirmable}' AND s.code = ${quoted(DEMAND.semester)}
			    AND p.mail = 'dekanat@example.org';`,
			'a wish on the module to withdraw'
		);

		try {
			await gotoRendered(page, DEMAND_URL);
			await row().locator('input[name="offer"]').uncheck();

			// Without the extra tick: refused, with module and reason.
			const dialog = page.getByRole('dialog');
			await expect(dialog).toBeVisible({ timeout: 15_000 });
			const drop = dialog.getByRole('checkbox', { name: /E2E Modul zum Bestätigen/ });
			await expect(drop).not.toBeChecked();
			await dialog.getByRole('button', { name: 'Zurückziehen und speichern' }).click();
			await expect(
				page.getByText(/Nicht möglich — E2E Modul zum Bestätigen: hierfür haben sich/)
			).toBeVisible({ timeout: 15_000 });
			runSql(
				`DO $$ BEGIN IF NOT EXISTS (${wished}) THEN
				   RAISE EXCEPTION 'the wish went without the tick'; END IF; END $$;`,
				'checking the wish is still there'
			);

			// With it: withdrawn, the wish lapses.
			await gotoRendered(page, DEMAND_URL);
			await row().locator('input[name="offer"]').uncheck();
			await expect(dialog).toBeVisible({ timeout: 15_000 });
			await dialog.getByRole('checkbox', { name: /E2E Modul zum Bestätigen/ }).check();
			await dialog.getByRole('button', { name: 'Zurückziehen und speichern' }).click();
			await expect(page.getByText('1 zurückgezogen')).toBeVisible({ timeout: 15_000 });
			await expect(page.getByText(/Nicht möglich/)).toHaveCount(0);
			runSql(
				`DO $$ BEGIN IF EXISTS (${wished}) THEN
				   RAISE EXCEPTION 'the wish survived the withdrawal'; END IF; END $$;`,
				'checking the wish lapsed'
			);
		} finally {
			runSql(cleanUp, 'removing the wish again');
		}
	});

	// Reported from the beta: withdrawing one module offered to withdraw two cohorts of another,
	// whose tick was greyed out. It had been planned while its split was still an estimate, which
	// the table no longer allows — so the box was disabled, a disabled box is not submitted, and
	// the save read the missing tick as "unticked". Every save of the screen, not only a withdrawal.
	test('leaves a cohort alone whose tick cannot be clicked', async ({ asPersona }) => {
		const legacy = '0e2e0000-0000-4000-8000-000000000092';
		const cleanUp = `DELETE FROM course_instance WHERE id = '${legacy}'
		   OR (module_id = '${CATALOGUE.confirmable}' AND semester_id =
		       (SELECT id FROM semester WHERE code = ${quoted(DEMAND.semester)}));`;
		// The split back to a guess, and a cohort that was planned on it before the rule.
		runSql(
			`DELETE FROM course_instance WHERE module_id = '${CATALOGUE.correctable}';
			 DELETE FROM module_component WHERE module_id = '${CATALOGUE.correctable}';
			 INSERT INTO course_instance (id, semester_id, module_id, programme_id, track)
			 SELECT '${legacy}', s.id, '${CATALOGUE.correctable}', p.id, ''
			   FROM semester s, programme p
			  WHERE s.code = ${quoted(DEMAND.semester)} AND p.code = ${quoted(CATALOGUE.programme)};
			 INSERT INTO instance_part (course_instance_id, kind, position, teaching_hours)
			 VALUES ('${legacy}', 'LECTURE', 0, 2), ('${legacy}', 'LAB', 1, 2);`,
			'a cohort planned on an estimated split'
		);

		try {
			const page = await asPersona(PERSONAS.vier);
			await gotoRendered(page, DEMAND_URL);

			const tick = (name: RegExp) =>
				page.getByRole('row', { name }).first().locator('input[type="checkbox"][name="offer"]');
			await expect(tick(/E2E Modul zum Ändern/)).toBeChecked();
			await expect(tick(/E2E Modul zum Ändern/)).toBeDisabled();

			// Any save sends every row. This one only adds, so it must go through without asking.
			await tick(/E2E Modul zum Bestätigen/).check();
			// The report says „0 zurückgezogen“ for five seconds, exactly as long as a negative
			// expectation waits, so the count is read from the report rather than raced against it.
			await expect(page.getByText('1 angelegt, 0 geändert, 0 zurückgezogen')).toBeVisible({
				timeout: 15_000
			});
			await expect(page.getByRole('heading', { name: /Bitte bestätigen/ })).toHaveCount(0);
			await expect(page.getByText(/[1-9]\d* zurückgezogen/)).toHaveCount(0);
			await expect(tick(/E2E Modul zum Ändern/)).toBeChecked();
		} finally {
			// Back to where the test before left the table, for the ones that follow.
			runSql(cleanUp, 'removing the estimated cohort again');
		}
	});

	// The first thing anybody plans in a semester nobody has touched — the ordinary way this
	// screen gets used, and the case that failed in production: the preview the save runs first
	// had no semester row to point at, and the person got "Das hat nicht geklappt".
	test('plans the first demand of a semester nobody has touched', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(
			page,
			`/bedarf?semester=${SEMESTERS.untouched}&studiengang=${CATALOGUE.programme}&bearbeiten=1`
		);

		const row = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		// Nothing is planned here yet, and nothing was a year ago either: no prefill, no ticks.
		await expect(row.locator('input[name="offer"]')).not.toBeChecked();
		await row.locator('input[name="offer"]').check();

		await expect(page.getByText('1 angelegt')).toBeVisible({ timeout: 15_000 });
	});

	// The page saves after every click, so what it says about saving must not move anything: it
	// used to appear between the heading and the table, and every click pushed the table down and
	// pulled it back. Measured rather than described, because "es verschiebt sich" is exactly the
	// kind of defect a screenshot in a report cannot show.
	test('says what it saved without moving the table', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		// Relative to the document, not to the viewport. boundingBox() reports viewport
		// coordinates, so a click that scrolls the button into view moves every number on the
		// page — which says nothing about whether the table moved, and made this test depend on
		// how tall the filter card happens to be.
		const box = async () => {
			const scroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
			const table = await page.locator('table').first().boundingBox();
			const sws = await page.getByRole('columnheader', { name: 'SWS' }).first().boundingBox();
			return {
				y: Math.round((table?.y ?? 0) + scroll.y),
				x: Math.round((sws?.x ?? 0) + scroll.x)
			};
		};

		const before = await box();
		await page
			.getByRole('button', { name: /^Eine Gruppe mehr/ })
			.first()
			.click();

		await expect(page.getByText(/geändert/)).toBeVisible({ timeout: 15_000 });
		expect(await box(), 'the table moved while the page reported a save').toEqual(before);

		// And the columns of every cohort year are the same columns, which they were not while
		// each block sized itself to its own contents.
		const heads = page.getByRole('columnheader', { name: 'Aufteilung' });
		const first = await heads.first().boundingBox();
		for (let i = 1; i < (await heads.count()); i++) {
			expect(Math.round((await heads.nth(i).boundingBox())?.x ?? 0)).toBe(
				Math.round(first?.x ?? 0)
			);
		}
	});

	// Reading the demand needs an account and no role — it is what the wish phase is about — and
	// what a lecturer gets is the overview rather than the planning table with its controls
	// switched off. The address here asks for the table; the permission decides.
	test('a lecturer reads the overview, even when the address asks to edit', async ({
		asPersona,
		checkA11y
	}) => {
		const page = await asPersona(PERSONAS.eins);
		await gotoRendered(page, DEMAND_URL);

		// The overview, told apart from the planning table by the column only it has. Both show
		// one row per module and both have a "Züge" column, so the cohorts are not the tell —
		// what the overview lists and the planning table does not is the parts.
		await expect(page.getByRole('columnheader', { name: 'Teile' }).first()).toBeVisible();
		await expect(
			page.getByRole('link', { name: 'E2E Modul mit Aufteilung' }).first()
		).toBeVisible();

		await expect(page.getByRole('button', { name: 'Bedarf speichern' })).toHaveCount(0);
		await expect(page.getByRole('button', { name: 'Bearbeiten' })).toHaveCount(0);
		await expect(page.getByRole('columnheader', { name: 'Gruppen' })).toHaveCount(0);

		await checkA11y(page);
	});

	// The toggle, from the side that has the permission: the overview first, the table on the
	// button — and the address carries which one, so the link a colleague gets shows the same.
	test('a planner arrives at the overview and switches into the table', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(
			page,
			`/bedarf?semester=${DEMAND.semester}&studiengang=${CATALOGUE.programme}`
		);

		await expect(page.getByRole('columnheader', { name: 'Teile' }).first()).toBeVisible();

		await page.getByRole('button', { name: 'Bearbeiten' }).click();

		await expect(page.getByRole('columnheader', { name: 'Gruppen' }).first()).toBeVisible();
		await expect(page).toHaveURL(/bearbeiten=1/);
		await expect(page.getByRole('button', { name: 'Bedarf speichern' })).toBeVisible();

		// And back, without losing the semester and the programme on the way.
		await page.getByRole('button', { name: 'Ansicht' }).click();
		await expect(page.getByRole('columnheader', { name: 'Teile' }).first()).toBeVisible();
		await expect(page).toHaveURL(new RegExp(`studiengang=${CATALOGUE.programme}`));
	});

	// The escape hatch: a module that is in no catalogue of this programme and has to be offered
	// anyway. Allowed in the backend all along — the permission hangs off the programme of the
	// instance, never off the home of the module — and until now there was no way to say so from
	// the screen.
	test('fetches in a module from another programme, and can take it back', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		// It is not in the table: the catalogue query is filtered to this programme.
		await expect(page.getByRole('row', { name: /E2E Fremdmodul/ })).toHaveCount(0);

		// Behind a disclosure: it is the exception, and an open search box beside the filters
		// would read as a second way to filter the table.
		await page.getByText('Fach aus einem anderen Studiengang hereinholen').click();
		await page.getByRole('searchbox', { name: 'Modul suchen' }).fill('Fremdmodul');
		await page.getByRole('button', { name: 'Suchen' }).click();

		const hit = page.getByRole('listitem').filter({ hasText: 'E2E Fremdmodul' });
		await expect(hit.getByText(CATALOGUE.otherProgramme)).toBeVisible();
		await hit.getByRole('button', { name: 'in den Bedarf übernehmen' }).click();

		// Now it is a row of the table like any other, marked as one the filter did not produce
		// — which is what makes it possible to untick it again.
		const row = page.getByRole('row', { name: /E2E Fremdmodul/ });
		await expect(row).toBeVisible();
		await expect(row.getByText('außerhalb des Filters')).toBeVisible();
		await expect(row.locator('input[name="offer"]')).toBeChecked();

		// And back out. planDemand only touches the modules on the screen, so a row that is
		// visible is a row that can be withdrawn.
		await row.locator('input[name="offer"]').uncheck();
		await page.getByRole('button', { name: 'Zurückziehen und speichern' }).click();
		await expect(page.getByText('1 zurückgezogen')).toBeVisible({ timeout: 15_000 });
	});

	// The FWP placeholder, and the sentence the whole design rests on: three of them are three
	// cohorts of one. Not a workaround — three offerings of one module in one programme and
	// semester have to differ in their cohort, so the identity says it already, and the table
	// expresses it with the stepper it has.
	test('an FWP placeholder is planned like any other module, and three are three cohorts', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		await page.getByText('Eigene Lehrveranstaltung oder FWP-Platzhalter anlegen').click();
		await page.getByRole('textbox', { name: 'Name' }).fill('FWP-Platzhalter (technisch)');
		await page.getByLabel('Art der Lehrveranstaltung').selectOption('FWP_PLACEHOLDER');
		await page.getByRole('button', { name: 'Anlegen und anmelden' }).click();

		const row = page.getByRole('row', { name: /FWP-Platzhalter \(technisch\)/ });
		await expect(row).toBeVisible();
		// The badge, not the name — exact, because the name begins with the same word.
		await expect(row.getByText('FWP-Platzhalter', { exact: true })).toBeVisible();
		await expect(row.locator('input[name="offer"]')).toBeChecked();

		// A placeholder holds no lecture two cohorts could share: three FWPs are three different
		// subjects, not three cohorts of one.
		await expect(row.getByRole('button', { name: 'Vorlesung zusammenlegen' })).toHaveCount(0);

		// Three of them.
		const tracks = row.getByRole('spinbutton', { name: /^Züge von/ });
		await tracks.fill('3');
		await expect(page.getByText(/angelegt/)).toBeVisible({ timeout: 15_000 });

		await expect(page.getByRole('row', { name: /FWP-Platzhalter/ })).toHaveCount(1);
		// `?` rather than a number: a local course counts in no set of regulations, so there is
		// nothing to seed the cohort year from. The gap is spelled out instead of left off —
		// E2E1A and E2EA differ by one character and mean quite different things.
		await expect(row.getByText('E2E?A')).toBeVisible();
		await expect(row.getByText('E2E?C')).toBeVisible();
	});

	// The umbrella seminar: the examination office holds one module, the faculty runs one seminar
	// per cohort, and the topic says which. Saved with the table, read back after a reload, and a
	// row of its own in the overview — fourteen seminars as columns would widen every row.
	test('an umbrella seminar names each of its cohorts', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		await page.getByText('Eigene Lehrveranstaltung oder FWP-Platzhalter anlegen').click();
		await page.getByRole('textbox', { name: 'Name' }).fill('E2E Sammelseminar');
		await page.getByRole('button', { name: 'Anlegen und anmelden' }).click();

		const row = page.getByRole('row', { name: /E2E Sammelseminar/ });
		await row.getByRole('spinbutton', { name: /^Züge von/ }).fill('3');
		await expect(page.getByText(/angelegt/)).toBeVisible({ timeout: 15_000 });

		const topic = row.getByRole('textbox', { name: /^Thema von E2E Sammelseminar in E2E\?B$/ });
		// The table saves itself a moment after a field is left; wait for that save, not for a
		// message the cohorts' creation already left on the screen.
		const saved = page.waitForResponse(
			(r) => r.request().method() === 'POST' && r.url().includes('/plan'),
			{ timeout: 15_000 }
		);
		await topic.fill('Design Thinking');
		await topic.blur();
		await saved;

		await gotoRendered(page, DEMAND_URL);
		await expect(
			page
				.getByRole('row', { name: /E2E Sammelseminar/ })
				.getByRole('textbox', { name: /in E2E\?B$/ })
		).toHaveValue('Design Thinking');

		// The overview: the named cohort is a row of its own, the other two stay together.
		await gotoRendered(
			page,
			`/bedarf?semester=${DEMAND.semester}&studiengang=${CATALOGUE.programme}`
		);
		await expect(page.getByRole('row', { name: /E2E Sammelseminar Design Thinking/ })).toHaveCount(
			1
		);
		await expect(page.getByRole('row', { name: /E2E Sammelseminar/ })).toHaveCount(2);
	});

	// One chosen track out of the middle, not only the last one: „−“ takes the last letter, and a
	// seminar with many tracks needs to lose C and keep D as it is. The letters do not move up, a
	// track somebody holds is refused with the repair, and „+“ fills the gap again.
	test('withdraws one chosen track, and the others keep their letter, topic and assignee', async ({
		asPersona,
		checkA11y
	}) => {
		const name = 'E2E Seminar mit Lücke';
		const moduleOf = `(SELECT id FROM module WHERE name = ${quoted(name)} AND source = 'LOCAL')`;
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		await page.getByText('Eigene Lehrveranstaltung oder FWP-Platzhalter anlegen').click();
		await page.getByRole('textbox', { name: 'Name' }).fill(name);
		await page.getByRole('button', { name: 'Anlegen und anmelden' }).click();

		const row = () => page.getByRole('row', { name: new RegExp(name) });
		const planned = page.waitForResponse(
			(r) => r.request().method() === 'POST' && r.url().includes('/plan'),
			{ timeout: 15_000 }
		);
		await row()
			.getByRole('spinbutton', { name: /^Züge von/ })
			.fill('4');
		await planned;

		try {
			// A topic on every track and somebody on B's first part, set in the database: how they
			// got there is other tests' business, that they survive is this one's.
			runSql(
				`UPDATE course_instance SET topic = 'Thema ' || track WHERE module_id = ${moduleOf};
				 INSERT INTO assignment (instance_part_id, person_id)
				 SELECT ip.id, p.id FROM instance_part ip
				   JOIN course_instance c ON c.id = ip.course_instance_id, person p
				  WHERE c.module_id = ${moduleOf} AND c.track = 'B' AND p.mail = 'dekanat@example.org'
				  ORDER BY ip.position LIMIT 1;`,
				'topics on the tracks and somebody on track B'
			);
			await gotoRendered(page, DEMAND_URL);

			const topic = (track: string) =>
				row().getByRole('textbox', { name: `Thema von ${name} in E2E?${track}` });
			await expect(topic('C')).toHaveValue('Thema C');

			// Asks first, without JavaScript's confirm().
			await row().getByLabel(`Zug E2E?C von ${name} zurückziehen`, { exact: true }).click();
			const confirm = row().getByRole('button', { name: 'Ja, diesen Zug zurückziehen' });
			await expect(confirm).toBeVisible();
			await checkA11y(page);
			await confirm.click();

			await expect(page.getByText(`E2E?C (${name}) ist zurückgezogen`)).toBeVisible({
				timeout: 15_000
			});
			await expect(topic('C')).toHaveCount(0);
			// The question about C does not stay open beside D, which now sits where C was.
			await expect(row().getByRole('button', { name: 'Ja, diesen Zug zurückziehen' })).toHaveCount(
				0
			);
			for (const track of ['A', 'B', 'D']) {
				await expect(topic(track)).toHaveValue(`Thema ${track}`);
			}
			await expect(row().getByRole('spinbutton', { name: /^Züge von/ })).toHaveValue('3');

			// B is held by somebody: refused, with the repair, and nothing moves.
			await row().getByLabel(`Zug E2E?B von ${name} zurückziehen`, { exact: true }).click();
			await row().getByRole('button', { name: 'Ja, diesen Zug zurückziehen' }).click();
			await expect(page.getByText(/E2E\?B .* wurde nicht zurückgezogen/)).toBeVisible({
				timeout: 15_000
			});
			await expect(page.getByText(/Löse zuerst die Zuteilung/)).toBeVisible();
			await expect(topic('B')).toHaveValue('Thema B');

			// „+“ fills the gap: C comes back empty, D keeps its topic.
			const again = page.waitForResponse(
				(r) => r.request().method() === 'POST' && r.url().includes('/plan'),
				{ timeout: 15_000 }
			);
			await row()
				.getByRole('button', { name: `Ein Zug mehr für ${name}` })
				.click();
			await again;
			await gotoRendered(page, DEMAND_URL);
			await expect(topic('C')).toHaveValue('');
			await expect(topic('D')).toHaveValue('Thema D');
		} finally {
			runSql(
				`DELETE FROM assignment WHERE instance_part_id IN
				   (SELECT ip.id FROM instance_part ip
				      JOIN course_instance c ON c.id = ip.course_instance_id
				     WHERE c.module_id = ${moduleOf});`,
				'taking track B off again'
			);
		}
	});

	// The hole this whole round of feedback uncovered, walked end to end.
	//
	// A locally created course is how a short-notice FWP is declared, and it arrives in **no**
	// subject group. The assignment screen is cut by subject group, so the instance somebody had
	// just declared matched no tab at all and silently was not there — the backend had always
	// allowed filling it, since responsibility is a union of "leads the subject group" and "leads
	// the study programme" and the second axis needs no group.
	test('a course declared without a subject group is still fillable', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		await page.getByText('Eigene Lehrveranstaltung oder FWP-Platzhalter anlegen').click();
		await page.getByRole('textbox', { name: 'Name' }).fill('E2E Kurzfristiges FWP');
		await page.getByRole('button', { name: 'Anlegen und anmelden' }).click();
		await expect(page.getByRole('row', { name: /E2E Kurzfristiges FWP/ })).toBeVisible();

		// The sentence that says where it went, because "it is in no subject group" is invisible
		// on this page and is exactly what somebody has to know next.
		await expect(page.getByText(/Ohne Fachgruppe steht sie dort/)).toBeVisible();

		await gotoInteractive(page, `/zuteilung?semester=${DEMAND.semester}`);
		await page.getByLabel('Fachgruppe', { exact: true }).selectOption({ label: 'ohne Fachgruppe' });

		await expect(
			page.getByRole('cell', { name: 'E2E Kurzfristiges FWP', exact: true })
		).toBeVisible();
		// No wish round here: the door belongs to a subject group, and a module in none has no
		// door — absent means open, and there is nobody whose switch it would be.
		await expect(page.getByRole('button', { name: /Wunschphase/ })).toHaveCount(0);
	});

	// The other way: filed in the same step that creates it. The programme lead leads no subject
	// group and may still choose any active one — the course comes from nowhere, so there is no
	// colleague's group it is taken from. The group's lead then finds it where she staffs.
	test('a programme lead files an own course into another subject group', async ({ asPersona }) => {
		const name = 'E2E Kurzfristiges FWP mit Fachgruppe';
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		await page.getByText('Eigene Lehrveranstaltung oder FWP-Platzhalter anlegen').click();
		await page.getByRole('textbox', { name: 'Name' }).fill(name);
		await page
			.getByRole('combobox', { name: 'Fachgruppe', exact: true })
			.selectOption({ label: 'Zuteilungs-Testfachgruppe' });
		await page.getByRole('button', { name: 'Anlegen und anmelden' }).click();
		await expect(page.getByRole('row', { name: new RegExp(name) })).toBeVisible();

		try {
			const lead = await asPersona(PERSONAS.drei);
			await gotoRendered(
				lead,
				`/zuteilung?semester=${DEMAND.semester}&fachgruppe=${ASSIGNMENTS.subjectGroup}`
			);
			await expect(lead.getByRole('cell', { name, exact: true })).toBeVisible();
		} finally {
			// The group belongs to the assignment fixture; its catalogue must not keep a course
			// this spec made. The demand reset would remove it too, but only on the next run.
			runSql(
				`DELETE FROM course_instance WHERE module_id IN
				   (SELECT id FROM module WHERE source = 'LOCAL' AND name = ${quoted(name)});
				 DELETE FROM module_component WHERE module_id IN
				   (SELECT id FROM module WHERE source = 'LOCAL' AND name = ${quoted(name)});
				 DELETE FROM module WHERE source = 'LOCAL' AND name = ${quoted(name)};`,
				'removing the filed own course'
			);
		}
	});

	// A subject group lead may not fill a cohort whose module is in no group, but may take the
	// module into a group they lead — and needs the tab to find out which modules wait for that.
	// So the tab is offered, with the filing action instead of a table whose every row would
	// refuse them; after filing, the cohort stands under the group's tab. Asked for on 2026-11-19.
	test('a subject group lead files an unfiled module from the unfiled tab', async ({
		asPersona,
		checkA11y
	}) => {
		const name = 'E2E Kurzfristiges FWP zum Einsortieren';
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);
		await page.getByText('Eigene Lehrveranstaltung oder FWP-Platzhalter anlegen').click();
		await page.getByRole('textbox', { name: 'Name' }).fill(name);
		await page.getByRole('button', { name: 'Anlegen und anmelden' }).click();
		await expect(page.getByRole('row', { name: new RegExp(name) })).toBeVisible();

		try {
			const lead = await asPersona(PERSONAS.drei);
			await gotoInteractive(lead, `/zuteilung?semester=${DEMAND.semester}`);
			await lead
				.getByLabel('Fachgruppe', { exact: true })
				.selectOption({ label: 'ohne Fachgruppe' });

			await expect(lead.getByRole('heading', { name: 'Module ohne Fachgruppe' })).toBeVisible();
			// No assignment table: every row of it would refuse a subject group lead.
			await expect(lead.getByRole('button', { name: 'Alles speichern' })).toHaveCount(0);

			await lead.getByRole('checkbox', { name: new RegExp(name) }).check();
			await lead
				.getByRole('combobox', { name: 'übernehmen in' })
				.selectOption({ label: 'Zuteilungs-Testfachgruppe' });
			await lead.getByRole('button', { name: 'Übernehmen' }).click();
			await expect(lead.getByRole('status')).toContainText('Zuteilungs-Testfachgruppe');
			await expect(lead.getByRole('checkbox', { name: new RegExp(name) })).toHaveCount(0);

			await gotoRendered(
				lead,
				`/zuteilung?semester=${DEMAND.semester}&fachgruppe=${ASSIGNMENTS.subjectGroup}`
			);
			await expect(lead.getByRole('cell', { name, exact: true })).toBeVisible();
			await checkA11y(lead);
		} finally {
			runSql(
				`DELETE FROM course_instance WHERE module_id IN
				   (SELECT id FROM module WHERE source = 'LOCAL' AND name = ${quoted(name)});
				 DELETE FROM module_component WHERE module_id IN
				   (SELECT id FROM module WHERE source = 'LOCAL' AND name = ${quoted(name)});
				 DELETE FROM module WHERE source = 'LOCAL' AND name = ${quoted(name)};`,
				'removing the filed own course'
			);
		}
	});

	// The "Art" filter, which knew two of the three answers.
	//
	// A module can be compulsory under one set of regulations and elective under another — 74 of
	// them are, across programmes — so the status is three-valued. The server accepts all three
	// here; the select offered two. Two consequences, and the second is the one a beta tester
	// noticed: you could not filter for it, and with `art=MIXED` in the address no option was
	// selected, so the field read "alle" while the filter was doing something else.
	test('the Art filter offers the third duty status and shows when it is chosen', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, `${DEMAND_URL}&art=MIXED`);

		await expect(page.getByLabel('Art', { exact: true })).toHaveValue('MIXED');
	});

	// A programme whose modules all sit in one Fachsemester is structured by its baskets alone, so
	// the page filters and sorts by them — the choice in the address like every other filter.
	test('filters and sorts by basket, and the choice survives the other filters', async ({
		asPersona,
		checkA11y
	}) => {
		const page = await asPersona(PERSONAS.vier);
		// Both terms, so the elective of the other term is in the list as well.
		await gotoRendered(page, `${DEMAND_URL}&turnus=alle`);

		const basket = page.getByLabel('Korb', { exact: true });
		await basket.selectOption('E2E WPF-Korb');
		await expect(page).toHaveURL(/korb=E2E\+WPF-Korb/);
		await expect(page).toHaveURL(/turnus=alle/);
		await expect(page).toHaveURL(/bearbeiten=1/);
		await expect(page.getByRole('row', { name: /E2E Modul ohne Aufteilung/ })).toBeVisible();
		await expect(page.getByRole('row', { name: /E2E Modul mit Aufteilung/ })).toHaveCount(0);
		await checkA11y(page);

		// The search row is a form of its own and carries the basket along.
		await page.getByRole('button', { name: 'Anzeigen' }).click();
		await expect(page).toHaveURL(/korb=E2E\+WPF-Korb/);
		await expect(page.getByLabel('Korb', { exact: true })).toHaveValue('E2E WPF-Korb');

		// Every basket again, ordered by basket: in the second Fachsemester the compulsory module
		// („E2E Pflichtkorb“) now comes before the elective, where by name it came after.
		await page.getByLabel('Korb', { exact: true }).selectOption('');
		await expect(page).not.toHaveURL(/korb=/);
		const pair = page
			.getByRole('row')
			.filter({ hasText: /E2E Modul (ohne Aufteilung|zum Ändern)/ });
		await expect(pair.first()).toContainText('E2E Modul ohne Aufteilung');
		await page.getByLabel('Sortierung', { exact: true }).selectOption('korb');
		await expect(page).toHaveURL(/sortierung=korb/);
		await expect(pair.first()).toContainText('E2E Modul zum Ändern');
		await expect(pair.last()).toContainText('E2E Modul ohne Aufteilung');

		// Usable at the narrowest width as well.
		await page.setViewportSize({ width: 320, height: 800 });
		const box = await page.getByLabel('Korb', { exact: true }).boundingBox();
		expect(box).not.toBeNull();
		expect(box!.x + box!.width).toBeLessThanOrEqual(320);
	});

	// The cohort year, said where the course is entered rather than looked for afterwards.
	//
	// The test above is the other half of this one: a local course counts in no set of
	// regulations, so nothing seeds the year and the row lands under "Ohne Fachsemester" — at the
	// bottom of the table, below every block somebody was working in. The field costs one number
	// at the moment somebody already knows it.
	test('files an own course under the cohort year it was entered with', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		await page.getByText('Eigene Lehrveranstaltung oder FWP-Platzhalter anlegen').click();
		await page.getByRole('textbox', { name: 'Name' }).fill('E2E Eigenes Fach');
		// Exact: every row of the table has one of these too, named after its module.
		await page.getByRole('spinbutton', { name: 'Fachsemester', exact: true }).fill('5');
		await page.getByRole('button', { name: 'Anlegen und anmelden' }).click();

		const row = page.getByRole('row', { name: /E2E Eigenes Fach/ });
		await expect(row).toBeVisible();
		await expect(row.getByRole('spinbutton', { name: /^Fachsemester von/ })).toHaveValue('5');
		// And that is the axis the table is grouped by, so the row is in the block a person was
		// working in rather than below every one of them.
		await expect(page.getByRole('heading', { name: /5\. Fachsemester/ })).toBeVisible();
	});

	// Empty stays empty. The field is optional in the sense that matters: "nobody has said" is a
	// state the rest of the page already renders, and it is the honest one while nobody has.
	test('leaves the cohort year open when the field is left empty', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		await page.getByText('Eigene Lehrveranstaltung oder FWP-Platzhalter anlegen').click();
		await page.getByRole('textbox', { name: 'Name' }).fill('E2E Eigenes Fach ohne Jahr');
		await page.getByRole('button', { name: 'Anlegen und anmelden' }).click();

		const row = page.getByRole('row', { name: /E2E Eigenes Fach ohne Jahr/ });
		await expect(row).toBeVisible();
		await expect(row.getByRole('spinbutton', { name: /^Fachsemester von/ })).toHaveValue('');
		await expect(page.getByRole('heading', { name: /Ohne Fachsemester/ })).toBeVisible();
	});

	// A course of the faculty's own is renamed on its module page, the pencil in the table leads
	// there, and it can only be taken out of the lists once no running semester has it in demand.
	test('renames an own course and retires it once it is out of the demand', async ({
		asPersona,
		checkA11y
	}) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		await page.getByText('Eigene Lehrveranstaltung oder FWP-Platzhalter anlegen').click();
		await page.getByRole('textbox', { name: 'Name' }).fill('E2E Platzhalter zum Umbenennen');
		await page.getByRole('button', { name: 'Anlegen und anmelden' }).click();
		const row = page.getByRole('row', { name: /E2E Platzhalter zum Umbenennen/ });
		await expect(row).toBeVisible();

		await row
			.getByRole('link', {
				name: 'E2E Platzhalter zum Umbenennen umbenennen oder aus den Listen nehmen'
			})
			.click();
		await expect(
			page.getByRole('heading', { name: 'E2E Platzhalter zum Umbenennen', level: 1 })
		).toBeVisible();
		const section = page.getByRole('region', { name: /Eigene Lehrveranstaltung/ });
		await checkA11y(page);

		await section.getByRole('textbox', { name: 'Name' }).fill('E2E Platzhalter umbenannt');
		await section.getByRole('button', { name: 'Änderungen speichern' }).click();
		await expect(
			page.getByRole('heading', { name: 'E2E Platzhalter umbenannt', level: 1 })
		).toBeVisible();

		// Still in the demand: refused, with the repair in the sentence.
		await section.getByRole('button', { name: 'Aus den Listen nehmen' }).click();
		await expect(section.getByRole('alert')).toContainText('Bedarf');

		// Out of the demand first, then out of the lists.
		await gotoRendered(page, DEMAND_URL);
		const renamed = page.getByRole('row', { name: /E2E Platzhalter umbenannt/ }).first();
		await renamed.locator('input[name="offer"]').uncheck();
		await page.getByRole('button', { name: 'Zurückziehen und speichern' }).click();
		await expect(page.getByText('1 zurückgezogen')).toBeVisible();

		await renamed.getByRole('link', { name: /umbenennen oder aus den Listen nehmen/ }).click();
		await section.getByRole('button', { name: 'Aus den Listen nehmen' }).click();
		await expect(section.getByRole('button', { name: 'Wieder aufnehmen' })).toBeVisible();
		await expect(page.getByText('stillgelegt', { exact: true }).first()).toBeVisible();

		await gotoRendered(page, DEMAND_URL);
		await expect(page.getByRole('row', { name: /E2E Platzhalter umbenannt/ })).toHaveCount(0);
	});

	// Four blocks under each other, and the module name took half the width in one and a third
	// in the next: every block measured its own columns. Fixed shares now, as in the planning
	// table — the "Teile" column starts at the same x in every block.
	test('the overview lines its blocks up on the same columns', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(
			page,
			`/bedarf?semester=${DEMAND.semester}&studiengang=${CATALOGUE.programme}`
		);

		const heads = page.getByRole('columnheader', { name: 'Teile' });
		expect(
			await heads.count(),
			'the tests before leave more than one cohort-year block'
		).toBeGreaterThan(1);
		const first = await heads.first().boundingBox();
		for (let i = 1; i < (await heads.count()); i++) {
			expect(Math.round((await heads.nth(i).boundingBox())?.x ?? 0)).toBe(
				Math.round(first?.x ?? 0)
			);
		}
	});

	// The filters that switch on the click rather than on a second button. They are submit
	// buttons of a GET form, so the address carries the choice and the back button works — the
	// two properties a client-side filter would have cost.
	test('switches semester and programme without a second click', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, `/bedarf?semester=${DEMAND.semester}`);

		// Every programme the faculty plans is a tab. The list is short enough for that since it
		// stopped holding the ones nobody here runs.
		await page.getByRole('tab', { name: CATALOGUE.programme, exact: true }).click();
		await expect(page).toHaveURL(new RegExp(`studiengang=${CATALOGUE.programme}`));
		await expect(page.getByRole('tab', { name: CATALOGUE.programme, exact: true })).toHaveAttribute(
			'aria-selected',
			'true'
		);

		// And a semester. That it keeps the programme is the next test's subject; here it is that
		// the click alone is the navigation and the tab it landed on carries the mark.
		// By its label rather than by a fragment of its code: every winter tab contains "WS", and
		// `.first()` then picks whichever one happens to sort earliest.
		const previous = page.getByRole('tab', { name: semesterShortName(DEMAND.previous) });
		await previous.click();
		await expect(page).toHaveURL(new RegExp(`semester=${DEMAND.previous}`));
		await expect(
			page.getByRole('tab', { name: semesterShortName(DEMAND.previous) })
		).toHaveAttribute('aria-selected', 'true');
	});

	// The toggle is about the person, not about this programme: somebody who plans finds it in
	// the same place every time, disabled and saying why where it cannot be used. A control that
	// comes and goes while one clicks through the programmes reads as a bug, and its absence
	// answers nothing.
	test('offers the edit toggle to a planner even where it cannot be used', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.vier);

		// Across all programmes: she plans, but "all of them" is not one — planDemand writes
		// exactly one.
		await gotoRendered(page, `/bedarf?semester=${DEMAND.semester}`);
		const toggle = page.getByRole('button', { name: 'Bearbeiten' });
		await expect(toggle).toBeVisible();
		await expect(toggle).toBeDisabled();
		await expect(toggle).toHaveAttribute('title', /Studiengang wählen/);

		// A programme somebody else leads: still there, still disabled, different sentence.
		await gotoRendered(
			page,
			`/bedarf?semester=${DEMAND.semester}&studiengang=${CATALOGUE.otherProgramme}`
		);
		await expect(page.getByRole('button', { name: 'Bearbeiten' })).toBeDisabled();
		await expect(page.getByRole('button', { name: 'Bearbeiten' })).toHaveAttribute(
			'title',
			/leitest Du nicht/
		);

		// And her own, where it works.
		await gotoRendered(
			page,
			`/bedarf?semester=${DEMAND.semester}&studiengang=${CATALOGUE.programme}`
		);
		await expect(page.getByRole('button', { name: 'Bearbeiten' })).toBeEnabled();
	});

	// Every form on this page owns some of the filter and has to carry the rest across. It did
	// not: a GET form submits only the clicked one of its submit buttons, so a click on a
	// programme sent `studiengang` alone — no semester, and the page landed back in the planning
	// semester. The mirror image lost the programme, and the third form had hidden copies of the
	// very fields it also shows, which made its selects inert.
	test('every filter keeps the others', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, `/bedarf?semester=${DEMAND.semester}`);

		// A programme keeps the semester.
		await page.getByRole('tab', { name: CATALOGUE.programme, exact: true }).click();
		await expect(page).toHaveURL(new RegExp(`semester=${DEMAND.semester}`));
		await expect(page).toHaveURL(new RegExp(`studiengang=${CATALOGUE.programme}`));

		// A semester keeps the programme.
		//
		// The previous semester, which the seed records, rather than an arbitrary one from the
		// calendar window. A recorded semester is listed whatever else is true; a window one is
		// dropped when the planning mark sits after it — SemesterService.List skips
		// `code < planning.Code` — and the mark is moved by semester.spec.ts, which runs in
		// parallel. This test used to click 'SS 2028' and pass locally only because a leftover row
		// kept that tab alive; in CI, where the database is fresh, the tab was simply gone.
		await page.getByRole('tab', { name: semesterShortName(DEMAND.previous) }).click();
		await expect(page).toHaveURL(new RegExp(`studiengang=${CATALOGUE.programme}`));
		await expect(page).toHaveURL(new RegExp(`semester=${DEMAND.previous}`));

		// And back, so the rest of this serial group finds the semester it expects.
		await page.getByRole('tab', { name: semesterShortName(DEMAND.semester) }).click();
		await expect(page).toHaveURL(new RegExp(`semester=${DEMAND.semester}`));

		// The controls of the third row are not shadowed by a hidden copy of themselves — and
		// that row belongs to the planning view, because it filters the catalogue list the
		// planning table is made of and nothing the overview shows.
		await expect(page.getByRole('button', { name: 'Anzeigen' })).toHaveCount(0);
		await page.getByRole('button', { name: 'Bearbeiten' }).click();

		const widen = page.getByRole('checkbox', { name: /^auch Module/ });
		await expect(widen).not.toBeChecked();
		await widen.check();
		await page.getByRole('button', { name: 'Anzeigen' }).click();

		await expect(page).toHaveURL(/turnus=alle/);
		await expect(page).toHaveURL(new RegExp(`studiengang=${CATALOGUE.programme}`));
		await expect(page).toHaveURL(new RegExp(`semester=${DEMAND.semester}`));
		await expect(page.getByRole('checkbox', { name: /^auch Module/ })).toBeChecked();

		// The switch is named after the term it would add, which is the other one.
		await expect(page.getByText('auch Module, die nur im Sommersemester laufen')).toBeVisible();
	});

	// The confirmation is a modal, and that is the point of it: the badge that says "noch nicht
	// gespeichert" sits bottom right, the question used to sit top left, and the badge is louder.
	// Somebody who takes a tick away without the page scrolled to the top reads a draft state as a
	// fault.
	test('asks in a modal, and putting the tick back is one click', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		const row = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await row.locator('input[name="offer"]').uncheck();

		const dialog = page.getByRole('dialog');
		await expect(dialog).toBeVisible({ timeout: 15_000 });
		// A real modal rather than a box that happens to be a <dialog>: the ::backdrop and the
		// focus trap are what `:modal` reports, and `open` alone gives neither.
		await expect(dialog).toHaveJSProperty('open', true);
		expect(await dialog.evaluate((el) => el.matches(':modal'))).toBe(true);

		// The way out the box never had. Abandoning puts the tick back, because a tick left off
		// while nothing was saved is the state that reads as a fault.
		await dialog.getByRole('button', { name: 'Abbrechen' }).click();
		await expect(page.getByRole('dialog')).toHaveCount(0);

		const restored = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await expect(restored.locator('input[name="offer"]')).toBeChecked();
		// And nothing was withdrawn on the way through.
		await expect(restored.getByRole('spinbutton', { name: 'Gruppen von Zug A' })).toBeVisible();
	});

	// The programmes this faculty does not plan are not offered anywhere on this page — neither
	// as a tab nor, since the select is gone, in a list behind one.
	//
	// On a programme of its own rather than on CATALOGUE.otherProgramme, and that is a fix rather
	// than a preference: programmes.spec.ts retires and restores exactly that one, the two files
	// run in parallel, and this test's DISCONTINUED window is a moment in which the other spec
	// finds its row already retired and waits for a button that is not there. The race was always
	// here; it began failing when this file grew and the two windows started to overlap.
	test('offers no programme the faculty does not plan', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);

		await runSql(
			`INSERT INTO programme (code, title) VALUES (${quoted(RETIRABLE)}, 'Auslaufender Test')
			 ON CONFLICT (code) DO UPDATE SET planning_status = 'PLANNED';`,
			'declaring a programme this test may retire'
		);

		await gotoRendered(page, `/bedarf?semester=${DEMAND.semester}`);
		await expect(page.getByRole('tab', { name: RETIRABLE, exact: true })).toBeVisible();

		await runSql(
			`UPDATE programme SET planning_status = 'DISCONTINUED' WHERE code = ${quoted(RETIRABLE)};`,
			'retiring it'
		);
		await gotoRendered(page, `/bedarf?semester=${DEMAND.semester}`);
		await expect(page.getByRole('tab', { name: RETIRABLE, exact: true })).toHaveCount(0);
	});

	// A module in two cohorts is one subject offered twice, not two subjects — and the overview
	// has to say that the same way the planning table does, or the two screens disagree about
	// what is being offered.
	test('shows a module in two cohorts once, with both cohorts in the row', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.eins);
		await gotoRendered(
			page,
			`/bedarf?semester=${DEMAND.semester}&studiengang=${CATALOGUE.programme}`
		);

		// The earlier tests in this serial group left this module planned in two cohorts.
		const row = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ });
		await expect(row).toHaveCount(1);
		await expect(row.getByText('E2E1A')).toBeVisible();
		await expect(row.getByText('E2E1B')).toBeVisible();
	});

	// Arriving without a semester lands on the one the faculty is planning, and the choice ends
	// up in the address rather than only in the load — so the link somebody sends a colleague
	// still means what it meant when they sent it.
	test('opens on the planning semester when the address names none', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.eins);
		await gotoRendered(page, '/bedarf');

		await expect(page).toHaveURL(new RegExp(`semester=${SEMESTERS.planning}`));
	});
});

/**
 * One event held for two study programmes, which is now what happens by default.
 *
 * The case the faculty describes as "echter Bedarf in DE und eine Art Import in GS": both
 * programmes need the module and hold it **once**. Both declarations stay — the difference between
 * them is what the import/export figures are about — but only one of them has parts, so the event
 * costs the faculty once.
 *
 * Serial with the group above, and for the same reason: it plans the same programme and semester.
 */
test.describe('coverage across study programmes', () => {
	// A study programme of its own that holds the module before this programme plans it.
	//
	// Its own rather than CATALOGUE.otherProgramme, and that is a fix rather than a preference:
	// programmes.spec.ts retires and restores that one, the files run in parallel, and a programme
	// being discontinued underneath this test is a flake neither file could be read to predict.
	//
	// This programme's own declarations of the module go first, so that what follows is a fresh
	// declaration meeting an existing one — which is the whole case.
	test.beforeAll(() => {
		runSql(
			[
				`INSERT INTO programme (code, title) VALUES (${quoted(COVERAGE.programme)},
				        'Teststudiengang Deckung')
				 ON CONFLICT (code) DO UPDATE SET planning_status = 'PLANNED';`,
				`DELETE FROM wish WHERE course_instance_id IN
				   (SELECT id FROM course_instance WHERE module_id = '${CATALOGUE.split}');`,
				`DELETE FROM course_instance WHERE module_id = '${CATALOGUE.split}'
				   AND semester_id = (SELECT id FROM semester WHERE code = ${quoted(DEMAND.semester)});`,
				`INSERT INTO course_instance (id, semester_id, module_id, programme_id, track,
				                              programme_semester)
				 SELECT '${COVERAGE.instance}', s.id, '${CATALOGUE.split}', p.id, '', 1
				   FROM semester s, programme p
				  WHERE s.code = ${quoted(DEMAND.semester)}
				    AND p.code = ${quoted(COVERAGE.programme)};`,
				`INSERT INTO instance_part (course_instance_id, kind, position, teaching_hours)
				 VALUES ('${COVERAGE.instance}', 'LECTURE', 0, 4),
				        ('${COVERAGE.instance}', 'LAB', 1, 2);`
			].join('\n'),
			"declaring the holding programme's instance of the shared module"
		);
	});

	// The rule: ticking a module another programme already planned holds the two together, with
	// nobody arranging it.
	test('a module another programme planned is held with it, without being asked', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		// The row arrives prefilled from the previous semester and already ticked, so ticking it is
		// a no-op that saves nothing. Any edit adopts the proposal — the group stepper is still its
		// own to set at this point, which is exactly what the coupling is about to change.
		const row = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await row.getByRole('button', { name: /Eine Gruppe mehr/ }).click();

		// The save says what it did, and "angelegt" alone would not: the cohort arrives holding
		// nothing, which is the row this whole mechanism exists to explain.
		await expect(page.getByText(/gemeinsam mit einem anderen Studiengang geplant/)).toBeVisible({
			timeout: 15_000
		});

		const held = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await expect(held.getByText(/gemeinsam mit E2H1, dort gehalten/)).toBeVisible();
		// Its group count is not its own to set any more.
		await expect(held.getByRole('spinbutton', { name: /^Gruppen von/ })).toBeDisabled();

		// The label wraps in a narrow column, and its frame has to grow with it rather than lay
		// the second line over the stepper and the select beside it — at every width.
		const label = held.getByText(/gemeinsam mit E2H1, dort gehalten/).filter({ visible: true });
		for (const width of [320, 375, 768, 1024, 1440]) {
			await page.setViewportSize({ width, height: 900 });
			await expectBadgeClearOfControls(label);
		}
		// The fixture's programme code is short, and the sentence fits on one line at all of those
		// widths; real codes and a real table squeeze the column until it wraps. So the column is
		// squeezed here by hand, to the width of its longest word.
		await label.evaluate((el) => {
			(el.parentElement as HTMLElement).style.maxWidth = '6rem';
		});
		// Lines of text, counted from the text itself: the frame's height is exactly what is wrong.
		const lines = await label.evaluate((el) => {
			const range = document.createRange();
			range.selectNodeContents(el);
			return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
		});
		expect(lines, 'the label wraps in the squeezed column').toBeGreaterThan(1);
		await expectBadgeClearOfControls(label);
	});

	// And the way out, which is what makes one-sided coupling fair: nobody is held to a state they
	// cannot leave.
	test('planning separately is one click, and gives the teaching back', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		await openRowMenu(page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first());
		await page.getByRole('button', { name: 'getrennt planen' }).first().click();

		const freed = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await expect(freed.getByText(/gemeinsam mit E2H1/)).toHaveCount(0);
		await expect(freed.getByRole('spinbutton', { name: /^Gruppen von/ })).toBeEnabled();
		// And the pair is now visibly a duplicate, which is the badge that makes a coupling
		// findable at all. Short in this table — the long sentence wrapped to five lines beside a
		// stepper — with the whole of it in the title.
		const duplicate = freed.getByText(/^auch: /);
		await expect(duplicate).toBeVisible();
		await expect(duplicate).toHaveAttribute('title', /geplant \(getrennt\)/);
	});

	// The way back together, after the fact: a button beside the cohort — not one per cohort in
	// the split column, where two of them read the same and named nobody — opens the picker for
	// exactly that cohort, and the request stands beside it until the other side answers.
	test('asks to plan a cohort together again, from the cohort', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		const row = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await openRowMenu(row);
		await row.getByRole('button', { name: 'gemeinsam planen' }).first().click();

		await expect(
			page.getByRole('heading', { name: /gemeinsam mit einem anderen Studiengang planen/ })
		).toBeVisible();
		await page.getByRole('button', { name: 'anfragen' }).click();

		const asked = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await expect(asked.getByText('Anfrage an E2H1 läuft')).toBeVisible();

		// And withdrawn again, so the state this group leaves behind is the separate one.
		await openRowMenu(asked);
		await asked.getByRole('button', { name: 'Anfrage zurückziehen' }).click();
		const withdrawn = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await expect(withdrawn.getByText('Anfrage an E2H1 läuft')).toHaveCount(0);
		await openRowMenu(withdrawn);
		await expect(withdrawn.getByRole('button', { name: 'gemeinsam planen' }).first()).toBeVisible();
	});
});

/**
 * A pool: the cohort is held by every cohort of another programme, not by one.
 *
 * The case is a seminar the other programme runs in several cohorts, whose students choose freely
 * among them. One request, one agreement, and the pool follows the holder's cohorts afterwards.
 */
test.describe('coverage by every cohort of another programme', () => {
	// Ids in the 760s and a code nobody else uses: grepped before choosing, both are free.
	const POOL = {
		programme: 'E2C',
		trackA: '0e2e0000-0000-4000-8000-000000000761',
		trackB: '0e2e0000-0000-4000-8000-000000000762',
		guest: '0e2e0000-0000-4000-8000-000000000763'
	} as const;

	// Every instance of the module in the semester goes, guests first: the foreign key refuses to
	// drop a holder somebody's demand hangs off.
	const clear = [
		`DELETE FROM wish WHERE course_instance_id IN
		   (SELECT id FROM course_instance WHERE module_id = '${CATALOGUE.split}');`,
		`DELETE FROM course_instance WHERE module_id = '${CATALOGUE.split}'
		   AND covered_by_instance_id IS NOT NULL
		   AND semester_id = (SELECT id FROM semester WHERE code = ${quoted(DEMAND.semester)});`,
		`DELETE FROM course_instance WHERE module_id = '${CATALOGUE.split}'
		   AND semester_id = (SELECT id FROM semester WHERE code = ${quoted(DEMAND.semester)});`
	];

	test.beforeAll(() => {
		const cohort = (id: string, code: string, track: string) =>
			`INSERT INTO course_instance (id, semester_id, module_id, programme_id, track, programme_semester)
			 SELECT '${id}', s.id, '${CATALOGUE.split}', p.id, ${quoted(track)}, 1
			   FROM semester s, programme p
			  WHERE s.code = ${quoted(DEMAND.semester)} AND p.code = ${quoted(code)};
			 INSERT INTO instance_part (course_instance_id, kind, position, teaching_hours)
			 VALUES ('${id}', 'LECTURE', 0, 2), ('${id}', 'LAB', 1, 2);`;
		runSql(
			[
				`INSERT INTO programme (code, title) VALUES (${quoted(POOL.programme)},
				        'Teststudiengang Pool')
				 ON CONFLICT (code) DO UPDATE SET planning_status = 'PLANNED';`,
				...clear,
				cohort(POOL.trackA, POOL.programme, 'A'),
				cohort(POOL.trackB, POOL.programme, 'B'),
				cohort(POOL.guest, CATALOGUE.programme, '')
			].join('\n'),
			'declaring two cohorts of the holder and the asking cohort'
		);
	});
	test.afterAll(() => {
		runSql(clear.join('\n'), 'removing the pool fixture');
	});

	test('asks for all cohorts, is agreed once, and follows a withdrawn cohort', async ({
		asPersona,
		request
	}) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, DEMAND_URL);

		const row = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await openRowMenu(row);
		await row.getByRole('button', { name: 'gemeinsam planen' }).first().click();

		// One cohort or the pool: both are offered once the other programme runs two cohorts.
		await expect(page.getByRole('button', { name: 'nur Zug A anfragen' })).toBeVisible();
		await page.getByRole('button', { name: 'alle Züge (Pool) anfragen' }).click();

		const asked = page.getByRole('row', { name: /E2E Modul mit Aufteilung/ }).first();
		await expect(asked.getByText('Anfrage an E2C1 A, B (Pool) läuft')).toBeVisible();

		// The holding side answers it once, although the request stands on both of its cohorts.
		const dean = await asPersona(PERSONAS.fuenf);
		await gotoRendered(
			dean,
			`/bedarf?semester=${DEMAND.semester}&studiengang=${POOL.programme}&bearbeiten=1`
		);
		const requests = dean.getByRole('button', { name: 'bestätigen', exact: true });
		await expect(dean.getByText(/angefragt von/)).toHaveCount(1);
		await expect(dean.getByText('E2C1 A, B (Pool)')).toBeVisible();
		await requests.click();
		await expect(dean.getByText(/angefragt von/)).toHaveCount(0);

		await gotoRendered(page, DEMAND_URL);
		await expect(
			page
				.getByRole('row', { name: /E2E Modul mit Aufteilung/ })
				.first()
				.getByText('gemeinsam mit E2C1 A, B (Pool), dort gehalten')
		).toBeVisible();

		// Every cohort of the holder says it holds the pool.
		await gotoRendered(dean, `/bedarf?semester=${DEMAND.semester}&studiengang=${POOL.programme}`);
		await expect(dean.getByText('hält auch für E2E1 (Pool über alle Züge)')).toHaveCount(2);

		// The holder withdraws the first cohort; the pool stays, now with the remaining one.
		const response = await request.post(
			process.env.TALLOX_SERVER ?? 'http://localhost:8080/query',
			{
				headers: { 'X-Remote-User': PERSONAS.fuenf.mail },
				data: {
					query: `mutation($id: ID!) { withdrawCourseInstance(id: $id) }`,
					variables: { id: POOL.trackA }
				}
			}
		);
		expect(response.ok()).toBe(true);
		expect((await response.json()).errors).toBeUndefined();

		await gotoRendered(page, DEMAND_URL);
		await expect(
			page
				.getByRole('row', { name: /E2E Modul mit Aufteilung/ })
				.first()
				.getByText('gemeinsam mit E2C1 B (Pool), dort gehalten')
		).toBeVisible();
	});
});

/**
 * The role preview and the filing field (GUI audit 2026-10-28, F4).
 *
 * Which subject groups the create form offers used to be computed from the *held* roles, so a
 * dean's office member who had narrowed themselves to a programme lead was still offered every
 * group — and the server then refused the write. The field has to follow the effective roles,
 * like everything else the preview exists to show.
 */
test.describe('the role preview on the demand table', () => {
	const grantLead = `
		INSERT INTO person_role (person_id, role)
		SELECT id, 'PROGRAMME_LEAD' FROM person WHERE mail = 'dekanat@example.org'
		ON CONFLICT DO NOTHING;
		INSERT INTO person_programme_scope (person_id, role, programme_id)
		SELECT p.id, 'PROGRAMME_LEAD', pr.id FROM person p, programme pr
		 WHERE p.mail = 'dekanat@example.org' AND pr.code = ${quoted(CATALOGUE.programme)}
		ON CONFLICT DO NOTHING;`;
	const revokeLead = `
		DELETE FROM person_role
		 WHERE role = 'PROGRAMME_LEAD'
		   AND person_id = (SELECT id FROM person WHERE mail = 'dekanat@example.org');`;

	test.beforeEach(() => {
		test.skip(!runSql(grantLead, 'lend the dean a programme lead'), 'needs TALLOX_DB_URL');
	});
	test.afterEach(() => {
		runSql(revokeLead, 'take the programme lead back');
	});

	// The filing field no longer depends on the role: whoever may plan the programme may file a
	// new course into any active group, so narrowing to the programme lead keeps every option.
	test('offers every subject group to the dean and to the programme lead alike', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.fuenf);
		await page.goto(DEMAND_URL);
		const form = page.getByText('Eigene Lehrveranstaltung oder FWP-Platzhalter anlegen');
		const field = page.getByRole('combobox', { name: 'Fachgruppe', exact: true });
		const option = field.locator('option', { hasText: 'Zuteilungs-Testfachgruppe' });

		// Held: DEANS_OFFICE.
		await form.click();
		await expect(field).toBeVisible();
		await expect(option).toHaveCount(1);

		// Narrowed to the programme lead, who leads no subject group: the same field, the same
		// groups. The page still renders as a planner's, because the lead is scoped to this
		// programme.
		await page
			.context()
			.addCookies([{ name: 'tallox_assume', value: 'PROGRAMME_LEAD', url: page.url() }]);
		await page.reload();
		await form.click();
		await expect(field).toBeVisible();
		await expect(option).toHaveCount(1);
		await expect(field.locator('option', { hasText: 'noch keine' })).toHaveCount(1);
	});
});
