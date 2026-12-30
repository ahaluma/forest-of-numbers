// Forest of Numbers, Ort „Im Hunderterfeld“ (Entscheidung 16): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { START, ZIELE, SCHRITTE, geh, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/hundert.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Gehen im Feld: zur Seite 1, nach unten 10, nicht über den Rand', () => {
  assert.equal(geh(25, 1), 26);
  assert.equal(geh(25, -10), 15);
  assert.equal(geh(30, 1), 30, 'am rechten Rand geht es nicht weiter');
  assert.equal(geh(31, -1), 31, 'am linken Rand auch nicht');
  assert.equal(geh(5, -10), 5);
  assert.equal(geh(95, 10), 95);
  assert.equal(geh(90, 10), 100);
});

test('Freies Spiel: Jedes Ziel ist vom vorigen aus zu erreichen und braucht beide Arten von Schritten', () => {
  assert.equal(ZIELE.length, 5);
  let pos = START;
  for (const ziel of ZIELE) {
    assert.notEqual(ziel, pos);
    // erst die Zehner, dann die Einer
    while (Math.floor((pos - 1) / 10) !== Math.floor((ziel - 1) / 10)) { const neu = geh(pos, ziel > pos ? 10 : -10); assert.notEqual(neu, pos); pos = neu; }
    while (pos !== ziel) { const neu = geh(pos, ziel > pos ? 1 : -1); assert.notEqual(neu, pos); pos = neu; }
  }
  assert.deepEqual(SCHRITTE, [1, -1, 10, -10]);
  assert(ZIELE.some((z, i) => Math.abs(z - (ZIELE[i - 1] ?? START)) >= 10) && ZIELE.some((z, i) => Math.abs(z - (ZIELE[i - 1] ?? START)) < 10));
});

test('Entdecken: fünf einzelne Schritte im Feld, in jede Richtung', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.d), [1, 10, -1, 10, -10]);
    assert(r.every((x) => x.bild === 'feld' && x.offen && x.eingabe === 'zahl'));
    assert.equal(new Set(r.map((x) => x.n)).size, 5);
    assert(!r.some((x) => x.n === beispiel().n));
  }
});

test('Jedes Rätsel: Der Start liegt nicht am Rand, das Ergebnis im Feld', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) for (const r of raetselFuer(phase, seed)) {
    assert(r.n >= 11 && r.n <= 89 && r.n % 10 >= 2, schluessel(r));
    assert(loesung(r) >= 1 && loesung(r) <= 99, schluessel(r));
  }
});

test('Jedes Angebot: drei verschiedene Zahlen im Feld, genau eine stimmt, der Schritt in falscher Größe ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1 && n <= 100 && n !== r.n));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    const andere = Math.abs(r.d) === 1 ? r.n + r.d * 10 : r.n + r.d / 10;
    typisch('Fehler 1', r.wahl.includes(andere));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: zwei weite Schritte im Feld, dann Stangen, dann die Rechnung allein', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.eingabe}`), ['feld zahl', 'feld zahl', 'stangen zahl', 'stangen zahl', 'stangen tasten', 'stangen tasten']);
    assert(Math.abs(r[0].d) >= 20 && r[0].d > 0 && r[1].d <= -20);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
    assert(r.every((x) => x.d % 10 === 0));
  }
});

test('Anwenden: zehn verschiedene Rechnungen mit Zehnerschritten, hin und zurück', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen));
    assert.deepEqual(r.map((x) => x.d).sort((a, b) => a - b), [-30, -20, -10, -10, -10, 10, 10, 10, 20, 30]);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('30|10'), null, 'voller Zehner');
  assert.equal(ausSchluessel('25|1'), null);
  assert.equal(ausSchluessel('15|-20'), null);
});

test('Zeile und Prüfen', () => {
  assert.deepEqual(zeile({ n: 47, d: 10 }), [47, '+', 10, '=', null]);
  assert.deepEqual(zeile({ n: 63, d: -20 }), [63, '−', 20, '=', null]);
  assert.deepEqual(pruefe({ n: 47, d: 10 }, 57), { richtig: true, antwort: 57, imFeld: true });
  assert.deepEqual(pruefe({ n: 47, d: 10 }, 48), { richtig: false, antwort: 48, imFeld: true });
  assert.equal(pruefe({ n: 47, d: 10 }, 470).imFeld, false);
  assert.equal(pruefe({ n: 47, d: 10 }, '').richtig, false);
});

typisch.pruefe();
