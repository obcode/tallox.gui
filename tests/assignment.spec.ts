import { expect, type Page } from '@playwright/test';
import { PERSONAS, gotoRendered, test } from './fixtures';
import { runSql } from './psql';
import { ASSIGNMENTS, TEACHERS, assignmentStatements } from './seed';

/**
 * The assignment screen, end to end.
 *
 * Two kinds of assertion, and the second is the one this project is judged on: that the screen
 * does what it says, and that it says nothing about who holds what to somebody who may not know.
 * The second kind is written as "this text is not on the page", because a leak here is a sentence
 * somebody added for convenience and no Go test can see it.
 *
 * Serial, because they fill and empty the same parts.
 */
test.describe.configure({ mode: 'serial' });

const URL = `/zuteilung?semester=${ASSIGNMENTS.semester}&fachgruppe=${ASSIGNMENTS.subjectGroup}`;

/** Back to the fixture's own state, so the order of the tests below does not matter. */
async function reset() {
	await runSql(assignmentStatements().join('\n'), 'resetting the assignment fixture');
}

/**
 * The dropdown of one part, by its accessible name.
 *
 * Never by a column number: a table that grows a column would break every locator, and the
 * accessible name is what somebody using the page hears anyway.
 */
function chooser(page: Page, part: string) {
	return page.getByRole('combobox', {
		name: new RegExp(`^Wer hält ${part} in .*${ASSIGNMENTS.moduleName}`)
	});
}

/** The cohort's own dropdown — the one control that fills every part at once. */
function cohortChooser(page: Page) {
	return page.getByRole('combobox', {
		name: new RegExp(`^Wer hält alle Teile von ${ASSIGNMENTS.moduleName}`)
	});
}

/**
 * The switch that folds a cohort's parts out.
 *
 * A checkbox and not a <details>, because the rows it shows are table rows and <details> cannot
 * hold those — the fold is a `tbody:has(…:checked)` rule, so it still works with no JavaScript.
 */
function partsSwitch(page: Page) {
	return page.getByRole('checkbox', { name: /Teile von .* einzeln besetzen/ }).first();
}

/**
 * Fold the per-part rows out.
 *
 * Every test below that names a single part has to do this first, and that is the screen saying
 * what it is for: a cohort is normally held by one person, so the parts are folded away and the
 * cohort is not.
 */
async function openParts(page: Page) {
	if (!(await partsSwitch(page).isChecked())) await partsSwitch(page).check();
}

