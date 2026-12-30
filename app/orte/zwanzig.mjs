// Forest of Numbers, Ort „Über den Zehner“ (Entscheidung 13): seine Bilder und sein freies Spiel.
// Bild 1 ist das Zwanzigerfeld: zwei Reihen mit je 10 Plätzen. Die gelben Punkte füllen erst die obere Reihe bis
// zur 10, der Rest liegt in der unteren. Bild 2 ist der Zahlenstrahl bis 20 mit zwei Sprüngen: bis zur 10, dann weiter.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/zwanzig.mjs';

const { ZEHN, MAX, UEBER_FUER_WEITER, aendere, loesung, schritte } = logik;
const SICHT = '40 8 240 236', MITTE = 160, Z = 20, FX = 60, FY = 84;

// ---------- Das Zwanzigerfeld ----------
// Platz i (ab 0): zwei Reihen mit je 10, nach 5 eine kleine Lücke. Eine dritte Reihe fasst, was zu viel ist.
const px = (i) => FX + (i % ZEHN) * Z + (i % ZEHN >= 5 ? 4 : -4) + Z / 2, py = (i) => FY + Math.floor(i / ZEHN) * (Z + 10) + Z / 2;
const rahmen = () => Array.from({ length: MAX }, (_, i) => svg('rect', { class: 'zelle duenn', x: px(i) - Z / 2, y: py(i) - Z / 2, width: Z, height: Z, rx: 4 }));
const punkt = (i, klasse) => svg('circle', { class: `wuerfel ${klasse}`, cx: px(i), cy: py(i), r: 7.5 });

