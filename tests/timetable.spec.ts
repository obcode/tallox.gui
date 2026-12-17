import { expect, type Page } from '@playwright/test';
import { PERSONAS, gotoRendered, test } from './fixtures';
import { runSql } from './psql';
import { TEACHERS, TIMETABLE, timetableStatements } from './seed';

/**
 * The timetabling view, against the real stack. The rules are asserted in Go
 * (`bootstrap/timetable_test.go`); what this proves is that the timetabling office sees every
 * assignment before publication, can copy a field, ticks a cohort off, and sees the tick turn into
 * „geändert seit Übernahme“ when the assignment changes afterwards.
 *
 * Serial, because they tick and change the same cohort.
 */
test.describe.configure({ mode: 'serial' });

const URL = `/zuteilung/stundenplanung?semester=${TIMETABLE.semester}`;

async function reset() {
	await runSql(timetableStatements().join('\n'), 'resetting the timetable fixture');
	await runSql(
		`DELETE FROM timetable_transfer WHERE course_instance_id = '${TIMETABLE.instance}';
		 DELETE FROM timetable_note WHERE course_instance_id = '${TIMETABLE.instance}';`,
		'clearing the timetable mark and note'
	);
}

function row(page: Page) {
	return page.locator(`[data-testid="timetable-row"][data-cohort="${TIMETABLE.cohort}"]`);
}

function tick(page: Page) {
	return page.getByRole('switch', { name: `${TIMETABLE.cohort} ins ZPA übernommen` });
}

