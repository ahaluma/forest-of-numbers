// Forest of Numbers, Ort „Liter und Kilogramm“ (Entscheidung 77): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, SPIEL_MAX, aendere, passt, zaehlt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/gewicht.mjs';
import { zaehleTypische } from './typisch.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1), typisch = zaehleTypische();
const r = { einheit: 'ℓ', a: 1, b: 300 };

test('Lösung und Zeile je Frage, für Liter und Kilogramm', () => {
  assert.deepEqual(['klein', 'gross', 'voll'].map((frage) => loesung({ ...r, frage })), [1300, 300, 700]);
  assert.deepEqual(zeile({ ...r, frage: 'klein' }), [1, 'ℓ', 300, 'mℓ', '=', null, 'mℓ']);
  assert.deepEqual(zeile({ ...r, frage: 'gross' }), [1300, 'mℓ', '=', 1, 'ℓ', null, 'mℓ']);
  assert.deepEqual(zeile({ einheit: 'kg', frage: 'voll', a: 0, b: 300 }), [300, 'g', '+', null, 'g', '=', 1, 'kg']);
});

test('Freies Spiel: Punkte gibt es für einen vollen Krug und noch etwas', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(1000), false);
  assert.equal(zaehlt(1100), true);
  assert.equal(aendere(0, -100), 0);
  assert.equal(aendere(SPIEL_MAX, 100), SPIEL_MAX);
});

test('Jede Phase: gültig, erst Krüge, dann die Waage, im Anwenden beide Einheiten gleich oft', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every(passt));
    assert.equal(new Set(liste.map((x) => x.b)).size, liste.length);
    assert(liste.every((x) => (x.bild === 'krug') === (x.einheit === 'ℓ')));
    if (phase === 'entdecken') assert(liste.every((x) => x.bild === 'krug' && x.b % 100 === 0));
    if (phase === 'anwenden') assert.equal(liste.filter((x) => x.einheit === 'kg').length, 5);
    for (const x of liste.filter((y) => y.wahl && y.frage === 'klein')) typisch('mit 100 statt 1000 gerechnet oder nur addiert', x.wahl.some((w) => w === 100 * x.a + x.b || w === x.a + x.b || w === 10000 * x.a + x.b));
  }
});
typisch.pruefe();

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'l|klein|1|300', 'ℓ|klein|0|300', 'ℓ|voll|1|300', 'ℓ|voll|0|500', 'kg|klein|1|330', 'kg|klein|1|1000', 'kg|klein|1|300|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const x = ausSchluessel('kg|klein|1|300');
  assert.equal(schluessel(x), 'kg|klein|1|300');
  assert.equal(pruefe(x, '1300').richtig, true);
  for (const a of ['', null, 'x', '400']) assert.equal(pruefe(x, a).richtig, false);
});
