// Forest of Numbers, Ort „Durchschnitt“ (Entscheidung 76): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, aendere, mittel, passt, schreibe, zaehlt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/mittel.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

test('Lösung und Zeile: der Durchschnitt oder die fehlende Zahl', () => {
  const r = { werte: [2, 7, 3] };
  assert.equal(mittel(r), 4);
  assert.equal(loesung({ ...r, frage: 'mittel' }), 4);
  assert.equal(loesung({ ...r, frage: 'fehlt' }), 3);
  assert.deepEqual(zeile({ ...r, frage: 'mittel' }), ['(2', '+', 7, '+', '3)', '÷', 3, '=', null]);
  assert.deepEqual(zeile({ ...r, frage: 'fehlt' }), ['(2', '+', 7, '+', null, ')', '÷', 3, '=', 4]);
  assert.equal(passt([2, 3]), false, 'geht nicht auf');
  assert.equal(passt([4, 4]), false, 'schon gleich hoch');
});

test('Freies Spiel: die Mitte von zwei Zahlen, auch eine halbe', () => {
  assert.equal(zaehlt(ANFANG), false);
  const lage = aendere(ANFANG, 'a', 1);
  assert.equal(zaehlt(lage), true);
  assert.equal(schreibe(lage), '5,5');
  assert.equal(schreibe({ a: 3, b: 7 }), '5');
  assert.equal(aendere({ a: 9, b: 1 }, 'a', 1).a, 9);
});

test('Jede Phase: gültige Zahlen, keine Menge doppelt, der Durchschnitt liegt dazwischen', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every((r) => passt(r.werte) && mittel(r) > Math.min(...r.werte) && mittel(r) < Math.max(...r.werte)));
    assert.equal(new Set(liste.map((r) => [...r.werte].sort((a, b) => a - b).join())).size, liste.length);
    if (phase === 'entdecken') assert.deepEqual(liste.map((r) => r.werte.length), [2, 2, 3, 3, 2]);
    if (phase === 'anwenden') assert.deepEqual([2, 3, 4].map((n) => liste.filter((r) => r.werte.length === n).length), [4, 4, 2]);
    // Den Durchschnitt selbst zu nennen, muss bei der fehlenden Zahl falsch sein.
    assert(liste.filter((r) => r.frage === 'fehlt').every((r) => loesung(r) !== mittel(r)));
  }
});

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'mittel|2', 'mittel|2|3', 'mittel|2|13|3', 'anders|2|4', 'mittel|2|x', 'mittel|1|2|3|4|5']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const r = ausSchluessel('mittel|2|7|3');
  assert.equal(schluessel(r), 'mittel|2|7|3');
  assert.equal(pruefe(r, '4').richtig, true);
  for (const x of ['', null, '12', 'x']) assert.equal(pruefe(r, x).richtig, false);
});
