// Forest of Numbers, Ort „Ergänzen zur 10“ (Entscheidung 2): seine Bilder und sein freies Spiel.
// Bild 1 ist das Zehnerfeld, Bild 2 die Brücke aus 10 Brettern. Was ein Rätsel ist, steht in src/orte/zehn.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/zehn.mjs';

const { ZIEL, VOLL_FUER_WEITER, leeresFeld, belegt, tippe } = logik;

// ---------- Bild 1: das Zehnerfeld ----------
const X0 = 30, Y0 = 84, Z = 52;
const ecke = (i) => ({ x: X0 + (i % 5) * Z, y: Y0 + Math.floor(i / 5) * Z });
const mitte = (i) => ({ cx: ecke(i).x + Z / 2, cy: ecke(i).y + Z / 2 });
const zellen = (attr = () => ({})) => Array.from({ length: ZIEL }, (_, i) => svg('rect', { class: 'zelle', ...ecke(i), width: Z, height: Z, ...attr(i) }));
const rahmenFeld = () => svg('rect', { class: 'rahmen', x: X0, y: Y0, width: 5 * Z, height: 2 * Z, rx: 6 });
const punkt = (i, klasse, verzug = 0) => svg('circle', { class: `punkt ${klasse}`, ...mitte(i), r: 19, style: `animation-delay:${verzug}s` });

function feldBild(da) {
  const w = wesen(160, 48), rahmen = rahmenFeld(), z = zellen(), neu = svg('g');
  const bild = svg('g', { class: 'bild' }, z, rahmen, Array.from({ length: da }, (_, i) => punkt(i, 'da')), neu);
  return {
    svg: svg('svg', { viewBox: '0 0 320 250', role: 'img', 'aria-label': `${da}` }, bild, w),
    async spiele(erg) {
      neu.replaceChildren(
        ...Array.from({ length: erg.gelegt }, (_, k) => punkt(da + k, 'dazu rein', k * 0.12)),
        ...Array.from({ length: erg.zuViel }, (_, k) => svg('circle', { class: 'punkt dazu fallen', cx: 56 + k * 44, cy: 218, r: 19 })));
      await warte(300 + erg.gelegt * 120);
      for (const leere of z.slice(da + erg.gelegt)) leere.classList.add('loch');
      if (erg.richtig) rahmen.classList.add('voll');
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1000);
    },
    leere() {
      neu.replaceChildren();
      for (const zelle of z) zelle.classList.remove('loch');
      rahmen.classList.remove('voll');
      w.classList.remove('hopp', 'nein');
    },
  };
}

// ---------- Bild 2: die Brücke aus 10 Brettern ----------
const BX = 40, BW = 24, BY = 150;
const brett = (i, klasse, verzug = 0) => svg('rect', { class: `brett ${klasse}`, x: BX + i * BW + 1, y: BY, width: BW - 2, height: 12, rx: 3, style: `animation-delay:${verzug}s` });

function brueckeBild(da) {
  const w = wesen(20, BY - 16), neu = svg('g');
  const bild = svg('g', { class: 'bild' },
    svg('rect', { class: 'wasser', x: 40, y: 172, width: 240, height: 78 }),
    svg('path', { class: 'welle', d: 'M40 186q10 -8 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0' }),
    svg('rect', { class: 'ufer', x: 0, y: BY, width: 40, height: 100 }), svg('rect', { class: 'ufer', x: 280, y: BY, width: 40, height: 100 }),
    // Die Lücken als gestrichelte Plätze, damit zu sehen ist, wo etwas hingehört
    Array.from({ length: ZIEL - da }, (_, k) => svg('rect', { class: 'zelle', x: BX + (da + k) * BW + 1, y: BY, width: BW - 2, height: 12, rx: 3, 'stroke-dasharray': '4 3', 'stroke-width': 1.5 })),
    Array.from({ length: da }, (_, i) => brett(i, 'da')), neu);
  const gehe = (x, y = 0) => { w.style.transform = `translate(${x - 20}px, ${y}px)`; };
  return {
    svg: svg('svg', { viewBox: '0 0 320 250', role: 'img', 'aria-label': `${da}` }, bild, w),
    async spiele(erg) {
      neu.replaceChildren(
        ...Array.from({ length: erg.gelegt }, (_, k) => brett(da + k, 'dazu rein', k * 0.12)),
        // Was zu viel ist, passt nicht hinein und liegt am anderen Ufer im Weg
        ...Array.from({ length: erg.zuViel }, (_, k) => svg('rect', { class: 'brett dazu rein', x: 284, y: BY - 14 - k * 14, width: 30, height: 12, rx: 3 })));
      await warte(300 + erg.gelegt * 120);
      w.classList.remove('sofort');
      const loch = BX + (da + erg.gelegt) * BW + BW / 2;
      gehe(erg.richtig ? 300 : erg.zuWenig ? loch : 262);
      await warte(950);
      if (erg.richtig) bewege(w, 'hopp');
      else if (erg.zuWenig) { w.classList.add('plumps'); gehe(loch, 70); }
      else bewege(w, 'nein');
      await warte(900);
    },
    leere() {
      neu.replaceChildren();
      w.classList.remove('hopp', 'nein', 'plumps');
      w.classList.add('sofort');
      w.style.transform = '';
    },
  };
}

