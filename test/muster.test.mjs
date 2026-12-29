// Forest of Numbers, Ort „Muster“ (Entscheidung 43): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, A_MAX, D_MAX, folge, fehlt, passt, aendere, zaehlt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/muster.mjs';
import { FRAGEN } from '../src/ort.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Folge, Lösung und Zeile je Frage', () => {
  const r = { a: 2, d: 3 };
  assert.deepEqual(folge(r), [2, 5, 8, 11]);
  assert.equal(loesung({ ...r, frage: 'weiter' }), 11);
  assert.equal(loesung({ ...r, frage: 'luecke' }), 8);
  assert.equal(loesung({ ...r, frage: 'schritt' }), 3);
  assert.equal(loesung({ a: 20, d: -5, frage: 'schritt' }), 5);
  assert.deepEqual(zeile({ ...r, frage: 'weiter' }), [2, '→', 5, '→', 8, '→', null]);
  assert.deepEqual(zeile({ ...r, frage: 'luecke' }), [2, '→', 5, '→', null, '→', 11]);
  assert.deepEqual(zeile({ ...r, frage: 'schritt' }), [2, '+', null, '=', 5]);
  assert.deepEqual(zeile({ a: 20, d: -5, frage: 'schritt' }), [20, '−', null, '=', 15]);
  assert.equal(fehlt({ frage: 'weiter' }), 3);
  assert.equal(fehlt({ frage: 'luecke' }), 2);
  assert.equal(fehlt({ frage: 'schritt' }), -1);
  assert.equal(passt(2, 3), true);
  assert.equal(passt(5, -2), false, 'unter null geht es nicht');
  assert.equal(passt(80, 10), false, 'über 99 geht es nicht');
  assert.equal(passt(5, 0), false);
  assert.equal(passt(5, 11), false);
});

test('Freies Spiel: der erste Turm von 1 bis 4, die Stufe von 1 bis 3', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 'd', 1)), true);
  assert.equal(aendere({ a: 1, d: 1 }, 'a', -1).a, 1);
  assert.equal(aendere({ a: A_MAX, d: 1 }, 'a', 1).a, A_MAX);
  assert.equal(aendere({ a: 1, d: D_MAX }, 'd', 1).d, D_MAX);
  assert.equal(aendere({ a: 1, d: 1 }, 'd', -1).d, 1);
  assert(Math.max(...folge({ a: A_MAX, d: D_MAX })) <= 13);
});

test('Entdecken: an der Treppe, kleine Zahlen, einmal eine Lücke und einmal abwärts', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['weiter', 'weiter', 'luecke', 'weiter', 'weiter']);
    assert(r.every((x) => x.bild === 'treppe' && x.offen && x.eingabe === 'zahl' && passt(x.a, x.d) && Math.max(...folge(x)) <= 13));
    assert.deepEqual([r.at(0).d, r.at(1).d, r.at(4).d], [2, 3, 4]);
    assert(r.at(3).d < 0, 'eine Treppe abwärts');
    assert.equal(new Set(r.map((x) => `${x.a}|${x.d}`)).size, 5);
  }
});

test('Verbinden: Sprünge am Zahlenstrahl, der Schritt, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => x.frage), ['weiter', 'luecke', 'schritt', 'schritt', 'weiter', 'luecke']);
    assert.deepEqual(r.map((x) => x.bild), ['strahl', 'strahl', 'treppe', 'strahl', 'strahl', 'strahl']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert(r.every((x) => passt(x.a, x.d)));
    assert(Math.max(...folge(r.at(2))) <= 13, 'die Treppe bleibt klein');
    assert(r.at(5).d < 0);
  }
});

test('Jedes Angebot: drei verschiedene Zahlen, genau eine stimmt, keine andere Zahl der Folge', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 0));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    if (r.frage !== 'schritt') assert(!r.wahl.some((n) => n !== loesung(r) && folge(r).includes(n)), `${schluessel(r)}: ${r.wahl}`);
  }
  const b = beispiel();
  assert.equal(b.wahl.filter((n) => pruefe(b, n).richtig).length, 1);
});

test('Anwenden: zehn verschiedene Folgen, vier weiter, drei Lücken, drei Schritte, drei davon abwärts', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert.equal(new Set(r.map((x) => `${x.a}|${x.d}`)).size, FRAGEN);
    assert.deepEqual(['weiter', 'luecke', 'schritt'].map((f) => r.filter((x) => x.frage === f).length), [4, 3, 3]);
    assert.equal(r.filter((x) => x.d < 0).length, 3);
    for (const x of r) {
      assert(!x.offen && x.eingabe === 'tasten' && passt(x.a, x.d));
      assert.deepEqual(ausSchluessel(schluessel(x)), x);
      assert(String(loesung(x)).length <= 2);
      assert.equal(pruefe(x, String(loesung(x))).richtig, true);
    }
  }
  assert.equal(ausSchluessel('weiter|5|0'), null);
  assert.equal(ausSchluessel('weiter|5|-2'), null);
  assert.equal(ausSchluessel('anders|5|2'), null);
  assert.equal(ausSchluessel('quatsch'), null);
});

test('Prüfen: Leeres und Unsinn sind falsch', () => {
  const r = { a: 2, d: 3, frage: 'weiter' };
  assert.deepEqual(pruefe(r, 11), { richtig: true, antwort: 11 });
  assert.deepEqual(pruefe(r, '9'), { richtig: false, antwort: 9 });
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(r, null).richtig, false);
});
