// Forest of Numbers, Ort „Muster aus Farben und Formen“ (Entscheidung 67): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PERLEN, PLATZ, GRUPPE_MAX, element, istZahl, aendere, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/kette.mjs';
import { zaehleTypische } from './typisch.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1), typisch = zaehleTypische();

test('Die Gruppe wiederholt sich, die Zeile zeigt alles außer der Lücke', () => {
  const r = { frage: 'weiter', gruppe: ['●', '●', '▲'], n: 9, f: 8 };
  assert.equal(loesung(r), '▲');
  assert.equal(loesung({ ...r, n: 8, f: 7 }), '●');
  assert.deepEqual(zeile({ frage: 'luecke', gruppe: [4, 7], n: 6, f: 3 }), [4, 7, 4, null, 4, 7]);
  assert.deepEqual(zeile(r).slice(0, 3), [{ form: '●' }, { form: '●' }, { form: '▲' }]);
  assert.equal(passt(r), true);
  assert.equal(passt({ ...r, n: 6, f: 5 }), false, 'vor „weiter“ stehen zwei ganze Gruppen');
  assert.equal(passt({ ...r, frage: 'luecke', f: 1 }), false, 'die erste Gruppe ist ganz zu sehen');
  assert.equal(passt({ ...r, gruppe: ['●', '●'] }), false, 'zwei gleiche sind kein Muster');
});

test('Freies Spiel: bis zu vier Perlen, ein Muster braucht zwei verschiedene', () => {
  let g = [];
  for (let i = 0; i < 6; i++) g = aendere(g, '●');
  assert.equal(g.length, GRUPPE_MAX);
  assert.equal(zaehlt(g), false);
  assert.equal(zaehlt(aendere(aendere(g, 'weg'), '■')), true);
  assert.deepEqual(aendere([], 'weg'), []);
});

test('Jede Phase: gültige Muster, keine Gruppe doppelt, höchstens neun Stellen', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every((r) => passt(r) && r.n <= PLATZ), `${phase} ${seed}`);
    assert.equal(new Set(liste.map((r) => r.gruppe.join(''))).size, liste.length);
    if (phase === 'entdecken') assert(liste.every((r) => !istZahl(r) && r.bild === 'kette' && r.gruppe.join('') !== beispiel().gruppe.join('')));
    if (phase === 'anwenden') { assert.equal(liste.filter(istZahl).length, 4); assert.equal(liste.filter((r) => r.frage === 'luecke').length, 4); }
    for (const r of liste.filter((x) => istZahl(x) && x.wahl && element(x, x.f - 1) !== loesung(x))) typisch('die letzte Zahl wiederholt', r.wahl.includes(element(r, r.f - 1)));
  }
});
typisch.pruefe();

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const r of raetselFuer('anwenden', 4)) assert.deepEqual(ausSchluessel(schluessel(r)), r);
  for (const kaputt of ['', 'weiter', 'weiter|●●|6|5', 'weiter|●x|6|5', 'weiter|●▲|6|4', 'anders|●▲|6|5', 'weiter|10|6|5', 'weiter|●▲|6|5|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const r = { frage: 'weiter', gruppe: ['●', '▲'], n: 6, f: 5 };
  assert.deepEqual(PERLEN.map((p) => pruefe(r, p).richtig), [false, true, false]);
  assert.equal(pruefe({ ...r, gruppe: [1, 2] }, '').richtig, false);
  assert.equal(pruefe({ ...r, gruppe: [1, 2] }, '2').richtig, true);
});
