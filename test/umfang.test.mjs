// Forest of Numbers, Ort „Umfang“ (Entscheidung 27): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BREIT_MAX, HOCH_MAX, aendere, zaehlt, umfang, quadrate, rand, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/umfang.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Freies Spiel: das Rechteck bleibt im Bild', () => {
  assert.deepEqual(aendere({ w: 1, h: 1 }, 'w', -1), { w: 1, h: 1 });
  assert.deepEqual(aendere({ w: BREIT_MAX, h: 2 }, 'w', 1), { w: BREIT_MAX, h: 2 });
  assert.deepEqual(aendere({ w: 3, h: HOCH_MAX }, 'h', 1), { w: 3, h: HOCH_MAX });
  assert.deepEqual(aendere({ w: 3, h: 2 }, 'h', 1), { w: 3, h: 3 });
  assert.equal(zaehlt({ w: 3, h: 1 }), false);
  assert.equal(zaehlt({ w: 3, h: 2 }), true);
});

test('Der Weg außen herum: so viele Schritte wie der Umfang, geschlossen, auch mit fehlender Ecke', () => {
  for (const r of [{ w: 3, h: 2, ecke: null }, { w: 1, h: 1, ecke: null }, { w: 5, h: 4, ecke: { w: 2, h: 1 } }, { w: 6, h: 5, ecke: { w: 4, h: 3 } }]) {
    const weg = rand(r);
    assert.equal(weg.length, umfang(r));
    weg.forEach((s, i) => { const n = weg[(i + 1) % weg.length]; assert.deepEqual([s.x + s.dx, s.y + s.dy], [n.x, n.y]); });
    assert.equal(new Set(weg.map((s) => `${s.x}|${s.y}|${s.dx}|${s.dy}`)).size, weg.length);
  }
  assert.equal(quadrate({ w: 5, h: 4, ecke: { w: 2, h: 1 } }), 18);
});

test('Lösung und Zeile je Frage', () => {
  const r = { w: 5, h: 3, ecke: null };
  assert.equal(loesung({ ...r, frage: 'zaehlen' }), 16);
  assert.equal(loesung({ ...r, frage: 'rund' }), 16);
  assert.equal(loesung({ ...r, frage: 'seite' }), 3);
  assert.deepEqual(zeile({ ...r, frage: 'zaehlen' }), [null]);
  assert.deepEqual(zeile({ ...r, frage: 'rund' }), [5, '+', 3, '+', 5, '+', 3, '=', null]);
  assert.deepEqual(zeile({ ...r, frage: 'seite' }), [5, '+', null, '+', 5, '+', null, '=', 16]);
});

test('Entdecken: am Rand zählen, einmal mit Rechnung, dann zwei Formen mit fehlender Ecke', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => `${x.frage}${x.ecke ? ' ecke' : ''}`), ['zaehlen', 'zaehlen', 'rund', 'zaehlen ecke', 'zaehlen ecke']);
    assert(r.every((x) => x.bild === 'gitter' && x.offen && x.eingabe === 'zahl' && x.w <= BREIT_MAX && x.h <= HOCH_MAX && x.w !== x.h));
    for (const x of r.filter((y) => y.ecke)) assert(x.ecke.w >= 1 && x.ecke.w <= x.w - 2 && x.ecke.h >= 1 && x.ecke.h <= x.h - 2);
    assert(!r.some((x) => (x.w === 3 && x.h === 2) || (x.w === 2 && x.h === 3)), 'das Beispiel kommt nicht noch einmal');
  }
});

test('Jedes Angebot: drei verschiedene Zahlen ab 1, genau eine stimmt, der typische Fehler ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    typisch('nur zwei Seiten oder nicht halbiert', r.wahl.includes(r.frage === 'seite' ? 2 * r.h : r.w + r.h));
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: der Umriss, erst der Umfang, dann die fehlende Seite, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.frage} ${x.eingabe}`), ['umriss rund zahl', 'umriss rund zahl', 'umriss seite zahl', 'umriss seite zahl', 'umriss rund tasten', 'umriss seite tasten']);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
    assert(r.every((x) => x.ecke === null));
  }
});

test('Anwenden: fünf Umfänge, fünf fehlende Seiten, lauter verschiedene Rechnungen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen && loesung(x) <= 99));
    assert.equal(r.filter((x) => x.frage === 'rund').length, 5);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('zaehlen|3|2'), null);
  assert.equal(ausSchluessel('rund|9|2'), null);
  assert.equal(ausSchluessel('rund|5|4|1|1'), null);
});

typisch.pruefe();
