// Forest of Numbers, Ort „Fläche“ (Entscheidung 22): seine Bilder und sein freies Spiel.
// Bild 1 ist das Gitter: Jedes Quadrat der Form ist zu sehen. Bild 2 ist der Umriss: nur der Rand, an zwei Seiten
// steht ihre Länge. Was ein Rätsel ist, steht in src/orte/flaeche.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zuViel } from '../basis.mjs';
import * as logik from '../../src/orte/flaeche.mjs';

const { HOCH_MAX, RECHTECKE_FUER_WEITER, aendere, zaehlt, quadrate } = logik;
const SICHT = '40 8 240 236', MITTE = 160, KANTE = 22, UNTEN = 214;

// Die Form steht unten in der Mitte und wächst nach oben. Spalte x von links, Reihe y von unten, beide ab 0.
const links = (w) => MITTE - (w * KANTE) / 2;
const ecke = (w, x, y) => ({ x: links(w) + x * KANTE, y: UNTEN - (y + 1) * KANTE });
const quadrat = (w, x, y, klasse) => svg('rect', { class: `quadrat ${klasse}`, x: ecke(w, x, y).x + 1, y: ecke(w, x, y).y + 1, width: KANTE - 2, height: KANTE - 2, rx: 3 });
const nummer = (w, x, y, n, klasse = '') => svg('text', { class: `quadratzahl ${klasse}`, x: ecke(w, x, y).x + KANTE / 2, y: ecke(w, x, y).y + KANTE / 2 + 3.5 }, String(n));
// Die Felder einer Form, Reihe für Reihe von unten. Oben rechts kann eine Ecke fehlen.
function felder(r) {
  const liste = [];
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (!(r.ecke && x >= r.w - r.ecke.w && y >= r.h - r.ecke.h)) liste.push({ x, y });
  return liste;
}
// Der Rand eines Rechtecks mit den Längen von zwei Seiten. hoehe false: Die Höhe ist gesucht, dort steht ein leeres
// Feld. flaeche: Im Rechteck steht seine Fläche. leer: nur der Rand, damit Quadrate darunter zu sehen bleiben.
function umriss(w, h, { hoehe = true, flaeche = false, leer = false } = {}) {
  const x = links(w), y = UNTEN - h * KANTE;
  return [svg('rect', { class: leer ? 'umriss leer' : 'umriss', x, y, width: w * KANTE, height: h * KANTE, rx: 3 }),
    svg('text', { class: 'seitenzahl', x: MITTE, y: UNTEN + 17 }, String(w)),
    hoehe ? svg('text', { class: 'seitenzahl', x: x - 11, y: y + (h * KANTE) / 2 + 5 }, String(h)) : svg('rect', { class: 'seitenfeld', x: x - 21, y: y + (h * KANTE) / 2 - 9, width: 16, height: 18, rx: 4 }),
    flaeche && svg('text', { class: 'flaechenzahl', x: MITTE, y: y + (h * KANTE) / 2 + 6 }, String(w * h))];
}

// aussehen: Im Abenteuer ist das Gitter ein Beet, und jedes Quadrat bekommt eine Blume (Entscheidung 89).
export function flaecheBild(r, aussehen = {}) {
  const zeichne = aussehen.quadrat ? (b, x, y, klasse) => aussehen.quadrat({ ...ecke(b, x, y), kante: KANTE, klasse, i: y * b + x }) : quadrat;
  const w = wesen(MITTE, 34), bild = svg('g', { class: 'bild' }), alle = felder(r);
  const ruhe = () => (r.bild === 'gitter' ? alle.map((f) => zeichne(r.w, f.x, f.y, 'da'))
    : umriss(r.w, r.h, { hoehe: r.frage !== 'seite', flaeche: r.frage === 'seite' }));
  const male = (teile) => bild.replaceChildren(...teile.flat(3).filter(Boolean));
  male(ruhe());
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.w}×${r.h}` }, bild, w),
    async spiele(erg) {
      const art = erg.richtig ? 'gut' : 'schlecht', a = erg.antwort;
      if (r.frage === 'seite') {
        // Das Bild baut das Rechteck so hoch, wie die Antwort sagt. Der richtige Umriss bleibt stehen.
        const hoch = Math.min(a, HOCH_MAX);
        male([Array.from({ length: hoch * r.w }, (_, i) => zeichne(r.w, i % r.w, Math.floor(i / r.w), art)), umriss(r.w, r.h, { hoehe: erg.richtig, leer: true }),
          svg('text', { class: `flaechenzahl ${art}`, x: MITTE, y: 74 }, String(r.w * a))]);
      } else {
        // Das Bild zählt die Quadrate ab, so weit die Antwort reicht. Was fehlt, bleibt leer und rot gestrichelt.
        male([alle.map((f, i) => zeichne(r.w, f.x, f.y, i < a ? art : 'loch')), alle.map((f, i) => (i < a && a <= alle.length ? nummer(r.w, f.x, f.y, i + 1, 'hell') : null)),
          // Was zu viel ist, steht als leere Kästchen darüber. Dann fehlen auch die Nummern: Die letzte wäre die Lösung.
          zuViel(a - alle.length, MITTE, 62)]);
      }
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 1800);
    },
    leere() { male(ruhe()); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: ein Rechteck aus Quadraten breiter und höher machen ----------
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'w' ? svg('path', { class: 'pfeil', d: 'M3 12H21M7 8L3 12L7 16M17 8L21 12L17 16' }) : svg('path', { class: 'pfeil', d: 'M12 3V21M8 7L12 3L16 7M8 17L12 21L16 17' }),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { w: 2, h: 1 }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 34);
  const zahlW = el('b', {}, ''), zahlH = el('b', {}, ''), zahlN = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(RECHTECKE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['w', -1, '↔−'], ['w', 1, '↔+'], ['h', -1, '↕−'], ['h', 1, '↕+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(3).knopf;
  function male() {
    const form = { ...lage, ecke: null };
    bild.replaceChildren(...felder(form).map((f) => quadrat(lage.w, f.x, f.y, 'da')), ...felder(form).map((f, i) => nummer(lage.w, f.x, f.y, i + 1, 'hell')));
    zahlW.textContent = String(lage.w); zahlH.textContent = String(lage.h); zahlN.textContent = String(quadrate(form));
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt)[x.was] === lage[x.was];
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    if (zaehlt(lage) && !gesehen.has(`${lage.w}×${lage.h}`)) {
      gesehen.add(`${lage.w}×${lage.h}`);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, RECHTECKE_FUER_WEITER));
      if (gesehen.size >= RECHTECKE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, zahlW, el('span', {}, '×'), zahlH, el('span', {}, '='), zahlN),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('h', 1));
  }
}

export const ort = { id: 'flaeche', logik, ziffern: 2, zeigeSpielen, bild: (r) => flaecheBild(r), knopf: () => null };
