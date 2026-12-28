# Memory — tallox.gui (Frontend)

Wissensbasis des Frontends. Übergreifendes und Betriebswissen liegt im privaten `tallox.dev`
(im Container unter `../tallox.dev/.claude/memory/`).

**Dieses Repo ist öffentlich.** Keine Hostnamen, keine Zugangsdaten, keine Namen von
Kolleginnen und Kollegen.

- [Fehlernummern](error-ids.md) — jeder unerwartete Fehler hat eine Nummer: auf der Fehlerseite, im Log mit Stacktrace, als GlitchTip-Tag
- [Veralteter Tab nach Deploy](stale-build.md) — Chunk weg nach Deploy: Version pollen, nächster Klick lädt voll, Fehlerseite lädt einmal neu, nichts an GlitchTip; Query-Strings raus aus den Events
- [Security-Audit 2026-10](security-audit-2026-10.md) — F1–F4/H1–H7 und die Regel „ClientError verlässt backend.ts nie“; nach dem Deploy ein GlitchTip-Event prüfen
- [Identität über AsyncLocalStorage](auth-header-relay.md) — warum der SSR-Hop X-Remote-User selbst mitschicken muss
- [Keine Aggregate über unveröffentlichte Wünsche](no-wish-aggregates.md) — der Leckkanal, den Zeilenfilterung nicht schließt
- [Themewahl im Cookie](theme-cookie.md) — warum nicht localStorage, und warum die Allowlist eine Sicherheitsgrenze ist; seit 2026-12-28 nur noch System, Hell, Dunkel
- [Toolchain-Stolperfallen](toolchain-gotchas.md) — pnpm allowBuilds, vitest.config, resolve() bei Links
- [Die Bedarfsseite](demand-page.md) — zwei Sichten unter einer Adresse, die Formularregel, an der drei Fehler an einem Tag hingen, und die Deckung über Studiengänge
- [Aufteilung übertragen (Modulseite)](module-split-ui.md) — Vorschau gleich nach dem Speichern, Übertragen als zweiter Submit; E2E-IDs und Kürzel vor dem Anlegen greppen
- [Nichts geht beim Seitenwechsel verloren](leave-guard.md) — Register + `autosave`/`askBeforeLeave`/`trackSaves` statt `use:enhance`, Guard im Layout, wann der Dialog nicht speichern darf
- [Speichern beim Umschalten](save-on-toggle.md) — der Zulassungsbildschirm: Schalter als Formulare, Filtern im Browser, und die Falle mit `replaceState`
- [Vormerkungen](advance-wishes-ui.md) — eigener Reiter, Lesesicht für Leitungen unter Zuteilung, „nicht angeboten“ auf der Startseite, zwei Fallen
- [Die Wunschseite](wish-page.md) — was nie dort stehen darf, und drei Fehler, die erst E2E zeigte
- [Thema je Zug](seminar-topics.md) — Seminare als eigene Zeilen in Wunschtabelle und Übersicht, `moduleRowKey`, bis 26 Züge
- [Planungsmarken in der GUI](planning-marks-ui.md) — wo Fertigmeldung und Wunschphase geschaltet werden, und die Action-URL-Falle
- [Die Zuteilungsseite](assignment-page.md) — warum sie nach Fachgruppe filtert, wie die Kandidatenliste entsteht, Abschluss-Filter und Gruppierung nach Studiengang, und zwei Fallen
- [Die Fachgruppen-Seiten](subject-group-pages.md) — Mitgliedschaft ist keine Berechtigung, die Leitung sortiert Module selbst ein und gibt sie frei, der Katalogfilter bietet alle Gruppen, und zwei Befunde aus dem ersten E2E-Lauf
- [Die Kompetenz-Seiten](competence-pages.md) — eigene Angaben, der Pool der Fachgruppenleitung, und der Pool in der Kandidatenliste
- [SWS-Controlling-Seite](sws-controlling-page.md) — `/statistik` (Menü „Statistik“ für Studiengangsleitung und Dekanat, früher `/bedarf/sws`), Vorjahr als eigene Anfrage, Kontingent/Saldo und Fremdmodule, Pflege unter /verwaltung/studiengaenge, eigener E2E-Datensatz
- [Ablauf, „Jetzt dran“ und Hilfe-Leiste](start-page-guide.md) — der Ablauf als Daten in `$lib/guide.ts` unter `/ablauf`, Startseite und Hilfe zeigen nur, was jetzt dran ist; verlinkt nur, was das Menü zeigt; Einführung für Dozierende unter `/einfuehrung` (`$lib/intro.ts`)
- [daisyUI-Kontrast-Overrides](daisyui-contrast-overrides.md) — der markierte Zustand muss ausgespart bleiben, und wo axe blind ist
- [Bestätigung der Zuteilung](assignment-confirmation-ui.md) — „Passt so“, Hinweis bis zum Prüftermin, Badges neben den Namen, nie gezählt
- [Semester-Export](semester-export.md) — Excel aus einer GraphQL-Operation in der GUI, keine Wünsche, Hinweissatz für alle
- [Seitenkopf mit eingeklappter Erklärung](page-intro.md) — `PageIntro`, was nie eingeklappt wird, Breitenfalle der Zuteilungstabelle, Impeccable nur von Hand
- [Auswahlfelder der Zuteilung](assignment-pickers.md) — warum keine Reiter, `aria-label` am Select, Tests erst nach der Hydration
- [Navigation: Bereiche mit Reitern](navigation-areas.md) — „Meine Lehre“, Verwaltung als Bereich, persönliches Menü nur Konto; URLs bleiben

