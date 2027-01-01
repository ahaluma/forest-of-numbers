# Entscheidungen

Jede Entscheidung steht hier mit Datum, sobald sie gefallen ist: was entschieden wurde und warum, kurz. Das Konzept
steht in [konzept.md](konzept.md), der Aufbau in [technik.md](technik.md). Eine spätere Entscheidung, die eine frühere
ändert, steht bei der früheren in Klammern.

Die ersten beiden Entscheidungen sind im Repository [primary-math](https://github.com/ahaluma/primary-math) gefallen,
dort als Entscheidungen 121 und 122 in `docs/entscheidungen.md`. Sie stehen hier mit ihrem Inhalt, damit dieses
Repository für sich lesbar ist.

## 28. Dezember 2026

1. **Ziel ist ein einziges Spiel ohne Wörter für Kinder von 6 bis 12 Jahren weltweit: Forest of Numbers.** Es lehrt
   mathematische Ideen mit Bildern und ist keine Aufgabensammlung. (primary-math 121) → [konzept.md](konzept.md)
   - **Eine Fassung ohne Wörter**, kein Modus neben einem Spiel mit Text. In der Ansicht des Kindes stehen nur Zahlen
     und Zeichen. Text hat später nur die Elternseite.
   - **Verstehen zuerst:** Jeder Ort ist eine Idee in vier Phasen (Spielen, Entdecken, Verbinden, Anwenden). Nur
     Anwenden zählt für „gekonnt“. Jede Rechnung lässt sich als Bild öffnen, ein Fehler wird im Bild gezeigt.
   - **Die Welt ist ein Wald, der wächst.** Aufgabenart, Stufe, Kante und Front des Aufgabenwalds werden Ort,
     Wachstum, Weg und leuchtende Orte. Keine Punkte, Münzen, Leben, Ranglisten oder Serien.
   - **Kinder müssen es lieben.** Das wird geprüft wie das Lernen: Der Pilot besteht nur, wenn die meisten Kinder am
     nächsten Tag wieder spielen wollen.
   - **Start nach Alter statt nach Klasse.** Eine Sprungprüfung gibt es nicht.
   - **11 und 12 Jahre:** Die Themen wählen wir selbst (Brüche, Dezimalzahlen, negative Zahlen, Verhältnis und
     Prozent, Unbekannte, Winkel, Koordinaten, Volumen) und gleichen sie später mit einem Lehrplan ab.
   - **Web-App, die vollständig auf dem Gerät läuft.** Kein App-Store, kein Server, kein Konto.
   - Zuerst ein Pilot mit drei Ideen: Ergänzen zur 10, Zehner und Einer, Malnehmen als Reihen.

2. **Der erste Ort ist gebaut, als rohes Spielzeug mit einfachen Formen: „Ergänzen zur 10“.** So lässt sich mit Kindern
   prüfen, ob das Spielen Freude macht, bevor Bilder gezeichnet und weitere Orte gebaut werden. (primary-math 122)
   → `src/orte/zehn.mjs`, `app/spiel.mjs`
   - **Vier Phasen:** Spielen (Zehnerfeld frei antippen, daneben zählen zwei Zahlen mit: belegt und frei; weiter geht
     es, wenn das Feld zweimal voll war), Entdecken (die Hand macht ein Beispiel vor, dann 5 Rätsel: Welches Bündel
     Punkte macht die 10 voll?), Verbinden (6 Rätsel: zweimal die Brücke aus 10 Brettern, zweimal Bild mit Rechnung
     und Ziffern zur Auswahl, zweimal nur die Rechnung mit Ziffernblock), Anwenden (10 Rechnungen in den Formen
     7 + ☐ = 10, ☐ + 7 = 10 und 10 − 7 = ☐).
   - **Kein Kreuz, das Bild spielt die Antwort aus:** Zu wenig lässt Plätze leer (im Feld gestrichelt, an der Brücke
     fällt das Wesen ins Wasser), zu viel passt nicht hinein (Punkte fallen herunter, Bretter liegen im Weg). Nach zwei
     falschen Versuchen zeigt die Hand die Lösung.
   - **Das Auge** öffnet eine Rechnung als Bild. Das zählt als Hilfe.
   - **Nur Anwenden zählt,** mit der Regel der Station aus dem Aufgabenwald (8 ohne Hilfe, 9 richtig): „ohne“ ist der
     erste Versuch ohne Auge, „mit“ selbst gelöst mit Auge oder im zweiten Versuch, „falsch“ von der Hand gezeigt.
   - **Der Ort ist ein Baum,** der mit jeder geschafften Phase wächst und nie schrumpft. Nach bestandenem Anwenden
     trägt er 10 Früchte. Danach bleiben Anwenden und das freie Spiel offen.
   - **Vorläufig für sich:** Der Ort speichert nur, wie weit der Baum gewachsen ist (`forest-of-numbers-zehn`), ohne
     Profil und ohne Lernstand.
   - **Vorläufig getippt statt gezogen,** weil Tippen auf jedem Gerät sicher geht. Ziehen kommt mit den echten Bildern.
   - **Noch nicht gebaut:** der Bildschirm, der in der ersten Minute die Zeichen lehrt, der Begleiter, der schlüpft,
     die Lichtung, Ton, die Rückkehr zum Bild nach einem nicht bestandenen Anwenden, die Orte „Zehner und Einer“ und
     „Malnehmen als Reihen“.

3. **Forest of Numbers bekommt ein eigenes Repository und wird hier weiterentwickelt.** Das Spiel ist ein neues
   Produkt mit eigenen Regeln (keine Wörter) und soll nicht an das Spiel mit Text gebunden sein.
   → [technik.md](technik.md)
   - **Eigenständig:** Dieses Repository braucht primary-math nicht. Übernommen sind nur der Zufall mit Startwert
     (`src/zufall.mjs`) und die Regel, wann eine Station bestanden ist (`src/regeln.mjs`).
   - **Der Aufgabenwald bleibt vorerst in primary-math.** Er wird hierher übernommen, sobald die Orte mit dem
     Lernstand verbunden werden. Bis dahin entscheidet jeder Ort für sich.
   - **Dieselbe Bauweise:** JavaScript ohne Abhängigkeiten und ohne Bauschritt, Tests mit `node:test`, installierbar
     und offline über Manifest und Service Worker, alles auf dem Gerät.
   - **Eigene Namen im Gerät:** Speicher `forest-of-numbers-zehn`, Vorrat des Service Workers `forest-of-numbers-…`.
     Der Stand aus dem Spielzeug unter primary-math wird nicht mitgenommen, es war nur ein Baum.
   - **Die Seite hat keine Sprache** (`lang="und"`), und ein Test prüft, dass die Ansicht des Kindes keine Wörter zeigt.

4. **Der zweite Ort ist „Zehner und Einer“, und das Spiel beginnt in einer Welt mit beiden Orten.** Die Idee: Zehn
   Einzelne sind ein Zehner, und eine Zahl bis 99 besteht aus Zehnern und Einern.
   → [konzept.md](konzept.md), [technik.md](technik.md)
   - **Hauptbild: Würfel und Stangen.** Zehn Würfel rasten zu einer Stange ein. Das zweite Bild sind Zehnerfelder:
     Ein volles Feld ist ein Zehner. So kennt das Kind das zweite Bild schon vom ersten Ort.
   - **Spielen:** Mit + und − Würfel legen und wegnehmen. Der zehnte Würfel rastet zur Stange ein, mit − bricht eine
     Stange wieder auf. Drei Zahlen zählen mit: Stangen, Würfel, die Zahl. Nach zwei Stangen geht es weiter.
   - **Entdecken:** Lose Würfel liegen in Zehnerreihen. Welches Bild aus Stangen und Würfeln ist dieselbe Menge?
     Nach der Antwort rasten die Reihen ein. Erst Zahlen von 11 bis 19, dann bis 39.
   - **Verbinden:** dieselbe Frage mit Zehnerfeldern, dann die Zahl zum Bild mit der Rechnung 20 + 9 = ☐, dann die
     Rechnung allein, auch als 70 + ☐ = 79. Unter den falschen Antworten ist immer der Zahlendreher (92 statt 29).
   - **Anwenden:** 10 Rechnungen in den Formen Z + E = ☐, Z + ☐ = Zahl und ☐ + E = Zahl, ohne glatte Zehner.
   - **Eine falsche Antwort im Bild:** Was der Antwort fehlt, wird im Bild leer und rot gestrichelt. Was sie zu viel
     hat, liegt rot daneben und fällt herunter.
   - **Die Welt:** Der Startbildschirm zeigt jeden Ort als seinen Baum, dazwischen einen Weg. Der zweite Ort öffnet
     sich, sobald am ersten Entdecken und Verbinden geschafft sind (Baum auf Stufe 3). Das Anwenden muss dafür nicht
     bestanden sein, damit kein Kind an zehn Rechnungen hängen bleibt. Öffnet sich ein Weg, lockt der Pfeil zur Welt.
   - **Gemeinsames für alle Orte:** Phasen, Versuche, Wertung und Stand stehen in `src/ort.mjs`, die Wege in
     `src/welt.mjs`. Die Oberfläche ist geteilt in Bausteine, Rätsel und je eine Datei pro Ort.
   - **Für Tests:** `?offen` hinter der Adresse öffnet alle Orte.
   - **Vorläufig:** + und − stehen als Zeichen auf den Knöpfen des freien Spiels, weiter getippt statt gezogen.

5. **Der dritte Ort ist „Malnehmen als Reihen“.** Die Idee: Gleiche Reihen kann man malnehmen. 3 Reihen mit je 4
   sind 4 + 4 + 4, und das schreibt man 3 × 4. Damit ist der Pilot aus drei Ideen gebaut (1).
   → [konzept.md](konzept.md), [technik.md](technik.md)
   - **Hauptbild: das Punktefeld** aus gleichen Reihen, jede Reihe mit einem Band hinterlegt. Das zweite Bild ist der
     Zahlenstrahl bis 25 mit gleichen Sprüngen.
   - **3 × 4 heißt 3 Reihen mit je 4.** Die erste Zahl zählt die Reihen, die zweite die Punkte je Reihe.
   - **Spielen:** Mit vier Knöpfen ein Feld bauen: eine Reihe dazu oder weg, ein Punkt je Reihe dazu oder weg, bis
     5 Reihen mit je 10. Die Rechnung zählt mit (3 × 4 = 12). Nach fünf verschiedenen Feldern geht es weiter.
   - **Entdecken:** Ein Feld und die Plusrechnung 4 + 4 + 4 = ☐, drei Zahlen zur Wahl. Erst zwei Reihen, dann drei
     und vier. Das Malzeichen kommt hier noch nicht vor.
   - **Verbinden:** dasselbe Feld mit dem neuen Zeichen (3 × 4 = ☐), dann als Sprünge am Zahlenstrahl, dann die
     Rechnung allein. Unter den falschen Antworten ist immer r + s (7 statt 12), der häufigste Fehler.
   - **Anwenden:** 10 Malrechnungen mit 2 bis 5 Reihen und je 2, 3, 4, 5 oder 10. Die 10 kennt das Kind vom Zehner.
   - **Eine falsche Antwort im Bild:** Fehlen der Antwort Punkte, werden die letzten Punkte des Feldes leer. Hat sie
     zu viele, liegen sie als weitere Reihe darunter und fallen herunter. Am Zahlenstrahl steht die Antwort als Zahl
     an ihrer Stelle, neben dem Punkt, an dem der letzte Sprung landet.
   - **Der Weg:** Der Ort öffnet sich, wenn bei „Zehner und Einer“ drei Phasen geschafft sind, weil die Ergebnisse
     bis 50 gehen.
   - **Vorläufig:** Die Welt zeigt die drei Bäume klein in einer Reihe. Eine richtige Karte kommt mit der Waldwelt.
     Tauschaufgaben (3 × 4 und 4 × 3) und die fehlende Zahl (3 × ☐ = 12) kommen später als eigene Ideen.

6. **Das Spiel ist öffentlich und läuft über GitHub Pages** unter <https://ahaluma.github.io/forest-of-numbers/>. Das
   Repository ist seit dem 28. Dezember 2026 öffentlich. Veröffentlicht wird der Zweig `main`.
   - **primary-math bleibt, wie es ist.** Dort wird nichts mehr geändert, auch das Spielzeug unter `wald.html` bleibt
     stehen. Entwickelt wird nur noch hier.

7. **Jede Aufgabenart wird in einfachen Worten beschrieben, in [aufgaben.md](aufgaben.md).** Für jeden Ort steht
   dort: was das Kind lernen soll, was es vorher können muss, die Bilder, der Ablauf in den vier Phasen mit
   Beispielen, die Schwierigkeitsstufen, typische Fehler und was das Bild dazu zeigt, und was noch fehlt. Kein Code.
   - **Regel für die Zukunft:** Ein neuer oder geänderter Ort wird im selben Commit dort nachgetragen.
   - **Ein Test prüft das** (`test/doku.test.mjs`): Jeder Ort aus `src/welt.mjs` hat seinen Abschnitt mit allen
     Überschriften.

8. **Jedes Kind hat ein Profil mit Name und Alter. Mehrere Kinder spielen an einem Gerät.**
   → [technik.md](technik.md), [konzept.md](konzept.md)
   - **Ein Profil** ist ein Wesen in einer von sechs Farben, ein Name (höchstens 12 Zeichen, jede Schrift) und ein
     Alter von 6 bis 12. Höchstens acht Kinder je Gerät. Das Wesen in dieser Farbe begleitet das Kind durch alle Orte.
   - **Der Name ist die eine Stelle mit Buchstaben** in der Ansicht des Kindes. Er ist kein Text des Spiels, das Kind
     tippt ihn selbst. Alles andere bleibt ohne Wörter: Farben und Alter wählt man durch Tippen.
   - **Wer spielt?** Gibt es ein Kind, öffnet sich gleich seine Welt. Gibt es mehrere, fragt das Spiel zuerst. Der
     Knopf mit dem Wesen oben in der Welt wechselt das Kind.
   - **Entfernen in zwei Schritten:** erst der Eimer, dann das Kind, dann noch einmal der rote Eimer. So löscht
     niemand aus Versehen.
   - **Start nach Alter, ohne Test:** Jeder Ort hat ein Alter, zu dem er passt. Was zum Alter des Kindes passt oder
     früher liegt, ist von Anfang an offen. Das Spiel lockt an den Ort, der zum Alter passt. Für jüngere Kinder
     öffnen sich spätere Orte weiter über die Wege.
   - **Die Welt ist eine Karte zum Schieben.** Die Orte liegen abwechselnd links und rechts an einem Weg. Die Karte
     ist so lang wie nötig und fasst beliebig viele Orte.
   - **Alter Stand:** Wer vor den Profilen gespielt hat, findet seinen Stand beim ersten Kind wieder, das angelegt
     wird.

9. **Das Spiel speichert die Spieldaten jedes Kindes auf dem Gerät und passt sich damit an.**
   → [technik.md](technik.md), [aufgaben.md](aufgaben.md)
   - **Was gespeichert wird:** je Ort, wie weit der Baum gewachsen ist, welche Rechnungen dem Kind schwerfallen, und
     ob das letzte Anwenden nicht bestanden war. Dazu ein Verlauf der letzten 200 Runden: Tag, Ort, Phase und wie
     viele Antworten ohne Hilfe, mit Hilfe und falsch waren. Nichts verlässt das Gerät.
   - **Anpassung 1: Was schwerfällt, kommt wieder.** Eine Rechnung, die im Anwenden nicht ohne Hilfe gelöst wurde,
     gilt als schwer. In jeder neuen Runde Anwenden ersetzen bis zu drei schwere Rechnungen andere. Dreimal ohne
     Hilfe gelöst, und sie gilt nicht mehr als schwer.
   - **Anpassung 2: Zurück zum Bild.** Nach einem nicht bestandenen Anwenden führt der nächste Schritt zuerst noch
     einmal durch Verbinden, also zurück zum Bild. Danach kommt wieder Anwenden. Der Baum schrumpft dabei nicht.
   - **Anpassung 3: Start nach Alter** (Entscheidung 8).
   - **Später:** Nachprüfung nach 30 Tagen und eine Ansicht für Eltern nutzen denselben Verlauf.

10. **Das ganze Spiel wird gebaut, ohne auf die Prüfung mit Kindern zu warten.** Reihenfolge: Profile und Karte
    (8, 9), dann die Orte für 6 bis 8 Jahre, für 8 bis 10 Jahre, für 11 und 12 Jahre, dann Begleiter, Lichtung, Ton
    und Einstellungen je Land. Die Liste der Orte steht in [konzept.md](konzept.md). Das Risiko ist bekannt: Zeigt
    sich mit Kindern, dass die Art zu spielen nicht trägt, muss mehr umgebaut werden.
    - **Offline auf Android und iOS:** Das Spiel läuft im Browser und über „Zum Startbildschirm“ als App, ohne Netz.
      Auf dem iPhone und iPad sollte es zum Startbildschirm hinzugefügt werden: Safari kann die Daten einer Seite
      löschen, die länger nicht besucht wurde. Für eine Seite auf dem Startbildschirm gilt das nicht.

11. **Zwei weitere Orte ab 6 Jahren: „Plus und Minus bis 10“ und „Verdoppeln und Halbieren“.**
    → [aufgaben.md](aufgaben.md)
    - **Plus und Minus:** Hauptbild ist das Zehnerfeld in zwei Farben (dazu) und mit durchgestrichenen Punkten (weg),
      zweites Bild der Zahlenstrahl von 0 bis 10 mit Schritten vor und zurück. Unter den falschen Antworten ist das
      Ergebnis der anderen Rechenart.
    - **Verdoppeln und Halbieren:** Hauptbild ist der Spiegel, zweites Bild sind zwei gleich hohe Türme. Halbieren
      steht als ☐ + ☐ = 8: Eine Rechnung kann jetzt zwei Felder haben, in beiden steht dieselbe Zahl.
    - **Reihenfolge auf der Karte:** Ergänzen zur 10, Plus und Minus, Verdoppeln, Zehner und Einer, Malnehmen.

12. **Ein geschlossener Ort zeigt, wie er sich öffnet.** Auslöser: Beim ersten Ausprobieren war nicht zu erkennen,
    warum der zweite und dritte Ort zu sind und wie man sie öffnet.
    - **Schloss und drei Punkte** auf dem geschlossenen Ort: So viele der drei nötigen Phasen sind am Ort davor
      geschafft.
    - **Ein Tipp auf den geschlossenen Ort** lässt ihn wackeln, dann zeigt die Hand auf den Ort davor.
    - Mit dem Alter im Profil (8) sind die Orte, die zum Alter passen, ohnehin offen.

13. **Zwei weitere Orte: „Vergleichen“ (ab 6) und „Über den Zehner“ (ab 7).** → [aufgaben.md](aufgaben.md)
    - **Vergleichen:** Hauptbild sind zwei Reihen, Paar für Paar verbunden, zweites Bild zwei Stellen am Zahlenstrahl
      bis 20. Die Antwort ist eines der drei Zeichen <, = und >, auch im Anwenden. Die erste Zahl ist immer blau, die
      zweite gelb.
    - **Über den Zehner:** Hauptbild ist das Zwanzigerfeld, in dem die gelben Punkte erst die obere Reihe füllen,
      zweites Bild der Zahlenstrahl bis 20 mit zwei beschrifteten Sprüngen über die 10. Plus und Minus.
    - **Reihenfolge auf der Karte:** Ergänzen zur 10, Plus und Minus, Verdoppeln, Vergleichen, Zehner und Einer, Über
      den Zehner, Malnehmen.

14. **Das Kind sieht immer, dass es vorangeht.** Auslöser: Beim Ausprobieren war nicht zu erkennen, ob im Spiel etwas
    weitergeht. → [aufgaben.md](aufgaben.md)
    - **Freies Spiel:** Oben stehen so viele gestrichelte Punkte, wie es zu entdecken gibt. Jede Entdeckung füllt
      einen. Vorher erschien der Knopf zum Weitergehen ohne Ankündigung.
    - **Rätsel:** Die Punkte oben sind größer, der gerade geschaffte springt auf.
    - **Am Ort:** eine Leiste mit den vier Phasen (Haken für geschafft, gelber Rand für die nächste) und Funken, wenn
      der Baum wächst.
    - **Karte:** vier kleine Punkte unter jedem offenen Ort.
15. **Ort „Teilen als Verteilen“** (28.12.2026): Der achte Ort, ab 8 Jahren, nach „Malnehmen als Reihen“. Teilen
    heißt gerecht verteilen. Hauptbild sind Teller mit gleich vielen Punkten, zweites Bild das Punktefeld vom
    Malnehmen. Im freien Spiel wählt das Kind Punkte und Teller, das Spiel verteilt, und was nicht aufgeht, bleibt
    rot übrig. In den Rätseln gehen alle Rechnungen auf. Eine falsche Antwort wird ausgeteilt: Entweder bleiben
    Punkte übrig oder die letzten Teller gehen leer aus. Entdecken nutzt höchstens drei Teller, weil mehr gleiche
    Felder nicht in eine Zeile passen. → [aufgaben.md](aufgaben.md)
16. **Ort „Im Hunderterfeld“** (28.12.2026): Der neunte Ort, ab 7 Jahren, nach „Über den Zehner“. Zur Seite ist
    einer mehr oder weniger, nach unten oder oben zehn. Hauptbild ist das Hunderterfeld mit allen Zahlen, zweites
    Bild sind Stangen und Würfel. Das freie Spiel hat hier zum ersten Mal Ziele: Das Kind geht mit +1, −1, +10 und
    −10 zu fünf gelben Kästchen. Angewendet werden nur Zehnerschritte (47 + 10, 63 − 20). Die Verwechslung von
    Einer und Zehner steht immer unter den falschen Angeboten. → [aufgaben.md](aufgaben.md)
17. **Ort „Plus und Minus bis 100“** (28.12.2026): Der zehnte Ort, ab 7 Jahren, nach „Im Hunderterfeld“.
    Zweistellig rechnen in zwei Schritten, erst die Zehner, dann die Einer. Hauptbild sind Stangen und Würfel (blau
    und gelb, bei minus durchgestrichen), zweites Bild der Zahlenstrahl bis 100 mit zwei Sprüngen. Der Ort bleibt
    ohne Übertrag, der Übertrag bekommt später einen eigenen Ort. Eine falsche Antwort liegt als rote Stangen und
    Würfel unter der Rechnung, damit das Kind vergleichen kann. → [aufgaben.md](aufgaben.md)
18. **Elternseite** (28.12.2026): `eltern.html` ist die einzige Seite mit Text, in Deutsch, Englisch und Nepali.
    Ihr Kern ist eine Idee des Auftraggebers: Viele Eltern können rechnen, ohne zu wissen, warum es stimmt. Weil
    das Spiel jede Idee als Bild zeigt, sehen Eltern beim Zusehen das Warum mit. Dazu kurz, wie das Spiel lehrt,
    was Eltern tun können und dass alle Daten auf dem Gerät bleiben. Das Spiel selbst ändert sich nicht und
    verlinkt die Seite nicht, sie ist unter ihrer Adresse erreichbar und läuft offline. Die Sprache folgt dem
    Gerät und lässt sich umschalten. Der nepalische Text ist noch nicht von einer Muttersprachlerin geprüft.
19. **Zahlen stehen oben** (28.12.2026): Der Auftraggeber hat am Handy gespielt: Am ersten Ort standen die
    mitzählenden Zahlen unter dem Zehnerfeld, und der Finger verdeckte sie beim Tippen. Regel für alle Orte und
    Bildschirme: Was sich beim Tippen ändert, steht über dem, was getippt wird. Im freien Spiel jedes Ortes stehen
    die Zähler jetzt direkt unter der Kopfzeile, über dem Bild. In den Rätseln steht die Rechnung schon über den
    Knöpfen und Tasten und bleibt dort. Ein Test prüft die Reihenfolge in jedem Ort.
20. **Ort „Das ganze Einmaleins“** (28.12.2026): Der elfte Ort, ab 8 Jahren, nach „Teilen als Verteilen“. Schwere
    Malaufgaben werden aus leichten hergeleitet: fünf Reihen und der Rest, 7 × 6 = 30 + 12. Hauptbild ist das
    geteilte Punktefeld (fünf Reihen blau, der Rest gelb, an jedem Teil seine Zahl), zweites Bild der Zahlenstrahl
    mit einem weiten und mehreren kurzen Sprüngen. Auswendiglernen unter Zeitdruck gibt es nicht. „Nur der blaue
    Teil“ steht immer unter den falschen Angeboten. → [aufgaben.md](aufgaben.md)
21. **Ort „Brüche als Teile“** (28.12.2026): Der zwölfte Ort und der erste ab 9 Jahren, nach „Teilen als
    Verteilen“. Ein Ganzes in gleiche Teile, die untere Zahl zählt alle Teile, die obere die gemeinten. Hauptbild
    ist der Streifen, zweites Bild der Kreis. Neu für alle Orte: Eine Rechnung kann einen Bruch mit Bruchstrich
    enthalten (ein Paar [oben, unten] in `zeile`), das Feld steht oben oder unten. Angewendet wird ohne Bild das
    Ergänzen zum Ganzen (3/5 + ☐/5 = 1), weil sich Abzählen ohne Bild nicht prüfen lässt. „Die weißen Teile
    gezählt“ steht immer unter den falschen Angeboten. → [aufgaben.md](aufgaben.md)
22. **Ort „Fläche“** (28.12.2026): Der dreizehnte Ort, ab 9 Jahren, nach „Das ganze Einmaleins“. Fläche ist die
    Zahl der Quadrate in einer Form, im Rechteck Breite mal Höhe. Hauptbild ist das Gitter aus Quadraten, auch mit
    fehlender Ecke, zweites Bild der Umriss mit Seitenlängen. Das Zeichen ▢ steht für „wie viele Quadrate?“.
    Angewendet werden Fläche und fehlende Seite (8 × ☐ = 48). Der Umfang bekommt einen eigenen Ort, damit dieser
    bei einer Idee bleibt. Die Suche nach neuen Rechtecken endet nach 500 Versuchen sicher. → [aufgaben.md](aufgaben.md)
23. **Plus und Minus dick und in der Farbe der Punkte** (28.12.2026): Der Auftraggeber fand die Zeichen auf den
    Knöpfen am Handy zu dünn. Plus und Minus sind jetzt auf allen Knöpfen dicker gezeichnet. Wo ein Knopfpaar
    Punkte einer Farbe ändert (blau oder gelb, bei „Vergleichen“ und „Über den Zehner“), hat das Zeichen dieselbe
    Farbe wie die Punkte und der Rand des Knopfes.
24. **Ort „Zehntel“** (28.12.2026): Der vierzehnte Ort und der erste ab 10 Jahren, nach „Brüche als Teile“. Ein
    Ganzes hat zehn Zehntel, 1,3 sind 13 Zehntel. Hauptbild sind Streifen aus zehn Teilen, zweites Bild der
    Zahlenstrahl von 0 bis 3. Das Zeichen zwischen Ganzen und Zehnteln (Komma oder Punkt) folgt der Sprache des
    Geräts, damit das Spiel überall die gewohnte Schreibweise zeigt. Eine Wahl von Hand kommt mit den Einstellungen
    je Land. In der Rechnung gilt auch ein Text mit Ziffern (1,3) als Zahl. → [aufgaben.md](aufgaben.md)
25. **Ort „Unter null“** (28.12.2026): Der fünfzehnte Ort und der erste ab 11 Jahren, nach „Zehntel“. Die Zahlen
    gehen unter null weiter. Hauptbild ist der Turm, ein senkrechter Zahlenstrahl von −10 bis 10 mit Wasser unter
    der Null, zweites Bild derselbe Zahlenstrahl waagerecht. Jede Rechnung geht durch die Null. Der Ziffernblock
    bekommt kein Minus: Bei Rechnungen nach unten steht es schon vor dem Feld (3 − 5 = −☐). Zahlen unter null
    stehen in Angeboten und im Feld mit dem Minuszeichen. → [aufgaben.md](aufgaben.md)
26. **Ort „Waage“** (28.12.2026): Der sechzehnte Ort, ab 11 Jahren, nach „Unter null“. Eine Kiste versteckt eine
    Zahl, die Waage steht gerade, wenn beide Seiten gleich schwer sind. Die Kiste sieht aus wie das Feld in der
    Rechnung, damit das Kind beide verbindet. Zweites Bild sind zwei gleich lange Streifen. Zwei Kisten enthalten
    immer dieselbe Zahl und stehen als ☐ + ☐ da, noch nicht als 2 × ☐ und ohne Buchstaben. Eine falsche Antwort
    liegt in der Kiste, und die Waage neigt sich. → [aufgaben.md](aufgaben.md)
27. **Ort „Umfang“** (28.12.2026): Der siebzehnte Ort, ab 9 Jahren, nach „Fläche“. Der Umfang ist der Weg außen
    herum, gezählt in Schritten von einer Quadratseite. Die Quadrate sind blass, der Weg ist dick, damit das Kind
    den Rand zählt und nicht das Innere. Formen mit fehlender Ecke zeigen, dass der Umfang gleich bleibt, auch wenn
    die Fläche kleiner wird. Im Rechteck steht die Rechnung als 5 + 3 + 5 + 3, noch nicht als 2 × (5 + 3).
    → [aufgaben.md](aufgaben.md)
28. **Üben: kurz, gemischt, verteilt** (28.12.2026): Beim Spielen von „Vergleichen“ zeigte sich: Zehn gleiche
    Rechnungen am Stück machen müde, erst recht ein Kind von sechs Jahren. Die Lernforschung sagt dazu drei Dinge:
    Wiederholen wirkt, wenn es über Tage verteilt ist und nicht an einem Stück geschieht (Cepeda u. a. 2006). Gemischte
    Aufgaben wirken besser als ein Block von einer Art, weil das Kind jedes Mal neu erkennen muss, welche Idee
    gefragt ist (Rohrer und Taylor 2007). Und wenige richtige Antworten hintereinander genügen als Zeichen, dass es
    sitzt. Daraus folgt für alle Orte:
    - **Anwenden endet früh.** Vier Rechnungen hintereinander beim ersten Versuch und ohne Bild beenden die Runde,
      sie ist bestanden. Spätestens nach zehn Rechnungen ist Schluss, dann gilt die alte Regel. Ist die Runde nicht
      mehr zu bestehen, endet sie auch früh und führt zurück zum Bild.
    - **Die gemischte Runde.** Ein ausgewachsener Ort ruht. Nach seiner Pause kommt er in einer gemischten Runde
      wieder: höchstens drei Orte, je zwei Aufgaben, abwechselnd. Auf der Karte lockt dann oben rechts ein Knopf mit
      einem Pfeil im Kreis. Ist kein Ort fällig, fehlt der Knopf: Das Spiel drängt nicht.
    - **Die Pausen wachsen.** Erst ein Tag, dann 3, 7, 21 und 60 Tage. Beide Aufgaben ohne Hilfe gelöst: Die
      nächste Pause ist länger. Sonst beginnt sie wieder bei einem Tag, und die Rechnung gilt als schwer.
    - Entdecken und Verbinden bleiben bei fünf und sechs Rätseln: Dort ist jedes Rätsel ein neuer Schritt und
      keine Wiederholung.
    Das ersetzt die geplante „Nachprüfung nach 30 Tagen“. → [konzept.md](konzept.md), [technik.md](technik.md)
29. **Regeln für jeden Ort in einem Dokument** (28.12.2026): Was an diesem Tag für alle Orte beschlossen wurde
    (ohne Wörter, vier Phasen, Zahlen oben, sichtbarer Fortschritt, dicke farbige Zeichen, kurzes, gemischtes und
    verteiltes Üben), steht jetzt als nummerierte Liste in [regeln.md](regeln.md). Sie gilt für jeden künftigen Ort.
    `test/regeln.test.mjs` prüft, was sich prüfen lässt, über alle Orte hinweg, auch über neue. Welche Regeln noch
    das Auge brauchen, steht am Ende der Liste.
30. **Ort „Hunderter“** (28.12.2026): Der achtzehnte Ort, ab 8 Jahren, nach „Plus und Minus bis 100“. Zehn Zehner
    sind ein Hunderter, jede Ziffer zählt an ihrer Stelle. Hauptbild sind Platten, Stangen und Würfel, zweites Bild
    die Stellentafel mit gleichen Plättchen in drei Spalten. Die Null bekommt eigene Rätsel (508, 310), weil dort
    die meisten Fehler liegen. Eine falsche Antwort wird Stelle für Stelle neben das Bild gestellt (3 ≠ 5) und
    nicht mit Platten ausgelegt, dafür reicht der Platz auf dem Handy nicht. → [aufgaben.md](aufgaben.md)
31. **Ort „Uhr“** (28.12.2026): Der neunzehnte Ort, ab 8 Jahren, nach „Malnehmen als Reihen“, weil die Minuten in
    Fünferschritten gezählt werden. Der große Zeiger zählt die Minuten rund um das Blatt, eine Runde sind 60. Der
    kleine Zeiger zeigt die Stunde und wandert dabei zur nächsten Zahl. Hauptbild ist das Zifferblatt mit zwölf
    Zahlen, zweites Bild die Stunde als gerades Band von 0 bis 60. Die Zeit steht als 3:15 da, ohne Wörter wie
    „Viertel nach“, und nur mit den Stunden 1 bis 12, weil das Zifferblatt keine anderen zeigt. Gerechnet wird
    innerhalb einer Stunde und bis zur vollen Stunde, in Schritten von 5 Minuten. → [aufgaben.md](aufgaben.md)
32. **Ort „Tausender“** (28.12.2026): Der zwanzigste Ort, ab 8 Jahren, nach „Hunderter“. Zehn Hunderter sind ein
    Tausender. Hauptbild sind Blöcke, Platten, Stangen und Würfel, zweites Bild die Stellentafel mit vier Spalten.
    Jede Rechnung hat genau eine Null in der Zahl und damit drei Teile (2000 + 300 + 5): Vier Teile passen nicht in
    eine Zeile auf dem Handy, und an der Null liegen die meisten Fehler. Zahlen mit vier Ziffern ohne Null gibt es
    nur mit Bild und ohne Rechnung. Für vierstellige Zahlen sind Zeile und Angebote kleiner geschrieben
    (`ziffern` ab 4 in `app/raetsel.mjs`). → [aufgaben.md](aufgaben.md)
33. **Ort „Über den Zehner bis 100“** (28.12.2026): Der einundzwanzigste Ort, ab 7 Jahren, nach „Plus und Minus bis
    100“. Zehn Einer werden ein neuer Zehner: Im Hauptbild stehen die Würfel in einer Säule, und sind es zehn,
    bekommt die Säule einen Rahmen. Zweites Bild ist ein Ausschnitt des Zahlenstrahls mit Sprüngen, die am Zehner
    anhalten (37 + 20, + 3, + 2). Minus gibt es nur am Zahlenstrahl: Eine Stange in zehn Würfel zu tauschen
    (entbündeln) wäre ein eigenes Bild und kommt später. Keine Rechnung dieses Ortes kommt auch in „Plus und Minus
    bis 100“ vor, ein Test prüft das. → [aufgaben.md](aufgaben.md)
34. **Jede Runde hat ihre volle Zahl an Aufgaben** (28.12.2026): Ein Durchlauf aller Orte mit je 20 000 Startwerten
    fand einen Fehler: Beim „ganzen Einmaleins“ hatte die Runde „Anwenden“ in 17 von 20 000 Fällen 9 statt 10
    Rechnungen. Behoben. Die Tests über alle Orte (`test/regeln.test.mjs`) prüfen jetzt 300 Startwerte statt 30,
    mit `GRUENDLICH=1` 3000. → [technik.md](technik.md)
35. **Ort „Brüche vergleichen“** (28.12.2026): Der zweiundzwanzigste Ort, ab 10 Jahren, nach „Brüche als Teile“.
    Hauptbild sind zwei gleich lange Streifen übereinander, zweites Bild zwei Stellen am Zahlenstrahl von 0 bis 1.
    Die Antwort ist eines der Zeichen <, = und >, wie bei „Vergleichen“. Vier Arten von Paaren: gleiche Teile,
    gleich viele Teile, gleich groß (1/2 = 2/4) und knapp daneben (3/4 und 5/8). Paare, bei denen kein Nenner das
    Vielfache des anderen ist (2/3 und 3/5), kommen nicht vor: Sie brauchen das Erweitern auf einen gemeinsamen
    Nenner, das ist ein eigener Ort. → [aufgaben.md](aufgaben.md)
36. **Ort „Hundertstel“** (28.12.2026): Der dreiundzwanzigste Ort, ab 10 Jahren, nach „Zehntel“. Hauptbild ist das
    Hunderterquadrat: Eine volle Spalte ist ein Zehntel, ein Kästchen ein Hundertstel. Dazu zwei Quadrate
    nebeneinander zum Vergleichen und ein Zahlenstrahl, der ein Zehntel vergrößert. Im Mittelpunkt stehen die
    Fehler mit der Null und der Länge: 0,04 ist nicht 0,4, 0,4 sind 40 Hundertstel, und 0,4 ist mehr als 0,34.
    Verglichen wird deshalb immer ein volles Zehntel mit einer Zahl, deren Ziffern täuschen. Zahlen über 1 kommen
    in diesem Ort nicht vor. → [aufgaben.md](aufgaben.md)
37. **Ort „Prozent“** (28.12.2026): Der vierundzwanzigste Ort, ab 11 Jahren, nach „Hundertstel“. Prozent heißt „von hundert“. Der Ort beginnt am Hunderterquadrat aus
    „Hundertstel“ (34 % = 34/100 = 0,34), zeigt 50 %, 25 %, 20 % und 10 % als einen Teil von zwei, vier, fünf und
    zehn und rechnet dann am Doppelstreifen: oben Prozent, unten die Zahl. „25 % von 80“ steht als 25 % × 80 da,
    damit die Rechnung ohne Wort auskommt. Gerechnet wird nur mit 50 %, 25 %, 75 %, 10 %, 20 % und 30 % an Zahlen,
    bei denen das Ergebnis ganz ist. → [aufgaben.md](aufgaben.md)

38. **Wiederholen zählt in gespielten Runden, nicht in Tagen** (28.12.2026, ändert Entscheidung 28): Pausen von bis zu 60
    Tagen sind nicht realistisch: Kein Kind spielt eine Lern-App freiwillig so lange. Ein ausgewachsener Ort ruht
    jetzt 3, 6, 12, 24 und 48 Runden. Eine Runde ist jede gespielte Phase und jede gemischte Runde. Jedes Profil
    zählt seine Runden (`runden`), der Stand eines Ortes merkt sich die Runde seiner letzten Übung (`runde`). Wer
    viel spielt, wiederholt früher, und wer nur wenige Wochen spielt, erreicht trotzdem alle Stufen. Alte Stände
    mit einem Tag gelten als sofort fällig. Der Nachteil: Vergessen hängt an der Zeit, nicht an Runden. Nach einer
    langen Spielpause ist deshalb nichts von selbst fällig. → [regeln.md](regeln.md), [konzept.md](konzept.md)
39. **Ort „Runden“** (28.12.2026): Der fünfundzwanzigste Ort, ab 9 Jahren, nach „Hunderter“. Hauptbild ist ein
    Hügel zwischen zwei Nachbarn: Das Wesen rollt zu der Seite, auf der es steht. Die Kuppe liegt kurz vor der
    Mitte, damit die 5 sichtbar nach vorn rollt. Zweites Bild ist dieselbe Strecke als gerader Zahlenstrahl. Das
    Feld steht vor den Nullen (347 ≈ ☐0 oder 347 ≈ ☐00): So sagt die Rechnung ohne Wort, auf welche Stelle
    gerundet wird. Beim Hunderter gibt es immer eine Zahl zwischen 45 und 49, weil dort doppeltes Runden falsch
    endet. → [aufgaben.md](aufgaben.md)
40. **Ort „Volumen“** (28.12.2026): Der sechsundzwanzigste Ort, ab 11 Jahren, nach „Fläche“. Ein Quader besteht
    aus gleichen Schichten: Länge mal Breite ist eine Schicht, mal Höhe sind alle Würfel. Hauptbild ist der Quader
    aus Würfeln, schräg gesehen, jede zweite Schicht heller. Zweites Bild sind dieselben Schichten mit Luft
    dazwischen. Das Bild zählt Schicht für Schicht (6, 12, 18), damit auch die verdeckten Würfel mitzählen.
    Einheiten wie cm³ kommen nicht vor. → [aufgaben.md](aufgaben.md)
41. **Ort „Brüche erweitern“** (29.12.2026): Der siebenundzwanzigste Ort, ab 10 Jahren, nach „Brüche vergleichen“.
    Erweitern ist feiner schneiden: Oben liegt der Bruch als Streifen, darunter derselbe Streifen, jeder Teil in
    gleich viele kleinere geschnitten. Eine gestrichelte Linie zeigt, dass beide gleich weit reichen. Zweites Bild
    ist der Zahlenstrahl mit langen und kurzen Strichen. Kürzen ist dieselbe Rechnung rückwärts. Es bleibt bei
    höchstens zwölf Teilen, damit man sie zählen kann. → [aufgaben.md](aufgaben.md)
42. **Ort „Die Kraft der Fünf“** (29.12.2026): Der achtundzwanzigste Ort, ab 6 Jahren, nach „Ergänzen zur 10“. Die
    Zahlen von 6 bis 10 als fünf und etwas, damit das Kind nicht einzeln zählt. Hauptbild ist eine Perlenkette mit
    fünf blauen und fünf gelben Perlen, zweites Bild sind zwei Würfel. Blau ist in beiden Bildern die Fünf, Gelb
    der Rest. Auf ein kurzes Aufblitzen der Menge verzichtet der Ort, weil das Spiel keinen Zeitdruck kennt.
    → [aufgaben.md](aufgaben.md)
43. **Ort „Muster“** (29.12.2026): Der neunundzwanzigste Ort, ab 7 Jahren, nach „Im Hunderterfeld“. Zahlenfolgen
    mit festem Schritt, aufwärts und abwärts: fortsetzen, eine Lücke füllen, den Schritt nennen. Hauptbild ist eine
    Treppe aus vier Türmen, zweites Bild sind gleich weite Sprünge am Zahlenstrahl. In der Rechnung stehen die
    Zahlen mit Pfeilen (2 → 5 → 8 → ☐), weil nebeneinander stehende Ziffern sonst wie eine einzige Zahl aussehen.
    Folgen mit wachsendem Schritt und Muster aus Formen kommen nicht vor. → [aufgaben.md](aufgaben.md)
44. **Ort „Winkel“** (29.12.2026): Der dreißigste Ort, ab 11 Jahren, nach „Uhr“. Ein Winkel ist eine Drehung:
    Hauptbild ist eine Scheibe mit einem Strich alle 30°, an der ein Zeiger gegen den Uhrzeigersinn dreht. Zweites
    Bild sind Ecke, Gerade und Kreis, geteilt in zwei Winkel, die sich zu 90°, 180° oder 360° ergänzen. Das Anwenden
    sind Ergänzungsrechnungen wie 110° + ☐° = 180°, weil Lesen ohne Bild nicht geht. Gelesen werden nur Vielfache von
    30°, ergänzt werden Zehner. Die Hälfte kommt nicht vor, weil die Antwort dort schon in der Rechnung steht.
    Der Ort „Koordinaten“ ist zurückgestellt: Dort fehlt eine Rechnung ohne Bild für das Anwenden.
45. **Ort „Verhältnis“** (29.12.2026): Der einunddreißigste Ort, ab 11 Jahren, nach „Brüche erweitern“. Ein Verhältnis
    ist eine Mischung aus gleichen Gruppen: Hauptbild sind Kästen mit blauen und gelben Punkten, zweites Bild ist eine
    Tabelle mit zwei Zeilen. Geschrieben wird 2 : 3 = 6 : ☐. Das Zeichen : ist frei, weil das Spiel Teilen mit ÷
    schreibt. Jede Mischung ist gekürzt und nie 1 : 1. Der typische Fehler, dazuzählen statt malnehmen, ist immer
    unter den Angeboten.
46. **Ort „Tauschaufgaben“** (29.12.2026): Der zweiunddreißigste Ort, ab 8 Jahren, nach „Das ganze Einmaleins“.
    Hauptbild ist ein Punktefeld und daneben dasselbe Feld gedreht (3 × 4 = 4 × 3), zweites Bild sind zwei Streifen
    und darunter dieselben vertauscht (2 + 9 = 9 + 2). Gefragt wird die getauschte Zahl oder das Ergebnis. Beim
    Ergebnis mit Plus steht die kleine Zahl vorn, damit Tauschen hilft. Gleiche Zahlen kommen nicht vor. Dass Minus
    und Teilen sich nicht tauschen lassen, ist noch nicht enthalten.
47. **Ort „Schriftlich plus“** (29.12.2026): Der dreiunddreißigste Ort, ab 9 Jahren, nach „Hunderter“. Hauptbild ist
    eine Stellentafel mit blauen und gelben Plättchen, zweites Bild die Rechnung untereinander. Das Bild rechnet von
    rechts nach links vor und zeigt den Übertrag als grüne Eins. Die Summe bleibt bis 999, keine Zahl endet auf 0.
    Der vergessene Übertrag ist immer unter den Angeboten. Das Kind tippt das Ergebnis als ganze Zahl. Ziffer für
    Ziffer von rechts einzugeben wäre näher am Verfahren, braucht aber eine neue Eingabe und ist offen.
48. **Ort „Spielmünzen“** (29.12.2026): Der vierunddreißigste Ort, ab 8 Jahren, nach „Plus und Minus bis 100“. Die
    Münzen sind Spielmünzen ohne Währung (1, 2, 5, 10, 20, 50), damit das Spiel in jedem Land passt. Hauptbild sind
    die Münzen selbst, zweites Bild ist ein Streifen, in dem jede Münze so lang ist wie ihr Wert. Gefragt wird der
    Betrag (20 + 5 + 2 = ☐) oder was bis 10, 20, 50 oder 100 fehlt (65 + ☐ = 100). Der Fehler, Münzen zu zählen statt
    ihren Wert, ist immer unter den Angeboten.
49. **Ort „Längen“ und Einheitenzeichen** (29.12.2026): Der fünfunddreißigste Ort, ab 8 Jahren, nach „Hunderter“.
    Hauptbild ist ein Lineal bis 12 cm mit einem Stab, der auch versetzt liegt, zweites Bild ein Meterstab bis 3 m.
    Gefragt wird die Länge am Lineal, dann das Umwandeln (1 m 30 cm = ☐ cm, 150 cm = 1 m ☐ cm) und das Ergänzen bis
    1 m. Dafür gilt neu: Die Einheitenzeichen cm und m sind Zeichen wie ° und %, keine Wörter. Sie sind
    international festgelegt und in jeder Sprache gleich. Regel 1 in `docs/regeln.md` nennt sie jetzt. Eine Fassung
    für Länder mit Zoll und Fuß ist offen.
50. **Ort „Symmetrie“** (29.12.2026): Der sechsunddreißigste Ort, ab 9 Jahren, nach „Plus und Minus bis 100“.
    Hauptbild ist ein Zahlenstrahl mit Spiegelachse, Punkt und Spiegelbild, zweites Bild ein Kästchengitter mit einer
    Figur. Damit es im Anwenden eine Rechnung ohne Bild gibt, schreibt die Zeile beide Abstände zur Achse hin:
    10 − 7 = ☐ − 10. Wird die Achse gesucht, steht das Feld zweimal da (☐ − 4 = 12 − ☐). Die Achse ist immer
    senkrecht und liegt auf einer ganzen Zahl.
51. **Ort „Große Zahlen“** (29.12.2026): Der siebenunddreißigste Ort, ab 10 Jahren, nach „Tausender“. Die Idee ist,
    dass man Tausender wie Einer zählt. Hauptbild ist eine Stellentafel mit zwei Gruppen, zweites Bild ein
    Zahlenstrahl bis zur Million. Damit die Antwort auf den Ziffernblock passt, fragt jede Rechnung nach einer
    kleinen Zahl: 47 000 = ☐ × 1 000. Zwischen den Dreiergruppen steht ein schmaler Abstand, weil Punkt und Komma je
    nach Land Verschiedenes bedeuten. Für sehr lange Rechnungen gibt es eine noch kleinere Schrift (`eng` am Ort).
    Die Gruppierung in Lakh und Crore, wie in Nepal und Indien üblich, ist offen.
52. **Ort „Koordinaten“** (29.12.2026): Der achtunddreißigste Ort, ab 11 Jahren, nach „Unter null“. Hauptbild ist ein
    Gitter mit einem Punkt, zweites Bild dasselbe Gitter mit einem Pfeil, an dem der Punkt wandert. Die erste Zahl
    ist überall blau, die zweite gelb. Einen Punkt lesen kann man nicht ohne Bild fragen. Darum rechnet das Anwenden
    mit Wegen: (2|3) + (4|0) = (☐|3). So bleibt die Regel, dass Anwenden ohne Bild auskommt. Geschrieben wird (3|2),
    weil ein Komma zwischen den Zahlen in vielen Ländern wie eine Dezimalzahl aussieht. Das freie Spiel hat fünf
    feste Ziele im Gitter. Damit sind alle Orte gebaut, die am 29.12.2026 geplant waren, außer schriftlich minus, mal
    und geteilt.
53. **Ort „Schriftlich minus“** (29.12.2026): Der neununddreißigste Ort, ab 9 Jahren, nach „Schriftlich plus“ und mit
    denselben zwei Bildern. Gerechnet wird mit Entbündeln: Reicht es in einer Stelle nicht, wird links ein Plättchen
    zu einem leeren Ring, und rechts kommen zehn grüne dazu. Dieses Verfahren lässt sich mit Plättchen zeigen und ist
    weltweit am häufigsten. Das Ergänzungsverfahren ist offen. Über eine Null hinweg (304 − 128) wird noch nicht
    geholt, weil das zwei Schritte auf einmal sind.
54. **Ort „Schriftlich mal“** (29.12.2026): Der vierzigste Ort, ab 9 Jahren, nach „Schriftlich plus“. Hauptbild ist
    ein Rechteck, nach Stellen geteilt, zweites Bild die Rechnung untereinander mit einer Zeile für jeden Teil.
    Diese lange Schreibweise zeigt, woher jede Zahl kommt, und sieht in jedem Land gleich aus. Die kurze Schreibweise
    mit gemerkten Ziffern ist je nach Land verschieden und bleibt offen. Malgenommen wird mit einer einstelligen
    Zahl, das Ergebnis ist höchstens 999. Im freien Spiel ist die zweite Zahl fest 4, damit vier Knöpfe reichen.
55. **Ort „Schriftlich geteilt“** (29.12.2026): Der einundvierzigste Ort, ab 10 Jahren, nach „Schriftlich mal“. Er
    benutzt dasselbe geteilte Rechteck, nur rückwärts: Die Fläche und eine Seite sind bekannt, die andere Seite ist
    gesucht. Geschrieben wird Stück für Stück abgezogen. Diese Schreibweise ist in jedem Land lesbar, während die
    kurze Form der schriftlichen Division überall anders aussieht. Jede Rechnung geht ohne Rest auf. Damit sind alle
    Orte aus der Liste „Geplante Orte“ gebaut.
56. **Drei Fassungen: Deutsch, Englisch, Nepali** (29.12.2026): Statt Einstellungen für jedes Land gibt es genau drei
    Fassungen. Das Spiel bleibt ohne Wörter, aber Zahlen und Zeichen schreibt man nicht überall gleich. Deutsch:
    2 · 3, 6 : 2, 0,5. Englisch: 2 × 3, 6 ÷ 2, 0.5. Nepali: Devanagari-Ziffern, २ × ३, ६ ÷ २, ०.५. Beim ersten Start
    wählt die Sprache des Geräts die Fassung, alles Unbekannte bekommt Englisch. Ein Zahnrad auf der Seite mit den
    Kindern (seit Entscheidung 57 auch auf der Karte) führt zu drei Karten, die ihre Schreibweise zeigen. Die Wahl gilt für das Gerät, nicht für ein Kind.
    Technisch schreibt jeder Ort weiter in der Grundform, und ein Beobachter übersetzt jeden Text, der erscheint
    (`app/land.mjs`). So ändert sich an den 41 Orten nichts. Das Komma richtet sich nicht mehr nach dem Gerät, sondern
    nach der Fassung. Die Münzen bleiben 1, 2, 5, 10, 20, 50: Das passt zu Euro und Rupie. Offen: die Gruppierung
    großer Zahlen in Lakh und Crore für Nepali und die Schreibweise von Koordinaten mit Komma für Englisch.
57. **Das Zahnrad steht auch auf der Karte** (29.12.2026): Die Wahl der Fassung war nur auf der Seite mit den Kindern
    zu finden. Spielt an einem Gerät nur ein Kind, kommt es gleich in seine Welt und sieht diese Seite nie. Das Zahnrad
    steht deshalb auch oben rechts auf der Karte, neben der gemischten Runde. Von dort führt der Pfeil zurück auf die
    Karte. `test/land.test.mjs` prüft, dass alle drei Seiten das Zahnrad haben.
58. **Ein Sprachknopf und ein Elternknopf** (29.12.2026): Der Auftraggeber hat die Wahl der Fassung nicht gefunden und
    will einen einfachen Knopf zum Umschalten und einen Weg zur Elternseite. Das Zahnrad und seine Seite mit drei
    Karten entfallen. Stattdessen zeigt ein runder Knopf das Kürzel der Sprache: DE, EN oder ने. Ein Tipp schaltet
    reihum weiter, und alles auf dem Bildschirm wechselt sofort mit. Daneben führt ein Knopf mit einem großen und
    einem kleinen Menschen zur Elternseite. Beide stehen auf der Karte und auf den Seiten mit den Kindern. Die
    Elternseite nutzt dieselbe Wahl: Wer dort die Sprache wechselt, wechselt auch die Schreibweise im Spiel. Das
    ändert zwei frühere Festlegungen. Das Kürzel auf dem Sprachknopf ist eine neue Ausnahme von „keine Wörter“, und
    das Spiel verlinkt die Elternseite jetzt doch (anders als in Entscheidung 18). Ein Kind, das den Elternknopf
    tippt, kommt mit dem Pfeil oben oder dem großen Knopf am Ende der Seite zurück ins Spiel.
59. **Der Sprachknopf zeigt das ganze Wort** (30.12.2026): Der Auftraggeber will statt DE, EN und ने den Namen der
    Sprache lesen: Deutsch, English, नेपाली. Der Knopf ist deshalb länglich statt rund. Wird es im Kopf der Karte eng,
    gibt der Name des Kindes Platz ab und endet mit drei Punkten. Die Ausnahme von „keine Wörter“ gilt jetzt für
    dieses eine Wort.
60. **Weg und Wiederkommen** (30.12.2026): Eine Durchsicht aller 41 Orte hat Fehler gezeigt, die Entscheidungen 60 bis
    65 beheben sie. Kinder von 12 Jahren begannen beim letzten Ort und gingen rückwärts über die Karte. Jetzt beginnen
    sie beim ersten Ort der ältesten Stufe, und auch danach läuft der Weg in jeder Stufe vorwärts. „Längen“ steht
    dafür hinter „Hunderter“, weil es ihn braucht. Rechnungen, die schwerfallen, kamen gemischt irgendwo in die zehn, die
    Runde endet aber oft nach vier. Jetzt stehen sie unter den ersten vier. Das freie Spiel zählt als Runde, wie es
    Regel 26 schon sagte.
61. **Die Lage der richtigen Zahl verrät sie nicht** (30.12.2026): Bei „Über den Zehner“ war immer die mittlere von drei
    Zahlen richtig, an anderen Orten fast immer die kleinste oder größte. Jetzt entscheidet der Zufall, wie viele
    falsche Zahlen kleiner sind als die richtige (`src/angebote.mjs`). Der Preis: Ein typischer Fehler steht nicht mehr
    in jeder Auswahl, aber mindestens in jeder zweiten.
62. **Enge Stellen** (30.12.2026): Das Bild darf über seinen Rand zeichnen, damit das hüpfende Wesen nicht abgeschnitten
    wird. Sehr kleine Zahlen im Bild sind größer, und Zahlen, die sich überdeckten, rücken auseinander. Quer gehalten
    steht das Bild links und alles andere rechts, vorher lagen 0 und Haken außerhalb des Bildschirms. Auf dem Tablet
    wird das Spiel breiter.
63. **Nach dem ersten Fehler bleibt die Lösung verborgen** (30.12.2026): An 20 Orten stand nach einem Fehler die Lösung im
    Bild, oft als 4 ≠ 5. Das Kind konnte sie abschreiben, statt noch einmal zu denken. Jetzt zeichnet jedes Bild in
    Rot nur, was die Antwort bewirkt: ein zu kurzer Stab, ein Zeiger an der falschen Stelle, eine Probe, die nicht
    aufgeht. Bei schriftlichem Plus und Minus sind die Spalten umrahmt, die nicht stimmen. Zählt das Bild etwas ab und
    ist die Antwort zu groß, fehlen die Nummern, weil die letzte die Lösung wäre. Erst nach dem zweiten Fehler zeigt
    die Hand die Lösung. `test/falsch.test.mjs` spielt an jedem Ort falsche Antworten durch.
64. **Jeder Ort hat sein Schild** (30.12.2026): Auf der Karte sahen alle Orte gleich aus, ein Kind fand die Uhr nicht
    wieder. Jetzt steht links unten an jedem Baum ein kleines Bild vom Hauptbild des Ortes: ein Zifferblatt, zwei
    Münzen, ein Lineal. Dasselbe Schild steht oben rechts am Ort. Auch geschlossene Orte zeigen es, so sieht das Kind,
    was noch kommt. Der Baum bleibt, denn er zeigt den Fortschritt (`app/schilder.mjs`).
65. **Eine angefangene Runde geht nicht verloren** (30.12.2026): Wer mitten in einer Runde ging, fing wieder von vorn
    an. Jetzt wird nach jedem Rätsel gesichert, und die Runde geht mit denselben Rätseln weiter, auch nach dem Schließen
    des Spiels. Am Ort stehen die Punkte der Runde schon oben, auf der Karte ist der Punkt der Phase halb voll. Das gilt
    auch für die gemischte Runde. Das freie Spiel beginnt weiter neu: Es ist kurz und hat keine Aufgaben. Ändert sich
    zwischendurch, was dem Kind schwerfällt, beginnt ein angefangenes Anwenden neu.
66. **Ton nur, wenn er dem Lernen hilft** (30.12.2026): Der Auftraggeber hat nach sanfter Hintergrundmusik gefragt und
    festgelegt: nur, wenn sie dem Lernen hilft. Das tut sie nicht. In Versuchen von Moreno und Mayer (2000) haben
    Lernende mit Hintergrundmusik weniger behalten und schlechter übertragen als ohne, und Geräusche ohne Aussage
    haben nichts verbessert. Musik läuft durch denselben Kanal, mit dem das Kind nachdenkt. Deshalb gibt es keine
    Hintergrundmusik, auch nicht auf der Karte, und keinen Ton für richtig oder falsch: Das Bild spielt die Antwort
    schon aus, ein Ton würde nichts Neues sagen und richtig und falsch lauter machen als das Verstehen. Offen bleibt
    eine einzige Art von Ton, weil sie etwas über die Mathematik sagt: ein Ton, der mitzählt, wenn das Bild zählt
    (ein Klick je Punkt, ein anderer Klang, wenn zehn zu einer Stange einrasten). Ob das hilft, ist nicht belegt.
    Es wird erst gebaut, wenn Kinder das Spiel ausprobiert haben, und dann mit einem Knopf zum Stummschalten.
67. **Ort „Muster aus Farben und Formen“** (30.12.2026): Der Auftraggeber hat gefragt, was noch fehlt, und vier neue
    Orte bestellt (67 bis 70). Dies ist der zweiundvierzigste Ort, ab 6 Jahren, nach „Plus und Minus bis 10“. Er gibt
    den Jüngsten früh etwas anderes als Zahlen. Erst wiederholt sich eine Gruppe aus Formen, dann dieselbe Art Gruppe
    aus Zahlen: So merkt das Kind, dass die Regel zählt und nicht das Aussehen. Zur Wahl stehen immer alle drei Perlen.
    Jede hat ihre eigene Form und Farbe, damit Farbe nicht das einzige Merkmal ist.
68. **Ort „Formen erkennen“** (30.12.2026): Der dreiundvierzigste Ort, ab 6 Jahren, die erste Geometrie. Formen haben im
    Spiel keine Namen, deshalb fragt der Ort nach Ecken, nach derselben Form und nach der Form aus einer Zahl von
    Stäben. Gedrehte und schiefe Formen kommen von Anfang an vor, weil viele Kinder ein Quadrat auf der Spitze nicht
    als Quadrat erkennen. Quadrat und Rechteck stehen nie zusammen zur Wahl, denn jedes Quadrat ist auch ein Rechteck.
69. **Ort „Wachsende Folgen“** (30.12.2026): Der vierundvierzigste Ort, ab 9 Jahren, nach „Symmetrie“. „Muster“ behält
    den festen Schritt, hier hat der Schritt selbst eine Regel: Er wächst, oder die Zahl verdoppelt oder halbiert
    sich. Fünf Zahlen statt vier, weil man den wachsenden Schritt sonst zu selten sieht. An der Treppe ist gelb, was
    neu dazukommt.
70. **Ort „Säulen ablesen“** (30.12.2026): Der fünfundvierzigste Ort, ab 8 Jahren, nach „Uhr“, der erste mit Daten. Das
    Diagramm ist die Aufgabe selbst und bleibt deshalb auch im Anwenden zu sehen. Zugedeckt sind nur die Hilfslinien,
    das Auge öffnet sie. Unter gestapelten Dingen steht kein Bild auf der Grundlinie, sonst zählt das Kind es mit.
71. **Ort „Bruchteil einer Menge“** (30.12.2026): Der Auftraggeber hat nach den vier neuen Orten die nächste Lücke
    bestellt, für ältere Kinder (71 bis 73). Dies ist der sechsundvierzigste Ort, ab 9 Jahren, nach „Brüche als Teile“.
    Für „von“ steht das Malzeichen, weil das Spiel keine Wörter hat und man es später genauso schreibt. Was es heißt,
    zeigt das Bild. Rückwärts zum Ganzen geht es nur von einem Teil aus.
72. **Ort „Brüche addieren und abziehen“** (30.12.2026): Der siebenundvierzigste Ort, ab 10 Jahren, nach „Brüche
    erweitern“. Das Bild misst: Die Stücke liegen aneinander, ein Streifen im gemeinsamen Schnitt misst nach. So sieht
    das Kind, warum 1/2 + 1/3 nicht 2/5 ist. Der Nenner ist manchmal selbst gefragt, weil genau dort der häufigste Fehler
    liegt. Das Ergebnis bleibt ungekürzt.
73. **Ort „Plus und Minus mit Komma“** (30.12.2026): Der achtundvierzigste Ort, ab 10 Jahren, nach „Zehntel“, nur mit
    Zehnteln. Gefragt ist die ganze Zahl, nicht nur eine Ziffer: Stünde das Ganze schon da, wäre der Übergang verraten.
    Deshalb steht im Feld das Komma, und das Kind tippt die Ziffern davor und dahinter (Regel 17).
74. **Ort „Teilen mit Rest“** (30.12.2026): Der Auftraggeber hat „Weiter“ gesagt, also die nächsten Lücken der Liste (74 bis
    76). Dies ist der neunundvierzigste Ort, ab 9 Jahren, nach „Das ganze Einmaleins“. Geschrieben wird 14 = 3 × 4 + 2
    statt „3 Rest 2“, weil das Spiel keine Wörter hat. Im Anwenden sind beide Zahlen zugleich gefragt: Stünde eine da, wäre
    die Aufgabe nur noch Minus. 14 = 2 × 4 + 6 stimmt als Gleichung, zählt aber als falsch, und das Bild zeigt warum.
75. **Ort „Punkt vor Strich“** (30.12.2026): Der fünfzigste Ort, ab 10 Jahren, nach „Schriftlich teilen“ auf der Karte. Die
    Regel ist nicht zum Auswendiglernen: Reihen bleiben zusammen, das sieht man. Die Klammer gehört dazu, weil erst der
    Gegensatz zeigt, was die Regel ändert.
76. **Ort „Durchschnitt“** (30.12.2026): Der einundfünfzigste Ort, ab 11 Jahren, der zweite mit Daten. Zuerst Ausgleichen,
    nicht die Formel: Sonst bleibt der Durchschnitt eine Rechnung ohne Sinn. Zahlen bis 12, damit man die Steine zählen
    kann.
77. **Ort „Liter und Kilogramm“** (30.12.2026): Der zweiundfünfzigste Ort, ab 9 Jahren. Beide Einheiten stehen an einem
    Ort, weil es dieselbe Idee ist: Tausend kleine sind ein großes. kg, g, ℓ und mℓ gelten als Zeichen, nicht als Wörter
    (wie cm und m, Entscheidung 49). Liter schreiben wir ℓ, weil ein kleines l aussieht wie eine 1.
78. **Ort „Körper und Netze“** (30.12.2026): Der dreiundfünfzigste Ort, ab 9 Jahren, mit acht Körpern. Ein Körper heißt im
    Code nach seinen Flächen (6■, 4▲1■), so kommt auch dort kein Wort auf den Bildschirm. Wer das falsche Netz wählt,
    sieht, welcher Körper daraus wird.
79. **Ort „Teiler und Primzahlen“** (30.12.2026): Der vierundfünfzigste Ort, ab 10 Jahren. Teiler sind Seiten von
    Rechtecken, eine Primzahl hat nur eine Reihe. Unter den Angeboten zur Primzahl steht nie ein Vielfaches von ihr, sonst
    stünde die Lösung am Rechteck der falschen Antwort.
80. **Ort „Fläche vom Dreieck“** (30.12.2026): Der fünfundfünfzigste Ort, ab 11 Jahren. Das Dreieck ist die Hälfte seines
    Rechtecks. Die Rechnung heißt immer Seite × Höhe ÷ 2, auch rückwärts. Damit sind die am 30.12.2026 gefundenen großen
    Lücken gebaut.
81. **Ort „Drehen und Schieben“** (30.12.2026): Der sechsundfünfzigste Ort, ab 9 Jahren. Alle Antworten sind Bilder, auch
    im Anwenden. Eine falsche Antwort wird nicht nur rot: Das Bild zeigt, welche Bewegung zu ihr führt. Gespiegelte
    Angebote sind nur senkrecht oder waagerecht gespiegelt, damit die gezeigte Achse stimmt.
82. **Ort „Schriftlich mal mit zwei Stellen“** (30.12.2026): Der siebenundfünfzigste Ort, ab 10 Jahren, ein eigener Ort
    nach „Schriftlich mal“. Zuerst zwei Streifen im Rechteck, dann zwei Zeilen untereinander, die Einer zuerst.
83. **Ort „Zufall“** (30.12.2026): Der achtundfünfzigste Ort, ab 11 Jahren. Was man erwarten kann, steht mit ≈, nie mit =:
    Der Zufall hält sich nicht genau daran. Im freien Spiel zieht das Kind wirklich zufällig und sieht, dass viele Züge
    näher an die Chance kommen.
84. **Ort „Winkel im Dreieck“** (30.12.2026): Der neunundfünfzigste Ort, ab 11 Jahren. Die drei Ecken werden aneinander
    gelegt, die Summe ist keine Regel zum Merken. Dabei repariert: Eine Farbregel von „Formen erkennen“ (68) gab den
    Bildern am Ort „Winkel“ dicke graue Ränder. Sie heißt jetzt `eckwinkel`.
85. **Ort „Dreiecke sortieren“** (30.12.2026): Wunsch: Eigenschaften von Figuren, Dreiecke nach Seiten und Winkeln
    sortieren. Ab 11 Jahren, weil Grad gebraucht werden. Die Arten haben Zeichen statt Namen: Stäbe für die Seiten, ein
    Winkel neben der rechten Ecke. Nach einem Fehler wird das Dreieck gemessen, das Zeichen dazu wählt das Kind selbst.
86. **Ort „Vierecke sortieren“** (30.12.2026): Ab 10 Jahren. Gezählt werden rechte Ecken und Paare paralleler Seiten, dann
    findet das Kind zu zwei Eigenschaften das Viereck. Ein Quadrat gilt dabei auch als Rechteck. Alle Eigenschaften
    rechnet `src/formen.mjs` aus den Ecken, nichts ist von Hand eingetragen.
87. **Ort „Spiegelachsen“** (30.12.2026): Ab 10 Jahren. „Symmetrie“ spiegelt an einer vorgegebenen Achse, hier sucht und
    zählt das Kind die Achsen selbst. Jede Linie wird ausgefaltet, auch die falsche.
88. **Ort „Möglichkeiten zählen“** (30.12.2026): Der dreiundsechzigste Ort, ab 10 Jahren, der Anfang der Kombinatorik. Drei
    Arten: Dinge kombinieren, umstellen, jeder mit jedem. Höchstens 24 Möglichkeiten, damit alle als Karten ins Bild passen.
89. **Das Abenteuer, zurückgenommen** (30.12.2026): Ein Versuch, das Spiel wie Fuchsinseln zu spielen: ein Fuchs in einer
    Landschaft auf einer eigenen Seite, mit Sternen und Geschenken. Zurückgenommen mit Entscheidung 91.
90. **Ton im Abenteuer wie in Fuchsinseln, zurückgenommen** (30.12.2026): Galt nur für das Abenteuer. Entscheidung 66 gilt
    wieder überall.
91. **Zurück zur ursprünglichen Fassung** (30.12.2026): Der Auftraggeber möchte das Abenteuer wieder entfernt haben. Es
    bleibt das Spiel mit der Karte und allen dreiundsechzig Orten, ohne Sterne und ohne Ton. Der Code des Versuchs
    steht noch in der Geschichte des Repositorys (Pull Request 39).
92. **Übungsstufen im Anwenden** (30.12.2026): Der Auftraggeber bat, jeden Ort zu prüfen: Reichen die Beispiele, um das
    Können zu üben? Die Prüfung aller dreiundsechzig Orte ergab: nein. Eine Runde endete nach vier richtigen aus einer
    zufälligen Mischung, und der Baum war ausgewachsen. „Das ganze Einmaleins“ war mit vier von vierundzwanzig Aufgaben
    geschafft, vielleicht alle leicht, und ganze Arten konnten ausfallen. Deshalb hat das Anwenden an jedem Ort zwei oder
    drei Stufen. Jede bleibt kurz (Entscheidung 28). Unter den ersten vier Rechnungen einer späteren Stufe sind drei neue
    und eine frühere. Nach einer bestandenen Stufe ruht der Ort zwei Runden, und die Karte lockt woanders hin. Der Baum ist nach
    der letzten Stufe ausgewachsen. Bäume, die es schon sind, bleiben es, die weiteren Stufen stehen ihnen offen.
    Verworfen: eine einzige längere Runde, denn sie ermüdet und übt alles an einem Stück.
93. **Mehr vorgemachte Beispiele** (30.12.2026): Die Hand machte nur vor dem Entdecken etwas vor. Beim zweiten Bild und bei
    einer neuen Art Rechnung stand das Kind ohne Beispiel da. Jetzt macht sie auch vor dem Verbinden und vor jeder neuen
    Übungsstufe eine Aufgabe mit offenem Bild vor. Wer einen ganz geschafften Ort noch einmal spielt, sieht diese beiden
    nicht mehr.
94. **Neue Rechnungen an zehn Orten** (30.12.2026): Einige Arten übte kein Ort. Sie kommen als letzte Übungsstufe dazu: die
    fehlende Zahl (3 + ☐ = 7, 8 + ☐ = 13, 7 × ☐ = 42), 2 bis 5 Reihen mit je 6 bis 9 und das Teilen dazu (4 × 7, 28 ÷ 4),
    Rechnungen ganz unter null (−2 − 3), drei Kisten auf der Waage, und die Null beim schriftlichen Rechnen (304 − 128,
    305 × 3, 618 ÷ 6). Dabei behoben: Die Zahlen in den Kisten der Waage waren kaum lesbar, weil ihr Rand zu dick war.
95. **Formen werden nicht zusammengezählt** (30.12.2026): Der Auftraggeber fand „Quadrat + Rechteck = 8 Ecken“
    irreführend: Es sieht aus, als ergäben zwei Vierecke ein Achteck. Die Aufgabe ist weg, denn sie übte Plus und nicht das
    Erkennen von Formen. An ihre Stelle kommt die Umkehrung des Zählens: Welche Form hat 5 Ecken? Zwischen einer Form
    und ihrer Zahl von Ecken steht jetzt ein Pfeil statt eines Gleichheitszeichens, wie schon bei den Vierecken.
96. **Jede Aufgabe mit den Augen eines Kindes** (30.12.2026): Der Auftraggeber bat nach Entscheidung 95, alle Aufgaben aus
    pädagogischer Sicht zu prüfen: „Je leichter, desto besser.“ Jede Aufgabenart aller 63 Orte wurde auf Handygröße
    angesehen. 45 Orte blieben, 18 wurden einfacher. **Irreführend waren:** Bilder mit Plus und Minus bei den Säulen (jetzt
    ein Korb, und neu: Wovon gibt es 8?), Plus zwischen den Flächen eines Körpers, die Dauer 0:25 neben der Uhrzeit 9:05
    (jetzt 25 min), „von“ als Malzeichen bei Bruchteil, Prozent und Zufall (jetzt ein Pfeil), Zahlenreihen, die wie eine
    lange Zahl aussahen (Muster, Teiler), und ein graues Quadrat, das wie ein leeres Feld aussah (Fläche). **Zu schwer
    waren:** Gleichungen beim Spiegeln (jetzt drei Zahlen mit der Achse in der Mitte), Zahlenpaare mit Plus bei den
    Koordinaten (jetzt ein Schild wie 5 →), ☐ × 100 000 bei den großen Zahlen (jetzt ☐00 000), halbe Antworten beim Runden
    und Folgen, deren Schritt um bis zu 5 wuchs. **Zu klein oder verdeckt waren:** die Zahlenstrahlen beim Malnehmen, die
    Punkte bei den Tauschaufgaben, die Spielmünzen und die Zahl unter dem großen Zeiger. Der Unterschied zweier Säulen
    entfällt, bis es dafür ein klares Bild gibt. Daraus wurde Regel 41.
97. **Mehr Ebenen im freien Spiel** (31.12.2026): Der Auftraggeber bat, an jedem Ort zu prüfen, ob eine zweite oder dritte Ebene
    der Beobachtung das Konzept besser erklärt, mit anderen Formulierungen und Darstellungen. Die Prüfung aller 63 Orte
    ergab: ja, überall. Bisher zeigte das freie Spiel jedes Ortes nur ein Bild und meist nur einen Satz. Neu sind 117
    Ebenen: 54 Orte haben jetzt drei, 9 haben zwei. Bei Kette, Körper, Symmetrie, Spiegelachsen, Vierecke, Dreiecksfläche,
    Dreiecksarten, Winkelsumme und Zufall hätte eine dritte nur wiederholt. Die Ebenen kommen nacheinander, denn mehrere
    Bilder zugleich verwirren. Der Baum wächst nach der letzten Ebene, und die ganze Phase zählt weiter als eine Runde.
    Bäume, die schon wachsen, bleiben, wie sie sind: Die neuen Ebenen stehen diesen Kindern über den Knopf „frei spielen“
    offen. Verworfen: Text oder Ton als Erklärung (Regeln 1 und 38) und eine Hand, die alles vormacht, denn hier
    soll das Kind selbst entdecken. Daraus wurde Regel 42.
98. **Fehler bei „Dreiecke sortieren“ behoben** (31.12.2026): In etwa einer von 7000 Runden Anwenden waren alle Dreiecke mit
    rechter Ecke schon verbraucht, wenn noch eines zu finden war. Dann fehlte die richtige Antwort, und das Spiel blieb
    hängen. Jetzt darf in diesem Fall ein Dreieck noch einmal vorkommen. Gefunden hat es der gründliche Testlauf auf main,
    der seit dem 30.12.2026 rot war. Die schnelle Fassung bei Pull Requests prüft zu wenige Startwerte für so
    seltene Fälle.
101. **Meine Lichtung: ein Grund wiederzukommen** (31.12.2026): Der Auftraggeber berichtete, dass der Test mit Kindern bestanden
    ist, und bat um einen Grund zum Wiederkommen. Das Konzept sah ihn schon vor: Begleiter, Wesen zum Sammeln, eigene
    Lichtung. Gebaut ist jetzt:
    - **Der Begleiter schlüpft.** Ein neues Kind tippt dreimal auf ein Ei in der Farbe, die es gewählt hat.
    - **Jeder Ort hat ein eigenes Wesen,** das mit dem Baum wächst: Ei nach dem Spielen, offenes Ei nach dem Entdecken,
      geschlüpft nach dem Verbinden, groß mit Blüten nach der letzten Übungsstufe. Das Konzept sagte „jede Stufe bringt ein
      Wesen“. Vier je Ort wären 252 und keines davon besonders. Ein Ei, das noch nicht geschlüpft ist, lockt mehr.
    - **Meine Lichtung.** Ein Knopf auf der Karte führt hin. Das Kind stellt Wesen und Fundstücke auf, wohin es will. Ein
      Tipp auf ein Wesen zeigt das Schild seines Ortes und führt dorthin zurück.
    - **Päckchen mit Fundstücken.** Eines nach jeder gemischten Runde, damit sich das Wiederholen lohnt, gleich wie viel
      richtig war. Und eines, wenn das Kind an einem neuen Tag wiederkommt und seit dem letzten gespielt hat.
    - **Geliebt, nicht gefesselt.** Wer eine Woche fehlt, verliert nichts und bekommt dasselbe wie nach einem Tag. Keine
      Serie, kein Ablaufen, keine Erinnerung, kein pulsierender Knopf, nur ein Punkt, wenn es Neues gibt. Der Tag zählt
      nur für das Päckchen, nicht für das Üben (Entscheidung 38 gilt weiter).
    - **Kinder, die schon spielen,** finden alle ihre Wesen gleich im Regal. Ihr Begleiter ist schon da und schlüpft nicht noch einmal.
    Verworfen: Sterne, Münzen und Käufe (Regel 23, Entscheidung 91). Daraus wurde Regel 44.
102. **Schriftlich plus und minus: untereinander und von rechts nach links** (31.12.2026): Das Kind lernt, bei den Einern
    anzufangen, musste das Ergebnis aber von links nach rechts tippen, und im Anwenden stand 463 + 471 nebeneinander.
    Jetzt steht jede getippte Rechnung untereinander, mit einem Feld je Ziffer. Die erste Ziffer kommt zu den Einern, das
    nächste Feld ist hervorgehoben. Die Hand macht es genauso vor. Weil die Rechnung selbst schon untereinander steht,
    öffnet das Auge jetzt die Stellentafel. Nach einem Fehler ist nur die falsche Ziffer rot. Mal und geteilt bleiben, wie
    sie sind: Dort tippt das Kind Teilergebnisse.
103. **Die Elternseite zeigt den Fortschritt, und das Alter lässt sich ändern** (31.12.2026): Das Spiel merkte sich längst, was
    einem Kind schwerfällt, zeigte es aber niemandem. Jetzt steht je Kind da, wie viele Ideen geschafft sind, woran es
    spielt und höchstens drei Orte mit je drei Rechnungen, die ihm schwerfallen. Mehr wäre eine Liste zum Abarbeiten.
    Das Alter ließ sich nur beim Anlegen wählen. Es steht jetzt dort zur Auswahl, weil es die Erwachsenen angeht. Wer es senkt,
    verschließt keinen Ort, an dem das Kind schon etwas geschafft hat. Alles bleibt auf dem Gerät.
104. **Tests vergleichen Bild und Lösung, und Pull Requests laufen gründlich** (31.12.2026): Bisher prüfte kein Test, ob das Bild
    dasselbe sagt wie die Lösung. Jetzt liest einer an allen 63 Orten die Antwort aus der Zeichnung ab, ein zweiter
    rechnet jede Rechenzeile unabhängig nach. Der erste fand gleich einen Fehler: Bei 202 + 502 ließ das vorgerechnete
    Bild die Null in der Mitte weg und zeigte 7 4 statt 704. Behoben. Die gründliche Fassung lief nur auf main und fand
    seltene Fehler deshalb zu spät (98). Sie läuft jetzt auch bei Pull Requests und braucht dort ein paar Minuten.
105. **Die Prüfung mit Kindern ist bestanden** (31.12.2026): So berichtet es der Auftraggeber. Einzelne Beobachtungen sind hier
    nicht festgehalten. Der Maßstab im Konzept gilt für Neues weiter.
106. **„Muster aus Farben und Formen“: Die zweite Ebene ließ sich nicht beenden** (1.1.2027): Der Auftraggeber kam auf dem Handy
    nicht weiter. Die drei Knöpfe änderten nur die Länge der Gruppe und brachten zwei der vier nötigen Entdeckungen. Für
    den Rest musste man Perlen im Bild antippen, und nichts zeigte das. Jetzt sind die Knöpfe dieselben wie auf der
    ersten Ebene: ●, ▲, ■ und zurück. Das Antippen im Bild bleibt als Zugabe. Ein Test prüft jetzt für alle Orte, dass
    eine Ebene mit Knöpfen allein mit ihnen zu schaffen ist. Die Ausnahme war nur dieser Ort.

## Noch offen

- Den nepalischen Text der Elternseite prüfen lassen (18), auch die Namen der Orte und die Sätze zum Fortschritt (103).
- Den Aufgabenwald aus primary-math übernehmen, wenn die Orte den Lernstand brauchen (3).
