import { test, expect, gotoRendered, openDropdown } from './fixtures';
import { THEME_COOKIE } from '../src/lib/themes';

/**
 * The theme along its full path: click → cookie → next SSR request → first byte.
 *
 * `resolveTheme()` is checked in vitest, but the property that makes this a cookie rather than
 * localStorage in the first place can only be checked in a browser: that a full reload does
 * **not** briefly flash the default theme. That is not a unit test subject but a question about
 * what is in the first byte delivered.
 */
test.describe('theme', () => {
	test('has no data-theme in the markup without a cookie', async ({ page }) => {
		await gotoRendered(page, '/');

		// Only without `data-theme` do `--default` and `--prefersdark` apply — the page then
		// follows the operating system. An empty or even a set attribute would break exactly
		// that.
		await expect(page.locator('html')).not.toHaveAttribute('data-theme');
	});

	test('a choice survives a full reload and is already rendered server-side', async ({ page }) => {
		await gotoRendered(page, '/');

		await page.getByRole('button', { name: /Design/ }).click();
		await page.getByRole('button', { name: 'Dunkel', exact: true }).click();

		await expect(page.locator('html')).toHaveAttribute('data-theme', 'dim');

		const cookies = await page.context().cookies();
		expect(cookies.find((c) => c.name === THEME_COOKIE)?.value).toBe('dim');

		// The actual test: the server's response has to contain the attribute already. Checking
		// via the DOM after loading would also succeed if a script set it afterwards — and that
		// setting-afterwards is precisely the flash this is meant to avoid.
		const response = await page.goto('/');
		expect(await response!.text()).toContain('data-theme="dim"');
	});

	test('the picker offers the system, a light and a dark theme', async ({ page }) => {
		await gotoRendered(page, '/');
		await openDropdown(page, /Design/);
		await expect(page.locator('.dropdown-content button[class*="menu-active"]')).toHaveText(
			/System/
		);
		for (const name of ['System', 'Hell', 'Dunkel']) {
			await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
		}
	});

	test('a cookie naming a removed theme lands on the system setting', async ({ page, context }) => {
		await context.addCookies([{ name: THEME_COOKIE, value: 'nord', url: 'http://localhost:4173' }]);
		await gotoRendered(page, '/');
		await expect(page.locator('html')).not.toHaveAttribute('data-theme');
	});

	test('a tampered cookie does not reach the markup', async ({ page, context }) => {
		// The resolved value is written into the <html> tag unescaped. That is why
		// `resolveTheme()` is an allowlist and not escaping — whoever can set the cookie must not
		// be able to write anything into the markup with it.
		await context.addCookies([
			{
				name: THEME_COOKIE,
				value: 'dim" onload="alert(1)',
				url: 'http://localhost:4173'
			}
		]);

		const response = await page.goto('/');
		const html = await response!.text();

		expect(html).not.toContain('onload=');
		await expect(page.locator('html')).not.toHaveAttribute('data-theme');
	});
});
