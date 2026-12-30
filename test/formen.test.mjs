// Forest of Numbers, Ort „Formen erkennen“ (Entscheidung 68): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ECKEN, FORMEN, ANFANG, art, aendere, passt, zahl, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/formen.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

test('Lösung und Zeile je Frage', () => {
  const r = { form: '◣', dreh: 20 };
  assert.equal(loesung({ ...r, frage: 'ecken' }), 3);
  assert.equal(loesung({ ...r, frage: 'gleich' }), '▲', 'auch ein schiefes Dreieck ist ein Dreieck');
  assert.equal(loesung({ frage: 'finde', form: '▬', dreh: 0 }), '▬');
  assert.deepEqual(zeile({ frage: 'finde', form: '⬟', dreh: 20 }), [5, { ding: 'ecke' }, '→', null]);
  assert.equal(loesung({ frage: 'ecken', form: '●', dreh: 0 }), 0);
  assert.deepEqual(zeile({ frage: 'bauen', form: '■', dreh: 0 }), [4, { ding: 'stab' }, '→', null]);
  assert.deepEqual(zeile({ ...r, frage: 'ecken' }), [{ form: '◣', dreh: 20 }, '→', null, { ding: 'ecke' }]);
});

test('Freies Spiel: 0, 3, 4, 5 oder 6 Ecken, Drehen ändert sie nicht', () => {
  assert.equal(aendere(ANFANG, 'ecken', -1).ecken, 0);
  assert.equal(aendere({ ecken: 0, dreh: 0 }, 'ecken', -1).ecken, 0);
  assert.equal(aendere({ ecken: 6, dreh: 0 }, 'ecken', 1).ecken, 6);
  assert.deepEqual(aendere({ ecken: 4, dreh: 330 }, 'dreh'), { ecken: 4, dreh: 0 });
});

test('Jede Phase: gültige Rätsel, und Quadrat und Rechteck stehen nie zusammen zur Wahl', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert(liste.every(passt), `${phase} ${seed}`);
    assert.equal(new Set(liste.map(schluessel)).size, liste.length, `${phase} ${seed}`);
    for (const r of liste.filter((x) => x.eingabe === 'form')) {
      assert.equal(new Set(r.wahl.map((f) => ECKEN[f])).size, 3, `${schluessel(r)}: ${r.wahl}`);
      assert(!r.wahl.includes('◣'));
      // Die typische Verwechslung steht immer dabei: eine Form mit einer Ecke mehr oder weniger
      if (r.form !== '●') assert(r.wahl.some((f) => Math.abs(ECKEN[f] - ECKEN[r.form]) === 1), `${schluessel(r)}: ${r.wahl}`);
    }
    for (const r of liste.filter((x) => x.eingabe === 'zahl')) assert(r.wahl.includes(zahl(r) + 1) || r.wahl.includes(zahl(r) - 1));
  }
  // In Entdecken liegt immer eine Form schräg, und ein Dreieck ist schief
  for (const seed of SEEDS) { const l = raetselFuer('entdecken', seed); assert(l.some((r) => r.dreh === 45) && l.some((r) => r.form === '◣')); }
});

test('Anwenden: vier Mal Ecken, je zwei Mal die Form finden, dieselbe Form und bauen', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.deepEqual(['ecken', 'finde', 'gleich', 'bauen'].map((f) => r.filter((x) => x.frage === f).length), [4, 2, 2, 2]);
    for (const x of r) assert.deepEqual(ausSchluessel(schluessel(x)), x);
  }
});

test('Zwei Formen stehen nie mit einem Plus da, und zu einer Zahl von Ecken passt genau eine Form (Entscheidung 95)', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) for (const r of raetselFuer(phase, seed)) {
    assert(!zeile(r).includes('+'), schluessel(r));
    if (r.frage === 'finde') assert.equal(r.wahl.filter((f) => ECKEN[f] === zahl(r)).length, 1, `${schluessel(r)}: ${r.wahl}`);
  }
});

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'ecken', 'ecken|▲', 'ecken|x|0', 'ecken|▲|7', 'finde|●|0', 'finde|◣|0', 'summe|■▬|0', 'bauen|▬|0', 'gleich|▲■|0', 'ecken|▲|0|1']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  assert.equal(pruefe({ frage: 'ecken', form: '●' }, '').richtig, false, 'leer ist nicht null Ecken');
  assert.equal(pruefe({ frage: 'ecken', form: '●' }, '0').richtig, true);
  assert.deepEqual(pruefe({ frage: 'gleich', form: '■' }, '●'), { richtig: false, antwort: '●' });
  assert(FORMEN.every((f) => ECKEN[art(f)] === ECKEN[f]));
});
