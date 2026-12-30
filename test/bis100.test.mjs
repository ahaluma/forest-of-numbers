// Forest of Numbers, Ort „Plus und Minus bis 100“ (Entscheidung 17): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ERSTE, STANGEN_MAX, WUERFEL_MAX, aendere, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/bis100.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Freies Spiel: gelbe Stangen und Würfel, nie über den Zehner', () => {
  assert.deepEqual(aendere({ z: 0, e: 0 }, 'z', 1), { z: 1, e: 0 });
  assert.deepEqual(aendere({ z: 0, e: 0 }, 'e', -1), { z: 0, e: 0 });
  assert.deepEqual(aendere({ z: STANGEN_MAX, e: WUERFEL_MAX }, 'z', 1), { z: STANGEN_MAX, e: WUERFEL_MAX });
  assert.deepEqual(aendere({ z: STANGEN_MAX, e: WUERFEL_MAX }, 'e', 1), { z: STANGEN_MAX, e: WUERFEL_MAX });
  assert(ERSTE % 10 + WUERFEL_MAX <= 9 && ERSTE + STANGEN_MAX * 10 + WUERFEL_MAX <= 99);
  assert.equal(zaehlt({ z: 2, e: 3 }), true);
  assert.equal(zaehlt({ z: 2, e: 0 }), false);
  assert.equal(zaehlt({ z: 0, e: 3 }), false);
});

test('Was passt: kein Übertrag, das Ergebnis zweistellig', () => {
  assert.equal(passt(34, '+', 23), true);
  assert.equal(passt(37, '+', 25), false, 'Einer über 10');
  assert.equal(passt(57, '−', 23), true);
  assert.equal(passt(52, '−', 25), false, 'Einer reichen nicht');
  assert.equal(passt(34, '+', 20), false, 'zweite Zahl ohne Einer');
  assert.equal(passt(34, '−', 30), false);
});

test('Jedes Rätsel passt, jede Runde hat lauter verschiedene Rechnungen', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const r = raetselFuer(phase, seed);
    assert(r.every((x) => passt(x.a, x.op, x.b)), `${phase} ${seed}`);
    assert.equal(new Set(r.map(schluessel)).size, r.length);
    assert(!r.some((x) => schluessel(x) === schluessel(beispiel())));
  }
});

test('Entdecken: fünf Plusrechnungen an Stangen und Würfeln, die zweite Zahl wächst', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.equal(r.length, 5);
    assert(r.every((x) => x.op === '+' && x.bild === 'stangen' && x.offen && x.eingabe === 'zahl'));
    assert(r.slice(0, 2).every((x) => x.b <= 25) && r.every((x) => x.b <= 45));
  }
});

test('Jedes Angebot: drei verschiedene Zahlen, genau eine stimmt, „nur die Zehner gerechnet“ ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1 && n <= 100));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    const nurZehner = r.op === '+' ? r.a + Math.floor(r.b / 10) * 10 : r.a - Math.floor(r.b / 10) * 10;
    typisch('Fehler 1', r.wahl.includes(nurZehner));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: Minus an Stangen, dann der Zahlenstrahl, dann die Rechnung allein', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.op} ${x.eingabe}`), ['stangen − zahl', 'stangen − zahl', 'strahl + zahl', 'strahl − zahl', 'stangen + tasten', 'stangen − tasten']);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
  }
});

test('Anwenden: zehn Rechnungen, fünf plus und fünf minus', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen));
    assert.equal(r.filter((x) => x.op === '+').length, 5);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('37|+|25'), null);
  assert.equal(ausSchluessel('34|×|23'), null);
});

test('Zeile und Prüfen: Die Antwort wird in Zehner und Einer zerlegt', () => {
  assert.deepEqual(zeile({ a: 34, op: '+', b: 23 }), [34, '+', 23, '=', null]);
  assert.equal(loesung({ a: 57, op: '−', b: 23 }), 34);
  assert.deepEqual(pruefe({ a: 34, op: '+', b: 23 }, 57), { richtig: true, antwort: 57, zehner: 5, einer: 7 });
  assert.deepEqual(pruefe({ a: 34, op: '+', b: 23 }, 54), { richtig: false, antwort: 54, zehner: 5, einer: 4 });
  assert.equal(pruefe({ a: 34, op: '+', b: 23 }, 999).zehner, 12);
  assert.equal(pruefe({ a: 34, op: '+', b: 23 }, '').richtig, false);
});

typisch.pruefe();
