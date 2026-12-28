import { expect, type Page } from '@playwright/test';
import { PERSONAS, gotoRendered, gotoInteractive, test } from './fixtures';
import { ASSIGNMENTS, DEGREES } from './seed';

/**
 * The assignment screen cut by degree and grouped by study programme.
 *
 * Asked for by a subject group lead whose group holds bachelor's and master's modules and who
 * fills them as two separate jobs. The fixture is one module with a cohort in a bachelor's, a
 * master's and a programme nobody has recorded a degree for.
 *
 * Read-only: nothing here saves, so the tests may run in any order.
 */

const BASE = `/zuteilung?semester=${DEGREES.semester}&fachgruppe=${DEGREES.subjectGroup}`;

/** The cohort's own dropdown, by the cohort label the page assembles: code + year. */
function cohort(page: Page, code: string) {
	return page.getByRole('combobox', {
		name: `Wer hält alle Teile von ${DEGREES.moduleName} in ${code}1`
	});
}

test.describe('the degree filter on the assignment screen', () => {
	test('every cohort without a filter', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, BASE);

		for (const code of [DEGREES.bachelor, DEGREES.master, DEGREES.unrecorded]) {
			await expect(cohort(page, code)).toBeVisible();
		}
		await expect(page.getByText('Ohne eingetragenen Abschluss')).toHaveCount(0);
	});

	test('a master’s filter keeps the master’s cohort and names what it left out', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, `${BASE}&abschluss=master`);

		await expect(cohort(page, DEGREES.master)).toBeVisible();
		await expect(cohort(page, DEGREES.bachelor)).toHaveCount(0);
		// Not dropped without a word: a cohort that vanished is a cohort nobody fills.
		await expect(cohort(page, DEGREES.unrecorded)).toHaveCount(0);
		await expect(page.getByText('Ohne eingetragenen Abschluss')).toContainText(DEGREES.unrecorded);
	});

	test('the filter switches on choosing, without a button', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, BASE);

		await page.getByRole('combobox', { name: 'Abschluss', exact: true }).selectOption('bachelor');
		await expect(page).toHaveURL(/abschluss=bachelor/);
		await expect(cohort(page, DEGREES.bachelor)).toBeVisible();
		await expect(cohort(page, DEGREES.master)).toHaveCount(0);
	});

	test('grouped by programme, the module stands under each of them', async ({
		asPersona,
		checkA11y
	}) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, `${BASE}&nach=studiengang`);

		const headings = page.getByRole('columnheader', { name: / · / });
		await expect(headings).toHaveText([
			`${DEGREES.bachelor} – Bachelor-Teststudiengang · Bachelor`,
			`${DEGREES.master} – Master-Teststudiengang · Master`,
			`${DEGREES.unrecorded} – Teststudiengang ohne Abschluss · Abschluss nicht eingetragen`
		]);
		await expect(page.getByRole('cell', { name: DEGREES.moduleName, exact: true })).toHaveCount(3);

		await checkA11y(page);
	});

	test('the view survives choosing another subject group', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoInteractive(
			page,
			`/zuteilung?semester=${DEGREES.semester}&fachgruppe=${ASSIGNMENTS.subjectGroup}` +
				'&abschluss=master&nach=studiengang'
		);

		await page.getByLabel('Fachgruppe', { exact: true }).selectOption(DEGREES.subjectGroup);
		await expect(page).toHaveURL(new RegExp(`fachgruppe=${DEGREES.subjectGroup}`));
		await expect(page).toHaveURL(/abschluss=master/);
		await expect(page).toHaveURL(/nach=studiengang/);
		await expect(cohort(page, DEGREES.master)).toBeVisible();
	});

	test('the view survives choosing another semester', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoInteractive(page, `${BASE}&abschluss=master`);

		const semester = page.getByLabel('Semester', { exact: true });
		await expect(semester).toHaveValue(DEGREES.semester);
		const other = await semester
			.locator('option:not(:checked)')
			.first()
			.evaluate((option: HTMLOptionElement) => option.value);
		await semester.selectOption(other);

		await expect(page).toHaveURL(new RegExp(`semester=${other}`));
		await expect(page).toHaveURL(/abschluss=master/);
		await expect(page.getByLabel('Semester', { exact: true })).toHaveValue(other);
	});

	// Without JavaScript the browser navigates to the action, whose query string replaces the
	// page's. The view therefore travels in the action's address.
	test('saving comes back to the same view', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, `${BASE}&abschluss=master&nach=studiengang`);

		const save = page.locator('form[action^="?/save"]');
		await expect(save).toHaveAttribute('action', /abschluss=master/);
		await expect(save).toHaveAttribute('action', /nach=studiengang/);
		await expect(save).toHaveAttribute('action', new RegExp(`fachgruppe=${DEGREES.subjectGroup}`));
	});
});

/**
 * The basket filter and order on the assignment screen. A basket belongs to one programme's
 * regulations, so the same basket name in two programmes is two entries, each keeping only its
 * programme's cohort. Read-only as well.
 */
