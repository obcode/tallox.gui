---
name: assignment-pickers
description: Warum Semester und Fachgruppe auf der Zuteilung Auswahlfelder sind und keine Reiter, und was Tests daran beachten müssen
metadata:
  type: project
---

Auf `/zuteilung` stehen Semester, Fachgruppe und „oder ganzer Studiengang“ seit Ende Dezember 2026
in einer Zeile aus Auswahlfeldern. Vorher waren Semester und Fachgruppe Reiter, die auf zwei bzw.
drei Zeilen umbrachen und die Tabelle nach unten schoben.

**Why:** Es gibt mehr Fachgruppen und Semester, als in eine Zeile passen.

**How to apply:**

- Je Auswahlfeld eine eigene GET-Form, der Rest reist über `carriedOver` mit. Fachgruppe und
  Studiengang in derselben Adresse widersprächen sich.
- Ein `<select>` in einem `<label>` braucht zusätzlich `aria-label`, sonst zählen die Optionstexte
  zum Namen.
- Tests wählen erst nach `gotoInteractive`: vor der Hydration hört niemand auf `change`. Derselbe
  Wettlauf macht auch die Personenauswahl (`focus()` füllt die Liste) gelegentlich wacklig.
- In den Kästen „Zu klären“ und „Noch ganz offen“ ist nur die Erklärung eingeklappt; wer die
  Eintragungen sieht, bleibt immer stehen. Siehe [[page-intro]].
