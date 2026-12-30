// Forest of Numbers, Ort „Malnehmen als Reihen“ (Entscheidung 5): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REIHEN_MAX, JE_MAX, STRAHL_MAX, JE_ANWENDEN, produkt, aendere, zaehlt, raetselFuer, beispiel, loesung, pruefe, zeile } from '../src/orte/mal.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { ORTE, offen } from '../src/welt.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);
const paar = (x) => `${x.r}×${x.s}`;

test('Freies Spiel: Reihen und Punkte je Reihe ändern, in Grenzen', () => {
  assert.deepEqual(aendere({ r: 2, s: 3 }, 'r', 1), { r: 3, s: 3 });
  assert.deepEqual(aendere({ r: 2, s: 3 }, 's', -1), { r: 2, s: 2 });
  assert.deepEqual(aendere({ r: 1, s: 1 }, 'r', -1), { r: 1, s: 1 });
  assert.deepEqual(aendere({ r: REIHEN_MAX, s: JE_MAX }, 'r', 1), { r: REIHEN_MAX, s: JE_MAX });
  assert.deepEqual(aendere({ r: REIHEN_MAX, s: JE_MAX }, 's', 1), { r: REIHEN_MAX, s: JE_MAX });
  assert.equal(zaehlt({ r: 1, s: 5 }), false);
  assert.equal(zaehlt({ r: 2, s: 2 }), true);
});

test('Entdecken: fünf Felder mit der Plusrechnung, erst zwei Reihen, dann mehr, ohne das Beispiel', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.r), [2, 2, 3, 3, 4]);
    assert(r.every((x) => x.bild === 'feld' && x.offen && x.eingabe === 'zahl' && x.zeile === 'plus' && x.s >= 2 && x.s <= 5));
    assert.equal(new Set(r.map(paar)).size, 5);
    assert(!r.some((x) => paar(x) === paar(beispiel())));
  }
});

test('Jedes Angebot: drei verschiedene Zahlen über 0, genau eine stimmt, bei „mal“ ist r + s dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(r.wahl.length, 3, `${paar(r)}: ${r.wahl}`);
    assert.equal(new Set(r.wahl).size, 3);
    assert(r.wahl.every((n) => Number.isInteger(n) && n > 0));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    if (r.zeile === 'mal') typisch('Fehler 1', r.wahl.includes(r.r + r.s));
  }
  const b = beispiel();
  assert.equal(b.wahl.filter((n) => pruefe(b, n).richtig).length, 1);
});

test('Verbinden: erst das Feld mit dem Malzeichen, dann Sprünge am Zahlenstrahl, dann die Rechnung allein', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.eingabe}`), ['feld zahl', 'feld zahl', 'strahl zahl', 'strahl zahl', 'feld tasten', 'feld tasten']);
    assert(r.every((x) => x.zeile === 'mal'));
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
    assert.equal(new Set(r.map(paar)).size, 6);
    assert(r.every((x) => produkt(x) <= STRAHL_MAX && !(x.r === 2 && x.s === 2)));
  }
});

test('Anwenden: zehn verschiedene Malrechnungen, keine Reihenzahl öfter als dreimal', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen && x.zeile === 'mal' && x.bild === 'feld'));
    assert(r.every((x) => x.r >= 2 && x.r <= REIHEN_MAX && JE_ANWENDEN.includes(x.s)));
    assert.equal(new Set(r.map(paar)).size, 10);
    for (let n = 2; n <= REIHEN_MAX; n++) assert(r.filter((x) => x.r === n).length <= 3);
    assert(r.filter((x) => x.s === 10).length <= 2);
  }
  assert.deepEqual(raetselFuer('anwenden', 7), raetselFuer('anwenden', 7));
});

test('Die Zeile hat genau ein Feld, und mit der Lösung darin stimmt die Rechnung', () => {
  assert.deepEqual(zeile({ zeile: 'plus', r: 3, s: 4 }), [4, '+', 4, '+', 4, '=', null]);
  assert.deepEqual(zeile({ zeile: 'mal', r: 3, s: 4 }), [3, '×', 4, '=', null]);
  for (const seed of SEEDS.slice(0, 20)) for (const phase of ['entdecken', 'verbinden', 'anwenden']) for (const r of raetselFuer(phase, seed)) {
    const t = zeile(r);
    assert.equal(t.filter((x) => x === null).length, 1);
    assert.equal(loesung(r), r.r * r.s);
    assert.equal(pruefe(r, loesung(r)).richtig, true);
  }
});

test('Ausspielen: Das Bild zeigt, wie viele Punkte der Antwort fehlen oder zu viel sind', () => {
  const r = { r: 3, s: 4 };
  assert.deepEqual(pruefe(r, 12), { richtig: true, antwort: 12, fehlt: 0, zuViel: 0 });
  assert.deepEqual(pruefe(r, 7), { richtig: false, antwort: 7, fehlt: 5, zuViel: 0 }, '3 + 4 statt 3 × 4');
  assert.deepEqual(pruefe(r, 16), { richtig: false, antwort: 16, fehlt: 0, zuViel: 4 }, 'eine Reihe zu viel');
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(r, 'x').richtig, false);
});

test('Die Welt: Der Weg zu „Malnehmen als Reihen“ öffnet sich nach drei Phasen bei „Über den Zehner“', () => {
  assert(ORTE.findIndex((o) => o.id === 'stellen') < ORTE.findIndex((o) => o.id === 'mal'));
  assert.equal(offen('mal', { zehn: { gewachsen: 4 } }), false);
  assert.equal(offen('mal', { zwanzig: { gewachsen: 2 } }), false);
  assert.equal(offen('mal', { zwanzig: { gewachsen: 3 } }), true);
});

typisch.pruefe();
