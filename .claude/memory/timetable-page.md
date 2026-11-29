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

Offen (Schritt 2/3): Anmerkungen/Todos je Zeile, Mail bei Änderung.
