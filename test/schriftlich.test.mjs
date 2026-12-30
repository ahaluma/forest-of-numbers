// Forest of Numbers, Ort „Schriftlich plus“ (Entscheidung 47): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BLAU, ANFANG, GELB_MAX, stellen, uebertraege, art, ohneUebertrag, aendere, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/schriftlich.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Stellen, Übertrag und der typische Fehler', () => {
  assert.deepEqual(stellen(347), [3, 4, 7]);
  assert.deepEqual(stellen(28), [0, 2, 8]);
  assert.deepEqual(uebertraege(347, 285), { einer: true, zehner: true });
  assert.equal(art(347, 285), 'beide');
  assert.equal(art(227, 116), 'einer');
  assert.equal(art(293, 655), 'zehner');
  assert.equal(art(612, 126), 'kein');
  assert.equal(art(145, 156), 'beide', 'der Zehner läuft erst durch die gemerkte Eins über');
  assert.equal(ohneUebertrag(347, 285), 522);
  assert.equal(loesung({ a: 347, b: 285 }), 632);
  assert.deepEqual(zeile({ a: 347, b: 285 }), [347, '+', 285, '=', null]);
  assert.equal(passt(347, 285), true);
  assert.equal(passt(700, 285), false, 'keine Zahl endet auf 0');
  assert.equal(passt(647, 385), false, 'zusammen höchstens 999');
  assert.equal(passt(7, 285), false);
});

test('Freies Spiel: die gelbe Zahl von 0 bis 99, es zählt jeder Übertrag', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 1)), true, '158 + 2 = 160');
  assert.equal(aendere(0, -1), 0);
  assert.equal(aendere(GELB_MAX, 1), GELB_MAX);
  assert.equal(aendere(95, 10), 95);
  assert(BLAU + GELB_MAX <= 999);
});

test('Entdecken: die Stellentafel, vom leichten zum doppelten Übertrag', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => art(x.a, x.b)), ['einer', 'kein', 'einer', 'zehner', 'beide']);
    assert(r.every((x) => x.bild === 'tafel' && x.offen && x.eingabe === 'zahl' && passt(x.a, x.b)));
    assert(r.at(0).a + r.at(0).b <= 99, 'die erste Rechnung ist zweistellig');
    assert(r.slice(1).every((x) => x.a >= 100 && x.b >= 100));
    assert.equal(new Set(r.map(schluessel)).size, 5);
  }
});

test('Verbinden: untereinander geschrieben, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => art(x.a, x.b)), ['einer', 'zehner', 'beide', 'beide', 'einer', 'beide']);
    assert.deepEqual(r.map((x) => x.bild), ['schrift', 'schrift', 'schrift', 'tafel', 'schrift', 'schrift']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert(r.every((x) => passt(x.a, x.b)));
    assert.equal(new Set(r.map(schluessel)).size, 6);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, jede mit Übertrag', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, 10);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    assert(r.every((x) => !x.offen && x.eingabe === 'tasten' && x.wahl === null && passt(x.a, x.b) && x.bild === 'schrift'));
    assert.deepEqual(['einer', 'zehner', 'beide'].map((a) => r.filter((x) => art(x.a, x.b) === a).length), [3, 3, 4]);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
});

test('Angebote: drei verschiedene, das richtige ist dabei, mit Übertrag auch der vergessene Übertrag', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const x of raetselFuer(phase, seed).filter((y) => y.wahl)) {
    assert.equal(x.wahl.length, 3);
    assert.equal(new Set(x.wahl).size, 3);
    assert(x.wahl.includes(loesung(x)));
    assert(x.wahl.every((w) => w >= 10 && w <= 999));
    const f = ohneUebertrag(x.a, x.b);
    if (art(x.a, x.b) !== 'kein' && f >= 10) typisch('Fehler 1', x.wahl.includes(f));
  }
});

test('Prüfen und Wiedererkennen', () => {
  const r = { a: 347, b: 285 };
  assert.deepEqual(pruefe(r, '632'), { richtig: true, antwort: 632 });
  assert.equal(pruefe(r, '522').richtig, false);
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(beispiel(), 35).richtig, true);
  for (const kaputt of ['', '347', '612|126', '700|285', '647|385', '347|x', '347|285|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
});

typisch.pruefe();
