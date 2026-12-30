// Forest of Numbers, Ort „Möglichkeiten zählen“ (Entscheidung 88): seine Bilder und sein freies Spiel.
// Bild 1 verbindet, was zusammenpasst, Bild 2 ist eine Tabelle. Am Ende liegen alle Möglichkeiten geordnet da.
// Was ein Rätsel ist, steht in src/orte/kombi.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch, zuViel } from '../basis.mjs';
import { kleinBild } from '../figuren.mjs';
import * as logik from '../../src/orte/kombi.mjs';

const { ANFANG, WERTE_FUER_WEITER, VON_BIS, aendere, zaehlt, loesung, moeglichkeiten, rechnung } = logik;
const SICHT = '0 0 320 240', MITTE = 160;
const kleinesWesen = (w) => svg('g', { transform: 'translate(298 20) scale(.6) translate(-298 -20)' }, w);
const FARBEN = ['blau', 'gelb', 'rot', 'moos', 'lila', 'grau'];

// Die Dinge in einem Kästchen von 24 × 24 mit der Mitte cx, cy und der Größe k. nr bestimmt die Farbe.
const PFADE = { hut: 'M7 15C7 5 17 5 17 15ZM2 15H22V19H2Z', hemd: 'M8 3L2 7L5 12L7 11V21H17V11L19 12L22 7L16 3Q12 7 8 3Z', schuh: 'M3 6H10V12Q20 12 21 18H3Z', kugel: 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3Z' };
const ding = (art, nr, cx, cy, k = 24) => svg('path', { class: `form ${FARBEN[nr]}`, transform: `translate(${(cx - k / 2).toFixed(1)} ${(cy - k / 2).toFixed(1)}) scale(${(k / 24).toFixed(3)})`, d: PFADE[art] });
const gesicht = (nr, cx, cy, r = 14) => [svg('circle', { class: `form ${FARBEN[nr]}`, cx, cy, r }), svg('circle', { class: 'auge', cx: cx - r * 0.35, cy: cy - r * 0.15, r: r * 0.16 }), svg('circle', { class: 'auge', cx: cx + r * 0.35, cy: cy - r * 0.15, r: r * 0.16 })];
const linie = (a, b, klasse) => svg('line', { class: `kombilinie ${klasse}`, x1: a[0], y1: a[1], x2: b[0], y2: b[1] });

// Eine Möglichkeit als Karte mit der Mitte x, y
function karte(r, m, x, y, b, h, klasse) {
  const k = Math.min(h * 0.46, b * 0.6), teile = r.frage === 'jeder' ? [linie([x - b * 0.22, y], [x + b * 0.22, y], 'fest'), gesicht(m[0], x - b * 0.24, y, Math.min(9, h * 0.32)), gesicht(m[1], x + b * 0.24, y, Math.min(9, h * 0.32))]
    : r.frage === 'reihe' ? m.map((n, i) => ding('kugel', n, x + (i - (m.length - 1) / 2) * (b / (m.length + 0.35)), y, b / (m.length + 0.7)))
      : r.frage === 'drei' ? [ding('hut', m[0], x, y - h * 0.29, h * 0.36), ding('hemd', m[1], x, y + h * 0.02, h * 0.36), ding('schuh', m[2], x, y + h * 0.33, h * 0.32)] : [ding('hut', m[0], x, y - h * 0.22, k), ding('hemd', m[1], x, y + h * 0.18, k)];
  return [svg('rect', { class: `kombikarte ${klasse}`, x: x - b / 2 + 1.5, y: y - h / 2 + 1.5, width: b - 3, height: h - 3, rx: 6 }), teile];
}
// Alle Möglichkeiten geordnet: Jede Reihe beginnt mit demselben. bis: So viele sind gezählt, der Rest fehlt.
function karten(r, bis, richtig) {
  const alle = moeglichkeiten(r), je = r.frage === 'paare' ? r.b : r.frage === 'drei' ? r.b * r.c : r.frage === 'reihe' ? (r.a === 3 ? 2 : 6) : 5, reihen = Math.ceil(alle.length / je), b = Math.min(56, 272 / je), h = Math.min(r.frage === 'reihe' || r.frage === 'jeder' ? 38 : r.frage === 'drei' ? 62 : 52, 186 / reihen);
  return alle.map((m, i) => karte(r, m, 150 + (i % je - (je - 1) / 2) * b, 122 + (Math.floor(i / je) - (reihen - 1) / 2) * h, b, h, i >= bis ? 'fehlt' : richtig ? 'gut' : '')).map((k, i) => (i >= bis ? k[0] : k));
}

// ---------- Die Aufgabe als Bild ----------
const spalte = (n, i, von = 34, bis = 214) => (von + bis) / 2 + (i - (n - 1) / 2) * Math.min(48, (bis - von) / n);
function baum(r) {
  if (r.frage === 'jeder') {
    const p = Array.from({ length: r.a }, (_, i) => { const w = (2 * Math.PI * i) / r.a - Math.PI / 2; return [MITTE + 80 * Math.cos(w), 124 + 80 * Math.sin(w)]; });
    return [p.slice(1).map((q) => linie(p[0], q, '')), p.map(([x, y], i) => gesicht(i, x, y, 18))];
  }
  if (r.frage === 'reihe') return [Array.from({ length: r.a }, (_, i) => [ding('kugel', i, MITTE + (i - (r.a - 1) / 2) * 56, 76, 44), svg('rect', { class: 'fragefeld', x: MITTE + (i - (r.a - 1) / 2) * 56 - 23, y: 136, width: 46, height: 46, rx: 8 })])];
  // Vom ersten Hut führen Linien zu allen Hemden. Für die anderen Hüte denkt das Kind sie sich.
  const spalten = [['hut', r.a], ['hemd', r.b], ...(r.frage === 'drei' ? [['schuh', r.c]] : [])], x = (s) => (spalten.length === 3 ? 52 + s * 100 : 86 + s * 140);
  return [spalten.slice(1).map(([, n], s) => Array.from({ length: n }, (_, j) => linie([x(s) + 20, spalte(spalten[s][1], 0)], [x(s + 1) - 20, spalte(n, j)], ''))), spalten.map(([art, n], s) => Array.from({ length: n }, (_, i) => ding(art, i, x(s), spalte(n, i), 38)))];
}
function tabelle(r) {
  const jeder = r.frage === 'jeder', zeilen = r.a, spalten = jeder ? r.a : r.b, k = Math.min(44, 190 / (zeilen + 1), 260 / (spalten + 1)), x0 = MITTE - ((spalten + 1) * k) / 2, y0 = 122 - ((zeilen + 1) * k) / 2, zelle = (i, j) => [x0 + (j + 1.5) * k, y0 + (i + 1.5) * k];
  const kopf = (art, nr, x, y) => (jeder ? gesicht(nr, x, y, k * 0.34) : ding(art, nr, x, y, k * 0.76));
  // Niemand gibt sich selbst die Hand, und jedes Paar steht nur einmal da: Der Rest der Tabelle ist grau.
  return [Array.from({ length: zeilen }, (_, i) => [kopf('hut', i, x0 + k / 2, y0 + (i + 1.5) * k), Array.from({ length: spalten }, (_, j) => { const [x, y] = zelle(i, j); return svg('rect', { class: `kombikarte ${jeder && j <= i ? 'aus' : ''}`, x: x - k / 2 + 1.5, y: y - k / 2 + 1.5, width: k - 3, height: k - 3, rx: 5 }); })]),
    Array.from({ length: spalten }, (_, j) => kopf('hemd', j, x0 + (j + 1.5) * k, y0 + k / 2))];
}

function kombiBild(r) {
  const w = wesen(298, 20), bild = svg('g', { class: 'bild' });
  const ruhe = () => bild.replaceChildren(...(r.bild === 'tabelle' ? tabelle(r) : baum(r)).flat(Infinity).filter(Boolean));
  ruhe();
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, kleinesWesen(w)),
    async spiele(erg) {
      // Alle Möglichkeiten liegen geordnet da, so viele, wie gezählt wurden. Fehlende sind rot gestrichelt und leer.
      const a = erg.antwort, teile = [karten(r, a, erg.richtig), zuViel(a - loesung(r), 60, 4), erg.richtig && svg('text', { class: 'marke gutzahl', x: 150, y: 234 }, `${rechnung(r)} = ${a}`)].flat(Infinity).filter(Boolean);
      if (!erg.richtig) return zeigeFalsch(bild, w, teile);
      bild.replaceChildren(...teile);
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { ruhe(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Hüte und Hemden dazunehmen ----------
const reglerBild = (art, schritt) => svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' }, ding(art, art === 'hut' ? 0 : 1, 12, 12, 22), svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(298, 20), a = el('b', { class: 'blauzahl' }, ''), b = el('b', { class: 'gelbzahl' }, ''), c = el('b', { class: 'gutzahl' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['a', -1, '⌂−'], ['a', 1, '⌂+'], ['b', -1, '⊓−'], ['b', 1, '⊓+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was === 'a' ? 'hut' : 'hemd', schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    const r = { frage: 'paare', ...lage, c: 1 };
    bild.replaceChildren(...karten(r, loesung(r), false).flat(Infinity));
    a.textContent = String(lage.a); b.textContent = String(lage.b); c.textContent = String(loesung(r));
    for (const x of regler) x.knopf.disabled = lage[x.was] === VON_BIS[x.was].at(x.schritt < 0 ? 0 : 1);
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const k = `${lage.a}|${lage.b}`;
    if (zaehlt(lage) && !gesehen.has(k)) {
      gesehen.add(k);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung kommazeile' }, a, el('span', {}, '×'), b, el('span', {}, '='), c),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, kleinesWesen(w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)), el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('a', 1));
  }
}

// Die Zeichen in der Zeile. „Reihe“: drei Kugeln und ein Pfeil, der sie tauscht. „Hand“: zwei, die sich verbinden.
const ZEILENBILD = {
  hut: () => kleinBild(ding('hut', 0, 24, 24, 42)), hemd: () => kleinBild(ding('hemd', 1, 24, 24, 42)), schuh: () => kleinBild(ding('schuh', 2, 24, 24, 40)), wesen: () => kleinBild(gesicht(1, 24, 24, 18)),
  reihe: () => kleinBild([0, 1, 2].map((i) => ding('kugel', i, 9 + i * 15, 33, 15)), svg('path', { class: 'pfeil', d: 'M9 21Q24 2 39 21M32 19L39 21L40 13M16 19L9 21L8 13' })),
  hand: () => kleinBild(linie([12, 24], [36, 24], 'fest'), gesicht(0, 11, 24, 10), gesicht(1, 37, 24, 10)),
};
export const ort = { id: 'kombi', logik, ziffern: 2, zeilenart: 'artenzeile', zeigeSpielen, bild: kombiBild, knopf: () => null, stueck: (t) => ZEILENBILD[t.ding]() };
