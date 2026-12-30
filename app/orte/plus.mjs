// Forest of Numbers, Ort „Plus und Minus bis 10“ (Entscheidung 11): seine Bilder und sein freies Spiel.
// Bild 1 ist das Zehnerfeld: Bei Plus kommen gelbe Punkte zu den blauen, bei Minus sind Punkte durchgestrichen.
// Bild 2 ist der Zahlenstrahl von 0 bis 10: Plus ist ein Sprung nach vorn, Minus ein Sprung zurück.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/plus.mjs';

const { MAX, SCHRITTE_FUER_WEITER, schritt, loesung } = logik;
const SICHT = '40 8 240 236', MITTE = 160, Z = 40, FX = 60;

// ---------- Das Zehnerfeld ----------
// Platz i (0 bis 9) im Feld, darunter eine dritte Reihe für das, was nicht mehr hineinpasst
const platz = (i, y0) => ({ cx: FX + (i % 5) * Z + Z / 2, cy: y0 + Math.floor(i / 5) * Z + Z / 2 });
const rahmen = (y0) => Array.from({ length: MAX }, (_, i) => svg('rect', { class: 'zelle', x: FX + (i % 5) * Z, y: y0 + Math.floor(i / 5) * Z, width: Z, height: Z, rx: 6 }));
const punkt = (i, y0, klasse) => svg('circle', { class: `wuerfel ${klasse}`, ...platz(i, y0), r: 14 });

