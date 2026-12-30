// Forest of Numbers, Ort „Große Zahlen“ (Entscheidung 51): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, SPIEL_MAX, schreibe, aendere, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/grosszahl.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);
const S = '\u202f';

test('Schreibweise, Lösung und Zeile je Frage', () => {
  assert.equal(schreibe(47000), `47${S}000`);
  assert.equal(schreibe(1000000), `1${S}000${S}000`);
  assert.equal(schreibe(999), '999');
  assert.equal(loesung({ frage: 'tausend', n: 47, b: 0 }), 47);
  assert.equal(loesung({ frage: 'plus', n: 30, b: 40 }), 70);
  assert.equal(loesung({ frage: 'stelle', n: 47, b: 10 }), 4);
  assert.equal(loesung({ frage: 'stelle', n: 347, b: 100 }), 3);
  assert.deepEqual(zeile({ frage: 'tausend', n: 47, b: 0 }), [`47${S}000`, '=', null, '×', `1${S}000`]);
  assert.deepEqual(zeile({ frage: 'plus', n: 30, b: 40 }), [`30${S}000`, '+', `40${S}000`, '=', null, `${S}000`]);
  assert.deepEqual(zeile({ frage: 'stelle', n: 47, b: 10 }), [`47${S}000`, '=', null, `0${S}000`, '+', `7${S}000`]);
  assert.deepEqual(zeile({ frage: 'stelle', n: 347, b: 100 }), [`347${S}000`, '=', null, `00${S}000`, '+', `47${S}000`]);
  assert.equal(passt('stelle', 40, 10), false, 'der Rest wäre 0');
  assert.equal(passt('stelle', 17, 10), false, 'die Ziffer 1 verrät nichts');
  assert.equal(passt('stelle', 44, 10), false, 'die Ziffer kommt zweimal vor');
  assert.equal(passt('plus', 600, 400), false, 'zusammen unter einer Million');
  assert.equal(passt('tausend', 1001, 0), false);
});

test('Freies Spiel: von 0 bis 999 000, es zählt ab 10 000', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(aendere(ANFANG, 1), 1)), true, '9 000 + 1 000 = 10 000');
  assert.equal(aendere(5, -10), 5);
  assert.equal(aendere(SPIEL_MAX, 1), SPIEL_MAX);
  assert.equal(aendere(950, 100), 950);
});

test('Entdecken: die Stellentafel, Tausender zählen und einzelne Stellen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['tausend', 'tausend', 'tausend', 'stelle', 'stelle']);
    assert(r.every((x) => x.bild === 'tafel' && x.offen && x.eingabe === 'zahl' && passt(x.frage, x.n, x.b)));
    assert(r.at(0).n < 10 && r.at(1).n < 100 && r.at(2).n >= 100);
    assert.deepEqual([r.at(3).b, r.at(4).b], [10, 100]);
    assert(!r.some((x) => schluessel(x) === schluessel(beispiel())));
  }
});

test('Verbinden: der Zahlenstrahl, die Million, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => x.frage), ['plus', 'plus', 'tausend', 'stelle', 'tausend', 'plus']);
    assert.deepEqual(r.map((x) => x.bild), ['strahl', 'strahl', 'strahl', 'tafel', 'tafel', 'strahl']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert(r.every((x) => passt(x.frage, x.n, x.b)));
    assert.equal(r.at(2).n, 1000, 'eine Million sind 1 000 Tausender');
    assert(r.at(0).n + r.at(0).b <= 100);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, vier zählen, drei zusammenzählen, drei Stellen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, 10);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    assert(r.every((x) => !x.offen && x.eingabe === 'tasten' && x.wahl === null && passt(x.frage, x.n, x.b) && loesung(x) <= 999));
    assert.deepEqual(['tausend', 'plus', 'stelle'].map((f) => r.filter((x) => x.frage === f).length), [4, 3, 3]);
    assert(r.every((x) => x.bild === (x.frage === 'plus' ? 'strahl' : 'tafel')));
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
});

test('Angebote: drei verschiedene, das richtige ist dabei, beim Zählen auch eine Null zu viel', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const x of raetselFuer(phase, seed).filter((y) => y.wahl)) {
    assert.equal(x.wahl.length, 3);
    assert.equal(new Set(x.wahl).size, 3);
    assert(x.wahl.includes(loesung(x)));
    assert(x.wahl.every((w) => Number.isInteger(w) && w >= 1 && w <= 9999));
    if (x.frage === 'tausend' && x.n < 1000) typisch('Fehler 1', x.wahl.includes(x.n * 10));
  }
});

test('Prüfen und Wiedererkennen', () => {
  const r = { frage: 'tausend', n: 47, b: 0 };
  assert.deepEqual(pruefe(r, '47'), { richtig: true, antwort: 47 });
  assert.equal(pruefe(r, '470').richtig, false);
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(beispiel(), 3).richtig, true);
  for (const kaputt of ['', 'tausend|47', 'tausend|1001|0', 'tausend|47|5', 'stelle|40|10', 'stelle|47|1000', 'plus|600|400', 'mal|2|3', 'tausend|x|0', 'tausend|47|0|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
});

typisch.pruefe();
