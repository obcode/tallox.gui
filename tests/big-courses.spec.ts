import { expect } from '@playwright/test';
import { PERSONAS, gotoRendered, test } from './fixtures';
import { runSql } from './psql';

/**
 * The big-course overview (FKR 387), end to end.
 *
 * On data of its own: a programme, a module and a study year no other spec touches. Zwei, a
 * professor in the examination office's list (the global seed's teacher record), holds a
 * compulsory module of E2L in 2031-WS with a single cohort: a 4-hour lecture and eight 2-hour
 * laboratory groups, 20 hours. Nothing in 2032-SS, so 10 hours on average: a target of one big
 * course, met by this one. Neither semester is in the assignment, so the overview is provisional.
 * With the winter alone as the basis, the same 20 hours ask for two, and one is not enough.
 */
const BIG = {
	programme: { id: '0e2e0000-0000-4000-8000-0000000000c4', code: 'E2L' },
	module: '0e2e0000-0000-4000-8000-0000000000c5',
	spo: '0e2e0000-0000-4000-8000-0000000000c6',
	instance: '0e2e0000-0000-4000-8000-0000000000c7',
	moduleName: 'E2E Großes Pflichtfach',
	studyYear: 2031,
	winter: '2031-WS',
	summer: '2032-SS'
} as const;

/**
 * A second programme where the same module is compulsory too, for the last test only. Its code
 * must not be one the shared seed uses (`tests/seed.ts`): `programme.code` is unique.
 */
const SECOND = {
	programme: { id: '0e2e0000-0000-4000-8000-0000000000c8', code: 'E2N' },
	spo: '0e2e0000-0000-4000-8000-0000000000c9',
	instance: '0e2e0000-0000-4000-8000-0000000000ca'
} as const;

/** Zwei also holds the module's 2-hour lecture for SECOND's single cohort in the same winter. */
function secondProgrammeSql(): string {
	const b = BIG;
	const s = SECOND;
	return [
		`INSERT INTO programme (id, code, title, planning_status)
		 VALUES ('${s.programme.id}', '${s.programme.code}', 'Große-Fächer-Test 2', 'NOT_OURS')
		 ON CONFLICT (id) DO UPDATE SET code = EXCLUDED.code;`,
		`INSERT INTO spo (id, programme_id, version, valid_from, primuss_id)
		 VALUES ('${s.spo}', '${s.programme.id}', 2025, '2025-10-01', '07-E2N-2025')
		 ON CONFLICT DO NOTHING;`,
		`INSERT INTO module_offering (module_id, spo_id, is_duty, module_codes, baskets, source_rows)
		 VALUES ('${b.module}', '${s.spo}', true, ARRAY['E2N-01'], ARRAY[]::text[], 1)
		 ON CONFLICT (module_id, spo_id) DO UPDATE SET is_duty = true;`,
		`INSERT INTO course_instance (id, semester_id, module_id, programme_id, track)
		 SELECT '${s.instance}'::uuid, s.id, '${b.module}'::uuid, '${s.programme.id}'::uuid, ''
		   FROM semester s WHERE s.code = '${b.winter}';`,
		`INSERT INTO instance_part (course_instance_id, kind, position, teaching_hours)
		 VALUES ('${s.instance}', 'LECTURE', 0, 2);`,
		`INSERT INTO assignment (instance_part_id, person_id)
		 SELECT ip.id, p.id FROM instance_part ip, person p
		  WHERE ip.course_instance_id = '${s.instance}' AND p.mail = '${PERSONAS.zwei.mail}';`
	].join('\n');
}

function seedSql(): string {
	const b = BIG;
	const labs = Array.from({ length: 8 }, (_, n) => `('${b.instance}', 'LAB', ${n + 1}, 2)`).join(
		', '
	);
	return [
		`DELETE FROM assignment WHERE instance_part_id IN
		   (SELECT ip.id FROM instance_part ip JOIN course_instance ci ON ci.id = ip.course_instance_id
		     WHERE ci.module_id = '${b.module}');`,
		`DELETE FROM course_instance WHERE module_id = '${b.module}';`,
		// Not planned here, so it never turns up as a tab on another spec's demand page.
		`INSERT INTO programme (id, code, title, planning_status)
		 VALUES ('${b.programme.id}', '${b.programme.code}', 'Große-Fächer-Test', 'NOT_OURS')
		 ON CONFLICT (id) DO UPDATE SET code = EXCLUDED.code;`,
		`INSERT INTO module (id, home_programme_id, name, course_type, frequency,
		                     contact_hours_per_week, credits)
		 VALUES ('${b.module}', '${b.programme.id}', '${b.moduleName}', 'SU_WITH_LAB',
		         'EVERY_WINTER_SEMESTER', 4, 5)
		 ON CONFLICT (id) DO NOTHING;`,
		`INSERT INTO spo (id, programme_id, version, valid_from, primuss_id)
		 VALUES ('${b.spo}', '${b.programme.id}', 2025, '2025-10-01', '07-E2L-2025')
		 ON CONFLICT DO NOTHING;`,
		`INSERT INTO module_offering (module_id, spo_id, is_duty, module_codes, baskets, source_rows)
		 VALUES ('${b.module}', '${b.spo}', true, ARRAY['E2L-01'], ARRAY[]::text[], 1)
		 ON CONFLICT (module_id, spo_id) DO UPDATE SET is_duty = true;`,
		`INSERT INTO semester (code) VALUES ('${b.winter}') ON CONFLICT (code) DO NOTHING;`,
		`INSERT INTO course_instance (id, semester_id, module_id, programme_id, track)
		 SELECT '${b.instance}'::uuid, s.id, '${b.module}'::uuid, '${b.programme.id}'::uuid, ''
		   FROM semester s WHERE s.code = '${b.winter}';`,
		`INSERT INTO instance_part (course_instance_id, kind, position, teaching_hours)
		 VALUES ('${b.instance}', 'LECTURE', 0, 4), ${labs};`,
		`INSERT INTO assignment (instance_part_id, person_id)
		 SELECT ip.id, p.id FROM instance_part ip, person p
		  WHERE ip.course_instance_id = '${b.instance}' AND p.mail = '${PERSONAS.zwei.mail}';`
	].join('\n');
}

