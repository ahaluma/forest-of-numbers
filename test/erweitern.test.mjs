// Forest of Numbers, Ort „Brüche erweitern“ (Entscheidung 41): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALLE, BASEN, FEINSTE, ANFANG, passt, aendere, bruch, zaehlt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/erweitern.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Die Paare: gekürzte Brüche, höchstens zwölf Teile', () => {
  assert.equal(ALLE.length, 18);
  assert(ALLE.every((x) => passt(x.z, x.n, x.k) && x.n * x.k <= FEINSTE && x.z < x.n));
  assert.equal(passt(1, 2, 6), true);
  assert.equal(passt(1, 2, 7), false);
  assert.equal(passt(2, 4, 2), false, '2/4 ist nicht gekürzt');
  assert.equal(passt(1, 2, 1), false, 'ohne Schnitt gibt es nichts zu tun');
});

test('Lösung und Zeile je Frage', () => {
  const r = { z: 2, n: 3, k: 4 };
  assert.equal(loesung({ ...r, frage: 'zaehler' }), 8);
  assert.equal(loesung({ ...r, frage: 'nenner' }), 12);
  assert.equal(loesung({ ...r, frage: 'kuerzen' }), 2);
  assert.deepEqual(zeile({ ...r, frage: 'zaehler' }), [[2, 3], '=', [null, 12]]);
  assert.deepEqual(zeile({ ...r, frage: 'nenner' }), [[2, 3], '=', [8, null]]);
  assert.deepEqual(zeile({ ...r, frage: 'kuerzen' }), [[8, 12], '=', [null, 3]]);
});

test('Freies Spiel: feiner und gröber schneiden, nie feiner als zwölf Teile', () => {
  assert.deepEqual(bruch(ANFANG), { z: 1, n: 2, k: 1 });
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(zaehlt(aendere(ANFANG, 'k', 1)), true);
  assert.equal(aendere(ANFANG, 'k', -1), ANFANG);
  assert.equal(aendere(ANFANG, 'basis', -1), ANFANG);
  const fein = { basis: 0, k: 6 };
  assert.equal(aendere(fein, 'k', 1), fein);
  assert.deepEqual(aendere(fein, 'basis', 1), { basis: 1, k: 4 }, 'beim Wechsel wird der Schnitt gröber, bis er passt');
  for (let basis = 0; basis < BASEN.length; basis++) for (let k = 1; k <= 6; k++) {
    for (const [was, schritt] of [['k', 1], ['k', -1], ['basis', 1], ['basis', -1]]) {
      const neu = aendere({ basis, k }, was, schritt);
      if (BASEN[basis][1] * k <= FEINSTE) assert(BASEN[neu.basis][1] * neu.k <= FEINSTE && neu.k >= 1);
    }
  }
});

test('Entdecken: an zwei Streifen, erst der Zähler, dann der Nenner, dann kürzen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['zaehler', 'zaehler', 'zaehler', 'nenner', 'kuerzen']);
    assert(r.every((x) => x.bild === 'streifen' && x.offen && x.eingabe === 'zahl' && passt(x.z, x.n, x.k)));
    assert.deepEqual([r.at(0).z, r.at(0).n, r.at(0).k], [1, 2, 3]);
    assert(r.at(1).z === 1 && r.at(1).n > 2 && r.at(2).z > 1);
    assert.equal(new Set(r.map((x) => `${x.z}|${x.n}|${x.k}`)).size, 5);
    assert(!r.some((x) => x.z === 1 && x.n === 2 && x.k === 2), 'das Beispiel kommt nicht noch einmal');
  }
});

test('Verbinden: am Zahlenstrahl, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => x.frage), ['zaehler', 'nenner', 'kuerzen', 'kuerzen', 'zaehler', 'kuerzen']);
    assert.deepEqual(r.map((x) => x.bild), ['strahl', 'strahl', 'streifen', 'strahl', 'streifen', 'streifen']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert.equal(new Set(r.map((x) => `${x.z}|${x.n}|${x.k}`)).size, 6);
  }
});

test('Jedes Angebot: drei verschiedene Zahlen ab 1, genau eine stimmt, die unveränderte Zahl ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    const gleich = r.frage === 'zaehler' ? r.z : r.frage === 'nenner' ? r.n : r.z * r.k;
    typisch('Fehler 1', r.wahl.includes(gleich));
  }
  const b = beispiel();
  assert.equal(b.wahl.filter((n) => pruefe(b, n).richtig).length, 1);
});

test('Anwenden: zehn verschiedene Rechnungen, vier Zähler, drei Nenner, drei Mal kürzen, alle wiedererkennbar', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert.equal(new Set(r.map((x) => `${x.z}|${x.n}|${x.k}`)).size, FRAGEN);
    assert.deepEqual(['zaehler', 'nenner', 'kuerzen'].map((f) => r.filter((x) => x.frage === f).length), [4, 3, 3]);
    for (const x of r) {
      assert(!x.offen && x.eingabe === 'tasten');
      assert.deepEqual(ausSchluessel(schluessel(x)), x);
      assert(String(loesung(x)).length <= 2);
      assert.equal(pruefe(x, String(loesung(x))).richtig, true);
    }
  }
  assert.equal(ausSchluessel('zaehler|2|4|2'), null);
  assert.equal(ausSchluessel('zaehler|1|2|7'), null);
  assert.equal(ausSchluessel('anders|1|2|2'), null);
  assert.equal(ausSchluessel('quatsch'), null);
});

test('Prüfen: Leeres und Unsinn sind falsch', () => {
  const r = { z: 1, n: 2, k: 3, frage: 'zaehler' };
  assert.deepEqual(pruefe(r, 3), { richtig: true, antwort: 3 });
  assert.deepEqual(pruefe(r, '5'), { richtig: false, antwort: 5 });
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(r, null).richtig, false);
});

typisch.pruefe();
