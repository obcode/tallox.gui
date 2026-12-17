---
name: demand-page
description: Wie /bedarf gebaut ist — zwei Sichten unter einer Adresse, und die Regel, an der drei Fehler an einem Tag hingen
metadata:
  type: project
---

Stand 2026-08-24. `/bedarf` ist die größte Seite der Anwendung und die einzige mit zwei
Sichten unter einer Adresse.

## Zwei Sichten, ein Pfad

- **Lesesicht** (Standard, für alle): eine Zeile je **Modul** mit den Zügen darin, nur was
  angemeldet ist. Ohne Studiengang heißt das „alle", nach Studiengang gruppiert.
- **Planungstabelle** (`?bearbeiten=1`): eine Zeile je **Katalogmodul** mit Häkchen, Zügen,
  Gruppen — die Arbeitsliste.

Die Kornung ist in beiden dieselbe: ein Modul, das in zwei Zügen läuft, ist **ein** Fach, das
zweimal angeboten wird. Die Lesesicht listete es anfangs zweimal (eine Zeile je Instanz), und
damit beschrieben zwei Bildschirme denselben Bedarf verschieden.

`editing = ?bearbeiten=1 ∧ mayPlan ∧ Studiengang gewählt`. Wer das Recht nicht hat und den
Parameter tippt, bekommt die Lesesicht — nicht eine Planungstabelle mit neun abgeschalteten
Bedienelementen.

**Der Umschalter hängt an der Person, nicht am Studiengang.** Zwei Fragen: `plansAtAll`
(PROGRAMME_LEAD ∨ DEANS_OFFICE) entscheidet, ob es den Knopf _gibt_; `mayPlan` entscheidet, ob
er _geht_. Ein Knopf, der beim Durchklicken der Studiengänge kommt und geht, liest sich wie ein
Fehler, und seine Abwesenheit beantwortet nichts — also abgeschaltet mit Grund im `title`. Drei
Gründe, weil die Reparaturen verschieden sind (Studiengang wählen / anderen wählen / Zuordnung
erbitten).

## Die Regel, an der drei Fehler hingen

**Ein GET-Formular schickt von seinen Absende-Knöpfen nur den geklickten.** Beide Reiterleisten
standen in _einem_ Formular ohne versteckte Felder — ein Klick auf einen Studiengang schickte
`studiengang` und sonst nichts, landete ohne `semester` und damit im Planungssemester.
Umgekehrt genauso. Und das dritte Formular trug dieselben fünf Felder, die es sichtbar hat,
_zusätzlich versteckt_: zwei Bedienelemente gleichen Namens, `searchParams.get` nimmt das erste
— die Turnus-Auswahl war wirkungslos.

Daraus: **ein Formular je Leiste**, und `{#snippet carriedOver(own)}`, dem jedes Formular sagt,
welche Parameter es selbst als sichtbares Bedienelement trägt. Alles andere reist versteckt mit.
`filterFields` ist die eine Liste, aus der sich das speist. `/zuteilung` macht es seit 2026-10-22 genauso, dort zusätzlich
`actionUrl` für die POST-Aktionen ([[assignment-page]]).

**Nicht** „verstecktes Feld hinter das sichtbare stellen und die DOM-Reihenfolge entscheiden
lassen". Das funktioniert und bricht beim nächsten Umbau lautlos — es ist genau der Weg, auf dem
der dritte Fehler entstand.

## Sofort umschalten ohne `replaceState`

Die Reiter sind Absende-Knöpfe. **SvelteKit fängt GET-Formulare ab** (`client.js`:
Submit-Listener, `if (method !== 'get') return`) und macht daraus eine echte Navigation — also
stimmt `page.url`, der Load läuft, und ohne Skript tut es dasselbe mit vollem Seitenaufbau. Die
`replaceState`-Falle aus [[save-on-toggle]] entfällt damit, statt umgangen zu werden. Das
`<form>` steht **um** die Leiste, nie dazwischen: daisyUI stylt über `.tabs > .tab`.

## Der Turnus folgt dem Semester

