// Forest of Numbers, Ort „Teilen als Verteilen“ (Entscheidung 15): seine Bilder und sein freies Spiel.
// Bild 1 sind Teller, auf denen gleich viele Punkte liegen. Bild 2 ist das Punktefeld aus gleichen Reihen, das das
// Kind vom Malnehmen kennt. In beiden Bildern gibt es Gruppen (Teller oder Reihen) und Punkte, die übrig bleiben.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/teilen.mjs';

const { GLATT_FUER_WEITER, verteile, aendere, zaehlt, loesung, pruefe } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// Wo Gruppe j von k liegt und wo ihr Punkt Nummer i.
const FORM = {
  // Teller: bis zu drei in der ersten Reihe, der Rest in der zweiten. Auf einem Teller liegen die Punkte zu viert.
  teller: (k) => {
    const oben = Math.min(k, 3), mitte = (j) => { const zweite = j >= oben, n = zweite ? k - oben : oben, i = zweite ? j - oben : j; return { x: MITTE + (i - (n - 1) / 2) * 74, y: 100 + (zweite ? 76 : 0) }; };
    return {
      gruppe: (j) => svg('circle', { class: 'teller', cx: mitte(j).x, cy: mitte(j).y, r: 33 }),
      // Die Punkte liegen mittig: bei bis zu 4 in einer Reihe, sonst in Reihen zu viert.
      punkt: (j, i, klasse, alle) => svg('circle', { class: `wuerfel ${klasse}`, cx: mitte(j).x + ((i % 4) - (Math.min(alle, 4) - 1) / 2) * 13, cy: mitte(j).y + (Math.floor(i / 4) - (Math.ceil(alle / 4) - 1) / 2) * 13, r: 5 }),
    };
  },
  // Feld: jede Gruppe eine Reihe
  feld: () => ({
    gruppe: (j) => svg('rect', { class: 'reihe', x: 58, y: 66 + j * 28, width: 204, height: 22, rx: 11 }),
    punkt: (j, i, klasse) => svg('circle', { class: `wuerfel ${klasse}`, cx: 70 + i * 16.5, cy: 77 + j * 28, r: 6.5 }),
  }),
};
// Was übrig bleibt, liegt unten in einer Reihe
const uebrig = (i, anzahl, klasse = 'uebrig') => svg('circle', { class: `wuerfel ${klasse}`, cx: MITTE + (i - (anzahl - 1) / 2) * 13, cy: 232, r: 5 });

// Eine Verteilung zeichnen: erg.teller sagt je Gruppe, wie viele da sind und wie viele fehlen, erg.rest, was übrig ist.
function male(form, erg) {
  const f = FORM[form](erg.teller.length);
  return [erg.teller.map((_, j) => f.gruppe(j)),
    erg.teller.map((t, j) => [Array.from({ length: t.da }, (_, i) => f.punkt(j, i, 'da', t.da + t.fehlt)), Array.from({ length: t.fehlt }, (_, i) => f.punkt(j, t.da + i, 'loch', t.da + t.fehlt))]),
    Array.from({ length: Math.min(erg.rest, 18) }, (_, i) => uebrig(i, Math.min(erg.rest, 18)))];
}

function bildVon(r) {
  const form = r.bild === 'feld' ? 'feld' : 'teller', w = wesen(MITTE, 34), bild = svg('g', { class: 'bild' });
  const zeichne = (erg) => { bild.replaceChildren(...male(form, erg).flat(3)); bild.classList.toggle('richtig', erg.richtig && erg !== ruhe); };
  // In Ruhe zeigt das Bild die gerechte Verteilung
  const ruhe = pruefe(r, loesung(r));
  zeichne(ruhe);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.n}÷${r.k}` }, bild, w),
    async spiele(erg) { zeichne(erg); bewege(w, erg.richtig ? 'hopp' : 'nein'); await warte(1300); },
    leere() { zeichne(ruhe); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Punkte und Teller wählen, das Spiel verteilt ----------
// Ein Knopf zeigt, was er ändert: einen Punkt oder einen Teller, dazu + oder −.
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'n' ? svg('circle', { class: 'wuerfel da', cx: 11, cy: 12, r: 6 }) : svg('circle', { class: 'teller', cx: 11, cy: 12, r: 9 }),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { n: 4, k: 1 }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 34);
  const zahlN = el('b', {}, ''), zahlK = el('b', {}, ''), zahlJe = el('b', { class: 'gesamt' }, ''), rest = el('span', { class: 'rest' });
  const ziel = ziele(GLATT_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['n', -1, '●−'], ['n', 1, '●+'], ['k', -1, '○−'], ['k', 1, '○+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(3).knopf;
  function zeichne() {
    const { je, rest: r } = verteile(lage.n, lage.k);
    bild.replaceChildren(...male('teller', { teller: Array.from({ length: lage.k }, () => ({ da: Math.min(je, 12), fehlt: 0 })), rest: r }).flat(3));
    zahlN.textContent = String(lage.n); zahlK.textContent = String(lage.k); zahlJe.textContent = String(je);
    // Was übrig bleibt, steht als rote Punkte hinter dem Ergebnis
    rest.replaceChildren(...Array.from({ length: r }, () => el('i')));
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt)[x.was] === lage[x.was];
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    zeichne();
    if (zaehlt(lage) && !gesehen.has(`${lage.n}÷${lage.k}`)) {
      gesehen.add(`${lage.n}÷${lage.k}`);
      bewege(w, 'hopp');
      ziel.setze(gesehen.size);
      if (gesehen.size >= GLATT_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  zeichne();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, zahlN, el('span', {}, '÷'), zahlK, el('span', {}, '='), zahlJe, rest),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('k', 1));
  }
}

export const ort = { id: 'teilen', logik, ziffern: 2, zeigeSpielen, bild: bildVon, knopf: () => null };
