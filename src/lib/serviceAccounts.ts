/**
 * What the administrator hands to the other system together with a service account's token: the
 * request that fetches one semester's export.
 *
 * The address is the installation's own, taken from the page it is shown on rather than written
 * down here — this repository is public, and the token door is the same path on every
 * installation. The token itself is never part of it: it is pasted in by whoever runs the other
 * system.
 */
export const EXPORT_QUERY = 'query($s: String!) { zpaExport(semester: $s) }';

/** The token door, under the origin this installation is opened at. */
export function tokenDoor(origin: string): string {
	return `${origin.replace(/\/+$/, '')}/api/graphql`;
}

/** A complete request, readable and copyable, for the semester given (an example by default). */
export function exportRequest(origin: string, semester = '2027-SS'): string {
	const body = JSON.stringify({ query: EXPORT_QUERY, variables: { s: semester } });
	return [
		`POST ${tokenDoor(origin)}`,
		'Authorization: Bearer tallox_…',
		'Content-Type: application/json',
		'',
		body
	].join('\n');
}
