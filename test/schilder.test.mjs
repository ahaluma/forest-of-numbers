// Jeder Ort hat auf der Karte sein eigenes Bild (Entscheidung 64, Regel 21).
import test from 'node:test';
import assert from 'node:assert/strict';
import './dom.mjs';
import { ORTE } from '../src/welt.mjs';

const { SCHILDER, schild } = await import('../app/schilder.mjs');
const alsText = (k) => (typeof k === 'string' ? k : `<${k.name} ${JSON.stringify(k.attr)}>${k.kinder.map(alsText).join('')}`);

test('Jeder Ort hat ein Schild, und keine zwei sind gleich', () => {
  assert.deepEqual(Object.keys(SCHILDER).sort(), ORTE.map((o) => o.id).sort());
  assert.equal(new Set(ORTE.map((o) => alsText(schild(o.id)))).size, ORTE.length);
});

test('Ein Schild besteht nur aus Formen, Zahlen und Zeichen', () => {
  for (const { id } of ORTE) {
    const e = schild(id);
    assert(e.kinder.length > 0, id);
    // Text außerhalb eines text-Elements wäre ein verirrtes „[object …]“
    for (const k of e.alle()) for (const t of k.kinder.filter((x) => typeof x === 'string')) {
      assert.equal(k.name, 'text', `${id}: ${t}`);
      assert.doesNotMatch(t, /\p{L}/u, `${id}: ${t}`);
    }
  }
});
