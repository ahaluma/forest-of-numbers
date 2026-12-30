// Forest of Numbers, Ort „Vergleichen“ (Entscheidung 13): seine Bilder und sein freies Spiel.
// Bild 1 sind zwei Reihen Punkte übereinander, Paar für Paar mit einem Strich verbunden: Was keinen Partner hat, ist
// mehr. Bild 2 ist der Zahlenstrahl bis 20 mit zwei Stellen: Was weiter hinten liegt, ist mehr.
// Die erste Zahl der Rechnung ist immer blau, die zweite gelb, im Bild wie auf dem Strahl.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN as BILDZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/vergleich.mjs';

const { MAX, ZEICHEN, vergleiche, aendere } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// Das Zeichen, das die Antwort zwischen die Mengen stellt
const zeichenBild = (erg, x, y) => svg('text', { class: erg.richtig ? 'vgl gut rein' : 'vgl schlecht rein', x, y }, erg.antwort);

// ---------- Zwei Reihen, Paar für Paar ----------
// Die Punkte sind so groß, wie die längere Reihe es zulässt. Die erste Zahl liegt oben, die zweite unten.
function reihen(a, b) {
  const max = Math.max(a, b, 1), links = MITTE - (Math.min(26, 212 / Math.max(max, 5)) * Math.max(max, 5)) / 2, w = Math.min(26, 212 / max), x = (i) => links + i * w + w / 2, r = w * 0.4;
  const oben = Array.from({ length: a }, (_, i) => svg('circle', { class: 'wuerfel da', cx: x(i), cy: 96, r }));
  const unten = Array.from({ length: b }, (_, i) => svg('circle', { class: 'wuerfel da dazu', cx: x(i), cy: 150, r }));
  const striche = Array.from({ length: Math.min(a, b) }, (_, i) => svg('line', { class: 'paar', x1: x(i), x2: x(i), y1: 96 + r + 2, y2: 150 - r - 2 }));
  // Was keinen Partner hat: der Überschuss der größeren Reihe
  const mehr = (a > b ? oben : unten).slice(Math.min(a, b));
  return { teile: [striche, oben, unten], mehr };
}
function paareBild(r) {
  const w = wesen(MITTE, 34), neu = svg('g'), { teile, mehr } = reihen(r.a, r.b);
  const bild = svg('g', { class: 'bild' }, teile, neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.a}|${r.b}` }, bild, w),
    async spiele(erg) {
      neu.replaceChildren(zeichenBild(erg, MITTE, 214));
      for (const p of mehr) p.classList.add('mehr');
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); for (const p of mehr) p.classList.remove('mehr'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Zwei Stellen am Zahlenstrahl bis 20 ----------
function strahlBild(r) {
  const y = 150, x = (z) => 60 + z * 10, w = wesen(MITTE, 34), neu = svg('g');
  const stelle = (z, klasse, oben) => [svg('circle', { class: `wuerfel da ${klasse}`, cx: x(z), cy: y, r: 6.5 }),
    svg('text', { class: 'marke', x: x(z), y: oben ? y - 16 : y + 42 }, String(z))];
  const bild = svg('g', { class: 'bild' },
    svg('line', { class: 'strahl', x1: x(0) - 8, x2: x(MAX) + 8, y1: y, y2: y }),
    Array.from({ length: MAX + 1 }, (_, z) => svg('line', { class: 'strahl', x1: x(z), x2: x(z), y1: y - (z % 5 ? 3 : 7), y2: y + (z % 5 ? 3 : 7) })),
    [0, 10, 20].map((z) => svg('text', { class: 'marke klein', x: x(z), y: y + 22 }, String(z))),
    // Die erste Zahl steht über dem Strahl, die zweite darunter. So sieht man beide, auch wenn sie gleich sind.
    stelle(r.b, 'dazu', false), stelle(r.a, '', true), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.a}|${r.b}` }, bild, w),
    async spiele(erg) {
      neu.replaceChildren(zeichenBild(erg, MITTE, 100));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: zwei Reihen bauen, das Zeichen ändert sich mit ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let paar = { a: 1, b: 1 }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 34);
  const zahlA = el('b', {}, ''), zeichen = el('span', {}, ''), zahlB = el('b', {}, '');
  const ziel = ziele(ZEICHEN.length);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, BILDZEICHEN.los());
  // Je Reihe ein Paar Knöpfe, in der Farbe der Reihe
  const regler = [['a', -1, '↑−'], ['a', 1, '↑+'], ['b', -1, '↓−'], ['b', 1, '↓+']].map(([seite, schritt, name]) =>
    ({ seite, schritt, knopf: el('button', { class: `neben farbe-${seite}`, 'aria-label': name, onclick: () => tipp(seite, schritt) }, schritt > 0 ? BILDZEICHEN.plus() : BILDZEICHEN.minus()) }));
  const lockt = regler.at(3).knopf;
  function male() {
    const { teile, mehr } = reihen(paar.a, paar.b);
    for (const p of mehr) p.classList.add('mehr');
    bild.replaceChildren(...teile.flat());
    zahlA.textContent = String(paar.a); zahlB.textContent = String(paar.b); zeichen.textContent = vergleiche(paar.a, paar.b);
    for (const x of regler) x.knopf.disabled = aendere(paar, x.seite, x.schritt)[x.seite] === paar[x.seite];
  }
  function tipp(seite, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    paar = aendere(paar, seite, schritt);
    male();
    const z = vergleiche(paar.a, paar.b);
    if (getippt && !gesehen.has(z)) { gesehen.add(z); bewege(w, 'hopp'); }
    // Weiter geht es, wenn alle drei Zeichen einmal da waren
    ziel.setze(gesehen.size);
    if (gesehen.size >= ZEICHEN.length) weiter.classList.replace('versteckt', 'puls');
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, BILDZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, zahlA, zeichen, zahlB),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('b', 1));
  }
}

export const ort = {
  id: 'vergleich', logik, ziffern: 1, zeigeSpielen,
  bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : paareBild(r)),
  knopf: () => null,
};
