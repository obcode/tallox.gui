import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { resolveTheme, SYSTEM_THEME, themeAttribute, THEMES } from './themes';

describe('resolveTheme', () => {
	it('accepts a known theme name', () => {
		expect(resolveTheme('dim')).toBe('dim');
	});

	// Twelve themes were on offer until 2026-12-28, and the cookie lives for a year.
	it('falls back to the system setting for a theme that was removed', () => {
		expect(resolveTheme('nord')).toBe(SYSTEM_THEME);
		expect(resolveTheme('dracula')).toBe(SYSTEM_THEME);
	});

	it('falls back to the system setting without a cookie', () => {
		expect(resolveTheme(undefined)).toBe(SYSTEM_THEME);
		expect(resolveTheme(null)).toBe(SYSTEM_THEME);
		expect(resolveTheme('')).toBe(SYSTEM_THEME);
	});

	// The resolved value is written into the <html> tag without escaping. The allowlist is
	// therefore the only boundary between a self-set cookie and the markup — were it a regex or
	// an escaper, this would be an injection point.
	it('rejects everything that is not on the list', () => {
		expect(resolveTheme('gibtsnicht')).toBe(SYSTEM_THEME);
		expect(resolveTheme('dim" onload="alert(1)')).toBe(SYSTEM_THEME);
		expect(resolveTheme(SYSTEM_THEME)).toBe(SYSTEM_THEME);
	});
});

describe('themeAttribute', () => {
	it('produces data-theme for a choice that was made', () => {
		expect(themeAttribute('dim')).toBe('data-theme="dim"');
	});

	// Not `data-theme=""`: daisyUI only evaluates --default and --prefersdark when the attribute
	// is absent entirely. An empty attribute would sit silently on the fallback.
	it('omits the attribute entirely for the system setting', () => {
		expect(themeAttribute(SYSTEM_THEME)).toBe('');
	});
});

describe('THEMES', () => {
	// Two lists that have to agree: an entry only one side knows visibly switches to nothing.
	it('is exactly what app.css generates', () => {
		const css = readFileSync(new URL('../app.css', import.meta.url), 'utf8');
		const block = /themes:([^;]+);/.exec(css)?.[1] ?? '';
		const generated = block.split(',').map((entry) => entry.trim().split(/\s+/)[0]);
		expect(generated).toEqual(THEMES.map((t) => t.value));
	});

	it('has no duplicate values', () => {
		const values = THEMES.map((t) => t.value);
		expect(new Set(values).size).toBe(values.length);
	});
});
