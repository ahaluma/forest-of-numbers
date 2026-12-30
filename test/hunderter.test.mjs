// Forest of Numbers, Ort „Hunderter“ (Entscheidung 30): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, teile, lege, gesamt, verwechselt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/hunderter.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Stellen und freies Spiel: Zehn Stangen rasten zu einer Platte ein', () => {
  assert.deepEqual(teile(305), { h: 3, z: 0, e: 5 });
  assert.equal(ANFANG, 80);
  assert.deepEqual(lege(90, 10), { n: 100, platte: true, stange: false });
  assert.deepEqual(lege(99, 1), { n: 100, platte: true, stange: true });
  assert.deepEqual(lege(119, 1), { n: 120, platte: false, stange: true });
  assert.deepEqual(lege(950, 100), { n: 999, platte: false, stange: false });
  assert.deepEqual(lege(5, -10), { n: 0, platte: false, stange: false });
});

test('Lösung, Gesamt und Zeile je Form, eine Null steht nicht in der Rechnung', () => {
  const r = { n: 342 };
  assert.equal(loesung({ ...r, form: 'zahl' }), 342);
  assert.equal(loesung({ ...r, form: 'Z' }), 40);
  assert.equal(loesung({ ...r, form: 'H' }), 300);
  assert.equal(gesamt({ ...r, form: 'Z' }, 4), 306);
  assert.equal(gesamt({ ...r, form: 'H' }, 3), 45);
  assert.deepEqual(zeile({ ...r, form: 'zahl' }), [null]);
  assert.deepEqual(zeile({ ...r, form: 'voll' }), [300, '+', 40, '+', 2, '=', null]);
  assert.deepEqual(zeile({ ...r, form: 'Z' }), [300, '+', null, '+', 2, '=', 342]);
  assert.deepEqual(zeile({ ...r, form: 'H' }), [null, '+', 40, '+', 2, '=', 342]);
  assert.deepEqual(zeile({ n: 305, form: 'voll' }), [300, '+', 5, '=', null]);
  assert.deepEqual(zeile({ n: 520, form: 'voll' }), [500, '+', 20, '=', null]);
});

test('Typische Fehler: Stellen vertauscht, die Null weggelassen', () => {
  assert.deepEqual(verwechselt(234), [243, 324]);
  assert(verwechselt(305).includes(350) && verwechselt(305).includes(35));
  assert(verwechselt(520).includes(502) && verwechselt(520).includes(52));
});

test('Prüfen: die Stellen der Zahl, die mit der Antwort dasteht', () => {
  assert.deepEqual(pruefe({ n: 305, form: 'zahl' }, 305), { richtig: true, antwort: 305, ist: { h: 3, z: 0, e: 5 } });
  assert.deepEqual(pruefe({ n: 305, form: 'zahl' }, 350), { richtig: false, antwort: 350, ist: { h: 3, z: 5, e: 0 } });
  assert.deepEqual(pruefe({ n: 342, form: 'Z' }, 4), { richtig: false, antwort: 4, ist: { h: 3, z: 0, e: 6 } });
  assert.deepEqual(pruefe({ n: 342, form: 'Z' }, 40).richtig, true);
  assert.equal(pruefe({ n: 342, form: 'voll' }, '').richtig, false);
});

test('Entdecken: erst eine Platte, dann mehr, einmal null Zehner, einmal null Einer', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert(r.every((x) => x.bild === 'platten' && x.offen && x.eingabe === 'zahl' && x.form === 'zahl' && x.n >= 101 && x.n <= 999));
    assert.equal(teile(r[0].n).h, 1);
    assert.equal(teile(r[2].n).z, 0);
    assert.equal(teile(r[3].n).e, 0);
    assert(!r.some((x) => x.n === 123), 'das Beispiel kommt nicht noch einmal');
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
    if (r.form === 'Z') typisch('die Ziffer statt des Zehners', r.wahl.includes(teile(r.n).z));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: die Stellentafel, dann die Rechnung, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.form} ${x.eingabe}`), ['tafel zahl zahl', 'tafel zahl zahl', 'platten voll zahl', 'tafel Z zahl', 'platten voll tasten', 'platten H tasten']);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
    assert.equal(teile(r[1].n).z, 0);
  }
});

test('Anwenden: vier ganze Zahlen, drei fehlende Zehner, drei fehlende Hunderter, lauter verschiedene Zahlen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen));
    assert.deepEqual(['voll', 'Z', 'H'].map((f) => r.filter((x) => x.form === f).length), [4, 3, 3]);
    assert.equal(r.filter((x) => x.form === 'voll' && (teile(x.n).z === 0 || teile(x.n).e === 0)).length, 2);
    assert(r.filter((x) => x.form !== 'voll').every((x) => teile(x.n).z > 0 && teile(x.n).e > 0));
    assert.equal(new Set(r.map((x) => x.n)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('zahl|234'), null);
  assert.equal(ausSchluessel('Z|305'), null);
  assert.equal(ausSchluessel('voll|300'), null);
  assert.equal(ausSchluessel('voll|99'), null);
});

typisch.pruefe();