test.describe('the assignment screen', () => {
	test.beforeAll(reset);
	test.afterAll(reset);

	// Collab: the dropdown offered only who had wished for the cohort, because the subject group
	// had no members entered. Everybody who teaches here is offered once somebody reaches for the
	// cohort, and the wishes stand apart at the top rather than being the whole list.
	test('anybody who teaches here can be chosen, and the wishes stand apart', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);

		const spare = `t:${TEACHERS.spare}`;
		await expect(cohortChooser(page).locator(`option[value="${spare}"]`)).toHaveCount(0);

		await cohortChooser(page).focus();
		await expect(
			cohortChooser(page).locator(`optgroup[label="Weitere Lehrende"] option[value="${spare}"]`)
		).toHaveCount(1);
		await expect(cohortChooser(page).locator('optgroup[label="Gewünscht"]')).toContainText(
			PERSONAS.fuenf.name
		);

		await cohortChooser(page).selectOption(spare);
		await expect(page.getByText(/3 Änderungen gespeichert/)).toBeVisible();

		// Held now, so offered without reaching for it.
		await gotoRendered(page, URL);
		await expect(cohortChooser(page)).toHaveValue(spare);

		await reset();
	});

	// A lecturer on contract carries „LB“ in the dropdown, and „nur Lehrbeauftragte“ cuts the
	// table to the cohorts one of them holds a part of.
	test('marks lecturers on contract and filters to what they hold', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);

		const lb = `t:${TEACHERS.onContract}`;
		await cohortChooser(page).focus();
		await expect(cohortChooser(page).locator(`option[value="${lb}"]`)).toContainText('LB');
		await expect(
			cohortChooser(page).locator(`option[value="t:${TEACHERS.spare}"]`)
		).not.toContainText('LB');

		// Nobody on contract holds anything yet: the filter leaves no cohort of the module.
		await page.getByRole('checkbox', { name: 'nur Lehrbeauftragte' }).check();
		await expect(page).toHaveURL(/lb=1/);
		await expect(cohortChooser(page)).toHaveCount(0);

		await gotoRendered(page, URL);
		await cohortChooser(page).focus();
		await cohortChooser(page).selectOption(lb);
		await expect(page.getByText(/Änderungen? gespeichert/)).toBeVisible();

		await gotoRendered(page, `${URL}&lb=1`);
		await expect(cohortChooser(page)).toHaveValue(lb);
		await expect(cohortChooser(page).locator('option:checked')).toContainText('LB');

		await reset();
	});

	test('the lead of the subject group fills a part, and it stays filled', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);

		await expect(
			page.getByRole('cell', { name: ASSIGNMENTS.moduleName, exact: true })
		).toBeVisible();

		// The wish is next to the row it is about, which is the whole reason for this layout.
		await expect(page.getByText('Gewünscht von:')).toBeVisible();
		await expect(page.getByText(`${PERSONAS.fuenf.name} · unbedingt`)).toBeVisible();

		await openParts(page);
		await expect(chooser(page, 'Vorlesung')).toContainText(PERSONAS.fuenf.name);

		await chooser(page, 'Vorlesung').selectOption({ index: 1 });

		// Wait for something that was not there before, rather than for a timeout.
		await expect(page.getByText(/1 Änderung gespeichert/)).toBeVisible();

		await gotoRendered(page, URL);
		await openParts(page);
		await expect(chooser(page, 'Vorlesung')).toHaveValue(/^p:/);

		// The line above the table counts it: at least this part is filled.
		const progress = page.getByRole('progressbar', { name: 'Besetzte Teile' });
		await expect(progress).toBeVisible();
		expect(Number(await progress.getAttribute('value'))).toBeGreaterThan(0);
		await expect(page.getByRole('main')).toContainText(/\d+\s+von\s+\d+\s+Teilen?\s+besetzt/);
	});

	test('a part is given back by choosing nobody', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);
		await openParts(page);

		await chooser(page, 'Vorlesung').selectOption('');
		await expect(page.getByText(/1 Änderung gespeichert/)).toBeVisible();

		await gotoRendered(page, URL);
		await openParts(page);
		await expect(chooser(page, 'Vorlesung')).toHaveValue('');
	});

	// The module stands once at the head of its cohorts. Repeating it on every row is three
	// chances to read one module as three, and the eye has to compare the strings to find out
	// that it is not.
	test('the module is named once and the cohorts are rows under it', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);

		const table = page.getByRole('table');
		await expect(table.getByRole('columnheader', { name: 'Modul' })).toBeVisible();
		await expect(table.getByRole('columnheader', { name: 'Zug' })).toBeVisible();
		await expect(
			table.getByRole('cell', { name: ASSIGNMENTS.moduleName, exact: true })
		).toHaveCount(1);
		await expect(table.getByRole('cell', { name: 'E2Z2A', exact: true })).toHaveCount(1);
	});

	test('the two laboratories are numbered and the lecture is not', async ({ asPersona }) => {
		// A lone "Praktikum 1" invites the question which other one there is; two of them make the
		// number mean something.
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);
		await openParts(page);

		await expect(chooser(page, 'Vorlesung')).toBeVisible();
		await expect(chooser(page, 'Praktikum 1')).toBeVisible();
		await expect(chooser(page, 'Praktikum 2')).toBeVisible();
	});

	test('an uninvolved colleague is told nothing about who holds what', async ({ asPersona }) => {
		const lead = await asPersona(PERSONAS.drei);
		await gotoRendered(lead, URL);
		await openParts(lead);
		await chooser(lead, 'Praktikum 1').selectOption({ index: 1 });
		await expect(lead.locator('main').getByText(/gespeichert/)).toBeVisible();

		const page = await asPersona(PERSONAS.zwei);
		await gotoRendered(page, URL);
		// The page, not the body: the body also holds the closed "unsaved changes" dialog of the
		// layout, whose "noch nicht gespeichert" is about the reader's own form and nobody's part.
		const body = (await page.locator('main').textContent()) ?? '';

		// Not the name — and not a number about it either. The second half is the one that gets
		// added as a convenience: "2 von 3 besetzt" is the confidential fact with the names taken
		// out, and it is exactly what a planning screen invites.
		expect(body).not.toContain(PERSONAS.fuenf.name);
		expect(body).not.toMatch(/\d+\s*(von|\/)\s*\d+\s*besetzt/i);
		// About a part, not any "noch nicht": the page's own help says that whoever is not yet in
		// the ZPA is entered under Lehrpersonen, which tells nothing about anybody's part.
		expect(body).not.toMatch(/noch (nicht (besetzt|zugeteilt|vergeben)|niemand)/i);
		expect(body).not.toMatch(/\d+ (Zuteilungen?|besetzte)/i);
	});

	test('the page says what to do before a subject group is chosen', async ({ asPersona }) => {
		// Filtered by subject group on purpose — a page with every instance of the faculty and
		// every person who teaches here is not a screen. So the empty state has to say so rather
		// than look broken.
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, `/zuteilung?semester=${ASSIGNMENTS.semester}`);

		await expect(page.getByRole('heading', { name: 'Fachgruppe wählen' })).toBeVisible();
	});

	test('the page is accessible', async ({ asPersona, checkA11y }) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);
		await checkA11y(page);
	});
});

