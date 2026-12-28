# Hinweise für Claude

- Sprache im Code, in Kommentaren und in der Dokumentation: Deutsch.
- Die Ansicht des Kindes hat keine Wörter: nur Bilder, Zahlen und Zeichen. Ausnahmen: der Name „Forest of Numbers“
  (Titel der Seite) und der Name, den ein Kind für sein Profil selbst tippt. `test/app.test.mjs` prüft das.
- Text für Erwachsene steht nur auf der Elternseite `eltern.html`, in Deutsch, Englisch und Nepali mit demselben
  Inhalt. Das Spiel verlinkt sie nicht.
- Zahlen, die sich beim Tippen ändern, stehen über dem, was getippt wird, nie darunter: Der Finger verdeckt sonst,
  was sich ändert. Im freien Spiel stehen die Zähler deshalb über dem Bild. `test/app.test.mjs` prüft das.
- Das Konzept in `docs/konzept.md` gilt: Verstehen zuerst, jede Idee in vier Phasen, das Bild spielt die Antwort aus.
- Jede Entscheidung sofort dokumentieren: `docs/entscheidungen.md` (mit Datum), dazu `docs/konzept.md` oder
  `docs/technik.md` und bei Bedarf das README. Code, Tests und Dokumentation im selben Commit ändern.
- Jede Aufgabenart (jeder Ort) steht in `docs/aufgaben.md`, in einfachen Worten und mit denselben Überschriften: was
  das Kind lernen soll, was es vorher können muss, die Bilder, der Ablauf, die Schwierigkeitsstufen, typische Fehler,
  was noch fehlt. Neue oder geänderte Orte im selben Commit dort nachtragen. `test/doku.test.mjs` prüft das.
- Keine Abhängigkeiten, kein Bauschritt, kein Server, kein Konto. Alles läuft auf dem Gerät.
- Jede Datei unter `app/` und `src/` gehört in `DATEIEN` in `sw.js`. Ändert sich eine, `SPEICHER` hochzählen.
- Tests: `npm test` (Node.js 20 oder neuer).
