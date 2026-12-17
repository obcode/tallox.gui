---
name: timetable-page
description: Seite „Stundenplanung“ unter Zuteilung — für TIMETABLER und Dekanat, gruppiert nach Veranstaltung, Kopierknopf je Feld, Haken „ins ZPA übernommen“ mit „geändert seit Übernahme“, Ausblenden nur im Browser
metadata:
  type: project
---

Gebaut am 2026-11-29 (Schritt 1 des Plans). Route `/zuteilung/stundenplanung`, Reiter unter
„Zuteilung“ vor „Übersicht“, damit die Stundenplanung aus der Leiste direkt dort landet. Bewusst
**kein eigener Bereich in der Leiste** (der Plan sagte `/stundenplanung`): die Leiste ist ab
1280 px schon knapp, und ein Bereich für zwei Rollen ist dort teuer; als Reiter neben „Übersicht“
liegt die Seite bei der Zuteilung, aus der sie liest.

- **Zeilen** aus `courseInstances` + `assignments` (die Stundenplanung liest alle Zuteilungen auch
  unveröffentlicht — Backend-Filter), **Haken und Review-Stand** aus `timetable`. Logik in
  `#lib/timetable.ts`, getestet.
- **Gruppierung** nach Veranstaltung (Wunsch der Stundenplanung: Modulname bzw. Seminarthema, jede
  Plangruppe eigene Zeile, auch über Studiengänge), Studiengang oder Lehrende (eine Zeile unter jeder
  Person, Unbesetztes zuletzt). Adresse `?sortierung=studiengang|lehrende`.
- **Geteilte Vorlesung** erscheint auch beim Schwesterzug („gemeinsam mit IF1A“) — sonst fehlt dort
  die Vorlesung, und genau das braucht der Stundenplan.
- **Haken** ist ein Schalter (`role="switch"`, Name „IF1A ins ZPA übernommen“) mit `use:enhance`;
  zwei Actions `mark`/`clear`, weil das Backend zwei Mutationen hat. Bei „geändert seit Übernahme“
  ist der Schalter aus und schickt `mark` — erneut abhaken bestätigt die Änderung.
- **Ausblenden** einzelner Zeilen in `localStorage` je Semester, plus „Übernommene ausblenden“.
  Nichts davon im Backend.
- **CopyButton** (`#lib/components/CopyButton.svelte`): `navigator.clipboard`, sonst Textarea +
  `execCommand`; ohne sicheren Kontext gibt es `navigator.clipboard` gar nicht.
- `isOnlooker` kennt TIMETABLER: allein gehalten kein „Meine Lehre“.
- Prozessgrafik hat eine Spur „Stundenplanung“, Ablauf-Schritt „Die Planung ins ZPA übertragen“.

E2E: `tests/timetable.spec.ts` mit eigenem Datensatz (`TIMETABLE`, Semester 2034-SS, Studiengang
E2Q) und Persona `timetabler` (Stundenplan Dreizehn).

Schritt 2/3 (2026-11-29): Spalte „Anmerkung“ je Zeile (Text + „erledigt“, eine Anmerkung je
Plangruppe fürs ganze Team, Bearbeiten in einem `<details>` nur mit Rolle TIMETABLER, leer speichern
entfernt), Filter „Nur offene Anmerkungen“ und Zähler. Die Abo-Art `TIMETABLE_CHANGED` („Veranstaltung
geändert seit Übernahme ins ZPA“) bietet `notificationKindsFor` nur Stundenplanung und Dekanat an; die
Stundenplanung allein bekommt nur diese eine Art angeboten. E2E im DevContainer: Playwright erwartet
eine neuere Chromium-Revision als installiert — `PLAYWRIGHT_BROWSERS_PATH` auf ein Verzeichnis mit
Symlinks auf die vorhandene Revision zeigen lassen.

Spalte „Studiengänge“ und Link (2026-12-10, Wunsch der Stundenplanung): je Zeile die Studiengänge aus
`module.offerings`, gefaltet je Studiengang über alle SPO-Fassungen wie das Backend-`dutyStatus`
(`dutyByProgramme` in `#lib/timetable.ts`); der eigene zuerst aus `CourseInstance.dutyStatus`.
Farbe **und** Kürzel P/WP/P/WP mit Legende, Langform als `sr-only` — nie Farbe allein. Eine Stufe
„Wahl“ gibt es im ZPA-Katalog nicht. `Spo` hat kein „aktiv“, deshalb alle Fassungen. Der Name der
Veranstaltung verlinkt auf `/module/[id]`; die Gruppenüberschrift nur, wenn alle Zeilen der Gruppe
dasselbe Modul sind (`TimetableGroup.moduleId`) — gleichnamige eigene und ZPA-Module wären sonst ein
geratener Link. E2E-Seed: zweiter Studiengang E2J mit Wahlpflicht-Angebot. Lokaler E2E-Lauf: Backend
aus einem detached Worktree von `origin/main` bauen und mit `-addr 127.0.0.1:8080` starten.

**Notizen aus der Zuteilung (2026-12-17):** In der Spalte „Anmerkung“ stehen unter der eigenen
Anmerkung die nicht leeren `Assignment.note` der Teile der Zeile („Aus der Zuteilung“, je Teil mit
Label), mit einem Umschalter „erledigt“ (`?/assignmentNote`, `setTimetableAssignmentNoteDone`). Ob
erledigt, sagt `Timetable.assignmentNotes` — das Backend vergleicht einen Digest, eine umgeschriebene
Notiz ist wieder offen. „Nur offene Anmerkungen“ zählt beide Arten (`hasOpenNote`). Eine geteilte
Vorlesung (`borrowedParts`) zeigt ihre Notiz in beiden Zügen. Wunschnotizen nie: Auf der
Zuteilungsseite holt „übernehmen“ (`wishNoteToAdopt`) die Wunschnotiz der Person, die alle Teile des
Zugs hält, ins Notizfeld — fokussiert zuerst, sonst speichert das Focusout des Knopfs den langen Text
und der Re-Render überschreibt das Kürzen.