test.describe('the timetabling view', () => {
	test.beforeAll(reset);
	test.afterAll(reset);

	test('shows every cohort with its people before publication, and says it is preliminary', async ({
		asPersona,
		checkA11y
	}) => {
		const page = await asPersona(PERSONAS.timetabler);
		await gotoRendered(page, URL);

		await expect(page.getByRole('heading', { name: 'Stundenplanung', level: 1 })).toBeVisible();
		await expect(page.getByText('vorläufig', { exact: true })).toBeVisible();
		await expect(page.getByText('nicht veröffentlicht', { exact: true })).toBeVisible();
		await expect(page.getByRole('region', { name: TIMETABLE.moduleName })).toBeVisible();
		await expect(row(page)).toContainText(PERSONAS.eins.name);
		await expect(row(page)).toContainText('nicht besetzt');
		await expect(row(page)).toContainText('CiE');
		await expect(row(page)).toContainText('Block');
		await expect(tick(page)).toHaveAttribute('aria-checked', 'false');

		await checkA11y(page);
	});

	test('names the programmes the course counts in, and links it to its module page', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.timetabler);
		await gotoRendered(page, URL);

		const programmes = row(page).getByTestId('timetable-programmes');
		await expect(programmes).toContainText(`${TIMETABLE.programme} P`);
		await expect(programmes).toContainText(`${TIMETABLE.otherProgramme} WP`);
		await expect(programmes).toContainText('Wahlpflicht'); // the words behind the short mark
		// The programmes are badges only: no caption and no copy button taking room.
		await expect(programmes.getByRole('button')).toHaveCount(0);
		await expect(programmes).not.toContainText('auch wählbar in');
		// The tick's caption fits its button.
		const fits = await tick(page).evaluate((b) => b.scrollWidth <= b.clientWidth);
		expect(fits).toBe(true);

		await page.getByRole('link', { name: TIMETABLE.moduleName, exact: true }).click();
		await expect(page).toHaveURL(new RegExp(`/module/${TIMETABLE.module}$`));
	});

	test('copies a field to the clipboard', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.timetabler);
		await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
		await gotoRendered(page, URL);

		const copy = row(page).getByRole('button', {
			name: `„${PERSONAS.eins.name}“ in die Zwischenablage kopieren`
		});
		// The usual copy mark (two sheets), not the clipboard emoji, which read as "notes".
		await expect(copy.locator('svg')).toBeVisible();
		await expect(copy).not.toContainText('📋');
		await copy.click();
		expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(PERSONAS.eins.name);
	});

	test('ticks a cohort off, and a later change shows what to carry over', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.timetabler);
		await gotoRendered(page, URL);

		await tick(page).click();
		await expect(tick(page)).toHaveAttribute('aria-checked', 'true');
		await expect(row(page)).toContainText(PERSONAS.timetabler.name);

		await runSql(
			`UPDATE assignment SET person_id = (SELECT id FROM person WHERE mail = '${PERSONAS.zwei.mail}')
			  WHERE instance_part_id = '${TIMETABLE.lecture}';`,
			'handing the lecture to somebody else'
		);
		await gotoRendered(page, URL);
		await expect(row(page)).toContainText('geändert seit Übernahme');
		await expect(row(page)).toContainText('Lehrende');
		await expect(tick(page)).toHaveAttribute('aria-checked', 'false');

		// Ticked again once it is carried over, it holds.
		await tick(page).click();
		await expect(tick(page)).toHaveAttribute('aria-checked', 'true');
		await expect(row(page)).not.toContainText('geändert seit Übernahme');
	});

	test('keeps a note per cohort, ticked off as done', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.timetabler);
		await gotoRendered(page, URL);

		// Opening the editor must not push the other columns aside.
		const before = await tick(page).boundingBox();
		await row(page).getByText('Anmerkung schreiben').click();
		await expect(row(page).getByRole('textbox')).toBeVisible();
		expect((await tick(page).boundingBox())?.x).toBe(before?.x);
		await row(page)
			.getByRole('textbox', { name: new RegExp(`Anmerkung zu .* ${TIMETABLE.cohort}`) })
			.fill('Raum klären');
		await row(page).getByRole('button', { name: 'Speichern' }).click();
		await expect(row(page).getByTestId('timetable-note')).toContainText('Raum klären');
		await expect(page.getByText('1 offene Anmerkungen')).toBeVisible();

		await page.getByLabel('Nur offene Anmerkungen').check();
		await expect(page.locator('[data-testid="timetable-row"]')).toHaveCount(1);
		await page.getByLabel('Nur offene Anmerkungen').uncheck();

		// The editor may still be open from saving; open it only if it is not.
		const editor = row(page).locator('details');
		if ((await editor.getAttribute('open')) === null) {
			await row(page).getByText('Anmerkung bearbeiten').click();
		}
		await row(page).getByLabel('erledigt').check();
		await row(page).getByRole('button', { name: 'Speichern' }).click();
		await expect(row(page).getByTestId('timetable-note')).toContainText('erledigt');
		await expect(page.getByText('1 offene Anmerkungen')).toHaveCount(0);
	});

	test('shows the notes from the assignment and ticks each off, open again once rewritten', async ({
		asPersona
	}) => {
		await runSql(
			`UPDATE assignment SET note = 'nur dienstags' WHERE instance_part_id = '${TIMETABLE.lecture}';`,
			'a note on the lecture’s assignment'
		);
		const page = await asPersona(PERSONAS.timetabler);
		await gotoRendered(page, URL);

		const notes = row(page).getByTestId('timetable-assignment-notes');
		await expect(notes).toContainText('Aus der Zuteilung');
		await expect(notes).toContainText('Vorlesung');
		await expect(notes).toContainText('nur dienstags');
		const done = row(page).getByRole('switch', { name: /^Notiz zu Vorlesung .* erledigt$/ });
		await expect(done).toHaveAttribute('aria-checked', 'false');
		await expect(page.getByText('1 offene Anmerkungen')).toBeVisible();

		await page.getByLabel('Nur offene Anmerkungen').check();
		await expect(row(page)).toHaveCount(1);
		await page.getByLabel('Nur offene Anmerkungen').uncheck();

		await done.click();
		await expect(done).toHaveAttribute('aria-checked', 'true');
		await expect(page.getByText('1 offene Anmerkungen')).toHaveCount(0);

		await runSql(
			`UPDATE assignment SET note = 'nur dienstags, ab 10 Uhr' WHERE instance_part_id = '${TIMETABLE.lecture}';`,
			'the subject group lead rewrites the note'
		);
		await gotoRendered(page, URL);
		await expect(notes).toContainText('ab 10 Uhr');
		await expect(done).toHaveAttribute('aria-checked', 'false');

		await done.click();
		await expect(done).toHaveAttribute('aria-checked', 'true');
	});

	test('hides a row in this browser and shows it again', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.timetabler);
		await gotoRendered(page, URL);

		await row(page)
			.getByRole('button', { name: /ausblenden$/ })
			.click();
		await expect(row(page)).toHaveCount(0);
		await page.reload();
		await expect(row(page)).toHaveCount(0);
		await page.getByRole('button', { name: '1 ausgeblendete wieder einblenden' }).click();
		await expect(row(page)).toHaveCount(1);
	});

	test('the dean’s office reads along and ticks nothing', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, URL);

		await expect(row(page)).toBeVisible();
		await expect(tick(page)).toHaveCount(0);
		await expect(row(page).getByTestId('timetable-note')).toContainText('Raum klären');
		await expect(row(page).getByText('Anmerkung bearbeiten')).toHaveCount(0);
		// The notes from the assignment, read along, with their tick and no switch.
		await expect(row(page).getByTestId('timetable-assignment-notes')).toContainText('erledigt');
		await expect(row(page).getByRole('switch', { name: /erledigt$/ })).toHaveCount(0);
	});

	// Last, because it hands both parts to other people; afterAll puts the fixture back.
	test('marks a lecturer on contract and another faculty, and copies the address', async ({
		asPersona
	}) => {
		await runSql(
			`DELETE FROM assignment WHERE instance_part_id IN ('${TIMETABLE.lecture}', '${TIMETABLE.lab}');
			 INSERT INTO assignment (instance_part_id, teacher_id)
			 VALUES ('${TIMETABLE.lecture}', '${TEACHERS.elsewhere}'),
			        ('${TIMETABLE.lab}', '${TEACHERS.onContract}');`,
			'handing the timetable parts to a lecturer on contract and another faculty'
		);
		const page = await asPersona(PERSONAS.timetabler);
		await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
		await gotoRendered(page, URL);

		await expect(page.getByTestId('timetable-teacher-legend')).toContainText('Lehrbeauftragte');
		const marks = row(page).getByTestId('teacher-mark');
		await expect(marks).toHaveCount(2);
		// The other faculty is named in the badge itself, so it reads on a phone without hovering.
		await expect(marks.filter({ hasText: 'FK99' })).toHaveAttribute(
			'title',
			'Professur einer anderen Fakultät: FK99'
		);
		await expect(marks.filter({ hasText: 'LB' })).toHaveAttribute('title', 'Lehrbeauftragte');

		// The address goes on the clipboard; there is no link that opens a mail program.
		await expect(row(page).locator('a[href^="mailto:"]')).toHaveCount(0);
		await row(page)
			.getByRole('button', { name: '„lba.zehn@example.org“ in die Zwischenablage kopieren' })
			.click();
		expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('lba.zehn@example.org');
	});

	test('a lecturer is refused', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.zwei);
		const response = await page.goto(URL);
		expect(response?.status()).toBe(403);
	});
});
