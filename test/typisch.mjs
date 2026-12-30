// Hilfe für die Tests der Orte: Wie oft steht ein typischer Fehler unter den Angeboten? Er steht nicht immer da, weil
// sonst die Lage der richtigen Zahl (die kleinste, die mittlere, die größte) sie verrät (Entscheidung 61).
import test from 'node:test';
import assert from 'node:assert/strict';

// typisch(name, da) zählt mit. Am Ende prüft ein eigener Test, dass jeder Fehler mindestens in jeder zweiten Auswahl steht.
export function zaehleTypische() {
  const alle = new Map();
  const typisch = (name, da) => { const z = alle.get(name) ?? { da: 0, von: 0 }; z.von += 1; if (da) z.da += 1; alle.set(name, z); };
  typisch.pruefe = () => test('Jeder typische Fehler steht mindestens in jeder zweiten Auswahl', () => {
    assert(alle.size > 0);
    for (const [name, { da, von }] of alle) assert(da >= von / 2, `${name}: ${da} von ${von}`);
  });
  return typisch;
}