test.describe('a cohort held by one person', () => {
	test.beforeAll(reset);
	test.afterAll(reset);

	// The case the screen is arranged around: the same colleague takes the lecture and both
	// laboratories. Asking for each of them separately made the ordinary arrangement the laborious
	// one and the exception the cheap one, which is the wrong way round.
	test('one choice fills every part of the cohort', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);

		// How many parts "alle Teile" means is on the row, next to the switch — a single dropdown is
		// otherwise a promise whose extent nobody has been shown. Which ones they are is the
		// switch's own title, and the rows it folds out.
		// Exact: the progress line above the table says "von 3 Teilen besetzt".
		await expect(page.getByText('3 Teile', { exact: true })).toBeVisible();
		await expect(partsSwitch(page)).toHaveAttribute('aria-label', /3 Teile/);

		// The first candidate: whoever registered interest, which is what the list leads with.
		await cohortChooser(page).selectOption({ index: 2 });
		await expect(page.getByText(/3 Änderungen gespeichert/)).toBeVisible();

		await gotoRendered(page, URL);
		await expect(cohortChooser(page)).toHaveValue(/^p:/);

		await openParts(page);
		for (const part of ['Vorlesung', 'Praktikum 1', 'Praktikum 2']) {
			await expect(chooser(page, part)).toHaveValue(/^p:/);
		}
	});

	// The exception, and the state the one dropdown above cannot describe. It has to say so rather
	// than name one of the two people, and the parts have to be open when it does — otherwise the
	// screen hides the very thing that makes it disagree with itself.
	test('a part given to somebody else makes the cohort read as split', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);

		await openParts(page);
		await chooser(page, 'Praktikum 2').selectOption('');
		await expect(page.getByText(/1 Änderung gespeichert/)).toBeVisible();

		await gotoRendered(page, URL);
		await expect(cohortChooser(page)).toHaveValue('*');
		await expect(partsSwitch(page)).toBeChecked();

		// And the two controls do not fight: a save that touched nothing must not write the
		// cohort's "verschieden" back over the part that differs.
		await chooser(page, 'Vorlesung').selectOption(await chooser(page, 'Vorlesung').inputValue());
		await page.getByRole('button', { name: 'Alles speichern' }).click();
		await expect(page.getByText(/Nichts zu speichern/)).toBeVisible();
		await expect(chooser(page, 'Praktikum 2')).toHaveValue('');
	});
});

