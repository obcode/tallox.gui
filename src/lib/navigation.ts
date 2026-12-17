import type { RouteId } from '$app/types';
import type { Role } from '#lib/gql/__generated__/graphql.ts';
import { hasAnyRole, isOnlooker } from '#lib/roles.ts';

/**
 * A route that can be linked to without arguments.
 *
 * `RouteId` grew a parameterised member with the module detail page, and `resolve()` refuses one
 * of those without its parameters — rightly, since a menu entry has none to give. Excluding them
 * here means a future `/bedarf/[semester]` cannot be put in the menu by accident instead of
 * being discovered as a type error in this file's call sites.
 *
 * Endpoints are excluded as well: `/gui-api/…` and `/healthz/…` answer with data, not pages, so
 * they are never a menu entry. So are the layouts with no page and the old address that
 * redirects. Pass a value of this type to `resolve()` through `asRoute()` — see there.
 */
export type StaticRoute = Exclude<
	RouteId,
	| `${string}[${string}`
	| '/gui-api'
	| `/gui-api/${string}`
	| '/healthz'
	| `/healthz/${string}`
	// Never a menu entry: the schema is a sub-page of the API documentation, `/bedarf/sws` an old
	// address that redirects, `/konto` and `/verwaltung` are layouts with no page of their own.
	| `/api-doku/${string}`
	| '/bedarf/sws'
	| '/konto'
	| '/verwaltung'
>;

/**
 * A static route, as one member `resolve()` accepts.
 *
 * `resolve()` has a signature per route. Handed a union, TypeScript matches it against those
 * signatures only up to 25 members — past that every call site fails with an error that names
 * none of this, and four times the answer was to take a page out of this type (`/ablauf`,
 * `/einfuehrung`, `/api-doku`, `/mitteilungen`) so that it could not be in the menu. Narrowing the
 * type here, once, ends that: every member of `StaticRoute` has no parameters, so at runtime
 * `resolve(r)` is the same call whichever member `r` is, and the cast tells TypeScript no lie
 * about what happens. Call sites stay `resolve(asRoute(item.href))`, which is what
 * `svelte/no-navigation-without-resolve` wants to see.
 */
export function asRoute(route: StaticRoute): '/' {
	return route as '/';
}

/**
 * The areas of the application, in the order of the planning process.
 *
 * Areas without an `href` are not built yet. They are listed anyway, damped and without a
 * link — a deliberate decision against two alternatives: a navigation with a single entry does
 * not show the structure of the process, and placeholder pages that only say "coming soon" are
 * click paths into nothing. This way what the tool is heading towards is visible at a glance,
 * without pretending anything is there.
 *
 * **No entry for the start page.** The wordmark in the bar links there, which is where every
 * site puts it and where people look for it — a second way to the same place costs a slot in a
 * row that is already full at 1280px, and makes one of the two look wrong the moment the other
 * is marked active.
 *
 * **The semester comes last**, after the process it frames. It is not a step of the planning:
 * it is where somebody says which semester is being planned and moves the phases along, which
 * is done once and then left alone. Between "Module" and "Bedarf" it interrupted the sequence
 * the row exists to show.
 *
 * When an area comes into being: add the route, add the `href` here — nothing else. An area with
 * `children` has no `href` of its own; `visibleNavItems` gives it the first visible child's.
 */
