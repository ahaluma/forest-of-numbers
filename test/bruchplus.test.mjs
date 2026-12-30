// Forest of Numbers, Ort „Brüche addieren und abziehen“ (Entscheidung 72): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALLE, ANFANG, FEINSTE, STUECKE, aendere, art, gemeinsam, kgv, passt, rechnung, summe, zaehlt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/bruchplus.mjs';
import { zaehleTypische } from './typisch.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1), typisch = zaehleTypische();
const r = { op: '+', z1: 1, n1: 2, z2: 1, n2: 4 };

test('Gemeinsamer Nenner, Lösung und Zeile', () => {
  assert.deepEqual([kgv(2, 3), kgv(4, 6), kgv(5, 5)], [6, 12, 5]);
  assert.equal(loesung({ ...r, frage: 'zaehler' }), 3);
  assert.equal(loesung({ ...r, frage: 'nenner' }), 4);
  assert.equal(summe({ ...r, op: '−' }), 1);
  assert.deepEqual(zeile({ ...r, frage: 'zaehler' }), [[1, 2], '+', [1, 4], '=', [null, 4]]);
  assert.deepEqual(zeile({ ...r, frage: 'nenner' }), [[1, 2], '+', [1, 4], '=', [3, null]]);
  assert.deepEqual([art({ n1: 5, n2: 5 }), art({ n1: 2, n2: 4 }), art({ n1: 2, n2: 3 })], ['gleich', 'vielfach', 'fremd']);
});

test('Erlaubt sind nur Ergebnisse über 0 bis zum Ganzen und höchstens zwölf Teile', () => {
  assert(ALLE.every((x) => gemeinsam(x) <= FEINSTE && summe(x) >= 1 && summe(x) <= gemeinsam(x)));
  for (const x of ALLE) assert(Math.abs((x.op === '+' ? x.z1 / x.n1 + x.z2 / x.n2 : x.z1 / x.n1 - x.z2 / x.n2) - summe(x) / gemeinsam(x)) < 1e-9);
  assert.equal(passt({ ...r, z1: 1, n1: 2, z2: 3, n2: 4 }), false, 'mehr als ein Ganzes');
  assert.equal(passt({ op: '−', z1: 1, n1: 4, z2: 1, n2: 2 }), false, 'unter null');
  assert.equal(passt({ op: '+', z1: 2, n1: 4, z2: 1, n2: 4 }), false, '2/4 ist nicht gekürzt');
});

test('Freies Spiel: zwei Stücke sind nie mehr als ein Ganzes', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 'b', -1)), true);
  assert.equal(aendere(ANFANG, 'a', 1), ANFANG);
  for (let a = 0; a < STUECKE.length; a++) for (let b = 0; b < STUECKE.length; b++) { const x = rechnung({ a, b }); assert(summe(x) <= gemeinsam(x) && gemeinsam(x) <= FEINSTE); }
});

test('Jede Phase: vom gleichen Nenner zu verschiedenen, keine Rechnung doppelt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every(passt));
    assert.equal(new Set(liste.map((x) => schluessel(x).replace(/^\w+/, ''))).size, liste.length);
    if (phase === 'entdecken') assert.deepEqual(liste.map(art), ['gleich', 'gleich', 'gleich', 'vielfach', 'vielfach']);
    if (phase === 'anwenden') assert.deepEqual(['gleich', 'vielfach', 'fremd'].map((a) => liste.filter((x) => art(x) === a).length), [2, 6, 2]);
    for (const x of liste.filter((y) => y.wahl)) if (x.frage === 'nenner') typisch('die Nenner zusammengezählt', x.wahl.includes(x.n1 + x.n2));
  }
});
typisch.pruefe();

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'zaehler|+|1|2|1', 'zaehler|+|1|2|3|4', 'zaehler|×|1|2|1|4', 'anders|+|1|2|1|4', 'zaehler|+|1|7|1|7']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const x = ausSchluessel('zaehler|+|1|2|1|4');
  assert.equal(pruefe(x, '3').richtig, true);
  for (const a of ['', null, '2', 'x']) assert.equal(pruefe(x, a).richtig, false);
});