test.describe('the wish round switch', () => {
	test.beforeAll(reset);
	test.afterAll(reset);

	test('the lead shuts the round from the screen they fill it on', async ({ asPersona }) => {
		// Filling and shutting are the same person's two acts, in that order more often than not,
		// so the switch is where they already are.
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);

		// The button carries the state unambiguously, and by its accessible name — the sentence
		// beside it is split across elements by its <strong>, which makes it the wrong thing to
		// locate by.
		await page.getByRole('button', { name: 'Wunschphase schließen' }).click();
		await expect(page.getByRole('button', { name: 'Wunschphase öffnen' })).toBeVisible();

		// A door and not a phase: it opens again.
		await page.getByRole('button', { name: 'Wunschphase öffnen' }).click();
		await expect(page.getByRole('button', { name: 'Wunschphase schließen' })).toBeVisible();
	});

	test('a shut round stops the wish screen from taking entries, and says who opens it', async ({
		asPersona
	}) => {
		const lead = await asPersona(PERSONAS.drei);
		await gotoRendered(lead, URL);
		await lead.getByRole('button', { name: 'Wunschphase schließen' }).click();
		await expect(lead.getByRole('button', { name: 'Wunschphase öffnen' })).toBeVisible();

		const page = await asPersona(PERSONAS.eins);
		await gotoRendered(page, `/wuensche?semester=${ASSIGNMENTS.semester}`);

		// The cell is there and refuses, and the sentence names the repair — which is this subject
		// group's lead and not the dean's office.
		const cell = page.getByRole('combobox', {
			name: new RegExp(`Wunsch für .*${ASSIGNMENTS.moduleName}`)
		});
		await expect(cell).toBeDisabled();
		// Once, above the table, and a short mark on the cell — not the sentence in every cell.
		await expect(
			page.getByText(/Wunschphase der Fachgruppe .* ist derzeit geschlossen/)
		).toHaveCount(1);
		await expect(
			page.getByText(/Wunschphase der Fachgruppe .* ist derzeit geschlossen/)
		).toBeVisible();
		await expect(page.getByText('Wunschrunde geschlossen').first()).toBeVisible();
		await expect(page.getByText(/Fachgruppenleitung kann sie wieder öffnen/)).toBeVisible();

		// Reopened, and the cell takes entries again.
		await gotoRendered(lead, URL);
		await lead.getByRole('button', { name: 'Wunschphase öffnen' }).click();
		await expect(lead.getByRole('button', { name: 'Wunschphase schließen' })).toBeVisible();

		await gotoRendered(page, `/wuensche?semester=${ASSIGNMENTS.semester}`);
		await expect(cell).toBeEnabled();
	});

	test('the lead shows the group its wishes once the round is shut, and only the group sees them', async ({
		asPersona
	}) => {
		// Eins becomes a member of the group for this test only; Zwei stays outside it. The
		// fixture's one wish is the dean's office's, on the group's module.
		const membership = `person_subject_group WHERE subject_group_id = '${ASSIGNMENTS.subjectGroup}'
		   AND person_id = (SELECT id FROM person WHERE mail = '${PERSONAS.eins.mail}')`;
		await runSql(
			`INSERT INTO person_subject_group (person_id, subject_group_id)
			 SELECT id, '${ASSIGNMENTS.subjectGroup}' FROM person WHERE mail = '${PERSONAS.eins.mail}'
			 ON CONFLICT DO NOTHING;`,
			'making Eins a member of the assignment subject group'
		);
		try {
			const lead = await asPersona(PERSONAS.drei);
			await gotoRendered(lead, URL);
			const show = lead.getByText('Wünsche in der Fachgruppe zeigen …');

			// While the round is open there is nothing to offer: the backend would refuse it.
			await expect(show).toHaveCount(0);

			await lead.getByRole('button', { name: 'Wunschphase schließen' }).click();
			await expect(lead.getByRole('button', { name: 'Wunschphase öffnen' })).toBeVisible();

			// Before: the member sees nobody else's entry, and neither does the outsider.
			const member = await asPersona(PERSONAS.eins);
			const outsider = await asPersona(PERSONAS.zwei);
			const wishes = `/wuensche?semester=${ASSIGNMENTS.semester}`;
			await gotoRendered(member, wishes);
			await expect(member.getByText(`Außerdem: ${PERSONAS.fuenf.name}`)).toHaveCount(0);

			// It cannot be taken back, so it takes a second click.
			await show.click();
			await lead.getByRole('button', { name: 'Ja, allen in der Fachgruppe zeigen' }).click();
			await expect(lead.getByText('In der Fachgruppe gezeigt')).toBeVisible();
			await expect(show).toHaveCount(0);

			await gotoRendered(member, wishes);
			await expect(member.getByText(`Außerdem: ${PERSONAS.fuenf.name}`)).toBeVisible();
			await expect(
				member.getByText(
					/Zuteilungs-Testfachgruppe hat ihre Wünsche schon in der Fachgruppe gezeigt/
				)
			).toBeVisible();
			// The note stays with the people responsible.
			await expect(member.getByText('gerne die Vorlesung')).toHaveCount(0);

			// Outside the group nothing changes: no name, no number.
			await gotoRendered(outsider, wishes);
			const body = (await outsider.locator('main').textContent()) ?? '';
			expect(body).not.toContain(PERSONAS.fuenf.name);
			expect(body).not.toMatch(/Außerdem:/);
		} finally {
			await runSql(`DELETE FROM ${membership};`, 'removing Eins from the assignment subject group');
		}
	});

	test('a programme that has not released its demand is not offered until its lead releases it', async ({
		asPersona
	}) => {
		// Since 2026-10-31 the release is a door: no release, no row on the wish screen, and a
		// sentence above the table that names the programme.
		await runSql(
			`DELETE FROM demand_completion WHERE programme_id IN
			   (SELECT id FROM programme WHERE code = '${ASSIGNMENTS.programme}');`,
			'withdrawing the release of the assignment programme'
		);
		const page = await asPersona(PERSONAS.eins);
		const URL = `/wuensche?semester=${ASSIGNMENTS.semester}`;
		await gotoRendered(page, URL);
		// Other fixtures leave programmes of their own unreleased in this semester, so the
		// programme is looked for in the list rather than as the whole of it.
		const notice = page.getByText(
			new RegExp(`Noch nicht für Wünsche freigegeben: .*\\b${ASSIGNMENTS.programme}\\b`)
		);
		await expect(notice).toBeVisible();
		await expect(page.getByRole('link', { name: ASSIGNMENTS.moduleName })).toHaveCount(0);

		// The dean's office releases it on the demand page, as the programme lead would.
		const dean = await asPersona(PERSONAS.fuenf);
		await gotoRendered(
			dean,
			`/bedarf?semester=${ASSIGNMENTS.semester}&studiengang=${ASSIGNMENTS.programme}`
		);
		await dean.getByRole('button', { name: 'Bedarf fertig, für Wünsche freigeben' }).click();
		await expect(dean.getByText('Freigabe zurücknehmen …')).toBeVisible();

		await gotoRendered(page, URL);
		await expect(notice).toHaveCount(0);
		await expect(page.getByRole('link', { name: ASSIGNMENTS.moduleName }).first()).toBeVisible();
	});
});

/**
 * The gap list a subject group lead asked for.
 *
 * Her reason: approach part-time lecturers early, because a week either way decides whether one
 * is still available. What she wanted was "in welchen Modulen sich noch niemand gemeldet hat".
 *
 * This is the one place in the interface allowed to say "noch niemand", and it is allowed only
 * because she may already read every entry on her group's modules — it rearranges rows she has
 * rather than disclosing anything. The test that matters is therefore the second one.
 */