const PATH = `/statistik/grosse-faecher?studienjahr=${BIG.studyYear}`;

test.describe('the big-course overview', () => {
	test.describe.configure({ mode: 'serial' });

	test.beforeAll(() => {
		runSql(seedSql(), 'seeding the big-course fixture');
	});

	test('shows the dean’s office every professor with target, actual and status', async ({
		asPersona,
		checkA11y
	}) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, PATH);

		await expect(
			page.getByRole('heading', { level: 1, name: 'Große Fächer (FKR 387)' })
		).toBeVisible();
		await expect(page.getByText('vorläufig', { exact: true })).toBeVisible();

		const row = page.getByRole('row').filter({ hasText: PERSONAS.zwei.name });
		await expect(row).toHaveCount(1);
		const cells = row.getByRole('cell');
		// Person, groups, winter, summer, average, target, actual, status, courses.
		await expect(cells.nth(2)).toHaveText('20');
		await expect(cells.nth(3)).toHaveText('0');
		await expect(cells.nth(4)).toHaveText('10');
		await expect(cells.nth(5)).toHaveText('1');
		await expect(cells.nth(6)).toHaveText('1');
		await expect(cells.nth(7)).toHaveText('erfüllt');
		await expect(cells.nth(8)).toContainText(BIG.moduleName);
		await expect(cells.nth(8)).toContainText(BIG.programme.code);

		await checkA11y(page);
	});

	test('suggests the planned semester alone, with one SWS column and the same thresholds', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, PATH);

		// The summer has nothing planned, so the study year halves the winter's hours.
		const hint = page.getByTestId('term-suggestion');
		await expect(hint).toContainText('Sommersemester ist noch nicht in Tallox geplant');
		await hint.getByRole('button', { name: 'Nur das Wintersemester zeigen' }).click();
		await expect(page).toHaveURL(/semester=WS/);
		await expect(page).toHaveURL(/studienjahr=2031/);
		await expect(page.getByTestId('term-suggestion')).toHaveCount(0);
		await expect(page.getByRole('combobox', { name: 'Grundlage' })).toHaveValue('WS');

		const row = page.getByRole('row').filter({ hasText: PERSONAS.zwei.name });
		const cells = row.getByRole('cell');
		// Person, groups, SWS of the winter, target, actual, status, courses: 20 hours ask for two.
		await expect(cells.nth(2)).toHaveText('20');
		await expect(cells.nth(3)).toHaveText('2');
		await expect(cells.nth(4)).toHaveText('1');
		await expect(cells.nth(5)).toHaveText('nicht erfüllt');
		await expect(page.getByRole('columnheader', { name: /SWS \(WiSe\)/ })).toBeVisible();
		await expect(page.getByRole('columnheader', { name: 'SoSe' })).toHaveCount(0);
	});

	test('filters by status', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, `${PATH}&status=NOT_FULFILLED`);
		await expect(page.getByRole('row').filter({ hasText: PERSONAS.zwei.name })).toHaveCount(0);
	});

	test('lands without a year on the planning semester’s, and keeps the filter', async ({
		asPersona
	}) => {
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, '/statistik/grosse-faecher?status=FULFILLED');
		await expect(page).toHaveURL(/studienjahr=\d{4}/);
		await expect(page).toHaveURL(/status=FULFILLED/);
	});

	test('leads a subject group lead to it from the bar, with every row', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.drei);
		await gotoRendered(page, PATH);
		await expect(page.getByRole('row').filter({ hasText: PERSONAS.zwei.name })).toHaveCount(1);
		await expect(
			page
				.locator('header')
				.getByRole('link', { name: /Statistik/ })
				.first()
		).toBeAttached();
	});

	test('shows a lecturer their own row only', async ({ asPersona }) => {
		const page = await asPersona(PERSONAS.eins);
		await gotoRendered(page, PATH);
		await expect(page.getByText('Du siehst Deine eigene Zeile.')).toBeVisible();
		await expect(page.getByRole('row').filter({ hasText: PERSONAS.zwei.name })).toHaveCount(0);
	});

	// Last, because it adds hours the tests above do not expect; beforeAll removes them again.
	test('counts a module held for two programmes in one semester once, naming both', async ({
		asPersona
	}) => {
		runSql(secondProgrammeSql(), 'seeding a second programme of the big course');
		const page = await asPersona(PERSONAS.fuenf);
		await gotoRendered(page, PATH);

		const row = page.getByRole('row').filter({ hasText: PERSONAS.zwei.name });
		const cells = row.getByRole('cell');
		// 22 hours in the winter, 11 on average: still one big course, the same one.
		await expect(cells.nth(2)).toHaveText('22');
		await expect(cells.nth(6)).toHaveText('1');
		const courses = cells.nth(8).getByRole('listitem');
		await expect(courses).toHaveCount(1);
		await expect(courses).toContainText(BIG.moduleName);
		await expect(courses).toContainText(`${BIG.programme.code}, ${SECOND.programme.code}`);
	});
});
