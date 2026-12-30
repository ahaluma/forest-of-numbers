// Forest of Numbers, Ort „Uhr“ (Entscheidung 31): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, schreibe, danach, stelle, zeit, stundeVoll, zeigt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/uhr.mjs';
import { FRAGEN } from '../src/ort.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Zeit schreiben und stellen: nach 12 kommt 1, Minuten haben zwei Ziffern', () => {
  assert.equal(schreibe(3, 5), '3:05');
  assert.equal(schreibe(12, 40), '12:40');
  assert.equal(danach(12), 1);
  assert.equal(danach(3), 4);
  assert.deepEqual(zeit(ANFANG), { h: 2, m: 50 });
  assert.deepEqual(zeit(0), { h: 12, m: 0 });
  assert.deepEqual(zeit(stelle(ANFANG, 15)), { h: 3, m: 5 });
  assert.deepEqual(zeit(stelle(5, -10)), { h: 11, m: 55 });
  assert.deepEqual(zeit(stelle(700, 60)), { h: 12, m: 40 });
  assert.equal(stundeVoll(170, 5), false);
  assert.equal(stundeVoll(175, 5), true);
  assert.equal(stundeVoll(170, 15), true);
  assert.equal(stundeVoll(170, 60), false, 'eine ganze Stunde weiter zählt nicht');
  assert.equal(stundeVoll(180, -5), false);
});

test('Lösung, Zeiger und Zeile je Frage', () => {
  const r = { h: 3, m: 40, d: 0 };
  assert.equal(loesung({ ...r, frage: 'stunde' }), 3);
  assert.equal(loesung({ ...r, frage: 'minuten' }), 40);
  assert.equal(loesung({ ...r, frage: 'voll' }), 20);
  assert.equal(loesung({ h: 3, m: 15, d: 20, frage: 'spaeter' }), 35);
  assert.equal(zeigt({ ...r, frage: 'voll' }, 20), 60);
  assert.equal(zeigt({ ...r, frage: 'minuten' }, 8), 8);
  assert.deepEqual(zeile({ ...r, frage: 'stunde' }), [null, ':40']);
  assert.deepEqual(zeile({ h: 7, m: 0, d: 0, frage: 'stunde' }), [null, ':00']);
  assert.deepEqual(zeile({ ...r, frage: 'minuten' }), ['3:', null]);
  assert.deepEqual(zeile({ h: 3, m: 15, d: 20, frage: 'spaeter' }), ['3:15', '+', 20, 'min', '=', '3:', null]);
  assert.deepEqual(zeile({ ...r, frage: 'voll' }), ['3:40', '+', null, 'min', '=', '4:00']);
  assert.deepEqual(zeile({ h: 12, m: 40, d: 0, frage: 'voll' }).at(-1), '1:00');
});

test('Entdecken: zwei volle Stunden, dann halb, dann Minuten in Fünferschritten', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['stunde', 'stunde', 'minuten', 'minuten', 'minuten']);
    assert(r.every((x) => x.bild === 'uhr' && x.offen && x.eingabe === 'zahl' && x.h >= 1 && x.h <= 12 && x.m % 5 === 0));
    assert.deepEqual(r.slice(0, 3).map((x) => x.m), [0, 0, 30]);
    assert(r.slice(3).every((x) => x.m >= 10 && x.m <= 55));
    assert.equal(new Set(r.map((x) => x.h)).size, 5, 'fünf verschiedene Stunden');
    assert(!r.some((x) => x.h === 3), 'die Stunde des Beispiels kommt nicht noch einmal');
  }
});

test('Jedes Angebot: drei verschiedene Zahlen ab 1, genau eine stimmt, die Zahl vom Zifferblatt ist dabei', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(new Set(r.wahl).size, 3, `${schluessel(r)}: ${r.wahl}`);
    assert(r.wahl.every((n) => Number.isInteger(n) && n >= 1));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
    if (r.frage === 'minuten') typisch('4 statt 20', r.wahl.includes(r.m / 5));
    if (r.frage === 'stunde' && r.m > 0) typisch('die nächste Stunde', r.wahl.includes(danach(r.h)));
    if (r.frage === 'voll') typisch('die Minuten selbst', r.wahl.includes(r.m) || r.m === 30);
  }
  assert.equal(beispiel().wahl.filter((n) => pruefe(beispiel(), n).richtig).length, 1);
});

test('Verbinden: das Band, die Stunde mit Minuten, bis zur vollen Stunde, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => `${x.bild} ${x.frage} ${x.eingabe}`), ['band minuten zahl', 'uhr stunde zahl', 'uhr voll zahl', 'band voll zahl', 'uhr spaeter tasten', 'uhr voll tasten']);
    assert(r.slice(0, 4).every((x) => x.offen) && r.slice(4).every((x) => !x.offen));
    assert(r[1].m >= 30, 'der kleine Zeiger steht schon nah an der nächsten Zahl');
  }
});

test('Anwenden: fünf Mal später, fünf Mal bis zur vollen Stunde, zwei Ziffern als Antwort', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen));
    assert.equal(r.filter((x) => x.frage === 'spaeter').length, 5);
    assert.equal(r.filter((x) => x.frage === 'voll').length, 5);
    assert(r.every((x) => loesung(x) >= 10 && loesung(x) <= 55 && loesung(x) % 5 === 0), 'nie eine einzelne Ziffer hinter dem Doppelpunkt');
    assert.equal(new Set(r.map(schluessel)).size, 10);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
  assert.equal(ausSchluessel('stunde|3|0|0'), null);
  assert.equal(ausSchluessel('spaeter|3|45|15'), null);
  assert.equal(ausSchluessel('voll|13|40|0'), null);
  assert.equal(ausSchluessel('voll|3|42|0'), null);
});

typisch.pruefe();
