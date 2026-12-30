# Hinweise für Claude

- Sprache im Code, in Kommentaren und in der Dokumentation: Deutsch.
- Die Ansicht des Kindes hat keine Wörter: nur Bilder, Zahlen und Zeichen. Ausnahmen: der Name „Forest of Numbers“
  (Titel der Seite), der Name, den ein Kind für sein Profil selbst tippt, und der Name der Sprache auf dem Sprachknopf
  (Deutsch, English, नेपाली). `test/app.test.mjs` prüft das.
- Text für Erwachsene steht nur auf der Elternseite `eltern.html`, in Deutsch, Englisch und Nepali mit demselben
  Inhalt. Das Spiel verlinkt sie nur mit dem Elternknopf (Entscheidung 58), ohne Wort.
- Zahlen, die sich beim Tippen ändern, stehen über dem, was getippt wird, nie darunter: Der Finger verdeckt sonst,
  was sich ändert. Im freien Spiel stehen die Zähler deshalb über dem Bild. `test/app.test.mjs` prüft das.
- Die Regeln für jeden Ort stehen in `docs/regeln.md`: vor jedem neuen oder geänderten Ort durchgehen. Ändert sich
  eine Regel, die Datei im selben Commit ändern. `test/regeln.test.mjs` prüft viele davon für alle Orte.
- Drei Fassungen (Entscheidung 56): Deutsch, Englisch, Nepali. Jeder Ort schreibt in der Grundform (Ziffern 0–9, ×, ÷,
  Komma), `app/land.mjs` übersetzt die Anzeige. Ein Sprachknopf auf der Karte schaltet
  reihum um und gilt auch für die Elternseite. Kein Ort fragt das Gerät nach der Sprache. `test/land.test.mjs` prüft das.
- Das Abenteuer (`abenteuer.html`, `docs/abenteuer.md`) nutzt dieselben Orte. Sterne und Ton gibt es nur dort
  (Entscheidungen 89 und 90), die Karte bleibt still und ohne Sterne.
- Fortschritt ist immer sichtbar: Punkte im freien Spiel, in den Rätseln, am Ort und auf der Karte.
- Üben ist kurz, gemischt und verteilt (Entscheidung 28): Anwenden endet nach vier richtigen hintereinander, fertige
  Orte kommen nach einigen gespielten Runden (nicht nach Tagen, Entscheidung 38) in gemischten Runden wieder. Jede Rechnung aus dem Anwenden braucht `schluessel` und
  `ausSchluessel`.
- Das Konzept in `docs/konzept.md` gilt: Verstehen zuerst, jede Idee in vier Phasen, das Bild spielt die Antwort aus.
- Jede Entscheidung sofort dokumentieren: `docs/entscheidungen.md` (mit Datum), dazu `docs/konzept.md` oder
  `docs/technik.md` und bei Bedarf das README. Code, Tests und Dokumentation im selben Commit ändern.
- Jede Aufgabenart (jeder Ort) steht in `docs/aufgaben.md`, in einfachen Worten und mit denselben Überschriften: was
  das Kind lernen soll, was es vorher können muss, die Bilder, der Ablauf, die Schwierigkeitsstufen, typische Fehler,
  was noch fehlt. Neue oder geänderte Orte im selben Commit dort nachtragen. `test/doku.test.mjs` prüft das.
- Keine Abhängigkeiten, kein Bauschritt, kein Server, kein Konto. Alles läuft auf dem Gerät.
- Jede Datei unter `app/` und `src/` gehört in `DATEIEN` in `sw.js`. Ändert sich eine, `SPEICHER` hochzählen.
- Tests: `npm test` (Node.js 20 oder neuer).
