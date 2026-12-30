// Forest of Numbers, Ort „Volumen“ (Entscheidung 40): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, BOEDEN, HOCH_MAX, inhalt, schicht, aendere, quader, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/volumen.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Inhalt und Schicht, Lösung und Zeile je Frage', () => {
  const q = { l: 3, b: 2, h: 4 };
  assert.equal(schicht(q), 6);
  assert.equal(inhalt(q), 24);
  assert.equal(loesung({ ...q, frage: 'schicht' }), 6);
  assert.equal(loesung({ ...q, frage: 'stapel' }), 24);
  assert.equal(loesung({ ...q, frage: 'inhalt' }), 24);
  assert.equal(loesung({ ...q, frage: 'hoehe' }), 4);
  assert.deepEqual(zeile({ ...q, frage: 'schicht' }), [3, '×', 2, '=', null]);
  assert.deepEqual(zeile({ ...q, frage: 'stapel' }), [6, '×', 4, '=', null]);
  assert.deepEqual(zeile({ ...q, frage: 'inhalt' }), [3, '×', 2, '×', 4, '=', null]);
  assert.deepEqual(zeile({ ...q, frage: 'hoehe' }), [3, '×', 2, '×', null, '=', 24]);
  assert.equal(passt(q), true);
  assert.equal(passt({ l: 2, b: 3, h: 2 }), false, 'die Länge ist nie kleiner als die Breite');
  assert.equal(passt({ l: 5, b: 4, h: 4 }), false, 'höchstens 60 Würfel');
  assert.equal(passt({ l: 6, b: 2, h: 2 }), false);
});

test('Freies Spiel: Höhe von 1 bis 4, vier Grundflächen, erst ab zwei Schichten zählt es', () => {
  assert.deepEqual(quader(ANFANG), { l: 3, b: 2, h: 1 });
  assert.equal(zaehlt(ANFANG), false);
  const zwei = aendere(ANFANG, 'h', 1);
  assert.deepEqual(quader(zwei), { l: 3, b: 2, h: 2 });
  assert.equal(zaehlt(zwei), true);
  assert.equal(aendere(ANFANG, 'h', -1), ANFANG);
  assert.equal(aendere({ boden: 0, h: HOCH_MAX }, 'h', 1).h, HOCH_MAX);
  assert.equal(aendere({ boden: 0, h: 2 }, 'boden', -1).boden, 0);
  assert.equal(aendere({ boden: BOEDEN.length - 1, h: 2 }, 'boden', 1).boden, BOEDEN.length - 1);
  assert(BOEDEN.every((b) => passt({ ...b, h: HOCH_MAX })));
});

test('Entdecken: eine Schicht, zwei und drei Schichten stapeln, dann der ganze Quader', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['schicht', 'stapel', 'stapel', 'inhalt', 'inhalt']);
    assert.deepEqual(r.map((x) => x.bild), ['quader', 'schichten', 'schichten', 'schichten', 'quader']);
    assert.deepEqual(r.slice(0, 3).map((x) => x.h), [1, 2, 3]);
    assert(r.every((x) => x.offen && x.eingabe === 'zahl' && passt(x)));
    assert.equal(new Set(r.map((x) => `${x.l}|${x.b}`)).size, 5, 'fünf verschiedene Grundflächen');
    assert(!r.some((x) => x.l === 3 && x.b === 2), 'die Grundfläche des Beispiels kommt nicht noch einmal');
  }
});

test('Verbinden: der ganze Quader, die fehlende Höhe, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => x.frage), ['inhalt', 'inhalt', 'hoehe', 'hoehe', 'inhalt', 'hoehe']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert(r.every((x) => passt(x) && x.h >= 2));
    assert(r.at(1).l >= 3, 'der zweite ist größer');
  }
});

test('Jedes Angebot: drei verschiedene Zahlen ab 1, genau eine stimmt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    if (r.frage === 'inhalt') typisch('ein typischer Fehler ist dabei', r.wahl.some((n) => n !== inhalt(r) && [schicht(r), r.l + r.b + r.h, inhalt(r) - (r.l - 1) * (r.b - 1) * (r.h - 1)].includes(n)));
  }
  const b = beispiel();
  assert.equal(b.wahl.filter((n) => pruefe(b, n).richtig).length, 1);
});

test('Anwenden: zehn verschiedene Rechnungen, sechs Mal der Inhalt, vier Mal die Höhe, alle wiedererkennbar', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert.equal(new Set(r.map((x) => `${x.l}|${x.b}|${x.h}`)).size, FRAGEN);
    assert.equal(r.filter((x) => x.frage === 'inhalt').length, 6);
    assert.equal(r.filter((x) => x.frage === 'hoehe').length, 4);
    for (const x of r) {
      assert(!x.offen && x.eingabe === 'tasten' && passt(x) && x.h >= 2);
      assert.deepEqual(ausSchluessel(schluessel(x)), x);
      assert(String(loesung(x)).length <= 2);
      assert.equal(pruefe(x, String(loesung(x))).richtig, true);
    }
  }
  assert.equal(ausSchluessel('inhalt|2|3|2'), null);
  assert.equal(ausSchluessel('schicht|3|2|1'), null);
  assert.equal(ausSchluessel('inhalt|3|2'), null);
  assert.equal(ausSchluessel('quatsch'), null);
});

test('Prüfen: Leeres und Unsinn sind falsch', () => {
  const r = { l: 3, b: 2, h: 4, frage: 'inhalt' };
  assert.deepEqual(pruefe(r, 24), { richtig: true, antwort: 24 });
  assert.deepEqual(pruefe(r, '18'), { richtig: false, antwort: 18 });
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(r, null).richtig, false);
});

typisch.pruefe();
