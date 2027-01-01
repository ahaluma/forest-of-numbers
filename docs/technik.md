# Technik

Stand: 31. Dezember 2026. Ein Überblick. Was und warum steht in [konzept.md](konzept.md) und
[entscheidungen.md](entscheidungen.md).

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `eltern.html` | die Elternseite: die einzige Seite mit Text, in Deutsch, Englisch und Nepali. Zeigt den Fortschritt je Kind und ändert das Alter, mit der Logik aus `src/` (Entscheidung 103). Sichert und lädt den Spielstand als Datei (Entscheidung 99) |
| `index.html` | die eine Seite, ohne Text und ohne Sprache (`lang="und"`) |
| `app/spiel.mjs` | die Welt und der Bildschirm eines Ortes, Ablauf der Phasen, Speichern |
| `app/profile.mjs` | wer spielt, neues Kind, Kind entfernen |
| `app/land.mjs` | die drei Fassungen in der Oberfläche: merken, jeden Text übersetzen, der Sprachknopf und der Elternknopf (Entscheidungen 56 und 58) |
| `app/raetsel.mjs` | ein Rätsel zeigen, die Antwort im Bild ausspielen, die Hand führen. Gilt für jeden Ort |
| `app/basis.mjs` | Bausteine: Elemente, Zeichen, Wesen, Hand, Baum |
| `app/orte/zehn.mjs`, `app/orte/stellen.mjs`, `app/orte/mal.mjs` | die Bilder und das freie Spiel eines Ortes |
| `app/ebenen.mjs` | die weiteren Ebenen im freien Spiel: zeigen, Entdeckungen zählen, der Knopf mit den Blättern (Entscheidung 97) |
| `app/ebenen/` | die Ebenen aller Orte als Beschreibungen, nach Themen: `zahlen`, `rechnen`, `brueche`, `formen`, `messen` |
| `app/bausteine.mjs` | der Bilderkasten für die Ebenen: Zahlenstrahl, Körbe, Karten, Waage, Kuchen, Stellentafel und mehr |
| `app/stil.css` | Aussehen und Bewegungen |
| `app/bilder/` | Symbole für die Installation |
| `src/ort.mjs` | was für jeden Ort gilt: Phasen, Versuche, Wertung, wann Anwenden endet, Stand (mit der Runde der letzten Übung und der Stufe der Pause), Anpassen |
| `src/uebungsstufen.mjs` | die Übungsstufen des Anwendens: wie viele ein Ort hat, welche Rechnungen in eine Stufe kommen, was die Hand vormacht |
| `src/profile.mjs` | die Kinder an diesem Gerät: anlegen, wählen, entfernen, Stand und Verlauf |
| `src/sicherung.mjs` | die Sicherung als Datei: packen, lesen und prüfen, mit dem Gerät vergleichen, übernehmen (Entscheidung 99) |
| `src/fortschritt.mjs`, `src/ortsnamen.mjs` | für die Elternseite: was geschafft ist und was schwerfällt, eine Rechnung als Text, die Namen der Orte in drei Sprachen |
| `src/land.mjs` | die drei Fassungen Deutsch, Englisch, Nepali: Ziffern und Zeichen, Wahl nach Gerätesprache, Übersetzen. Reine Logik |
| `src/wiederholen.mjs` | die gemischte Runde: wann ein Ort wieder dran ist, welche Orte in die Runde kommen, wie die Pause wächst |
| `src/welt.mjs` | die Orte in ihrer Reihenfolge und wann sich ein Weg öffnet |
| `src/orte/hundertstel.mjs` | der Ort „Hundertstel“: Rätsel und Prüfen. Reine Logik |
| `src/orte/prozent.mjs` | der Ort „Prozent“: Rätsel und Prüfen. Reine Logik |
| `src/orte/runden.mjs` | der Ort „Runden“: Rätsel und Prüfen. Reine Logik |
| `src/orte/volumen.mjs` | der Ort „Volumen“: Rätsel und Prüfen. Reine Logik |
| `src/orte/erweitern.mjs` | der Ort „Brüche erweitern“: Rätsel und Prüfen. Reine Logik |
| `src/orte/fuenf.mjs` | der Ort „Die Kraft der Fünf“: Rätsel und Prüfen. Reine Logik |
| `src/orte/kette.mjs`, `src/orte/formen.mjs` | die Orte „Muster aus Farben und Formen“ und „Formen erkennen“. Reine Logik |
| `src/orte/wachsen.mjs`, `src/orte/balken.mjs` | die Orte „Wachsende Folgen“ und „Säulen ablesen“. Reine Logik |
| `src/orte/anteil.mjs`, `src/orte/bruchplus.mjs`, `src/orte/dezimalplus.mjs` | die Orte „Bruchteil einer Menge“, „Brüche addieren und abziehen“ und „Plus und Minus mit Komma“. Reine Logik |
| `src/orte/rest.mjs`, `src/orte/vorrang.mjs`, `src/orte/mittel.mjs` | die Orte „Teilen mit Rest“, „Punkt vor Strich“ und „Durchschnitt“. Reine Logik |
| `src/orte/gewicht.mjs`, `src/orte/koerper.mjs`, `src/orte/teiler.mjs`, `src/orte/dreieck.mjs` | die Orte „Liter und Kilogramm“, „Körper und Netze“, „Teiler und Primzahlen“ und „Fläche vom Dreieck“. Reine Logik |
| `src/orte/drehen.mjs`, `src/orte/grossmal.mjs`, `src/orte/chance.mjs`, `src/orte/winkelsumme.mjs` | die Orte „Drehen und Schieben“, „Schriftlich mal mit zwei Stellen“, „Zufall“ und „Winkel im Dreieck“. Reine Logik |
| `src/orte/vierecke.mjs`, `src/orte/achsen.mjs`, `src/orte/kombi.mjs`, `src/orte/dreieckarten.mjs` | die Orte „Vierecke sortieren“, „Spiegelachsen“, „Möglichkeiten zählen“ und „Dreiecke sortieren“. Reine Logik |
| `src/formen.mjs` | Figuren mit genauen Ecken. Rechnet aus, wo rechte Winkel, parallele und gleich lange Seiten und Spiegelachsen sind |
| `src/orte/muster.mjs` | der Ort „Muster“: Rätsel und Prüfen. Reine Logik |
| `src/orte/winkel.mjs` | der Ort „Winkel“: Rätsel und Prüfen. Reine Logik |
| `src/orte/verhaeltnis.mjs` | der Ort „Verhältnis“: Rätsel und Prüfen. Reine Logik |
| `src/orte/tausch.mjs` | der Ort „Tauschaufgaben“: Rätsel und Prüfen. Reine Logik |
| `src/orte/schriftlich.mjs` | der Ort „Schriftlich plus“: Rätsel und Prüfen. Reine Logik |
| `src/orte/schriftminus.mjs` | der Ort „Schriftlich minus“: Rätsel und Prüfen. Reine Logik |
| `src/orte/schriftmal.mjs` | der Ort „Schriftlich mal“: Rätsel und Prüfen. Reine Logik |
| `src/orte/schriftgeteilt.mjs` | der Ort „Schriftlich geteilt“: Rätsel und Prüfen. Reine Logik |
| `src/orte/muenzen.mjs` | der Ort „Spielmünzen“: Rätsel und Prüfen. Reine Logik |
| `src/orte/laengen.mjs` | der Ort „Längen“: Rätsel und Prüfen. Reine Logik |
| `src/orte/symmetrie.mjs` | der Ort „Symmetrie“: Rätsel und Prüfen. Reine Logik |
| `src/orte/grosszahl.mjs` | der Ort „Große Zahlen“: Rätsel und Prüfen. Reine Logik |
| `src/orte/koordinaten.mjs` | der Ort „Koordinaten“: Rätsel und Prüfen. Reine Logik |
| `src/orte/hunderter.mjs` | der Ort „Hunderter“: Stellen, Rätsel und Prüfen. Reine Logik |
| `src/orte/tausender.mjs` | der Ort „Tausender“: Stellen, Rätsel und Prüfen. Reine Logik |
| `src/orte/bruchvgl.mjs` | der Ort „Brüche vergleichen“: Paare von Brüchen, Rätsel und Prüfen. Reine Logik |
| `src/orte/uebertrag.mjs` | der Ort „Über den Zehner bis 100“: Sprünge mit Halt am Zehner, Rätsel und Prüfen. Reine Logik |
| `src/orte/uhr.mjs` | der Ort „Uhr“: Zeit stellen, Rätsel und Prüfen. Reine Logik |
| `src/orte/umfang.mjs` | der Ort „Umfang“: Rätsel, der Weg außen herum und Prüfen. Reine Logik |
| `src/orte/waage.mjs` | der Ort „Waage“: Rätsel und Prüfen. Reine Logik |
| `src/orte/zehn.mjs` | der Ort „Ergänzen zur 10“: Rätsel und Prüfen. Reine Logik |
| `src/orte/stellen.mjs` | der Ort „Zehner und Einer“: Rätsel und Prüfen. Reine Logik |
| `src/orte/mal.mjs` | der Ort „Malnehmen als Reihen“: Rätsel und Prüfen. Reine Logik |
| `src/orte/bis100.mjs` | der Ort „Plus und Minus bis 100“: Rätsel und Prüfen. Reine Logik |
| `src/orte/bruch.mjs` | der Ort „Brüche als Teile“: Rätsel und Prüfen. Reine Logik |
| `src/orte/flaeche.mjs` | der Ort „Fläche“: Rätsel und Prüfen. Reine Logik |
| `src/orte/dezimal.mjs` | der Ort „Zehntel“: Rätsel und Prüfen. Reine Logik. Komma oder Punkt kommt aus `Intl.NumberFormat` |
| `src/orte/negativ.mjs` | der Ort „Unter null“: Rätsel und Prüfen. Reine Logik |
| `src/orte/einmaleins.mjs` | der Ort „Das ganze Einmaleins“: Rätsel und Prüfen. Reine Logik |
| `src/orte/hundert.mjs` | der Ort „Im Hunderterfeld“: Rätsel und Prüfen. Reine Logik |
| `src/orte/teilen.mjs` | der Ort „Teilen als Verteilen“: Rätsel und Prüfen. Reine Logik |
| `src/orte/plus.mjs`, `src/orte/doppelt.mjs` | die Orte „Plus und Minus bis 10“ und „Verdoppeln und Halbieren“ |
| `src/regeln.mjs` | wann Anwenden bestanden ist (Regel der Station) |
| `app/formen.mjs` | gezeichnete Formen und Dinge für Bilder, Rechenzeile und Knöpfe |
| `app/koerper.mjs` | gezeichnete Körper und ihre Netze |
| `app/muster.mjs` | Muster aus Kästchen und die Drehpfeile |
| `app/figuren.mjs` | zeichnet Figuren aus ihren Ecken und die Zeichen für Seiten, Winkel und Parallelen |
| `app/strahl.mjs` | ein Zahlenstrahl mit Bögen und Zeiger für mehrere Orte |
| `app/schilder.mjs` | das kleine Bild jedes Ortes für die Karte |
| `src/zufall.mjs` | Zufall mit Startwert |
| `src/angebote.mjs` | drei Antworten zur Auswahl, gleich für jeden Ort |
| `sw.js`, `manifest.webmanifest` | installierbar und offline |
| `test/` | Tests mit `node:test`. `dom.mjs` ersetzt darin den Browser, `typisch.mjs` prüft typische Fehler |
| `werkzeug/server.mjs` | kleiner Webserver für `npm start` |

