// Forest of Numbers, Ort „Spielmünzen“ (Entscheidung 48): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MUENZEN, BEUTEL_MAX, summe, zerlege, lege, nimm, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/muenzen.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Summe, Zerlegen, Lösung und Zeile', () => {
  assert.equal(summe([20, 5, 2]), 27);
  assert.deepEqual(zerlege(65), [50, 10, 5]);
  assert.deepEqual(zerlege(8), [5, 2, 1]);
  for (let n = 1; n <= 100; n++) assert.equal(summe(zerlege(n)), n);
  assert.equal(loesung({ frage: 'wert', muenzen: [20, 5, 2], ziel: 0 }), 27);
  assert.equal(loesung({ frage: 'fehlt', muenzen: [50, 10, 5], ziel: 100 }), 35);
  assert.deepEqual(zeile({ frage: 'wert', muenzen: [20, 5, 2], ziel: 0 }), [20, '+', 5, '+', 2, '=', null]);
  assert.deepEqual(zeile({ frage: 'fehlt', muenzen: [50, 10, 5], ziel: 100 }), [65, '+', null, '=', 100]);
  assert.equal(passt('wert', [5, 5], 0), false, 'zwei gleiche Münzen zeigen die Idee nicht');
  assert.equal(passt('wert', [2, 5], 0), false, 'die größten zuerst');
  assert.equal(passt('wert', [50, 50, 20], 0), false, 'höchstens 100');
  assert.equal(passt('wert', [3, 2], 0), false, 'eine 3 gibt es nicht');
  assert.equal(passt('fehlt', [50, 10, 5], 60), false, 'das Ziel ist 10, 20, 50 oder 100');
  assert.equal(passt('fehlt', [50, 50], 100), false);
});

test('Freies Spiel: höchstens acht Münzen, es zählen gemischte Beutel', () => {
  assert.deepEqual(lege([], 10), [10]);
  assert.deepEqual(lege([10], 2), [10], 'die 2 ist kein Knopf');
  assert.deepEqual(nimm([10, 5]), [10]);
  assert.deepEqual(nimm([]), []);
  const voll = Array(BEUTEL_MAX).fill(10);
  assert.equal(lege(voll, 1), voll);
  assert.equal(zaehlt([10, 10]), false);
  assert.equal(zaehlt([10, 5]), true);
  assert(summe(voll) <= 100);
});

test('Entdecken: Münzen zusammenzählen, einmal ergänzen bis 10', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['wert', 'wert', 'wert', 'fehlt', 'wert']);
    assert.deepEqual(r.map((x) => x.muenzen.length).filter((_, i) => i !== 3), [2, 3, 3, 4]);
    assert(r.every((x) => x.bild === 'muenzen' && x.offen && x.eingabe === 'zahl' && passt(x.frage, x.muenzen, x.ziel)));
    assert.equal(r.at(3).ziel, 10);
    assert.equal(new Set(r.map(schluessel)).size, 5);
    assert(!r.some((x) => schluessel(x) === schluessel(beispiel())));
  }
});

test('Verbinden: der Streifen, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.frage}${x.ziel || ''}`), ['fehlt20', 'fehlt50', 'wert', 'fehlt100', 'wert', 'fehlt100']);
    assert.deepEqual(r.map((x) => x.bild), ['streifen', 'streifen', 'streifen', 'muenzen', 'streifen', 'streifen']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert(r.every((x) => passt(x.frage, x.muenzen, x.ziel)));
    assert.equal(new Set(r.map(schluessel)).size, 6);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, fünf zusammenzählen, fünf ergänzen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, 10);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    assert(r.every((x) => !x.offen && x.eingabe === 'tasten' && x.wahl === null && passt(x.frage, x.muenzen, x.ziel)));
    assert.equal(r.filter((x) => x.frage === 'wert').length, 5);
    assert(r.filter((x) => x.frage === 'fehlt').every((x) => x.ziel === 50 || x.ziel === 100));
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
});

test('Angebote: drei verschiedene, das richtige ist dabei, beim Zusammenzählen auch die Zahl der Münzen', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const x of raetselFuer(phase, seed).filter((y) => y.wahl)) {
    assert.equal(x.wahl.length, 3);
    assert.equal(new Set(x.wahl).size, 3);
    assert(x.wahl.includes(loesung(x)));
    assert(x.wahl.every((w) => Number.isInteger(w) && w >= 1));
    if (x.frage === 'wert') typisch('die Münzen gezählt statt ihren Wert', x.wahl.includes(x.muenzen.length));
  }
});

test('Prüfen und Wiedererkennen', () => {
  const r = { frage: 'fehlt', muenzen: [50, 10, 5], ziel: 100 };
  assert.deepEqual(pruefe(r, '35'), { richtig: true, antwort: 35 });
  assert.equal(pruefe(r, '45').richtig, false);
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(beispiel(), 7).richtig, true);
  assert(MUENZEN.every((m, i) => !i || m < MUENZEN[i - 1]));
  for (const kaputt of ['', 'wert', 'wert|5-5', 'wert|2-5', 'wert|3-2', 'fehlt|65|60', 'fehlt|100|100', 'fehlt|x|100', 'wert|5-2|1', 'plus|2|3']) assert.equal(ausSchluessel(kaputt), null, kaputt);
});

typisch.pruefe();
