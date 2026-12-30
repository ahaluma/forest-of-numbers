// Forest of Numbers, Ort „Schriftlich mal“ (Entscheidung 54): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAL, ANFANG, teile, ohneNull, ohneUebertrag, aendere, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/schriftmal.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Teile, Lösung, Zeile und die typischen Fehler', () => {
  assert.deepEqual(teile(34, 6), [{ wert: 30, produkt: 180 }, { wert: 4, produkt: 24 }]);
  assert.deepEqual(teile(238, 3), [{ wert: 200, produkt: 600 }, { wert: 30, produkt: 90 }, { wert: 8, produkt: 24 }]);
  assert.equal(ohneNull(34, 6), 42);
  assert.equal(ohneUebertrag(34, 6), 84);
  assert.equal(loesung({ frage: 'ganz', a: 34, b: 6 }), 204);
  assert.equal(loesung({ frage: 'summe', a: 34, b: 6 }), 204);
  assert.equal(loesung({ frage: 'teil', a: 34, b: 6 }), 180);
  assert.deepEqual(zeile({ frage: 'ganz', a: 34, b: 6 }), [34, '×', 6, '=', null]);
  assert.deepEqual(zeile({ frage: 'teil', a: 34, b: 6 }), [34, '×', 6, '=', null, '+', 24]);
  assert.equal(passt('ganz', 34, 6), true);
  assert.equal(passt('ganz', 30, 6), false, 'keine Null in der Zahl');
  assert.equal(passt('ganz', 205, 3), false, 'keine Null in der Zahl');
  assert.equal(passt('ganz', 34, 1), false);
  assert.equal(passt('ganz', 334, 3), false, 'höchstens 999');
  assert.equal(passt('teil', 123, 3), false, 'Teile nur zweistellig');
  assert.equal(passt('halb', 34, 6), false);
  for (const [a, b] of [[34, 6], [238, 3], [99, 9], [12, 2]]) assert.equal(teile(a, b).reduce((n, t) => n + t.produkt, 0), a * b);
});

test('Freies Spiel: Zehner von 1 bis 4, Einer von 1 bis 9', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 1)), true, `13 × ${MAL}: der gelbe Teil ist 12`);
  assert.equal(aendere(19, 1), 19, 'die Einer laufen nicht in den nächsten Zehner');
  assert.equal(aendere(21, -1), 21);
  assert.equal(aendere(45, 10), 45);
  assert.equal(aendere(15, -10), 15);
  assert.equal(aendere(15, 10), 25);
});

test('Entdecken: das geteilte Rechteck, erst zusammenzählen, dann einen Teil, dann alles', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['summe', 'summe', 'teil', 'ganz', 'ganz']);
    assert(r.every((x) => x.bild === 'feld' && x.offen && x.eingabe === 'zahl' && passt(x.frage, x.a, x.b) && x.a <= 99));
    assert((r.at(0).a % 10) * r.at(0).b < 10, 'die erste Rechnung hat einen kleinen Einer-Teil');
    assert.equal(new Set(r.map((x) => `${x.a}|${x.b}`)).size, 5);
    assert(!r.some((x) => x.a === 12 && x.b === 3), 'nicht das Beispiel');
  }
});

test('Verbinden: untereinander geschrieben, auch dreistellig, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert(r.every((x) => x.frage === 'ganz' && passt('ganz', x.a, x.b)));
    assert.deepEqual(r.map((x) => x.bild), ['schrift', 'schrift', 'feld', 'schrift', 'schrift', 'schrift']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert.deepEqual(r.map((x) => x.a >= 100), [false, false, true, true, false, true]);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, sechs zweistellig, vier dreistellig', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, 10);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    assert(r.every((x) => !x.offen && x.eingabe === 'tasten' && x.wahl === null && x.frage === 'ganz' && passt('ganz', x.a, x.b) && x.bild === 'schrift'));
    assert.equal(r.filter((x) => x.a >= 100).length, 4);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
});

test('Angebote: drei verschiedene, das richtige ist dabei, beim Zehner-Teil auch der ohne Null', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const x of raetselFuer(phase, seed).filter((y) => y.wahl)) {
    assert.equal(x.wahl.length, 3);
    assert.equal(new Set(x.wahl).size, 3);
    assert(x.wahl.includes(loesung(x)));
    assert(x.wahl.every((w) => Number.isInteger(w) && w >= (x.frage === 'teil' ? 2 : 10) && w <= 999), `${schluessel(x)}: ${x.wahl}`);
    if (x.frage === 'teil') typisch('Fehler 1', x.wahl.includes(loesung(x) / 10));
    if (x.frage === 'ganz' && ohneNull(x.a, x.b) >= 10) typisch('Fehler 2', x.wahl.includes(ohneNull(x.a, x.b)));
  }
});

test('Prüfen und Wiedererkennen', () => {
  const r = { frage: 'ganz', a: 34, b: 6 };
  assert.deepEqual(pruefe(r, '204'), { richtig: true, antwort: 204 });
  assert.equal(pruefe(r, '42').richtig, false);
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(beispiel(), 36).richtig, true);
  for (const kaputt of ['', 'ganz|34', 'teil|34|6', 'ganz|30|6', 'ganz|334|3', 'ganz|x|6', 'ganz|34|6|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
});

typisch.pruefe();