function feldBild(r) {
  const fehlt = r.zeile === 'fehlt', n = fehlt ? r.a + r.b : loesung(r), minus = r.zeile === 'minus', w = wesen(MITTE, 34), neu = svg('g');
  // Fehlt eine Zahl (8 + ☐ = 13), sind ihre Plätze weiß mit blauem, gestricheltem Rand wie das Feld in der Rechnung.
  // Plus: a blaue, dann b gelbe. Minus: Von a Punkten sind die letzten b durchgestrichen.
  const punkte = Array.from({ length: minus ? r.a : r.a + r.b }, (_, i) => punkt(i, minus ? (i < n ? 'da' : 'fort') : (i < r.a ? 'da' : fehlt ? 'gesucht' : 'da dazu')));
  const striche = minus ? Array.from({ length: r.b }, (_, k) => svg('line', { class: 'strich-weg duenn', x1: px(n + k) - 7, y1: py(n + k) + 7, x2: px(n + k) + 7, y2: py(n + k) - 7 })) : [];
  const bild = svg('g', { class: 'bild' }, rahmen(), punkte, striche, neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.a}${minus ? '−' : '+'}${r.b}` }, bild, w),
    async spiele(erg) {
      // Die gelegten Punkte füllen die gesuchten Plätze von vorn.
      if (fehlt) punkte.slice(r.a, r.a + Math.min(erg.antwort, r.b)).forEach((p) => p.setAttribute('class', 'wuerfel da dazu'));
      for (const p of punkte.slice(n - Math.min(erg.fehlt, n), n)) p.classList.add('loch');
      neu.replaceChildren(...Array.from({ length: Math.min(erg.zuViel, 30 - n) }, (_, k) => punkt(n + k, 'zuviel fallen')));
      if (erg.richtig) bild.classList.add('richtig');
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); if (fehlt) punkte.slice(r.a).forEach((p) => p.setAttribute('class', 'wuerfel gesucht')); for (const p of punkte) p.classList.remove('loch'); bild.classList.remove('richtig'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Zahlenstrahl bis 20: zwei Sprünge über die 10 ----------
function strahlBild(r) {
  const y = 160, x = (z) => 60 + z * 10, n = loesung(r), minus = r.zeile === 'minus', w = wesen(MITTE, 34), neu = svg('g');
  const bogen = (von, nach) => svg('path', { class: minus ? 'sprung zurueck' : 'sprung', d: `M${x(von)} ${y - 8}Q${x((von + nach) / 2)} ${y - 20 - Math.abs(nach - von) * 9} ${x(nach)} ${y - 8}` });
  const [erst, dann] = schritte(r);
  // Über jedem Sprung steht seine Weite: So sieht man, wie die zweite Zahl in zwei Teile zerfällt.
  const weite = (von, nach, d) => svg('text', { class: 'marke', x: x((von + nach) / 2), y: y - 22 - d * 4.5 - 6 }, String(d));
  const bild = svg('g', { class: 'bild' },
    svg('line', { class: 'strahl', x1: x(0) - 8, x2: x(MAX) + 8, y1: y, y2: y }),
    Array.from({ length: MAX + 1 }, (_, z) => svg('line', { class: 'strahl', x1: x(z), x2: x(z), y1: y - (z % 5 ? 3 : 7), y2: y + (z % 5 ? 3 : 7) })),
    [0, 10, 20].map((z) => svg('text', { class: z === ZEHN ? 'marke' : 'marke klein', x: x(z), y: y + 24 }, String(z))),
    bogen(r.a, ZEHN), bogen(ZEHN, n), weite(r.a, ZEHN, erst), weite(ZEHN, n, dann),
    svg('circle', { class: 'landung', cx: x(r.a), cy: y, r: 6 }), svg('text', { class: 'marke', x: x(r.a), y: y + 42 }, String(r.a)), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.a}${minus ? '−' : '+'}${r.b}` }, bild, w),
    async spiele(erg) {
      const a = Math.min(erg.antwort, MAX + 1);
      neu.replaceChildren(svg('circle', { class: erg.richtig ? 'ziel gut rein' : 'ziel schlecht rein', cx: x(a), cy: y, r: 9 }));
      if (erg.richtig) bild.classList.add('richtig');
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); bild.classList.remove('richtig'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: blaue und gelbe Punkte legen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let paar = { a: 8, b: 0 }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 34);
  const zahlA = el('b', {}, ''), zahlB = el('b', {}, ''), zahlN = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(UEBER_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['a', -1, '●−'], ['a', 1, '●+'], ['b', -1, '○−'], ['b', 1, '○+']].map(([seite, schritt, name]) =>
    ({ seite, schritt, knopf: el('button', { class: `neben farbe-${seite}`, 'aria-label': name, onclick: () => tipp(seite, schritt) }, schritt > 0 ? ZEICHEN.plus() : ZEICHEN.minus()) }));
  const lockt = regler.at(3).knopf;
  function male(neuAb = Infinity) {
    const n = paar.a + paar.b;
    bild.replaceChildren(...Array.from({ length: n }, (_, i) => punkt(i, `${i < paar.a ? 'da' : 'da dazu'}${i >= neuAb ? ' rein' : ''}`)));
    zahlA.textContent = String(paar.a); zahlB.textContent = String(paar.b); zahlN.textContent = String(n);
    for (const x of regler) x.knopf.disabled = aendere(paar, x.seite, x.schritt)[x.seite] === paar[x.seite];
  }
  function tipp(seite, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    const vorher = paar.a + paar.b;
    paar = aendere(paar, seite, schritt);
    const n = paar.a + paar.b;
    male(seite === 'b' && schritt > 0 ? vorher : Infinity);
    // Es zählt jede neue Summe über 10, bei der die gelben Punkte über die Reihe hinausgehen
    if (n > ZEHN && paar.a < ZEHN && paar.b > 0 && !gesehen.has(`${paar.a}+${paar.b}`)) {
      gesehen.add(`${paar.a}+${paar.b}`);
      if (vorher <= ZEHN) bewege(w, 'hopp');
      ziel.setze(gesehen.size);
      if (gesehen.size >= UEBER_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, zahlA, el('span', {}, '+'), zahlB, el('span', {}, '='), zahlN),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, rahmen(), bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('b', 1));
  }
}

export const ort = {
  id: 'zwanzig', logik, ziffern: 2, zeigeSpielen,
  bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : feldBild(r)),
  knopf: () => null,
};
