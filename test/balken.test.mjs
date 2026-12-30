// Forest of Numbers, Ort „Säulen ablesen“ (Entscheidung 70): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NAMEN, STRICHE, oben, halbe, hoehen, aendere, passt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/balken.mjs';
import { zaehleTypische } from './typisch.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1), typisch = zaehleTypische();

test('Ablesen, wiederfinden, zusammenzählen', () => {
  const r = { leiter: 5, w: [10, 25, 5, 15], i: 1, j: 2 };
  assert.equal(loesung({ ...r, frage: 'wert', j: -1 }), 25);
  assert.equal(loesung({ ...r, frage: 'summe' }), 30);
  assert.equal(loesung({ ...r, frage: 'finde', j: -1 }), NAMEN[1]);
  assert.deepEqual(zeile({ ...r, frage: 'wert', j: -1 }), [{ ding: 1 }, '→', null]);
  assert.deepEqual(zeile({ ...r, frage: 'finde', j: -1 }), [25, '→', null]);
  assert.deepEqual(zeile({ ...r, frage: 'summe' }), [{ korb: [1, 2] }, '→', null], 'kein Rechenzeichen zwischen Bildern');
  assert.equal(passt({ ...r, frage: 'finde', j: -1, w: [25, 25, 5, 15] }), false, 'nur ein Ding hat diese Zahl');
  assert.equal(passt({ ...r, frage: 'summe', i: 1, j: 3 }), false, 'die Summe passt noch ins Bild');
  assert.equal(passt({ ...r, frage: 'wert', j: -1, w: [10, 24, 5, 15] }), false);
  assert.deepEqual([1, 2, 5, 10].map(halbe), [1, 1, 5, 5]);
});

test('Freies Spiel: jede Säule bis sechs, das letzte Ding lässt sich wegnehmen', () => {
  let v = [];
  for (let k = 0; k < 9; k++) v = aendere(v, 1);
  assert.deepEqual(hoehen(v), [0, STRICHE, 0]);
  assert.deepEqual(hoehen(aendere(aendere(v, 2), 'weg')), [0, STRICHE, 0]);
  assert.deepEqual(aendere([], 'weg'), []);
});

test('Jede Phase: gültige Diagramme mit vier verschiedenen Säulen', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every((r) => passt(r) && new Set(r.w).size === 4 && (r.frage === 'finde' || loesung(r) <= oben(r))));
    if (phase === 'entdecken') assert(liste.every((r) => r.leiter === 1 && r.bild === 'dinge'));
    if (phase === 'anwenden') {
      assert.deepEqual(['wert', 'finde', 'summe'].map((f) => liste.filter((r) => r.frage === f).length), [4, 3, 3]);
      assert.equal(liste.filter((r) => r.frage === 'wert' && r.w[r.i] % r.leiter).length, 2, 'zwei Säulen enden zwischen zwei Strichen');
      for (const r of liste) assert.deepEqual(ausSchluessel(schluessel(r)), r);
    }
    for (const r of liste.filter((x) => x.eingabe === 'zahl')) { const s = halbe(r.leiter), L = loesung(r); typisch('ein Schritt daneben', r.wahl.includes(L + s) || r.wahl.includes(L - s)); }
  }
});
typisch.pruefe();

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'wert|2|2,4,6|0|-1', 'wert|3|3,6,9,12|0|-1', 'wert|2|2,4,6,8|4|-1', 'summe|2|2,4,6,8|1|1', 'mehr|2|2,4,6,8|1|0', 'finde|2|2,4,6,8|1|0', 'finde|2|2,4,4,8|1|-1', 'wert|2|2,4,6,8|0|-1|9']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const r = { frage: 'wert', leiter: 2, w: [2, 4, 6, 8], i: 1, j: -1 };
  assert.equal(pruefe(r, '4').richtig, true);
  for (const x of ['', null, '2']) assert.equal(pruefe(r, x).richtig, false);
});
