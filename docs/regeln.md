# Regeln für jeden Ort

Diese Regeln gelten für jede Aufgabenart (jeden Ort) im Spiel, für die gebauten und für alle künftigen. Sie fassen
zusammen, was in [entscheidungen.md](entscheidungen.md) beschlossen wurde. Wer einen Ort baut oder ändert, geht diese
Liste durch. Was ein Test prüft, steht dabei: Bricht ein neuer Ort eine solche Regel, schlägt `npm test` fehl.

Wie die einzelnen Orte aussehen, steht in [aufgaben.md](aufgaben.md). Warum das Spiel so gebaut ist, steht in
[konzept.md](konzept.md).

## Ohne Wörter

1. **Das Kind sieht keine Wörter.** Nur Bilder, Zahlen und Zeichen (+, −, ×, ÷, =, ≈, <, >, →, ☐). Einheitenzeichen, die
   in jeder Sprache gleich sind, gelten als Zeichen: °, %, cm, m, kg, g, ℓ,
   mℓ und min (Entscheidungen 49, 77 und 96). Eigenschaften von Figuren haben gezeichnete Zeichen: rechter Winkel, parallele
   Seiten, gleich lange Seiten, Spiegelachse (Entscheidungen 85 bis 87). Ausnahmen sind der Name
   des Spiels und der Name, den ein Kind für sein Profil tippt. Test: `test/app.test.mjs`.
2. **Text für Erwachsene steht nur auf der Elternseite** `eltern.html`, in Deutsch, Englisch und Nepali mit demselben
   Inhalt. Das Spiel verlinkt sie nur mit dem Elternknopf (ein großer und ein kleiner Mensch), ohne Wort. Er steht auf
   der Karte und auf den Seiten mit den Kindern. Test: `test/app.test.mjs`.
3. **Schreibweisen folgen dem Gerät**, wo sie sich zwischen Ländern unterscheiden, zum Beispiel Komma oder Punkt.
   Zahlen unter null stehen mit dem Minuszeichen (−3), nicht mit dem Bindestrich.

37. **Jeder Ort schreibt in der Grundform:** Ziffern 0 bis 9, × für mal, ÷ für geteilt und ein Komma vor den Zehnteln.
    Die Anzeige übersetzt das in die gewählte Fassung (Deutsch, Englisch oder Nepali). Der Sprachknopf (Deutsch,
    English, नेपाली) steht auf der Karte und auf den Seiten mit den Kindern, schaltet reihum um und gilt auch für die
    Elternseite. Kein Ort fragt das Gerät nach Sprache oder Land, und kein Ort liest Text vom Bildschirm zurück.
    Beschriftungen für Bildschirmleser (`aria-label`) bleiben in der Grundform. `test/land.test.mjs` prüft das.

40. **Rechenzeichen stehen nur, wo wirklich gerechnet wird.** Zwei Figuren stehen nie mit einem Plus da, wenn ihre Ecken
    gemeint sind: Viereck + Viereck sieht aus, als ergäbe es ein Achteck. Zwischen einer Figur und ihrer Eigenschaft steht
    ein Pfeil (Quadrat → 4 Ecken), kein Gleichheitszeichen (Entscheidung 95). Test: `test/formen.test.mjs`.
    Auch zwei Bilder von Dingen stehen nie mit Plus oder Minus da. Gehören sie zusammen, liegen sie in einem Korb.

41. **Die leichteste Schreibweise gewinnt** (Entscheidung 96). Vor jedem neuen oder geänderten Ort jede Aufgabe mit den Augen
    eines Kindes ansehen, das keine Erklärung bekommt: Was könnte es falsch lesen? Geht es einfacher? Dabei gilt:
    - Die Schreibweise ist nie schwerer als die Idee. Beim Spiegeln stehen drei Zahlen da, keine Gleichung.
    - „Von“ ist ein Pfeil, über dem steht, was mit der Zahl geschieht: 18 —1/3→ 6. Es ist kein Malzeichen.
    - Eine Dauer sieht nie aus wie eine Uhrzeit: 20 min, nicht 0:20.
    - Mehrere Zahlen hintereinander stehen jede in ihrem eigenen Kreis: 5 1 1 ist sonst 511.
    - Zur Wahl stehen ganze Antworten: 38 ≈ 40, nicht 38 ≈ ☐0 mit der 4.
    - Bilder und Schilder sind so groß, wie der Platz es erlaubt, und kein Zeiger oder Schild verdeckt eine Zahl.
    Tests: `test/regeln.test.mjs` (Bilder ohne Rechenzeichen) und die Tests der Orte.

## Eine Idee, vier Phasen

