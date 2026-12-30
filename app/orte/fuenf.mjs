// Forest of Numbers, Ort „Die Kraft der Fünf“ (Entscheidung 42): seine Bilder und sein freies Spiel.
// Bild 1 ist die Perlenkette: zehn Perlen, fünf blaue und fünf gelbe. Die gezählten sind nach links geschoben, die
// anderen warten rechts hinter einer Lücke. Bild 2 sind zwei Würfel: einer zeigt die Fünf, der andere den Rest.
// Was ein Rätsel ist, steht in src/orte/fuenf.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch, roteKlammer } from '../basis.mjs';
import * as logik from '../../src/orte/fuenf.mjs';

const { FUENF, MAX, ANFANG, ZAHLEN_FUER_WEITER, rest, aendere, zaehlt, loesung } = logik;
const SICHT = '0 0 320 240', MITTE = 160, Y = 132, R = 10, WEITE = 21, LINKS = 34, RECHTS = 286;

// ---------- Die Perlenkette ----------
// Wo die Perle i (0 bis 9) liegt, wenn n Perlen nach links geschoben sind
const perleX = (i, n) => (i < n ? LINKS + i * WEITE : RECHTS - (MAX - 1 - i) * WEITE);
function kette() {
  const perlen = Array.from({ length: MAX }, (_, i) => svg('circle', { class: `perle ${i < FUENF ? 'blau' : 'gelb'}`, cy: Y, r: R }));
  const g = svg('g', {}, svg('line', { class: 'schnur', x1: LINKS - 20, x2: RECHTS + 20, y1: Y, y2: Y }), perlen);
  const setze = (n) => perlen.forEach((p, i) => { p.setAttribute('cx', perleX(i, n)); p.classList.remove('blass'); });
  return { g, perlen, setze };
}
// Die Zahl unter einer Gruppe Perlen: von Perle a bis Perle b (einschließlich)
const unter = (a, b, n, text, klasse) => svg('text', { class: `marke gross ${klasse}`, x: (perleX(a, n) + perleX(b, n)) / 2, y: Y + 44 }, text);
// Die Fünf und der Rest mit ihren Zahlen, darüber die ganze Zahl
const zahlen = (n) => [unter(0, Math.min(n, FUENF) - 1, n, String(Math.min(n, FUENF)), 'start'), ...(n > FUENF ? [unter(FUENF, n - 1, n, String(rest(n)), 'gelbzahl')] : [])];

function perlenBild(r) {
  const k = kette(), w = wesen(MITTE, 62), neu = svg('g');
  k.setze(r.n);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': String(r.n) }, svg('g', { class: 'bild' }, k.g, neu), w),
    async spiele(erg) {
      if (!erg.richtig) {
        // Die rote Klammer reicht über so viele Perlen, wie die Antwort sagt: über alle, über den Rest oder über die, die weggehen.
        const a = erg.antwort, ab = r.frage === 'anzahl' || r.frage === 'summe' ? 0 : r.frage === 'bleibt' ? Math.max(0, r.n - a) : FUENF, px = (i) => LINKS + i * WEITE;
        if (r.frage === 'weg') k.perlen.slice(0, FUENF).forEach((p) => p.classList.add('blass'));
        if (r.frage === 'bleibt') k.perlen.slice(ab, r.n).forEach((p) => p.classList.add('blass'));
        return zeigeFalsch(neu, w, roteKlammer(px(ab) - R, Math.max(px(ab), Math.min(px(ab + a - 1), RECHTS)) + R, Y + 18, a));
      }
      // Unter den Perlen stehen die Fünf und der Rest. Beim Wegnehmen verblasst, was weggeht.
      neu.replaceChildren(...zahlen(r.n));
      if (r.frage === 'weg') k.perlen.slice(0, FUENF).forEach((p) => p.classList.add('blass'));
      if (r.frage === 'bleibt') k.perlen.slice(FUENF, r.n).forEach((p) => p.classList.add('blass'));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); k.setze(r.n); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Zwei Würfel ----------
const AUGEN = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]] };
const wuerfel = (x, y, n, farbe) => svg('g', {}, svg('rect', { class: 'wuerfelfeld', x: x - 40, y: y - 40, width: 80, height: 80, rx: 14 }),
  AUGEN[n].map(([dx, dy]) => svg('circle', { class: `perle ${farbe}`, cx: x + dx * 22, cy: y + dy * 22, r: 9 })));
function wuerfelBild(r) {
  const w = wesen(MITTE, 44), neu = svg('g'), YW = 130, XA = 104, XB = 216;
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': String(r.n) }, svg('g', { class: 'bild' }, wuerfel(XA, YW, FUENF, 'blau'), wuerfel(XB, YW, rest(r.n), 'gelb'), neu), w),
    async spiele(erg) {
      // Falsch: Die Klammer mit der Antwort steht unter dem, was gefragt ist, unter beiden Würfeln oder unter dem gelben.
      if (!erg.richtig) return zeigeFalsch(neu, w, r.frage === 'anzahl' || r.frage === 'summe' ? roteKlammer(XA - 40, XB + 40, YW + 48, erg.antwort) : roteKlammer(XB - 40, XB + 40, YW + 48, erg.antwort));
      neu.replaceChildren(svg('text', { class: 'marke gross start', x: XA, y: YW + 70 }, String(FUENF)), svg('text', { class: 'marke gross gelbzahl', x: XB, y: YW + 70 }, String(rest(r.n))));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Perlen schieben ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let n = ANFANG, getippt = false;
  const gesehen = new Set(), k = kette(), unten = svg('g'), w = wesen(MITTE, 62);
  const zahl = el('b', { class: 'gesamt' }, ''), teile = el('span', {}, '');
  const ziel = ziele(ZAHLEN_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [-1, 1].map((schritt) => ({ schritt, knopf: el('button', { class: 'neben schritt-knopf', 'aria-label': schritt > 0 ? '+1' : '−1', onclick: () => tipp(schritt) }, schritt > 0 ? '+1' : '−1') }));
  const lockt = regler.at(1).knopf;
  function male() {
    k.setze(n);
    unten.replaceChildren(...(n > 0 ? zahlen(n) : []));
    zahl.textContent = String(n);
    teile.textContent = n > FUENF ? `= ${FUENF} + ${rest(n)}` : '';
    for (const x of regler) x.knopf.disabled = aendere(n, x.schritt) === n;
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    n = aendere(n, schritt);
    male();
    if (zaehlt(n) && !gesehen.has(n)) {
      gesehen.add(n);
      bewege(w, 'hopp');
      ziel.setze(gesehen.size);
      if (gesehen.size >= ZAHLEN_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, zahl, teile),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, k.g, unten, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = { id: 'fuenf', logik, ziffern: 2, zeigeSpielen, bild: (r) => (r.bild === 'wuerfel' ? wuerfelBild(r) : perlenBild(r)), knopf: () => null };
