// Forest of Numbers, Ort „Malnehmen als Reihen“ (Entscheidung 5): seine Bilder und sein freies Spiel.
// Bild 1 ist das Punktefeld: gleiche Reihen untereinander. Bild 2 ist der Zahlenstrahl: gleiche Sprünge hintereinander.
// Was ein Rätsel ist, steht in src/orte/mal.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/mal.mjs';

const { REIHEN_MAX, JE_MAX, FELDER_FUER_WEITER, aendere, zaehlt, produkt } = logik;

// ---------- Das Punktefeld ----------
// SICHT: der Ausschnitt, der zu sehen ist. Bis 5 je Reihe sind die Punkte groß, darüber kleiner, damit 10 passen.
const SICHT = '40 8 240 236', MITTE = 160, Y0 = 62;
const weite = (s) => (s <= 5 ? 24 : 20);
// Der Platz des Punktes Nummer i (ab 0), Reihe für Reihe gezählt
const platz = (i, s) => ({ x: MITTE - (s * weite(s)) / 2 + (i % s) * weite(s), y: Y0 + Math.floor(i / s) * weite(s) });
const punkt = (i, s, klasse) => {
  const w = weite(s), { x, y } = platz(i, s);
  return svg('circle', { class: `wuerfel ${klasse}`, cx: x + w / 2, cy: y + w / 2, r: w / 2 - 2.5 });
};
// Ein Band hinter jeder Reihe: Man sieht die Reihe als ein Ding, nicht nur einzelne Punkte.
const band = (k, s, klasse = '') => {
  const w = weite(s), { x, y } = platz(k * s, s);
  return svg('rect', { class: `reihe ${klasse}`, x: x - 2, y: y + 1, width: s * w + 4, height: w - 2, rx: (w - 2) / 2 });
};

function feldBild(r, s) {
  const n = r * s, w = wesen(MITTE, 34), neu = svg('g');
  const punkte = Array.from({ length: n }, (_, i) => punkt(i, s, 'da'));
  const bild = svg('g', { class: 'bild' }, Array.from({ length: r }, (_, k) => band(k, s)), punkte, neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r}×${s}` }, bild, w),
    async spiele(erg) {
      // Was der Antwort fehlt, wird leer: die letzten Punkte des Feldes
      for (const p of punkte.slice(n - Math.min(erg.fehlt, n))) p.classList.add('loch');
      // Was sie zu viel hat, liegt als weitere Reihen darunter und fällt herunter. Mehr als zwei Reihen passen nicht.
      neu.replaceChildren(...Array.from({ length: Math.min(erg.zuViel, 2 * s) }, (_, k) => punkt(n + k, s, 'zuviel fallen')));
      if (erg.richtig) bild.classList.add('richtig');
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1300);
    },
    leere() {
      neu.replaceChildren();
      for (const p of punkte) p.classList.remove('loch');
      bild.classList.remove('richtig');
      w.classList.remove('hopp', 'nein');
    },
  };
}

// ---------- Der Zahlenstrahl: r Sprünge der Weite s ----------
function strahlBild(r, s) {
  // Der Strahl reicht einen Sprung über das Ende hinaus. So sind die Sprünge immer so groß, wie es geht.
  const n = r * s, ende = Math.max(10, n + s), X0 = 56, SCHRITT = 208 / ende, Y = 150, x = (z) => X0 + z * SCHRITT, w = wesen(MITTE, 34), neu = svg('g');
  const hoch = Math.min(38, 14 + s * SCHRITT * 0.6);
  const spruenge = Array.from({ length: r }, (_, k) => [svg('path', { class: 'sprung', d: `M${x(k * s)} ${Y - 3}Q${x(k * s + s / 2)} ${Y - 3 - 2 * hoch} ${x((k + 1) * s)} ${Y - 3}` }),
    svg('text', { class: 'marke klein schrittzahl', x: x(k * s + s / 2), y: Y - 8 - hoch }, `+${s}`)]);
  // Beschriftet sind die Fünfer vor dem Ziel. Wo der letzte Sprung landet, soll das Kind selbst sagen.
  const bild = svg('g', { class: 'bild' },
    svg('line', { class: 'strahl', x1: x(0) - 6, x2: x(ende) + 6, y1: Y, y2: Y }),
    Array.from({ length: ende + 1 }, (_, z) => svg('line', { class: 'strahl', x1: x(z), x2: x(z), y1: Y - (z % 5 ? 3 : 7), y2: Y + (z % 5 ? 3 : 7) })),
    Array.from({ length: Math.ceil(n / 5) }, (_, k) => svg('text', { class: 'marke', x: x(k * 5), y: Y + 24 }, String(k * 5))), spruenge,
    // Wo jeder Sprung landet
    Array.from({ length: r }, (_, k) => svg('circle', { class: 'landung', cx: x((k + 1) * s), cy: Y, r: 4.5 })), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r}×${s}` }, bild, w),
    async spiele(erg) {
      // Die Antwort steht als Zahl an ihrer Stelle am Strahl. Stimmt sie, landet dort der letzte Sprung.
      const a = Math.min(erg.antwort, ende);
      neu.replaceChildren(
        svg('circle', { class: erg.richtig ? 'ziel gut rein' : 'ziel schlecht rein', cx: x(a), cy: Y, r: 8 }),
        svg('text', { class: erg.richtig ? 'marke gut' : 'marke schlecht', x: x(a), y: Y + 46 }, String(erg.antwort)));
      if (erg.richtig) bild.classList.add('richtig');
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); bild.classList.remove('richtig'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: ein Feld bauen, die Rechnung zählt mit ----------
// Ein Knopf zeigt, was er ändert: Punkte untereinander (Reihen) oder nebeneinander (je Reihe), dazu + oder −.
function reglerBild(was, schritt) {
  const punkte = [0, 1, 2].map((i) => svg('circle', { class: 'wuerfel da', cx: was === 'r' ? 9 : 4 + i * 8, cy: was === 'r' ? 4 + i * 8 : 12, r: 3 }));
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' }, punkte,
    svg('line', { class: 'vorzeichen', x1: 29, x2: 41, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 35, x2: 35, y1: 6, y2: 18 }));
}

