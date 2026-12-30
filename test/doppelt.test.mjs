// Forest of Numbers, Ort „Verdoppeln und Halbieren“ (Entscheidung 11): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX, lege, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/doppelt.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Freies Spiel: Punkte dazu und weg zwischen 0 und 10', () => {
  assert.equal(lege(3, 1), 4);
  assert.equal(lege(0, -1), 0);
  assert.equal(lege(MAX, 1), MAX);
});

test('Entdecken: fünf Mal verdoppeln am Spiegel, erst bis 5, dann bis 10, ohne das Beispiel', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.equal(r.length, 5);
    assert(r.every((x) => x.bild === 'spiegel' && x.offen && x.eingabe === 'zahl' && x.zeile === 'doppelt'));
    assert(r.slice(0, 3).every((x) => x.n <= 5) && r.slice(3).every((x) => x.n > 5 && x.n <= MAX));
    assert.equal(new Set(r.map((x) => x.n)).size, 5);
    assert(!r.some((x) => x.n === beispiel().n));
  }
});

test('Jedes Angebot: drei verschiedene Zahlen, genau eine stimmt, der typische Fehler ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    typisch('Fehler 1', r.wahl.includes(r.zeile === 'halb' ? 2 * r.n : r.n));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: Türme, dann halbieren, dann die Rechnung allein', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.eingabe} ${x.zeile}`),
      ['tuerme zahl doppelt', 'tuerme zahl doppelt', 'spiegel zahl halb', 'tuerme zahl halb', 'spiegel tasten doppelt', 'spiegel tasten halb']);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
    assert.equal(new Set(r.map((x) => x.n)).size, 6);
  }
});

test('Anwenden: sechs Mal verdoppeln, vier Mal halbieren, zehn verschiedene Rechnungen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert.equal(r.filter((x) => x.zeile === 'doppelt').length, 6);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen && x.n >= 2 && x.n <= MAX));
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('halb|11'), null);
});

test('Zeile und Ausspielen: Beim Halbieren steht dieselbe Zahl in zwei Feldern', () => {
  assert.deepEqual(zeile({ zeile: 'doppelt', n: 4 }), [4, '+', 4, '=', null]);
  assert.deepEqual(zeile({ zeile: 'halb', n: 4 }), [null, '+', null, '=', 8]);
  assert.equal(loesung({ zeile: 'halb', n: 4 }), 4);
  assert.deepEqual(pruefe({ zeile: 'doppelt', n: 4 }, 8), { richtig: true, antwort: 8, fehlt: 0, zuViel: 0 });
  assert.deepEqual(pruefe({ zeile: 'doppelt', n: 4 }, 4), { richtig: false, antwort: 4, fehlt: 4, zuViel: 0 }, 'nur eine Seite gezählt');
  assert.deepEqual(pruefe({ zeile: 'doppelt', n: 4 }, 9), { richtig: false, antwort: 9, fehlt: 0, zuViel: 1 });
  assert.deepEqual(pruefe({ zeile: 'halb', n: 4 }, 8), { richtig: false, antwort: 8, fehlt: 0, zuViel: 4 }, 'das Ganze statt der Hälfte');
  assert.deepEqual(pruefe({ zeile: 'halb', n: 4 }, 3), { richtig: false, antwort: 3, fehlt: 1, zuViel: 0 });
});

typisch.pruefe();
