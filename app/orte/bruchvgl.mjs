// Forest of Numbers, Ort „Brüche vergleichen“ (Entscheidung 35): seine Bilder und sein freies Spiel.
// Bild 1 sind zwei gleich lange Streifen übereinander: der erste Bruch blau, der zweite gelb. Was weiter reicht, ist
// mehr. Bild 2 ist der Zahlenstrahl von 0 bis 1 mit zwei Stellen: die erste über dem Strahl, die zweite darunter.
// Was ein Rätsel ist, steht in src/orte/bruchvgl.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN as BILDZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/bruchvgl.mjs';

const { ZEICHEN, FEST, ANFANG, vergleiche, aendere } = logik;
const SICHT = '40 8 240 236', MITTE = 160, X0 = 56, BREIT = 208;
const ende = (x) => X0 + (x.k / x.n) * BREIT;

// Das Zeichen, das die Antwort zwischen die Brüche stellt
const zeichenBild = (erg, x, y) => svg('text', { class: erg.richtig ? 'vgl gut rein' : 'vgl schlecht rein', x, y }, erg.antwort);
// Ein Bruch im Bild: oben, Strich, unten
const bruchText = (x, y, b, klasse = '') => [svg('text', { class: `marke klein ${klasse}`, x, y }, String(b.k)), svg('line', { class: 'bruchlinie', x1: x - 7, x2: x + 7, y1: y + 4, y2: y + 4 }),
  svg('text', { class: `marke klein ${klasse}`, x, y: y + 18 }, String(b.n))];

// ---------- Zwei Streifen übereinander ----------
const YA = 72, YB = 132, HOCH = 40;
function streifen(b, y, farbe) {
  const w = BREIT / b.n;
  return Array.from({ length: b.n }, (_, i) => svg('rect', { class: `teil ${i < b.k ? `voll ${farbe}` : 'frei'}`, x: X0 + i * w + 1.5, y, width: w - 3, height: HOCH, rx: 5 }));
}
const beide = (a, b) => [streifen(a, YA, ''), streifen(b, YB, 'gelbvoll')];
// Die Linie am Ende des kleineren Bruchs: Der größere reicht darüber hinaus. Bei gleichen enden beide an ihr.
const linie = (a, b) => svg('line', { class: 'messlinie', x1: Math.min(ende(a), ende(b)), x2: Math.min(ende(a), ende(b)), y1: YA - 8, y2: YB + HOCH + 8 });

function streifenBild(r) {
  const w = wesen(MITTE, 34), neu = svg('g');
  const bild = svg('g', { class: 'bild' }, beide(r.a, r.b), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, w),
    async spiele(erg) {
      neu.replaceChildren(linie(r.a, r.b), zeichenBild(erg, MITTE, 226));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 2000);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Zwei Stellen am Zahlenstrahl von 0 bis 1 ----------
function strahlBild(r) {
  const Y = 140, x = (b) => ende(b), w = wesen(MITTE, 34), neu = svg('g');
  // Die Striche des ersten Bruchs stehen über dem Strahl, die des zweiten darunter.
  const striche = (n, oben) => Array.from({ length: n - 1 }, (_, i) => svg('line', { class: 'teilstrich', x1: X0 + ((i + 1) / n) * BREIT, x2: X0 + ((i + 1) / n) * BREIT, y1: oben ? Y - 8 : Y, y2: oben ? Y : Y + 8 }));
  const bild = svg('g', { class: 'bild' },
    svg('line', { class: 'strahl', x1: X0, x2: X0 + BREIT, y1: Y, y2: Y }),
    [0, 1].map((n) => [svg('line', { class: 'strahl', x1: X0 + n * BREIT, x2: X0 + n * BREIT, y1: Y - 11, y2: Y + 11 }), svg('text', { class: 'marke klein blass', x: X0 + n * BREIT + (n ? 9 : -9), y: Y + 5 }, String(n))]),
    striche(r.a.n, true), striche(r.b.n, false),
    svg('circle', { class: 'wuerfel da', cx: x(r.a), cy: Y - 8, r: 6 }), bruchText(x(r.a), Y - 40, r.a),
    svg('circle', { class: 'wuerfel da dazu', cx: x(r.b), cy: Y + 8, r: 6 }), bruchText(x(r.b), Y + 32, r.b), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, w),
    async spiele(erg) {
      neu.replaceChildren(svg('line', { class: 'messlinie', x1: Math.min(x(r.a), x(r.b)), x2: Math.min(x(r.a), x(r.b)), y1: Y - 18, y2: Y + 18 }), zeichenBild(erg, MITTE, 226));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 2000);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: unter 1/2 einen gelben Streifen teilen und färben ----------
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'n' ? [svg('rect', { class: 'teil frei', x: 3, y: 5, width: 8, height: 14, rx: 2 }), svg('rect', { class: 'teil frei', x: 12, y: 5, width: 8, height: 14, rx: 2 })]
      : svg('rect', { class: 'teil voll gelbvoll', x: 6, y: 5, width: 11, height: 14, rx: 2 }),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}
const bruch = (oben, unten) => el('span', { class: 'bruch' }, oben, el('i', { class: 'bruchstrich' }), unten);

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let b = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 34);
  const zahlK = el('b', { class: 'gelbzahl' }, ''), zahlN = el('b', { class: 'gelbzahl' }, ''), zeichen = el('span', {}, '');
  const ziel = ziele(ZEICHEN.length);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, BILDZEICHEN.los());
  const regler = [['n', -1, '▯−'], ['n', 1, '▯+'], ['k', -1, '▮−'], ['k', 1, '▮+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    bild.replaceChildren(...beide(FEST, b).flat(), linie(FEST, b));
    zahlK.textContent = String(b.k); zahlN.textContent = String(b.n); zeichen.textContent = vergleiche(FEST, b);
    for (const x of regler) { const neu = aendere(b, x.was, x.schritt); x.knopf.disabled = neu.n === b.n && neu.k === b.k; }
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    b = aendere(b, was, schritt);
    male();
    // Weiter geht es, wenn alle drei Zeichen einmal da waren: kleiner, größer und gleich groß (2/4, 3/6, 4/8).
    const z = vergleiche(FEST, b);
    if (!gesehen.has(z)) { gesehen.add(z); bewege(w, 'hopp'); }
    ziel.setze(gesehen.size);
    if (gesehen.size >= ZEICHEN.length) weiter.classList.replace('versteckt', 'puls');
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, BILDZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, bruch(el('b', {}, String(FEST.k)), el('b', {}, String(FEST.n))), zeichen, bruch(zahlK, zahlN)),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('n', 1));
  }
}

export const ort = { id: 'bruchvgl', logik, ziffern: 1, zeigeSpielen, bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : streifenBild(r)), knopf: () => null };