test.describe('the cohorts nobody has registered interest in', () => {
	test.beforeAll(reset);
	test.afterAll(reset);

	test('the lead of the group sees which cohorts have no entry', async ({ asPersona }) => {
		// The fixture's cohort carries one wish, so it is not a gap. Taking it away is what makes
		// this cohort the thing the list is for.
		runSql(
			`DELETE FROM wish WHERE course_instance_id = '${ASSIGNMENTS.instance}';`,
			'emptying the interest in the assignment fixture'
		);

		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);

		await expect(page.getByRole('heading', { name: 'Noch ganz offen' })).toBeVisible();
		await expect(
			page.getByRole('listitem').filter({ hasText: ASSIGNMENTS.moduleName })
		).toBeVisible();
		// And in the row itself, where it is filled — the list alone meant finding it again.
		await expect(
			page.locator(`tbody[data-cohort="${ASSIGNMENTS.instance}"]`).getByText('ganz offen')
		).toBeVisible();
	});

	// Reported on 2026-11-24: a lead filled two cohorts nobody had asked for, and both stayed on
	// the list — read next to „53 von 53 Teilen besetzt“, that looked like a filling that had not
	// been saved. The list is what is still to do; a filled cohort leaves it, with or without a wish.
	test('a cohort filled without a wish leaves the list', async ({ asPersona }) => {
		runSql(
			`DELETE FROM wish WHERE course_instance_id = '${ASSIGNMENTS.instance}';`,
			'emptying the interest in the assignment fixture'
		);

		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);
		await expect(page.getByRole('heading', { name: 'Noch ganz offen' })).toBeVisible();

		// Nobody who asked for it: a teacher straight from „Weitere Lehrende“.
		const spare = `t:${TEACHERS.spare}`;
		await cohortChooser(page).focus();
		await cohortChooser(page).selectOption(spare);
		await expect(page.getByText(/Änderungen? gespeichert/)).toBeVisible();

		await gotoRendered(page, URL);
		await expect(cohortChooser(page)).toHaveValue(spare);
		await expect(page.getByRole('heading', { name: 'Noch ganz offen' })).toHaveCount(0);
		await expect(
			page.locator(`tbody[data-cohort="${ASSIGNMENTS.instance}"]`).getByText('ganz offen')
		).toHaveCount(0);
		// Still nobody asked for it, and the row does not pretend otherwise.
		await expect(page.getByText('Gewünscht von:')).toHaveCount(0);

		await reset();
	});

	// The condition the whole thing rests on. A colleague who may open this screen and choose
	// this group — the study programme lead fills across groups — still reads only the wishes of
	// her own programme, so a gap list computed for her would be both wrong and a leak.
	test('somebody who does not lead this group sees no such list', async ({ asPersona }) => {
		runSql(
			`DELETE FROM wish WHERE course_instance_id = '${ASSIGNMENTS.instance}';`,
			'emptying the interest in the assignment fixture'
		);

		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, URL);

		// She is on the page — this is not "the page refused her".
		await expect(page.getByRole('heading', { name: 'Zuteilung' })).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Noch ganz offen' })).toHaveCount(0);
		await expect(page.getByText(/niemand eingetragen/)).toHaveCount(0);
		await expect(page.getByText('ganz offen')).toHaveCount(0);
	});

	// And nothing appears where every cohort has somebody: the list is the exceptions, not a
	// permanent section that sometimes reads "0".
	test('nothing is shown when every cohort has an entry', async ({ asPersona }) => {
		await reset();

		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);

		await expect(page.getByRole('heading', { name: 'Noch ganz offen' })).toHaveCount(0);
		await expect(page.getByText('ganz offen')).toHaveCount(0);
	});
});

/**
 * Where a lead has something to settle: two people asking for the same cohort with „unbedingt“,
 * or a cohort that only has „notfalls“ offers and nobody in it yet. The same gate as the gap list
 * above — the lead reads those entries anyway — and the second test is again the one that matters.
 */
test.describe('a note from the wish, taken over into the assignment', () => {
	test.beforeAll(reset);
	test.afterAll(reset);

	const cohort = (page: Page) => page.locator(`tbody[data-cohort="${ASSIGNMENTS.instance}"]`);
	const noteField = (page: Page) =>
		page.getByRole('textbox', {
			name: new RegExp(`^Notiz zu allen Teilen von ${ASSIGNMENTS.moduleName}`)
		});

	// The fixture's only wish is the dean's office's, with a note; the cohort goes to that person.
	test('the lead takes the holder’s wish note over and shortens it, and it is saved', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);
		await expect(page.getByText(/liest auch die Stundenplanung/)).toBeVisible();
		await expect(cohort(page).getByTestId('wish-note')).toHaveCount(0);

		await cohortChooser(page).selectOption({ index: 2 });
		await expect(page.getByText(/3 Änderungen gespeichert/)).toBeVisible();
		await gotoRendered(page, URL);

		await expect(cohort(page).getByTestId('wish-note')).toContainText('gerne die Vorlesung');
		await cohort(page)
			.getByRole('button', { name: /Notiz aus dem Wunsch .* übernehmen/ })
			.click();
		await expect(noteField(page)).toHaveValue('gerne die Vorlesung');
		await expect(noteField(page)).toBeFocused();
		await noteField(page).fill('nur die Vorlesung');
		await noteField(page).blur();
		await expect(page.getByText(/Änderungen? gespeichert/)).toBeVisible();

		await gotoRendered(page, URL);
		await expect(noteField(page)).toHaveValue('nur die Vorlesung');
	});

	test('somebody who does not lead this group is offered nothing to take over', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, URL);
		await expect(page.getByTestId('wish-note')).toHaveCount(0);
		await expect(page.getByText('gerne die Vorlesung')).toHaveCount(0);
	});
});

