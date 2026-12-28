// Forest of Numbers, Ort „Vergleichen“ (Entscheidung 13): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX, SPIEL_MAX, ZEICHEN, vergleiche, aendere, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/vergleich.mjs';
import { FRAGEN } from '../src/ort.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);
const zaehle = (r, z) => r.filter((x) => loesung(x) === z).length;

test('Vergleichen und freies Spiel', () => {
  assert.deepEqual([vergleiche(2, 5), vergleiche(5, 5), vergleiche(7, 5)], ZEICHEN);
  assert.deepEqual(aendere({ a: 3, b: 4 }, 'a', 1), { a: 4, b: 4 });
  assert.deepEqual(aendere({ a: 0, b: SPIEL_MAX }, 'a', -1), { a: 0, b: SPIEL_MAX });
  assert.deepEqual(aendere({ a: 0, b: SPIEL_MAX }, 'b', 1), { a: 0, b: SPIEL_MAX });
});

test('Entdecken: fünf Paare bis 10, erst deutlich verschieden, dann gleich, dann knapp', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.equal(r.length, 5);
    assert(r.every((x) => x.bild === 'paare' && x.offen && x.a >= 1 && x.b >= 1 && x.a <= 10 && x.b <= 10));
    assert(r.slice(0, 2).every((x) => Math.abs(x.a - x.b) >= 3));
    assert.equal(loesung(r.at(2)), '=');
    assert(r.slice(3).every((x) => Math.abs(x.a - x.b) === 1));
    assert.deepEqual([zaehle(r, '<'), zaehle(r, '='), zaehle(r, '>')], [2, 1, 2]);
    assert.equal(new Set(r.map(schluessel)).size, 5);
    assert(!r.some((x) => schluessel(x) === schluessel(beispiel())));
  }
});

test('Jedes Rätsel bietet die drei Zeichen an, genau eines stimmt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) for (const r of raetselFuer(phase, seed)) {
    assert.deepEqual(r.wahl, ZEICHEN);
    assert.equal(r.eingabe, 'zahl');
    assert.equal(r.wahl.filter((z) => pruefe(r, z).richtig).length, 1);
    assert(r.a >= 0 && r.b >= 0 && r.a <= MAX && r.b <= MAX);
  }
});

test('Verbinden: am Zahlenstrahl, erst bis 10, dann bis 20, dann zugedeckt', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.equal(r.length, 6);
    assert(r.every((x) => x.bild === 'strahl'));
    assert(r.slice(0, 2).every((x) => x.a <= 10 && x.b <= 10));
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
    assert.equal(new Set(r.map(schluessel)).size, 6);
  }
});

test('Anwenden: zehn verschiedene Vergleiche bis 20, vier kleiner, vier größer, zwei gleich', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert.deepEqual([zaehle(r, '<'), zaehle(r, '='), zaehle(r, '>')], [4, 2, 4]);
    assert(r.every((x) => !x.offen));
    assert.equal(new Set(r.map(schluessel)).size, 10);
    assert(r.filter((x) => Math.abs(x.a - x.b) >= 1 && Math.abs(x.a - x.b) <= 2).length >= 4, 'knappe Vergleiche');
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('3|21'), null);
});

test('Zeile und Ausspielen', () => {
  assert.deepEqual(zeile({ a: 3, b: 7 }), [3, null, 7]);
  assert.deepEqual(pruefe({ a: 3, b: 7 }, '<'), { richtig: true, antwort: '<', soll: '<', mehr: 4 });
  assert.deepEqual(pruefe({ a: 3, b: 7 }, '>'), { richtig: false, antwort: '>', soll: '<', mehr: 4 });
  assert.equal(pruefe({ a: 3, b: 7 }, 4).richtig, false);
});
