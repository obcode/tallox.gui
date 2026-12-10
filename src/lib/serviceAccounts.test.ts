import { describe, expect, it } from 'vitest';
import { EXPORT_QUERY, exportRequest, tokenDoor } from './serviceAccounts.ts';

describe('the export request handed to another system', () => {
	it('goes to the token door of the installation it is shown on', () => {
		expect(tokenDoor('https://tallox.example.org')).toBe('https://tallox.example.org/api/graphql');
		expect(tokenDoor('https://tallox.example.org/')).toBe('https://tallox.example.org/api/graphql');
	});

	it('names the field, the semester and the header, and never a real token', () => {
		const request = exportRequest('https://tallox.example.org', '2027-SS');
		expect(request).toContain('POST https://tallox.example.org/api/graphql');
		expect(request).toContain('Authorization: Bearer tallox_…');
		const body = JSON.parse(request.split('\n\n')[1]);
		expect(body).toEqual({ query: EXPORT_QUERY, variables: { s: '2027-SS' } });
		expect(EXPORT_QUERY).toContain('zpaExport');
	});
});
