// Forest of Numbers, Ort „Schriftlich geteilt“ (Entscheidung 55): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DURCH, ANFANG, stuecke, tauscht, ohneNull, zifferFuerZiffer, aendere, zaehlt, passt, raetselFuer, beispiel, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/schriftgeteilt.mjs';
import { zaehleTypische } from './typisch.mjs';

const typisch = zaehleTypische();

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Stücke, Lösung, Zeile und die typischen Fehler', () => {
  assert.deepEqual(stuecke(72, 3), [{ wert: 20, produkt: 60 }, { wert: 4, produkt: 12 }]);
  assert.deepEqual(stuecke(635, 5), [{ wert: 100, produkt: 500 }, { wert: 20, produkt: 100 }, { wert: 7, produkt: 35 }]);
  assert.deepEqual(stuecke(144, 6), [{ wert: 20, produkt: 120 }, { wert: 4, produkt: 24 }]);
  assert.equal(tauscht(72, 3), true);
  assert.equal(tauscht(69, 3), false);
  assert.equal(ohneNull(72, 3), 6);
  assert.equal(zifferFuerZiffer(72, 3), 20);
  assert.equal(loesung({ frage: 'ganz', a: 72, b: 3 }), 24);
  assert.equal(loesung({ frage: 'summe', a: 72, b: 3 }), 24);
  assert.equal(loesung({ frage: 'zehner', a: 72, b: 3 }), 20);
  assert.deepEqual(zeile({ frage: 'ganz', a: 72, b: 3 }), [72, '÷', 3, '=', null]);
  assert.deepEqual(zeile({ frage: 'zehner', a: 72, b: 3 }), [72, '÷', 3, '=', null, '+', 4]);
  assert.equal(passt('ganz', 72, 3), true);
  assert.equal(passt('ganz', 73, 3), false, 'kein Rest');
  assert.equal(passt('ganz', 60, 3), false, 'das Ergebnis hat keine Null');
  assert.equal(passt('ganz', 33, 3), false, 'das Ergebnis ist mindestens 12');
  assert.equal(passt('ganz', 72, 1), false);
  assert.equal(passt('ganz', 1002, 3), false);
  assert.equal(passt('zehner', 369, 3), false, 'Stücke nur bei zweistelligem Ergebnis');
  assert.equal(passt('halb', 72, 3), false);
  for (const [a, b] of [[72, 3], [635, 5], [144, 6], [998, 2]]) {
    assert.equal(stuecke(a, b).reduce((n, t) => n + t.produkt, 0), a);
    assert.equal(stuecke(a, b).reduce((n, t) => n + t.wert, 0), a / b);
  }
});

test('Freies Spiel: das Ergebnis hat Zehner von 1 bis 4 und Einer von 1 bis 9', () => {
  assert.equal(zaehlt(ANFANG), false, `36 ÷ ${DURCH}: 30 und 6`);
  assert.equal(zaehlt(aendere(aendere(ANFANG, 1), 1)), true, '42 ÷ 3: 30 und 12');
  assert.equal(aendere(19, 1), 19);
  assert.equal(aendere(21, -1), 21);
  assert.equal(aendere(45, 10), 45);
  assert.equal(aendere(15, -10), 15);
  assert.equal(aendere(15, 10), 25);
});

test('Entdecken: das geteilte Rechteck, erst beide Breiten, dann eine, dann keine', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.deepEqual(r.map((x) => x.frage), ['summe', 'summe', 'zehner', 'ganz', 'ganz']);
    assert(r.every((x) => x.bild === 'feld' && x.offen && x.eingabe === 'zahl' && passt(x.frage, x.a, x.b) && x.a / x.b <= 99));
    assert.equal(tauscht(r.at(0).a, r.at(0).b), false, 'die erste Rechnung braucht kein Tauschen');
    assert(r.slice(1).every((x) => tauscht(x.a, x.b)));
    assert.equal(new Set(r.map((x) => `${x.a}|${x.b}`)).size, 5);
    assert(!r.some((x) => x.a === 36 && x.b === 3), 'nicht das Beispiel');
  }
});

test('Verbinden: untereinander geschrieben, auch mit dreistelligem Ergebnis, dann ohne Bild', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert(r.every((x) => x.frage === 'ganz' && passt('ganz', x.a, x.b)));
    assert.deepEqual(r.map((x) => x.bild), ['schrift', 'schrift', 'feld', 'schrift', 'schrift', 'schrift']);
    assert.deepEqual(r.map((x) => x.offen), [true, true, true, true, false, false]);
    assert.deepEqual(r.map((x) => x.a / x.b >= 100), [false, false, true, true, false, true]);
  }
});

test('Anwenden: zehn verschiedene Rechnungen, viermal ist das Ergebnis dreistellig', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, 10);
    assert.equal(new Set(r.map(schluessel)).size, 10);
    assert(r.every((x) => !x.offen && x.eingabe === 'tasten' && x.wahl === null && x.frage === 'ganz' && passt('ganz', x.a, x.b) && x.bild === 'schrift'));
    assert.equal(r.filter((x) => x.a / x.b >= 100).length, 4);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
});

test('Angebote: drei verschiedene, das richtige ist dabei, beim großen Stück auch das ohne Null', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const x of raetselFuer(phase, seed).filter((y) => y.wahl)) {
    assert.equal(x.wahl.length, 3);
    assert.equal(new Set(x.wahl).size, 3);
    assert(x.wahl.includes(loesung(x)));
    assert(x.wahl.every((w) => Number.isInteger(w) && w >= 2 && w <= 999), `${schluessel(x)}: ${x.wahl}`);
    if (x.frage === 'zehner') typisch('Fehler 1', x.wahl.includes(loesung(x) / 10));
    if (x.frage === 'ganz') typisch('Fehler 2', x.wahl.includes(ohneNull(x.a, x.b)));
  }
});

test('Prüfen und Wiedererkennen', () => {
  const r = { frage: 'ganz', a: 72, b: 3 };
  assert.deepEqual(pruefe(r, '24'), { richtig: true, antwort: 24 });
  assert.equal(pruefe(r, '6').richtig, false);
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(beispiel(), 12).richtig, true);
  for (const kaputt of ['', 'ganz|72', 'zehner|72|3', 'ganz|73|3', 'ganz|60|3', 'ganz|x|3', 'ganz|72|3|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
});

typisch.pruefe();
