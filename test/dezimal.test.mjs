// Forest of Numbers, Ort „Zehntel“ (Entscheidung 24): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KOMMA, schreibe, aendere, zaehlt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/dezimal.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Komma oder Punkt, je nach Gerät, und nie ein Buchstabe', () => {
  assert.equal(KOMMA, ',', 'die Grundform, die Anzeige übersetzt');
  assert.equal(schreibe(1, 3), `1${KOMMA}3`);
});

test('Freies Spiel: von 0 bis 2,9', () => {
  assert.equal(aendere(0, -1), 0);
  assert.equal(aendere(9, 1), 10);
  assert.equal(aendere(25, 10), 29);
  assert.equal(zaehlt(13), true);
  assert.equal(zaehlt(7), false, 'noch kein Ganzes');
  assert.equal(zaehlt(20), false, 'keine Zehntel');
});

test('Lösung und Zeile je Frage', () => {
  const b = { g: 1, t: 3, bruch: false };
  assert.equal(loesung({ ...b, frage: 'zehntel' }), 3);
  assert.equal(loesung({ ...b, frage: 'ganze' }), 1);
  assert.equal(loesung({ ...b, frage: 'anzahl' }), 13);
  assert.equal(loesung({ g: 0, t: 7, frage: 'rest' }), 3);
  assert.deepEqual(zeile({ ...b, frage: 'zehntel' }), [`1${KOMMA}`, null]);
  assert.deepEqual(zeile({ g: 0, t: 3, bruch: true, frage: 'zehntel' }), [[3, 10], '=', `0${KOMMA}`, null]);
  assert.deepEqual(zeile({ ...b, frage: 'ganze' }), [null, `${KOMMA}3`]);
  assert.deepEqual(zeile({ ...b, frage: 'anzahl' }), [`1${KOMMA}3`, '=', [null, 10]]);
  assert.deepEqual(zeile({ g: 0, t: 7, frage: 'rest' }), [`0${KOMMA}7`, '+', `0${KOMMA}`, null, '=', 1]);
});

test('Entdecken: erst unter einem Ganzen mit Bruch, dann darüber, einmal sind die Ganzen gefragt', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => `${x.frage}${x.bruch ? ' bruch' : ''}`), ['zehntel bruch', 'zehntel bruch', 'zehntel', 'ganze', 'zehntel']);
    assert.deepEqual(r.slice(0, 4).map((x) => x.g), [0, 0, 1, 2]);
    assert(r.every((x) => x.bild === 'streifen' && x.offen && x.eingabe === 'zahl' && x.t >= 1 && x.t <= 9 && x.t !== 5));
    assert(!r.some((x) => x.g === 0 && x.t === 3), 'das Beispiel kommt nicht noch einmal');
  }
});

test('Jedes Angebot: drei verschiedene Zahlen ab 1, genau eine stimmt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    if (r.frage === 'anzahl') typisch('nur die Zehntel hinter dem Komma gezählt', r.wahl.includes(r.t));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: der Zahlenstrahl, dann Zehntel zählen, dann ohne Bild zum Ganzen ergänzen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.frage} ${x.eingabe}`), ['strahl zehntel zahl', 'strahl ganze zahl', 'streifen anzahl zahl', 'strahl anzahl zahl', 'streifen rest tasten', 'streifen rest tasten']);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
    assert(r.filter((x) => x.frage === 'rest').every((x) => x.g === 0));
  }
});

test('Anwenden: fünf Mal ergänzen, fünf Mal Zehntel zählen, lauter verschiedene Rechnungen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen));
    assert.equal(r.filter((x) => x.frage === 'rest').length, 5);
    assert.equal(r.filter((x) => x.frage === 'anzahl').length, 5);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('rest|1|3'), null);
  assert.equal(ausSchluessel('anzahl|0|3'), null);
  assert.equal(ausSchluessel('zehntel|1|3'), null);
});

typisch.pruefe();
