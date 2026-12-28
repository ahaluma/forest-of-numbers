// Üben: kurz, gemischt, verteilt (Entscheidung 28).
import test from 'node:test';
import assert from 'node:assert/strict';
import { REIHE, FRAGEN, reihe, urteil, bestanden, nachPhase, pruefeStand, neuerStand } from '../src/ort.mjs';
import { ABSTAENDE, ORTE_JE_RUNDE, AUFGABEN_JE_ORT, faellig, orteDerRunde, abwechselnd, aufgabenAus, nachRunde } from '../src/wiederholen.mjs';

const o = 'ohne', m = 'mit', f = 'falsch';

test('Anwenden endet früh: vier hintereinander ohne Hilfe genügen', () => {
  assert.equal(REIHE, 4);
  assert.equal(reihe([o, m, o, o]), 2);
  assert.equal(urteil([o, o, o]), null);
  assert.equal(urteil([o, o, o, o]), 'gekonnt');
  assert.equal(urteil([m, o, o, o]), null);
  assert.equal(urteil([m, o, o, o, o]), 'gekonnt');
  assert.equal(urteil([f, m, f, o, o, o, o]), 'gekonnt', 'auch nach Fehlern am Anfang');
});

test('Anwenden endet spätestens nach zehn Rechnungen, mit der alten Regel', () => {
  const acht = [o, o, o, m, o, o, o, m, o, o];
  assert.equal(acht.length, FRAGEN);
  assert.equal(bestanden(acht), true);
  assert.equal(urteil(acht), 'gekonnt');
  assert.equal(urteil(acht.slice(0, 9)), null);
});

test('Anwenden endet früh, wenn es nicht mehr zu bestehen ist', () => {
  assert.equal(urteil([m, f, m, f, m, f]), null, 'vier am Stück gehen noch');
  assert.equal(urteil([m, f, m, f, m, f, m]), 'nochmal', 'nur noch drei übrig');
  assert.equal(urteil([o, o, m, o, o, m, o, o, f]), 'nochmal');
  for (let n = 0; n < 3 ** 6; n++) {
    // Jede Folge führt spätestens nach zehn Antworten zu einem Urteil, und nie endet eine Runde vor der vierten.
    const folge = Array.from({ length: FRAGEN }, (_, i) => [o, m, f][Math.floor(n / 3 ** (i % 6)) % 3]);
    const ende = folge.findIndex((_, i) => urteil(folge.slice(0, i + 1)) !== null);
    assert(ende >= REIHE - 1 && ende < FRAGEN, folge.join(' '));
  }
});

test('Der Stand merkt sich, wann der Ort zuletzt geübt wurde', () => {
  const vor = { gewachsen: 3, zurueck: false, schwer: {} };
  assert.deepEqual(nachPhase(vor, 'anwenden', true, 100), { gewachsen: 4, zurueck: false, schwer: {}, geuebt: 100, stufe: 0 });
  assert.deepEqual(nachPhase(vor, 'anwenden', true), { gewachsen: 4, zurueck: false, schwer: {} }, 'ohne Tag bleibt der Stand wie früher');
  assert.deepEqual(nachPhase(vor, 'anwenden', false, 100), { gewachsen: 3, zurueck: true, schwer: {} });
  assert.deepEqual(nachPhase({ gewachsen: 4, zurueck: false, schwer: {}, geuebt: 100, stufe: 2 }, 'anwenden', true, 105).stufe, 2, 'noch einmal Anwenden ändert die Stufe nicht');
  assert.deepEqual(pruefeStand({ gewachsen: 4, schwer: {}, geuebt: 100, stufe: 2 }), { gewachsen: 4, zurueck: false, schwer: {}, geuebt: 100, stufe: 2 });
  assert.deepEqual(pruefeStand({ gewachsen: 2, schwer: {}, geuebt: 100, stufe: 2 }), { gewachsen: 2, zurueck: false, schwer: {} });
  assert.deepEqual(pruefeStand({ gewachsen: 4, schwer: {}, geuebt: 'x', stufe: -1 }), { gewachsen: 4, zurueck: false, schwer: {} });
  assert.deepEqual(neuerStand(), { gewachsen: 0, zurueck: false, schwer: {} });
});

