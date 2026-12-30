// Forest of Numbers, Ort „Winkel im Dreieck“ (Entscheidung 84): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, KLEINSTER, SUMME, aendere, dritter, passt, zaehlt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/winkelsumme.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

test('Lösung und Zeile je Frage', () => {
  assert.equal(loesung({ frage: 'dritter', a: 90, b: 50 }), 40);
  assert.equal(loesung({ frage: 'gleich', a: 40, b: 70 }), 70);
  assert.deepEqual(zeile({ frage: 'dritter', a: 90, b: 50 }), ['90°', '+', '50°', '+', null, '°', '=', '180°']);
  assert.deepEqual(zeile({ frage: 'gleich', a: 40, b: 70 }), ['40°', '+', null, '°', '+', null, '°', '=', '180°']);
});

test('Freies Spiel: Die Summe bleibt 180°, kein Winkel wird zu klein', () => {
  assert.equal(zaehlt(ANFANG), false);
  let lage = ANFANG;
  for (let i = 0; i < 30; i++) { lage = aendere(lage, i % 3 ? 'a' : 'b', 1); assert(dritter(lage) >= KLEINSTER); assert.equal(lage.a + lage.b + dritter(lage), SUMME); }
  assert.equal(aendere({ a: KLEINSTER, b: 60 }, 'a', -1).a, KLEINSTER);
});

test('Jede Phase: gültig, kein Dreieck doppelt, im Anwenden drei mit zwei gleichen Winkeln', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every(passt));
    assert.equal(new Set(liste.map((x) => `${x.a}|${x.b}`)).size, liste.length);
    if (phase === 'anwenden') assert.equal(liste.filter((x) => x.frage === 'gleich').length, 3);
  }
});

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'dritter|90', 'dritter|90|85', 'dritter|91|40', 'gleich|40|60', 'anders|90|40', 'dritter|90|50|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const x = ausSchluessel('dritter|90|50');
  assert.equal(schluessel(x), 'dritter|90|50');
  assert.equal(pruefe(x, '40').richtig, true);
  for (const a of ['', null, 'x', '140']) assert.equal(pruefe(x, a).richtig, false);
});
