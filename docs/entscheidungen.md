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

## Noch offen

- Den ersten Ort mit Kindern prüfen (2).
- Die Orte „Zehner und Einer“ und „Malnehmen als Reihen“ bauen (1).
- Wo das Spiel veröffentlicht wird. GitHub Pages braucht bei einem privaten Repository einen bezahlten Tarif.
- Den Aufgabenwald aus primary-math übernehmen, wenn die Orte den Lernstand brauchen (3).
