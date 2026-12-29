// Forest of Numbers, Ort „Symmetrie“ (Entscheidung 50): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STRAHL, ANFANG, MAX, spiegel, aendere, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/symmetrie.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Spiegelbild, Lösung und Zeile', () => {
  assert.equal(spiegel(10, 7), 13);
  assert.equal(spiegel(10, 13), 7);
  assert.equal(loesung({ frage: 'spiegel', m: 10, p: 7 }), 13);
  assert.equal(loesung({ frage: 'achse', m: 10, p: 7 }), 10);
  assert.deepEqual(zeile({ frage: 'spiegel', m: 10, p: 7 }), [10, '−', 7, '=', null, '−', 10]);
  assert.deepEqual(zeile({ frage: 'spiegel', m: 10, p: 13 }), [13, '−', 10, '=', 10, '−', null]);
  assert.deepEqual(zeile({ frage: 'achse', m: 10, p: 13 }), [null, '−', 7, '=', 13, '−', null]);
  assert.equal(passt('spiegel', 10, 9), false, 'Abstand 1 ist zu leicht');
  assert.equal(passt('spiegel', 4, 9), false, 'das Spiegelbild läge unter 1');
  assert.equal(passt('spiegel', 21, 1), false, `das Spiegelbild läge über ${MAX}`);
  assert.equal(passt('drehen', 10, 7), false);
});

test('Freies Spiel: Punkt, Achse und Spiegelbild bleiben auf dem Zahlenstrahl', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 'p', -1)), true);
  assert.deepEqual(aendere({ m: 6, p: 0 }, 'p', -1), { m: 6, p: 0 });
  assert.deepEqual(aendere({ m: 6, p: 0 }, 'm', 1), { m: 6, p: 0 }, 'das Spiegelbild fiele vom Strahl');
  assert.deepEqual(aendere({ m: 6, p: STRAHL }, 'm', -1), { m: 6, p: STRAHL });
});

test('Entdecken: am Zahlenstrahl, zweimal liegt der Punkt rechts von der Achse', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert(r.every((x) => x.frage === 'spiegel' && x.bild === 'strahl' && x.offen && x.eingabe === 'zahl' && passt('spiegel', x.m, x.p)));
    assert.deepEqual(r.map((x) => Math.sign(x.p - x.m)), [-1, -1, 1, -1, 1]);
    assert.equal(r.at(3).m, 10);
    assert.equal(new Set(r.map(schluessel)).size, 5);
    assert(!r.some((x) => schluessel(x) === schluessel(beispiel())));
  }
});

test('Verbinden: das Gitter, die Achse suchen, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => x.frage), ['spiegel', 'spiegel', 'achse', 'achse', 'spiegel', 'achse']);
    assert.deepEqual(r.map((x) => x.bild), ['gitter', 'gitter', 'strahl', 'gitter', 'strahl', 'strahl']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert(r.every((x) => passt(x.frage, x.m, x.p)));
    assert(r.filter((x) => x.bild === 'gitter').every((x) => Math.max(x.p, spiegel(x.m, x.p)) <= 10), 'das Gitter hat die Spalten 0 bis 10');
    assert.equal(new Set(r.map((x) => `${x.m}|${Math.min(x.p, spiegel(x.m, x.p))}`)).size, 6);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, sieben Spiegelbilder, drei Achsen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, 10);
    assert.equal(new Set(r.map((x) => `${x.m}|${Math.min(x.p, spiegel(x.m, x.p))}`)).size, 10);
    assert(r.every((x) => !x.offen && x.eingabe === 'tasten' && x.wahl === null && passt(x.frage, x.m, x.p)));
    assert.equal(r.filter((x) => x.frage === 'achse').length, 3);
    assert.equal(r.filter((x) => x.frage === 'spiegel' && x.p > x.m).length, 3);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
});

test('Angebote: drei verschiedene, das richtige ist dabei, nie der Punkt selbst', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const x of raetselFuer(phase, seed).filter((y) => y.wahl)) {
    assert.equal(x.wahl.length, 3);
    assert.equal(new Set(x.wahl).size, 3);
    assert(x.wahl.includes(loesung(x)));
    assert(x.wahl.every((w) => Number.isInteger(w) && w >= 1 && w !== x.p));
  }
});

test('Prüfen und Wiedererkennen', () => {
  const r = { frage: 'spiegel', m: 10, p: 7 };
  assert.deepEqual(pruefe(r, '13'), { richtig: true, antwort: 13 });
  assert.equal(pruefe(r, '17').richtig, false);
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(beispiel(), 7).richtig, true);
  for (const kaputt of ['', 'spiegel|10', 'spiegel|10|9', 'spiegel|4|9', 'drehen|10|7', 'spiegel|10|x', 'spiegel|10|7|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
});
