// Forest of Numbers, Ort „Über den Zehner“ (Entscheidung 13): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ZEHN, MAX, FORMEN, aendere, raetselFuer, beispiel, loesung, schritte, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/zwanzig.mjs';
import { FRAGEN } from '../src/ort.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);
// Jede Rechnung geht wirklich über die 10
const ueber = (r) => (r.zeile === 'plus' ? r.a < ZEHN && r.a + r.b > ZEHN : r.a > ZEHN && r.a - r.b < ZEHN);

test('Freies Spiel und die zwei Schritte über die 10', () => {
  assert.deepEqual(aendere({ a: 8, b: 5 }, 'b', 1), { a: 8, b: 6 });
  assert.deepEqual(aendere({ a: 10, b: 0 }, 'a', 1), { a: 10, b: 0 });
  assert.deepEqual(aendere({ a: 10, b: 0 }, 'b', -1), { a: 10, b: 0 });
  assert.deepEqual(schritte({ zeile: 'plus', a: 8, b: 5 }), [2, 3]);
  assert.deepEqual(schritte({ zeile: 'minus', a: 13, b: 5 }), [3, 2]);
});

test('Entdecken: fünf Mal Plus im Zwanzigerfeld, erst 9 + …, dann 8 + …, dann weiter weg von der 10', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.slice(0, 3).map((x) => x.a), [9, 8, 7]);
    assert(r.slice(3).every((x) => x.a <= 6));
    assert(r.every((x) => x.bild === 'feld' && x.offen && x.eingabe === 'zahl' && x.zeile === 'plus' && ueber(x)));
    assert.equal(new Set(r.map(schluessel)).size, 5);
    assert(!r.some((x) => schluessel(x) === schluessel(beispiel())));
  }
});

test('Jedes Angebot: drei verschiedene Zahlen von 0 bis 20, genau eine stimmt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 0 && n <= MAX));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: Sprünge am Zahlenstrahl, dann Minus, dann die Rechnung allein', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.eingabe} ${x.zeile}`),
      ['strahl zahl plus', 'strahl tasten plus', 'feld zahl minus', 'strahl zahl minus', 'feld tasten plus', 'feld tasten minus']);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen) && r.every(ueber));
    assert.equal(new Set(r.map(schluessel)).size, 6);
  }
});

test('Anwenden: fünf Plus und fünf Minus, alle über den Zehner, zehn verschiedene', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    for (const f of FORMEN) assert.equal(r.filter((x) => x.zeile === f).length, 5);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen && ueber(x) && loesung(x) >= 2 && loesung(x) <= 18));
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('plus|3|4'), null, 'bleibt unter der 10');
  assert.equal(ausSchluessel('minus|15|3'), null, 'bleibt über der 10');
});

test('Zeile und Ausspielen', () => {
  assert.deepEqual(zeile({ zeile: 'plus', a: 8, b: 5 }), [8, '+', 5, '=', null]);
  assert.deepEqual(zeile({ zeile: 'minus', a: 13, b: 5 }), [13, '−', 5, '=', null]);
  assert.deepEqual(pruefe({ zeile: 'plus', a: 8, b: 5 }, 13), { richtig: true, antwort: 13, fehlt: 0, zuViel: 0 });
  assert.deepEqual(pruefe({ zeile: 'plus', a: 8, b: 5 }, 12), { richtig: false, antwort: 12, fehlt: 1, zuViel: 0 });
  assert.deepEqual(pruefe({ zeile: 'minus', a: 13, b: 5 }, 9), { richtig: false, antwort: 9, fehlt: 0, zuViel: 1 });
});