export type NavItem = {
	emoji: string;
	label: string;
	href?: StaticRoute;
	/** A short explanation, rendered as the title attribute. */
	hint: string;
	/**
	 * Who sees the entry. When the field is absent, everybody does.
	 *
	 * **Cosmetic, not a lock.** The same API is reachable directly with a Personal Access
	 * Token, bypassing this application — so what is hidden here is not protected, merely out
	 * of the way. The lock is in `internal/policy`.
	 *
	 * What it is worth anyway: a lecturer who sees "Statistik" and "Bedarf" in the menu and
	 * gets a refusal on every click learns to ignore refusals.
	 *
	 * On a child these are its own, and they are what decides whether a link to that page is
	 * offered anywhere (`mayOpen` in `guide.ts`). The area's roles only decide whether the area is
	 * in the bar — "Fachgruppen" under "Verwaltung" is readable by everybody, the bar entry is not.
	 */
	roles?: readonly Role[];
	/**
	 * Only for members of the faculty: hidden from an account that is a partner faculty, an
	 * observer or the timetabling office and nothing else. For the pages where somebody states something about themselves —
	 * both read the planning and state nothing, and the backend refuses it (PARTNER_READS_ONLY,
	 * OBSERVER_READS_ONLY).
	 */
	colleaguesOnly?: boolean;
	/**
	 * The pages of an area, shown as tabs above them (`AreaTabs`) and indented in the narrow menu.
	 *
	 * Grouped here and not in the route tree: `/wuensche` and `/konto/kompetenzen` keep their
	 * addresses, so bookmarks, the guide and the help keep working. An area with children is
	 * active on any of them, and its `href` is the first child the reader may see.
	 */
	children?: readonly NavItem[];
	/** Active on exactly this path only — for a child whose sibling lives below it. */
	exact?: boolean;
};

/**
 * What every lecturer does for themselves, in one place. They were spread over the bar (wishes)
 * and the account menu (competences, subject groups), and the account menu is about the account.
 */
const TEACHING: NavItem = {
	// No roles: everybody who teaches registers interest, and LECTURER is the baseline everybody
	// in the planning holds. What is scoped is reading other people's, and that is a rule in the
	// backend rather than a menu entry.
	emoji: '✋',
	label: 'Meine Lehre',
	hint: 'Wünsche, SWS, Zuteilungen, Kompetenzen und Fachgruppen — Deine eigene Lehre',
	colleaguesOnly: true,
	children: [
		{
			emoji: '✋',
			label: 'Wünsche',
			href: '/wuensche',
			hint: 'Interesse an Instanzen bekunden und angeben, wie viele SWS Du halten möchtest',
			colleaguesOnly: true,
			// The overview of the faculty lives below it and is a tab of its own.
			exact: true
		},
		{
			// No roles: everybody who wishes may note down ahead of the release. Own rows only;
			// the leads read theirs under the assignment.
			emoji: '📌',
			label: 'Vormerkungen',
			href: '/wuensche/vormerkungen',
			hint: 'Module für kommende Semester vormerken, bevor der Bedarf feststeht oder wenn sie nicht darin stehen — sie werden zu Wünschen, sobald das Modul im freigegebenen Bedarf steht',
			colleaguesOnly: true
		},
		{
			// No roles: every colleague reads the published figures, and before publication the page
			// says so instead of showing a table of empty cells. colleaguesOnly, because the roster
			// is the faculty's own — the backend gives a partner faculty an empty list.
			emoji: '⚖️',
			label: 'SWS im Kollegium',
			href: '/wuensche/kollegium',
			hint: 'Wer wie viele SWS halten möchte und wer schon wie viel eingeplant ist, sobald das Dekanat es veröffentlicht hat',
			colleaguesOnly: true
		},
		{
			emoji: '📅',
			label: 'Zuteilungen',
			href: '/konto/zuteilungen',
			hint: 'Wo Du tatsächlich eingeplant bist, je Semester, und „Passt so“ zum Prüftermin',
			colleaguesOnly: true
		},
		{
			emoji: '🧠',
			label: 'Kompetenzen',
			href: '/konto/kompetenzen',
			hint: 'Welche Module Du halten kannst, und für welche Du Dich interessierst',
			colleaguesOnly: true
		},
		{
			// Membership is not a permission, so this is the one thing about a subject group that
			// belongs to the person rather than to the administration.
			emoji: '🗂️',
			label: 'Fachgruppen',
			href: '/konto/fachgruppen',
			hint: 'In welchen Fächern Du arbeitest — steht bei Wünschen zuerst und bestimmt, welche Module unter Kompetenzen stehen',
			colleaguesOnly: true
		}
	]
};