test.describe('the cohorts a lead should settle', () => {
	test.beforeAll(reset);
	test.afterAll(reset);

	const cohort = (page: Page) => page.locator(`tbody[data-cohort="${ASSIGNMENTS.instance}"]`);

	// A second „unbedingt“ beside the fixture's. Admin, because no spec asserts about Admin's own
	// entries — a wish given to anybody else would show up on pages other specs read.
	const secondFirstChoice = () =>
		runSql(
			`INSERT INTO wish (course_instance_id, person_id, priority, note)
			 SELECT '${ASSIGNMENTS.instance}', p.id, 1, '' FROM person p
			  WHERE p.mail = '${PERSONAS.sechs.mail}'
			 ON CONFLICT DO NOTHING;`,
			'a second „unbedingt“ on the assignment fixture'
		);

	test('the lead sees each entry with its level, and a clash of „unbedingt“', async ({
		asPersona
	}) => {
		await reset();
		secondFirstChoice();

		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);

		await expect(cohort(page).getByText(`${PERSONAS.sechs.name} · unbedingt`)).toBeVisible();
		await expect(cohort(page).getByText(`${PERSONAS.fuenf.name} · unbedingt`)).toBeVisible();
		await expect(cohort(page).getByText('mehrfach unbedingt')).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Zu klären' })).toBeVisible();
		await expect(
			page.getByRole('listitem').filter({ hasText: ASSIGNMENTS.moduleName })
		).toContainText('mehrfach unbedingt');
		// Never a number about the entries.
		await expect(page.getByText(/\d+\s*×/)).toHaveCount(0);
	});

	test('somebody who does not lead this group sees no such hint', async ({ asPersona }) => {
		await reset();
		secondFirstChoice();

		const page = await asPersona(PERSONAS.vier);
		await gotoRendered(page, URL);

		await expect(page.getByRole('heading', { name: 'Zuteilung' })).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Zu klären' })).toHaveCount(0);
		await expect(page.getByText('mehrfach unbedingt')).toHaveCount(0);
		await expect(page.getByText('nur notfalls')).toHaveCount(0);
	});

	test('a cohort with nothing but „notfalls“ is marked until somebody holds it', async ({
		asPersona
	}) => {
		await reset();
		runSql(
			`UPDATE wish SET priority = 3 WHERE course_instance_id = '${ASSIGNMENTS.instance}';`,
			'turning the fixture’s wish into „notfalls“'
		);

		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);

		await expect(cohort(page).getByText(`${PERSONAS.fuenf.name} · notfalls`)).toBeVisible();
		await expect(cohort(page).getByText('nur notfalls')).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Zu klären' })).toBeVisible();
		await expect(cohort(page).getByText('mehrfach unbedingt')).toHaveCount(0);

		await runSql(
			`INSERT INTO assignment (instance_part_id, person_id)
			 SELECT '${ASSIGNMENTS.lecture}', p.id FROM person p WHERE p.mail = '${PERSONAS.fuenf.mail}';`,
			'somebody holds the lecture'
		);
		await gotoRendered(page, URL);
		await expect(cohort(page).getByText('nur notfalls')).toHaveCount(0);
		await expect(page.getByRole('heading', { name: 'Zu klären' })).toHaveCount(0);
	});
});

// How a cohort is taught, set where it is staffed. The lead of the subject group is the person who
// asked for it, so she is the one who sets it here — and the demand screen of the programme reads
// it back, which is where everybody else looks.
test.describe('how a cohort is taught', () => {
	test.beforeAll(reset);
	test.afterAll(reset);

	const delivery = (page: Page) =>
		page.getByRole('combobox', {
			name: new RegExp(`^Durchführung von ${ASSIGNMENTS.moduleName}`)
		});
	const english = (page: Page) =>
		page.getByRole('checkbox', {
			name: new RegExp(`^${ASSIGNMENTS.moduleName} in .* auf Englisch$`)
		});

	test('the lead of the subject group marks a block in English, and it stays', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);

		// Nobody has said anything: across the semester, and the language as the catalogue says.
		await expect(delivery(page)).toHaveValue('WEEKLY');
		await expect(english(page)).not.toBeChecked();
		await expect(page.getByText('(Standard)')).toBeVisible();

		await delivery(page).selectOption('BLOCK');
		await expect(page.getByText(/1 Änderung gespeichert/)).toBeVisible();
		await english(page).check();
		await expect(page.getByText('(Standard)')).toHaveCount(0);

		await gotoRendered(page, URL);
		await expect(delivery(page)).toHaveValue('BLOCK');
		await expect(english(page)).toBeChecked();

		// And the demand overview of the programme says so, beside the cohort.
		await gotoRendered(
			page,
			`/bedarf?semester=${ASSIGNMENTS.semester}&studiengang=${ASSIGNMENTS.programme}`
		);
		const row = page.getByRole('row', { name: new RegExp(ASSIGNMENTS.moduleName) });
		await expect(row.getByText('Block', { exact: true })).toBeVisible();
		await expect(row.getByText('Englisch', { exact: true })).toBeVisible();
	});

	test('unticking English for a German module hands it back to the catalogue', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);
		await expect(english(page)).toBeChecked();

		await english(page).uncheck();
		await expect(page.getByText('(Standard)')).toBeVisible();

		await gotoRendered(page, URL);
		await expect(english(page)).not.toBeChecked();
		await expect(delivery(page)).toHaveValue('BLOCK');
	});
});