4. **Ein Ort lehrt genau eine mathematische Idee.** Er übt keine Sammlung von Aufgaben. Die Idee steht als erster
   Satz in seinem Abschnitt in aufgaben.md.
5. **Jeder Ort hat vier Phasen in fester Reihenfolge:** Spielen (frei, ohne Frage), Entdecken (fünf Rätsel im
   Hauptbild), Verbinden (sechs Rätsel: zweites Bild, dann Zeichen, zuletzt ohne Bild), Anwenden (Rechnungen ohne
   Bild, in Übungsstufen nach Regel 39). Im freien Spiel zählt richtig
   und falsch nicht, danach nach Regel 43. Test: `test/regeln.test.mjs`.
6. **Vor allem Neuen macht die Hand stumm ein Beispiel vor:** vor dem Entdecken, vor dem Verbinden (zweites Bild) und vor
   jeder neuen Übungsstufe, immer mit offenem Bild. Das Beispiel kommt in der Runde nicht noch einmal. Ist ein Ort ganz
   geschafft, entfällt es vor dem Verbinden und Anwenden (Entscheidung 93). Test: `test/uebungsstufen.test.mjs`.
7. **Von Stufe zu Stufe fällt eine Stütze weg:** erst das Bild mit Auswahl, dann Bild und Rechnung, dann nur die
   Rechnung mit Ziffernblock. Die Zahlen wachsen von klein nach groß.
8. **Jeder Ort hat ein passendes Alter** (`ab`) und einen Ort, der vorher gewachsen sein muss (`braucht`). Kinder ab
   diesem Alter finden ihn offen vor.

## Das Bild

9. **Ein Hauptbild und ein zweites Bild je Idee.** Das zweite zeigt dieselbe Idee anders, damit das Kind sie nicht
   an ein einziges Bild bindet.
42. **Das freie Spiel hat zwei oder drei Ebenen** (Entscheidung 97). Die erste ist das Hauptbild zum Ausprobieren. Jede weitere
    erklärt dieselbe Idee anders. Dabei gilt:
    - Sie zeigt etwas, das die erste nicht zeigt: eine Geschichte mit Dingen, ein anderes Bild oder andere Sätze. Dasselbe
      Bild mit größeren Zahlen ist keine Ebene. Hilft eine dritte Darstellung nicht, bleibt es bei zwei.
    - Ein Bildschirm zeigt eine Darstellung. Das Kind tippt selbst, und Bild und Sätze ändern sich zusammen.
    - Höchstens drei Sätze stehen über dem Bild, und jeder stimmt in jedem Zustand. Zusammengehörige Zahlen haben im
      Satz und im Bild dieselbe Farbe.
    - Hat eine Ebene Knöpfe, ist sie allein mit ihnen zu schaffen. Antippen im Bild darf dazukommen, aber nie nötig sein:
      Ein Kind sieht nicht, dass das Bild antwortet (Entscheidung 106).
    - Nichts ist richtig oder falsch. Drei bis sechs Entdeckungen genügen, dann geht es weiter.
    - Eine geschaffte Ebene bleibt geschafft und offen. Der Knopf mit den Blättern zeigt, wo das Kind ist.

    Test: `test/ebenen.test.mjs` rechnet jeden Satz nach und prüft, dass jede Ebene zu schaffen ist.
10. **Das Bild spielt die Antwort aus.** Es gibt kein Kreuz und keinen Ton für falsch. Das Bild zeigt, was die Antwort
    bewirkt: was fehlt, was zu viel ist, wo das Wesen landet. **Die Lösung zeigt es nach dem ersten Fehler nie**, weder
    als Zahl noch in Grün. Danach darf das Kind noch einmal. Test: `test/falsch.test.mjs`.
11. **Typische Fehler stehen unter den falschen Angeboten.** Bei jeder Auswahl gibt es drei verschiedene Angebote,
    genau eines stimmt. Die richtige Zahl ist etwa gleich oft die kleinste, die mittlere und die größte. Ein
    typischer Fehler steht deshalb nicht immer dabei, aber mindestens in jeder zweiten Auswahl. Dafür sorgt
    `src/angebote.mjs`. Test: `test/regeln.test.mjs` und der Test des Ortes.
12. **Jede Rechnung lässt sich als Bild öffnen.** Im Anwenden ist das Bild zugedeckt, der Knopf mit dem Auge öffnet
    es. Das zählt als Hilfe. Ist das Bild selbst die Aufgabe, etwa ein Diagramm, bleibt es zu sehen, und das Auge
    öffnet nur die Hilfslinien (Entscheidung 70). Dafür liegt jedes Rätselbild in einer Gruppe `bild`. Test: `test/app.test.mjs`.