/** Who finds the assignment — the area and each of its pages. */
const ASSIGNING: readonly Role[] = ['SUBJECT_GROUP_LEAD', 'PROGRAMME_LEAD', 'DEANS_OFFICE'];

export const NAV_ITEMS: readonly NavItem[] = [
	{ emoji: '📚', label: 'Module', href: '/module', hint: 'Modulkatalog mit Heimatstudiengang' },
	{
		// No roles: the demand is what the wish phase is about, so a lecturer who cannot see
		// which instances exist has nothing to register interest in. The page opens read-only for
		// everybody and offers the planning table to whoever may write it.
		emoji: '🎯',
		label: 'Bedarf',
		href: '/bedarf',
		hint: 'Was wird angeboten? Studiengangsleitungen legen es fest'
	},
	TEACHING,
	{
		// No roles on the area since the read-only overview: everybody reads who holds what once a
		// semester is published. Its first visible tab is where the bar entry leads, so the leads
		// still land on "Besetzen" and everybody else on the overview.
		emoji: '🧩',
		label: 'Zuteilung',
		hint: 'Wer hält was — und Instanzen besetzen',
		children: [
			// Exact: the competence pool lives below it and is a tab of its own.
			{
				emoji: '🧩',
				label: 'Besetzen',
				href: '/zuteilung',
				hint: 'Instanzen besetzen – nach Fachgruppe oder Studiengang',
				roles: ASSIGNING,
				exact: true
			},
			{
				emoji: '🧠',
				label: 'Kompetenzen der Fachgruppe',
				href: '/zuteilung/kompetenzen',
				hint: 'Wer was halten kann, welche Module niemand abdeckt',
				roles: ASSIGNING
			},
			{
				emoji: '🪪',
				label: 'Lehrpersonen',
				href: '/zuteilung/lehrpersonen',
				hint: 'Lehrbeauftragte anlegen, die noch nicht im ZPA stehen',
				roles: ASSIGNING
			},
			{
				emoji: '📌',
				label: 'Vormerkungen',
				href: '/zuteilung/vormerkungen',
				hint: 'Wer sich welche Module für kommende Semester vorgemerkt hat',
				roles: ASSIGNING
			},
			{
				// The timetabling office's page, and the dean's office reads along. Before the overview, so
				// that the timetabling office lands here from the bar.
				emoji: '🗓️',
				label: 'Stundenplanung',
				href: '/zuteilung/stundenplanung',
				hint: 'Alle Veranstaltungen mit ihren Lehrenden zum Übertragen ins ZPA, mit Haken „übernommen“, Anmerkungen und Notizen aus der Zuteilung',
				roles: ['TIMETABLER', 'DEANS_OFFICE']
			},
			{
				emoji: '👀',
				label: 'Übersicht',
				href: '/zuteilung/uebersicht',
				hint: 'Die veröffentlichte Zuteilung, nur zum Lesen'
			}
		]
	},
	{
		// The SWS controlling: what each programme's modules cost against its quota. The programme
		// leads are the ones who plan against it — how many electives a programme can afford is
		// their question — so the area is theirs as much as the dean's office's. Readable through
		// the API by everybody; the roles here only decide who finds it in the bar.
		emoji: '📊',
		label: 'Statistik',
		hint: 'SWS-Controlling je Studiengang und große Fächer je Person',
		// And the partner faculties: the controlling of their programmes is what they follow. And an
		// observer, who follows all of it. The subject group leads for the big courses only.
		roles: ['PROGRAMME_LEAD', 'DEANS_OFFICE', 'SUBJECT_GROUP_LEAD', 'PARTNER_READER', 'OBSERVER'],
		children: [
			{
				// Exact: the big courses live below it and are a tab of their own.
				emoji: '📊',
				label: 'SWS-Controlling',
				href: '/statistik',
				hint: 'Lehre je Studiengang gegen das Kontingent',
				roles: ['PROGRAMME_LEAD', 'DEANS_OFFICE', 'PARTNER_READER', 'OBSERVER'],
				exact: true
			},
			{
				// The faculty council's rule on big courses (FKR 387). The roles are the ones the
				// backend answers every row for; anybody else gets their own row only, through the
				// API as well, so the page is not offered to them.
				emoji: '🏛️',
				label: 'Große Fächer',
				href: '/statistik/grosse-faecher',
				hint: 'Wer mit vielen SWS genug große Pflicht- und Korbfächer hält (FKR 387)',
				roles: ['SUBJECT_GROUP_LEAD', 'PROGRAMME_LEAD', 'DEANS_OFFICE']
			}
		]
	},
	{
		// Running the faculty's side of the installation: not a step of the planning, so it comes
		// last. Its own roles say who finds it in the bar; each tab keeps the roles it had in the
		// account menu, so the dean's office lands on "Semester" and never sees "Zugriffe".
		emoji: '🛠️',
		label: 'Verwaltung',
		hint: 'Semester und Phasen, Personen, Studiengänge, Fachgruppen und Stammdaten',
		// An observer finds the two tabs it reads: the subject groups and the import.
		roles: ['ADMIN', 'DEANS_OFFICE', 'OBSERVER'],
		children: [
			{
				// The dean's office's tool: the planning semester, the phase, the two publications.
				// It was in the bar for everybody, because the phase answers "may I enter my wishes
				// yet" — but the wish page and "Jetzt dran" say that where it is asked, and for a
				// lecturer this page was a list of switches they cannot use. Still readable by
				// everybody at its address; it is only no longer offered.
				emoji: '🗓️',
				label: 'Semester',
				href: '/semester',
				hint: 'Planungssemester, Phasen und Veröffentlichungen',
				roles: ['DEANS_OFFICE']
			},
			{
				emoji: '🛠️',
				label: 'Personen',
				href: '/verwaltung/personen',
				hint: 'Wer Tallox benutzen darf, und mit welchen Rollen',
				roles: ['ADMIN']
			},
			{
				// The dean's office's, like the phases: which programmes the faculty plans is a
				// statement about its process rather than about running the installation.
				emoji: '🎓',
				label: 'Studiengänge',
				href: '/verwaltung/studiengaenge',
				hint: 'Welche Studiengänge die Fakultät plant, und ob Bachelor oder Master',
				roles: ['DEANS_OFFICE']
			},
			{
				// No roles: who leads which group is what the faculty's organisation looks like. A
				// lecturer reaches it from "Meine Lehre → Fachgruppen"; the page renders its forms
				// only for whoever `people` answers for.
				emoji: '🗂️',
				label: 'Fachgruppen',
				href: '/verwaltung/fachgruppen',
				hint: 'Wer arbeitet in welchen Fächern, und wer leitet sie'
			},
			{
				emoji: '📥',
				label: 'ZPA-Import',
				href: '/verwaltung/zpa',
				hint: 'Neue Module aus dem ZPA holen, und sehen, was sich zuletzt geändert hat',
				roles: ['ADMIN', 'DEANS_OFFICE', 'PROGRAMME_LEAD', 'SUBJECT_GROUP_LEAD', 'OBSERVER']
			},
			{
				emoji: '📋',
				label: 'Zugriffe',
				href: '/verwaltung/zugriffe',
				hint: 'Wer hat wann worauf zugegriffen — und wer wurde abgewiesen',
				roles: ['ADMIN']
			},
			{
				// Other systems with a token of their own — the ZPA fetching a semester's plan. Every
				// field behind it is @interactiveOnly, so without this page they would not exist.
				emoji: '🤖',
				label: 'Technische Konten',
				href: '/verwaltung/technische-konten',
				hint: 'Tokens für andere Systeme, etwa das ZPA, die den Export abrufen',
				roles: ['ADMIN']
			},
			{
				emoji: '🔍',
				label: 'Diagnose',
				href: '/verwaltung/diagnose',
				hint: 'Warum sieht jemand etwas nicht? Entscheidungen, keine Inhalte',
				roles: ['ADMIN']
			}
		]
	}
];

