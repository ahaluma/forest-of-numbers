// Eine angefangene Runde geht nicht verloren (Entscheidung 65, Regel 23).
import test from 'node:test';
import assert from 'node:assert/strict';
import { neuerStand, pruefeStand, nachPhase, merke, angefangen, FRAGEN } from '../src/ort.mjs';
import { neueAblage, legeAn, leseAblage, aktives, mitGemischt } from '../src/profile.mjs';
import { ORTE } from '../src/welt.mjs';

const mitten = { phase: 'verbinden', seed: 7, von: 6, ergebnis: ['ohne', 'mit'] };

test('Eine angefangene Runde überlebt Speichern und Lesen, Kaputtes fällt heraus', () => {
  const s = { ...neuerStand(), gewachsen: 2, mitten };
  assert.deepEqual(pruefeStand(JSON.parse(JSON.stringify(s))), s);
  for (const kaputt of [{ phase: 'spielen' }, { phase: 'x' }, { seed: 1.5 }, { seed: null }, { von: 2 }, { von: FRAGEN + 1 }, { ergebnis: [] }, { ergebnis: ['gut'] }, { ergebnis: 'ohne' }]) {
    const t = pruefeStand({ ...s, mitten: { ...mitten, ...kaputt } });
    assert.equal(t.mitten, undefined, JSON.stringify(kaputt));
    assert.equal(t.gewachsen, 2);
  }
});

test('Nur dieselbe Phase geht weiter, und ihr Ende räumt sie weg', () => {
  const s = { ...neuerStand(), gewachsen: 2, mitten };
  assert.equal(angefangen(s, 'verbinden'), mitten);
  assert.equal(angefangen(s, 'anwenden'), null);
  assert.equal(nachPhase(s, 'verbinden').mitten, undefined);
  assert.equal(nachPhase(s, 'spielen').mitten, mitten, 'Freies Spiel zwischendurch lässt sie stehen');
  const a = { ...neuerStand(), gewachsen: 3, mitten: { ...mitten, phase: 'anwenden', von: 10 } };
  assert.equal(nachPhase(a, 'anwenden', false).mitten, undefined);
});

test('Ändert sich, was schwerfällt, beginnt ein angefangenes Anwenden neu', () => {
  assert.equal(merke({ ...neuerStand(), mitten: { ...mitten, phase: 'anwenden' } }, 'x', 'mit').mitten, undefined);
  assert.equal(merke({ ...neuerStand(), mitten }, 'x', 'mit').mitten, mitten);
});

test('Dieselbe Phase mit demselben Startwert bringt dieselben Rätsel', async () => {
  for (const { id } of ORTE) {
    const { raetselFuer } = await import(`../src/orte/${id}.mjs`);
    for (const phase of ['entdecken', 'verbinden', 'anwenden']) assert.deepEqual(raetselFuer(phase, 7), raetselFuer(phase, 7), `${id} ${phase}`);
  }
});

test('Auch eine angefangene gemischte Runde überlebt, und ihr Ende räumt sie weg', () => {
  const a = legeAn(neueAblage(), { name: 'Mira', alter: 7 }), id = a.aktiv;
  const g = { folge: [['zehn', 'a'], ['plus', 'b'], ['zehn', 'c']], ergebnis: ['ohne'] };
  const b = leseAblage(JSON.stringify(mitGemischt(a, id, g)));
  assert.deepEqual(aktives(b).gemischt, g);
  assert.equal('gemischt' in aktives(mitGemischt(b, id, null)), false);
  for (const kaputt of [{ folge: null, ergebnis: ['ohne'] }, { folge: [['zehn']], ergebnis: ['ohne'] }, { ...g, ergebnis: ['ohne', 'ohne', 'ohne'] }]) {
    assert.equal(aktives(leseAblage(JSON.stringify(mitGemischt(a, id, kaputt)))).gemischt, undefined);
  }
});