Logik und Oberfläche sind getrennt: Alles unter `src/` läuft ohne Browser und ist getestet. Die Dateien unter `app/` fragen die
Logik und zeichnen.

## Ein Ort

Ein Ort ist eine Idee in vier Phasen (`PHASEN`). `raetselFuer(phase, seed)` liefert die Rätsel einer Phase als Daten:
Bild (`feld` oder `bruecke`), ob das Bild offen ist, Eingabe (`buendel`, `zahl`, `tasten`), Form der Rechnung und wie
viele schon da sind. `pruefe(raetsel, antwort)` sagt nicht nur richtig oder falsch, sondern auch, wie viel zu wenig
oder zu viel ist. Damit spielt die Oberfläche die Antwort im Bild aus.

Ein neuer Ort folgt den Regeln in [regeln.md](regeln.md) und bekommt:

1. eine Datei unter `src/orte/` mit `beispiel()`, `raetselFuer(phase, seed)`, `loesung(raetsel)`, `pruefe(raetsel,
   antwort)`, `zeile(raetsel)` (ein Feld oder zwei gleiche), `schluessel(raetsel)`, `ausSchluessel(text)` und
   `uebungsstufe(raetsel)` (0, 1 oder 2). `dazu(z)` darf Rechnungen liefern, die es nur auf einer späteren Stufe gibt,
