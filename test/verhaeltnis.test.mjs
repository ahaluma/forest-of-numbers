// Forest of Numbers, Ort „Verhältnis“ (Entscheidung 45): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, TEIL_MAX, GRUPPEN_MAX, aendere, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/verhaeltnis.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Lösung und Zeile je Frage', () => {
  const r = { a: 2, b: 3, k: 3 };
  assert.equal(loesung({ ...r, frage: 'gelb' }), 9);
  assert.equal(loesung({ ...r, frage: 'blau' }), 6);
  assert.equal(loesung({ ...r, frage: 'kurz' }), 3);
  assert.deepEqual(zeile({ ...r, frage: 'gelb' }), [2, ':', 3, '=', 6, ':', null]);
  assert.deepEqual(zeile({ ...r, frage: 'blau' }), [2, ':', 3, '=', null, ':', 9]);
  assert.deepEqual(zeile({ ...r, frage: 'kurz' }), [6, ':', 9, '=', 2, ':', null]);
  assert.equal(passt(2, 3, 3), true);
  assert.equal(passt(2, 4, 3), false, 'die Gruppe ist so klein wie möglich');
  assert.equal(passt(1, 1, 3), false);
  assert.equal(passt(2, 3, 1), false, 'eine Gruppe allein ist keine Aufgabe');
  assert.equal(passt(2, 6, 2), false);
});

test('Freies Spiel: gelbe Punkte von 1 bis 5, Gruppen von 1 bis 5', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 'k', 1)), true);
  assert.equal(aendere({ b: 1, k: 2 }, 'b', -1).b, 1);
  assert.equal(aendere({ b: TEIL_MAX, k: 2 }, 'b', 1).b, TEIL_MAX);
  assert.equal(aendere({ b: 2, k: GRUPPEN_MAX }, 'k', 1).k, GRUPPEN_MAX);
  assert.equal(aendere({ b: 2, k: 1 }, 'k', -1).k, 1);
});

test('Entdecken: Gruppen aus Punkten, erst zwei, dann mehr, zweimal nach Blau gefragt', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['gelb', 'gelb', 'blau', 'gelb', 'blau']);
    assert(r.every((x) => x.bild === 'gruppen' && x.offen && x.eingabe === 'zahl' && passt(x.a, x.b, x.k)));
    assert.deepEqual(r.slice(0, 4).map((x) => x.k), [2, 3, 3, 4]);
    assert.equal(new Set(r.map((x) => `${x.a}|${x.b}`)).size, 5, 'fünf verschiedene Mischungen');
    assert(!r.some((x) => x.a === 1 && x.b === 2 && x.k === 2), 'das Beispiel kommt nicht noch einmal');
  }
});

test('Verbinden: die Tabelle, rückwärts, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => x.frage), ['gelb', 'blau', 'kurz', 'kurz', 'gelb', 'kurz']);
    assert.deepEqual(r.map((x) => x.bild), ['tabelle', 'tabelle', 'gruppen', 'tabelle', 'tabelle', 'tabelle']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert(r.every((x) => passt(x.a, x.b, x.k)));
    assert.equal(new Set(r.map((x) => `${x.a}|${x.b}|${x.k}`)).size, 6);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, vier nach Gelb, drei nach Blau, drei rückwärts', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, 10);
    assert.equal(new Set(r.map((x) => `${x.a}|${x.b}|${x.k}`)).size, 10);
    assert(r.every((x) => !x.offen && x.eingabe === 'tasten' && x.wahl === null && passt(x.a, x.b, x.k) && loesung(x) <= 25));
    assert.deepEqual(['gelb', 'blau', 'kurz'].map((f) => r.filter((x) => x.frage === f).length), [4, 3, 3]);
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
  // Der typische Fehler ist dabei: dazugezählt statt malgenommen (2 : 3 = 6 : 7)
  assert(SEEDS.slice(0, 50).filter((s) => { const x = raetselFuer('entdecken', s).at(1); return x.wahl.includes(x.b + x.a * x.k - x.a) || x.b + x.a * x.k - x.a === loesung(x); }).length >= 25);
});

test('Prüfen und Wiedererkennen', () => {
  const r = { a: 2, b: 3, k: 4, frage: 'gelb' };
  assert.deepEqual(pruefe(r, '12'), { richtig: true, antwort: 12 });
  assert.equal(pruefe(r, '9').richtig, false);
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(beispiel(), 4).richtig, true);
  for (const kaputt of ['', 'gelb|2|4|3', 'gelb|2|3|1', 'gelb|2|3', 'mal|2|3|3', 'gelb|2|3|x', 'gelb|2|3|3|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
});
