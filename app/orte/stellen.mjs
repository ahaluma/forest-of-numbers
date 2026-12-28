// Forest of Numbers, Ort „Zehner und Einer“ (Entscheidung 4): seine Bilder und sein freies Spiel.
// Bild 1 sind Würfel, von denen je zehn zu einer Stange einrasten. Bild 2 sind Zehnerfelder: Ein volles Feld ist ein
// Zehner. Was ein Rätsel ist, steht in src/orte/stellen.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/stellen.mjs';

const { BUENDEL, HOECHSTENS, BUENDELN_FUER_WEITER, teile, lege } = logik;

// ---------- Wo was liegt ----------
// Stangen: jede Zehnergruppe ist eine Reihe, die losen Würfel liegen in der Reihe darunter.
// Felder: jede Zehnergruppe ist ein Zehnerfeld (2 × 5), zwei Felder nebeneinander.
// SICHT: der Ausschnitt, der zu sehen ist. Er ist enger als beim Zehnerfeld, damit die kleinen Würfel groß genug sind.
const W = 17, X0 = 76, Y0 = 64, F = 18, FX = 58, FY = 68, SICHT = '50 8 220 236';
const LAGE = {
  stangen: {
    platz: (gruppe, i) => ({ x: X0 + i * W, y: Y0 + gruppe * W }),
    hinter: (gruppe) => svg('rect', { class: 'stange', x: X0 - 2, y: Y0 + gruppe * W - 2, width: BUENDEL * W + 2, height: W + 2, rx: 5 }),
    einheit: ({ x, y }, klasse) => svg('rect', { class: `wuerfel ${klasse}`, x, y, width: W - 2, height: W - 2, rx: 3 }),
  },
  felder: {
    platz: (gruppe, i) => ({ x: FX + (gruppe % 2) * 108 + (i % 5) * F, y: FY + Math.floor(gruppe / 2) * 46 + Math.floor(i / 5) * F }),
    hinter: (gruppe) => svg('g', { class: 'zehnerfeld' },
      svg('rect', { class: 'rahmen', x: FX + (gruppe % 2) * 108, y: FY + Math.floor(gruppe / 2) * 46, width: 5 * F, height: 2 * F, rx: 3 }),
      [1, 2, 3, 4].map((i) => svg('line', { class: 'strich', x1: FX + (gruppe % 2) * 108 + i * F, x2: FX + (gruppe % 2) * 108 + i * F, y1: FY + Math.floor(gruppe / 2) * 46, y2: FY + Math.floor(gruppe / 2) * 46 + 2 * F })),
      svg('line', { class: 'strich', x1: FX + (gruppe % 2) * 108, x2: FX + (gruppe % 2) * 108 + 5 * F, y1: FY + Math.floor(gruppe / 2) * 46 + F, y2: FY + Math.floor(gruppe / 2) * 46 + F })),
    einheit: ({ x, y }, klasse) => svg('circle', { class: `wuerfel ${klasse}`, cx: x + F / 2, cy: y + F / 2, r: 6.5 }),
  },
};