<!-- Weitere Notizen entstehen mit dem Code. Eine Datei = ein Sachverhalt, Frontmatter mit
     name/description/metadata.type, Querverweise als [[slug]]. -->

- [Partnerfakultät in der GUI](partner-faculty-ui.md) — „Meine Lehre“ und die Schritte für alle sind für Partner allein ausgeblendet, Statistik eingeblendet, eigener Studiengangs-Picker
- [Sortieren per Spaltenkopf](sortable-tables.md) — Dreierzyklus, kein URL-Zustand, eingefrorene Reihenfolge beim Bearbeiten, Zug-Spalten nur nach eigener Priorität
- [Wunsch-SWS in der GUI](desired-hours-ui.md) — von/bis, „SWS im Kollegium“, Einfrieren/Veröffentlichen; selbstspeichernde Felder halten eigenen Text, weil das Neuladen sonst überschreibt
- [Laufenden ZPA-Abgleich verfolgen](zpa-run-polling.md) — depends/invalidate je Sekunde, Körnung Endpunkt (gemessen), aria-live nur auf dem Satz, E2E per runSql; danach die Projektion abwarten, ZPA-Absagen nach Code
- [Tabellen werden Karten](responsive-tables.md) — `table-stack` + `use:stackedTable` statt `overflow-x-auto`, Reiter brechen um, und der Test, der versteckte Spalten auf jeder Seite findet
- [Grafische Übersichten](visual-overview.md) — Phasen-Leiste, Kontingent- und SWS-Balken, Besetzungsstand, geschlossene Wunschrunden in einem Satz
- [Planungs-Token in der Token-Seite](planning-token-ui.md) — Häkchen statt Scope, Hinweis und Badge, und warum `value={…}` neben einem reaktiven Geschwister das Feld leert
- [Lehrpersonen von Hand](local-teachers-ui.md) — Reiter unter Zuteilung, Korrigieren/Stilllegen, `/ablauf` aus StaticRoute
- [Zum Home-Bildschirm (zurückgestellt)](home-screen-install.md) — am 2026-11-10 gebaut und zurückgestellt; Wiederaufnahme per Revert des Reverts von `d49b299`
- [Mail-Seiten](notification-ui.md) — „Benachrichtigungen“ + „Rundmails“ im Namensmenü; die 25er-Grenze von `resolve()` per `asRoute()` behoben; 🔔 auf der Modulseite
- [Eigene Lehrveranstaltungen bearbeiten](local-module-edit.md) — Umbenennen/Stilllegen auf der Modulseite, frisch lesen vor dem Schreiben, wer darf
- [Große Fächer (FKR 387)](big-courses-page.md) — `/statistik/grosse-faecher`, Statistik als Bereich mit Reitern, alles rechnet das Backend, Leitungen sehen alle schon während der Planung
- [Stundenplanung](timetable-page.md) — Reiter unter Zuteilung für TIMETABLER/Dekanat, gruppiert nach Veranstaltung, 📋 je Feld, Haken „ins ZPA übernommen“, Ausblenden im Browser; Zuteilungsnotizen abhaken, „übernehmen“ der Wunschnotiz auf der Zuteilungsseite
