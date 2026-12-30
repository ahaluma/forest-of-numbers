// Forest of Numbers, Ort „Schriftlich mal mit zwei Stellen“ (Entscheidung 82): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, aendere, nurGerade, ohneNull, passt, streifen, vierTeile, zaehlt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/grossmal.mjs';
import { zaehleTypische } from './typisch.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1), typisch = zaehleTypische();

test('Streifen, Teile und typische Fehler', () => {
  assert.deepEqual(streifen(23, 14), [230, 92]);
  assert.deepEqual(vierTeile(23, 14), [[200, 30], [80, 12]]);
  assert.equal(ohneNull(23, 14), 115);
  assert.equal(nurGerade(23, 14), 212);
  assert.deepEqual(zeile({ frage: 'streifen', a: 23, b: 14 }), [23, '×', 14, '=', null, '+', 92]);
  assert.deepEqual(zeile({ frage: 'summe', a: 23, b: 14 }), [230, '+', 92, '=', null]);
  assert.deepEqual(['summe', 'streifen', 'ganz'].map((frage) => loesung({ frage, a: 23, b: 14 })), [322, 230, 322]);
});

test('Freies Spiel: nie eine Null am Ende', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(aendere(19, 1), 19);
  assert.equal(aendere(11, 10), 21);
  assert.equal(aendere(21, 10), 21);
});

test('Jede Phase: gültig, keine Rechnung doppelt, auch nicht vertauscht', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every((r) => passt(r.frage, r.a, r.b)));
    assert.equal(new Set(liste.map((r) => [r.a, r.b].sort().join('|'))).size, liste.length);
    for (const r of liste.filter((x) => x.wahl && x.frage === 'ganz')) typisch('Null vergessen oder nur Zehner mal Zehner und Einer mal Einer', r.wahl.some((w) => w === ohneNull(r.a, r.b) || w === nurGerade(r.a, r.b)));
  }
});
typisch.pruefe();

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'ganz|23', 'summe|23|14', 'ganz|20|14', 'ganz|99|99', 'ganz|23|14|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const x = ausSchluessel('ganz|23|14');
  assert.equal(schluessel(x), 'ganz|23|14');
  assert.equal(pruefe(x, '322').richtig, true);
  for (const a of ['', null, 'x', '115']) assert.equal(pruefe(x, a).richtig, false);
});
