// Forest of Numbers, Ort „Fläche vom Dreieck“ (Entscheidung 80): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, SPIEL_H, aendere, flaeche, passt, zaehlt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/dreieck.mjs';
import { zaehleTypische } from './typisch.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1), typisch = zaehleTypische();
const r = { g: 6, h: 4, p: 2 };

test('Lösung und Zeile je Frage', () => {
  assert.deepEqual([loesung({ ...r, frage: 'flaeche' }), loesung({ ...r, frage: 'hoehe' })], [12, 4]);
  assert.deepEqual(zeile({ ...r, frage: 'flaeche' }), [6, '×', 4, '÷', 2, '=', null]);
  assert.deepEqual(zeile({ ...r, frage: 'hoehe' }), [6, '×', null, '÷', 2, '=', 12]);
  assert.equal(passt({ g: 5, h: 3, p: 1 }), false, 'die Fläche geht nicht auf');
});

test('Freies Spiel: Die Spitze verschieben ändert die Fläche nicht', () => {
  assert.equal(zaehlt(ANFANG), false);
  const x = aendere(ANFANG, 'p', 1);
  assert.equal(zaehlt(x), true);
  assert.equal(flaeche(x), flaeche(ANFANG));
  assert.equal(aendere(ANFANG, 'p', -1), ANFANG);
  const hoch = { ...ANFANG, h: SPIEL_H[1] };
  assert.equal(aendere(hoch, 'h', 1), hoch);
});

test('Jede Phase: gültig, keine Rechnung doppelt, erst rechtwinklig, dann schief', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every(passt));
    assert.equal(new Set(liste.map((x) => `${x.g}|${x.h}`)).size, liste.length);
    if (phase === 'entdecken') assert.deepEqual(liste.map((x) => x.p > 0 && x.p < x.g), [false, false, true, true, true]);
    if (phase === 'anwenden') assert.equal(liste.filter((x) => x.frage === 'hoehe').length, 3);
    for (const x of liste.filter((y) => y.wahl && y.frage === 'flaeche')) typisch('das Halbieren vergessen oder addiert', x.wahl.some((w) => w === 2 * flaeche(x) || w === x.g + x.h));
  }
});
typisch.pruefe();

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'flaeche|6|4', 'flaeche|5|3|1', 'flaeche|6|4|7', 'anders|6|4|2', 'hoehe|6|4|2|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const x = ausSchluessel('flaeche|6|4|2');
  assert.equal(schluessel(x), 'flaeche|6|4|2');
  assert.equal(pruefe(x, '12').richtig, true);
  for (const a of ['', null, 'x', '24']) assert.equal(pruefe(x, a).richtig, false);
});
