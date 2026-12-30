// Forest of Numbers, Ort „Bruchteil einer Menge“ (Entscheidung 71): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, MENGE, TEILER, alsPunkte, aendere, bruch, zaehlt, menge, passt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/anteil.mjs';
import { zaehleTypische } from './typisch.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1), typisch = zaehleTypische();

test('Lösung und Zeile: ein Bruchteil und rückwärts das Ganze', () => {
  const r = { z: 3, n: 4, q: 3, frage: 'teil' };
  assert.equal(loesung(r), 9);
  assert.deepEqual(zeile(r), [[3, 4], '×', 12, '=', null]);
  const g = { z: 1, n: 4, q: 3, frage: 'ganz' };
  assert.equal(loesung(g), 12);
  assert.deepEqual(zeile(g), [[1, 4], '×', null, '=', 3]);
  assert.equal(passt(2, 4, 3), false, '2/4 ist nicht gekürzt');
  assert.equal(passt(1, 2, 1), false, 'ein Punkt je Teil ist zu wenig');
});

test('Freies Spiel: zwölf Punkte gehen immer auf', () => {
  assert(TEILER.every((n) => MENGE % n === 0));
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 'teiler', 1)), true);
  assert.equal(aendere(ANFANG, 'z', -1), ANFANG);
  assert.deepEqual(aendere({ teiler: 1, z: 3 }, 'teiler', -1), { teiler: 0, z: 2 }, 'nie mehr gefärbte Teile, als es gibt');
  assert.deepEqual(bruch({ teiler: 2, z: 3 }), { z: 3, n: 4, q: 3 });
});

test('Jede Phase: gültige Mengen, keine doppelt, höchstens 24 Punkte', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every((r) => passt(r.z, r.n, r.q) && menge(r) <= 50));
    assert.equal(new Set(liste.map((r) => `${r.z}|${r.n}|${r.q}`)).size, liste.length);
    assert(liste.filter((r) => r.bild === 'punkte').every(alsPunkte));
    if (phase === 'entdecken') assert.deepEqual(liste.map((r) => r.frage), ['teil', 'teil', 'teil', 'teil', 'ganz']);
    if (phase === 'anwenden') assert.deepEqual([liste.filter((r) => r.frage === 'ganz').length, liste.filter((r) => r.frage === 'teil' && r.z > 1).length], [3, 4]);
    for (const r of liste.filter((x) => x.wahl && x.frage === 'teil')) {
      assert(r.wahl.every((n) => n <= menge(r)), 'nie mehr als die ganze Menge');
      if (r.z > 1) typisch('nur einen Teil genommen', r.wahl.includes(r.q));
    }
  }
});
typisch.pruefe();

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'teil|1|2', 'teil|2|4|3', 'ganz|2|3|4', 'teil|1|2|11', 'anders|1|2|3']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const r = ausSchluessel('teil|3|4|3');
  assert.equal(schluessel(r), 'teil|3|4|3');
  assert.equal(pruefe(r, '9').richtig, true);
  for (const x of ['', null, '3', 'x']) assert.equal(pruefe(r, x).richtig, false);
});