function matches(href: StaticRoute, pathname: string, exact: boolean): boolean {
	if (href === '/' || exact) return pathname === href;
	return pathname === href || pathname.startsWith(`${href}/`);
}

/** Exact matches for `/` only: otherwise every entry would be active there. */
export function isActive(item: NavItem, pathname: string): boolean {
	if (item.children) return item.children.some((child) => isActive(child, pathname));
	if (!item.href) return false;
	return matches(item.href, pathname, item.exact ?? false);
}

/**
 * The menu next to the identity: the account and nothing else.
 *
 * It used to carry eleven entries — the account, the help, the API and the faculty's
 * administration. The lecturer's own pages are now "Meine Lehre" in the bar, the process and the
 * API documentation are in the help panel, and the administration is an area of its own.
 */
export const ACCOUNT_ITEMS: readonly NavItem[] = [
	{
		// No roles: everybody has roles, and the answer "which ones do I have" was previously
		// unavailable to anybody who is not an administrator — the role preview in the footer
		// is ADMIN-only, and the menu only ever *implies* the roles by what it shows.
		emoji: '🪪',
		label: 'Meine Rollen',
		href: '/konto/rollen',
		hint: 'Welche Rollen Du hast, und wofür sie gelten'
	},
	{
		emoji: '🔑',
		label: 'Tokens',
		href: '/konto/tokens',
		hint: 'Personal Access Tokens für Auswertungen und zum Planen über die API'
	},
	{
		// No roles: subscribing is refused to an onlooker by the backend, and the page says so.
		emoji: '🔔',
		label: 'Benachrichtigungen',
		href: '/konto/benachrichtigungen',
		hint: 'Mails, wenn etwas offiziell wird — nur was Du selbst abonnierst'
	},
	{
		// No roles either: an onlooker reads the announcements that reach them like everybody
		// else. Who may write which one, the page asks the backend.
		emoji: '📣',
		label: 'Rundmails',
		href: '/mitteilungen',
		hint: 'Rundmails der Leitungen nachlesen — und als Leitung selbst eine schreiben'
	}
];