Kein Dreifach-Filter mehr. Bei gewähltem Wintersemester fragte „Sommersemester" nach genau den
Modulen, die darin nicht laufen können. Jetzt ein Schalter, benannt nach dem Turnus, den er
hinzunimmt. Ausgeblendet wird dabei **genau eine** Gruppe — die 90 Module des anderen Turnus;
`ON_ANNOUNCEMENT`, `EVERY_SEMESTER`, `ALTERNATING…` und `UNKNOWN` (zusammen 328) stehen immer
da, weil Wegblenden weit mehr versteckte, als es entfernt.

**Die ganze Filterzeile gibt es nur beim Bearbeiten.** Suche, Art, Turnus und die Häkchen
filtern die Katalogliste, aus der die Planungstabelle ihre Zeilen macht — und die wird nur dort
geladen. In der Lesesicht standen fünf Bedienelemente ohne Wirkung.

## Was die Tabelle nie zeigen darf

Nichts über Wünsche — kein Zähler, kein „hat Interesse"-Abzeichen, keine Einfärbung. Eine
Tabelle mit einer Zeile je zuteilbarem Zug ist genau die Stelle, an der jemand so etwas
ergänzen würde. Siehe [[no-wish-aggregates]].

## Zeilen, die der Filter nicht liefert

`demandRows` bildet die **Vereinigung**: Katalogmodule plus alles, was darüber hinaus geplant
ist, aus der Instanz selbst. Vorher zählte der Kopf eine Instanz mit, für die es keine Zeile
gab — und schlimmer: `planDemand` fasst nur an, was auf dem Bildschirm stand, eine unsichtbare
Zeile ließ sich also nie wieder abwählen.

Siehe [[save-on-toggle]], [[no-wish-aggregates]], `go/programme-planning-status`.

## Deckung über Studiengänge (2026-08-27)

Zwei Studiengänge halten dasselbe Modul **einmal gemeinsam**. Der gedeckte Zug hält keine Teile,
leiht die des haltenden und kostet 0 SWS. Das Backend-Wissen dazu steht in
`tallox.go/.claude/memory/instance-coverage.md`; hier stehen die drei Dinge, die in der GUI
schiefgingen.

**Ein Knopf mit `formmethod="GET"` in der Planungstabelle schickt die ganze Tabelle ab.**
Formulare lassen sich nicht schachteln, also lag der Picker-Knopf im großen POST-Formular und
verwandelte beim Klick jedes Häkchen und jede Gruppenzahl in Query-Parameter. Lösung: ein
eigenständiges `<form method="GET" id="coverage-picker">` außerhalb der Tabelle, und die
Zeilenknöpfe verweisen per `form`-Attribut darauf. Dieselbe Regel wie beim Link-vs-GET-Formular
eine Ebene tiefer — und die dritte Variante desselben Fehlers auf dieser Seite.

**`plannedHours` braucht ein eigenes `covered`-Flag, nicht `borrowedKinds`.** Die geliehene Liste
ist, was der _haltende_ Zug tatsächlich hält. Nennt die Modul-Zerlegung eine Einheit, für die
dort kein Teil existiert — eine Übung, die niemand angelegt hat —, würde sie einem Zug berechnet,
der überhaupt keine Lehre hält. Genau so bekommt ein gedeckter Zug eine plausibel aussehende Zahl
über null.

**`liveHours` musste dasselbe Flag durchreichen.** Sonst zeigte die Planungstabelle die volle
Aufteilung, während die gespeicherte Zahl daneben 0 sagt — zwei widersprüchliche Zahlen
nebeneinander, auf dem Schirm, dessen Aufgabe es ist zu zeigen, was eine Änderung kostet.

**Ein Nebenfund, der älter ist als diese Funktion:** `demand.spec.ts` setzte
`CATALOGUE.otherProgramme` kurzzeitig auf `DISCONTINUED`, während `programmes.spec.ts` genau diese
Zeile für plannbar hält — parallel. Das Rennen lag immer da und fiel erst um, als diese Datei lang
genug wurde, dass sich die Fenster überlappten. Beide benutzen jetzt einen Studiengang, den sonst
niemand anfasst. **Merksatz: ein Test, der eine Zeile mutiert, die eine andere Datei besitzt, ist
ein Flake mit Verzögerung.**

