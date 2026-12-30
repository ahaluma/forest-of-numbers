// Forest of Numbers, Ort „Hundertstel“ (Entscheidung 36): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KOMMA, ZEICHEN, schreibe, aendere, zaehlt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/hundertstel.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);
const K = KOMMA;

test('Schreiben und freies Spiel: zwei Ziffern hinter dem Komma, von 0 bis zum Ganzen', () => {
  assert.equal(schreibe(34), `0${K}34`);
  assert.equal(schreibe(4), `0${K}04`);
  assert.equal(schreibe(40), `0${K}40`);
  assert.equal(schreibe(40, true), `0${K}4`);
  assert.equal(schreibe(100), '1');
  assert.equal(aendere(0, -1), 0);
  assert.equal(aendere(95, 10), 100);
  assert.equal(aendere(34, 10), 44);
  assert.equal(zaehlt(34), true);
  assert.equal(zaehlt(30), false);
  assert.equal(zaehlt(4), false);
  assert.equal(zaehlt(100), false);
});

test('Lösung und Zeile je Frage', () => {
  const r = { n: 34, kurz: false, bruch: false, m: 0 };
  assert.equal(loesung({ ...r, frage: 'hundertstel' }), 4);
  assert.equal(loesung({ ...r, frage: 'zehntel' }), 3);
  assert.equal(loesung({ ...r, n: 4, frage: 'zehntel' }), 0);
  assert.equal(loesung({ ...r, frage: 'anzahl' }), 34);
  assert.equal(loesung({ ...r, n: 40, kurz: true, frage: 'anzahl' }), 40);
  assert.equal(loesung({ ...r, frage: 'rest' }), 66);
  assert.equal(loesung({ n: 40, kurz: true, m: 34, frage: 'vergleich' }), '>');
  assert.equal(loesung({ n: 30, kurz: true, m: 34, frage: 'vergleich' }), '<');
  assert.deepEqual(zeile({ ...r, frage: 'hundertstel', bruch: true }), [[34, 100], '=', `0${K}3`, null]);
  assert.deepEqual(zeile({ ...r, frage: 'hundertstel' }), [`0${K}3`, null]);
  assert.deepEqual(zeile({ ...r, frage: 'zehntel' }), [`0${K}`, null, '4']);
  assert.deepEqual(zeile({ ...r, frage: 'anzahl' }), [`0${K}34`, '=', [null, 100]]);
  assert.deepEqual(zeile({ ...r, n: 40, kurz: true, frage: 'anzahl' }), [`0${K}4`, '=', [null, 100]]);
  assert.deepEqual(zeile({ ...r, n: 4, frage: 'anzahl' }), [`0${K}04`, '=', [null, 100]]);
  assert.deepEqual(zeile({ ...r, frage: 'rest' }), [`0${K}34`, '+', `0${K}`, null, '=', 1]);
  assert.deepEqual(zeile({ n: 40, kurz: true, m: 34, frage: 'vergleich' }), [`0${K}4`, null, `0${K}34`]);
});

test('Entdecken: Hundertstel, Zehntel, die Null als Zehntel, alle zählen, volle Zehntel zählen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['hundertstel', 'zehntel', 'zehntel', 'anzahl', 'anzahl']);
    assert(r.every((x) => x.bild === 'feld' && x.offen && x.eingabe === 'zahl' && x.n >= 2 && x.n <= 90));
    assert.equal(r[0].bruch, true);
    assert(r[2].n < 10 && loesung(r[2]) === 0, 'kein Zehntel: die Null');
    assert(r[4].kurz && r[4].n % 10 === 0); typisch('4 statt 40', r[4].wahl.includes(r[4].n / 10));
    assert.equal(new Set(r.map((x) => x.n)).size, 5);
    assert(!r.some((x) => x.n === 23));
  }
});

test('Jedes Angebot: drei verschiedene, genau eines stimmt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    if (r.frage === 'vergleich') assert.deepEqual(r.wahl, ZEICHEN);
    else assert(r.wahl.every((n) => Number.isInteger(n) && n >= 0));
    if (r.frage === 'rest') typisch('jede Ziffer einzeln ergänzt', r.wahl.includes(loesung(r) + 10));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: Zahlenstrahl, zwei Vergleiche, bei denen die Ziffern täuschen, ergänzen, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.frage} ${x.eingabe}`), ['strahl hundertstel zahl', 'zwei vergleich zahl', 'zwei vergleich zahl', 'feld rest zahl', 'feld anzahl tasten', 'feld rest tasten']);
    assert.notEqual(loesung(r[1]), loesung(r[2]));
    for (const v of [r[1], r[2]]) {
      assert(v.kurz && v.n % 10 === 0 && v.m % 10 !== 0 && v.m >= 11 && v.m <= 99);
      // Die Zahl hinter dem Komma ist bei m immer größer: 34 gegen 4. Wer nur die Ziffern liest, sagt immer „<“.
      assert(v.m > v.n / 10);
    }
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
  }
});

test('Anwenden: vier Mal ergänzen, sechs Mal zählen, jede Antwort hat höchstens zwei Ziffern', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen));
    assert.equal(r.filter((x) => x.frage === 'rest').length, 4);
    assert.equal(r.filter((x) => x.frage === 'anzahl' && x.kurz).length, 2);
    assert.equal(r.filter((x) => x.frage === 'anzahl' && x.n < 10).length, 2);
    for (const x of r.filter((y) => y.frage === 'rest')) assert(loesung(x) >= 11 && loesung(x) <= 89 && loesung(x) % 10 !== 0, 'nie 0,05 oder 0,40 als Antwort');
    assert(r.every((x) => loesung(x) >= 1 && loesung(x) <= 99));
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('vergleich|40|1'), null);
  assert.equal(ausSchluessel('rest|40|0'), null);
  assert.equal(ausSchluessel('anzahl|34|1'), null);
  assert.equal(ausSchluessel('anzahl|40|0'), null);
});

typisch.pruefe();
