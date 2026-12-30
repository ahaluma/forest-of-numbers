// Forest of Numbers, Ort „Die Kraft der Fünf“ (Entscheidung 42): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FUENF, MAX, ANFANG, FRAGEN_ARTEN, rest, aendere, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/fuenf.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Fünf und der Rest, Lösung und Zeile je Frage', () => {
  assert.equal(rest(7), 2);
  assert.equal(loesung({ n: 7, frage: 'anzahl' }), 7);
  assert.equal(loesung({ n: 7, frage: 'summe' }), 7);
  assert.equal(loesung({ n: 7, frage: 'teil' }), 2);
  assert.equal(loesung({ n: 7, frage: 'weg' }), 2);
  assert.equal(loesung({ n: 7, frage: 'bleibt' }), 2);
  assert.deepEqual(zeile({ n: 7, frage: 'anzahl' }), [null]);
  assert.deepEqual(zeile({ n: 7, frage: 'summe' }), [5, '+', 2, '=', null]);
  assert.deepEqual(zeile({ n: 7, frage: 'teil' }), [5, '+', null, '=', 7]);
  assert.deepEqual(zeile({ n: 7, frage: 'weg' }), [7, '−', 5, '=', null]);
  assert.deepEqual(zeile({ n: 7, frage: 'bleibt' }), [7, '−', null, '=', 5]);
  assert.equal(passt('summe', 5), false, 'gerechnet wird erst über der Fünf');
  assert.equal(passt('anzahl', 5), true);
  assert.equal(passt('summe', 11), false);
});

test('Freies Spiel: von 0 bis 10, zu entdecken sind die Zahlen über der Fünf', () => {
  assert.equal(aendere(ANFANG, 1), ANFANG + 1);
  assert.equal(aendere(0, -1), 0);
  assert.equal(aendere(MAX, 1), MAX);
  assert.equal(zaehlt(FUENF), false);
  assert.equal(zaehlt(6), true);
});

test('Entdecken: an der Kette erst die Zahl sehen, dann fünf und etwas', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['anzahl', 'anzahl', 'summe', 'summe', 'teil']);
    assert(r.every((x) => x.bild === 'perlen' && x.offen && x.eingabe === 'zahl' && passt(x.frage, x.n) && x.n > FUENF));
    assert(r.at(0).n <= 7 && r.at(1).n >= 8, 'erst nah an der Fünf, dann weiter weg');
    assert.equal(new Set(r.map((x) => x.n)).size, 5, 'jede Zahl von 6 bis 10 genau einmal');
  }
});

test('Verbinden: zwei Würfel, dann wegnehmen an der Kette, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => x.frage), ['summe', 'teil', 'weg', 'bleibt', 'summe', 'weg']);
    assert.deepEqual(r.map((x) => x.bild), ['wuerfel', 'wuerfel', 'perlen', 'perlen', 'perlen', 'perlen']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert.equal(new Set(r.slice(0, 4).map((x) => x.n)).size, 4);
    assert.equal(new Set(r.map(schluessel)).size, 6);
  }
});

test('Jedes Angebot: drei verschiedene Zahlen ab 1, genau eine stimmt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    // Rest und ganze Zahl werden gern verwechselt
    if (r.frage === 'summe' && rest(r.n) !== r.n) typisch('Fehler 1', r.wahl.includes(rest(r.n)));
    if (['teil', 'weg', 'bleibt'].includes(r.frage)) typisch('Fehler 2', r.wahl.includes(r.n));
  }
  const b = beispiel();
  assert.equal(b.wahl.filter((n) => pruefe(b, n).richtig).length, 1);
});

test('Anwenden: zehn verschiedene Rechnungen, jede Frage mindestens zweimal, alle wiedererkennbar', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert.equal(new Set(r.map(schluessel)).size, FRAGEN);
    for (const f of FRAGEN_ARTEN) assert(r.filter((x) => x.frage === f).length >= 2, f);
    for (const x of r) {
      assert(!x.offen && x.eingabe === 'tasten' && x.n > FUENF && x.n <= MAX);
      assert.deepEqual(ausSchluessel(schluessel(x)), x);
      assert.equal(pruefe(x, String(loesung(x))).richtig, true);
    }
  }
  assert.equal(ausSchluessel('summe|5'), null);
  assert.equal(ausSchluessel('anzahl|7'), null);
  assert.equal(ausSchluessel('summe|7|1'), null);
  assert.equal(ausSchluessel('quatsch'), null);
});

test('Prüfen: Leeres und Unsinn sind falsch', () => {
  const r = { n: 8, frage: 'weg' };
  assert.deepEqual(pruefe(r, 3), { richtig: true, antwort: 3 });
  assert.deepEqual(pruefe(r, '8'), { richtig: false, antwort: 8 });
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(r, null).richtig, false);
});

typisch.pruefe();
