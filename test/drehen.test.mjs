// Forest of Numbers, Ort „Drehen und Schieben“ (Entscheidung 81): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANFANG, FIGUREN, SPIEL_X, aendere, drehe, schiebe, spiegle, wende, zaehlt, zugZu, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/drehen.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1), L = '■□□■□□■■□';

test('Drehen, spiegeln, schieben', () => {
  assert.equal(drehe(L, 1), '■■■■□□□□□');
  assert.equal(drehe(L, 4), L);
  assert.equal(drehe(drehe(L, 1), 3), L);
  assert.equal(spiegle(L), '□□■□□■□■■');
  assert.equal(schiebe('■□□□', 1, 0), '□■□□');
  assert.equal(schiebe('■□□□', -1, 0), null);
  // Jede Drehung und jedes Spiegelbild einer Figur sieht anders aus, sonst gäbe es zwei richtige Antworten
  for (const f of FIGUREN) assert.equal(new Set([0, 1, 2, 3].flatMap((v) => [drehe(f, v), drehe(spiegle(f), v)])).size, 8, f);
});

test('Freies Spiel: Punkte gibt es für jede neue Lage', () => {
  assert.equal(zaehlt(ANFANG), false);
  assert.equal(aendere(ANFANG, 'dreh', -1).viertel, 3);
  assert.equal(aendere(ANFANG, 'x', -1), ANFANG);
  assert.equal(aendere({ viertel: 0, x: SPIEL_X }, 'x', 1).x, SPIEL_X);
});

test('Jede Phase: drei verschiedene Bilder, zu jedem falschen gehört eine andere Bewegung', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert.equal(new Set(liste.map((r) => JSON.stringify([r.m, r.viertel, r.dx, r.dy]))).size, liste.length);
    for (const r of liste) {
      assert.equal(new Set(r.wahl).size, 3);
      assert(!r.wahl.includes(r.m), 'das unveränderte Muster ist kein Angebot');
      for (const a of r.wahl) {
        const zug = zugZu(r, a);
        assert(zug, 'die Bewegung lässt sich zeigen');
        if (zug.achse) assert.equal(a, zug.achse === 'senkrecht' ? spiegle(r.m) : drehe(spiegle(r.m), 2));
        else assert.equal(wende({ ...r, ...zug }) === loesung(r), a === loesung(r));
      }
    }
    if (phase === 'anwenden') assert.equal(liste.filter((r) => r.frage === 'dreh').length, 6);
  }
});

test('Zeile, Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  const r = { frage: 'dreh', m: L, viertel: 1 };
  assert.deepEqual(zeile(r), [{ muster: L }, { viertel: 1 }, '=', null]);
  assert.deepEqual(zeile({ frage: 'schieb', m: L, dx: -2, dy: 1 }).slice(1), [2, '←', 1, '↓', '=', null]);
  const text = `dreh|${L}|1|${drehe(L, 1)}|${drehe(L, 2)}|${drehe(L, 3)}`, x = ausSchluessel(text);
  assert.equal(schluessel(x), text);
  assert.equal(pruefe(x, drehe(L, 1)).richtig, true);
  assert.deepEqual(pruefe(x, 'Unsinn'), { richtig: false, antwort: null });
  for (const kaputt of ['', 'dreh', `dreh|${L}|1`, text.replace('|1|', '|4|'), text.replace('dreh', 'schieb'), `dreh|${L}|1|${L}|${drehe(L, 2)}|${drehe(L, 3)}`]) assert.equal(ausSchluessel(kaputt), null, kaputt);
});
