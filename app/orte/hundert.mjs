// Forest of Numbers, Ort „Im Hunderterfeld“ (Entscheidung 16): seine Bilder und sein freies Spiel.
// Bild 1 ist das Hunderterfeld: zehn Zeilen mit je zehn Zahlen. Bild 2 sind Zehnerstangen und einzelne Würfel.
// Was ein Rätsel ist, steht in src/orte/hundert.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/hundert.mjs';

const { MAX, START, ZIELE, SCHRITTE, geh, loesung } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// ---------- Das Hunderterfeld ----------
const KANTE = 22, X0 = 50, Y0 = 16;
const ecke = (n) => ({ x: X0 + ((n - 1) % 10) * KANTE, y: Y0 + Math.floor((n - 1) / 10) * KANTE });
const mitte = (n) => ({ x: ecke(n).x + KANTE / 2, y: ecke(n).y + KANTE / 2 });
const kaestchen = (n, klasse) => svg('rect', { class: `kaestchen ${klasse}`, x: ecke(n).x + 1, y: ecke(n).y + 1, width: KANTE - 2, height: KANTE - 2, rx: 4 });
const zahl = (n, klasse = '') => svg('text', { class: `feldzahl ${klasse}`, x: mitte(n).x, y: mitte(n).y + 3.5 }, String(n));
// Das kleine Wesen steht in einem Kästchen. setze(n) stellt es um.
function figur(n) {
  const g = svg('g', { class: 'figur' }, svg('g', { transform: 'scale(.62)' }, wesen(0, 0)));
  const setze = (z) => g.setAttribute('transform', `translate(${mitte(z).x} ${mitte(z).y})`);
  setze(n);
  return { g, setze, innen: g.firstChild.firstChild };
}
// Das ganze Feld: alle Kästchen, die Zahlen außer denen in ohne
const feld = (ohne = []) => [Array.from({ length: MAX }, (_, i) => kaestchen(i + 1, '')),
  Array.from({ length: MAX }, (_, i) => (ohne.includes(i + 1) ? null : zahl(i + 1)))];

