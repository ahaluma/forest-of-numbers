// Forest of Numbers: Figuren aus Ecken und die Orte „Vierecke sortieren“, „Spiegelachsen“, „Dreiecke sortieren“ und
// „Möglichkeiten zählen“ (Entscheidungen 85 bis 88).
import test from 'node:test';
import assert from 'node:assert/strict';
import { VIERECKE, FIGUREN, rechteEcken, parallelePaare, gleicheSeiten, abstandZuRecht, achsen } from '../src/formen.mjs';
import * as D from '../src/orte/dreieckarten.mjs';
import * as V from '../src/orte/vierecke.mjs';
import * as A from '../src/orte/achsen.mjs';
import * as K from '../src/orte/kombi.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
const ORTE = { D, V, A, K };

test('Vierecke: rechte Ecken, parallele Paare, gleiche Seiten', () => {
  const soll = { '□': [4, 2, 4], '◈': [4, 2, 4], '▭': [4, 2, 2], '◇': [0, 2, 4], '▱': [0, 2, 2], '⏢': [0, 1, 2], '◺': [2, 1, 0], '⬙': [0, 0, 2], '⬟': [0, 0, 0] };
  for (const [k, p] of Object.entries(VIERECKE)) assert.deepEqual([rechteEcken(p).length, parallelePaare(p).length, gleicheSeiten(p).length], soll[k], k);
});

test('Achsen: Quadrat 4, Rechteck 2, Parallelogramm 0, Dreieck 3, Stern 5, Herz 1', () => {
  const soll = { '□': 4, '▭': 2, '◇': 2, '▱': 0, '⏢': 1, '⬙': 1, '△': 3, '⟁': 1, '◿': 0, '⬠': 5, '⬡': 6, '★': 5, '✦': 4, '✚': 4, '♥': 1, '➔': 1, 'ϟ': 0, '▤': 0 };
  for (const [k, p] of Object.entries(FIGUREN)) assert.equal(achsen(p).length, soll[k], k);
});

test('Falsche Linien liegen mindestens 12° neben jeder echten Achse', () => {
  for (const f of A.ALLE) for (const w of A.falscheVon(f)) for (const e of A.achsenVon(f)) { const d = Math.abs(w - e); assert(Math.min(d, 180 - d) >= 11.5, `${f} ${w} ${e}`); }
});

test('Dreiecke sortieren: Auch wenn alle passenden Dreiecke schon dran waren, gibt es genau eine richtige Wahl', () => {
  // Bei diesen Startwerten waren alle Dreiecke mit rechter Ecke verbraucht (Entscheidung 98)
  for (const seed of [6597, 15034, 18329, 25505, 28654]) for (const r of D.raetselFuer('anwenden', seed).filter((x) => x.frage === 'finde')) {
    assert(r.wahl.every((t) => D.NACH_WINKELN.includes(t)) && new Set(r.wahl).size === 3, `${seed}: ${r.wahl}`);
    assert.equal(r.wahl.filter((t) => D.gehoert(r.t, t)).length, 1, `${seed}`);
  }
});

test('Dreiecke: Winkel sind zusammen 180°, Seiten ergeben ein Dreieck, nichts ist nur fast recht oder fast gleich', () => {
  for (const t of D.NACH_WINKELN) {
    const w = D.winkelVon(t), m = Math.max(...w);
    assert.equal(w.reduce((a, b) => a + b), 180, t);
    assert(m === 90 || Math.abs(m - 90) >= 10, t);
    for (const a of w) for (const b of w) assert(a === b || Math.abs(a - b) >= 10, t);
  }
  for (const t of D.NACH_SEITEN) { const [a, b, c] = D.winkelVon(t).sort((x, y) => x - y); assert(a + b > c, t); }
  assert.equal(D.loesung({ frage: 'schluss', t: '70,70,40' }), '▮▮▯');
  assert.equal(D.loesung({ frage: 'grad', t: '30,45,105' }), '∠>');
  assert.equal(D.loesung({ frage: 'laengen', t: '5,7,9' }), '▮▯▫');
});

test('Ein Quadrat gilt auch als Rechteck', () => {
  assert.equal(V.passtZu('□', '4∟ 2∥'), true);
  assert.equal(V.passtZu('▭', '4∟ 4▮'), false);
  for (const s of V.STECKBRIEFE) assert(V.NAMEN.some((n) => V.passtZu(n, s)), s);
});