// The CiE listing, set beside the language: a course in English runs in English, so ticking CiE
// ticks „Englisch“ and holds it until CiE is off again. Set by the lead of the subject group here,
// read back on the demand screen as badges, and kept by the filter "nur CiE" on both.
test.describe('a cohort listed as a course in English', () => {
	test.beforeAll(reset);
	test.afterAll(reset);

	const cie = (page: Page) =>
		page.getByRole('checkbox', {
			name: new RegExp(`^${ASSIGNMENTS.moduleName} in .* als CiE$`)
		});
	const english = (page: Page) =>
		page.getByRole('checkbox', {
			name: new RegExp(`^${ASSIGNMENTS.moduleName} in .* auf Englisch$`)
		});
	const demand = `/bedarf?semester=${ASSIGNMENTS.semester}&studiengang=${ASSIGNMENTS.programme}`;

	test('the lead of the subject group lists a cohort as CiE, and it stays', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);
		await expect(cie(page)).not.toBeChecked();
		await expect(english(page)).not.toBeChecked();
		// Spelled out, and explained above the table rather than only as a tooltip.
		await expect(page.getByText('Course in English (CiE)', { exact: true }).first()).toBeVisible();
		await expect(page.getByTestId('cie-hint')).toContainText('läuft deshalb immer auf Englisch');

		// Before anything is listed, the filter keeps nothing of this module.
		await gotoRendered(page, `${URL}&cie=1`);
		await expect(cie(page)).toHaveCount(0);

		await gotoRendered(page, URL);
		await cie(page).check();
		// Ticking CiE ticks „Englisch“ at once, and holds it.
		await expect(english(page)).toBeChecked();
		await expect(english(page)).toBeDisabled();
		await expect(page.getByText(/Änderungen? gespeichert/)).toBeVisible();

		await gotoRendered(page, URL);
		await expect(cie(page)).toBeChecked();
		// Saved too: a course in English runs in English.
		await expect(english(page)).toBeChecked();
		await expect(english(page)).toBeDisabled();

		await gotoRendered(page, `${URL}&cie=1`);
		await expect(cie(page)).toBeChecked();

		// The demand overview shows the badge, and its filter keeps the row.
		await gotoRendered(page, `${demand}&cie=1`);
		const row = page.getByRole('row', { name: new RegExp(ASSIGNMENTS.moduleName) });
		await expect(row.getByText('CiE', { exact: true })).toBeVisible();
		await expect(row.getByText('Englisch', { exact: true })).toBeVisible();
	});

	test('unticking takes the cohort off the list', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);
		await expect(cie(page)).toBeChecked();

		await cie(page).uncheck();
		await expect(page.getByText(/1 Änderung gespeichert/)).toBeVisible();

		await gotoRendered(page, URL);
		await expect(cie(page)).not.toBeChecked();
		// The language stays English, and may now be unticked.
		await expect(english(page)).toBeChecked();
		await expect(english(page)).toBeEnabled();

		await gotoRendered(page, `${URL}&cie=1`);
		await expect(cie(page)).toHaveCount(0);
	});
});

// English only where the module description names it; CiE also by whoever teaches the cohort, on
// „Meine Zuteilungen“; and a CiE offer with the wish, read by the lead beside the name.
test.describe('English where the module description names it, and CiE by who teaches', () => {
	test.beforeAll(reset);
	test.afterAll(reset);

	const cie = (page: Page) =>
		page.getByRole('checkbox', {
			name: new RegExp(`^${ASSIGNMENTS.moduleName} in .* als CiE$`)
		});
	const english = (page: Page) =>
		page.getByRole('checkbox', {
			name: new RegExp(`^${ASSIGNMENTS.moduleName} in .* auf Englisch$`)
		});

	test('a module whose description names no English closes both boxes', async ({ asPersona }) => {
		await runSql(
			`UPDATE module SET other_language = NULL WHERE id = '${ASSIGNMENTS.module}';`,
			'making the module German only'
		);
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);
		await expect(english(page)).toBeDisabled();
		await expect(cie(page)).toBeDisabled();
		await expect(
			page.locator('label[title="Laut Modulhandbuch nicht auf Englisch angeboten."]')
		).toHaveCount(2);

		await reset();
		await gotoRendered(page, URL);
		await expect(english(page)).toBeEnabled();
		await expect(cie(page)).toBeEnabled();
	});

	test('the lecturer who holds a part lists the cohort as CiE under „Meine Zuteilungen“', async ({
		asPersona
	}) => {
		await runSql(
			`INSERT INTO assignment (instance_part_id, person_id)
			 SELECT '${ASSIGNMENTS.labOne}', id FROM person WHERE mail = '${PERSONAS.zwei.mail}';`,
			'assigning a laboratory group to Zwei'
		);
		const page = await asPersona(PERSONAS.zwei);
		await gotoRendered(page, '/konto/zuteilungen');
		await expect(cie(page)).toHaveCount(1);
		await expect(cie(page)).not.toBeChecked();
		// The column is spelled out, and a sentence above says that ticking is optional. The page
		// lists one table per semester, so ask the table that holds the box.
		await expect(
			page
				.getByRole('table')
				.filter({ has: cie(page) })
				.getByRole('columnheader', { name: 'Course in English (CiE)' })
		).toBeVisible();
		await expect(page.getByTestId('cie-offer-hint')).toContainText('Nötig ist es nicht');

		await cie(page).check();
		// Saved once the page has its data back: the cohort then carries the CiE badge.
		await expect(page.locator('.badge', { hasText: /^CiE$/ })).toBeVisible();

		await gotoRendered(page, '/konto/zuteilungen');
		await expect(cie(page)).toBeChecked();

		// The lead sees the same listing where the cohort is staffed — and the cohort in English,
		// which the lecturer set by listing it.
		const lead = await asPersona(PERSONAS.drei);
		await gotoRendered(lead, URL);
		await expect(cie(lead)).toBeChecked();
		await expect(english(lead)).toBeChecked();
	});

	test('a CiE offer rides on the wish, and the lead reads it beside the name', async ({
		asPersona
	}) => {
		await runSql(
			`UPDATE wish SET cie = true WHERE course_instance_id = '${ASSIGNMENTS.instance}';`,
			'offering CiE with the seeded wish'
		);
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, URL);
		await expect(page.getByText(`${PERSONAS.fuenf.name} (als CiE) · unbedingt`)).toBeVisible();
	});

	test('the holder who offered CiE with the wish reads that beside the box until it is ticked', async ({
		asPersona
	}) => {
		await runSql(
			`UPDATE wish SET cie = true WHERE course_instance_id = '${ASSIGNMENTS.instance}';
			 UPDATE course_instance SET cie = false WHERE id = '${ASSIGNMENTS.instance}';
			 DELETE FROM assignment WHERE instance_part_id = '${ASSIGNMENTS.labOne}';
			 INSERT INTO assignment (instance_part_id, person_id)
			 SELECT '${ASSIGNMENTS.labOne}', id FROM person WHERE mail = '${PERSONAS.fuenf.mail}';`,
			'offering CiE with the seeded wish and assigning its owner'
		);
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, '/konto/zuteilungen');
		const hint = page.getByText('beim Wunsch als CiE angeboten');
		await expect(cie(page)).not.toBeChecked();
		await expect(hint).toBeVisible();

		await cie(page).check();
		await expect(page.locator('.badge', { hasText: /^CiE$/ })).toBeVisible();
		await gotoRendered(page, '/konto/zuteilungen');
		await expect(cie(page)).toBeChecked();
		await expect(hint).toHaveCount(0);
	});
});

