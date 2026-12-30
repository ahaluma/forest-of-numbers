// Forest of Numbers, Ort „Fläche vom Dreieck“ (Entscheidung 80): seine Bilder und sein freies Spiel.
// Bild 1 ist das Dreieck in seinem Rechteck aus Kästchen, die Höhe ist gestrichelt. Bild 2 sind zwei gleiche Dreiecke,
// das zweite umgedreht: Zusammen sind sie doppelt so groß.
// Was ein Rätsel ist, steht in src/orte/dreieck.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch, zuViel } from '../basis.mjs';
import { punktText } from '../formen.mjs';
import * as logik from '../../src/orte/dreieck.mjs';

const { ANFANG, WERTE_FUER_WEITER, aendere, zaehlt, flaeche } = logik;
const SICHT = '40 8 240 236', MITTE = 160, UNTEN = 216, HOCH = 150;

// Wie groß ein Kästchen ist und wo das Bild steht. weit: so viele Kästchen breit ist es.
function mass(weit, h) {
  const k = Math.min(20, 200 / weit, HOCH / h), x0 = MITTE + 6 - (weit * k) / 2;
  return { k, o: (x, y) => [x0 + x * k, UNTEN - y * k] };
}
const vieleck = (m, ps, klasse) => svg('polygon', { class: klasse, points: punktText(ps.map(([x, y]) => m.o(x, y))) });
const dreieck = (m, { g, h, p }, klasse) => vieleck(m, [[0, 0], [g, 0], [p, h]], klasse);
const kaestchen = (m, x, y, klasse) => { const [px, py] = m.o(x, y + 1); return svg('rect', { class: `quadrat ${klasse}`, x: px + 0.5, y: py + 0.5, width: m.k - 1, height: m.k - 1, rx: 2 }); };
const gitter = (m, { g, h }, klasse) => Array.from({ length: g * h }, (_, i) => kaestchen(m, i % g, Math.floor(i / g), klasse(i)));
const hoehe = (m, { h, p }) => { const [x1, y1] = m.o(p, 0), [x2, y2] = m.o(p, h); return svg('line', { class: 'messlinie', x1, y1, x2, y2 }); };
// Die Längen: unten die Seite, links die Höhe. Ist sie gesucht, steht dort ein leeres Feld.
function laengen(m, { g, h }, offen) {
  const [ux, uy] = m.o(g / 2, 0), [lx, ly] = m.o(0, h / 2);
  return [svg('text', { class: 'seitenzahl', x: ux, y: uy + 17 }, String(g)), offen ? svg('rect', { class: 'seitenfeld', x: lx - 24, y: ly - 9, width: 16, height: 18, rx: 4 }) : svg('text', { class: 'seitenzahl', x: lx - 13, y: ly + 5 }, String(h))];
}
const inhalt = (m, { g, h, p }, text, klasse = '') => { const [x, y] = m.o((g + p) / 3, h / 3); return svg('text', { class: `flaechenzahl umrandet ${klasse}`, x, y: y + 6 }, String(text)); };
// Dreieck und Rest: Links und rechts der Höhe ist der gelbe Rest genauso groß wie das Stück vom Dreieck daneben.
const mitRest = (m, r, klasse) => [vieleck(m, [[0, 0], [r.p, r.h], [0, r.h]], 'dreieckrest'), vieleck(m, [[r.g, 0], [r.g, r.h], [r.p, r.h]], 'dreieckrest'), dreieck(m, r, klasse), hoehe(m, r)];

function dreieckBild(r) {
  const w = wesen(MITTE, 30), bild = svg('g', { class: 'bild' }), sucht = r.frage === 'hoehe', doppelt = r.bild === 'doppelt';
  const m = mass(doppelt ? r.g + r.p : r.g, r.h), mG = mass(r.g, r.h);
  const male = (teile) => bild.replaceChildren(...teile.flat(Infinity).filter(Boolean));
  const kopie = (klasse) => vieleck(m, [[r.g, 0], [r.g + r.p, r.h], [r.p, r.h]], klasse);
  const ruhe = () => male([doppelt ? [kopie('dreieckrest'), dreieck(m, r, 'dreieckbild'), hoehe(m, r)] : [gitter(m, r, () => 'zart'), dreieck(m, r, 'dreieckbild'), hoehe(m, r)],
    laengen(m, r, sucht), sucht && inhalt(m, r, flaeche(r))]);
  ruhe();
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, w),
    async spiele(erg) {
      const a = erg.antwort;
      if (erg.richtig) male([doppelt ? [kopie('dreieckrest'), dreieck(m, r, 'dreieckbild gut'), hoehe(m, r)] : [gitter(m, r, () => 'zart'), mitRest(m, r, 'dreieckbild gut')], laengen(m, r, false), inhalt(m, r, flaeche(r), 'gut')]);
      else if (sucht) {
        // Ein rotes Dreieck, so hoch wie die Antwort. Daran steht, wie groß es ist.
        ruhe();
        const hoch = Math.min(a, HOCH / m.k), gross = (r.g * a) / 2, [x, y] = m.o(r.p, hoch);
        bild.append(dreieck(m, { ...r, h: hoch }, 'umriss leer schlecht'));
        if (Number.isInteger(gross) && gross !== r.h) bild.append(svg('text', { class: 'marke schlecht umrandet', x: Math.min(262, x + 16), y: Math.max(64, y + 4) }, String(gross)));
      } else {
        // So viele Kästchen, wie die Antwort sagt, sind rot. Wer das Halbieren vergisst, färbt das ganze Rechteck.
        male([gitter(mG, r, (i) => (i < a ? 'schlecht' : 'zart')), dreieck(mG, r, 'umriss leer'), laengen(mG, r, false), zuViel(a - r.g * r.h, MITTE, 56)]);
      }
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1400 : 1800);
    },
    leere() { ruhe(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: die Spitze verschieben, das Dreieck höher machen ----------
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' }, svg('path', { class: 'dreieckbild', d: was === 'p' ? (schritt < 0 ? 'M4 6L4 21H24Z' : 'M24 6L24 21H4Z') : 'M12 5L2 21H22Z' }),
    was === 'p' ? svg('path', { class: 'pfeil', d: schritt < 0 ? 'M42 12H30M35 7L30 12L35 17' : 'M30 12H42M37 7L42 12L37 17' })
      : [svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 })]);
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 30), h = el('b', {}, ''), f = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['p', -1, '←△'], ['p', 1, '△→'], ['h', -1, '△−'], ['h', 1, '△+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    const m = mass(lage.g, 7);
    bild.replaceChildren(...[gitter(m, lage, () => 'zart'), mitRest(m, lage, 'dreieckbild'), laengen(m, lage, false), inhalt(m, lage, flaeche(lage))].flat(Infinity));
    h.textContent = String(lage.h); f.textContent = String(flaeche(lage));
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt) === lage;
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const k = `${lage.h}|${lage.p}`;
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
    el('div', { class: 'zaehler rechnung kommazeile' }, el('b', {}, String(ANFANG.g)), el('span', {}, '×'), h, el('span', {}, '÷'), el('b', {}, '2'), el('span', {}, '='), f),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('p', 1));
  }
}

export const ort = { id: 'dreieck', logik, ziffern: 2, zeigeSpielen, bild: dreieckBild, knopf: () => null };