2. eine Datei unter `app/orte/`, die `ort = { id, logik, ziffern, zeigeSpielen, bild, knopf }` liefert: `bild(raetsel)`
   gibt `{ svg, spiele(ergebnis), leere() }` zurück, `knopf(n, raetsel)` das Bild auf einem Knopf zum Auswählen.
   Stehen in der Zeile Bilder statt Zahlen, liefert die Logik dafür Objekte, und `stueck(teil)` zeichnet sie.
   `feldbild(n, raetsel)` zeichnet eine Antwort, die keine einfache Zahl ist, ins Feld. Mit `stellen` (eine Zahl oder eine Funktion des Rätsels) hat jede getippte Antwort
   genau so viele Ziffern, und `feldbild` zeichnet auch das leere Feld (☐,☐).
   Mit `spalten` (schriftlich plus und minus) steht eine getippte Rechnung untereinander, mit einem Feld je Ziffer, und
   die erste getippte Ziffer kommt nach rechts (Entscheidung 102),
3. einen Eintrag in `ORTE` in `src/welt.mjs` (mit `ab`: das passende Alter, und `braucht`: welcher Ort wie weit gewachsen sein muss) und in
   `OBERFLAECHE` in `app/spiel.mjs`,
4. sein Schild in `app/schilder.mjs` und seine Dateien in `DATEIEN` in `sw.js`,
5. eine oder zwei weitere Ebenen für das freie Spiel unter `app/ebenen/`. Eine Ebene ist nur eine Beschreibung: Anfang,
   Knöpfe, Sätze, Bild und was als Entdeckung zählt. Die Felder erklärt der Kopf von `app/ebenen.mjs`,
