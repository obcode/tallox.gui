---
name: assignment-page
description: Die Zuteilungsseite — warum sie nach Fachgruppe filtert, wie die Kandidatenliste entsteht, Abschluss-Filter und Gruppierung nach Studiengang, und zwei Fallen
metadata:
  type: project
---

Gebaut am 2026-08-27, `src/routes/zuteilung/`. Die dritte Prozessseite: wer hält welchen Teil.

## Die Kohorte führt, die Teile stehen darunter

Der Unterschied zur Wunschseite folgt aus dem Datenmodell: **gewünscht wird die Instanz, zugeteilt
der Teil** (siehe `go/assignments`). Die Seite hat daraus zuerst _drei Auswahlfelder je Kohorte_
gemacht — und damit den Regelfall zur Fleißarbeit und die Ausnahme zum billigen Fall. Korrigiert am
2026-08-28: **eine Kohorte hält im Regelfall eine Person**, Vorlesung und Praktika zusammen;
getrennt wird, wo es abgesprochen ist.

## Eine Tabelle, Modul einmal

Die ganze Fachgruppe steht in **einer** Tabelle: `Modul · Zug · SWS · Wer · Notiz · Teile`, eine
Zeile je Kohorte. Das Modul steht **einmal** am Kopf seiner Kohorten, die Zeilen darunter tragen nur
noch den Zug — „Softwareentwicklung II" dreimal untereinander sind drei Gelegenheiten, ein Modul für
drei zu halten, und das Auge muss die Strings vergleichen, um das auszuschließen. `moduleBlocks`
gruppiert und sortiert dafür (Modul nach Name, Kohorten nach Label).

Die **Teile sind ebenfalls Zeilen**, eingerückt in der Modulspalte, und normalerweise ausgeblendet.
Der Schalter dafür sitzt in der Spalte „Teile" (`☐ 3 Teile`, die Aufzählung im `title`) und ist eine
**Checkbox**, kein `<details>`: `<details>` kann keine Tabellenzeilen enthalten. Sichtbar werden sie
über `tbody:has(.split-toggle:checked)` — deshalb **ein `<tbody>` je Kohorte**, sonst griffe der
Schalter auf fremde Teile durch. Das ist auch der Grund für die Checkbox statt eines Buttons: so
faltet es **ohne JavaScript**, wie der Rest des Bildschirms.

Nummeriert wird nur, wo die Zahl etwas unterscheidet: ein einzelnes „Praktikum 1" wirft die Frage
auf, welches andere es gibt.

Eine Ablehnung gehört zu einem Teil und der kann zugeklappt sein — dann steht sie in der
Kohortenzeile, sonst stünde sie nirgends.

### Wie die beiden Regler geordnet werden

Beide werden **immer** abgeschickt — ein zugeklapptes `<details>` trägt seine Felder weiterhin im
Formular. Es gibt also kein verstecktes Feld, das sagt, welchen jemand benutzt hat. Stattdessen:

> Der Kohorten-Regler wirkt nur, wenn er etwas anderes sagt, als die Teile gemeinsam schon halten.

Wer in der aufgeklappten Tabelle arbeitet, lässt ihn genau auf diesem gemeinsamen Wert stehen — er
schweigt, die Teile entscheiden. Wer oben einen Namen wählt, ändert ihn — er gewinnt. Die Notiz
wird getrennt geordnet, weil Leeren eine Änderung ist und `''` ihr Wert; angeboten wird sie nur, wo
die Teile dieselbe Notiz tragen. Das Ganze steckt in `mergeCombined` und **funktioniert ohne
JavaScript**, weil der Server dieselbe Differenz aus denselben Feldern bildet.

`MIXED_CHOICE` (`'*'`) ist der Sentinel „lass jeden Teil bei dem, der ihn hat" — nötig, weil `''`
schon „niemand" heißt. Das `<details>` klappt von selbst auf, wo die Teile verschieden besetzt sind
oder wo eine Zeile abgelehnt wurde; danach gilt, was jemand selbst auf- oder zugeklappt hat, sonst
faltete es sich beim nächsten Speichern unter ihm zusammen.

