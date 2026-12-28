# Technik

Stand: 28. Dezember 2026. Ein Überblick. Was und warum steht in [konzept.md](konzept.md) und
[entscheidungen.md](entscheidungen.md).

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `index.html` | die eine Seite, ohne Text und ohne Sprache (`lang="und"`) |
| `app/spiel.mjs` | die Welt und der Bildschirm eines Ortes, Ablauf der Phasen, Speichern |
| `app/raetsel.mjs` | ein Rätsel zeigen, die Antwort im Bild ausspielen, die Hand führen. Gilt für jeden Ort |
| `app/basis.mjs` | Bausteine: Elemente, Zeichen, Wesen, Hand, Baum |
| `app/orte/zehn.mjs`, `app/orte/stellen.mjs`, `app/orte/mal.mjs` | die Bilder und das freie Spiel eines Ortes |
| `app/stil.css` | Aussehen und Bewegungen |
| `app/bilder/` | Symbole für die Installation |
| `src/ort.mjs` | was für jeden Ort gilt: Phasen, Versuche, Wertung, Stand |
| `src/welt.mjs` | die Orte in ihrer Reihenfolge und wann sich ein Weg öffnet |
| `src/orte/zehn.mjs` | der Ort „Ergänzen zur 10“: Rätsel und Prüfen. Reine Logik |
| `src/orte/stellen.mjs` | der Ort „Zehner und Einer“: Rätsel und Prüfen. Reine Logik |
| `src/orte/mal.mjs` | der Ort „Malnehmen als Reihen“: Rätsel und Prüfen. Reine Logik |
| `src/regeln.mjs` | wann Anwenden bestanden ist (Regel der Station) |
| `src/zufall.mjs` | Zufall mit Startwert |
| `sw.js`, `manifest.webmanifest` | installierbar und offline |
| `test/` | Tests mit `node:test` |
| `werkzeug/server.mjs` | kleiner Webserver für `npm start` |

Logik und Oberfläche sind getrennt: Alles unter `src/` läuft ohne Browser und ist getestet. Die Dateien unter `app/` fragen die
Logik und zeichnen.

## Ein Ort

Ein Ort ist eine Idee in vier Phasen (`PHASEN`). `raetselFuer(phase, seed)` liefert die Rätsel einer Phase als Daten:
Bild (`feld` oder `bruecke`), ob das Bild offen ist, Eingabe (`buendel`, `zahl`, `tasten`), Form der Rechnung und wie
viele schon da sind. `pruefe(raetsel, antwort)` sagt nicht nur richtig oder falsch, sondern auch, wie viel zu wenig
oder zu viel ist. Damit spielt die Oberfläche die Antwort im Bild aus.

Ein neuer Ort bekommt:

1. eine Datei unter `src/orte/` mit `beispiel()`, `raetselFuer(phase, seed)`, `loesung(raetsel)`, `pruefe(raetsel,
   antwort)` und `zeile(raetsel)`,
2. eine Datei unter `app/orte/`, die `ort = { id, logik, ziffern, zeigeSpielen, bild, knopf }` liefert: `bild(raetsel)`
   gibt `{ svg, spiele(ergebnis), leere() }` zurück, `knopf(n, raetsel)` das Bild auf einem Knopf zum Auswählen,
3. einen Eintrag in `ORTE` in `src/welt.mjs` (mit `braucht`: welcher Ort wie weit gewachsen sein muss) und in
   `OBERFLAECHE` in `app/spiel.mjs`,
4. seine Dateien in `DATEIEN` in `sw.js`,
5. seinen Abschnitt in [aufgaben.md](aufgaben.md).

## Speicher

`localStorage`, je Ort ein Schlüssel (`forest-of-numbers-zehn`, `forest-of-numbers-stellen`, `forest-of-numbers-mal`): `{ "gewachsen": 0 bis 4 }`,
die Zahl der geschafften Phasen. Ein
nicht lesbarer Wert fängt bei 0 an. Ohne `localStorage` spielt das Spiel und merkt sich nichts.

## Entwickeln

```sh
npm test    # alle Tests, laufen auch bei jedem Pull Request
npm start   # Spiel lokal unter http://localhost:8080
```

Hinter der Adresse: `?seed=5` bringt immer dieselben Rätsel, `?schnell` kürzt die Wartezeiten (für Tests im Browser),
`?offen` öffnet alle Orte.

Jede Datei unter `app/` und `src/` muss in `DATEIEN` in `sw.js` stehen, sonst fehlt sie offline. `test/app.test.mjs`
prüft das. Ändert sich eine Datei, wird `SPEICHER` hochgezählt, damit Geräte den alten Vorrat wegräumen.
