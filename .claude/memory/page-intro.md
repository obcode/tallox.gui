---
name: page-intro
description: Warum Planungsseiten ihre Erklärungen einklappen, was nie eingeklappt wird, und die Breitenfalle der Zuteilungstabelle
metadata:
  type: project
---

Seit 2026-12-28 beginnen Bedarf, Wünsche, Zuteilung und SWS-Controlling mit `PageIntro`: ein, zwei
Sätze sichtbar, der Rest unter „So funktioniert diese Seite“. Entschieden anhand von
Vorher/Nachher-Bildern.

**Why:** Auf der Zuteilung begann die Tabelle erst bei rund 1470 px. Die Erklärung braucht man
einmal, die Tabelle jedes Mal.

**How to apply:** Was jemand bereuen könnte, nicht gelesen zu haben, bleibt im `lead`, allen voran
wer einen Wunsch sieht. Ein Link im eingeklappten Teil ist für Tests erst nach dem Aufklappen da.

**Breitenfalle:** Mindestbreiten an der Zuteilungstabelle nur mit `xl:`. Ohne das passt sie nicht
mehr und klappt über [[responsive-tables]] in Karten um, erst bei 1024 px, dann auf dem Desktop.

Impeccable selbst ist bewusst weder installiert noch in der CI: Es richtet Hooks ein und lädt ein
Binary nach. Der Detektor läuft bei Bedarf von Hand.
