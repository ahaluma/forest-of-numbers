// Forest of Numbers, Ort „Plus und Minus mit Komma“ (Entscheidung 73): die Logik der vier Phasen und das Feld mit Komma.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALLE, ANFANG, MAX, aendere, passt, schreibe, ueber, zaehlt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/dezimalplus.mjs';
import { zaehleTypische } from './typisch.mjs';
import './dom.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1), typisch = zaehleTypische();

test('Zahlen sind Zehntel: Schreiben, Lösung und Zeile', () => {
  assert.deepEqual([schreibe(7), schreibe(12), schreibe(20)], ['0,7', '1,2', '2,0']);
  assert.equal(loesung({ op: '+', a: 7, b: 5 }), 12);
  assert.equal(loesung({ op: '−', a: 12, b: 5 }), 7);
  assert.deepEqual(zeile({ op: '+', a: 7, b: 5 }), ['0,7', '+', '0,5', '=', null]);
  assert.deepEqual([ueber({ op: '+', a: 7, b: 5 }), ueber({ op: '+', a: 12, b: 5 }), ueber({ op: '−', a: 12, b: 5 }), ueber({ op: '−', a: 17, b: 5 })], [true, false, true, false]);
});

test('Erlaubt: bis 2,9, und keine Zahl ohne Zehntel', () => {
  assert(ALLE.every((r) => [r.a, r.b, loesung(r)].every((n) => n >= 1 && n <= MAX && n % 10 !== 0)));
  assert.equal(passt({ op: '+', a: 6, b: 4 }), false);
  assert.equal(passt({ op: '−', a: 5, b: 12 }), false);
});

test('Freies Spiel: Punkte gibt es über dem Ganzen', () => {
  assert.equal(zaehlt(ANFANG), false);
  let lage = ANFANG;
  for (let i = 0; i < 2; i++) lage = aendere(lage, 'b', 1);
  assert.equal(zaehlt(lage), true);
  assert.equal(aendere({ a: 1, b: 1 }, 'a', -1).a, 1);
  assert.equal(aendere({ a: 14, b: 14 }, 'a', 1).a, 14);
});

test('Jede Phase: erst ohne, dann über das Ganze, keine Rechnung doppelt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every(passt));
    assert.equal(new Set(liste.map(schluessel)).size, liste.length);
    if (phase === 'entdecken') assert.deepEqual(liste.map((r) => `${r.op}${ueber(r)}`), ['+false', '+false', '+true', '−false', '−true']);
    if (phase === 'anwenden') assert.equal(liste.filter(ueber).length, 7);
    for (const r of liste.filter((x) => x.wahl && x.op === '+' && loesung(x) > 10)) typisch('das neue Ganze vergessen', r.wahl.includes(loesung(r) - 10));
  }
});
typisch.pruefe();

test('Das Feld hat sein Komma schon, bevor eine Ziffer getippt ist (Regel 17)', async () => {
  const { ort } = await import('../app/orte/dezimalplus.mjs');
  const text = (t) => ort.feldbild(t).textContent;
  assert.deepEqual([text(''), text('0'), text('07')], [',', '0,', '0,7']);
  assert.equal(ort.stellen, 2);
  for (const seed of SEEDS) for (const r of raetselFuer('anwenden', seed)) assert(loesung(r) <= 99);
});

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', '+|7', '+|6|4', '×|7|5', '+|7|5|1', '−|5|12']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const r = ausSchluessel('+|7|5');
  assert.equal(pruefe(r, 12).richtig, true);
  for (const x of ['', null, 2, 'x']) assert.equal(pruefe(r, x).richtig, false);
});
