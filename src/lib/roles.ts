import type { Role } from '#lib/gql/__generated__/graphql.ts';

/**
 * The roles in German.
 *
 * This is the translation the backend deliberately does not do: everything is English there
 * because everything is English there, and the mapping to the faculty's own vocabulary lives
 * in exactly two places — the doc comment on `policy.Role` and here. Two, never a third.
 */
export const ROLE_LABELS: Record<Role, string> = {
	LECTURER: 'Dozierende',
	SUBJECT_GROUP_LEAD: 'Fachgruppenleitung',
	PROGRAMME_LEAD: 'Studiengangsleitung',
	DEANS_OFFICE: 'Dekanat',
	PARTNER_READER: 'Partnerfakultät',
	OBSERVER: 'Einsicht',
	TIMETABLER: 'Stundenplanung',
	ADMIN: 'Administration'
};

/**
 * A short note on what a role may do. Appears next to the checkbox in the administration, so
 * that "what am I actually giving this person" does not have to be guessed from the name.
 */
export const ROLE_HINTS: Record<Role, string> = {
	LECTURER: 'Eigenes Profil, eigene Kompetenzen, eigene Wünsche. Haben fast alle.',
	SUBJECT_GROUP_LEAD: 'Besetzt die Instanzen einer Fachgruppe.',
	PROGRAMME_LEAD: 'Meldet den Bedarf eines Studiengangs an.',
	DEANS_OFFICE:
		'Liest studiengangsübergreifend, schaltet die Phasen und veröffentlicht Wünsche und Zuteilung.',
	PARTNER_READER:
		'Liest Bedarf, Statistik und veröffentlichte Zuteilung der zugeordneten Studiengänge — allein vergeben weniger als ein normales Konto, keine Wünsche, keine Eintragungen.',
	OBSERVER:
		'Liest die ganze Planung ohne Vertrauliches, auch den ZPA-Import — keine Wünsche und keine SWS-Angaben anderer, auch nicht veröffentlicht, keine Eintragungen. Nur befristet, höchstens 180 Tage.',
	TIMETABLER:
		'Sieht alle Zuteilungen, auch vor der Veröffentlichung, und hakt in der Stundenplanung ab, was ins ZPA übernommen ist — keine Wünsche und keine SWS-Angaben anderer, sonst keine Eintragungen.',
	ADMIN:
		'Verwaltet Personen, Rollen und Tokens. Liest bewusst keine Wünsche; die Rolle Dekanat oder eine Leitung gibt sie sich selbst nur befristet.'
};

/**
 * The order roles are displayed in: "how much of the process the role touches". The same order
 * as `policy.AllRoles()`, so that a list here and a list there look alike.
 */
export const ALL_ROLES: readonly Role[] = [
	'LECTURER',
	'SUBJECT_GROUP_LEAD',
	'PROGRAMME_LEAD',
	'DEANS_OFFICE',
	'PARTNER_READER',
	'OBSERVER',
	'TIMETABLER',
	'ADMIN'
] as const;

/** Label for a role, falling back to the raw value. */
export function roleLabel(role: string): string {
	return ROLE_LABELS[role as Role] ?? role;
}

/** Several roles as a readable list, in the order of ALL_ROLES. */
export function roleLabels(roles: readonly string[]): string {
	return sortRoles(roles).map(roleLabel).join(', ');
}

/** Sorts roles into display order. Unknown ones go to the end. */
export function sortRoles(roles: readonly string[]): string[] {
	return [...roles].sort((a, b) => {
		const ia = ALL_ROLES.indexOf(a as Role);
		const ib = ALL_ROLES.indexOf(b as Role);
		return (ia < 0 ? ALL_ROLES.length : ia) - (ib < 0 ? ALL_ROLES.length : ib);
	});
}

/**
 * Who is offered the role preview.
 *
 * Everybody who holds more than one role, and administrators. Not for security reasons —
 * narrowing cannot add anything by construction, and somebody setting the cookie by hand takes
 * privileges away from themselves. It is a question of interface. A study-programme lead who
 * also teaches does have the question the button answers — "what does Tallox look like to
 * lecturers?" — and asked for it. Somebody with a single role has nothing to narrow it to
 * except "no role at all", and that view is an administrator's question (what a freshly
 * imported account sees), not theirs.
 *
 * Takes the **granted** roles rather than the effective ones. That is the point: somebody
 * currently narrowed to LECTURER still holds their other roles but no longer acts with them —
 * with the effective roles the menu would be gone exactly when it is needed to get back.
 */
export function mayPreviewRoles(grantedRoles: readonly string[]): boolean {
	return grantedRoles.includes('ADMIN') || new Set(grantedRoles).size > 1;
}

/**
 * Whether the preview offers "no role at all". Administrators only: it shows what a freshly
 * imported account sees, which is a question about running the installation. For a programme
 * lead it would be an entry that empties her screen and answers nothing she asked.
 */
export function mayPreviewWithoutRoles(grantedRoles: readonly string[]): boolean {
	return grantedRoles.includes('ADMIN');
}

/** Does this set of roles hold at least one of the named ones? */
export function hasAnyRole(held: readonly string[], wanted: readonly Role[]): boolean {
	return wanted.some((role) => held.includes(role));
}

/**
 * Whether these roles are a partner faculty's alone. The backend's policy.PartnerOnly: held
 * beside any other role, the partner role changes nothing, because whoever also teaches here is a
 * colleague.
 */
export function isPartnerOnly(roles: readonly string[]): boolean {
	return roles.length === 1 && roles[0] === 'PARTNER_READER';
}

/**
 * Whether these roles follow the planning from outside the faculty's colleagues: a partner
 * faculty, an observer or the timetabling office, held alone. The backend's policy.Onlooker — such
 * an account states nothing about itself, so the pages for one's own teaching are not offered.
 */
export function isOnlooker(roles: readonly string[]): boolean {
	return (
		roles.length === 1 &&
		(roles[0] === 'PARTNER_READER' || roles[0] === 'OBSERVER' || roles[0] === 'TIMETABLER')
	);
}

/**
 * Whether these roles start a module import. The backend's policy.MayTriggerZPASync: the
 * administration, the dean's office and, since 2026-11-18, programme and subject group leads — a
 * new module is entered in the ZPA at their initiative, and they fetch it themselves. The backend
 * also wants a lead to lead something; the roles alone cannot say that, so an unscoped lead sees
 * the button and meets the refusal. An observer reads the import and runs nothing.
 */
export function mayRunImport(roles: readonly string[]): boolean {
	return hasAnyRole(roles, ['ADMIN', 'DEANS_OFFICE', 'PROGRAMME_LEAD', 'SUBJECT_GROUP_LEAD']);
}

/**
 * Whether these roles rebuild the catalogue without fetching. The backend's
 * policy.MayProjectZPACatalogue: the administration and the dean's office only — it is for when
 * the projection's rules change, and every successful import projects anyway.
 */
export function mayProjectCatalogue(roles: readonly string[]): boolean {
	return hasAnyRole(roles, ['ADMIN', 'DEANS_OFFICE']);
}

/**
 * A person's name as it is displayed.
 *
 * An empty name is the normal case and not an error: people are created with their mail
 * address alone, because that is the only thing that has to be right. The name comes later —
 * from the person themselves or from the ZPA. Until then the address is the most honest thing
 * to show; deriving a name from it guesses at how people write themselves, and gets it wrong
 * for every title, every double-barrelled name and every umlaut.
 */
export function displayName(person: { name?: string | null; mail: string }): string {
	const name = person.name?.trim();
	return name && name.length > 0 ? name : person.mail;
}