6. seinen Abschnitt in [aufgaben.md](aufgaben.md),
7. einen eigenen Test unter `test/` und eine Zeile in `LIES` in `test/bild.test.mjs`: Wie liest man die Antwort aus
   seinem Bild ab? `test/regeln.test.mjs` und `test/nachrechnen.test.mjs` prüfen ihn außerdem von selbst mit.

## Speicher

`localStorage`, ein Schlüssel für alle Kinder: `forest-of-numbers-profile`. Dazu `forest-of-numbers-fassung` mit `de`,
`en` oder `ne` für das ganze Gerät (Entscheidung 56). Die Elternseite liest und schreibt denselben Schlüssel
(Entscheidung 58). Sie liest auch die Ablage der Kinder und schreibt darin nur das Alter. Ein Spiel, das in einem anderen
Fenster offen ist, lädt sich dann neu, damit es das Alter nicht überschreibt (Entscheidung 103). Der Wert ist die Ablage aus `src/profile.mjs`:

```json
{ "aktiv": 1, "profile": [ { "id": 1, "name": "Mira", "alter": 7, "farbe": "#f28b6f",
    "staende": { "zehn": { "gewachsen": 3, "zurueck": false, "schwer": { "a+_|7": 2 } } },
    "verlauf": [ { "tag": 20815, "ort": "zehn", "phase": "anwenden", "ohne": 7, "mit": 2, "falsch": 1 } ] } ] }
```

- `gewachsen`: Zahl der geschafften Phasen (0 bis 4). `zurueck`: Das letzte Anwenden war nicht bestanden.
- `uebung`: Zahl der geschafften Übungsstufen. Fehlt sie, gilt ein ausgewachsener Ort als eine Stufe weit.
- `ebenen`: Zahl der geschafften Ebenen im freien Spiel. Fehlt sie an einem Baum, der schon wächst, gilt eine.
- `ruht`: die Runde, in der zuletzt eine Übungsstufe geschafft wurde. Zwei Runden lang lockt die Karte woanders hin.
- `schwer`: Rechnungen, die schwerfallen, mit einem Zähler von 1 bis 3. Der Schlüssel einer Rechnung kommt vom Ort
  (`schluessel(raetsel)`, zurück mit `ausSchluessel(text)`).
- `mitten`: eine angefangene Runde, `{ phase, seed, von, ergebnis }`. Aus `phase` und `seed` entstehen dieselben Rätsel
  noch einmal, `von` ist ihre Anzahl. Im Anwenden steht
  in `uebung` die Stufe. Fehlt, wenn keine Runde angefangen ist (Entscheidung 65).
- `gemischt` (am Kind): eine angefangene gemischte Runde, `{ folge, ergebnis }`. `folge` nennt je Aufgabe den Ort und
  den Schlüssel der Rechnung.