**Die Anfragen-Sektion ist kein Schmuck.** Eine offene Anfrage steht in der Zeile des _fragenden_
Studiengangs, und die sieht die haltende Leitung in ihrer eigenen Auswahl nie. Ohne den Abschnitt
„Anfragen anderer Studiengänge" ist die Anfrage auf dem einzigen Schirm unsichtbar, der sie
beantworten kann.

## Die Rückzugsfrage als Modal (2026-08-28)

Enthaken speichert nicht sofort: der Probelauf meldet einen Rückzug, die Antwort kommt als
Vorschau zurück, und `edits` bleibt absichtlich stehen — die Marke sagt dann „noch nicht
gespeichert". Das war korrekt und wurde trotzdem als Fehler gelesen: die Frage stand als Kasten
**oben**, die Marke steht **unten rechts**, und die Marke ist lauter.

**Das Modal muss ohne JavaScript dastehen.** Diese Seite kommt ohne aus, und die Vorschau ist eine
servergerenderte Antwort. Ein `<dialog>`, das nur per `showModal()` aufgeht, verlöre die Rückfrage
genau dort. Deshalb steht `open` als **Attribut** am Element — daisyUI zeigt `.modal[open]` —, und
ein Effekt hebt es mit JavaScript zum echten Modal (Backdrop, Fokusfalle, ESC).

**`showModal()` wirft auf einem bereits offenen Dialog.** Also erst `close()`, dann `showModal()`.
Und `close()` feuert ein `close`-Event — ohne Wächter verwirft sich der Dialog in dem Moment, in
dem er entsteht. Der Wächter ist ein Flag, das per `setTimeout(…, 0)` zurückgesetzt wird: das
Event wird als Task eingereiht und läuft davor, egal ob synchron oder asynchron gefeuert.

**Abbrechen muss `edits` leeren.** Eine Navigation auf dieselbe Route baut die Komponente _nicht_
neu — ein zurückgelassenes Enthaken überlebte den Reload und hielte das Häkchen aus, während die
Datenbank die Instanz noch hat. Genau der Zustand, über den die Marke sich beschwert hatte.

**Zwei Knöpfe dürfen nicht denselben zugänglichen Namen tragen.** Der Backdrop-Knopf hieß per
`aria-label` ebenfalls „Abbrechen" — Playwrights Strict Mode fand zwei und brach ab. Er heißt
jetzt „Dialog schließen".

## Kopplung als Regelfall (2026-08-28)

Aus dem Sonderfall mit Handschlag ist die Voreinstellung geworden: wer ein Modul plant, das ein
anderer Studiengang schon geplant hat, hält es **sofort mit ihm zusammen**. Backend-Wissen in
`tallox.go/.claude/memory/instance-coverage.md`; hier steht, was die GUI davon trägt.

**„Deckung lösen" heißt jetzt „getrennt planen".** Der Knopf ist nicht mehr das Rückgängig einer
Ausnahme, sondern die ausdrückliche Wahl — und soll sich so lesen.

**Die dritte Badge ist die wichtigste.** `alsoPlannedSeparately` sagt „auch in DC2, DE3, ID5
geplant (getrennt)" — dasselbe Modul, zweimal geplant, weil keiner vom anderen wusste. Als Angebot
formuliert und nicht als Fehler: es kann genau richtig sein, und der Schirm kann das nicht wissen.
Sie ist außerdem das einzige, was das eine Rennen der Automatik je sichtbar macht (zwei Leitungen
planen gleichzeitig, keine sieht die andere).

**Der Toast muss sagen, was in fremden Studiengängen passiert ist.** „1 angelegt" verschweigt, dass
die Zeile nichts hält. Und ein zurückgezogener Gastgeber hat seine Lehre an einen anderen
Studiengang weitergegeben — das ist das Einzige, was ein Speichern außerhalb des eigenen
Studiengangs tut, und darf deshalb nicht fehlen.

**Der Rückzugs-Dialog nennt die Folge im Konjunktiv.** „GS übernähme" — nicht „übernimmt": an der
Instanz kann ein Wunsch hängen (`ON DELETE RESTRICT`), die Übergabe liegt in derselben Transaktion
und rollt dann mit zurück. Eine Zusage, die das Backend nicht halten muss, wäre schlimmer als keine.

