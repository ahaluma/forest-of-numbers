// Forest of Numbers, Ort „Längen“ (Entscheidung 49): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LINEAL, ANFANG, aendere, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/laengen.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Lösung und Zeile je Frage', () => {
  assert.equal(loesung({ frage: 'lies', a: 0, b: 7 }), 7);
  assert.equal(loesung({ frage: 'versetzt', a: 2, b: 9 }), 7);
  assert.equal(loesung({ frage: 'mcm', a: 1, b: 30 }), 130);
  assert.equal(loesung({ frage: 'cmm', a: 1, b: 50 }), 50);
  assert.equal(loesung({ frage: 'voll', a: 0, b: 60 }), 40);
  assert.deepEqual(zeile({ frage: 'versetzt', a: 2, b: 9 }), [null, 'cm']);
  assert.deepEqual(zeile({ frage: 'mcm', a: 1, b: 30 }), [1, 'm', 30, 'cm', '=', null, 'cm']);
  assert.deepEqual(zeile({ frage: 'cmm', a: 2, b: 45 }), [245, 'cm', '=', 2, 'm', null, 'cm']);
  assert.deepEqual(zeile({ frage: 'voll', a: 0, b: 60 }), [60, 'cm', '+', null, 'cm', '=', 1, 'm']);
  assert.equal(passt('versetzt', 3, 6), false, 'Abstand und Anfang sind gleich: Die Antwort verrät den Fehler nicht');
  assert.equal(passt('versetzt', 0, 6), false);
  assert.equal(passt('voll', 0, 50), false);
  assert.equal(passt('mcm', 3, 20), false, 'der Meterstab zeigt bis 3 m');
  assert.equal(passt('mcm', 1, 32), false, 'nur Fünfer');
});

test('Freies Spiel: der Stab bleibt auf dem Lineal und mindestens 1 cm lang', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 'a', 1)), true);
  assert.equal(aendere({ a: 0, b: 4 }, 'a', -1).a, 0);
  assert.equal(aendere({ a: 5, b: LINEAL }, 'b', 1).b, LINEAL);
  assert.equal(aendere({ a: 5, b: 6 }, 'a', 1).a, 5);
  assert.equal(aendere({ a: 5, b: 6 }, 'b', -1).b, 6);
});

test('Entdecken: am Lineal lesen, erst ab der 0, dann versetzt', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['lies', 'lies', 'versetzt', 'versetzt', 'versetzt']);
    assert(r.every((x) => x.bild === 'lineal' && x.offen && x.eingabe === 'zahl' && passt(x.frage, x.a, x.b)));
    assert.equal(new Set(r.map(schluessel)).size, 5);
    assert(!r.some((x) => schluessel(x) === schluessel(beispiel())));
    for (const x of r.slice(2)) typisch('die Zahl am Ende ist unter den Angeboten', x.wahl.includes(x.b));
  }
});

test('Verbinden: der Meterstab, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => x.frage), ['mcm', 'voll', 'cmm', 'mcm', 'mcm', 'voll']);
    assert(r.every((x) => x.bild === 'meter' && passt(x.frage, x.a, x.b) && loesung(x) <= 295));
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert.equal(new Set(r.map(schluessel)).size, 6);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, vier in cm, drei in m und cm, drei bis 1 m', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, 10);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    assert(r.every((x) => !x.offen && x.eingabe === 'tasten' && x.wahl === null && passt(x.frage, x.a, x.b)));
    assert.deepEqual(['mcm', 'cmm', 'voll'].map((f) => r.filter((x) => x.frage === f).length), [4, 3, 3]);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
});

test('Angebote: drei verschiedene, das richtige ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const x of raetselFuer(phase, seed).filter((y) => y.wahl)) {
    assert.equal(x.wahl.length, 3);
    assert.equal(new Set(x.wahl).size, 3);
    assert(x.wahl.includes(loesung(x)));
    assert(x.wahl.every((w) => Number.isInteger(w) && w >= 1));
    if (x.frage === 'mcm') typisch('m und cm einfach zusammengezählt', x.wahl.includes(x.a + x.b));
  }
});

test('Prüfen und Wiedererkennen', () => {
  const r = { frage: 'mcm', a: 1, b: 30 };
  assert.deepEqual(pruefe(r, '130'), { richtig: true, antwort: 130 });
  assert.equal(pruefe(r, '31').richtig, false);
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(beispiel(), 3).richtig, true);
  for (const kaputt of ['', 'lies|0|7', 'versetzt|2|9', 'mcm|3|20', 'mcm|1|32', 'voll|0|50', 'voll|1|40', 'mcm|1', 'mcm|1|x', 'mcm|1|30|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
});

typisch.pruefe();
