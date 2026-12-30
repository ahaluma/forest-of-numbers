// Forest of Numbers, Ort „Zufall“ (Entscheidung 83): die Logik der vier Phasen und das Ziehen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, JE_FARBE, ZIEHEN, aendere, alle, passt, zaehlt, ziehe, zuegeVon, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/chance.mjs';
import { zufall } from '../src/zufall.mjs';
import { zaehleTypische } from './typisch.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1), typisch = zaehleTypische();
const r = { blau: 3, gelb: 5, mal: 1 };

test('Lösung und Zeile je Frage', () => {
  assert.deepEqual([loesung({ ...r, frage: 'alle' }), loesung({ ...r, frage: 'oben' }), loesung({ ...r, frage: 'oft', mal: 2 })], [8, 3, 6]);
  assert.deepEqual(zeile({ ...r, frage: 'alle' }).at(-1), [3, null]);
  assert.deepEqual(zeile({ ...r, frage: 'oft', mal: 2 }), [16, { von: [3, 8] }, '≈', null, { kugel: 'blau' }]);
});

test('Freies Spiel: zehn Kugeln, neuer Beutel fängt neu an, viele Züge nähern sich der Chance', () => {
  const z = zufall(3), wuerfel = () => z.zahl(0, 9999) / 10000;
  let lage = aendere(ANFANG, 'gelb');
  assert.equal(zaehlt(lage), false);
  assert.equal(ziehe(lage, wuerfel).zuletzt.length, ZIEHEN);
  for (let i = 0; i < 500; i++) ({ lage } = ziehe(lage, wuerfel));
  assert.equal(lage.zuege, 5000);
  assert(Math.abs(lage.treffer / lage.zuege - 2 / 5) < 0.03);
  assert.deepEqual(aendere(lage, 'blau'), { blau: 3, gelb: 3, zuege: 0, treffer: 0 });
  assert.equal(aendere({ ...ANFANG, blau: JE_FARBE[1] }, 'blau').blau, JE_FARBE[0]);
});

test('Jede Phase: gültig, kein Beutel doppelt, die Zahl der Züge geht immer auf', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every(passt));
    assert.equal(new Set(liste.map((x) => `${x.blau}|${x.gelb}`)).size, liste.length);
    assert(liste.every((x) => zuegeVon(x) % alle(x) === 0));
    for (const x of liste.filter((y) => y.wahl && y.frage === 'alle')) typisch('nur die andere Farbe gezählt', x.wahl.includes(x.gelb));
  }
});
typisch.pruefe();

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'alle|3|5', 'alle|3|3|1', 'alle|3|5|2', 'oft|3|5|1', 'oft|3|5|9', 'oft|0|5|2', 'anders|3|5|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const x = ausSchluessel('alle|3|5|1');
  assert.equal(schluessel(x), 'alle|3|5|1');
  assert.equal(pruefe(x, '8').richtig, true);
  for (const a of ['', null, 'x', '5']) assert.equal(pruefe(x, a).richtig, false);
});
