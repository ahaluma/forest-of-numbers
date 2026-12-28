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

## Noch offen

- Die drei Orte mit Kindern prüfen (2, 4, 5).
- Den Aufgabenwald aus primary-math übernehmen, wenn die Orte den Lernstand brauchen (3).
