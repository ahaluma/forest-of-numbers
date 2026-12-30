// Forest of Numbers, Ort „Prozent“ (Entscheidung 37): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TEILE, EIN_TEIL, GANZE, ANFANG, anteil, aendere, zaehlt, passt, schreibe, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/prozent.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Anteil und was passt: ganze Ergebnisse, nie 100 als ganze Zahl', () => {
  assert.equal(anteil(25, 80), 20);
  assert.equal(anteil(10, 150), 15);
  assert.equal(passt(25, 80), true);
  assert.equal(passt(25, 30), false, '7,5 ist keine ganze Zahl');
  assert.equal(passt(25, 100), false);
  assert.equal(passt(50, 100), false);
  assert.equal(passt(40, 50), false, '40 % wird hier nicht gerechnet');
  assert.equal(passt(10, 100), false);
  assert.equal(passt(50, 250), false);
  for (const [p, k] of Object.entries(EIN_TEIL)) assert.equal(100 / p, k);
  for (const [p, k] of Object.entries(TEILE)) assert(Number.isInteger((p * k) / 100), `${p} % sind ganze Teile von ${k}`);
});

test('Freies Spiel: Zehnerschritte von 0 bis 100 Prozent, fünf ganze Zahlen, immer ein ganzes Ergebnis', () => {
  assert.deepEqual(aendere(ANFANG, 'p', 1), { p: 20, g: 40 });
  assert.deepEqual(aendere({ p: 100, g: 40 }, 'p', 1), { p: 100, g: 40 });
  assert.deepEqual(aendere({ p: 0, g: 40 }, 'p', -1), { p: 0, g: 40 });
  assert.deepEqual(aendere({ p: 30, g: 40 }, 'g', 1), { p: 30, g: 50 });
  assert.deepEqual(aendere({ p: 30, g: 200 }, 'g', 1), { p: 30, g: 200 });
  assert.deepEqual(aendere({ p: 30, g: 20 }, 'g', -1), { p: 30, g: 20 });
  assert.equal(zaehlt({ p: 0, g: 40 }), false);
  assert.equal(zaehlt({ p: 100, g: 40 }), false);
  assert.equal(zaehlt({ p: 30, g: 40 }), true);
  for (const g of GANZE) for (let p = 0; p <= 100; p += 10) assert(Number.isInteger(anteil(p, g)), `${p} % von ${g}`);
});

test('Lösung und Zeile je Frage', () => {
  assert.equal(loesung({ frage: 'prozent', p: 34, g: 100 }), 34);
  assert.equal(loesung({ frage: 'teil', p: 25, g: 100 }), 4);
  assert.equal(loesung({ frage: 'wert', p: 25, g: 80 }), 20);
  assert.deepEqual(zeile({ frage: 'prozent', p: 34 }), [null, '%']);
  assert.deepEqual(zeile({ frage: 'bruch', p: 34 }), [[34, 100], '=', null, '%']);
  assert.deepEqual(zeile({ frage: 'dezimal', p: 34 }), [schreibe(34), '=', null, '%']);
  assert.deepEqual(zeile({ frage: 'teil', p: 25 }), ['25 %', '=', [1, null]]);
  assert.deepEqual(zeile({ frage: 'wert', p: 25, g: 80 }), ['25 %', '×', 80, '=', null]);
});

test('Entdecken: drei Mal das Quadrat, dann die Hälfte, dann ein anderer einfacher Teil', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.frage}`), ['feld prozent', 'feld bruch', 'feld dezimal', 'teile teil', 'teile teil']);
    assert(r.every((x) => x.offen && x.eingabe === 'zahl' && x.g === 100));
    assert(r.slice(0, 3).every((x) => x.p >= 12 && x.p <= 89 && x.p % 10 !== 0 && x.p % 11 !== 0 && x.p !== 23));
    assert.equal(new Set(r.slice(0, 3).map((x) => x.p)).size, 3);
    assert.equal(r[3].p, 50);
    assert([25, 20, 10].includes(r[4].p));
  }
});

test('Jedes Angebot: drei verschiedene Zahlen, genau eine stimmt, ein typischer Fehler ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${r.frage} ${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    if (r.frage === 'wert') typisch('Fehler 1', r.wahl.includes(r.p) || r.wahl.includes(r.g - r.p));
    if (r.frage === 'prozent') typisch('die leeren Kästchen gezählt', r.wahl.includes(100 - r.p));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: Hälfte, Viertel, Zehntel, dann ein Vielfaches, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => x.p).slice(0, 3), [50, 25, 10]);
    assert([75, 20, 30].includes(r[3].p));
    assert.deepEqual(r.slice(4).map((x) => x.p), [50, 10]);
    assert(r.every((x) => x.bild === 'band' && x.frage === 'wert' && passt(x.p, x.g)));
    assert(r.slice(0, 4).every((x) => x.offen && x.eingabe === 'zahl') && r.slice(4).every((x) => !x.offen && x.eingabe === 'tasten'));
    assert.equal(new Set(r.map(schluessel)).size, 6);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, höchstens drei Ziffern', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen && x.frage === 'wert' && passt(x.p, x.g)));
    assert.deepEqual(r.map((x) => x.p).sort((a, b) => a - b), [10, 10, 20, 20, 25, 25, 30, 50, 50, 75]);
    assert(r.every((x) => loesung(x) >= 1 && loesung(x) <= 150));
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('25|30'), null);
  assert.equal(ausSchluessel('40|50'), null);
  assert.equal(ausSchluessel('unsinn'), null);
});

typisch.pruefe();