// Confirming one's assignments: the dean's office sets the due date, the holder confirms with
// „Passt so“, the lead reads the state beside the name, and a change makes it out of date.
test.describe('confirming one’s assignments by the dean’s office’s date', () => {
	test.beforeAll(reset);
	test.afterAll(reset);

	const confirmation = (page: Page) => page.getByTestId(`confirmation-${ASSIGNMENTS.semester}`);

	test('set the date, confirm, see it as the lead, and see it go stale', async ({ asPersona }) => {
		const deans = await asPersona(PERSONAS.fuenf);
		await gotoRendered(deans, '/semester');
		const due = deans.getByLabel(/^Prüftermin für die Zuteilungen in Sommersemester 2033/);
		await due.fill('2033-06-30');
		await due.blur();
		await expect(deans.getByTestId(`confirmation-due-${ASSIGNMENTS.semester}`)).toContainText(
			'bis 30.06.2033'
		);

		await runSql(
			`INSERT INTO assignment (instance_part_id, person_id)
			 SELECT '${ASSIGNMENTS.labOne}', id FROM person WHERE mail = '${PERSONAS.zwei.mail}';`,
			'assigning a laboratory group to Zwei'
		);

		const holder = await asPersona(PERSONAS.zwei);
		await gotoRendered(holder, '/konto/zuteilungen');
		await expect(confirmation(holder)).toContainText('offen');
		await expect(confirmation(holder)).toContainText('bis 30.06.2033');
		await holder.getByRole('button', { name: 'Passt so' }).click();
		await expect(confirmation(holder)).toContainText('bestätigt');
		await expect(holder.getByRole('button', { name: 'Passt so' })).toHaveCount(0);

		// The lead reads the state beside the holder, through the same filter as the assignment.
		const lead = await asPersona(PERSONAS.drei);
		await gotoRendered(lead, URL);
		await expect(
			lead.locator(`tbody[data-cohort="${ASSIGNMENTS.instance}"] .badge`, { hasText: 'bestätigt' })
		).toBeVisible();

		// Somebody changes the hours of the confirmed part: the confirmation is out of date.
		await runSql(
			`UPDATE instance_part SET teaching_hours = teaching_hours + 1
			  WHERE id = '${ASSIGNMENTS.labOne}';`,
			'changing the hours of the confirmed part'
		);
		await gotoRendered(holder, '/konto/zuteilungen');
		await expect(confirmation(holder)).toContainText('veraltet');
		await expect(holder.getByRole('button', { name: 'Passt so' })).toBeVisible();

		// Withdrawing the date keeps the confirmations; the line says there is none.
		await gotoRendered(deans, '/semester');
		await due.fill('');
		await due.blur();
		await expect(deans.getByTestId(`confirmation-due-${ASSIGNMENTS.semester}`)).toContainText(
			'Kein Prüftermin'
		);
	});

	test('nobody uninvolved learns about it before publication', async ({ asPersona }) => {
		const other = await asPersona(PERSONAS.eins);
		await gotoRendered(other, '/konto/zuteilungen');
		await expect(confirmation(other)).toHaveCount(0);
	});
});
