// Forest of Numbers, Ort „Teilen mit Rest“ (Entscheidung 74): die Logik der vier Phasen und das Feld für zwei Zahlen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALLE, ANFANG, SPIEL_N, alsPunkte, aendere, gemeint, gruppen, passt, uebrig, zaehlt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/rest.mjs';
import { zaehleTypische } from './typisch.mjs';
import './dom.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1), typisch = zaehleTypische();
const r = { n: 14, d: 4 };

test('Gruppen, Rest, Lösung und Zeile je Frage', () => {
  assert.deepEqual([gruppen(r), uebrig(r)], [3, 2]);
  assert.deepEqual(['gruppen', 'rest', 'beide'].map((frage) => loesung({ ...r, frage })), [3, 2, 32]);
  assert.deepEqual(zeile({ ...r, frage: 'gruppen' }), [14, '=', null, '×', 4, '+', 2]);
  assert.deepEqual(zeile({ ...r, frage: 'rest' }), [14, '=', 3, '×', 4, '+', null]);
  assert.deepEqual(zeile({ ...r, frage: 'beide' }), [14, '=', null]);
  assert.deepEqual(gemeint({ ...r, frage: 'beide' }, 26), { q: 2, u: 6 });
  assert.equal(passt(7, 4), false, 'nur eine Gruppe');
  assert(ALLE.every((x) => uebrig(x) < x.d && gruppen(x) * x.d + uebrig(x) === x.n));
});

test('Freies Spiel: Punkte gibt es, wenn etwas übrig bleibt', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 'n', 1)), true);
  const voll = { n: SPIEL_N[1], d: 4 };
  assert.equal(aendere(voll, 'n', 1), voll);
});

test('Jede Phase: gültig, keine Rechnung doppelt, im Anwenden geht genau eine auf', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every((x) => passt(x.n, x.d)));
    assert.equal(new Set(liste.map((x) => `${x.n}|${x.d}`)).size, liste.length);
    assert(liste.filter((x) => x.bild === 'punkte').every(alsPunkte));
    assert.equal(liste.filter((x) => uebrig(x) === 0).length, phase === 'anwenden' ? 1 : 0);
    for (const x of liste.filter((y) => y.wahl)) if (x.frage === 'rest') typisch('eine Gruppe übersehen oder was fehlt', x.wahl.includes(uebrig(x) + x.d) || x.wahl.includes(x.d - uebrig(x)));
  }
});
typisch.pruefe();

test('Sind beide Zahlen gefragt, stehen × und + schon im Feld (Regel 17)', async () => {
  const { ort } = await import('../app/orte/rest.mjs'), x = { ...r, frage: 'beide' };
  assert.equal(ort.stellen(x), 2);
  assert.equal(ort.stellen({ ...r, frage: 'rest' }), 0);
  assert.deepEqual(['', '3', '32'].map((t) => ort.feldbild(t, x).textContent), ['×4+', '3×4+', '3×4+2']);
  assert.equal(ort.feldbild('3', { ...r, frage: 'rest' }), null);
});

test('Schlüssel und Prüfen: Unsinn fällt heraus, ein zu großer Rest ist falsch', () => {
  for (const kaputt of ['', 'beide|14', 'beide|7|4', 'beide|61|7', 'anders|14|4', 'beide|14|4|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const x = ausSchluessel('beide|14|4');
  assert.equal(schluessel(x), 'beide|14|4');
  assert.equal(pruefe(x, '32').richtig, true);
  assert.equal(pruefe(x, '26').richtig, false, '2 × 4 + 6 ist auch 14, aber es geht noch eine Gruppe');
  for (const a of ['', null, 'x']) assert.equal(pruefe(x, a).richtig, false);
});
