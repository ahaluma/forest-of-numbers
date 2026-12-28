# Technik

Stand: 28. Dezember 2026. Ein Überblick. Was und warum steht in [konzept.md](konzept.md) und
[entscheidungen.md](entscheidungen.md).

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `index.html` | die eine Seite, ohne Text und ohne Sprache (`lang="und"`) |
| `app/spiel.mjs` | Oberfläche: zeichnet Ort, freies Spiel und Rätsel, spielt Antworten im Bild aus, führt die Hand |
| `app/stil.css` | Aussehen und Bewegungen |
| `app/bilder/` | Symbole für die Installation |
| `src/orte/zehn.mjs` | der Ort „Ergänzen zur 10“: Phasen, Rätsel, Prüfen, Wertung, Stand. Reine Logik |
| `src/regeln.mjs` | wann Anwenden bestanden ist (Regel der Station) |
| `src/zufall.mjs` | Zufall mit Startwert |
| `sw.js`, `manifest.webmanifest` | installierbar und offline |
| `test/` | Tests mit `node:test` |
| `werkzeug/server.mjs` | kleiner Webserver für `npm start` |

Logik und Oberfläche sind getrennt: Alles unter `src/` läuft ohne Browser und ist getestet. `app/spiel.mjs` fragt die
Logik und zeichnet.

## Ein Ort

Ein Ort ist eine Idee in vier Phasen (`PHASEN`). `raetselFuer(phase, seed)` liefert die Rätsel einer Phase als Daten:
Bild (`feld` oder `bruecke`), ob das Bild offen ist, Eingabe (`buendel`, `zahl`, `tasten`), Form der Rechnung und wie
viele schon da sind. `pruefe(raetsel, antwort)` sagt nicht nur richtig oder falsch, sondern auch, wie viel zu wenig
oder zu viel ist. Damit spielt die Oberfläche die Antwort im Bild aus.

Ein neuer Ort bekommt eine eigene Datei unter `src/orte/` mit denselben Funktionen und seine Bilder in `app/spiel.mjs`.

## Speicher

`localStorage`, Schlüssel `forest-of-numbers-zehn`: `{ "gewachsen": 0 bis 4 }`, die Zahl der geschafften Phasen. Ein
nicht lesbarer Wert fängt bei 0 an. Ohne `localStorage` spielt das Spiel und merkt sich nichts.

## Entwickeln

```sh
npm test    # alle Tests, laufen auch bei jedem Pull Request
npm start   # Spiel lokal unter http://localhost:8080
```

Hinter der Adresse: `?seed=5` bringt immer dieselben Rätsel, `?schnell` kürzt die Wartezeiten (für Tests im Browser).

Jede Datei unter `app/` und `src/` muss in `DATEIEN` in `sw.js` stehen, sonst fehlt sie offline. `test/app.test.mjs`
prüft das. Ändert sich eine Datei, wird `SPEICHER` hochgezählt, damit Geräte den alten Vorrat wegräumen.
