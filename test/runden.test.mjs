// Forest of Numbers, Ort „Runden“ (Entscheidung 39): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, ARTEN, unten, oben, runde, lage, aendere, art, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/runden.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Runden: unter der Mitte zurück, ab der Mitte vor', () => {
  assert.equal(unten(47, 10), 40);
  assert.equal(oben(47, 10), 50);
  assert.equal(runde(44, 10), 40);
  assert.equal(runde(45, 10), 50);
  assert.equal(runde(347, 10), 350);
  assert.equal(runde(347, 100), 300);
  assert.equal(runde(350, 100), 400);
  assert.equal(runde(449, 100), 400, 'nicht erst zum Zehner und dann noch einmal');
  assert.equal(runde(996, 10), 1000);
  assert.equal(lage(47, 10), 0.7);
  assert.equal(lage(350, 100), 0.5);
});

test('Freies Spiel: vier Dinge sind zu entdecken, die Zahl bleibt zwischen 10 und 100', () => {
  assert.deepEqual(ARTEN, ['ab', 'auf', 'mitte', 'rund']);
  assert.equal(art(ANFANG), 'ab');
  assert.equal(art(47), 'auf');
  assert.equal(art(45), 'mitte');
  assert.equal(art(50), 'rund');
  assert.equal(aendere(43, 1), 44);
  assert.equal(aendere(95, 10), 95);
  assert.equal(aendere(12, -10), 12);
  assert.equal(aendere(90, 10), 100);
});

test('Lösung und Zeile: beim Wählen die ganze Zahl, beim Tippen steht das Feld vor den Nullen', () => {
  assert.equal(loesung({ n: 47, stelle: 10, eingabe: 'zahl' }), 50);
  assert.equal(loesung({ n: 347, stelle: 10, eingabe: 'tasten' }), 35);
  assert.equal(loesung({ n: 347, stelle: 100, eingabe: 'tasten' }), 3);
  assert.equal(loesung({ n: 962, stelle: 100, eingabe: 'tasten' }), 10);
  assert.deepEqual(zeile({ n: 47, stelle: 10, eingabe: 'zahl' }), [47, '≈', null]);
  assert.deepEqual(zeile({ n: 347, stelle: 100, eingabe: 'tasten' }), [347, '≈', null, '00']);
  assert.equal(passt(47, 10), true);
  assert.equal(passt(40, 10), false, 'schon rund');
  assert.equal(passt(47, 100), false, 'die Antwort wäre 0');
  assert.equal(passt(300, 100), false);
  assert.equal(passt(7, 10), false);
});

test('Entdecken: am Hügel zum Zehner, erst deutlich, dann knapp, dann die Mitte, dann dreistellig', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.equal(r.length, 5);
    assert(r.every((x) => x.bild === 'huegel' && x.offen && x.eingabe === 'zahl' && x.stelle === 10 && passt(x.n, 10)));
    assert.deepEqual(r.map((x) => art(x.n)), ['auf', 'ab', art(r.at(2).n), 'mitte', art(r.at(4).n)]);
    assert([4, 6].includes(r.at(2).n % 10));
    assert(r.slice(0, 4).every((x) => x.n < 100) && r.at(4).n > 100);
    assert.equal(new Set(r.map((x) => unten(x.n, 10))).size, 5, 'fünf verschiedene Hügel');
    assert(!r.some((x) => unten(x.n, 10) === 40), 'der Hügel des Beispiels kommt nicht noch einmal');
  }
});

test('Verbinden: der gerade Strahl, dann Hunderter mit Mitte und Täuschung, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => x.stelle), [10, 100, 100, 100, 10, 100]);
    assert.deepEqual(r.map((x) => x.bild), ['strahl', 'huegel', 'huegel', 'strahl', 'huegel', 'huegel']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert(r.at(2).n % 100 >= 50 && r.at(2).n % 100 <= 59, 'die Mitte');
    assert(r.at(3).n % 100 >= 45 && r.at(3).n % 100 <= 49, 'täuscht');
    assert.equal(loesung(r.at(3)), Math.floor(r.at(3).n / 100) * 100);
    assert(r.every((x) => passt(x.n, x.stelle)));
  }
});

test('Jedes Angebot: drei verschiedene Zahlen ab 1, genau eine stimmt, die falsche Richtung ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1 && n % r.stelle === 0 || n === runde(r.n, 10)), 'nur runde Zahlen');
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    const q = loesung(r), anderer = q === unten(r.n, r.stelle) ? q + r.stelle : q - r.stelle;
    if (anderer >= 1) typisch('Fehler 1', r.wahl.includes(anderer));
  }
  const b = beispiel();
  assert.equal(b.wahl.filter((n) => pruefe(b, n).richtig).length, 1);
  assert.equal(loesung(b), 40);
});

test('Anwenden: zehn verschiedene Rechnungen, fünf zum Zehner, fünf zum Hunderter, alle wiedererkennbar', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert.equal(new Set(r.map(schluessel)).size, FRAGEN);
    assert.equal(r.filter((x) => x.stelle === 10).length, 5);
    assert(r.every((x) => !x.offen && x.eingabe === 'tasten' && passt(x.n, x.stelle)));
    assert(r.some((x) => x.stelle === 10 && x.n % 10 === 5), 'eine Fünf');
    assert(r.some((x) => x.stelle === 100 && x.n % 100 >= 45 && x.n % 100 <= 49), 'eine, die täuscht');
    for (const x of r) {
      assert.deepEqual(ausSchluessel(schluessel(x)), x);
      assert(String(loesung(x)).length <= 2);
      assert.equal(pruefe(x, String(loesung(x))).richtig, true);
    }
  }
  assert.equal(ausSchluessel('10|40'), null);
  assert.equal(ausSchluessel('100|47'), null);
  assert.equal(ausSchluessel('5|47'), null);
  assert.equal(ausSchluessel('quatsch'), null);
});

test('Prüfen: Leeres und Unsinn sind falsch', () => {
  const r = { n: 47, stelle: 10, eingabe: 'tasten' };
  assert.deepEqual(pruefe(r, 5), { richtig: true, antwort: 5 });
  assert.deepEqual(pruefe(r, '4'), { richtig: false, antwort: 4 });
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(r, null).richtig, false);
  assert.equal(pruefe(r, 'x').richtig, false);
});

typisch.pruefe();
