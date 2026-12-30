// Forest of Numbers, Ort „Das ganze Einmaleins“ (Entscheidung 20): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REIHEN, JE_MIN, JE_MAX, zerlege, aendere, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/einmaleins.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Zerlegen: fünf Reihen und der Rest ergeben zusammen das Ganze', () => {
  assert.deepEqual(zerlege(7, 6), { blau: 30, gelb: 12 });
  for (const r of REIHEN) for (let s = JE_MIN; s <= JE_MAX; s++) assert.equal(zerlege(r, s).blau + zerlege(r, s).gelb, r * s);
});

test('Freies Spiel: 6 bis 9 Reihen mit je 2 bis 9', () => {
  assert.deepEqual(aendere({ r: 6, s: 3 }, 'r', 1), { r: 7, s: 3 });
  assert.deepEqual(aendere({ r: 6, s: 3 }, 'r', -1), { r: 6, s: 3 });
  assert.deepEqual(aendere({ r: 9, s: 9 }, 'r', 1), { r: 9, s: 9 });
  assert.deepEqual(aendere({ r: 9, s: 9 }, 's', 1), { r: 9, s: 9 });
  assert.deepEqual(aendere({ r: 9, s: 2 }, 's', -1), { r: 9, s: 2 });
});

test('Entdecken: fünf geteilte Felder mit Zahlen, die gelben Reihen werden mehr', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.r).slice(0, 4), [6, 6, 7, 7]);
    assert(r[4].r >= 8);
    assert(r.every((x) => x.bild === 'feld' && x.offen && x.zahlen && x.eingabe === 'zahl' && x.s <= 6));
    assert.equal(new Set(r.map(schluessel)).size, 5);
    assert(!r.some((x) => schluessel(x) === schluessel(beispiel())));
  }
});

test('Jedes Angebot: drei verschiedene Zahlen, genau eine stimmt, „nur der blaue Teil“ ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    typisch('Fehler 1', r.wahl.includes(5 * r.s));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: das Feld ohne Zahlen, dann der Zahlenstrahl, dann die Rechnung allein', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.eingabe}`), ['feld zahl', 'feld zahl', 'strahl zahl', 'strahl zahl', 'feld tasten', 'feld tasten']);
    assert(r.every((x) => !x.zahlen && REIHEN.includes(x.r)));
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
    assert.equal(new Set(r.map(schluessel)).size, 6);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, jede Zahl von Reihen zwei- bis dreimal', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen && x.s >= 3));
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const n of REIHEN) { const k = r.filter((x) => x.r === n).length; assert(k >= 2 && k <= 3, `${n} Reihen: ${k} Mal`); }
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('5|6'), null);
  assert.equal(ausSchluessel('7|10'), null);
});

test('Zeile und Prüfen: Das Ergebnis nennt beide Teile', () => {
  assert.deepEqual(zeile({ r: 7, s: 6 }), [7, '×', 6, '=', null]);
  assert.equal(loesung({ r: 7, s: 6 }), 42);
  assert.deepEqual(pruefe({ r: 7, s: 6 }, 42), { richtig: true, antwort: 42, blau: 30, gelb: 12 });
  assert.deepEqual(pruefe({ r: 7, s: 6 }, 30), { richtig: false, antwort: 30, blau: 30, gelb: 12 });
  assert.equal(pruefe({ r: 7, s: 6 }, '').richtig, false);
});

typisch.pruefe();
