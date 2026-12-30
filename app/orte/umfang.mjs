// Forest of Numbers, Ort „Umfang“ (Entscheidung 27): seine Bilder und sein freies Spiel.
// Bild 1 ist das Gitter: Jedes Quadrat der Form ist zu sehen, außen herum liegt der Weg in Schritten. Bild 2 ist der
// Umriss: nur der Rand, an den Seiten steht ihre Länge. Was ein Rätsel ist, steht in src/orte/umfang.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zuViel } from '../basis.mjs';
import * as logik from '../../src/orte/umfang.mjs';

const { HOCH_MAX, RECHTECKE_FUER_WEITER, aendere, zaehlt, umfang, rand } = logik;
const SICHT = '40 8 240 236', MITTE = 160, KANTE = 22, UNTEN = 206;

// Die Form steht unten in der Mitte und wächst nach oben. Spalte x von links, Reihe y von unten, beide ab 0.
const links = (w) => MITTE - (w * KANTE) / 2;
const ort = (w, x, y) => ({ x: links(w) + x * KANTE, y: UNTEN - y * KANTE });
const quadrat = (w, x, y) => svg('rect', { class: 'quadrat da blass', x: ort(w, x, y).x + 1, y: ort(w, x, y + 1).y + 1, width: KANTE - 2, height: KANTE - 2, rx: 3 });
function felder(r) {
  const liste = [];
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (!(r.ecke && x >= r.w - r.ecke.w && y >= r.h - r.ecke.h)) liste.push({ x, y });
  return liste;
}
// Ein Schritt des Weges außen herum als Strich. Die Zahl dazu steht außen neben dem Strich.
function schritt(w, s, klasse) {
  const a = ort(w, s.x, s.y), b = ort(w, s.x + s.dx, s.y + s.dy), kurz = 2.5;
  return svg('line', { class: `kante ${klasse}`, x1: a.x + s.dx * kurz, y1: a.y - s.dy * kurz, x2: b.x - s.dx * kurz, y2: b.y + s.dy * kurz });
}
function schrittzahl(w, weg, s, n, klasse) {
  const a = ort(w, s.x, s.y), b = ort(w, s.x + s.dx, s.y + s.dy);
  // An einer Ecke nach innen kämen sich die Zahlen zweier Schritte zu nahe: Sie rücken von der Ecke weg.
  const vor = weg[(n - 2 + weg.length) % weg.length], nach = weg[n % weg.length], innen = (p, q) => (p.dx * q.dy - p.dy * q.dx) < 0;
  const rueck = (innen(s, nach) ? -6 : 0) + (innen(vor, s) ? 6 : 0);
  return svg('text', { class: `kantenzahl ${klasse}`, x: (a.x + b.x) / 2 + s.dy * 10 + s.dx * rueck, y: (a.y + b.y) / 2 + s.dx * 10 + 3.5 - s.dy * rueck }, String(n));
}
// Die Längen an den Seiten eines Rechtecks. hoehe false: Die Höhe ist gesucht, links und rechts steht ein leeres Feld.
function seiten(w, h, hoehe = true, zahl = h) {
  const x = links(w), y = UNTEN - h * KANTE, mitte = y + (h * KANTE) / 2;
  const hoch = (px) => (hoehe ? svg('text', { class: 'seitenzahl', x: px, y: mitte + 5 }, String(zahl)) : svg('rect', { class: 'seitenfeld', x: px - 8, y: mitte - 9, width: 16, height: 18, rx: 4 }));
  return [svg('text', { class: 'seitenzahl', x: MITTE, y: UNTEN + 17 }, String(w)), svg('text', { class: 'seitenzahl', x: MITTE, y: y - 7 }, String(w)), hoch(x - 13), hoch(x + w * KANTE + 13)];
}
const flaeche = (w, h, klasse = '') => svg('rect', { class: `umriss ${klasse}`, x: links(w), y: UNTEN - h * KANTE, width: w * KANTE, height: h * KANTE, rx: 3 });

