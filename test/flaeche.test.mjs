// Forest of Numbers, Ort „Fläche“ (Entscheidung 22): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BREIT_MAX, HOCH_MAX, QUADRAT, aendere, zaehlt, quadrate, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/flaeche.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Freies Spiel: 1 bis 8 breit, 1 bis 6 hoch', () => {
  assert.deepEqual(aendere({ w: 2, h: 1 }, 'w', 1), { w: 3, h: 1 });
  assert.deepEqual(aendere({ w: 1, h: 1 }, 'w', -1), { w: 1, h: 1 });
  assert.deepEqual(aendere({ w: BREIT_MAX, h: HOCH_MAX }, 'w', 1), { w: BREIT_MAX, h: HOCH_MAX });
  assert.deepEqual(aendere({ w: BREIT_MAX, h: HOCH_MAX }, 'h', 1), { w: BREIT_MAX, h: HOCH_MAX });
  assert.equal(zaehlt({ w: 3, h: 2 }), true);
  assert.equal(zaehlt({ w: 5, h: 1 }), false);
});

test('Quadrate zählen, Lösung und Zeile je Frage', () => {
  assert.equal(quadrate({ w: 4, h: 3, ecke: null }), 12);
  assert.equal(quadrate({ w: 4, h: 3, ecke: { w: 2, h: 1 } }), 10);
  assert.equal(loesung({ frage: 'flaeche', w: 5, h: 3 }), 15);
  assert.equal(loesung({ frage: 'seite', w: 5, h: 3 }), 3);
  assert.deepEqual(zeile({ frage: 'zaehlen', w: 5, h: 3 }), [QUADRAT, '=', null]);
  assert.deepEqual(zeile({ frage: 'flaeche', w: 5, h: 3 }), [5, '×', 3, '=', null]);
  assert.deepEqual(zeile({ frage: 'seite', w: 5, h: 3 }), [5, '×', null, '=', 15]);
  assert.doesNotMatch(QUADRAT, /\p{L}/u);
});

test('Entdecken: Quadrate im Rechteck zählen, dann mit Malzeichen, dann zwei Formen mit fehlender Ecke', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['zaehlen', 'zaehlen', 'flaeche', 'zaehlen', 'zaehlen']);
    assert(r.every((x) => x.bild === 'gitter' && x.offen && x.eingabe === 'zahl'));
    assert(r.slice(0, 3).every((x) => x.ecke === null));
    for (const x of r.slice(3)) assert(x.ecke.w >= 1 && x.ecke.w < x.w && x.ecke.h >= 1 && x.ecke.h < x.h, schluessel(x));
    assert.equal(new Set(r.map((x) => `${x.w}|${x.h}`)).size, 5);
  }
});

test('Jedes Rätsel passt ins Bild und ist kein Quadrat', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) for (const r of raetselFuer(phase, seed)) {
    assert(r.w >= 2 && r.w <= BREIT_MAX && r.h >= 2 && r.h <= HOCH_MAX && r.w !== r.h, schluessel(r));
  }
});

test('Jedes Angebot: drei verschiedene Zahlen ab 1, genau eine stimmt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    // Bei einer fehlenden Ecke steht das volle Rechteck unter den Angeboten
    if (r.ecke) typisch('Fehler 1', r.wahl.includes(r.w * r.h));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: der Umriss mit Seitenlängen, dann die fehlende Seite, dann die Rechnung allein', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.frage} ${x.eingabe}`), ['flaeche zahl', 'flaeche zahl', 'seite zahl', 'seite zahl', 'flaeche tasten', 'seite tasten']);
    assert(r.every((x) => x.bild === 'umriss' && x.ecke === null));
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
  }
});

test('Anwenden: fünf Flächen und fünf fehlende Seiten, lauter verschiedene Rechtecke', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen));
    assert.equal(r.filter((x) => x.frage === 'flaeche').length, 5);
    assert.equal(new Set(r.map((x) => `${x.w}|${x.h}`)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('zaehlen|3|2'), null);
  assert.equal(ausSchluessel('flaeche|9|2'), null);
  assert.equal(ausSchluessel('flaeche|4|3|1|1'), null);
});

typisch.pruefe();