### Zwei Fallen im E2E, beide teuer

**`demandResetSql` musste breiter werden.** Es räumte nur die Instanzen _dieses_ Studiengangs weg.
Das war dieselbe Menge — bis die Automatik kam: eine Zeile, die ein früherer Lauf in E2F oder E2H
hinterlassen hat, greift jetzt in die Fixture und macht aus „2 angelegt" eine Anlage und eine
Kopplung. **Merksatz: ein Reset muss alles besitzen, was seine Assertions erreichen kann** — sonst
hängt die Suite am letzten Lauf.

**Ein Häkchen zu setzen, das schon gesetzt ist, speichert nicht.** Die Zeile kommt aus dem
Vorsemester vorbelegt und angehakt; `check()` ist dann ein No-op, und der Test wartete auf einen
Toast, den nie jemand ausgelöst hat. Irgendeine echte Änderung an der Zeile — der Gruppen-Stepper —
übernimmt den Vorschlag mit.

## Erste Rückmeldung aus der Fakultät (2026-09-21)

Drei Punkte einer Studiengangsleitung, alle drei an dieser Seite.

**Die Notiz an der Zeile.** `CourseInstance.note`, geschrieben wie das Fachsemester: ein Feld je
Modulzeile, das Backend schreibt es auf jeden Zug. Der Anlass: im Sommersemester einer
SPO-Umstellung läuft ein Modul für IF4 (alt) und IF2 (neu) viermal, und ohne Satz daneben liest
sich das als Fehler. Drei Entscheidungen in der GUI:

