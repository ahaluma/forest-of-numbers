// Forest of Numbers, Ort „Wachsende Folgen“ (Entscheidung 69): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, D_MAX, E_MAX, folge, schritte, fehlt, passt, aendere, zaehlt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/wachsen.mjs';
import { zaehleTypische } from './typisch.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1), typisch = zaehleTypische();

test('Die drei Arten von Folgen', () => {
  const r = { art: 'plus', a: 1, d: 1, e: 1, frage: 'weiter' };
  assert.deepEqual(folge(r), [1, 2, 4, 7, 11]);
  assert.deepEqual(schritte(r), [1, 2, 3, 4]);
  assert.deepEqual(folge({ art: 'mal', a: 3, d: 0, e: 0 }), [3, 6, 12, 24, 48]);
  assert.deepEqual(folge({ art: 'halb', a: 80, d: 0, e: 0 }), [80, 40, 20, 10, 5]);
  assert.deepEqual(zeile({ ...r, frage: 'luecke' }), [1, '→', 2, '→', 4, '→', null, '→', 11]);
  assert.equal(passt({ ...r, e: 0 }), false, 'ein fester Schritt gehört zu „Muster“');
  assert.equal(passt({ art: 'halb', a: 24, d: 0, e: 0 }), false, 'die Hälfte muss aufgehen');
  assert.equal(passt({ art: 'mal', a: 7, d: 0, e: 0 }), false, 'über 99 geht es nicht');
});

test('Freies Spiel: der erste Schritt von 1 bis 3, das Wachsen von 0 bis 2', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 'e', 1)), true);
  assert.equal(aendere(ANFANG, 'd', -1), ANFANG);
  assert.equal(aendere(ANFANG, 'e', -1), ANFANG);
  assert.equal(Math.max(...folge({ ...ANFANG, d: D_MAX, e: E_MAX })), 25);
});

test('Jede Phase: gültige Folgen, keine doppelt, an der Treppe kleine Zahlen', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every(passt));
    assert.equal(new Set(liste.map((r) => folge(r).join())).size, liste.length);
    assert(liste.filter((r) => r.bild === 'treppe').every((r) => Math.max(...folge(r)) <= 32));
    if (phase === 'anwenden') {
      assert.deepEqual(['plus', 'mal', 'halb'].map((a) => liste.filter((r) => r.art === a).length), [6, 3, 1]);
      for (const r of liste) assert.deepEqual(ausSchluessel(schluessel(r)), r);
    }
    for (const r of liste.filter((x) => x.wahl)) {
      const t = folge(r), i = fehlt(r), wieder = t[i - 1] + t[i - 1] - t[i - 2];
      assert(!r.wahl.some((n) => n !== loesung(r) && t.includes(n)));
      if (wieder >= 1) typisch('den letzten Schritt noch einmal gegangen', r.wahl.includes(wieder));
    }
  }
});
typisch.pruefe();

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'weiter|plus|1|1', 'weiter|plus|1|1|0', 'weiter|mal|3|1|0', 'anders|mal|3|0|0', 'weiter|hoch|3|0|0']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const r = { art: 'plus', a: 1, d: 1, e: 1, frage: 'weiter' };
  assert.equal(pruefe(r, '11').richtig, true);
  for (const x of ['', null, '10', 'x']) assert.equal(pruefe(r, x).richtig, false);
});