function umfangBild(r) {
  const w = wesen(MITTE, 34), bild = svg('g', { class: 'bild' }), weg = rand(r), gitter = r.bild === 'gitter';
  const grund = () => (gitter ? felder(r).map((f) => quadrat(r.w, f.x, f.y)) : [flaeche(r.w, r.h, 'ohnerand')]);
  const ruhe = () => [grund(), weg.map((s) => schritt(r.w, s, 'da')), gitter ? null : seiten(r.w, r.h, r.frage !== 'seite')];
  const male = (teile) => bild.replaceChildren(...teile.flat(3).filter(Boolean));
  male(ruhe());
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img' }, bild, w),
    async spiele(erg) {
      const meiner = laufNr(), art = erg.richtig ? 'gut' : 'schlecht', a = erg.antwort;
      if (r.frage === 'seite') {
        // Das Bild baut das Rechteck so hoch, wie die Antwort sagt, und zeigt dessen Umfang.
        const hoch = Math.max(1, Math.min(a, HOCH_MAX)), probe = { w: r.w, h: hoch, ecke: null };
        male([erg.richtig ? null : flaeche(r.w, r.h, 'leer blass'), flaeche(r.w, hoch, 'ohnerand'), rand(probe).map((s) => schritt(r.w, s, art)), seiten(r.w, hoch, true, a),
          svg('text', { class: `flaechenzahl ${art}`, x: MITTE + 44, y: 40 }, String(2 * (r.w + a)))]);
      } else {
        // Ist die Antwort zu groß, fehlen die Nummern: Die letzte wäre die Lösung.
        const zahlen = (bis) => (a > weg.length ? [] : weg.slice(0, bis).map((s, i) => schrittzahl(r.w, weg, s, i + 1, art)));
        // Das Bild zählt die Schritte außen herum ab, so weit die Antwort reicht. Was fehlt, bleibt rot gestrichelt.
        for (let n = 1; n <= Math.min(a, weg.length); n++) {
          male([grund(), weg.map((s, i) => schritt(r.w, s, i < n ? art : 'da')), zahlen(n)]);
          await warte(60);
          if (meiner !== laufNr()) return;
        }
        male([grund(), weg.map((s, i) => schritt(r.w, s, i < a ? art : 'loch')), zahlen(a),
          // Was zu viel ist, steht als leere Kästchen daneben, ohne Zahl.
          zuViel(a - weg.length, MITTE + 72, 24)]);
      }
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 1800);
    },
    leere() { male(ruhe()); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: ein Rechteck breiter und höher machen, der Weg außen herum zählt mit ----------
function reglerBild(was, plus) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'w' ? svg('path', { class: 'pfeil', d: 'M3 12H21M7 8L3 12L7 16M17 8L21 12L17 16' }) : svg('path', { class: 'pfeil', d: 'M12 3V21M8 7L12 3L16 7M8 17L12 21L16 17' }),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), plus && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { w: 2, h: 1 }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 34);
  const zahlen = ['w', 'h', 'w', 'h'].map((was) => ({ was, e: el('b', {}, '') })), zahlN = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(RECHTECKE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['w', -1, '↔−'], ['w', 1, '↔+'], ['h', -1, '↕−'], ['h', 1, '↕+']].map(([was, s, name]) =>
    ({ was, s, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, s) }, reglerBild(was, s > 0)) }));
  const lockt = regler.at(3).knopf;
  function male() {
    const form = { ...lage, ecke: null }, weg = rand(form);
    bild.replaceChildren(...felder(form).map((f) => quadrat(lage.w, f.x, f.y)), ...weg.map((s) => schritt(lage.w, s, 'da')), ...weg.map((s, i) => schrittzahl(lage.w, weg, s, i + 1, '')));
    for (const z of zahlen) z.e.textContent = String(lage[z.was]);
    zahlN.textContent = String(umfang(form));
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.s)[x.was] === lage[x.was];
  }
  function tipp(was, s) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, s);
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
  const plus = () => el('span', {}, '+');
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung eng' }, zahlen[0].e, plus(), zahlen[1].e, plus(), zahlen[2].e, plus(), zahlen[3].e, el('span', {}, '='), zahlN),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('h', 1));
  }
}

const seite = { id: 'umfang', logik, ziffern: 2, zeigeSpielen, bild: umfangBild, knopf: () => null };
export { seite as ort };
