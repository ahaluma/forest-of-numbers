// Die Stufen des Anwendens und die vorgemachten Beispiele (Entscheidungen 92 bis 94, Regeln 6, 24 und 39).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ORTE, dran } from '../src/welt.mjs';
import { zufall } from '../src/zufall.mjs';
import { FRAGEN, REIHE, RUHE_NACH_STUFE, neuerStand, nachPhase, naechstePhase, naechsteUebung, uebungVon, pruefeStand } from '../src/ort.mjs';
import { stufenZahl, uebungsrunde, vorgemacht, NEU_VORN } from '../src/uebungsstufen.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 1000 : 60 }, (_, i) => i * 31 + 1);
const logik = Object.fromEntries(await Promise.all(ORTE.map(async ({ id }) => [id, await import(`../src/orte/${id}.mjs`)])));

test('Jeder Ort hat zwei oder drei Stufen, und jede bringt unter den ersten vier Rechnungen Neues', () => {
  for (const [id, l] of Object.entries(logik)) {
    const n = stufenZahl(l);
    assert(n === 2 || n === 3, `${id}: ${n} Stufen`);
    for (const seed of SEEDS) for (let s = 0; s < n; s++) {
      const liste = uebungsrunde(l, s, seed), vorn = liste.slice(0, REIHE).map(l.uebungsstufe);
      assert.equal(new Set(liste.map(l.schluessel)).size, FRAGEN, `${id}, Stufe ${s}: zu wenige verschiedene Rechnungen`);
      assert(vorn.filter((x) => x === s).length >= (s ? NEU_VORN : REIHE), `${id}, Stufe ${s}: ${vorn}`);
      if (s) assert(vorn.some((x) => x < s), `${id}, Stufe ${s}: nichts von früher`);
      assert.deepEqual(liste, uebungsrunde(l, s, seed), id);
    }
  }
});

test('Jede Rechnung jeder Stufe lässt sich lösen, tippen und an ihrem Schlüssel wiedererkennen', () => {
  for (const [id, l] of Object.entries(logik)) {
    const ziffern = Number(readFileSync(new URL(`../app/orte/${id}.mjs`, import.meta.url), 'utf8').match(/ziffern: (\d)/)?.[1]);
    for (const seed of SEEDS.slice(0, 20)) for (const r of [...(l.dazu?.(zufall(seed)) ?? []), ...uebungsrunde(l, stufenZahl(l) - 1, seed)]) {
      const wo = `${id} ${l.schluessel(r)}`;
      assert.equal(r.offen, false, wo);
      assert.deepEqual(l.ausSchluessel(l.schluessel(r)), r, wo);
      assert.equal(l.pruefe(r, l.loesung(r)).richtig, true, wo);
      if (r.eingabe === 'tasten') assert(Number.isInteger(l.loesung(r)) && l.loesung(r) >= 0 && String(l.loesung(r)).length <= ziffern, wo);
      if (r.eingabe === 'tasten') assert.equal(l.pruefe(r, l.loesung(r) + 1).richtig, false, wo);
    }
  }
});

test('Was es nur auf der letzten Stufe gibt, gehört zu ihr', () => {
  const mit = Object.entries(logik).filter(([, l]) => l.dazu);
  assert.deepEqual(mit.map(([id]) => id).sort(), ['einmaleins', 'mal', 'negativ', 'plus', 'schriftgeteilt', 'schriftmal', 'schriftminus', 'teilen', 'waage', 'zwanzig']);
  for (const [id, l] of mit) assert(l.dazu(zufall(3)).every((r) => l.uebungsstufe(r) === stufenZahl(l) - 1), id);
  const zeile = (id, k) => logik[id].zeile(logik[id].ausSchluessel(k)).map((x) => x ?? '☐').join(' ');
  assert.equal(zeile('plus', 'fehlt|3|4'), '3 + ☐ = 7');
  assert.equal(zeile('zwanzig', 'fehlt|8|5'), '8 + ☐ = 13');
  assert.equal(zeile('einmaleins', 'je|7|6'), '7 × ☐ = 42');
  assert.equal(zeile('negativ', 'unten|2|3'), '−2 − 3 = − ☐');
  assert.equal(zeile('waage', '3|3|2'), '☐ + ☐ + ☐ + 2 = 11');
  assert.equal(logik.schriftminus.loesung(logik.schriftminus.ausSchluessel('304|128')), 176);
  assert.deepEqual(logik.schriftminus.schritte(304, 128).map((s) => s.ziffer), [6, 7, 1]);
});

