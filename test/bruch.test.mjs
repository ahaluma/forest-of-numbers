// Forest of Numbers, Ort „Brüche als Teile“ (Entscheidung 21): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TEILE_MAX, NENNER_ANWENDEN, aendere, zaehlt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/bruch.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Freies Spiel: 2 bis 8 Teile, gefärbt sind nie mehr als es Teile gibt', () => {
  assert.deepEqual(aendere({ n: 4, k: 1 }, 'k', 1), { n: 4, k: 2 });
  assert.deepEqual(aendere({ n: 4, k: 4 }, 'k', 1), { n: 4, k: 4 });
  assert.deepEqual(aendere({ n: 4, k: 0 }, 'k', -1), { n: 4, k: 0 });
  assert.deepEqual(aendere({ n: 4, k: 4 }, 'n', -1), { n: 3, k: 3 }, 'weniger Teile: Die gefärbten gehen mit');
  assert.deepEqual(aendere({ n: 2, k: 1 }, 'n', -1), { n: 2, k: 1 });
  assert.deepEqual(aendere({ n: TEILE_MAX, k: 1 }, 'n', 1), { n: TEILE_MAX, k: 1 });
  assert.equal(zaehlt({ n: 4, k: 3 }), true);
  assert.equal(zaehlt({ n: 4, k: 4 }), false);
  assert.equal(zaehlt({ n: 4, k: 0 }), false);
});

test('Lösung und Zeile je Frage', () => {
  const b = { n: 4, k: 3 };
  assert.equal(loesung({ ...b, frage: 'zaehler' }), 3);
  assert.equal(loesung({ ...b, frage: 'nenner' }), 4);
  assert.equal(loesung({ ...b, frage: 'bild' }), 3);
  assert.equal(loesung({ ...b, frage: 'rest' }), 1);
  assert.equal(loesung({ n: 5, k: 5, frage: 'ganz' }), 5);
  assert.deepEqual(zeile({ ...b, frage: 'zaehler' }), [[null, 4]]);
  assert.deepEqual(zeile({ ...b, frage: 'nenner' }), [[3, null]]);
  assert.deepEqual(zeile({ ...b, frage: 'bild' }), [[3, 4]]);
  assert.deepEqual(zeile({ ...b, frage: 'rest' }), [[3, 4], '+', [null, 4], '=', 1]);
  assert.deepEqual(zeile({ n: 5, k: 5, frage: 'ganz' }), [[null, 5], '=', 1]);
});

test('Entdecken: erst dreimal die obere Zahl, dann zweimal die untere, am Streifen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['zaehler', 'zaehler', 'zaehler', 'nenner', 'nenner']);
    assert(r.every((x) => x.bild === 'streifen' && x.offen && x.eingabe === 'zahl' && x.k >= 1 && x.k < x.n && x.k * 2 !== x.n));
    assert.equal(new Set(r.map((x) => `${x.k}|${x.n}`)).size, 5);
    assert(!r.some((x) => x.k === 1 && x.n === 4), 'das Beispiel kommt nicht noch einmal');
  }
});

test('Jedes Angebot: drei verschiedene Zahlen ab 1, genau eine stimmt, „die ungefärbten gezählt“ ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    typisch('Fehler 1', r.wahl.includes(r.n - r.k));
    if (r.frage === 'bild') assert(r.wahl.every((n) => n <= r.n), 'mehr färben als Teile da sind geht nicht');
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: der Kreis, dann zum Bruch das Bild wählen, dann ohne Bild zum Ganzen ergänzen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.frage} ${x.eingabe}`), ['kreis zaehler zahl', 'kreis nenner zahl', 'streifen bild buendel', 'streifen bild buendel', 'streifen rest tasten', 'streifen rest tasten']);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
    assert(r.every((x) => x.k >= 1 && x.k < x.n));
  }
});

test('Anwenden: sieben Mal ergänzen, drei Mal das Ganze, lauter verschiedene Rechnungen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen && NENNER_ANWENDEN.includes(x.n)));
    assert.equal(r.filter((x) => x.frage === 'rest').length, 7);
    assert.equal(r.filter((x) => x.frage === 'ganz').length, 3);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('rest|4|4'), null);
  assert.equal(ausSchluessel('zaehler|1|4'), null);
  assert.equal(ausSchluessel('rest|1|7'), null);
});

typisch.pruefe();
