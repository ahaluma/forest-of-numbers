// Forest of Numbers, Ort „Waage“ (Entscheidung 26): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNDEN, RECHTS_MAX, aendere, neigung, summe, gewicht, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/waage.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Freies Spiel: Jede Waage lässt sich ausgleichen, die Neigung hat höchstens vier Stufen', () => {
  assert(RUNDEN.length >= 3);
  for (const r of RUNDEN) assert(r.x + r.b <= RECHTS_MAX && r.x + r.b >= 2);
  assert.equal(aendere(0, -1), 0);
  assert.equal(aendere(RECHTS_MAX, 1), RECHTS_MAX);
  assert.equal(neigung(6, 6), 0);
  assert.equal(neigung(6, 1), 4);
  assert.equal(neigung(6, 8), -2);
});

test('Summe, Gewicht, Lösung und Zeile', () => {
  const eine = { k: 1, x: 4, b: 2 }, zwei = { k: 2, x: 4, b: 1 };
  assert.equal(summe(eine), 6);
  assert.equal(summe(zwei), 9);
  assert.equal(gewicht(zwei, 5), 11);
  assert.equal(loesung(zwei), 4);
  assert.deepEqual(zeile(eine), [null, '+', 2, '=', 6]);
  assert.deepEqual(zeile({ k: 2, x: 4, b: 0 }), [null, '+', null, '=', 8]);
  assert.deepEqual(zeile(zwei), [null, '+', null, '+', 1, '=', 9]);
});

test('Entdecken: erst eine Kiste, dann zwei gleiche, erst ohne und dann mit Steinen daneben', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => `${x.k}${x.b ? '+' : ''}`), ['1+', '1+', '1+', '2', '2+']);
    assert(r.every((x) => x.bild === 'waage' && x.offen && x.eingabe === 'zahl' && passt(x.k, x.x, x.b)));
    assert(summe(r[0]) <= 7, 'das erste Rätsel ist klein');
    assert(!r.some((x) => schluessel(x) === '1|3|2'), 'das Beispiel kommt nicht noch einmal');
  }
});

test('Jedes Angebot: drei verschiedene Zahlen ab 1, genau eine stimmt, alle Steine von rechts sind dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    typisch('der typische Fehler', r.wahl.includes(r.k === 1 ? summe(r) : summe(r) - r.b));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: die Streifen, einmal die Waage, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.k}${x.b ? '+' : ''} ${x.eingabe}`), ['balken 1+ zahl', 'balken 2 zahl', 'waage 2+ zahl', 'balken 2+ zahl', 'waage 1+ tasten', 'waage 2+ tasten']);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
  }
});

test('Anwenden: fünf Mal eine Kiste, fünf Mal zwei, lauter verschiedene Rechnungen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen && x.b >= 1 && passt(x.k, x.x, x.b)));
    assert.equal(r.filter((x) => x.k === 1).length, 5);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('3|2|1'), null);
  assert.equal(ausSchluessel('1|9|5'), null);
  assert.equal(ausSchluessel('2|5|5'), null);
});

typisch.pruefe();