// Ein Bündel zum Auswählen: so viele Punkte oder Bretter, in Reihen zu höchstens 5 (Kraft der Fünf)
function buendel(n, bild) {
  const reihen = n > 5 ? 2 : 1, breit = Math.min(n, 5) * 20, x0 = (104 - breit) / 2, y0 = (52 - reihen * 22) / 2;
  const teile = Array.from({ length: n }, (_, k) => {
    const x = x0 + (k % 5) * 20, y = y0 + Math.floor(k / 5) * 22;
    return bild === 'feld' ? svg('circle', { class: 'punkt dazu', cx: x + 10, cy: y + 11, r: 8.5 }) : svg('rect', { class: 'brett dazu', x: x + 1, y: y + 5, width: 18, height: 12, rx: 3 });
  });
  return svg('svg', { viewBox: '0 0 104 52', 'aria-hidden': 'true' }, teile);
}

// ---------- Freies Spiel im Zehnerfeld ----------
// erstesMal: Die Hand zeigt, dass man tippen kann. zurueck(): zum Ort. fertig(): Das Feld war oft genug voll.
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let feld = leeresFeld(), voll = 0, getippt = false;
  const w = wesen(160, 48), rahmen = rahmenFeld(), punkte = svg('g'), zahlVoll = el('b', {}, '0'), zahlFrei = el('b', {}, String(ZIEL));
  const ziel = ziele(VOLL_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const z = zellen((i) => ({ class: 'zelle tippbar lockt', onclick: () => tipp(i) }));
  function tipp(i) {
    const vorher = belegt(feld);
    feld = tippe(feld, i);
    if (!getippt) { getippt = true; for (const zelle of z) zelle.classList.remove('lockt'); }
    // Nur der neue Punkt springt hinein, die anderen bleiben ruhig liegen
    punkte.replaceChildren(...feld.map((da, k) => da && svg('circle', { class: k === i ? 'punkt da rein' : 'punkt da', ...mitte(k), r: 19, 'pointer-events': 'none' })).filter(Boolean));
    const n = belegt(feld);
    zahlVoll.textContent = String(n); zahlFrei.textContent = String(ZIEL - n);
    rahmen.classList.toggle('voll', n === ZIEL);
    if (n === ZIEL && vorher < ZIEL) {
      voll += 1;
      bewege(w, 'hopp');
      ziel.setze(voll);
      if (voll >= VOLL_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler' }, el('span', { class: 'voll' }, el('i'), zahlVoll), el('span', { class: 'frei' }, el('i'), zahlFrei)),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: '0 0 320 250' }, z, rahmen, punkte, w)),
    el('div', { class: 'weiter' }, weiter));
  // Beim allerersten Mal zeigt die Hand, dass man tippen kann
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(z.at(0))).then((da) => da && meiner === laufNr() && !getippt && tipp(0));
  }
}

export const ort = {
  id: 'zehn', logik, ziffern: 2, zeigeSpielen,
  bild: (r) => (r.bild === 'feld' ? feldBild(r.da) : brueckeBild(r.da)),
  knopf: (n, r) => buendel(n, r.bild),
};