**Eine Kandidatenliste je Kohorte, nicht je Zeile.** Sonst ließe sich eine Wahl von oben nicht auf
alle Teile schreiben: eine Option, die es in der Zeile nicht gibt, kann dort nicht gesetzt werden.

**E2E, das einen einzelnen Teil anspricht, muss vorher aufklappen** (`openParts`) — Playwright
handelt nur auf Sichtbarem.

## Warum die Seite nach Fachgruppe filtert

Ein Semester der Fakultät sind einige hundert Instanz-Teile, und wer hier lehrt, sind 257 Personen.
Das Produkt aus beidem ist kein Bildschirm — ein `<select>` je Teil mit allen Lehrenden wären
sechsstellig viele `<option>`-Elemente.

Die Fachgruppe ist der natürliche Schnitt, weil sie **auch die Einheit der Zuständigkeit** ist. Die
Studiengangsleitung, die quer über Fachgruppen besetzt, nimmt sie nacheinander.

Ohne gewählte Fachgruppe steht dort ein Satz, der das sagt — nicht eine leere Tabelle.

## Die Kandidatenliste ist der eigentliche Nutzen

Je Teil, in dieser Reihenfolge:

1. **Wer sich für diese Kohorte eingetragen hat**, mit Priorität und Notiz im Label
   („Prof. X (unbedingt · nur die Vorlesung)"). Deshalb existiert die Seite in dieser Form: die
   Zuteilung wird **aus** den Wünschen gemacht, also gehören sie dorthin, wo entschieden wird —
   nicht auf eine zweite Seite zum Vergleichen.
2. Die Mitglieder der Fachgruppe.
3. Wen die Suche gefunden hat. Ein Suchfeld oben lädt die Seite mit `?q=` neu und ergänzt die
   Treffer in **jeder** Auswahl. Serverseitig, ohne JavaScript, ohne zweiten Endpunkt.
4. Wer den Teil gerade hält, falls ihn nichts davon schon nennt.

Die Liste ist **keine Berechtigung**: wer fehlt, darf trotzdem — die Seite hat nur nicht daran
gedacht, und dafür ist die Suche da.

### Alle Lehrenden, gegliedert (seit 2026-10-23)

Aus Collab: „ich habe nur Personen zur Auswahl, die einen Wunsch eingetragen haben“. Die Liste oben
war vollständig gedacht, aber ohne gepflegte Fachgruppen-Mitglieder und ohne Kompetenz-Pool blieben
nur die Wünsche, und die Suche fiel niemandem auf. Seitdem:

- **`<optgroup>` je Grund** (`candidateSections`, `Candidate.kind`): „Gewünscht“, „Kompetenz“,
  „Fachgruppe“, „Weitere Lehrende“ (Suche, aktuelle Inhaber, alle übrigen). Das ist die
  Hervorhebung; `selectOption({ index })` zählt Optionen, nicht Gruppen, also bleiben die Indizes.
- **Alle Lehrenden** (`everyone: teachers`, ohne `search`, für jedes Konto lesbar, kein
  Backend-Umbau) kommen **erst beim Zugreifen** hinzu: `onfocus`/`onpointerdown` am Select →
  `widen(zug)` mit `flushSync` in eine `SvelteSet`, damit die native Liste schon mit den Namen
  aufgeht. Je **Zug**, weil `harmonise` die Zug-Wahl auf die Teile kopiert. Grund ist die
  Seitengröße aus dem Abschnitt unten. Ohne JavaScript bleibt die Suche der Weg.
- **Dubletten über die Mailadresse**: Wunsch und Mitglied sind `Person`, die volle Liste
  `Teacher`. Ohne Mail-Abgleich stünde dieselbe Kollegin unter „Gewünscht“ und unter „Weitere“.
- E2E: `anybody who teaches here can be chosen, …` mit `TEACHERS.spare`; der Test setzt am Ende
  zurück und steht deshalb im ersten `describe` — die Tests in „a cohort held by one person“ bauen
  aufeinander auf, ein `reset()` dazwischen bricht den nächsten.

**Ein Treffer der Suche wird als `teacherId` geschickt, nicht als Konto.** Das Backend
kanonisiert selbst (wer ein Konto hat, wird als Konto gespeichert), also muss die Seite nicht
wissen, wer eins hat — und kann sich nicht darin irren.

## `replacing` kommt geschenkt

Die Seite bildet die Differenz serverseitig gegen den **gespeicherten** Stand (zweite Query beim
Speichern, wie `MyWishesForSaving`). Damit liegt die id der ersetzten Zuteilung ohnehin vor, und
der Compare-and-Set des Backends kostet nichts extra: wer mit veraltetem Stand schreibt, bekommt
`ASSIGNMENT_MOVED_ON` statt still eine fremde Entscheidung zu überschreiben.

Dass zwei Rollen dieselbe Zeile schreiben dürfen, macht das zu einem realen Fall und nicht zu
einer Formalie.

## Keine Aggregate, hier doppelt

[[no-wish-aggregates]] gilt wörtlich weiter — und dies ist **die** Tabelle, in die jemand als
Nächstes „2 von 3 besetzt" schreiben möchte. Kein Fortschrittsbalken, keine Färbung, keine
Sortierung nach Besetzungsgrad. Vor der Veröffentlichung ist das die vertrauliche Tatsache ohne
die Namen.

Die einzige Zahl auf der Seite ist „N Änderungen gespeichert" — sie handelt von den eigenen Klicks
und von nichts sonst. `savedHint` hat einen Test, der behauptet, dass sie keine der verbotenen
Formulierungen enthält.

Der E2E-Test prüft für die unbeteiligte Kollegin nicht nur, dass der Name fehlt, sondern auch, dass
keine Zahl über die Besetzung dasteht.

## Zwei Fallen, die Zeit gekostet haben

**`action="?/save"` ersetzt den Query-String.** Das Semester stand in der Adresse, die Action las
`url.searchParams` — und bekam nichts. Die Seite sah richtig aus, speicherte aber nichts und sagte
„Kein Semester gewählt". Jetzt reist das Semester als verstecktes Feld im Formular, so wie es die
Wunschseite immer schon tat.

**Eine Fixture, die jemandem eine Zeile gibt, verändert jede Seite, die dessen Zeilen listet.** Der
Wunsch im Zuteilungs-Fixture gehörte zuerst `eins` — und „Meine Eintragungen" auf der Wunschseite
spannt über **alle** Semester, also erschien dort ein Zusammenfassungsblock mehr und verschob die
Tabelle, die `wishes.spec.ts` über ihre Position findet. Jetzt gehört er `fuenf`, die in keinem
Wunschtest vorkommt. Das ist die Regel aus [[wish-page]] („eine Fixture, die eine Berechtigung
vergibt, braucht ein eigenes Subjekt") — sie gilt für Datenzeilen genauso.

## Block und Englisch je Zug (seit 2026-10-16)

In der Zugzeile, unter der Notiz: ein Select „semesterbegleitend / Block“ und ein Kästchen
„Englisch“, gespeichert mit der Tabelle (`?/save`), ohne JavaScript bedienbar. Felder
`fmt:<id>`/`en:<id>` plus die gezeichneten Ausgangswerte `fmt0:<id>`/`en0:<id>`: ein
nicht angehaktes Kästchen schickt nichts, und `formatChanges` in `$lib/demand` schreibt nur
Züge, deren Felder abweichen — sonst überschriebe jedes Autosave der ganzen Tabelle die
neuere Wahl eines Kollegen. „(Standard)“ heißt: die Sprache folgt dem Modulkatalog (ZPA
`std_lang`, sonst Deutsch); bewusst nicht „laut ZPA“, weil lokale Module keine ZPA-Angabe
haben. Ablehnungen hängen unter dem Schlüssel `format:<instance id>` an der Zugzeile.
Dieselben Felder in der Planungstabelle von `/bedarf` (Action `?/plan`, vor dem Plan),
Badges in der Übersicht, auf `/wuensche` und zwei Spalten im Export. Backend:
`instance-format` in `go/`.

Falle beim Einbau: das EN-Kästchen machte `row.getByRole('checkbox')` in `demand.spec.ts`
mehrdeutig, und sein `aria-label` mit Modulnamen floss in den Zellnamen ein — Locators
seitdem `input[name="offer"]` bzw. `exact: true`.

**CiE und Sprachregel (2026-10-28/29, Issue #41).** Neben „Englisch“ ein Kästchen „CiE“
(`cie:<id>`/`cie0:<id>`, `cieChanges`), Filter `?cie=1`. Seit dem zweiten Schritt sind beide
Kästchen gesperrt, wo `module.englishPossible` false ist und sie nicht schon angehakt sind
(`englishClosed` in `$lib/demand`, Titel `ENGLISH_NOT_OFFERED`); das Backend lehnt dasselbe mit
`ENGLISH_NOT_OFFERED` ab (auf der Allowlist in `graphqlError.ts`). CiE setzen auch die zugeteilten
Lehrenden, unter „Meine Zuteilungen“ (Action `?/cie`, autosave, ein Kästchen je Zug über
`cieRows`). Am Wunsch „als CiE anbieten“ in `WishCell`; die Leitung liest es als „(als CiE)“ in
`wisherLabel`. Falle: Zuteilungen und Wünsche lieferten ihren Zug bis 2026-10-29 nur mit Modul-ID
und -Name, `cie`/`delivery`/`englishPossible` waren dort immer Standardwerte — im Backend behoben,
E2E prüft es über „Meine Zuteilungen“.

**CiE heißt Englisch (2026-12-15, Issue #78).** Ein Course in English läuft auf Englisch; das
Backend setzt beim Listen die Sprache mit und lehnt Deutsch auf einem CiE-Zug mit
`CIE_NEEDS_ENGLISH` ab (Allowlist). In der GUI eine gemeinsame Komponente
`CohortLanguage.svelte` für Zuteilung und Bedarf: Label „Course in English (CiE)“, CiE ankreuzen
hakt „Englisch“ sofort an und sperrt es (Hinweis darunter, Titel `ENGLISH_HELD_BY_CIE`), Satz
`CIE_HINT` einmal über der Tabelle. Drei Fallen:

- Ein gesperrtes Kästchen schickt nichts — deshalb `formatChanges` liest `cie:<id>` als Englisch,
  und solange CiE gehalten ist, steht ein verstecktes `en:<id>=true` daneben (ohne JS würde
  CiE abnehmen sonst Deutsch speichern).
- Reihenfolge der Schreibwege: `cieChangesAroundFormat` — CiE abnehmen vor dem Format, CiE setzen
  danach, sonst trifft Deutsch einen noch gelisteten Zug.
- Svelte fasst die Attribute einer Komponente in einem Effekt zusammen: ein Kästchen mit
  `checked={cie}` sprang nach dem Klick zurück, sobald sich irgendetwas anderes änderte. Es liest
  deshalb den beschreibbaren `$derived` `cieTicked`.
  „Meine Lehre → Zuteilungen“: Spaltenkopf ausgeschrieben, Satz `CIE_OFFER_HINT` (ankreuzen ist
  freiwillig).

## Aufteilen und andere Fakultät (seit 2026-10-17)

Für die Ausnahme „4 + 4 SWS, je zur Hälfte bei einer anderen Fakultät“ (Collab-Anforderung).
Backend: `divided-parts` in `go/`. Bedient wird das über ein **Zahnrad je Zugzeile** in der Spalte
„Teile“, mit einem Popover und darin einem Abschnitt je Teil:

- abtrennen (SWS, vorbelegt mit der Hälfte),
- „an andere Fakultät“ (Freitext, gesperrt bei besetztem Teil),
- „Wieder selbst halten“,
- „wieder zusammenführen“.

Das Zahnrad sitzt **am Zug und nicht an der Teilzeile**, weil ein Zug mit nur einem Teil gar keine
Teilzeilen hat und sonst nichts aufzuteilen wäre.

Die Knöpfe gehören zum Tabellenformular und schicken mit `formaction` an `?/divide`, `?/rejoin`
und `?/taughtBy`. Ihre Felder heißen nach dem Teil (`divide:<id>`, `taughtBy:<id>`). Die
ganze Ansicht steht in der `formaction` (`actionUrl`, gespeist aus `filterFields`), weil die Seite
ohne JavaScript sonst ohne sie zurückkommt. Änderungen im Popover lösen **kein** Autosave aus
(`inRowMenu`). Nach einer Menü-Aktion schließt `closeRowMenus` den Popover.

Was ein fremder Teil (`taughtBy`) auf der Seite bewirkt:

- In der Teilzeile steht „hält FK 04“ statt einer Auswahl.
- Die Zug-Auswahl, `parts:<id>` und die gemeinsame Notiz beziehen sich nur auf `ownRows`.
- Ein Zug ohne eigene Teile zeigt nur das Badge.
- Geteilte oder fremde Züge sind vorab aufgeklappt (`isArranged`).

Stücke heißen „Vorlesung – Anteil“ (mit Nummer, wenn es mehrere gibt). Sie werden nicht als
weitere Vorlesung durchnummeriert, auch nicht im Export. `groupsOf` zählt Stücke nicht mit, wie
das Backend.

Wunschseite: Ein Zug, der vollständig fremd ist, fällt weg, außer man hat dort einen Eintrag.
Teilweise fremde Züge zeigen das Badge „teils FK 04“. Statistik: Badge „+ X SWS andere
Fakultät“. Im Export steht die Fakultät unter „Besetzt durch“, und die SWS-Blattspalte kommt
**ans Ende**.

E2E: `tests/divided-parts.spec.ts` mit einem eigenen Fixture `DIVIDED`. **Falle:** Das Modul
hieß zuerst „E2E Fremdmodul“, und das war schon ein Name im Katalog-Fixture.
`demand.spec.ts` sucht danach per `hasText` und brach deshalb. Fixture-Namen müssen eindeutig
sein, nicht nur die IDs.

## Wo es liegt

| Was                | Wo                                                                   |
| ------------------ | -------------------------------------------------------------------- |
| Seite              | `src/routes/zuteilung/+page.server.ts`, `+page.svelte`               |
| Logik (vitest-bar) | `src/lib/assignment.ts`, `assignment.test.ts`                        |
| E2E                | `tests/assignment.spec.ts`, Fixture `ASSIGNMENTS` in `tests/seed.ts` |
| Fehlercodes        | Allowlist in `src/lib/server/graphqlError.ts`                        |
| Menüeintrag        | `src/lib/navigation.ts`                                              |

Namen stehen hier in einer Schreibweise, ohne Titel — die Seite zeigt beide Arten von Zugeteilten
untereinander und war deshalb die Stelle, an der das aufgefallen ist. Siehe `name-register` im
geteilten Memory.

## Abschluss und Gruppierung nach Studiengang (seit 2026-10-22)

Aus Collab: Unter der Fachgruppe WI stehen Bachelor- und Mastermodule gemischt, besetzt werden sie
aber getrennt. Der Abschluss ist seitdem ein Feld am Studiengang. Das Dekanat pflegt es unter
Verwaltung → Studiengänge, Hintergrund in `programme-degree` (`go/`).

- **`?abschluss=bachelor|master`** filtert **im Browser** (`instancesOfDegree`), wie der
  Fachgruppen-Filter. Gründe:
  - Die Seite braucht den ungefilterten Reiter ohnehin, um zu sagen, was fehlt.
  - Die Abfrage bleibt dieselbe.
  - Das Backend kann es trotzdem: `courseInstances(degree:)` gibt es für Skripte.
- **Studiengänge ohne eingetragenen Abschluss** fallen aus beiden Filtern heraus. Die Seite
  **nennt sie** über der Tabelle (`programmesWithoutDegree`) und sagt, wer den Abschluss pflegt.
  Eine Option „ohne Angabe“ gibt es bewusst nicht: sie machte aus einer vorübergehenden
  Datenlücke ein dauerhaftes Bedienelement.
- **`?nach=studiengang`** ist **opt-in** (`programmeSections`). Standard bleiben die
  Modulblöcke, weil z. B. Mathe ein Modul über mehrere Studiengänge in einem Block besetzt. Mit
  Gruppierung steht ein Modul mehrerer Studiengänge in jedem Abschnitt, jeweils mit dessen
  Zügen. PBLVs bleiben je Abschnitt am Ende.
  - Das Themenfeld hängt an `cohortsOfModule` über den ganzen Reiter, nicht an
    `block.cohorts`: sonst verschwände es, sobald die Gruppierung die Züge eines Moduls auf
    Abschnitte verteilt.
- **`filterFields` und `carriedOver`** wie auf `/bedarf`, siehe [[demand-page]]. Vorher trug jedes
  GET-Formular seine Begleitfelder von Hand, und die Fachgruppen-Reiter hätten den Abschluss
  verloren.
- **`actionUrl(name)`** gilt für `?/save`, `?/window` und die Zahnrad-Aktionen. Damit ist auch
  die Falle oben („`?/save` ersetzt den Query-String“) für alle Parameter erledigt; das Semester
  reist trotzdem weiter im Rumpf, weil die Action es von dort liest.

E2E: `tests/degree.spec.ts` mit eigener Fixture `DEGREES` (E2B/E2M/E2O, Fachgruppe `E2EDFG`).
Nicht an die Zuteilungs-Fixture gehängt: deren Locators suchen das Modul über seinen Namen, und
ein zweiter Zug hätte jeden davon mehrdeutig gemacht. Vorsicht bei `getByRole('combobox', {
name: 'Abschluss' })`: ohne `exact` trifft das auch „…E2E Abschlussmodul…“.

Siehe auch [[wish-page]], [[demand-page]], [[no-wish-aggregates]].

## Lehrbeauftragte: „LB“ und „nur Lehrbeauftragte“ (seit 2026-11-05, Issue 38)

`Assignee` trägt kein Lehrauftrags-Flag. Die Seite liest `isLecturerOnContract` aus den
`teachers`-Listen (`everyone`, `found`) und erkennt Lehrbeauftragte über Teacher-ID oder Adresse
(`contractLecturersFrom`/`isContractLecturer` in `$lib/assignment`) — derselbe Mail-Abgleich, der
Dubletten verhindert. `candidatesFor` setzt „LB“ vor den Hinweis, also auch an die gewählte Option.
Der Filter `?lb=1` (`cohortsWithContractLecturers`) schneidet nur die Zeilen zu, die das Backend
dieser Person ohnehin zeigt, und zählt nichts. Die Zahl „davon … Lehrbeauftragte“ in der Statistik
kommt fertig vom Backend (`contractLecturerHours`, `null` = nicht Deine Zahl) und wird in der
Gesamtzeile nur summiert, wenn keine Zeile `null` ist.

## Ganzer Studiengang (seit 2026-11-18, Issue 60)

`?studiengang=<code>` statt `?fachgruppe=`: alle Züge eines Studiengangs über alle Fachgruppen,
auch die ohne Fachgruppe. Angeboten (`programmeViewChoices`) nach den **effektiven** Rollen:
Dekanat alle Studiengänge (`programmes`), Studiengangsleitung `me.programmes`. Ein fremder Code
zeigt „Studiengang nicht verfügbar“, keine Zeilen. Gleiche Begründung wie `mayShowGaps`: nur wo
jede Zuteilung und jeder Wunsch des Studiengangs ohnehin ankommt (`CoversProgramme` im Backend),
deshalb auch „Noch ohne Interesse“ und „Zu klären“ dort. Kein Backend-Umbau; der
Kompetenz-Pool kommt als `programmeCompetences: competences` ohne Argument. Sektionen wie mit
„Gruppiert nach: Studiengang“, also auch „nach Korb“; „Gruppiert nach“ ist dort ausgeblendet.

**Nebenbefund behoben:** Der „Stand der Besetzung“ zählte im Reiter einer fremden Fachgruppe
auch Züge, deren Zuteilungen das Backend einer Studiengangsleitung vorenthält — sie sahen
unbesetzt aus. Jetzt zählt `countableGroups`/`reachesAssignmentsOf` nur Züge, deren Besetzung
ankommt (veröffentlicht, Dekanat, Leitung der Fachgruppe oder des Studiengangs), und ein Satz
sagt, wenn nur ein Teil gezählt ist. E2E: `tests/programme-view.spec.ts`, Fixture
`PROGRAMME_VIEW` (E2P, zwei Fachgruppen E2EPV1/2, ein Fremdzug E2B).
