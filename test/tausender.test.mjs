// Forest of Numbers, Ort „Tausender“ (Entscheidung 32): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, teile, lege, gesamt, verwechselt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/tausender.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);
const nullen = (n) => [teile(n).h, teile(n).z, teile(n).e].filter((x) => x === 0).length;

test('Stellen und freies Spiel: Zehn Platten rasten zu einem Block ein', () => {
  assert.deepEqual(teile(2045), { t: 2, h: 0, z: 4, e: 5 });
  assert.equal(ANFANG, 800);
  assert.deepEqual(lege(900, 100), { n: 1000, block: true, platte: false });
  assert.deepEqual(lege(990, 10), { n: 1000, block: true, platte: true });
  assert.deepEqual(lege(1190, 10), { n: 1200, block: false, platte: true });
  assert.deepEqual(lege(1100, 10), { n: 1110, block: false, platte: false });
  assert.deepEqual(lege(9500, 1000), { n: 9999, block: false, platte: false });
  assert.deepEqual(lege(50, -100), { n: 0, block: false, platte: false });
});

test('Lösung, Gesamt und Zeile je Form, eine Null steht nicht in der Rechnung', () => {
  const r = { n: 2305 };
  assert.equal(loesung({ ...r, form: 'zahl' }), 2305);
  assert.equal(loesung({ ...r, form: 'H' }), 300);
  assert.equal(loesung({ ...r, form: 'T' }), 2000);
  assert.equal(gesamt({ ...r, form: 'H' }, 3), 2008);
  assert.equal(gesamt({ ...r, form: 'T' }, 2), 307);
  assert.deepEqual(zeile({ ...r, form: 'zahl' }), [null]);
  assert.deepEqual(zeile({ ...r, form: 'voll' }), [2000, '+', 300, '+', 5, '=', null]);
  assert.deepEqual(zeile({ ...r, form: 'H' }), [2000, '+', null, '+', 5, '=', 2305]);
  assert.deepEqual(zeile({ ...r, form: 'T' }), [null, '+', 300, '+', 5, '=', 2305]);
  assert.deepEqual(zeile({ n: 2045, form: 'voll' }), [2000, '+', 40, '+', 5, '=', null]);
  assert.deepEqual(zeile({ n: 2340, form: 'T' }), [null, '+', 300, '+', 40, '=', 2340]);
});

test('Typische Fehler: Nachbarstellen vertauscht, die Null weggelassen oder verschoben', () => {
  assert.deepEqual(verwechselt(2345), [2354, 2435, 3245]);
  assert(verwechselt(2305).includes(2350) && verwechselt(2305).includes(2035) && verwechselt(2305).includes(235));
  assert(verwechselt(2045).includes(245) && verwechselt(2045).includes(2405));
  assert(!verwechselt(2045).some((x) => x < 100));
});

test('Prüfen: die Stellen der Zahl, die mit der Antwort dasteht', () => {
  assert.deepEqual(pruefe({ n: 2305, form: 'zahl' }, 2305), { richtig: true, antwort: 2305, ist: { t: 2, h: 3, z: 0, e: 5 } });
  assert.deepEqual(pruefe({ n: 2305, form: 'zahl' }, 235).ist, { t: 0, h: 2, z: 3, e: 5 });
  assert.deepEqual(pruefe({ n: 2305, form: 'H' }, 3), { richtig: false, antwort: 3, ist: { t: 2, h: 0, z: 0, e: 8 } });
  assert.equal(pruefe({ n: 2305, form: 'H' }, 300).richtig, true);
  assert.equal(pruefe({ n: 2305, form: 'T' }, 2000).richtig, true);
  assert.equal(pruefe({ n: 2305, form: 'voll' }, '').richtig, false);
});

test('Entdecken: erst ein Block, dann mehr, einmal kein Hunderter, einmal kein Zehner oder Einer', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert(r.every((x) => x.bild === 'bloecke' && x.offen && x.eingabe === 'zahl' && x.form === 'zahl' && x.n >= 1000 && x.n <= 9999));
    assert.equal(teile(r[0].n).t, 1);
    assert.equal(teile(r[2].n).h, 0);
    assert.equal(nullen(r[3].n), 1);
    assert.equal(teile(r[3].n).h > 0, true);
    for (const i of [0, 1, 4]) assert.equal(new Set(String(r[i].n)).size, 4, 'vier verschiedene Ziffern, damit ein Dreher auffällt');
    assert(!r.some((x) => x.n === 1234), 'das Beispiel kommt nicht noch einmal');
    assert.equal(new Set(r.map((x) => x.n)).size, 5);
  }
});

test('Jedes Angebot: drei verschiedene Zahlen, genau eine stimmt, ein typischer Fehler ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    if (r.form === 'zahl' || r.form === 'voll') typisch('Fehler 1', r.wahl.some((n) => verwechselt(r.n).includes(n)));
    if (r.form === 'H') typisch('nur die Ziffer: 3 statt 300', r.wahl.includes(teile(r.n).h));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: Stellentafel, dann die Rechnung mit drei Teilen, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.form} ${x.eingabe}`), ['tafel zahl zahl', 'tafel zahl zahl', 'bloecke voll zahl', 'tafel H zahl', 'bloecke voll tasten', 'bloecke T tasten']);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
    assert.equal(teile(r[1].n).h, 0, 'die leere Spalte in der Tafel');
    for (const x of r.slice(2)) assert.equal(nullen(x.n), 1, 'jede Rechnung hat genau eine Null');
    assert(teile(r[3].n).h > 0);
    for (const x of r.slice(2)) assert(zeile(x).length === 7, 'drei Teile, mehr passt nicht in die Zeile');
  }
});

test('Anwenden: vier ganze Zahlen, drei fehlende Hunderter, drei fehlende Tausender, höchstens vier Ziffern', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen && nullen(x.n) === 1 && zeile(x).length === 7));
    assert.deepEqual(['voll', 'H', 'T'].map((f) => r.filter((x) => x.form === f).length), [4, 3, 3]);
    for (const s of ['h', 'z', 'e']) assert(r.some((x) => x.form === 'voll' && teile(x.n)[s] === 0), `eine ganze Zahl ohne ${s}`);
    assert(r.every((x) => loesung(x) >= 100 && loesung(x) <= 9999));
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('zahl|2305'), null);
  assert.equal(ausSchluessel('voll|2345'), null, 'ohne Null wären es vier Teile');
  assert.equal(ausSchluessel('H|2045'), null);
  assert.equal(ausSchluessel('voll|2005'), null);
  assert.equal(ausSchluessel('T|305'), null);
});

typisch.pruefe();
