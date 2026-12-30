// Forest of Numbers, Ort „Koordinaten“ (Entscheidung 52): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { X_MAX, Y_MAX, ANFANG, SPIEL_ZIELE, WERTE_FUER_WEITER, aendere, zielBei, ziel, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/koordinaten.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);
const geh = (x, y, dx, dy) => ({ frage: 'geh', x, y, dx, dy });

test('Lösung und Zeile je Frage', () => {
  assert.equal(loesung({ frage: 'x', x: 3, y: 2, dx: 0, dy: 0 }), 3);
  assert.equal(loesung({ frage: 'y', x: 3, y: 2, dx: 0, dy: 0 }), 2);
  assert.equal(loesung(geh(2, 3, 4, 0)), 6);
  assert.equal(loesung(geh(2, 3, 0, 4)), 7);
  assert.equal(loesung(geh(7, 6, -5, 0)), 2);
  assert.equal(loesung(geh(7, 6, 0, -2)), 4);
  assert.deepEqual(zeile({ frage: 'x', x: 3, y: 2, dx: 0, dy: 0 }), ['(', null, '|2)']);
  assert.deepEqual(zeile({ frage: 'y', x: 3, y: 2, dx: 0, dy: 0 }), ['(3|', null, ')']);
  assert.deepEqual(zeile(geh(2, 3, 4, 0)), ['(2|3)', { weg: 4, hin: '→' }, '=', '(', null, '|3)']);
  assert.deepEqual(zeile(geh(7, 6, 0, -2)), ['(7|6)', { weg: 2, hin: '↓' }, '=', '(7|', null, ')']);
  assert.equal(passt('x', 3, 3, 0, 0), false, 'gleiche Zahlen zeigen nicht, wer sie vertauscht');
  assert.equal(passt('x', 0, 3, 0, 0), false, 'kein Punkt auf der Achse');
  assert.equal(passt('x', 3, 2, 1, 0), false);
  assert.equal(passt('geh', 2, 3, 4, 2), false, 'nur eine Richtung');
  assert.equal(passt('geh', 2, 3, 1, 0), false, 'mindestens zwei Schritte');
  assert.equal(passt('geh', 2, 3, 0, 6), false, 'das Ziel läge über dem Gitter');
  assert.equal(passt('geh', 2, 5, 3, 0), false, 'am Ziel wären beide Zahlen gleich');
  assert.equal(passt('geh', 10, 4, 0, 3), false, 'zu lang für eine Zeile');
  assert.equal(passt('geh', 2, 3, 4, 0), true);
});

test('Freies Spiel: Das Wesen bleibt im Gitter, fünf Ziele sind erreichbar', () => {
  assert.equal(zielBei(ANFANG), -1);
  assert.deepEqual(aendere({ x: 0, y: 3 }, -1, 0), { x: 0, y: 3 });
  assert.deepEqual(aendere({ x: X_MAX, y: Y_MAX }, 1, 0), { x: X_MAX, y: Y_MAX });
  assert.deepEqual(aendere({ x: X_MAX, y: Y_MAX }, 0, 1), { x: X_MAX, y: Y_MAX });
  assert.deepEqual(aendere(ANFANG, 1, 0), { x: 2, y: 1 });
  assert.equal(SPIEL_ZIELE.length, WERTE_FUER_WEITER);
  assert.equal(new Set(SPIEL_ZIELE.map(String)).size, 5);
  SPIEL_ZIELE.forEach(([x, y], i) => { assert(x >= 0 && x <= X_MAX && y >= 0 && y <= Y_MAX); assert.equal(zielBei({ x, y }), i); });
});

test('Entdecken: einen Punkt lesen, die ersten beiden mit Hilfslinien', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['x', 'y', 'x', 'y', 'y']);
    assert.deepEqual(r.map((x) => x.linien), [true, true, false, false, false]);
    assert(r.every((x) => x.bild === 'gitter' && x.offen && x.eingabe === 'zahl' && passt(x.frage, x.x, x.y, x.dx, x.dy)));
    assert.equal(new Set(r.map((x) => `${x.x}|${x.y}`)).size, 5);
    assert(!r.some((x) => x.x === 3 && x.y === 2), 'nicht das Beispiel');
  }
});

test('Verbinden: der Pfeil in alle vier Richtungen, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert(r.every((x) => x.frage === 'geh' && x.bild === 'weg' && passt('geh', x.x, x.y, x.dx, x.dy)));
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert(r.at(0).dx > 0 && r.at(1).dy > 0 && r.at(2).dx < 0 && r.at(3).dy < 0);
    assert((r.at(4).dx || r.at(4).dy) > 0 && (r.at(5).dx || r.at(5).dy) < 0);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, je drei nach rechts und oben, je zwei nach links und unten', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, 10);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    assert(r.every((x) => !x.offen && x.eingabe === 'tasten' && x.wahl === null && passt('geh', x.x, x.y, x.dx, x.dy)));
    assert.deepEqual([r.filter((x) => x.dx > 0).length, r.filter((x) => x.dy > 0).length, r.filter((x) => x.dx < 0).length, r.filter((x) => x.dy < 0).length], [3, 3, 2, 2]);
    for (const x of r) { assert.deepEqual(ausSchluessel(schluessel(x)), x); const z = ziel(x); assert(z.x >= 1 && z.x <= X_MAX && z.y >= 1 && z.y <= Y_MAX); }
  }
});

test('Angebote: drei verschiedene, das richtige ist dabei, beim Lesen auch die vertauschte Zahl', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const x of raetselFuer(phase, seed).filter((y) => y.wahl)) {
    assert.equal(x.wahl.length, 3);
    assert.equal(new Set(x.wahl).size, 3);
    assert(x.wahl.includes(loesung(x)));
    assert(x.wahl.every((w) => Number.isInteger(w) && w >= 0 && w <= 99));
    if (x.frage === 'x') typisch('Fehler 1', x.wahl.includes(x.y));
    if (x.frage === 'y') typisch('Fehler 2', x.wahl.includes(x.x));
  }
});

test('Prüfen und Wiedererkennen', () => {
  const r = geh(2, 3, 4, 0);
  assert.deepEqual(pruefe(r, '6'), { richtig: true, antwort: 6 });
  assert.equal(pruefe(r, '7').richtig, false);
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(beispiel(), 3).richtig, true);
  assert.equal(pruefe(beispiel(), 2).richtig, false);
  for (const kaputt of ['', 'geh|2|3|4', 'geh|2|3|4|2', 'x|3|2|0|0', 'geh|2|3|1|0', 'geh|a|3|4|0', 'geh|2|3|4|0|1', 'geh|10|4|0|3']) assert.equal(ausSchluessel(kaputt), null, kaputt);
});

typisch.pruefe();