// Das Bild einer Zahl. lose: Die Zehner liegen noch als einzelne Würfel da und rasten erst beim Ausspielen ein.
function stellenBild(n, form, lose = false) {
  const lage = LAGE[form], { z, e } = teile(n), w = wesen(160, 34), neu = svg('g');
  const zehner = Array.from({ length: z }, (_, k) => {
    const hinter = lage.hinter(k);
    if (lose) hinter.classList.add('versteckt');
    return { hinter, g: svg('g', { class: 'zehner' }, hinter, Array.from({ length: BUENDEL }, (_, i) => lage.einheit(lage.platz(k, i), 'da'))) };
  });
  const einer = Array.from({ length: e }, (_, i) => lage.einheit(lage.platz(z, i), 'da'));
  // Im Zehnerfeld liegen auch die Einer in einem Feld, es ist nur nicht voll
  const bild = svg('g', { class: 'bild' }, zehner.map((x) => x.g), form === 'felder' && e > 0 && lage.hinter(z), einer, neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${n}` }, bild, w),
    async spiele(erg) {
      if (lose) {
        zehner.forEach(({ hinter }, k) => { hinter.classList.remove('versteckt'); hinter.classList.add('rein'); hinter.style.animationDelay = `${k * 0.25}s`; });
        await warte(500 + z * 250);
      }
      // Was der Antwort fehlt, wird im Bild leer
      for (const { g } of zehner.slice(z - erg.fehltZ)) g.classList.add('loch');
      for (const u of einer.slice(e - erg.fehltE)) u.classList.add('loch');
      // Was sie zu viel hat, liegt daneben und fällt herunter
      const reihe = z + (e > 0 || erg.zuVielE > 0 ? 1 : 0);
      neu.replaceChildren(
        ...Array.from({ length: erg.zuVielE }, (_, k) => lage.einheit(lage.platz(z, e + k), 'zuviel fallen')),
        ...Array.from({ length: erg.zuVielZ }, (_, k) => svg('g', { class: 'zehner zuviel fallen' }, form === 'stangen' && lage.hinter(reihe + k),
          Array.from({ length: BUENDEL }, (_, i) => lage.einheit(lage.platz(reihe + k, i), 'zuviel')))));
      if (erg.richtig) bild.classList.add('richtig');
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1300);
    },
    leere() {
      neu.replaceChildren();
      for (const { g, hinter } of zehner) { g.classList.remove('loch'); if (lose) { hinter.classList.remove('rein'); hinter.classList.add('versteckt'); } }
      for (const u of einer) u.classList.remove('loch');
      bild.classList.remove('richtig');
      w.classList.remove('hopp', 'nein');
    },
  };
}

// Ein Bild zum Auswählen: Stangen und darunter die losen Würfel, klein
function buendel(n) {
  const { z, e } = teile(n), reihen = z + (e > 0 ? 1 : 0), y0 = (52 - reihen * 10) / 2 + 1;
  return svg('svg', { viewBox: '0 0 104 52', 'aria-hidden': 'true' },
    Array.from({ length: z }, (_, k) => svg('rect', { class: 'stange klein', x: 10, y: y0 + k * 10, width: 84, height: 8, rx: 3 })),
    Array.from({ length: e }, (_, i) => svg('rect', { class: 'wuerfel da', x: 10 + i * 8.5, y: y0 + z * 10 + 0.5, width: 7, height: 7, rx: 2 })));
}

// ---------- Freies Spiel: Würfel dazulegen, zehn rasten zur Stange ein ----------
// erstesMal: Die Hand zeigt, dass man tippen kann. zurueck(): zum Ort. fertig(): Es wurde oft genug gebündelt.
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let n = 0, gebuendelt = 0, getippt = false;
  const lage = LAGE.stangen, w = wesen(160, 34), bild = svg('g');
  const zahlZ = el('b', {}, '0'), zahlE = el('b', {}, '0'), zahl = el('b', { class: 'gesamt' }, '0');
  const ziel = ziele(BUENDELN_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const plus = el('button', { class: 'neben puls', 'aria-label': '+', onclick: () => tipp(1) }, ZEICHEN.plus());
  const minus = el('button', { class: 'neben', 'aria-label': '−', onclick: () => tipp(-1) }, ZEICHEN.minus());
  function tipp(schritt) {
    const erg = lege(n, schritt);
    if (!getippt) { getippt = true; plus.classList.remove('puls'); }
    if (erg.n === n) return;
    n = erg.n;
    const { z, e } = teile(n);
    // Nur was neu ist, springt hinein: der neue Würfel oder die Stange, die gerade eingerastet ist
    bild.replaceChildren(
      ...Array.from({ length: z }, (_, k) => {
        const hinter = lage.hinter(k);
        if (erg.gebuendelt && k === z - 1) hinter.classList.add('rein');
        return svg('g', { class: 'zehner' }, hinter, Array.from({ length: BUENDEL }, (_, i) => lage.einheit(lage.platz(k, i), 'da')));
      }),
      ...Array.from({ length: e }, (_, i) => lage.einheit(lage.platz(z, i), schritt > 0 && i === e - 1 ? 'da rein' : 'da')));
    zahlZ.textContent = String(z); zahlE.textContent = String(e); zahl.textContent = String(n);
    if (erg.gebuendelt) {
      gebuendelt += 1;
      bewege(w, 'hopp');
      ziel.setze(gebuendelt);
      if (gebuendelt >= BUENDELN_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
    plus.disabled = n >= HOECHSTENS; minus.disabled = n <= 0;
  }
  minus.disabled = true;
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'zaehler' }, el('span', { class: 'zehnerzahl' }, el('i'), zahlZ), el('span', { class: 'einerzahl' }, el('i'), zahlE), zahl),
    el('div', { class: 'weiter' }, minus, plus, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(plus)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = {
  id: 'stellen', logik, ziffern: 2, zeigeSpielen,
  bild: (r) => stellenBild(r.n, r.bild === 'felder' ? 'felder' : 'stangen', r.bild === 'lose'),
  knopf: (n) => buendel(n),
};