// erstesMal: Die Hand zeigt, dass man tippen kann. zurueck(): zum Ort. fertig(): Es wurden genug Felder gebaut.
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let feld = { r: 1, s: 1 }, getippt = false;
  const gesehen = new Set(), w = wesen(MITTE, 34), bild = svg('g');
  const zahlR = el('b', {}, '1'), zahlS = el('b', {}, '1'), zahlN = el('b', { class: 'gesamt' }, '1');
  const ziel = ziele(FELDER_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['r', -1, '↓−'], ['r', 1, '↓+'], ['s', -1, '→−'], ['s', 1, '→+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(1).knopf;
  function male(neuAb = Infinity) {
    const { r, s } = feld;
    bild.replaceChildren(...Array.from({ length: r }, (_, k) => band(k, s)), ...Array.from({ length: r * s }, (_, i) => punkt(i, s, i >= neuAb ? 'da rein' : 'da')));
    zahlR.textContent = String(r); zahlS.textContent = String(s); zahlN.textContent = String(produkt(feld));
    for (const x of regler) x.knopf.disabled = aendere(feld, x.was, x.schritt)[x.was] === feld[x.was];
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    const vorher = feld;
    feld = aendere(feld, was, schritt);
    // Eine neue Reihe springt als Ganzes hinein. Bei mehr Punkten je Reihe wird das Feld neu gelegt.
    male(was === 'r' && schritt > 0 ? produkt(vorher) : Infinity);
    if (zaehlt(feld) && !gesehen.has(`${feld.r}×${feld.s}`)) {
      gesehen.add(`${feld.r}×${feld.s}`);
      bewege(w, 'hopp');
      ziel.setze(gesehen.size);
      if (gesehen.size >= FELDER_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, zahlR, el('span', {}, '×'), zahlS, el('span', {}, '='), zahlN),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('r', 1));
  }
}

export const ort = {
  id: 'mal', logik, ziffern: 2, zeigeSpielen,
  bild: (r) => (r.bild === 'strahl' ? strahlBild(r.r, r.s) : feldBild(r.r, r.s)),
  knopf: () => null,
};