- **Getippt wird ohne Speichern, gespeichert beim Verlassen.** `editLater` hält die Änderung in
  `edits` (die Marke sagt „noch nicht gespeichert"), `onchange` ruft `scheduleSave`. Ein Satz ist
  beim dritten Buchstaben nicht fertig, und der Stepper-Rhythmus von 600 ms hätte die Zeile unter
  dem Cursor neu geladen.
- **Nur bei angehakter Zeile.** Eine Notiz erklärt ein Angebot; ohne Häkchen gibt es keins, und
  das Feld fehlt dann im Formular — `null` heißt für das Backend „nichts gesagt".
- **In der Lesesicht unter dem Modulnamen**, einmal je Zeile, nicht je Zug.

**Die Suche schlägt den Turnus.** Ein Modul, das vom Winter in den Sommer wechselt, heißt beim
Prüfungsamt bis zur SPO-Änderung „in jedem Wintersemester" und war in der Sommertabelle unsichtbar
— wer den Namen tippte, bekam eine leere Liste. Bei gesetztem `q` fällt der Turnus-Filter jetzt
weg; der Schalter „auch Module, die nur im …" bleibt für die ungezielte Suche. Ein SPO-bedingter
Wechsel des Fachsemesters (3 → 2) ist das Zahlenfeld der Zeile, kein Import.

**Die Stepper-Ziffern.** Kein Fehler dieser Seite, sondern ein fehlender `color` auf allen
Eingabefeldern — siehe [[daisyui-contrast-overrides]], Nachtrag FieldText. Dazu `.input-stepper`:
kein nativer Spinner neben den eigenen ±-Knöpfen, 14 px statt daisyUIs 11 px für `input-xs`,
Tabellenziffern.

**Nachtrag, gleicher Tag: die Notiz muss als Kommentar lesbar sein.** Als zweite Zeile
Fließtext las sie sich wie ein Modulfeld, das man nicht kennt. Jetzt Sprechblase (`NoteIcon`,
Heroicons, das erste Icon der App), kursiv, `/80`, an einer feinen linken Kante wie ein Zitat;
das Eingabefeld trägt dieselbe Sprechblase, damit man beim Tippen sieht, als was es nachher
dasteht. `sr-only` „Notiz:" davor, weil das Icon für den Screenreader unsichtbar ist.

**Nachtrag 2026-09-21, die Aufteilung in der Zeile.** Beta-Befund: „2 Vorlesung + 2 Praktikum"
sollte „4 Vorlesung" werden, der zweite Eintrag ließ sich nicht wegnehmen — eine 0 wies das
Backend ab („zwischen 0 und 20", was 0 ausschloss) und das Feld sprang zurück; gespeichert wurde
„2 Vorlesung + 2 Vorlesung". Jetzt: **leer oder 0 entfernt einen Eintrag**, auf `/bedarf` wie auf
der Modulseite dieselbe Lesart, und der Editor sagt es dazu. Das Backend weist dieselbe Art
zweimal ab (`COMPONENTS_INVALID`, „jede Art nur einmal") — sonst bekäme jede Instanz zwei
Vorlesungs-Teile. Merksatz: **ein Editor ohne Weg, etwas wegzunehmen, bringt Leuten bei, den
Wert zu verbiegen.**

**Nachtrag 2026-09-21, die Deckung steht beim Zug.** Beta-Befund: „decken lassen" war als Wort
seltsam und stand in der Aufteilungsspalte **je Zug ein gleichlautender Knopf** — bei zwei Zügen
zwei, ohne Namen dabei. Jetzt hat die Zug-Spalte immer eine Zeile je Zug (auch für ein Modul ohne
Gruppen, wo vorher ein „—" stand), und dort steht neben Name und Stepper genau ein Knopf:
**„gemeinsam planen"** (öffnet den Picker für diesen Zug) bzw. **„getrennt planen"** oder „Anfrage
zurückziehen". Das Label auf dem gehaltenen Zug heißt „gemeinsam mit E2H1, dort gehalten" statt
„gedeckt durch". Das Wort „decken" kommt in der Oberfläche nicht mehr vor; im Code bleibt
`coverage`/`deckung` als Name des Parameters. Der Picker-Weg (anfragen, zurückziehen) hat seit
heute einen E2E-Test.

**Nachtrag 2026-09-21, das Zeilenmenü.** Beta-Befund: die Bearbeitungszeile war voll — „ändern",
„Vorlesung zusammenlegen", „gemeinsam planen" je Zug. Jetzt ein **„⋯"-Knopf je angemeldeter
Zeile**, dahinter ein natives **Popover** (`popovertarget`, top layer): Aufteilung ändern, Vorlesung
für alle Züge, je Zug gemeinsam/getrennt mit anderen Studiengängen. **Solange die Aufteilung
geschätzt ist, bleiben „geschätzt / bestätigen / ändern" in der Zeile** — die Leute sollen sehen,
dass noch etwas zu tun ist. Seit 2026-10-16 ist eine geschätzte Zeile außerdem **nicht ankreuzbar**,
bis sie bestätigt ist: das Backend baut keine Instanz mehr aus der Schätzung (`plannable` false).
„ändern" hängt deshalb nur noch an `splitIsEstimated`, nicht mehr an `plannable &&
splitIsEstimated` — das wäre nie mehr wahr. Warum Popover und kein daisyUI-Dropdown: die Tabelle liegt in
`overflow-x-auto`, ein Dropdown darin wird abgeschnitten. Drei Fallen aus dem Lauf:

1. **Das Popover überlebt das Neu-Rendern.** Nach einem Submit aus dem Menü blieb es offen, und
   der nächste „⋯"-Klick (ein Toggle) schloss es. `closeRowMenus()` im `enhance`-Start.
2. **Was im Menü steht, findet `getByText` in der Zeile doppelt** — auch geschlossen. Deshalb
   wiederholt das Menü nichts aus der Zeile (keine Aufteilung, kein Status-Abzeichen), und der
   Test auf die Zug-Labels filtert `{ visible: true }`. Merksatz: **ein verstecktes Menü in der
   Zeile darf keinen Text der Zeile wiederholen, sonst bricht jeder Strict-Mode-Test.**
3. `openRowMenu(row)` in `demand.spec.ts` ist der eine Weg hinein; a11y wird einmal bei offenem
   Menü geprüft, weil der Sweep es sonst nie offen sieht.

Und die **Lesesicht** hat jetzt `table-fixed` mit Spaltenanteilen wie die Planungstabelle: vorher
maß jeder Fachsemester-Block seine Spalten selbst, und der Modulname nahm mal die Hälfte, mal ein
Drittel. Test: die „Teile"-Spalte beginnt in jedem Block am selben x.

## Aufteilung nicht übertragen (2026-10-28)

Rückmeldung aus der Fakultät: ein FWP-Platzhalter, Praktikum später von 4 auf 2 SWS korrigiert.
Die Planungstabelle zeigte 6 SWS „(gespeichert 10 SWS)“, die Lesesicht 10 — ohne Erklärung, und
von der Bedarfsseite aus kein Weg zur Übertragung.

- **`splitDrift` in `$lib/demand`** vergleicht die gespeicherte Summe mit dem, was die
  bestätigte Aufteilung für die _gespeicherten_ Züge ergäbe (`plannedHours` mit
  `storedTrackHours`). Nicht mit dem Entwurf: eine ungespeicherte Gruppe ist keine Abweichung.
  Geschätzte Aufteilung → nie Abweichung (das Backend antwortet `MODULE_NOT_DECOMPOSED`).
- **Beide Sichten sagen es:** Badge „nicht übertragen“ mit beiden Zahlen. Lesesicht verlinkt auf
  `/module/[id]#split-instances`, die Planungszeile hat „Vorschau: übertragen“ (nur bei
  `maySplit`, sonst der Satz, wer es darf; im FINAL-Semester nichts, das Backend lässt es aus).
- **Nach „Aufteilung ändern“** holt `confirmSplit` selbst die Vorschau (wie die Modulseite), und
  ein Modal fragt — nur, wenn sich etwas ändern würde. Aktion `applySplit` ruft dieselbe
  Mutation; Dokument und Aufruf liegen in `$lib/server/splitApplication.ts`, die Berichtszeilen
  in `SplitApplicationReport.svelte`, beides auch von der Modulseite benutzt.
- Der Zeilenknopf zeigt per `form="split-apply"` auf ein eigenes Formular außerhalb der Tabelle
  (dieselbe Regel wie beim Deckungs-Picker).
- **Zwei Knöpfe, „Schließen“ und „Dialog schließen“, kollidieren in Playwright** (Teilstring) —
  der Knopf nach dem Übertragen heißt deshalb „Fertig“.
- E2E: `tests/demand-split.spec.ts`, Fixture `DEMAND_SPLIT` (E2A, `…0f1`/`…0f2`).

## Korb-Filter und -Sortierung (2026-10-28)

Wunsch aus der Fakultät: ein Studiengang, dessen Module alle im 1. Fachsemester liegen, gliedert
sich nur über seine Wahlpflicht-Körbe. `?korb=` und `?sortierung=korb` stehen in `filterFields`,
gelten in **beiden** Sichten (nur mit gewähltem Studiengang) und werden auf schon geladene Zeilen
angewandt (`arrangeByBasket` in `$lib/demand`), wie `offen`/`geplant`. Ein eigenes GET-Formular,
weil es beim Wechsel abschickt und das Suchformular nicht.

- **Keine Gruppierung mit Überschrift je Korb:** ein Modul in zwei Körben stünde zweimal mit
  Eingabefeldern da. Filter: erscheint in jedem seiner Körbe; Sortierung: einmal, beim ersten
  Korb (alphabetisch), Zeilen ohne Korb zuletzt. Die Sortierung ist stabil und vergleicht nur den
  Korb, die Fachsemester-Gruppen und ihre SWS bleiben gleich.
- Pflicht-Körbe werden angeboten, obwohl `basketLabel` sie unter dem Namen weglässt.
- Ein gewählter Korb, den keine Zeile mehr hat, bleibt in der Auswahl — sonst stünde „alle“ da,
  während gefiltert wird.
- `/zuteilung` bewusst noch nicht (Rückmeldung: dort weniger wichtig); die Funktionen passen dort
  genauso.

## Eigene Lehrveranstaltung: Fachgruppe in einem Aufruf (2026-11-10)

Die Action `createLocal` ruft `createLocalModule(input, subjectGroup)` und danach
`declareCourseInstance` — früher kam als dritter Aufruf `setModulesSubjectGroup`, mit dem Fall
„angelegt, aber Einsortieren abgelehnt". Das Feld „Fachgruppe“ steht jetzt für alle, die planen
dürfen, und bietet jede aktive Gruppe (`localCourseGroupOptions`); Regel und Korrekturweg in
[[subject-group-pages]]. E2E: „a programme lead files an own course into another subject group“
(Prof. Vier legt an, Prof. Drei sieht es unter Zuteilung) räumt die Zeile im `finally` selbst weg,
weil die Gruppe dem Zuteilungs-Datensatz gehört.

## Pool: alle Züge des anderen Studiengangs (2026-12-15, Issue 76)

Backend in `tallox.go/.claude/memory/instance-coverage.md` (Abschnitt „Pool“). In der GUI:

- **Picker:** hat ein Studiengang das Modul in ≥ 2 Zügen, bietet `poolOffers` je Studiengang
  „alle Züge (Pool) anfragen“ (Knopf `name="pool"`, Wert = erster Zug als Anker); die Einzelknöpfe
  heißen dann „nur Zug X anfragen“. Die Action schickt `allTracks: pool !== null`.
- **Label wird in der GUI gebaut**, nie gespeichert: `coverageHostLabel` → „E2C1 A–O (Pool)“ aus
  `tracks` (Bereiche per `trackRange`), nicht aus dem Anker, der beim Rückzug wandert. Am
  Gastgeber `coversLabel` mit „(Pool über alle Züge)“ an **jedem** Zug.
- **„Anfragen anderer Studiengänge“ dedupliziert nach Gast:** eine Pool-Anfrage hängt an jedem Zug
  des Gastgebers; ohne Filter stand sie doppelt da und der `#each`-Key kollidierte.
- Übersicht der Zuteilung und Stundenplanung nutzen dasselbe Label (`heldWith`, `coveredBy`).
- E2E `coverage by every cohort of another programme` in `demand.spec.ts`: eigener Studiengang
  `E2C`, IDs …0761–0763 — die ersten gewählten (…0093–0095, `E2P`) waren schon vergeben.

## Einen bestimmten Zug zurückziehen (2026-12-15, GitLab #77)

„−“ bei den Zügen nimmt immer den letzten Buchstaben weg (`planDemand` kennt nur die Anzahl). Für
Seminare mit vielen Zügen steht jetzt in der Spalte „Gruppen“ neben jedem **gespeicherten** Zug
eines Moduls mit mehreren Zügen „zurückziehen“ → Action `withdrawTrack` →
`withdrawCourseInstance`. Entscheidungen (Ollis Freigabe des Plans):

- **Lücke statt Nachrücken.** `trackLetters(count, existing)` behält die vorhandenen Buchstaben,
  ein späteres „+“ füllt die erste Lücke.
- **Eigenes Formular `withdraw-track`** außerhalb der Tabelle, der Knopf per `form=` — dieselbe
  Regel wie Deckungs-Picker und `split-apply`. Rückfrage als `<details>` (geht ohne JS), nicht
  `confirm()`.
- **Gesperrt, solange die Zeile ungespeicherte Änderungen hat** (`edits[row.module.id]`): sonst
  stimmt Index und Buchstabe nicht mehr, und das Neuladen überschriebe den Entwurf.
- **Nach der Antwort alle `details[data-withdraw-track]` schließen** (im `enhance`-Callback): die
  Zeilen sind nach Index gerendert, nach dem Rückzug von C stünde die offene Rückfrage sonst
  neben D. Erst E2E hat das gezeigt (zwei sichtbare „Ja, diesen Zug zurückziehen“).
- Die Action liest den Zug vorher (`courseInstance`), damit Erfolg und Absage den Zug nennen.
  `INSTANCE_IN_USE` heißt bei einem von mehreren Zügen „zugeteilt“ (Wünsche wandern ja), deshalb
  `trackWithdrawalRefusal` mit „Löse zuerst die Zuteilung“; keine Zahl, kein Name.
- Eine gemeinsame Vorlesung am zurückgezogenen Zug hängt das Backend an den verbleibenden Zug um
  (`go/instance-coverage.md`, Nachtrag).
- E2E: „withdraws one chosen track, and the others keep their letter, topic and assignee“ in
  `demand.spec.ts`, räumt die Zuteilung im `finally` weg (sonst blockiert sie `demandResetSql`).