- `verlauf`: die letzten 200 Runden. `tag` zählt die Tage seit 1970 und dient nur der Auskunft.
- `runden`: wie viele Runden das Kind je gespielt hat. Danach richtet sich, wann ein ausgewachsener Ort wiederkommt:
  Sein Stand merkt sich in `runde`, die wievielte Runde seine letzte Übung war. Ein alter Stand mit einem Tag
  (`geuebt`) gilt als sofort fällig.

Beim Lesen wird alles geprüft: Ein kaputter Wert fängt leer an, ein kaputtes Profil fällt heraus. Ohne
`localStorage` spielt das Spiel und merkt sich nichts. Das Spiel bittet den Browser um dauerhaften Speicher
(`navigator.storage.persist()`).

### Sicherung als Datei

Die Elternseite schreibt alle Kinder in eine Datei `forest-of-numbers-JJJJ-MM-TT.json` und liest sie wieder (Entscheidung 99):

```json
{ "art": "forest-of-numbers-sicherung", "fassung": 1, "gesichert": "2026-12-31T12:00:00.000Z", "profile": [ … ] }
```

`profile` ist dasselbe wie in der Ablage und geht beim Lesen durch dieselbe Prüfung (`leseAblage`). Ein neues Feld am Kind
oder am Ort kommt also von selbst in die Datei, sobald `src/profile.mjs` oder `src/ort.mjs` es kennt. `fassung` wird nur
hochgezählt, wenn ein älteres Spiel die Datei falsch läse. Ist das Spiel
beim Laden in einem anderen Fenster offen, übernimmt es den neuen Stand. Sonst überschriebe es ihn.

Bis Entscheidung 8 hatte jeder Ort einen eigenen Schlüssel (`forest-of-numbers-zehn` und so weiter). Das erste Kind,
das angelegt wird, bekommt diesen Stand, danach werden die alten Schlüssel gelöscht.

## Entwickeln

```sh
npm test    # alle Tests, laufen auch bei jedem Pull Request
npm start   # Spiel lokal unter http://localhost:8080
```

### Wie Aufgaben entstehen und geprüft werden

- **Erzeugen:** Jeder Ort zieht Zahlen aus festen Bereichen und prüft Bedingungen (etwa „geht über den Zehner“). Passt
  eine Rechnung nicht oder kam sie in der Runde schon vor, zieht er neu. Derselbe Startwert bringt dieselben Aufgaben.
- **Lösung:** Sie wird aus den Zahlen der Aufgabe ausgerechnet (`loesung`). Eine Aufgabe ohne Lösung kann so nicht
  entstehen. `pruefe` vergleicht die Antwort des Kindes mit diesem Ergebnis.
- **Angebote:** Das richtige Ergebnis kommt immer in die Liste, dazu zwei typische Fehler, die ungleich dem Ergebnis
  sind.
- **Tests:** Dass es drei verschiedene Angebote sind, genau eines stimmt, jede Antwort tippbar ist und jede Runde ihre
  volle Zahl verschiedener Aufgaben hat, prüfen die Tests für einige hundert Startwerte je Ort.
  `GRUENDLICH=1 npm test` nimmt zehnmal so viele (Entscheidung 34).
  Auf GitHub laufen die Tests immer so, auch bei jedem Pull Request (Entscheidung 104).
- **Bild gegen Lösung:** `test/bild.test.mjs` liest an jedem Ort die Antwort aus dem gezeichneten Bild ab (Punkte zählen, am
  Zahlenstrahl ablesen, Winkel messen) und vergleicht sie mit `loesung`.
- **Rechnung gegen Lösung:** `test/nachrechnen.test.mjs` setzt die Lösung in die Rechenzeile ein und rechnet sie aus wie ein
  Taschenrechner, ohne `src/orte/` zu fragen.
- **Nicht geprüft:** ob ein Bild gut aussieht und ob sich etwas überdeckt. Das braucht das Auge.

Hinter der Adresse: `?seed=5` bringt immer dieselben Rätsel, `?schnell` kürzt die Wartezeiten (für Tests im Browser),
`?offen` öffnet alle Orte.

Jede Datei unter `app/` und `src/` muss in `DATEIEN` in `sw.js` stehen, sonst fehlt sie offline. `test/app.test.mjs`
prüft das. Ändert sich eine Datei, wird `SPEICHER` hochgezählt, damit Geräte den alten Vorrat wegräumen.