13. **Nach zwei falschen Versuchen zeigt die Hand die Lösung**, und das Bild spielt sie aus.
14. **Das unbekannte Ding im Bild sieht aus wie das Feld in der Rechnung:** weiß mit blauem, gestricheltem Rand.
38. **Ton nur, wenn er etwas über die Mathematik sagt** (Entscheidung 66). Keine Hintergrundmusik und kein Ton für
    richtig oder falsch. Ein Ton, der beim Zählen mitzählt, ist erlaubt, braucht aber einen Knopf zum Stummschalten,
    und kein Ort darf ihn brauchen. Bisher hat das Spiel keinen Ton.

## Was das Kind sieht und tippt

15. **Zahlen stehen oben.** Was sich beim Tippen ändert, steht über dem, was getippt wird, nie darunter: Der Finger
    verdeckt sonst, was sich ändert. Im freien Spiel stehen die Zähler über dem Bild, in den Rätseln steht die
    Rechnung über den Knöpfen. Test: `test/app.test.mjs`.
16. **Plus und Minus auf Knöpfen sind dick gezeichnet.** Ändert ein Knopf Dinge einer Farbe, hat sein Zeichen diese
    Farbe, zum Beispiel Blau und Gelb wie die Punkte.
17. **Der Ziffernblock hat nur Ziffern.** Braucht eine Antwort ein Minus oder ein Komma, steht es schon in der
    Rechnung (3 − 5 = −☐) oder im Feld selbst (☐,☐ und ☐ × 4 + ☐, Entscheidungen 73 und 74). Sind Zeichen oder Formen gefragt (<, =, >, ●, ▲, ■), wählt das Kind aus. Wird
    schriftlich gerechnet, steht die Rechnung untereinander, und die Ziffern kommen in der Reihenfolge des Rechnens ins Feld:
    die Einer zuerst (Entscheidung 102). Test: `test/regeln.test.mjs` und `test/spalten.test.mjs`.
18. **Farbe ist nie das einzige Merkmal.** Richtig und falsch unterscheiden sich auch durch Form: durchgezogen oder
    gestrichelt, voll oder leer.
19. **Alles passt auf ein Handy** mit 360 × 640 Punkten, ohne Scrollen innerhalb eines Ortes. Knöpfe sind groß
    genug für einen Kinderfinger. Quer gehalten steht das Bild links, Rechnung und Knöpfe stehen rechts.

## Fortschritt

20. **Das Kind sieht immer, dass es vorangeht.** Im freien Spiel zeigen Punkte oben, wie viel es noch zu entdecken
    gibt. Sind alle voll, erscheint der Knopf zum Weitergehen. Er erscheint nie ohne Ankündigung. Test:
    `test/regeln.test.mjs`.
21. **In den Rätseln** zeigen Punkte oben, das wievielte Rätsel dran ist. **Am Ort** zeigt eine Leiste die vier
    Phasen, und der Baum wächst mit jeder Phase. Kleine Punkte zeigen unter dem ersten Kreis die Ebenen des freien
    Spiels und unter dem letzten die Übungsstufen. **Auf der Karte** hat jeder offene Ort vier kleine Punkte und jeder Ort sein eigenes Schild, ein kleines Bild seines Hauptbilds (`app/schilder.mjs`). Test:
    `test/schilder.test.mjs`.
22. **Ein geschlossener Ort zeigt, wie er sich öffnet:** ein Schloss mit drei Punkten für die Phasen am Ort davor.
    Ein Tipp darauf lässt die Hand auf diesen Ort zeigen.
23. **Nichts wird weggenommen.** Ein Baum schrumpft nicht. Es gibt keine Punkte, Münzen, Leben oder Serien, die
    reißen, und keine Zeitmessung. Verlässt das Kind eine Runde, geht sie später beim nächsten Rätsel weiter. Test:
    `test/mitten.test.mjs`.

## Üben

24. **Kurz.** Eine Runde Anwenden endet, sobald vier Rechnungen hintereinander beim ersten Versuch und ohne Bild stimmen.
    Wählt das Kind die Antworten aus, sind es sechs (Regel 43). Die
    Liste hat zehn verschiedene Rechnungen, mehr werden es nie. Test: `test/wiederholen.test.mjs`.
39. **In Übungsstufen.** Vier richtige Rechnungen zeigen eine Art, nicht die ganze Idee. Jeder Ort teilt sein Anwenden in
    zwei oder drei Stufen, vom Leichten zum Schweren. Jede ist eine eigene kurze Runde nach Regel 24. Zusammen decken sie
    jede Art ab, die der Ort lehrt. Unter den ersten vier Rechnungen einer späteren Stufe sind drei neue und eine frühere.
    Nach einer bestandenen Stufe ruht der Ort zwei Runden, damit das Kind dazwischen etwas anderes übt. Es darf trotzdem
    gleich weiterspielen. Eine geschaffte Stufe bleibt geschafft (Entscheidung 92). Test: `test/uebungsstufen.test.mjs`.
