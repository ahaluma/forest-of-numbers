// Forest of Numbers, Ort „Punkt vor Strich“ (Entscheidung 75): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALLE, ANFANG, FORMEN, alsPunkte, aendere, passt, strichZuerst, zaehlt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/vorrang.mjs';
import { zaehleTypische } from './typisch.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1), typisch = zaehleTypische();

test('Lösung, der häufigste Fehler und die Zeile je Form', () => {
  const r = { a: 2, b: 3, c: 4 };
  assert.deepEqual([loesung({ ...r, form: 'plus' }), strichZuerst({ ...r, form: 'plus' })], [14, 20]);
  assert.deepEqual([loesung({ ...r, form: 'hinten' }), strichZuerst({ ...r, form: 'hinten' })], [14, 18]);
  assert.deepEqual([loesung({ ...r, form: 'klammer' }), strichZuerst({ ...r, form: 'klammer' })], [20, 14]);
  assert.deepEqual([loesung({ form: 'minus', a: 20, b: 3, c: 4 }), strichZuerst({ form: 'minus', a: 20, b: 3, c: 4 })], [8, 68]);
  assert.deepEqual(zeile({ ...r, form: 'plus' }), [2, '+', 3, '×', 4, '=', null]);
  assert.deepEqual(zeile({ ...r, form: 'hinten' }), [3, '×', 4, '+', 2, '=', null]);
  assert.deepEqual(zeile({ ...r, form: 'klammer' }), ['(2', '+', '3)', '×', 4, '=', null]);
  // Dieselbe Rechnung, wie JavaScript sie liest
  for (const x of ALLE) assert.equal(loesung(x), Function(`return ${zeile(x).slice(0, -2).join('').replaceAll('×', '*').replaceAll('−', '-')}`)(), schluessel(x));
});

test('Freies Spiel: Punkte gibt es ab zwei Reihen', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 'b', 1)), true);
  assert.equal(aendere({ a: 6, b: 5 }, 'a', 1).a, 6);
  assert.equal(aendere({ a: 1, b: 1 }, 'a', -1).a, 1);
});

test('Jede Phase: gültig, keine doppelt, und Plus zuerst ergibt immer etwas anderes', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every((r) => passt(r) && strichZuerst(r) !== loesung(r)));
    assert.equal(new Set(liste.map(schluessel)).size, liste.length);
    assert(liste.filter((r) => r.bild === 'punkte').every(alsPunkte));
    if (phase === 'entdecken') assert.deepEqual(liste.map((r) => r.form), ['plus', 'plus', 'hinten', 'minus', 'klammer']);
    if (phase === 'anwenden') assert.deepEqual(FORMEN.map((f) => liste.filter((r) => r.form === f).length), [3, 2, 3, 2]);
    for (const r of liste.filter((x) => x.wahl && x.form !== 'minus')) typisch('Plus zuerst gerechnet oder die Klammer übersehen', r.wahl.includes(strichZuerst(r)));
  }
});
typisch.pruefe();

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'plus|2|3', 'plus|2|1|4', 'minus|10|3|4', 'klammer|8|3|2', 'anders|2|3|4']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const r = ausSchluessel('plus|2|3|4');
  assert.equal(pruefe(r, '14').richtig, true);
  for (const x of ['', null, '20', 'x']) assert.equal(pruefe(r, x).richtig, false);
});
