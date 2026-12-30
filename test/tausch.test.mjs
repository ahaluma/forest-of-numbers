// Forest of Numbers, Ort „Tauschaufgaben“ (Entscheidung 46): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, REIHEN_MAX, SPALTEN_MAX, aendere, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/tausch.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);
const paar = (x) => `${x.art}|${Math.min(x.a, x.b)}|${Math.max(x.a, x.b)}`;

test('Lösung und Zeile je Frage', () => {
  const m = { art: 'mal', a: 3, b: 4 }, p = { art: 'plus', a: 2, b: 9 };
  assert.equal(loesung({ ...m, frage: 'hinten' }), 3);
  assert.equal(loesung({ ...m, frage: 'vorn' }), 4);
  assert.equal(loesung({ ...m, frage: 'wert' }), 12);
  assert.equal(loesung({ ...p, frage: 'wert' }), 11);
  assert.deepEqual(zeile({ ...m, frage: 'hinten' }), [3, '×', 4, '=', 4, '×', null]);
  assert.deepEqual(zeile({ ...m, frage: 'vorn' }), [3, '×', 4, '=', null, '×', 3]);
  assert.deepEqual(zeile({ ...p, frage: 'wert' }), [2, '+', 9, '=', 9, '+', 2, '=', null]);
  assert.equal(passt('mal', 3, 3), false, 'gleiche Zahlen zeigen keinen Tausch');
  assert.equal(passt('mal', 1, 4), false);
  assert.equal(passt('mal', 10, 4), false);
  assert.equal(passt('plus', 60, 41), false, 'zusammen höchstens 100');
  assert.equal(passt('minus', 6, 4), false, 'Minus darf man nicht tauschen');
});

test('Freies Spiel: bis 5 Reihen mit bis 6 Punkten, Quadrate zählen nicht', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 'b', 1)), true);
  assert.equal(aendere({ a: REIHEN_MAX, b: 2 }, 'a', 1).a, REIHEN_MAX);
  assert.equal(aendere({ a: 2, b: SPALTEN_MAX }, 'b', 1).b, SPALTEN_MAX);
  assert.equal(aendere({ a: 1, b: 1 }, 'a', -1).a, 1);
});

test('Entdecken: das Feld und sein Zwilling, am Ende das Ergebnis', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['hinten', 'vorn', 'hinten', 'vorn', 'wert']);
    assert(r.every((x) => x.art === 'mal' && x.bild === 'feld' && x.offen && x.eingabe === 'zahl' && passt('mal', x.a, x.b) && x.a <= 6 && x.b <= 6));
    assert.equal(new Set(r.map(paar)).size, 5, 'keine Rechnung doppelt, auch nicht getauscht');
    assert(!r.some((x) => paar(x) === 'mal|2|3'), 'das Beispiel kommt nicht noch einmal');
  }
});

test('Verbinden: die Streifen für Plus, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.art} ${x.frage}`), ['plus hinten', 'plus vorn', 'plus wert', 'mal wert', 'plus hinten', 'mal hinten']);
    assert.deepEqual(r.map((x) => x.bild), ['streifen', 'streifen', 'streifen', 'feld', 'streifen', 'feld']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert(r.every((x) => passt(x.art, x.a, x.b)));
    assert(r.slice(0, 3).every((x) => x.a + x.b <= 17), 'die offenen Streifen bleiben kurz');
    assert.equal(new Set(r.map(paar)).size, 6);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, fünf mal, fünf plus, drei mit Ergebnis', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, 10);
    assert.equal(new Set(r.map(paar)).size, 10);
    assert(r.every((x) => !x.offen && x.eingabe === 'tasten' && x.wahl === null && passt(x.art, x.a, x.b)));
    assert.equal(r.filter((x) => x.art === 'mal').length, 5);
    assert.equal(r.filter((x) => x.frage === 'wert').length, 3);
    assert(r.filter((x) => x.art === 'plus' && x.frage === 'wert').every((x) => x.a <= 9 && x.b > 20), 'die kleine Zahl steht vorn: Tauschen macht es leichter');
    assert(r.every((x) => x.bild === (x.art === 'mal' ? 'feld' : 'streifen')));
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
});

test('Angebote: drei verschiedene, das richtige ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const x of raetselFuer(phase, seed).filter((y) => y.wahl)) {
    assert.equal(x.wahl.length, 3);
    assert.equal(new Set(x.wahl).size, 3);
    assert(x.wahl.includes(loesung(x)));
    assert(x.wahl.every((w) => Number.isInteger(w) && w >= 1));
  }
  // Der typische Fehler ist dabei: die andere Zahl noch einmal (3 × 5 = 5 × 5)
  assert(SEEDS.slice(0, 50).filter((s) => { const x = raetselFuer('entdecken', s).at(0); return x.wahl.includes(x.b); }).length >= 25);
});

test('Prüfen und Wiedererkennen', () => {
  const r = { art: 'plus', frage: 'wert', a: 4, b: 57 };
  assert.deepEqual(pruefe(r, '61'), { richtig: true, antwort: 61 });
  assert.equal(pruefe(r, '60').richtig, false);
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(beispiel(), 2).richtig, true);
  for (const kaputt of ['', 'mal|hinten|3|3', 'mal|hinten|3', 'minus|hinten|3|4', 'mal|oben|3|4', 'plus|wert|60|41', 'mal|wert|3|x', 'mal|wert|3|4|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
});