test('Möglichkeiten: Die Liste ist vollständig, ohne Doppelte, und passt zur Lösung und zur Rechnung', () => {
  for (const x of [{ frage: 'paare', a: 3, b: 4, c: 1 }, { frage: 'drei', a: 2, b: 3, c: 2 }, { frage: 'reihe', a: 4, b: 1, c: 1 }, { frage: 'jeder', a: 5, b: 1, c: 1 }]) {
    const alle = K.moeglichkeiten(x);
    assert.equal(alle.length, K.loesung(x));
    assert.equal(new Set(alle.map(String)).size, alle.length);
  }
  assert.equal(K.rechnung({ frage: 'jeder', a: 5 }), '5 × 4 ÷ 2');
  assert.equal(K.rechnung({ frage: 'reihe', a: 4 }), '4 × 3 × 2 × 1');
  assert.deepEqual([3, 4, 5, 6].map((a) => K.loesung({ frage: 'jeder', a })), [3, 6, 10, 15]);
});

test('Freies Spiel: bleibt in den Grenzen und bietet genug zu entdecken', () => {
  let d = D.ANFANG; for (let i = 0; i < 20; i++) { d = D.aendere(d, i % 3 ? 'a' : 'b', 1); assert(Math.min(...D.drei(d)) >= D.KLEINSTER); }
  const arten = new Set(); for (let a = 30; a <= 120; a += 15) for (let b = 30; a + b <= 150; b += 15) arten.add(D.art({ a, b }));
  assert(arten.size > D.WERTE_FUER_WEITER);
  let v = V.ANFANG; for (let i = 0; i < 20; i++) { v = V.aendere(v, 'l', 1); assert(v.r > v.l); }
  assert(A.SPIELFIGUREN.reduce((n, f) => n + A.achsenVon(f).filter((w) => w % A.SCHRITT === 0).length, 0) >= A.WERTE_FUER_WEITER);
  assert.equal(A.aendere({ nr: 0, w: 0 }, 'w', -1).w, 165);
  assert.equal(K.aendere({ a: 4, b: 2 }, 'a', 1).a, 4);
});

test('Jede Phase: genau eine Antwort stimmt, nichts kommt doppelt', () => {
  for (const [n, L] of Object.entries(ORTE)) for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = L.raetselFuer(phase, seed);
    assert.equal(new Set(liste.map(L.schluessel)).size, liste.length, `${n} ${seed} ${phase}`);
    for (const r of liste) if (r.wahl) assert.equal(r.wahl.filter((a) => L.pruefe(r, a).richtig).length, 1);
  }
});

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  const kaputt = { D: ['', 'seiten|60,60,60', 'grad|1,2,3', 'finde|∠=|60,60,60|75,75,30', 'finde|∠<|60,60,60|75,75,30|30,60,90', 'schluss|60,60,60|x'],
    V: ['', 'recht|x', 'recht|□|1', 'finde|4∟ 4▮|□|◈|▭', 'finde|9∟ 1∥|□|▭|▱'], A: ['', 'zahl|x', 'welche|▭|0|90|45', 'welche|▭|0|27|27', 'welche|▭|0|27|33', 'figur||▱|□|△', 'figur|9|▱|□|△'],
    K: ['', 'paare|1|3|1', 'paare|3|3', 'reihe|5|1|1', 'jeder|7|1|1', 'drei|5|5|3', 'anders|2|2|1'] };
  for (const [n, liste] of Object.entries(kaputt)) for (const x of liste) assert.equal(ORTE[n].ausSchluessel(x), null, `${n} ${x}`);
  for (const L of Object.values(ORTE)) { const r = L.raetselFuer('anwenden', 3).at(0); for (const a of ['', null, 'x', 99]) assert.equal(L.pruefe(r, a).richtig, false); }
});

test('Kein Winkel im Viereck ist nur fast recht, wo rechte Ecken gezählt werden', () => {
  for (const [k, p] of Object.entries(VIERECKE)) for (const d of abstandZuRecht(p)) assert(d < 1e-3 || d >= 10, `${k} ${d}`);
});
