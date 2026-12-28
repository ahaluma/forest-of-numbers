// Forest of Numbers, Ort „Plus und Minus bis 10“ (Entscheidung 11): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX, FORMEN, schritt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/plus.mjs';
import { FRAGEN } from '../src/ort.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);
const passt = (r) => r.a >= 1 && r.b >= 1 && (r.zeile === 'plus' ? r.a + r.b <= MAX : r.b < r.a && r.a <= MAX);

test('Freies Spiel: ein Schritt vor oder zurück zwischen 0 und 10, mit der Rechnung dazu', () => {
  assert.deepEqual(schritt(4, 1), { n: 5, rechnung: [4, '+', 1, '=', 5] });
  assert.deepEqual(schritt(4, -1), { n: 3, rechnung: [4, '−', 1, '=', 3] });
  assert.deepEqual(schritt(0, -1), { n: 0, rechnung: null });
  assert.deepEqual(schritt(MAX, 1), { n: MAX, rechnung: null });
});

test('Entdecken: fünf Mal im Zehnerfeld, erst drei Mal dazu, dann zwei Mal weg', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.zeile), ['plus', 'plus', 'plus', 'minus', 'minus']);
    assert(r.every((x) => x.bild === 'feld' && x.offen && x.eingabe === 'zahl' && passt(x)));
    assert(r.at(0).a + r.at(0).b <= 5 && r.at(3).a <= 5, 'erst kleine Zahlen');
    assert.equal(new Set(r.map(schluessel)).size, 5);
    assert(!r.some((x) => schluessel(x) === schluessel(beispiel())));
  }
});

test('Jedes Angebot: drei verschiedene Zahlen von 0 bis 10, genau eine stimmt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 0 && n <= MAX));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: erst der Sprung am Zahlenstrahl, dann die Rechnung allein, immer Plus und Minus im Wechsel', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.eingabe} ${x.zeile}`), ['strahl zahl plus', 'strahl zahl minus', 'strahl tasten plus', 'strahl tasten minus', 'feld tasten plus', 'feld tasten minus']);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen) && r.every(passt));
    assert.equal(new Set(r.map(schluessel)).size, 6);
  }
});

test('Anwenden: fünf Plus und fünf Minus, zehn verschiedene Rechnungen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    for (const f of FORMEN) assert.equal(r.filter((x) => x.zeile === f).length, 5);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen && passt(x)));
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.deepEqual(raetselFuer('anwenden', 7), raetselFuer('anwenden', 7));
  assert.equal(ausSchluessel('plus|9|5'), null);
  assert.equal(ausSchluessel('minus|3|3'), null);
});

test('Zeile und Ausspielen', () => {
  assert.deepEqual(zeile({ zeile: 'plus', a: 3, b: 2 }), [3, '+', 2, '=', null]);
  assert.deepEqual(zeile({ zeile: 'minus', a: 5, b: 2 }), [5, '−', 2, '=', null]);
  assert.equal(loesung({ zeile: 'minus', a: 5, b: 2 }), 3);
  assert.deepEqual(pruefe({ zeile: 'plus', a: 3, b: 2 }, 5), { richtig: true, antwort: 5, fehlt: 0, zuViel: 0 });
  assert.deepEqual(pruefe({ zeile: 'minus', a: 5, b: 2 }, 7), { richtig: false, antwort: 7, fehlt: 0, zuViel: 4 }, 'Minus als Plus gelesen');
  assert.deepEqual(pruefe({ zeile: 'plus', a: 3, b: 2 }, 4), { richtig: false, antwort: 4, fehlt: 1, zuViel: 0 });
  assert.equal(pruefe({ zeile: 'plus', a: 3, b: 2 }, '').richtig, false);
});