test('Fällig: nach einem Tag, dann nach drei, sieben, einundzwanzig und sechzig', () => {
  assert.deepEqual(ABSTAENDE, [1, 3, 7, 21, 60]);
  const s = (stufe, geuebt = 100) => ({ gewachsen: 4, zurueck: false, schwer: {}, geuebt, stufe });
  assert.equal(faellig(s(0), 100), false);
  assert.equal(faellig(s(0), 101), true);
  assert.equal(faellig(s(1), 102), false);
  assert.equal(faellig(s(1), 103), true);
  assert.equal(faellig(s(9), 159), false, 'eine zu hohe Stufe zählt wie die höchste');
  assert.equal(faellig(s(9), 160), true);
  assert.equal(faellig({ gewachsen: 3, zurueck: false, schwer: {} }, 500), false, 'nur ausgewachsene Orte');
  assert.equal(faellig({ gewachsen: 4, zurueck: false, schwer: {} }, 0), true, 'ein alter Stand ohne Tag ist sofort dran');
});

test('Die Orte der Runde: fällige zuerst, höchstens drei, nie nur einer, wenn es zwei gibt', () => {
  const s = (geuebt, stufe = 0, gewachsen = 4) => ({ gewachsen, zurueck: false, schwer: {}, geuebt, stufe });
  const karte = ['a', 'b', 'c', 'd', 'e'];
  assert.deepEqual(orteDerRunde({ a: s(100), b: s(100) }, karte, 100), [], 'heute geübt: keine Runde');
  assert.deepEqual(orteDerRunde({ a: s(90), b: s(99), c: s(95), d: s(98), e: s(50, 0, 3) }, karte, 100), ['a', 'c', 'd']);
  assert.equal(orteDerRunde({ a: s(90), b: s(99), c: s(95), d: s(98) }, karte, 100).length, ORTE_JE_RUNDE);
  assert.deepEqual(orteDerRunde({ a: s(100), b: s(99) }, karte, 100), ['b', 'a'], 'ein zweiter Ort kommt dazu');
  assert.deepEqual(orteDerRunde({ b: s(99) }, karte, 100), ['b']);
  assert.deepEqual(orteDerRunde({}, karte, 100), []);
});

test('Abwechselnd und die schweren Aufgaben zuerst', () => {
  assert.deepEqual(abwechselnd([['a1', 'a2'], ['b1', 'b2'], ['c1']]), ['a1', 'b1', 'c1', 'a2', 'b2']);
  assert.deepEqual(abwechselnd([]), []);
  const logik = { schluessel: (r) => r };
  assert.deepEqual(aufgabenAus(['p', 'q', 'r', 's'], { r: 2 }, logik), ['r', 'p']);
  assert.equal(aufgabenAus(['p', 'q', 'r'], {}, logik).length, AUFGABEN_JE_ORT);
});

test('Nach der Runde: gelungen verlängert die Pause, misslungen beginnt wieder kurz', () => {
  const s = { gewachsen: 4, zurueck: false, schwer: {}, geuebt: 100, stufe: 1 };
  assert.deepEqual(nachRunde(s, [o, o], 103), { ...s, geuebt: 103, stufe: 2 });
  assert.deepEqual(nachRunde(s, [o, m], 103), { ...s, geuebt: 103, stufe: 0 });
  assert.deepEqual(nachRunde(s, [o, o], 101), s, 'war noch nicht fällig: Die Pause bleibt');
  assert.deepEqual(nachRunde(s, [f, o], 101), { ...s, geuebt: 101, stufe: 0 });
  assert.equal(nachRunde({ ...s, stufe: 4 }, [o, o], 500).stufe, 4);
  assert.deepEqual(nachRunde(s, [], 103), s);
});