test('Vor dem zweiten Bild und vor jeder neuen Stufe macht die Hand ein Beispiel vor, das in der Runde fehlt', () => {
  for (const [id, l] of Object.entries(logik)) for (const seed of SEEDS) {
    const v = l.raetselFuer('verbinden', seed), b = vorgemacht(l, 'verbinden', 0, v, seed);
    assert(b && b.offen, `${id}: kein Beispiel vor dem Verbinden`);
    assert.equal(b.bild, v[0].bild, id);
    assert(!v.some((r) => JSON.stringify({ ...r, wahl: 0 }) === JSON.stringify({ ...b, wahl: 0 })), id);
    assert.equal(vorgemacht(l, 'anwenden', 0, uebungsrunde(l, 0, seed), seed), null, id);
    for (let s = 1; s < stufenZahl(l); s++) {
      const liste = uebungsrunde(l, s, seed), x = vorgemacht(l, 'anwenden', s, liste, seed);
      assert(x && x.offen && l.uebungsstufe(x) === s, `${id}, Stufe ${s}: kein Beispiel`);
      assert(!liste.some((r) => l.schluessel(r) === l.schluessel(x)), `${id}, Stufe ${s}: Das Beispiel kommt noch einmal`);
    }
  }
});

test('Der Baum wächst erst nach der letzten Stufe aus, und keine geschaffte Stufe geht verloren', () => {
  let s = { ...neuerStand(), gewachsen: 3 };
  s = nachPhase(s, 'anwenden', true, 10, 3);
  assert.deepEqual([s.gewachsen, s.uebung, s.ruht], [3, 1, 10]);
  assert.deepEqual(pruefeStand(JSON.parse(JSON.stringify(s))), s);
  s = nachPhase(s, 'anwenden', false, 11, 3);
  assert.deepEqual([s.uebung, naechstePhase(s)], [1, 'verbinden'], 'zurück zum Bild, die Stufe bleibt');
  s = nachPhase(s, 'verbinden', true, 12, 3);
  s = nachPhase(s, 'anwenden', true, 13, 3);
  assert.deepEqual([s.gewachsen, s.uebung, naechsteUebung(s, 3)], [3, 2, 2]);
  s = nachPhase(s, 'anwenden', true, 14, 3);
  assert.deepEqual([s.gewachsen, s.uebung, s.runde, s.ruht], [4, 3, 14, undefined]);
  assert.deepEqual(pruefeStand(JSON.parse(JSON.stringify(s))), s);
  assert.equal(naechsteUebung(s, 3), 2);
});

test('Ein Baum, der schon früher ausgewachsen war, bleibt es und hat neue Stufen vor sich', () => {
  const alt = pruefeStand({ gewachsen: 4, schwer: {}, runde: 5, stufe: 2 });
  assert.deepEqual([uebungVon(alt), naechsteUebung(alt, 3)], [1, 1]);
  const s = nachPhase(alt, 'anwenden', true, 9, 3);
  assert.deepEqual([s.gewachsen, s.uebung, s.stufe], [4, 2, 2]);
  // Eine angefangene Runde ohne Stufe hatte andere Rechnungen
  assert.equal(pruefeStand({ gewachsen: 3, mitten: { phase: 'anwenden', seed: 1, von: 10, ergebnis: ['ohne'] } }).mitten, undefined);
  assert.equal(pruefeStand({ gewachsen: 3, mitten: { phase: 'anwenden', uebung: 1, seed: 1, von: 10, ergebnis: ['ohne'] } }).mitten.uebung, 1);
});

test('Nach einer geschafften Stufe lockt die Karte erst zu einem anderen Ort', () => {
  const staende = { zehn: { gewachsen: 3, uebung: 1, ruht: 8 } };
  assert.equal(dran(staende, 6, 8), 'plus');
  assert.equal(dran(staende, 6, 8 + RUHE_NACH_STUFE), 'zehn');
  const nur = Object.fromEntries(ORTE.map((o) => [o.id, { gewachsen: 4 }]));
  assert.equal(dran({ ...nur, ...staende }, 6, 8), 'zehn', 'ist sonst nichts offen, geht es gleich weiter');
});
