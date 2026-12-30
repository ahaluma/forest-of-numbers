// Forest of Numbers, Ort „Unter null“ (Entscheidung 25): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MINUS, schreibe, aendere, zaehlt, start, wert, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/negativ.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Schreibweise: das Minuszeichen, nicht der Bindestrich', () => {
  assert.equal(schreibe(-3), '−3');
  assert.equal(schreibe(0), '0');
  assert.equal(schreibe(4), '4');
});

test('Freies Spiel: von −10 bis 10, es zählen die Zahlen unter null', () => {
  assert.equal(aendere(-8, -5), -10);
  assert.equal(aendere(8, 5), 10);
  assert.equal(aendere(2, -5), -3);
  assert.equal(zaehlt(-1), true);
  assert.equal(zaehlt(0), false);
  assert.equal(zaehlt(3), false);
});

test('Start, Wert, Lösung und Zeile je Frage', () => {
  const zahl = { eingabe: 'zahl' }, tasten = { eingabe: 'tasten' };
  assert.equal(wert({ ...zahl, frage: 'lage', a: 3, b: 0 }), -3);
  assert.equal(start({ ...zahl, frage: 'ab', a: 3, b: 5 }), 3);
  assert.equal(loesung({ ...zahl, frage: 'ab', a: 3, b: 5 }), -2);
  assert.equal(loesung({ ...tasten, frage: 'ab', a: 3, b: 5 }), 2, 'das Minus steht schon in der Rechnung');
  assert.equal(start({ ...zahl, frage: 'auf', a: 2, b: 5 }), -2);
  assert.equal(loesung({ ...tasten, frage: 'auf', a: 2, b: 5 }), 3);
  assert.deepEqual(zeile({ ...zahl, frage: 'lage', a: 3, b: 0 }), [null]);
  assert.deepEqual(zeile({ ...zahl, frage: 'ab', a: 3, b: 5 }), [3, MINUS, 5, '=', null]);
  assert.deepEqual(zeile({ ...tasten, frage: 'ab', a: 3, b: 5 }), [3, MINUS, 5, '=', MINUS, null]);
  assert.deepEqual(zeile({ ...zahl, frage: 'auf', a: 2, b: 5 }), ['−2', '+', 5, '=', null]);
});

test('Prüfen: Die Antwort wird zum Ort am Zahlenstrahl', () => {
  const ab = { eingabe: 'tasten', frage: 'ab', a: 3, b: 5 };
  assert.deepEqual(pruefe(ab, 2), { richtig: true, antwort: -2 });
  assert.deepEqual(pruefe(ab, 8), { richtig: false, antwort: -8 });
  assert.deepEqual(pruefe({ ...ab, eingabe: 'zahl' }, -2), { richtig: true, antwort: -2 });
  assert.deepEqual(pruefe({ ...ab, eingabe: 'zahl' }, 2), { richtig: false, antwort: 2 });
  assert.equal(pruefe(ab, '').richtig, false);
});

test('Entdecken: erst sagen, wo das Wesen steht, dann durch die Null nach unten und wieder hinauf', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['lage', 'lage', 'ab', 'ab', 'auf']);
    assert(r.every((x) => x.bild === 'turm' && x.offen && x.eingabe === 'zahl'));
    assert(r.every((x) => Math.abs(start(x)) <= 9 && Math.abs(wert(x)) <= 9));
    assert(r.filter((x) => x.frage !== 'lage').every((x) => x.b > x.a), 'immer durch die Null');
    assert(!r.some((x) => x.frage === 'lage' && x.a === 2), 'das Beispiel kommt nicht noch einmal');
  }
});

test('Jedes Angebot: drei verschiedene Zahlen, genau eine stimmt, das vergessene Minus ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && Math.abs(n) <= 20));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    typisch('dieselbe Zahl mit dem anderen Vorzeichen', r.wahl.includes(-wert(r)));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: der waagerechte Zahlenstrahl, einmal der Turm, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.frage} ${x.eingabe}`), ['strahl lage zahl', 'strahl ab zahl', 'strahl auf zahl', 'turm auf zahl', 'strahl ab tasten', 'strahl auf tasten']);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
  }
});

test('Anwenden: fünf Mal nach unten, fünf Mal hinauf, lauter verschiedene Rechnungen mit einer Ziffer als Antwort', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen));
    assert.equal(r.filter((x) => x.frage === 'ab').length, 5);
    assert.equal(r.filter((x) => x.frage === 'auf').length, 5);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    assert(r.every((x) => loesung(x) >= 1 && loesung(x) <= 9));
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('lage|3|0'), null);
  assert.equal(ausSchluessel('ab|5|3'), null);
  assert.equal(ausSchluessel('auf|2|12'), null);
});

typisch.pruefe();
