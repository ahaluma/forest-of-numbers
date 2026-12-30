// Forest of Numbers, Ort „Teiler und Primzahlen“ (Entscheidung 79): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, PRIMZAHLEN, SPIEL, ZAHLEN, aendere, istPrim, paare, passt, teilerVon, zaehlt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/teiler.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

test('Teiler, Paare und Primzahlen', () => {
  assert.deepEqual(teilerVon(12), [1, 2, 3, 4, 6, 12]);
  assert.deepEqual(paare(12), [[1, 12], [2, 6], [3, 4]]);
  assert.deepEqual(PRIMZAHLEN, [5, 7, 11, 13, 17, 19, 23, 29, 31]);
  assert.equal(istPrim(1), false);
  assert(ZAHLEN.every((n) => teilerVon(n).length >= 4 && teilerVon(n).length <= 8));
});

test('Lösung und Zeile je Frage', () => {
  assert.deepEqual(zeile({ frage: 'luecke', n: 12, t: 4 }), [12, '→', 1, 2, 3, null, 6, 12]);
  assert.deepEqual(zeile({ frage: 'prim', n: 7, t: 0 }), [null, '→', 1, null]);
  assert.deepEqual([loesung({ frage: 'luecke', n: 12, t: 4 }), loesung({ frage: 'prim', n: 7, t: 0 })], [4, 7]);
});

test('Freies Spiel: Punkte gibt es für Zahlen mit nur einer Reihe', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 1)), true);
  assert.equal(aendere(SPIEL[0], -1), SPIEL[0]);
  assert.equal(aendere(SPIEL[1], 1), SPIEL[1]);
});

test('Jede Phase: keine Zahl doppelt, falsche Angebote teilen nicht, genau eine Primzahl', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert.equal(new Set(liste.map((x) => x.n)).size, liste.length);
    for (const x of liste) {
      if (x.frage === 'luecke') { assert(passt(x.n, x.t)); assert(!x.wahl || x.wahl.every((w) => w === x.t || x.n % w !== 0)); }
      else { assert.equal(x.wahl.filter(istPrim).length, 1); assert(x.wahl.every((w) => w === x.n || w % x.n !== 0), 'die Lösung stünde am Rechteck'); }
    }
    if (phase === 'anwenden') assert.equal(liste.filter((x) => x.frage === 'prim').length, 3);
  }
});

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'luecke|12', 'luecke|12|5', 'luecke|12|12', 'luecke|13|1', 'prim|7|9', 'prim|7|11|9', 'prim|9|15|21', 'prim|7|7|9']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  assert.equal(schluessel(ausSchluessel('prim|9|7|15')), 'prim|9|7|15');
  const x = ausSchluessel('luecke|12|4');
  assert.equal(pruefe(x, '4').richtig, true);
  for (const a of ['', null, 'x', '3']) assert.equal(pruefe(x, a).richtig, false);
});
