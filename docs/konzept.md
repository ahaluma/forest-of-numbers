# Konzept: Forest of Numbers, ein Mathespiel ohne Wörter

Stand: 1. Januar 2027. Beschlossen am 28. Dezember 2026, Entscheidung 1 in [entscheidungen.md](entscheidungen.md). Das Konzept mit Bildern,
Begründungen und Quellen steht im Dokument
[Concept for a wordless math game](https://claude.ai/artifact/NXmodMHQpXf2tsnuWMh757). Hier steht die Kurzfassung,
an die sich der Bau hält. **Gebaut sind alle dreiundsechzig Orte der Liste unten, und Kinder haben das Spiel geprüft und bestanden**
(Entscheidungen 88 und 105, Stand 31. Dezember 2026). Der Lernteil,
der Aufgabenwald, steht im Repository [primary-math](https://github.com/ahaluma/primary-math) und wird übernommen, sobald
die Orte mit dem Lernstand verbunden werden (Entscheidung 3).

## Ziel

Ein Spiel für Kinder von 6 bis 12 Jahren auf der ganzen Welt. Es lehrt mathematische Ideen, nicht Antworten, und
es ist keine Aufgabensammlung. Das Kind liest nichts. Das Spiel muss Kindern gefallen: Ein gutes Spiel, das
niemand spielt, nützt nichts.

## Fünf Regeln

1. **Verstehen zuerst, Üben danach.** Jede Idee beginnt mit einem Bild zum Spielen. Geübt wird kurz und erst am Ende.
2. **Jede Rechnung lässt sich als Bild öffnen.** Ein Tipp macht aus 6 · 7 sechs Reihen zu je 7 Punkten.
3. **Zeigen statt sagen.** Eine Hand löst stumm ein leichtes Beispiel, bevor eine neue Aufgabenform kommt.
4. **Die Mathematik ist das Spiel.** Keine Punkte, Münzen, Leben. Die Belohnung ist, dass die Welt wächst.
5. **Geschrieben werden nur Zahlen und Zeichen.** Die Ansicht des Kindes hat keine Wörter. Text hat nur die Elternseite (`eltern.html`). Sie sagt Eltern auch, dass die Bilder ihnen selbst das Warum zeigen.

## Eine Idee in vier Phasen

Jeder Ort im Wald ist eine Idee, etwa „zehn Einer sind ein Zehner“ oder „Malnehmen sind gleich lange Reihen“.

| Phase | Was das Kind tut | Zählt für „gekonnt“ |
| --- | --- | --- |
| Spielen | bewegt das Bild frei und sieht dieselbe Idee dann noch ein- oder zweimal anders (Ebenen), nichts ist richtig oder falsch | nein |
| Entdecken | löst Rätsel, die nur schafft, wer die Regel sieht (Feld drehen: Bleibt die Zahl?) | nein |
| Verbinden | sieht dieselbe Idee in einem zweiten Bild und dann in Zeichen | nein |
| Anwenden | übt kurz und gemischt | ja, mit der Regel aus dem Modell |

Verstehen und Rechnen stärken einander. Deshalb bleibt das Üben, aber kurz und nie zuerst.

## Bildhilfe zu jeder Zeit

- **Vor der Aufgabe:** freies Spiel mit dem Bild.
- **In der Aufgabe:** Der Knopf mit dem Auge öffnet die Rechnung als Bild.
- **Nach einem Fehler:** Kein rotes Kreuz, das Bild spielt die Antwort aus (die Brücke hat ein Loch). Die Lösung bleibt
  nach dem ersten Fehler verborgen, damit das Kind noch einmal denkt (Entscheidung 63).
- **Nach zwei Fehlern:** Die Hand zeigt die Lösung, und das Bild spielt sie aus.
- **Mit der Zeit:** Das Bild tritt zurück: Im Anwenden ist es zugedeckt. Ist eine Runde nicht bestanden, führt der Weg
  zurück zu den Rätseln mit Bild.

## Ein Hauptbild je Idee

Zahlen, die beim Tippen mitzählen, stehen immer über dem, was das Kind antippt, damit der Finger sie nicht verdeckt.

Zu viele Bilder auf einmal verwirren. Jede Idee hat ein Hauptbild, und auf einem Bildschirm steht immer nur eine
Darstellung.

**Ebenen im freien Spiel (Entscheidung 97).** Wer eine Idee nur in einem Bild kennt, hält leicht das Bild für die Idee.
Deshalb folgt auf das Hauptbild dieselbe Idee noch ein- oder zweimal anders, nacheinander und zum Ausprobieren: als kleine
Geschichte mit Dingen, in einem anderen Bild oder in anders geschriebenen Sätzen (7 + 3 = 10, 10 − 7 = 3). Rätsel dazu
gibt es dort keine. Das zweite Bild, in dem das Kind Rätsel löst, kommt weiter erst in der Phase Verbinden.

| Idee | Bild |
| --- | --- |
| Zahlen bis 20 | Zehnerfeld |
| Zehner und Einer | Material, das einrastet: zehn Einer werden eine Stange |
| Plus und Minus | Dazulegen und Wegnehmen im Zehnerfeld, Sprünge am Zahlenstrahl |
| Malnehmen | Punktefeld, das sich drehen lässt |
| Teilen | Punkte gerecht in Gruppen verteilen |
| Brüche | eine Form in gleiche Teile geschnitten, später ein Punkt am Zahlenstrahl |
| Dezimalzahlen | in den Zahlenstrahl hineinzoomen |
| Negative Zahlen | der Zahlenstrahl geht unter null weiter |
| Unbekannte | Waage mit verdecktem Gewicht |
| Umfang und Fläche | den Rand ablaufen, mit Quadraten füllen |
| Symmetrie | an einer Linie falten |

Die meisten Bilder zeichnet das Spiel mit Text schon (Abschnitt 5 im
[Leitfaden](https://github.com/ahaluma/primary-math/blob/main/docs/leitfaden.md) von primary-math). Neu ist, dass das Kind sie bewegt.

## Das Spiel: ein Wald, der wächst

Der Lernteil bleibt, wie er im [Modell](https://github.com/ahaluma/primary-math/blob/main/docs/modell.md) von primary-math steht. Das Kind sieht ihn als Welt.

| Im Modell | Was das Kind sieht |
| --- | --- |
| Aufgabenart | ein Ort im Wald, gebaut um eine Idee und ihr Bild |
| Stufe | der Ort wächst um einen Schritt, ein neues Wesen zieht ein |
| Kante | ein Weg, der sich öffnet |
| Front | Orte, die leuchten. Das Kind wählt |
| Gekonnt | der Ort ist ausgewachsen |
| Wiederholen nach einer Pause | die gemischte Runde: ein Knopf auf der Karte, wenn Orte nach ihrer Pause wieder dran sind |
| Rückschritt | der Weg führt zuerst zu einem früheren Ort. Nichts wird weggenommen |

## Üben: kurz, gemischt, verteilt

Verstehen kommt zuerst, aber ohne Üben bleibt es nicht. Geübt wird so, wie es am meisten bringt und am wenigsten
ermüdet (Entscheidung 28):

- **Kurz.** Die Runde „Anwenden“ endet, sobald vier Rechnungen hintereinander sofort stimmen. Höchstens sind es zehn.
- **In Stufen.** Vier richtige zeigen eine Art Aufgabe, nicht die ganze Idee. Deshalb hat das Anwenden zwei oder drei
  Übungsstufen, jede eine eigene kurze Runde mit einer neuen Art. Dazwischen ruht der Ort zwei Runden (Entscheidung 92).
- **Erst vorgemacht.** Vor jedem neuen Bild und jeder neuen Art löst die Hand eine Aufgabe vor. Wer etwas Neues lernt,
  lernt aus gelösten Beispielen mehr als aus eigenem Raten. Wer es schon kann, bekommt sie nicht mehr (Entscheidung 93).
- **Gemischt.** Ist ein Ort ausgewachsen, kommt er in gemischten Runden wieder: höchstens drei Orte, je zwei
  Aufgaben, abwechselnd. Das Kind muss bei jeder Aufgabe neu überlegen, welche Idee gefragt ist.
- **Verteilt.** Jeder Ort ruht zwischen zwei Besuchen. Die Pause zählt in gespielten Runden, nicht in Tagen: erst
  3 Runden, dann 6, 12, 24 und 48 (Entscheidung 38). Kein Kind spielt freiwillig über Monate, und wer viel spielt,
  wiederholt so früher als wer selten spielt. Gelingt der Besuch ohne Hilfe, wird die Pause länger. Sonst beginnt
  sie wieder kurz.
- **Ohne Druck.** Die gemischte Runde ist ein Knopf auf der Karte, der nur da ist, wenn Orte fällig sind. Es gibt
  keine Serie, die reißt, und keine Erinnerung.

## Damit Kinder es lieben

- **Sich klug fühlen:** Jeder Besuch beginnt mit einem Rätsel, das das Kind schafft. Eine Hilfe ist immer einen Tipp entfernt.
- **Selbst entscheiden:** Das Kind wählt den Ort und hört auf, wann es will.
- **Ein Freund:** Ein Begleiter schlüpft am Anfang, reist mit und reagiert auf alles. Jede Stufe bringt ein Wesen zum Sammeln.
- **Etwas Eigenes:** „Meine Lichtung“. Das Kind ordnet an, was es bekommen hat, und spielt frei mit jedem Bild, das offen ist.
- **Lachen und staunen:** Eine falsche Antwort hat eine lustige, harmlose Folge. Die richtige bekommt immer die
  schönere, damit niemand mit Absicht falsch antwortet. Abseits der Wege warten versteckte Orte.
- **Teilen:** Den Wald zu Hause zeigen, manche Rätsel zu zweit an einem Gerät. Kein Kontakt zu Fremden.
- **Geliebt, nicht gefesselt:** keine Serien, die reißen, keine Angebote auf Zeit, keine drängenden Erinnerungen.
  Jeder Besuch hat ein natürliches Ende.
- **Zwei Alter, ein Wald:** Mit 6 bis 8 zählen die Wesen (schlüpfen, sammeln, kümmern), mit 9 bis 12 das Können
  (schwere Zusatzorte, Geheimnisse, Bauen, die eigene Bestzeit, nur bei gekonnten Stufen).

## Weltweit

- **Ziffern und Zeichen:** drei Fassungen, Deutsch, Englisch und Nepali (Entscheidung 56). Sie bestimmen die Ziffern (0 bis 9
  oder ० bis ९), · oder ×, : oder ÷ und Komma oder Punkt. Der Sprachknopf gilt für das ganze Gerät, nicht je Kind.
- **Richtung:** Die Oberfläche nutzt Anfang und Ende statt links und rechts.
- **Bilder:** abstraktes Material, erfundene Wesen und wenige einfache Dinge, etwa Apfel, Blatt, Nuss und Blume aus dem
  Wald oder Hut und Hemd. Keine Menschen, keine Flaggen, Gesten oder religiösen Zeichen.
- **Farbe** ist nie das einzige Signal.
- **Geld:** Spielmünzen zu 1, 2, 5, 10, 20 und 50 ohne Währung. Echte Währungen gibt es nicht.
- **Aufgaben mit Zahlwörtern** fallen im Spiel ohne Wörter weg. **Sachaufgaben** werden Bildgeschichten in drei Bildern.
- **Geräte:** alte und günstige Android-Geräte, kleiner Umfang, offline.
- **Ton** gibt es nur, wenn er dem Lernen hilft (Entscheidung 66). Keine Hintergrundmusik, kein Ton für richtig oder
  falsch. Offen ist allein ein Ton, der beim Zählen mitzählt. Er ist noch nicht gebaut und wäre nie nötig.

## Inhalt für 6 bis 12 Jahre

Der Wald deckt 6 bis 12 Jahre ab. Ab 6 Jahren passen 7 Orte, ab 7 Jahren 6, ab 8 Jahren 10, ab 9 Jahren 14, ab
10 Jahren 14 und ab 11 Jahren 12. Kinder von 12 Jahren beginnen bei den Orten ab 11.
Das Kind sieht keine Klasse. Ein Profil fragt nach dem Alter.

## Gebaute Orte

Die letzte Spalte sagt, ab welchem Alter ein Ort von Anfang an offen ist. Für jüngere Kinder öffnet er sich, wenn am Ort
davor Spielen, Entdecken und Verbinden geschafft sind. Welcher Ort das ist, steht in [aufgaben.md](aufgaben.md).

| Ort | Idee | Hauptbild | zweites Bild | öffnet sich |
| --- | --- | --- | --- | --- |
| Ergänzen zur 10 | Zwei Teile machen die 10 voll | Zehnerfeld | Brücke aus 10 Brettern | von Anfang an |
| Plus und Minus bis 10 | Dazu und weg, Sprung vor und zurück | Zehnerfeld in zwei Farben | Zahlenstrahl bis 10 | ab 6 Jahren |
| Verdoppeln und Halbieren | Dasselbe noch einmal, zwei gleiche Teile | Spiegel | zwei gleich hohe Türme | ab 6 Jahren |
| Vergleichen | Mehr, weniger, gleich: <, =, > | zwei Reihen, Paar für Paar | zwei Stellen am Zahlenstrahl | ab 6 Jahren |
| Zehner und Einer | Zehn Einzelne sind ein Zehner | Würfel, die zu Stangen einrasten | Zehnerfelder | ab 7 Jahren |
| Über den Zehner | In zwei Schritten über die 10 | Zwanzigerfeld | zwei Sprünge am Zahlenstrahl bis 20 | ab 7 Jahren |
| Im Hunderterfeld | Zur Seite einer mehr, nach unten zehn mehr | Hunderterfeld | Stangen und Würfel | ab 7 Jahren |
| Plus und Minus bis 100 | Erst die Zehner, dann die Einer | Stangen und Würfel in zwei Farben | zwei Sprünge am Zahlenstrahl bis 100 | ab 7 Jahren |
| Über den Zehner bis 100 | Zehn Einer werden ein neuer Zehner, am Zehner hält man an | Stangen und Würfel, zehn Würfel eingerahmt | Zahlenstrahl mit Halt am Zehner | ab 7 Jahren |
| Malnehmen als Reihen | Gleiche Reihen kann man malnehmen | Punktefeld aus gleichen Reihen | Sprünge am Zahlenstrahl | ab 8 Jahren |
| Teilen als Verteilen | Teilen heißt gerecht verteilen | Teller mit gleich vielen Punkten | Punktefeld aus gleichen Reihen | ab 8 Jahren |
| Das ganze Einmaleins | Schwere Aufgaben aus leichten: fünf Reihen und der Rest | geteiltes Punktefeld | ein weiter und kurze Sprünge am Zahlenstrahl | ab 8 Jahren |
| Spielmünzen | Jede Münze zählt so viel, wie auf ihr steht. Was fehlt bis zum Ziel? | Münzen mit Zahl | Streifen, jede Münze so lang wie ihr Wert | ab 8 Jahren |
| Längen | Eine Länge ist der Abstand vom Anfang bis zum Ende. 100 cm sind 1 m | Lineal mit Stab | Meterstab bis 3 m | ab 8 Jahren |
| Tauschaufgaben | Bei Mal und Plus darf man tauschen: 3 × 4 = 4 × 3 | Punktefeld und sein gedrehter Zwilling | zwei Streifen, vertauscht | ab 8 Jahren |
| Brüche als Teile | Ein Ganzes in gleiche Teile: unten alle, oben die gemeinten | Streifen | Kreis | ab 9 Jahren |
| Schriftlich plus | Stelle für Stelle zusammenzählen, bei zehn wandert eine Eins weiter | Stellentafel mit Plättchen | die Rechnung untereinander | ab 9 Jahren |
| Schriftlich minus | Stelle für Stelle abziehen, wenn es nicht reicht, links eins holen und zu zehn machen | Stellentafel mit Plättchen | Rechnung untereinander | ab 9 Jahren |
| Schriftlich mal | Jede Stelle einzeln malnehmen und die Teile zusammenzählen: 34 × 6 = 180 + 24 | Rechteck, nach Stellen geteilt | Rechnung untereinander | ab 9 Jahren |
| Schriftlich geteilt | In Stücken teilen: 72 ÷ 3 = 60 ÷ 3 + 12 ÷ 3 = 20 + 4 | Rechteck, in Stücke geteilt | Rechnung untereinander, Stück für Stück abziehen | ab 10 Jahren |
| Symmetrie | Das Spiegelbild liegt genauso weit von der Achse weg: 7 und 13 bei der Achse 10 | Zahlenstrahl mit Spiegelachse | Kästchengitter mit Figur | ab 9 Jahren |
| Fläche | Quadrate zählen, im Rechteck Breite mal Höhe | Gitter aus Quadraten | Umriss mit Seitenlängen | ab 9 Jahren |
| Uhr | Der große Zeiger zählt die Minuten in Fünferschritten, eine Runde sind 60 | Zifferblatt mit zwei Zeigern | die Stunde als Band von 0 bis 60 | ab 8 Jahren |
| Hunderter | Zehn Zehner sind ein Hunderter, jede Ziffer zählt an ihrer Stelle | Platten, Stangen und Würfel | Stellentafel | ab 8 Jahren |
| Tausender | Zehn Hunderter sind ein Tausender, auch die Null hält ihre Stelle | Blöcke, Platten, Stangen und Würfel | Stellentafel mit vier Spalten | ab 8 Jahren |
| Umfang | Der Weg einmal außen herum, im Rechteck Breite + Höhe + Breite + Höhe | Gitter mit dem Weg am Rand | Umriss mit Seitenlängen | ab 9 Jahren |
| Große Zahlen | Tausender zählt man wie Einer: 47 000 = 47 × 1 000 | Stellentafel mit zwei Gruppen | Zahlenstrahl bis zur Million | ab 10 Jahren |
| Brüche vergleichen | Gleiche Teile: mehr Teile sind mehr. Gleich viele Teile: kleinere Teile sind weniger. Verschiedene Brüche können gleich groß sein | zwei gleich lange Streifen | Zahlenstrahl von 0 bis 1 | ab 10 Jahren |
| Zehntel | Ein Ganzes hat zehn Zehntel, 1,3 sind 13 Zehntel | Streifen aus zehn Teilen | Zahlenstrahl von 0 bis 3 | ab 10 Jahren |
| Hundertstel | Ein Zehntel hat zehn Hundertstel, die Stelle hinter dem Komma entscheidet: 0,4 ist mehr als 0,34 | Hunderterquadrat | zwei Quadrate zum Vergleichen, vergrößerter Zahlenstrahl | ab 10 Jahren |
| Prozent | Prozent heißt von hundert, und 50 %, 25 %, 10 % sind einfache Teile einer Zahl | Doppelstreifen (oben Prozent, unten die Zahl) | Hunderterquadrat, Streifen aus gleichen Teilen | ab 11 Jahren |
| Runden | Runden heißt, zum nächsten Zehner oder Hunderter zu gehen, ab der Mitte nach vorn | Hügel zwischen zwei Nachbarn | gerader Zahlenstrahl | ab 9 Jahren |
| Volumen | Ein Quader besteht aus gleichen Schichten: Länge mal Breite mal Höhe | Quader aus Würfeln | die Schichten einzeln | ab 11 Jahren |
| Brüche erweitern | Feiner schneiden ändert den Bruch nicht: 1/2 = 2/4 = 3/6 | zwei Streifen, der untere feiner geschnitten | Zahlenstrahl mit langen und kurzen Strichen | ab 10 Jahren |
| Die Kraft der Fünf | Die Zahlen von 6 bis 10 sind fünf und etwas | Perlenkette mit fünf blauen und fünf gelben Perlen | zwei Würfel | ab 6 Jahren |
| Muster | Eine Zahlenfolge hat eine Regel: immer derselbe Schritt | Treppe aus vier Türmen | Sprünge am Zahlenstrahl | ab 7 Jahren |
| Unter null | Die Zahlen gehen unter null weiter, 3 − 5 = −2 | senkrechter Zahlenstrahl mit Wasser unter der Null | waagerechter Zahlenstrahl | ab 11 Jahren |
| Waage | Eine Kiste versteckt eine Zahl, beide Seiten sind gleich schwer | Waage mit Kisten und Steinen | zwei gleich lange Streifen | ab 11 Jahren |
| Verhältnis | Eine Mischung aus gleichen Gruppen: 2 : 3 = 6 : 9 | Kästen mit blauen und gelben Punkten | Tabelle mit zwei Zeilen | ab 11 Jahren |
| Winkel | Ein Winkel ist eine Drehung. Zwei Winkel ergänzen sich zu 90°, 180° oder 360° | Scheibe mit Zeiger | Ecke, Gerade und Kreis, in zwei Winkel geteilt | ab 11 Jahren |
| Muster aus Farben und Formen | Eine Gruppe wiederholt sich immer gleich, aus Formen oder aus Zahlen | Kette aus Perlen | jede Gruppe in einer eigenen Reihe | ab 6 Jahren |
| Formen erkennen | Eine Form erkennt man an Ecken und Seiten, nicht an Größe oder Lage | gefüllte Form | dieselbe Form aus Stäben | ab 6 Jahren |
| Säulen ablesen | Die Höhe einer Säule ist eine Zahl, die Leiter sagt, was ein Strich zählt | gestapelte Dinge | glatte Säulen mit Leiter | ab 8 Jahren |
| Wachsende Folgen | Der Schritt hat selbst eine Regel: Er wächst, oder die Zahl verdoppelt sich | Treppe, das Neue ist gelb | immer weitere Sprünge am Zahlenstrahl | ab 9 Jahren |
| Bruchteil einer Menge | 3/4 von 12: in vier gleiche Teile teilen, drei davon nehmen | Punkte in gleichen Kästen | Streifen mit Klammern | ab 9 Jahren |
| Brüche addieren und abziehen | Nur gleich große Teile lassen sich zusammenzählen | zwei Stücke und ein Streifen zum Messen | Sprünge von 0 bis 1 | ab 10 Jahren |
| Plus und Minus mit Komma | Zehntel mit Zehnteln, zehn davon sind ein Ganzes | Streifen aus zehn Teilen | Sprünge am Zahlenstrahl | ab 10 Jahren |
| Teilen mit Rest | Nicht alles geht auf, der Rest ist kleiner als eine Gruppe | Punkte in Gruppen | gleiche Sprünge am Zahlenstrahl | ab 9 Jahren |
| Punkt vor Strich | Reihen bleiben zusammen, deshalb mal vor plus | einzelne Punkte und Reihen | Sprünge am Zahlenstrahl | ab 10 Jahren |
| Durchschnitt | Alle Türme gleich hoch machen, ohne etwas dazuzulegen | Türme aus Bausteinen | Punkte am Zahlenstrahl mit Stütze | ab 11 Jahren |
| Liter und Kilogramm | Tausend kleine sind ein großes | Krüge mit Strichen | Waage mit Blöcken und Gewichten | ab 9 Jahren |
| Körper und Netze | Ein Körper besteht aus Flächen, aufgeklappt sind sie sein Netz | Körper in Schrägansicht | Netz | ab 9 Jahren |
| Teiler und Primzahlen | Teiler sind die Seiten aller Rechtecke einer Zahl | Rechtecke aus Kästchen | Teiler in einer Reihe mit Bögen | ab 10 Jahren |
| Fläche vom Dreieck | Ein Dreieck ist halb so groß wie sein Rechteck | Dreieck im Kästchengitter | zwei gleiche Dreiecke | ab 11 Jahren |
| Drehen und Schieben | Nur die Lage ändert sich, nicht die Figur | Muster auf Kästchen | runde Scheibe | ab 9 Jahren |
| Schriftlich mal mit zwei Stellen | Mal 14 ist mal 10 und mal 4 | Rechteck aus vier Teilen | untereinander in zwei Zeilen | ab 10 Jahren |
| Zufall | Die Chance ist ein Bruch: was man will von allem, was kommen kann | Beutel mit Kugeln | Glücksrad | ab 11 Jahren |
| Winkel im Dreieck | Drei Winkel sind zusammen eine Gerade | Dreieck mit farbigen Ecken | Ecken an einer Geraden | ab 11 Jahren |
| Vierecke sortieren | Eigenschaften statt Aussehen | Viereck auf Kästchenpapier | drei Vierecke zur Wahl | ab 10 Jahren |
| Spiegelachsen | Beim Falten passt alles aufeinander | Figur falten | Muster aus neun Feldern | ab 10 Jahren |
| Möglichkeiten zählen | Geordnet zählen ist Malnehmen | Linien verbinden Hüte und Hemden | Tabelle | ab 10 Jahren |
| Dreiecke sortieren | Nach Seiten und nach dem größten Winkel | Dreieck | Seiten als Stäbe, Winkel an der rechten Ecke | ab 11 Jahren |
| Koordinaten | Zwei Zahlen sagen, wo ein Punkt liegt: erst nach rechts, dann nach oben | Gitter mit Punkt | Gitter mit Pfeil | ab 11 Jahren |

Die Welt ist eine Karte zum Schieben: jeder Ort ein Baum an einem Weg (Entscheidungen 4 und 8), mit
einem Schild, das sein Hauptbild zeigt (Entscheidung 64). Jedes Kind hat ein
Profil mit Name und Alter, und das Spiel passt sich mit den gespeicherten Spieldaten an (Entscheidungen 8 und 9).
Jede Aufgabenart steht in einfachen Worten in [aufgaben.md](aufgaben.md).

## Geplante Orte

Das ganze Spiel wird gebaut (Entscheidung 10). Die Liste ist ein Plan und kann sich ändern. Jeder Ort ist eine Idee
mit einem Hauptbild.

| Alter | Orte |
| --- | --- |
| – | Alle Orte dieser Liste sind gebaut (Entscheidungen 55 und 67 bis 88). Neue Ideen kommen hier dazu. |

Danach: der Begleiter, der schlüpft, die eigene Lichtung.

Die Ansicht für Eltern ist gebaut: Die Elternseite zeigt je Kind, was geschafft ist, woran es spielt und was ihm gerade
schwerfällt. Dort lässt sich auch das Alter ändern (Entscheidung 103).

## Reihenfolge

1. **Pilot ohne Wörter:** drei Ideen durch alle vier Phasen: Ergänzen zur 10, Zehner und Einer, Malnehmen als Reihen.
   Dazu freies Spiel mit dem Bild, die stumme Vorführung, Ziehen als Eingabe, Bildhilfen, der Knopf mit dem Auge,
   ein Bildschirm, der in der ersten Minute die Zeichen des Spiels lehrt, der Begleiter und ein erstes Stück Wald.
2. **Die Waldwelt:** Die Karte wird der Startbildschirm.
3. **Alle gebauten Aufgabenarten** bekommen ihr Hauptbild und die vier Phasen. Danach wird das Spiel mit Text abgelöst.
4. **11 und 12 Jahre:** die neuen Aufgabenarten.
5. **Drei Fassungen** statt Einstellungen je Land: Deutsch, Englisch, Nepali (Entscheidung 56). Gebaut.

## Prüfung mit Kindern

**Gemacht und bestanden** (Auskunft des Auftraggebers vom 31.12.2026, Entscheidung 105). Für Neues gilt der Maßstab weiter:

Kinder entscheiden, vom ersten Entwurf an. Vor jedem Bild wird ein Ort als rohes Spielzeug mit einfachen Formen
gebaut. Fünf bis acht Kinder von 6 bis 8 Jahren spielen, niemand erklärt etwas. Der Pilot besteht, wenn die meisten

- am nächsten Tag wieder spielen wollen,
- ihren ersten Besuch allein schaffen und
- eine Aufgabe lösen, die sie nie geübt haben, in einem anderen Bild. Das ist der Nachweis für Verstehen.

Ein Schritt, der nicht besteht, wird neu entworfen, bevor der nächste gebaut wird.

## Verhältnis zu primary-math

- Das Spiel mit Text in [primary-math](https://github.com/ahaluma/primary-math) läuft weiter, bis dieses Spiel dieselben
  Ideen abdeckt. Seine Regel „Wörter wie im Schulheft haben Vorrang“ gilt hier nicht.
- Übernommen wird von dort das Modell (Aufgabenwald, Front, Rückschritt, gekonnt) und, was die Bilder zeigen. Nicht
  übernommen werden Sätze: Anweisungen, Hilfen und Kataloge in Sprachen.
- Die Phasen Spielen, Entdecken und Verbinden müssen für jede Idee von Hand entworfen werden. Der Erzeuger dort liefert
  nur Fragen mit Antworten. Das ist die größte neue Arbeit.
