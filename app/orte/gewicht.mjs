// Forest of Numbers, Ort „Liter und Kilogramm“ (Entscheidung 77): seine Bilder und sein freies Spiel.
// Bild 1 sind Krüge, in jeden passt genau ein Liter, am Rand steht ein Strich für je 100 ml. Bild 2 ist eine Waage mit
// Gewichten von 1 kg und Blöcken von 100 g: Zehn Blöcke sind so hoch und so schwer wie ein Kilogramm.
// Was ein Rätsel ist, steht in src/orte/gewicht.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/gewicht.mjs';

const { ANFANG, WERTE_FUER_WEITER, aendere, zaehlt, KLEIN } = logik;
const [L] = Object.keys(KLEIN), ML = KLEIN[L];
const SICHT = '40 8 240 236', MITTE = 160;

// ---------- Krüge ----------
const BREIT = 40, LUECKE = 8, UNTEN = 218, HOCH = 130;
const krugX = (j, viele) => MITTE - (viele * (BREIT + LUECKE) - LUECKE) / 2 + j * (BREIT + LUECKE);
// Ein leerer Krug mit seinen Strichen. Beim ersten stehen die Zahlen links daneben.
function krug(j, viele, zahlen, klasse = '') {
  const x = krugX(j, viele), y = (ml) => UNTEN - (ml * HOCH) / 1000;
  return [svg('path', { class: `krug ${klasse}`, d: `M${x} ${y(1000) - 10}V${UNTEN}H${x + BREIT}V${y(1000) - 10}` }),
    Array.from({ length: 10 }, (_, i) => (i + 1) * 100).map((ml) => svg('line', { class: 'krugstrich', x1: x, x2: x + (ml % 500 ? 8 : 15), y1: y(ml), y2: y(ml) })),
    zahlen && [500, 1000].map((ml) => svg('text', { class: 'marke klein krugzahl', x: x - 4, y: y(ml) + 4 }, String(ml)))];
}
// Wasser von einer Menge bis zu einer anderen, über alle Krüge hinweg
function wasser(von, bis, viele, klasse) {
  return Array.from({ length: Math.ceil(bis / 1000) }, (_, j) => {
    const a = Math.max(von, j * 1000) - j * 1000, b = Math.min(bis, (j + 1) * 1000) - j * 1000;
    return b > a && svg('rect', { class: `wasser ${klasse}`, x: krugX(j, viele) + 1.5, y: UNTEN - (b * HOCH) / 1000, width: BREIT - 3, height: ((b - a) * HOCH) / 1000 });
  });
}
// Vier Krüge haben Platz. Mehr passt nicht ins Bild.
const IM_BILD = 4000;

