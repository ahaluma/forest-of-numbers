// Forest of Numbers, Ort „Schriftlich minus“ (Entscheidung 53): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BLAU, ANFANG, GELB_MAX, stellen, schritte, art, kleinerVonGroesser, aendere, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/schriftminus.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Schritte, Entbündeln und der typische Fehler', () => {
  assert.deepEqual(stellen(352), [3, 5, 2]);
  assert.deepEqual(schritte(352, 178), [
    { i: 2, oben: 2, geliehen: false, holt: true, wert: 12, unten: 8, ziffer: 4 },
    { i: 1, oben: 5, geliehen: true, holt: true, wert: 14, unten: 7, ziffer: 7 },
    { i: 0, oben: 3, geliehen: true, holt: false, wert: 2, unten: 1, ziffer: 1 }]);
  assert.equal(art(352, 178), 'beide');
  assert.equal(art(264, 149), 'einer');
  assert.equal(art(509, 374), 'zehner');
  assert.equal(art(559, 449), 'kein');
  assert.equal(art(340, 264), 'beide');
  assert.equal(art(352, 153), 'beide', 'der Zehner reicht erst nicht mehr, nachdem er einen abgegeben hat');
  assert.equal(kleinerVonGroesser(352, 178), 226);
  assert.equal(loesung({ a: 352, b: 178 }), 174);
  assert.deepEqual(zeile({ a: 352, b: 178 }), [352, '−', 178, '=', null]);
  assert.equal(passt(352, 178), true);
  assert.equal(passt(304, 128), false, 'nicht über eine Null hinweg holen');
  assert.equal(passt(308, 104), true, 'eine Null bei den Zehnern stört nicht, wenn die Einer reichen');
  assert.equal(passt(352, 170), false, 'die zweite Zahl endet nicht auf 0');
  assert.equal(passt(352, 345), false, 'es bleiben mindestens 11');
  assert.equal(passt(1352, 178), false);
  assert.equal(passt(352, 8), false);
  for (const [a, b] of [[352, 178], [51, 39], [908, 166], [340, 264], [559, 449]]) {
    assert.equal(schritte(a, b).reduce((n, s) => n + s.ziffer * 10 ** (2 - s.i), 0), a - b, `${a} − ${b}`);
  }
});

test('Freies Spiel: die gelbe Zahl von 0 bis 99, es zählt jedes Entbündeln', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 1)), true, '352 − 3');
  assert.equal(aendere(0, -1), 0);
  assert.equal(aendere(GELB_MAX, 1), GELB_MAX);
  assert.equal(aendere(95, 10), 95);
  for (let b = 0; b <= GELB_MAX; b++) assert(schritte(BLAU, b).every((s) => s.ziffer >= 0 && s.ziffer <= 9 && s.wert <= 18), String(b));
});

test('Entdecken: die Stellentafel, vom leichten zum doppelten Entbündeln', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => art(x.a, x.b)), ['einer', 'kein', 'einer', 'zehner', 'beide']);
    assert(r.every((x) => x.bild === 'tafel' && x.offen && x.eingabe === 'zahl' && passt(x.a, x.b)));
    assert(r.at(0).a <= 99, 'die erste Rechnung ist zweistellig');
    assert(r.slice(1).every((x) => x.a >= 100 && x.b >= 100));
    assert.equal(new Set(r.map(schluessel)).size, 5);
  }
});

test('Verbinden: untereinander geschrieben, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => art(x.a, x.b)), ['einer', 'zehner', 'beide', 'beide', 'einer', 'beide']);
    assert.deepEqual(r.map((x) => x.bild), ['schrift', 'schrift', 'schrift', 'tafel', 'schrift', 'schrift']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert(r.every((x) => passt(x.a, x.b)));
    assert.equal(new Set(r.map(schluessel)).size, 6);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, in jeder wird entbündelt', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, 10);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    assert(r.every((x) => !x.offen && x.eingabe === 'tasten' && x.wahl === null && passt(x.a, x.b) && x.bild === 'schrift'));
    assert.deepEqual(['einer', 'zehner', 'beide'].map((a) => r.filter((x) => art(x.a, x.b) === a).length), [3, 3, 4]);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
});

test('Angebote: drei verschiedene, das richtige ist dabei, mit Entbündeln auch „kleiner von größer“', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const x of raetselFuer(phase, seed).filter((y) => y.wahl)) {
    assert.equal(x.wahl.length, 3);
    assert.equal(new Set(x.wahl).size, 3);
    assert(x.wahl.includes(loesung(x)));
    assert(x.wahl.every((w) => w >= 1 && w <= 999));
    if (art(x.a, x.b) !== 'kein') typisch('Fehler 1', x.wahl.includes(kleinerVonGroesser(x.a, x.b)));
  }
});

test('Prüfen und Wiedererkennen', () => {
  const r = { a: 352, b: 178 };
  assert.deepEqual(pruefe(r, '174'), { richtig: true, antwort: 174 });
  assert.equal(pruefe(r, '226').richtig, false);
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(beispiel(), 23).richtig, true);
  for (const kaputt of ['', '352', '559|449', '304|120', '352|170', '352|x', '352|178|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
});

typisch.pruefe();
