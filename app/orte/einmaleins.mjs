// Forest of Numbers, Ort „Das ganze Einmaleins“ (Entscheidung 20): seine Bilder und sein freies Spiel.
// Bild 1 ist das geteilte Punktefeld: fünf blaue Reihen, darunter die gelben. Bild 2 ist der Zahlenstrahl: ein
// weiter Sprung für die fünf Reihen, dann je Reihe ein kurzer. Was ein Rätsel ist, steht in src/orte/einmaleins.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/einmaleins.mjs';

const { FUENF, FELDER_FUER_WEITER, zerlege, aendere, loesung } = logik;
const SICHT = '40 8 240 236', MITTE = 150, WEITE = 17, Y0 = 62;

// ---------- Das geteilte Punktefeld ----------
// r Reihen mit je s Punkten. Die ersten fünf Reihen sind blau, der Rest gelb, dazwischen eine Lücke.
// zahlen: Rechts neben jedem Teil steht, wie viele Punkte er hat.
function feld(r, s, zahlen) {
  const x0 = MITTE - (s * WEITE) / 2, y = (i) => Y0 + i * WEITE + (i >= FUENF ? 7 : 0), { blau, gelb } = zerlege(r, s), rechts = x0 + s * WEITE + 6;
  return [
    svg('rect', { class: 'teil blau', x: x0 - 4, y: y(0) - 4, width: s * WEITE + 8 - 5, height: FUENF * WEITE + 8 - 5, rx: 7 }),
    svg('rect', { class: 'teil gelb', x: x0 - 4, y: y(FUENF) - 4, width: s * WEITE + 8 - 5, height: (r - FUENF) * WEITE + 8 - 5, rx: 7 }),
    Array.from({ length: r * s }, (_, i) => { const reihe = Math.floor(i / s); return svg('circle', { class: reihe < FUENF ? 'punkt da' : 'punkt da gelbpunkt', cx: x0 + (i % s) * WEITE + 6, cy: y(reihe) + 6, r: 5.5 }); }),
    zahlen && svg('text', { class: 'teilzahl blau', x: rechts, y: y(2) + 11 }, String(blau)),
    zahlen && svg('text', { class: 'teilzahl gelb', x: rechts, y: y(FUENF) + ((r - FUENF) * WEITE) / 2 + 5 }, String(gelb)),
  ];
}

function feldBild(r) {
  const w = wesen(MITTE, 34), bild = svg('g', { class: 'bild' });
  const male = (zahlen) => bild.replaceChildren(...feld(r.r, r.s, zahlen).flat(3).filter(Boolean));
  male(r.zahlen);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.r}×${r.s}` }, bild, w),
    async spiele(erg) {
      // Ist die zweite Zahl gesucht (7 × ☐ = 42), zeigt eine falsche Antwort das Feld, das sie ergibt.
      if (r.frage === 'je' && !erg.richtig) {
        const a = Math.max(1, Math.min(erg.antwort, 12));
        bild.replaceChildren(...feld(r.r, a, false).flat(3).filter(Boolean), svg('text', { class: 'marke schlecht', x: MITTE, y: 236 }, `${r.r} × ${erg.antwort} ≠ ${r.r * r.s}`));
        bewege(w, 'nein');
        return warte(1900);
      }
      // Nach der Antwort stehen an beiden Teilen ihre Zahlen. So lässt sich nachrechnen: 30 und 12.
      male(true);
      bild.classList.toggle('richtig', erg.richtig);
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1200 : 1700);
    },
    leere() { male(r.zahlen); bild.classList.remove('richtig'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Zahlenstrahl: ein weiter Sprung für 5 × s, dann je Reihe ein kurzer ----------
function strahlBild(r) {
  // Der Strahl hört kurz hinter dem Ziel auf. So sind die kurzen Sprünge breit genug für ihre Schilder.
  const n = r.r * r.s, ende = n + Math.max(2, Math.ceil(r.s / 2)), X0 = 46, WEIT = 228 / ende, Y = 165, x = (z) => X0 + z * WEIT, { blau } = zerlege(r.r, r.s), ziel = loesung(r), w = wesen(160, 34), neu = svg('g');
  const sprung = (von, bis, klasse, hoch) => svg('path', { class: `sprung ${klasse}`, d: `M${x(von)} ${Y - 3}Q${x((von + bis) / 2)} ${Y - 3 - 2 * hoch} ${x(bis)} ${Y - 3}` });
  const bild = svg('g', { class: 'bild' },
    svg('line', { class: 'strahl', x1: x(0) - 4, x2: x(ende) + 4, y1: Y, y2: Y }),
    Array.from({ length: Math.floor(ende / 10) + 1 }, (_, k) => svg('line', { class: 'strahl', x1: x(k * 10), x2: x(k * 10), y1: Y - 6, y2: Y + 6 })),
    svg('text', { class: 'marke klein blass', x: x(0), y: Y + 20 }, '0'),
    sprung(0, blau, 'weit', 60), svg('text', { class: 'marke klein schrittzahl', x: x(blau / 2), y: Y - 69 }, `${FUENF} × ${r.s}`), svg('text', { class: 'marke', x: x(blau), y: Y + 24 }, String(blau)),
    Array.from({ length: r.r - FUENF }, (_, k) => sprung(blau + k * r.s, blau + (k + 1) * r.s, 'kurz gelbsprung', 20)),
    Array.from({ length: r.r - FUENF }, (_, k) => svg('text', { class: 'marke klein schrittzahl', x: x(blau + (k + 0.5) * r.s), y: Y - 29 }, `+${r.s}`)),
    svg('circle', { class: 'ziel offen', cx: x(ziel), cy: Y, r: 6 }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.r}×${r.s}` }, bild, w),
    async spiele(erg) {
      const a = Math.max(0, Math.min(ende, erg.antwort));
      neu.replaceChildren(svg('circle', { class: erg.richtig ? 'ziel gut rein' : 'ziel schlecht rein', cx: x(a), cy: Y, r: 8 }),
        svg('text', { class: erg.richtig ? 'marke gut' : 'marke schlecht', x: x(a), y: Y + 46 }, String(erg.antwort)));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: gelbe Reihen und Punkte je Reihe wählen ----------
function reglerBild(was, schritt) {
  const punkte = was === 'r' ? [[8, 6], [14, 6], [20, 6]] : [[14, 5], [14, 12], [14, 19]];
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' }, punkte.map(([cx, cy]) => svg('circle', { class: was === 'r' ? 'punkt da gelbpunkt' : 'punkt da', cx, cy: was === 'r' ? 12 : cy, r: 2.6 })),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { r: 6, s: 3 }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 34);
  const zahlR = el('b', {}, ''), zahlS = el('b', {}, ''), zahlN = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(FELDER_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['r', -1, '⋯−'], ['r', 1, '⋯+'], ['s', -1, '⋮−'], ['s', 1, '⋮+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    bild.replaceChildren(...feld(lage.r, lage.s, true).flat(3).filter(Boolean));
    zahlR.textContent = String(lage.r); zahlS.textContent = String(lage.s); zahlN.textContent = String(lage.r * lage.s);
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt)[x.was] === lage[x.was];
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    if (!gesehen.has(`${lage.r}×${lage.s}`)) {
      gesehen.add(`${lage.r}×${lage.s}`);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, FELDER_FUER_WEITER));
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

export const ort = { id: 'einmaleins', logik, ziffern: 2, zeigeSpielen, bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : feldBild(r)), knopf: () => null };
