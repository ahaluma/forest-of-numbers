// Forest of Numbers, Ort „Teilen als Verteilen“ (Entscheidung 15): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TELLER_MAX, PUNKTE_MAX, JE_ANWENDEN, verteile, aendere, zaehlt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/teilen.mjs';
import { FRAGEN } from '../src/ort.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Verteilen und freies Spiel', () => {
  assert.deepEqual(verteile(12, 3), { je: 4, rest: 0 });
  assert.deepEqual(verteile(13, 3), { je: 4, rest: 1 });
  assert.deepEqual(aendere({ n: 12, k: 3 }, 'k', 1), { n: 12, k: 4 });
  assert.deepEqual(aendere({ n: 1, k: 1 }, 'n', -1), { n: 1, k: 1 });
  assert.deepEqual(aendere({ n: PUNKTE_MAX, k: TELLER_MAX }, 'n', 1), { n: PUNKTE_MAX, k: TELLER_MAX });
  assert.deepEqual(aendere({ n: PUNKTE_MAX, k: TELLER_MAX }, 'k', 1), { n: PUNKTE_MAX, k: TELLER_MAX });
  assert.equal(zaehlt({ n: 12, k: 3 }), true);
  assert.equal(zaehlt({ n: 13, k: 3 }), false, 'geht nicht auf');
  assert.equal(zaehlt({ n: 3, k: 3 }), false, 'nur einer je Teller');
  assert.equal(zaehlt({ n: 5, k: 1 }), false, 'nur ein Teller');
});

test('Entdecken: fünf Mal Teller mit gleichen Teilen, erst zwei Teller, dann drei, ohne das Beispiel', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.k), [2, 2, 3, 3, 3]);
    assert(r.every((x) => x.bild === 'teller' && x.offen && x.eingabe === 'zahl' && x.zeile === 'teile' && x.n % x.k === 0 && loesung(x) >= 2 && loesung(x) <= 5));
    assert.equal(new Set(r.map(schluessel)).size, 5);
    assert(!r.some((x) => schluessel(x) === schluessel(beispiel())));
  }
});

test('Jedes Angebot: drei verschiedene Zahlen ab 1, genau eine stimmt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: Teller mit dem Geteiltzeichen, dann gleiche Reihen, dann die Rechnung allein', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.eingabe}`), ['teller zahl', 'teller zahl', 'feld zahl', 'feld zahl', 'teller tasten', 'teller tasten']);
    assert(r.every((x) => x.zeile === 'geteilt' && x.n % x.k === 0 && x.n <= 25 && x.n !== 4));
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
    assert.equal(new Set(r.map(schluessel)).size, 6);
  }
});

test('Anwenden: zehn verschiedene Geteiltrechnungen, die alle aufgehen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen && x.zeile === 'geteilt' && x.k >= 2 && x.k <= TELLER_MAX && JE_ANWENDEN.includes(loesung(x))));
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (let k = 2; k <= TELLER_MAX; k++) assert(r.filter((x) => x.k === k).length <= 3);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('geteilt|13|3'), null);
  assert.equal(ausSchluessel('teile|12|3'), null);
});

test('Zeile: beim Verteilen so viele gleiche Felder wie Teller', () => {
  assert.deepEqual(zeile({ zeile: 'teile', n: 12, k: 3 }), [null, '+', null, '+', null, '=', 12]);
  assert.deepEqual(zeile({ zeile: 'geteilt', n: 12, k: 3 }), [12, '÷', 3, '=', null]);
});

test('Ausspielen: Die Punkte werden so verteilt, wie die Antwort sagt', () => {
  const r = { n: 12, k: 3 };
  assert.deepEqual(pruefe(r, 4), { richtig: true, antwort: 4, teller: [{ da: 4, fehlt: 0 }, { da: 4, fehlt: 0 }, { da: 4, fehlt: 0 }], rest: 0 });
  assert.deepEqual(pruefe(r, 3), { richtig: false, antwort: 3, teller: [{ da: 3, fehlt: 0 }, { da: 3, fehlt: 0 }, { da: 3, fehlt: 0 }], rest: 3 }, 'zu wenig: 3 bleiben übrig');
  assert.deepEqual(pruefe(r, 5), { richtig: false, antwort: 5, teller: [{ da: 5, fehlt: 0 }, { da: 5, fehlt: 0 }, { da: 2, fehlt: 3 }], rest: 0 }, 'zu viel: Der letzte Teller geht leer aus');
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(r, 99).teller.at(0).da, 12);
});