43. **Raten bringt nicht weiter** (Entscheidung 100). Entdecken ist geschafft, wenn mindestens vier der fünf Rätsel beim
    ersten Versuch stimmen, Verbinden bei mindestens fünf von sechs. Das Auge ist dort erlaubt, denn wer hinsieht, rät nicht. Sonst
    kommt die Phase noch einmal, mit neuen Rätseln und neuem Beispiel. Im Anwenden zählt eine ausgewählte Antwort in der Reihe
    zwei Drittel einer getippten. Weggehen und Wiederkommen bringt keinen neuen ersten Versuch. Raten schafft an keinem Ort
    mehr als etwa jede achte Runde Entdecken und jede zwanzigste Runde Verbinden oder Anwenden. Test: `test/raten.test.mjs`.
25. **Gemischt.** Ein ausgewachsener Ort kommt in gemischten Runden wieder: höchstens drei Orte, je zwei Rechnungen,
    abwechselnd. Dafür muss sich jede Rechnung aus dem Anwenden an ihrem Schlüssel wiedererkennen lassen
    (`schluessel` und `ausSchluessel`). Test: `test/regeln.test.mjs`.
26. **Verteilt, gezählt in gespielten Runden, nicht in Tagen.** Ein Ort ruht zwischen zwei Besuchen 3, 6, 12, 24 und
    48 Runden. Eine Runde ist jede gespielte Phase und jede gemischte Runde des Kindes. Gelingt der Besuch ohne Hilfe,
    wird die Pause länger, sonst beginnt sie wieder bei drei Runden. Nichts im Spiel rechnet damit, dass ein Kind
    über Wochen wiederkommt. Test: `test/wiederholen.test.mjs`.
27. **Angepasst.** Rechnungen, die einem Kind schwerfallen, kommen unter die ersten vier der nächsten Runde, denn nur
    diese sind sicher dran. Test: `test/regeln.test.mjs`. Ein nicht bestandenes Anwenden
    führt zurück zum Bild.
28. **Ohne Druck.** Das Spiel erinnert nicht und drängt nicht. Die gemischte Runde ist ein Knopf, der nur da ist,
    wenn Orte fällig sind.

## Dokumentation

29. **Jeder Ort steht in aufgaben.md**, in einfachen Worten und ohne Code, mit denselben Überschriften: Was das Kind
    lernen soll, Was es vorher können muss, Die Bilder, Ablauf, Schwierigkeitsstufen (mit den Übungsstufen), Typische Fehler und was das
    Bild zeigt, Noch nicht enthalten. Test: `test/doku.test.mjs`.
30. **Jede Entscheidung steht sofort in entscheidungen.md**, mit Datum und Grund. Dazu konzept.md oder technik.md
    und bei Bedarf das README.
31. **Code, Tests und Dokumentation ändern sich im selben Commit.** Sprache überall: Deutsch.
32. **Ändert sich eine Regel, ändert sich diese Datei** im selben Commit, und wo es geht, der Test dazu.

## Tests

33. **Die Logik eines Ortes ist rein** (`src/orte/`): ohne Bildschirm, mit festem Zufall je seed, und hat einen
    eigenen Test für Phasen, Angebote und Lösungen.
34. **Jede Datei unter `app/` und `src/` steht in `DATEIEN` in `sw.js`**, damit das Spiel offline läuft. Ändert sich
    eine, wird `SPEICHER` hochgezählt. Test: `test/regeln.test.mjs` und `test/app.test.mjs`.
35. **Jeder neue Ort wird im Browser bei 360 × 640 durch alle vier Phasen und alle Übungsstufen gespielt**, mit richtigen und falschen
    Antworten, bevor er in einen Pull Request kommt.
36. **Keine Abhängigkeiten, kein Bauschritt, kein Server, kein Konto.** Alles läuft auf dem Gerät, alle Daten bleiben
    dort.

45. **Bild und Lösung sagen dasselbe.** Zu jedem Ort steht in `test/bild.test.mjs`, wie man die Antwort aus seinem Bild
    abliest, ohne seine Logik zu fragen. `test/nachrechnen.test.mjs` rechnet jede Rechenzeile unabhängig nach. Auf GitHub
    laufen alle Tests gründlich, auch bei Pull Requests (Entscheidung 104).

## Noch nicht geprüft

Diese Regeln prüft noch kein Test, sie brauchen das Auge: 9, 14, 16, 18, 19, 22, 23 und 38. Die Prüfung
mit Kindern ist gemacht und bestanden (Entscheidung 105).