/**
 * Filters entries down to the ones these roles should see — the children too.
 *
 * Takes the **effective** roles from `session.effectiveRoles`, not the held ones: somebody who
 * has narrowed themselves should see the narrowed role's menu too — otherwise the preview
 * shows something other than what the server judges the request by, and thereby fails to
 * answer the very question it exists for.
 *
 * An area with children links to the first child left, and disappears when none is.
 */
export function visibleNavItems(
	items: readonly NavItem[],
	roles: readonly string[]
): readonly NavItem[] {
	const out: NavItem[] = [];
	const onlooker = isOnlooker(roles);
	for (const item of items) {
		if (item.roles && !hasAnyRole(roles, item.roles)) continue;
		if (item.colleaguesOnly && onlooker) continue;
		if (!item.children) {
			out.push(item);
			continue;
		}
		const children = visibleNavItems(item.children, roles);
		if (children.length === 0) continue;
		out.push({ ...item, href: children[0].href, children });
	}
	return out;
}

/**
 * Every page the navigation leads to, areas resolved into their tabs — each with its own roles.
 * For questions about a page rather than about the bar: may this person be sent there?
 */
export function navigationPages(items: readonly NavItem[]): NavItem[] {
	return items.flatMap((item) => (item.children ? navigationPages(item.children) : [item]));
}

/**
 * The area the reader is in, with the tabs they may see — or null outside every area with tabs.
 * Fewer than two tabs is no tab bar either: a single tab is a heading pretending to be a choice.
 */
export function areaFor(pathname: string, roles: readonly string[]): NavItem | null {
	const area = visibleNavItems(NAV_ITEMS, roles).find(
		(item) => item.children && isActive(item, pathname)
	);
	return area && (area.children?.length ?? 0) >= 2 ? area : null;
}
