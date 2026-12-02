---
name: big-courses-page
description: /statistik/grosse-faecher — die Übersicht „Große Fächer (FKR 387)“ je Studienjahr; Statistik ist seitdem ein Bereich mit Reitern, Fachgruppenleitungen landen direkt dort
metadata:
  type: project
---

Gebaut am 2026-11-23 als Teil 2 eines Fakultätswunschs; das Backend (`bigCourseOverview`, v5.60.0)
kam als Teil 1.

- **Alles rechnet das Backend**: SWS je Semester, Mittel, Soll, Ist, Status, gezählte Fächer mit
  Grund (`BY_HOURS` „mind. 6 SWS“, `BY_COHORT` „ganze Kohorte“), `provisional`. `#lib/bigCourses.ts`
  filtert (Fachgruppe nach Mitgliedschaft, Status), sortiert und benennt nur.
- **Wer was sieht, entscheidet das Backend**: Dekanat, Fachgruppen- und Studiengangsleitungen alle
  Professorinnen und Professoren (bewusst schon während der Planung, auch für Studiengangsleitungen —
  so entschieden), alle anderen und jedes normale Token nur die eigene Zeile. Die Seite sagt das
  in einem Satz, wenn die Rolle keine Leitung ist.
- **Statistik ist seitdem ein Bereich mit Kindern**: „SWS-Controlling“ (`/statistik`, `exact`) und
  „Große Fächer“. Der Bereich trägt zusätzlich `SUBJECT_GROUP_LEAD`; eine reine Fachgruppenleitung
  sieht nur den zweiten Reiter und landet über die Leiste direkt dort. Beobachtung und
  Partnerfakultät bekommen den Reiter nicht (sie hätten höchstens eine leere eigene Zeile).
- Studienjahr in der URL (`?studienjahr=2026`), ohne Angabe 303 auf das Jahr des Planungssemesters,
  Filter bleiben dabei erhalten. Eine Absage (Jahr außerhalb der Reichweite) kostet die Tabelle,
  nicht die Seite.
- Status als Badge mit Wort (nie nur Farbe); „nicht erfüllt“ sortiert zuerst.
- E2E: `tests/big-courses.spec.ts` mit eigenem Datensatz (E2L, Studienjahr 2031, Zwei hält 20 SWS
  eines einzügigen Pflichtfachs im Winter → Mittel 10, Soll 1, erfüllt, vorläufig).

**Nachgeschärft am 2026-11-28 (Issue 68 im Tracker):** Umschalter „Grundlage“ (`?semester=WS|SS`,
leer = ganzes Studienjahr) → `bigCourseOverview(term:)`. Im Einzelsemester eine SWS-Spalte
(„SWS (WiSe)“, sortiert über `averageHours`, das dann die Semester-SWS sind) statt WiSe/SoSe/Mittel.
Ist im ganzen Studienjahr nur eines der Semester geplant (`winterPlanned`/`summerPlanned`),
schlägt `suggestedTerm` das andere vor — als GET-Formular mit den übrigen Filtern, weil ein
`href` mit Query an `svelte/no-navigation-without-resolve` scheitert. Seminare und Nicht-FK07
filtert das Backend; die Seite sagt es nur im Einleitungstext und in `help.ts`.

**Ein Fach über Studiengänge (Issue 69 im Tracker, 2026-12-02):** Seit Backend v5.64.0 ist ein
großes Fach Modul + Semester, über alle Studiengänge der Person. Die Seite fragt
`BigCourse.programmes` statt des abgekündigten `programme` und zeigt die Codes in einer Zeile
(„· WD, WT“, `programmeCodes`); der Schlüssel der Liste ist Semester + Modul. E2E: letzter Fall
in `tests/big-courses.spec.ts` legt E2M dazu (2-SWS-Vorlesung desselben Moduls) und erwartet
eine Zeile „E2L, E2M“.
