// Forest of Numbers, Ort „Zehner und Einer“ (Entscheidung 4): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMEN, HOECHSTENS, teile, lege, dreher, raetselFuer, beispiel, loesung, pruefe, zeile } from '../src/orte/stellen.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { ORTE, offen } from '../src/welt.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Freies Spiel: Der zehnte Würfel rastet zur Stange ein, und eine Stange zerfällt wieder', () => {
  assert.deepEqual(lege(8, 1), { n: 9, gebuendelt: false, entbuendelt: false });
  assert.deepEqual(lege(9, 1), { n: 10, gebuendelt: true, entbuendelt: false });
  assert.deepEqual(lege(20, -1), { n: 19, gebuendelt: false, entbuendelt: true });
  assert.equal(lege(0, -1).n, 0);
  assert.equal(lege(HOECHSTENS, 1).n, HOECHSTENS);
  assert.deepEqual(teile(34), { z: 3, e: 4 });
});

test('Zahlendreher: nur bei verschiedenen Ziffern ohne 0', () => {
  assert.equal(dreher(14), 41);
  assert.equal(dreher(33), null);
  assert.equal(dreher(30), null);
});

test('Entdecken: fünf Mal lose Würfel, erst eine Stange, dann mehr, ohne das Beispiel', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.equal(r.length, 5);
    assert(r.every((x) => x.bild === 'lose' && x.offen && x.eingabe === 'buendel' && x.zeile === null));
    assert.equal(new Set(r.map((x) => x.n)).size, 5);
    assert(!r.some((x) => x.n === beispiel().n));
    assert(r.slice(0, 2).every((x) => x.n > 10 && x.n < 20) && r.slice(2).every((x) => x.n > 20 && x.n < 40));
    assert(r.every((x) => x.n % 10 !== 0), 'kein glatter Zehner');
  }
});

test('Jedes Angebot: drei verschiedene zweistellige Zahlen, genau eine stimmt, der Zahlendreher ist dabei, wenn er passt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(r.wahl.length, 3, `${r.n}: ${r.wahl}`);
    assert.equal(new Set(r.wahl).size, 3);
    const max = r.eingabe === 'buendel' ? 49 : 99;
    assert(r.wahl.every((n) => n >= 11 && n <= max), `${r.n}: ${r.wahl}`);
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    const d = dreher(r.n);
    if (d !== null && d <= max) typisch('Fehler 1', r.wahl.includes(d));
  }
  const b = beispiel();
  assert.equal(b.wahl.filter((n) => pruefe(b, n).richtig).length, 1);
  assert(b.wahl.includes(dreher(b.n)));
});

test('Verbinden: erst Zehnerfelder, dann Stangen mit Rechnung, dann die Rechnung allein', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => x.eingabe), ['buendel', 'buendel', 'zahl', 'zahl', 'tasten', 'tasten']);
    assert(r.slice(0, 2).every((x) => x.bild === 'felder' && x.zeile === null && x.n < 40));
    assert(r.slice(2, 4).every((x) => x.bild === 'stangen' && x.offen && x.zeile === 'Z+E'));
    assert(r.slice(4).every((x) => !x.offen && x.zeile));
    assert.equal(new Set(r.map((x) => x.n)).size, 6);
    assert(r.every((x) => Number.isInteger(x.n) && x.n % 10 !== 0));
  }
});

test('Anwenden: zehn verschiedene Zahlen bis 99, jede Form, kein Zehner öfter als zweimal', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen && x.n >= 11 && x.n <= 99 && x.n % 10 !== 0));
    assert.equal(new Set(r.map((x) => x.n)).size, 10);
    for (const f of FORMEN) assert(r.some((x) => x.zeile === f), `Form ${f} fehlt`);
    for (let z = 1; z <= 9; z++) assert(r.filter((x) => teile(x.n).z === z).length <= 2);
  }
  assert.deepEqual(raetselFuer('anwenden', 7), raetselFuer('anwenden', 7));
});

test('Die Zeile hat genau ein Feld, und mit der Lösung darin stimmt die Rechnung', () => {
  for (const seed of SEEDS.slice(0, 20)) for (const r of raetselFuer('anwenden', seed)) {
    const t = zeile(r);
    assert.equal(t.filter((x) => x === null).length, 1);
    const [a, , b, , c] = t.map((x) => (x === null ? loesung(r) : x));
    assert.equal(a + b, c);
    assert.equal(pruefe(r, loesung(r)).richtig, true);
  }
  assert.equal(zeile(beispiel()), null);
});

test('Ausspielen: Das Bild zeigt, was der Antwort fehlt und was sie zu viel hat', () => {
  const ganz = { n: 14, zeile: null };
  assert.deepEqual(pruefe(ganz, 14), { richtig: true, z: 1, e: 4, fehltZ: 0, fehltE: 0, zuVielZ: 0, zuVielE: 0 });
  assert.deepEqual(pruefe(ganz, 41), { richtig: false, z: 1, e: 1, fehltZ: 0, fehltE: 3, zuVielZ: 3, zuVielE: 0 }, 'Zahlendreher');
  assert.deepEqual(pruefe(ganz, 13), { richtig: false, z: 1, e: 3, fehltZ: 0, fehltE: 1, zuVielZ: 0, zuVielE: 0 });
  // ☐ + 4 = 34 mit der Antwort 3: Es stehen 7 da, 3 Stangen fehlen, 3 Würfel sind zu viel
  assert.deepEqual(pruefe({ n: 34, zeile: '_+E' }, 3), { richtig: false, z: 0, e: 4, fehltZ: 3, fehltE: 0, zuVielZ: 0, zuVielE: 3 });
  assert.equal(pruefe({ n: 34, zeile: '_+E' }, 30).richtig, true);
  assert.equal(pruefe({ n: 34, zeile: 'Z+_' }, 4).richtig, true);
  assert.equal(pruefe({ n: 34, zeile: 'Z+_' }, 34).richtig, false);
  assert.equal(pruefe(ganz, '').richtig, false);
  assert.equal(pruefe(ganz, 'x').richtig, false);
});

test('Die Welt: Der Weg zu „Zehner und Einer“ öffnet sich nach drei Phasen bei „Ergänzen zur 10“', () => {
  assert(ORTE.findIndex((o) => o.id === 'zehn') < ORTE.findIndex((o) => o.id === 'stellen'));
  assert.equal(offen('zehn', {}), true);
  assert.equal(offen('stellen', {}), false);
  assert.equal(offen('stellen', { zehn: { gewachsen: 2 } }), false);
  assert.equal(offen('stellen', { zehn: { gewachsen: 3 } }), true);
  assert.equal(offen('gibtsnicht', {}), false);
});

typisch.pruefe();
