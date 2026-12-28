# Hinweise für Claude

- Sprache im Code, in Kommentaren und in der Dokumentation: Deutsch.
- Die Ansicht des Kindes hat keine Wörter: nur Bilder, Zahlen und Zeichen. Der Name „Forest of Numbers“ ist die
  einzige Ausnahme (Titel der Seite). `test/app.test.mjs` prüft das.
- Das Konzept in `docs/konzept.md` gilt: Verstehen zuerst, jede Idee in vier Phasen, das Bild spielt die Antwort aus.
- Jede Entscheidung sofort dokumentieren: `docs/entscheidungen.md` (mit Datum), dazu `docs/konzept.md` oder
  `docs/technik.md` und bei Bedarf das README. Code, Tests und Dokumentation im selben Commit ändern.
- Keine Abhängigkeiten, kein Bauschritt, kein Server, kein Konto. Alles läuft auf dem Gerät.
- Jede Datei unter `app/` und `src/` gehört in `DATEIEN` in `sw.js`. Ändert sich eine, `SPEICHER` hochzählen.
- Tests: `npm test` (Node.js 20 oder neuer).
