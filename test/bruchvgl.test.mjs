// Forest of Numbers, Ort „Brüche vergleichen“ (Entscheidung 35): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ZEICHEN, NENNER, FEST, ANFANG, vergleiche, aendere, artVon, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/bruchvgl.mjs';
import { FRAGEN } from '../src/ort.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);
const B = (k, n) => ({ k, n });
const ok = (x) => NENNER.includes(x.n) && Number.isInteger(x.k) && x.k >= 1 && x.k < x.n;

test('Vergleichen: über Kreuz malnehmen, ohne Kommazahlen', () => {
  assert.equal(vergleiche(B(3, 8), B(5, 8)), '<');
  assert.equal(vergleiche(B(1, 3), B(1, 5)), '>');
  assert.equal(vergleiche(B(1, 2), B(2, 4)), '=');
  assert.equal(vergleiche(B(1, 3), B(2, 6)), '=');
  assert.equal(vergleiche(B(3, 4), B(5, 8)), '>');
  assert.equal(vergleiche(B(2, 3), B(7, 10)), '<');
});

test('Freies Spiel: der gelbe Streifen hat 2 bis 8 Teile, mindestens eines und nicht alle gefärbt', () => {
  assert.deepEqual(FEST, B(1, 2));
  assert.deepEqual(aendere(ANFANG, 'n', 1), { n: 4, k: 1 });
  assert.deepEqual(aendere({ n: 8, k: 3 }, 'n', 1), { n: 8, k: 3 });
  assert.deepEqual(aendere({ n: 4, k: 3 }, 'n', -1), { n: 3, k: 2 });
  assert.deepEqual(aendere({ n: 2, k: 1 }, 'n', -1), { n: 2, k: 1 });
  assert.deepEqual(aendere({ n: 4, k: 3 }, 'k', 1), { n: 4, k: 3 });
  assert.deepEqual(aendere({ n: 4, k: 1 }, 'k', -1), { n: 4, k: 1 });
  // Alle drei Zeichen sind erreichbar
  assert.equal(vergleiche(FEST, B(1, 3)), '>');
  assert.equal(vergleiche(FEST, B(2, 4)), '=');
  assert.equal(vergleiche(FEST, B(3, 4)), '<');
});

test('Die Art eines Paares', () => {
  assert.equal(artVon(B(3, 8), B(5, 8)), 'nenner');
  assert.equal(artVon(B(1, 3), B(1, 5)), 'zaehler');
  assert.equal(artVon(B(1, 2), B(2, 4)), 'gleich');
  assert.equal(artVon(B(3, 4), B(5, 8)), 'vielfach');
  assert.equal(artVon(B(2, 3), B(3, 5)), null);
  assert.equal(artVon(B(2, 3), B(2, 3)), null);
});

test('Entdecken: gleiche Teile, zwei Mal gleich viele Teile, gleich groß, knapp daneben', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.art), ['nenner', 'zaehler', 'zaehler', 'gleich', 'vielfach']);
    assert(r.every((x) => x.bild === 'streifen' && x.offen && x.eingabe === 'zahl' && ok(x.a) && ok(x.b) && x.a.n <= 8 && x.b.n <= 8 && artVon(x.a, x.b) === x.art));
    assert.notEqual(loesung(r[1]), loesung(r[2]), 'gleich viele Teile einmal kleiner, einmal größer');
    assert.equal(loesung(r[3]), '=');
    assert.equal(new Set(r.map(schluessel)).size, 5);
  }
});

test('Jedes Angebot: die drei Zeichen, genau eines stimmt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) for (const r of raetselFuer(phase, seed)) {
    assert.deepEqual(r.wahl, ZEICHEN);
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    assert.equal(pruefe(r, loesung(r)).soll, loesung(r));
  }
  assert.equal(loesung(beispiel()), '<');
  assert.equal(pruefe(beispiel(), '>').richtig, false);
  assert.equal(pruefe(beispiel(), '').antwort, '');
});

test('Verbinden: der Zahlenstrahl, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.art} ${x.offen}`), ['strahl zaehler true', 'strahl gleich true', 'strahl vielfach true', 'strahl vielfach true', 'streifen zaehler false', 'streifen gleich false']);
    assert.notEqual(loesung(r[2]), loesung(r[3]));
    assert(r.every((x) => ok(x.a) && ok(x.b) && artVon(x.a, x.b) === x.art));
  }
});

test('Anwenden: zehn verschiedene Vergleiche, vier Mal <, vier Mal >, zwei Mal =', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => !x.offen && x.bild === 'streifen' && ok(x.a) && ok(x.b)));
    assert.deepEqual(ZEICHEN.map((s) => r.filter((x) => loesung(x) === s).length), [4, 2, 4]);
    assert.deepEqual(['nenner', 'zaehler', 'gleich', 'vielfach'].map((a) => r.filter((x) => x.art === a).length), [2, 3, 2, 3]);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('2/3|3/5'), null);
  assert.equal(ausSchluessel('4/4|1/2'), null);
  assert.equal(ausSchluessel('1/7|2/7'), null);
  assert.equal(ausSchluessel('unsinn'), null);
  assert.deepEqual(zeile({ a: B(3, 4), b: B(5, 8) }), [[3, 4], null, [5, 8]]);
});