test.describe('the basket filter on the assignment screen', () => {
	const korb = (page: Page) => page.getByRole('combobox', { name: 'Korb', exact: true });
	const order = (page: Page) => page.getByRole('combobox', { name: 'Sortierung', exact: true });

	test('a basket of one programme keeps that programme’s cohort only', async ({
		asPersona,
		checkA11y
	}) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, BASE);

		await expect(korb(page).getByRole('option')).toHaveText([
			'alle',
			`${DEGREES.bachelor} · ${DEGREES.basket}`,
			`${DEGREES.unrecorded} · ${DEGREES.basket}`
		]);
		// „nach Korb“ only means something inside one programme, so it waits for the grouping.
		await expect(order(page).getByRole('option')).toHaveText([
			'nach Name',
			'Pflicht zuerst, nach SWS'
		]);

		await korb(page).selectOption({ label: `${DEGREES.bachelor} · ${DEGREES.basket}` });
		await expect(page).toHaveURL(new RegExp(`korb=${DEGREES.bachelor}%3A`));
		await expect(cohort(page, DEGREES.bachelor)).toBeVisible();
		await expect(cohort(page, DEGREES.unrecorded)).toHaveCount(0);
		await expect(cohort(page, DEGREES.master)).toHaveCount(0);
		await checkA11y(page);

		// The other filters carry the basket along.
		await page
			.getByRole('combobox', { name: 'Gruppiert nach', exact: true })
			.selectOption('studiengang');
		await expect(page).toHaveURL(/nach=studiengang/);
		await expect(page).toHaveURL(/korb=/);
		await expect(cohort(page, DEGREES.bachelor)).toBeVisible();
		await expect(cohort(page, DEGREES.unrecorded)).toHaveCount(0);

		// Grouped by programme, the order by basket is offered and goes into the address.
		await expect(order(page).getByRole('option')).toHaveText([
			'nach Name',
			'nach Korb',
			'Pflicht zuerst, nach SWS'
		]);
		await order(page).selectOption('korb');
		await expect(page).toHaveURL(/sortierung=korb/);

		// „alle“ and „nach Name“ leave a clean address behind.
		await korb(page).selectOption('');
		await expect(page).not.toHaveURL(/korb=/);
		await order(page).selectOption('');
		await expect(page).not.toHaveURL(/sortierung=/);
		for (const code of [DEGREES.bachelor, DEGREES.master, DEGREES.unrecorded]) {
			await expect(cohort(page, code)).toBeVisible();
		}

		// Usable at the narrowest width.
		await page.setViewportSize({ width: 320, height: 800 });
		const box = await korb(page).boundingBox();
		expect(box).not.toBeNull();
		expect(box!.x + box!.width).toBeLessThanOrEqual(320);
	});

	test('a basket with nothing on this tab says so', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, `${BASE}&korb=${encodeURIComponent('E2M:Nirgends')}`);

		await expect(korb(page)).toHaveValue('E2M:Nirgends');
		await expect(
			page.getByText('Mit „alle“ bei „Korb“ stehen die übrigen wieder da.')
		).toBeVisible();
	});
});

/**
 * The order „Pflicht zuerst, nach SWS“: the faculty council's order for talking the assignment
 * through. Which module lands where is pinned by the unit tests of `moduleBlocks`; here the switch,
 * the address and the explanation, with and without the grouping. Read-only as well.
 */
test.describe('the order by duty and hours on the assignment screen', () => {
	const order = (page: Page) => page.getByRole('combobox', { name: 'Sortierung', exact: true });
	const hint = (page: Page) => page.getByText('Pflichtmodule zuerst, dann Module');

	test('goes into the address, explains itself and keeps every cohort', async ({
		asPersona,
		checkA11y
	}) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, BASE);
		await expect(hint(page)).toHaveCount(0);

		await order(page).selectOption('sws');
		await expect(page).toHaveURL(/sortierung=sws/);
		await expect(hint(page)).toBeVisible();
		for (const code of [DEGREES.bachelor, DEGREES.master, DEGREES.unrecorded]) {
			await expect(cohort(page, code)).toBeVisible();
		}
		await checkA11y(page);

		// It survives the grouping by programme, and „nach Name“ leaves a clean address.
		await page
			.getByRole('combobox', { name: 'Gruppiert nach', exact: true })
			.selectOption('studiengang');
		await expect(page).toHaveURL(/nach=studiengang/);
		await expect(page).toHaveURL(/sortierung=sws/);
		await expect(order(page)).toHaveValue('sws');
		await order(page).selectOption('');
		await expect(page).not.toHaveURL(/sortierung=/);
		await expect(hint(page)).toHaveCount(0);
	});

	test('the overview offers it too', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, `/zuteilung/uebersicht?semester=${DEGREES.semester}&sortierung=sws`);
		await expect(order(page)).toHaveValue('sws');
	});
});
