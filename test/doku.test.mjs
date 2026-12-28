// Jede Aufgabenart ist in docs/aufgaben.md beschrieben (Entscheidung 7).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ORTE } from '../src/welt.mjs';

const UEBERSCHRIFTEN = ['Was das Kind lernen soll', 'Was es vorher können muss', 'Die Bilder', 'Ablauf', 'Schwierigkeitsstufen',
  'Typische Fehler und was das Bild zeigt', 'Noch nicht enthalten'];

test('Jeder Ort hat in docs/aufgaben.md einen Abschnitt mit allen Überschriften', () => {
  const text = readFileSync(new URL('../docs/aufgaben.md', import.meta.url), 'utf8');
  // Abschnitte beginnen mit „## Name (`id`)“
  const abschnitte = new Map([...text.matchAll(/^## .*\(`([a-z0-9]+)`\)\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)].map((m) => [m[1], m[2]]));
  for (const { id } of ORTE) {
    assert(abschnitte.has(id), `Der Ort ${id} fehlt in docs/aufgaben.md`);
    for (const u of UEBERSCHRIFTEN) assert(abschnitte.get(id).includes(`### ${u}\n`), `Ort ${id}: Überschrift „${u}“ fehlt`);
  }
  assert.equal(abschnitte.size, ORTE.length, 'docs/aufgaben.md beschreibt einen Ort, den es nicht gibt');
});