function feldBild(r) {
  const fehlt = r.zeile === 'fehlt', y0 = 70, n = fehlt ? r.a + r.b : loesung(r), minus = r.zeile === 'minus', w = wesen(MITTE, 34), neu = svg('g');
  // Fehlt eine Zahl (3 + ☐ = 7), sind ihre Plätze weiß mit blauem, gestricheltem Rand wie das Feld in der Rechnung.
  // Plus: a blaue, dann b gelbe. Minus: Die letzten b von a sind durchgestrichen.
  const punkte = Array.from({ length: minus ? r.a : r.a + r.b }, (_, i) => punkt(i, y0, minus ? (i < n ? 'da' : 'fort') : (i < r.a ? 'da' : fehlt ? 'gesucht' : 'da dazu')));
  const striche = minus ? Array.from({ length: r.b }, (_, k) => { const { cx, cy } = platz(n + k, y0); return svg('line', { class: 'strich-weg', x1: cx - 13, y1: cy + 13, x2: cx + 13, y2: cy - 13 }); }) : [];
  const bild = svg('g', { class: 'bild' }, rahmen(y0), punkte, striche, neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.a}${minus ? '−' : '+'}${r.b}` }, bild, w),
    async spiele(erg) {
      // Was der Antwort fehlt, wird leer: die letzten Punkte des Ergebnisses. Was sie zu viel hat, liegt rot dahinter.
      // Die gelegten Punkte füllen die gesuchten Plätze von vorn.
      if (fehlt) punkte.slice(r.a, r.a + Math.min(erg.antwort, r.b)).forEach((p) => p.setAttribute('class', 'wuerfel da dazu'));
      for (const p of punkte.slice(n - Math.min(erg.fehlt, n), n)) p.classList.add('loch');
      neu.replaceChildren(...Array.from({ length: Math.min(erg.zuViel, 15 - n) }, (_, k) => punkt(n + k, y0, 'zuviel fallen')));
      if (erg.richtig) bild.classList.add('richtig');
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); if (fehlt) punkte.slice(r.a).forEach((p) => p.setAttribute('class', 'wuerfel gesucht')); for (const p of punkte) p.classList.remove('loch'); bild.classList.remove('richtig'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Zahlenstrahl von 0 bis 10 ----------
const X0 = 60, EINS = 20, sx = (z) => X0 + z * EINS;
function strahl(y) {
  return [svg('line', { class: 'strahl', x1: sx(0) - 8, x2: sx(MAX) + 8, y1: y, y2: y }),
    Array.from({ length: MAX + 1 }, (_, z) => [svg('line', { class: 'strahl', x1: sx(z), x2: sx(z), y1: y - 6, y2: y + 6 }),
      svg('text', { class: z % 5 ? 'marke klein' : 'marke', x: sx(z), y: y + 24 }, String(z))])];
}
const sprung = (von, nach, y) => svg('path', { class: nach < von ? 'sprung zurueck' : 'sprung', d: `M${sx(von)} ${y - 8}Q${sx((von + nach) / 2)} ${y - 22 - Math.abs(nach - von) * 9} ${sx(nach)} ${y - 8}` });

function strahlBild(r) {
  const y = 150, n = loesung(r), w = wesen(MITTE, 34), neu = svg('g');
  // Der Sprung in einzelnen Schritten, damit man sie zählen kann. Der Start ist ein voller Punkt.
  const richtung = r.zeile === 'minus' ? -1 : 1;
  const bild = svg('g', { class: 'bild' }, strahl(y), Array.from({ length: r.b }, (_, k) => sprung(r.a + richtung * k, r.a + richtung * (k + 1), y)),
    svg('circle', { class: 'landung', cx: sx(r.a), cy: y, r: 6 }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.a}${richtung < 0 ? '−' : '+'}${r.b}` }, bild, w),
    async spiele(erg) {
      const a = Math.min(erg.antwort, MAX + 1);
      neu.replaceChildren(svg('circle', { class: erg.richtig ? 'ziel gut rein' : 'ziel schlecht rein', cx: sx(a), cy: y, r: 10 }));
      if (erg.richtig) bild.classList.add('richtig');
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); bild.classList.remove('richtig'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Schritte vor und zurück ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let n = 0, getippt = false, schritte = 0, zurueckGegangen = false;
  const y0 = 46, y = 190, punkte = svg('g'), wo = svg('g'), w = wesen(MITTE, 22);
  const teile = [0, 1, 2, 3, 4].map((i) => el(i % 2 ? 'span' : 'b', {}, ''));
  const ziel = ziele(SCHRITTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const plus = el('button', { class: 'neben puls', 'aria-label': '+', onclick: () => tipp(1) }, ZEICHEN.plus());
  const minus = el('button', { class: 'neben', 'aria-label': '−', disabled: true, onclick: () => tipp(-1) }, ZEICHEN.minus());
  function male(letzter = null) {
    punkte.replaceChildren(...Array.from({ length: n }, (_, i) => punkt(i, y0, i === n - 1 && letzter?.at(1) === '+' ? 'da rein' : 'da')));
    wo.replaceChildren(letzter && sprung(letzter.at(0), letzter.at(4), y), svg('circle', { class: 'landung', cx: sx(n), cy: y, r: 7 }));
    (letzter ?? ['', '', '', '', '']).forEach((t, i) => { teile.at(i).textContent = String(t); });
    plus.disabled = n >= MAX; minus.disabled = n <= 0;
  }
  function tipp(richtung) {
    if (!getippt) { getippt = true; plus.classList.remove('puls'); }
    const erg = schritt(n, richtung);
    if (!erg.rechnung) return;
    n = erg.n; schritte += 1; zurueckGegangen ||= richtung < 0;
    male(erg.rechnung);
    if (n === MAX || n === 0) bewege(w, 'hopp');
    ziel.setze(Math.min(schritte, SCHRITTE_FUER_WEITER - (zurueckGegangen ? 0 : 1)));
    if (schritte >= SCHRITTE_FUER_WEITER && zurueckGegangen) weiter.classList.replace('versteckt', 'puls');
  }
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, teile),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: '40 0 240 230' }, rahmen(y0), punkte, strahl(y), wo, w)),
    el('div', { class: 'weiter' }, minus, plus, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(plus)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = {
  id: 'plus', logik, ziffern: 2, zeigeSpielen,
  bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : feldBild(r)),
  knopf: () => null,
};
