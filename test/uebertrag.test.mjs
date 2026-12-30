// Forest of Numbers, Ort „Über den Zehner bis 100“ (Entscheidung 33): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ERSTE, aendere, gebuendelt, passt, schritte, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/uebertrag.mjs';
import * as bis100 from '../src/orte/bis100.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Freies Spiel: Zehn Würfel werden eine Stange', () => {
  assert.equal(ERSTE, 36);
  assert.deepEqual(aendere({ z: 0, e: 9 }, 'e', 1), { z: 0, e: 9 });
  assert.deepEqual(aendere({ z: 4, e: 0 }, 'z', 1), { z: 4, e: 0 });
  assert.deepEqual(aendere({ z: 1, e: 3 }, 'e', 1), { z: 1, e: 4 });
  assert.equal(gebuendelt(36, 3), false);
  assert.equal(gebuendelt(36, 4), true);
  assert.equal(gebuendelt(36, 27), true);
  assert.equal(gebuendelt(36, 20), false);
});

test('Was passt: immer über einen Zehner, mit Rest, nie eine Rechnung aus „Plus und Minus bis 100“', () => {
  assert.equal(passt(37, '+', 25), true);
  assert.equal(passt(37, '+', 5), true);
  assert.equal(passt(52, '−', 25), true);
  assert.equal(passt(52, '−', 5), true);
  assert.equal(passt(37, '+', 23), false, 'genau am Zehner: kein Rest');
  assert.equal(passt(34, '+', 23), false);
  assert.equal(passt(57, '−', 25), false);
  assert.equal(passt(50, '−', 25), false);
  assert.equal(passt(77, '+', 25), false, 'über 100');
  assert.equal(passt(15, '−', 8), false, 'Ergebnis unter 11');
  for (let a = 10; a < 100; a++) for (let b = 2; b < 70; b++) for (const op of ['+', '−']) assert(!(passt(a, op, b) && bis100.passt(a, op, b)), `${a}${op}${b}`);
});

test('Die Sprünge halten am Zehner an', () => {
  assert.deepEqual(schritte({ a: 37, op: '+', b: 25 }), [{ von: 37, bis: 57, weite: 20 }, { von: 57, bis: 60, weite: 3 }, { von: 60, bis: 62, weite: 2 }]);
  assert.deepEqual(schritte({ a: 52, op: '−', b: 25 }), [{ von: 52, bis: 32, weite: 20 }, { von: 32, bis: 30, weite: 2 }, { von: 30, bis: 27, weite: 3 }]);
  assert.deepEqual(schritte({ a: 37, op: '+', b: 5 }), [{ von: 37, bis: 40, weite: 3 }, { von: 40, bis: 42, weite: 2 }]);
  for (const seed of SEEDS) for (const r of raetselFuer('anwenden', seed)) {
    const s = schritte(r);
    assert.equal(s.length, r.b > 9 ? 3 : 2);
    assert.equal(s.at(-1).bis, loesung(r));
    assert.equal(s.at(-2).bis % 10, 0, 'der vorletzte Sprung landet auf dem Zehner');
    assert.equal(s.reduce((n, x) => n + x.weite, 0), r.b);
  }
});

test('Entdecken: Stangen und Würfel, erst eine einstellige, dann eine zweistellige zweite Zahl', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.equal(r.length, 5);
    assert(r.every((x) => x.bild === 'stangen' && x.offen && x.eingabe === 'zahl' && x.op === '+' && passt(x.a, x.op, x.b)));
    assert(r.slice(0, 2).every((x) => x.b <= 9) && r.slice(2).every((x) => x.b >= 12));
    assert(r.every((x) => Math.floor(x.a / 10) + Math.floor(x.b / 10) <= 8), 'höchstens acht Stangen im Bild');
    assert.equal(new Set(r.map(schluessel)).size, 5);
    assert(!r.some((x) => schluessel(x) === '28|+|4'));
  }
});

test('Jedes Angebot: drei verschiedene Zahlen, genau eine stimmt, der typische Fehler ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    const q = loesung(r);
    if (r.op === '+') typisch('den neuen Zehner vergessen', r.wahl.includes(q - 10));
    else typisch('Fehler 2', r.wahl.includes(q + 10) || r.wahl.includes((Math.floor(r.a / 10) - Math.floor(r.b / 10)) * 10 + (r.b % 10) - (r.a % 10)));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
  assert.equal(passt(28, '+', 4), true);
});

test('Verbinden: der Zahlenstrahl, plus und minus, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.op} ${x.eingabe}`), ['strahl + zahl', 'strahl − zahl', 'strahl − zahl', 'strahl − zahl', 'strahl + tasten', 'strahl − tasten']);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
    assert(r.every((x) => passt(x.a, x.op, x.b)));
    assert(r[1].b <= 9 && r[2].b >= 12);
  }
});

test('Anwenden: fünf plus, fünf minus, je zwei mit einstelliger zweiter Zahl', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen && passt(x.a, x.op, x.b)));
    for (const op of ['+', '−']) {
      assert.equal(r.filter((x) => x.op === op).length, 5);
      assert.equal(r.filter((x) => x.op === op && x.b <= 9).length, 2);
    }
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('34|+|23'), null);
  assert.equal(ausSchluessel('37|×|25'), null);
  assert.deepEqual(zeile({ a: 37, op: '+', b: 25 }), [37, '+', 25, '=', null]);
  assert.deepEqual(pruefe({ a: 37, op: '+', b: 25 }, 52), { richtig: false, antwort: 52, zehner: 5, einer: 2 });
});

typisch.pruefe();