function krugBild(r) {
  const w = wesen(MITTE, 30), unter = svg('g'), neu = svg('g'), viele = r.frage === 'voll' ? 1 : r.a + 1;
  const da = 1000 * r.a + r.b, ganz = r.frage === 'voll' ? 1000 : da, fuss = r.frage === 'klein' ? 0 : r.frage === 'gross' ? 1000 * r.a : r.b;
  const ruhe = () => unter.replaceChildren(...wasser(0, da, viele, 'da').filter(Boolean));
  ruhe();
  const fest = Array.from({ length: viele }, (_, j) => krug(j, viele, j === 0));
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, unter, neu, fest), w),
    async spiele(erg) {
      const bis = Math.min(IM_BILD, fuss + erg.antwort);
      if (!erg.richtig) {
        // So viel, wie die Antwort sagt, ist rot. Was fehlt, ist gestrichelt. Was zu viel ist, braucht noch einen Krug.
        unter.replaceChildren(...wasser(0, fuss, viele, 'da').filter(Boolean));
        return zeigeFalsch(neu, w, [wasser(fuss, bis, viele, 'schlecht'), bis < ganz && wasser(bis, ganz, viele, 'fehlt'),
          Array.from({ length: Math.max(0, Math.ceil(bis / 1000) - viele) }, (_, i) => krug(viele + i, viele, false, 'schlecht'))].flat(Infinity));
      }
      const schild = (j, text) => svg('text', { class: 'marke gutzahl', x: krugX(j, viele) + BREIT / 2, y: UNTEN - HOCH - 18 }, text);
      neu.replaceChildren(...[wasser(fuss, bis, viele, 'gut'), r.frage === 'voll' ? schild(0, `1 ${L}`) : [Array.from({ length: r.a }, (_, j) => schild(j, '1000')), schild(r.a, String(r.b))]].flat(Infinity).filter(Boolean));
      bewege(w, 'hopp');
      await warte(1400);
    },
    leere() { neu.replaceChildren(); ruhe(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Die Waage ----------
const SAEULE = 22, BODEN = 194, KG = 100;
// Gewichte und Blöcke nebeneinander auf einer Schale. kg: so viele Gewichte. teile: [Gramm, Klasse], übereinander.
function ladung(mitte, kg, teile) {
  const summe = teile.reduce((s, [g]) => s + g, 0), spalten = kg + Math.ceil(summe / 1000);
  const x = (j) => mitte - (spalten * (SAEULE + 2) - 2) / 2 + j * (SAEULE + 2);
  let unten = 0;
  return [Array.from({ length: kg }, (_, j) => [svg('rect', { class: 'kilo', x: x(j), y: BODEN - KG, width: SAEULE, height: KG, rx: 4 }),
    svg('text', { class: 'marke klein hell', x: x(j) + SAEULE / 2, y: BODEN - KG / 2 - 2 }, '1'), svg('text', { class: 'marke klein hell', x: x(j) + SAEULE / 2, y: BODEN - KG / 2 + 12 }, 'kg')]),
  teile.map(([g, klasse]) => {
    const bloecke = [];
    for (let von = unten; von < unten + g;) {
      const bis = Math.min((Math.floor(von / 100) + 1) * 100, unten + g), j = Math.floor(von / 1000);
      bloecke.push(svg('rect', { class: `baustein ${klasse}`, x: x(kg + j), y: BODEN - ((bis - j * 1000) * KG) / 1000, width: SAEULE, height: ((bis - von) * KG) / 1000 }));
      von = bis;
    }
    unten += g;
    return bloecke;
  })].flat(Infinity);
}

function waageBild(r) {
  const w = wesen(MITTE, 30), arm = svg('g'), da = 1000 * r.a + r.b;
  // Wie die Waage mit der Antwort aussieht: links und rechts je [kg, Blöcke]
  const seiten = (antwort, klasse) => (r.frage === 'klein' ? [[r.a, [[r.b, 'blau']]], [0, [[antwort, klasse]]]]
    : r.frage === 'gross' ? [[0, [[da, 'blau']]], [r.a, [[antwort, klasse]]]] : [[0, [[r.b, 'blau'], [antwort, klasse]]], [1, []]]);
  function male(antwort, klasse) {
    const [l, re] = seiten(Math.min(antwort, IM_BILD), klasse), schwer = ([kg, teile]) => 1000 * kg + teile.reduce((s, [g]) => s + g, 0);
    const kipp = Math.sign(schwer(re) - schwer(l)) * 10, schale = (x, dy, inhalt) => svg('g', { transform: `translate(0 ${dy})` }, svg('line', { class: 'schale', x1: x - 48, x2: x + 48, y1: BODEN + 2, y2: BODEN + 2 }), svg('line', { class: 'waagearm', x1: x, x2: x, y1: BODEN + 3, y2: 210 }), inhalt);
    arm.replaceChildren(svg('line', { class: 'waagearm', x1: 100, x2: 220, y1: 210 - kipp, y2: 210 + kipp }), schale(100, -kipp, ladung(100, ...l)), schale(220, kipp, ladung(220, ...re)));
  }
  male(0, '');
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, svg('path', { class: 'waagefuss', d: `M${MITTE} 210L${MITTE - 14} 236H${MITTE + 14}Z` }), arm,
      // Was ein Block wiegt
      svg('rect', { class: 'baustein blau', x: 50, y: 24, width: SAEULE, height: KG / 10 }), svg('text', { class: 'marke klein blockzahl', x: 76, y: 33 }, '100 g')), w),
    async spiele(erg) {
      male(erg.antwort, erg.richtig ? 'gruen' : 'rot');
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1400 : 1800);
    },
    leere() { male(0, ''); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: einen Becher oder einen ganzen Krug dazugießen ----------
function reglerBild(schritt) {
  const gross = Math.abs(schritt) === 1000;
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' }, svg('path', { class: 'becher', d: gross ? 'M4 2V22H20V2' : 'M7 14V22H15V14' }), svg('rect', { class: 'wasser da', x: gross ? 5.5 : 8.5, y: gross ? 5 : 16, width: gross ? 13 : 5, height: gross ? 15.5 : 4.5 }),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let ml = ANFANG, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 30);
  const alle = el('b', {}, ''), l = el('b', { class: 'blauzahl' }, ''), rest = el('b', {}, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [-100, 100, -1000, 1000].map((schritt) => ({ schritt, knopf: el('button', { class: 'neben', 'aria-label': `${schritt > 0 ? '+' : '−'}${Math.abs(schritt)}`, onclick: () => tipp(schritt) }, reglerBild(schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    bild.replaceChildren(...[wasser(0, ml, 3, 'da'), Array.from({ length: 3 }, (_, j) => krug(j, 3, j === 0))].flat(Infinity).filter(Boolean));
    alle.textContent = String(ml); l.textContent = String(Math.floor(ml / 1000)); rest.textContent = String(ml % 1000);
    for (const x of regler) x.knopf.disabled = aendere(ml, x.schritt) === ml;
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    const vorher = Math.floor(ml / 1000);
    ml = aendere(ml, schritt);
    male();
    // Ein Krug ist voll: ein Liter mehr
    if (Math.floor(ml / 1000) > vorher) bewege(w, 'hopp');
    if (zaehlt(ml) && !gesehen.has(ml)) {
      gesehen.add(ml);
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung kommazeile schmal einheiten' }, alle, el('span', {}, ML), el('span', {}, '='), l, el('span', {}, L), rest, el('span', {}, ML)),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(100));
  }
}

export const ort = { id: 'gewicht', logik, ziffern: 4, zeilenart: 'einheiten', zeigeSpielen, bild: (r) => (r.bild === 'waage' ? waageBild(r) : krugBild(r)), knopf: () => null };
