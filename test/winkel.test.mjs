// Forest of Numbers, Ort „Winkel“ (Entscheidung 44): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GANZ, SCHRITT, ANFANG, BESONDERE, drehe, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/winkel.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Lösung und Zeile je Frage', () => {
  assert.equal(loesung({ frage: 'lies', a: 150 }), 150);
  assert.equal(loesung({ frage: 'recht', a: 30 }), 60);
  assert.equal(loesung({ frage: 'gerade', a: 30 }), 150);
  assert.equal(loesung({ frage: 'voll', a: 240 }), 120);
  assert.deepEqual(zeile({ frage: 'lies', a: 150 }), [null, '°']);
  assert.deepEqual(zeile({ frage: 'gerade', a: 30 }), ['30°', '+', null, '°', '=', '180°']);
  assert.equal(passt('recht', 45), false, 'nur Zehner');
  assert.equal(passt('recht', 90), false);
  assert.equal(passt('gerade', 90), false, 'die Hälfte verrät nichts: Antwort und Winkel wären gleich');
  assert.equal(passt('lies', 45), false);
  assert.equal(passt('lies', 360), false);
});

test('Freies Spiel: der Zeiger dreht von 0° bis 360°', () => {
  assert.equal(drehe(ANFANG, SCHRITT), 60);
  assert.equal(drehe(0, -SCHRITT), 0);
  assert.equal(drehe(360, SCHRITT), 360);
  assert(BESONDERE.every((b) => b % SCHRITT === 0 && !BESONDERE.includes(ANFANG)));
});

test('Entdecken: an der Scheibe lesen, erst die halbe Drehung, am Ende über 180°', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.equal(r.length, 5);
    assert(r.every((x) => x.frage === 'lies' && x.bild === 'scheibe' && x.offen && x.eingabe === 'zahl' && passt('lies', x.a)));
    assert.equal(r.at(0).a, 180);
    assert(r.at(1).a < 90 && r.at(2).a > 90 && r.at(2).a < 180 && r.at(4).a > 180);
    assert.equal(new Set(r.map((x) => x.a)).size, 5);
    assert(!r.some((x) => x.a === beispiel().a), 'das Beispiel kommt nicht noch einmal');
  }
});

test('Verbinden: Gerade, Ecke, Kreis, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => x.frage), ['gerade', 'recht', 'voll', 'gerade', 'recht', 'gerade']);
    assert.deepEqual(r.map((x) => x.bild), ['gerade', 'ecke', 'kreis', 'gerade', 'ecke', 'gerade']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert(r.every((x) => passt(x.frage, x.a)));
    assert.equal(new Set(r.map(schluessel)).size, 6);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, vier Geraden, drei Ecken, drei Kreise', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, 10);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    assert(r.every((x) => !x.offen && x.eingabe === 'tasten' && x.wahl === null && passt(x.frage, x.a)));
    assert.deepEqual(['gerade', 'recht', 'voll'].map((f) => r.filter((x) => x.frage === f).length), [4, 3, 3]);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
});

test('Angebote: drei verschiedene, das richtige ist dabei, keines ist unmöglich', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const x of raetselFuer(phase, seed).filter((y) => y.wahl)) {
    assert.equal(x.wahl.length, 3);
    assert.equal(new Set(x.wahl).size, 3);
    assert(x.wahl.includes(loesung(x)));
    assert(x.wahl.every((w) => w >= 10 && w <= 360));
  }
  // Der typische Fehler ist dabei: von der falschen Seite gelesen, zum falschen Ganzen ergänzt
  assert(SEEDS.slice(0, 50).filter((s) => { const x = raetselFuer('entdecken', s).at(1); return x.wahl.includes(180 - x.a) || x.wahl.includes(360 - x.a); }).length >= 25);
  assert(SEEDS.slice(0, 50).filter((s) => { const x = raetselFuer('verbinden', s).at(1); return x.wahl.includes(GANZ.gerade - x.a) || x.wahl.includes(GANZ.voll - x.a); }).length >= 25);
});

test('Prüfen und Wiedererkennen', () => {
  const r = { frage: 'gerade', a: 70 };
  assert.deepEqual(pruefe(r, '110'), { richtig: true, antwort: 110 });
  assert.equal(pruefe(r, '20').richtig, false);
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(beispiel(), 90).richtig, true);
  for (const kaputt of ['', 'lies|90', 'gerade|90', 'recht|45', 'voll|x', 'gerade|70|1', 'plus|2|3']) assert.equal(ausSchluessel(kaputt), null, kaputt);
});