function feldBild(r) {
  const ziel = loesung(r), f = figur(r.n), neu = svg('g');
  // Der Weg: vom Start Kästchen für Kästchen bis zum Ziel, das Ziel ist gestrichelt und ohne Zahl.
  const schritt = Math.abs(r.d) === 1 ? r.d : Math.sign(r.d) * 10, weg = [];
  for (let n = r.n + schritt; n !== ziel; n += schritt) weg.push(n);
  const pfeil = svg('line', { class: 'feldweg', x1: mitte(r.n).x, y1: mitte(r.n).y, x2: mitte(ziel).x, y2: mitte(ziel).y });
  const bild = svg('g', { class: 'bild' }, feld([ziel]), kaestchen(r.n, 'start'), weg.map((n) => kaestchen(n, 'unterwegs')), kaestchen(ziel, 'gesucht'), pfeil, neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.n}${r.d > 0 ? '+' : '−'}${Math.abs(r.d)}` }, bild, f.g),
    async spiele(erg) {
      // Die Antwort erscheint an ihrer Stelle im Feld. Stimmt sie, geht das Wesen den Weg dorthin.
      if (erg.richtig) {
        neu.replaceChildren(kaestchen(ziel, 'gut'), zahl(ziel, 'hell'));
        for (const n of [...weg, ziel]) { f.setze(n); await warte(160); }
        bewege(f.innen, 'hopp');
      } else {
        if (erg.imFeld) neu.replaceChildren(kaestchen(erg.antwort, 'schlecht'), zahl(erg.antwort, 'hell'));
        bewege(f.innen, 'nein');
      }
      await warte(1100);
    },
    leere() { neu.replaceChildren(); f.setze(r.n); f.innen.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Zehnerstangen und Würfel ----------
// Die Zahl n als Stangen und Würfel. Bei plus kommen Stangen in Gelb dazu, bei minus sind die letzten durchgestrichen.
function stangenBild(r) {
  const z = Math.floor(r.n / 10), e = r.n % 10, mehr = r.d > 0 ? r.d / 10 : 0, weg = r.d < 0 ? -r.d / 10 : 0;
  const anzahl = z + mehr, BREIT = 13, HOCH = 110, LUECKE = 5, Y = 70;
  const breite = anzahl * (BREIT + LUECKE) + 34, x0 = MITTE - breite / 2;
  const stange = (i) => {
    const x = x0 + i * (BREIT + LUECKE), klasse = i >= z ? 'dazu' : i >= z - weg ? 'weg' : '';
    return svg('g', { class: `zehnerstange ${klasse}` }, svg('rect', { x, y: Y, width: BREIT, height: HOCH, rx: 3 }),
      Array.from({ length: 9 }, (_, k) => svg('line', { x1: x, x2: x + BREIT, y1: Y + (k + 1) * 11, y2: Y + (k + 1) * 11 })),
      klasse === 'weg' && svg('line', { class: 'strich-weg', x1: x - 3, y1: Y + HOCH + 4, x2: x + BREIT + 3, y2: Y - 4 }));
  };
  // Die Einer stehen rechts daneben, von unten nach oben in zwei Spalten
  const einer = (i) => svg('rect', { class: 'wuerfel da', x: x0 + anzahl * (BREIT + LUECKE) + 6 + (i % 2) * 13, y: Y + HOCH - 11 - Math.floor(i / 2) * 13, width: 10, height: 10, rx: 2 });
  const w = wesen(MITTE, 34), neu = svg('g');
  const bild = svg('g', { class: 'bild' }, Array.from({ length: anzahl }, (_, i) => stange(i)), Array.from({ length: e }, (_, i) => einer(i)), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.n}${r.d > 0 ? '+' : '−'}${Math.abs(r.d)}` }, bild, w),
    async spiele(erg) {
      // Unter den Stangen steht, wie viele Zehner und Einer die Antwort hat, daneben die richtige Menge im Bild.
      neu.replaceChildren(svg('text', { class: erg.richtig ? 'marke gut gross' : 'marke schlecht gross', x: MITTE, y: Y + HOCH + 40 }, String(erg.antwort)));
      bild.classList.toggle('richtig', erg.richtig);
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); bild.classList.remove('richtig'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: mit vier Knöpfen zu fünf Zielen gehen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let pos = START, geschafft = 0, getippt = false;
  const f = figur(pos), marken = svg('g'), zahlN = el('b', { class: 'gesamt' }, '');
  const besucht = new Set([pos]);
  const ziel = ziele(ZIELE.length);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (d) => `${d > 0 ? '+' : '−'}${Math.abs(d)}`;
  const regler = SCHRITTE.map((d) => ({ d, knopf: el('button', { class: 'neben schritt-knopf', 'aria-label': name(d), onclick: () => tipp(d) }, name(d)) }));
  const lockt = regler.at(0).knopf;
  function male() {
    // Besuchte Kästchen bleiben hell, das nächste Ziel leuchtet gelb.
    marken.replaceChildren(...[...besucht].map((n) => kaestchen(n, 'unterwegs')), geschafft < ZIELE.length ? kaestchen(ZIELE[geschafft], 'ziel') : null,
      ...Array.from({ length: MAX }, (_, i) => zahl(i + 1)));
    f.setze(pos);
    zahlN.textContent = String(pos);
    for (const x of regler) x.knopf.disabled = geh(pos, x.d) === pos;
  }
  function tipp(d) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    pos = geh(pos, d);
    besucht.add(pos);
    if (geschafft < ZIELE.length && pos === ZIELE[geschafft]) {
      geschafft += 1;
      bewege(f.innen, 'hopp');
      ziel.setze(geschafft);
      if (geschafft >= ZIELE.length) weiter.classList.replace('versteckt', 'puls');
    }
    male();
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, Array.from({ length: MAX }, (_, i) => kaestchen(i + 1, '')), marken, f.g)),
    el('div', { class: 'zaehler' }, zahlN),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = { id: 'hundert', logik, ziffern: 2, zeigeSpielen, bild: (r) => (r.bild === 'stangen' ? stangenBild(r) : feldBild(r)), knopf: () => null };
