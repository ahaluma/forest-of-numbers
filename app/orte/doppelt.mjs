// Forest of Numbers, Ort „Verdoppeln und Halbieren“ (Entscheidung 11): seine Bilder und sein freies Spiel.
// Bild 1 ist der Spiegel: Punkte auf der einen Seite, ihr Spiegelbild auf der anderen. Bild 2 sind zwei gleich hohe
// Türme. In beiden Bildern gibt es eine erste und eine zweite Seite mit gleich vielen.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/doppelt.mjs';

const { MAX, MENGEN_FUER_WEITER, lege } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// Das Stück Nummer i (ab 0) auf einer Seite. seite: −1 die erste (am Anfang), +1 die zweite.
// Spiegel: zwei Spalten je Seite, von der Mitte nach außen und von oben nach unten. Türme: von unten nach oben.
const FORM = {
  spiegel: (i, seite, klasse) => svg('circle', { class: `wuerfel ${klasse}`, cx: MITTE + seite * (26 + (i % 2) * 30), cy: 76 + Math.floor(i / 2) * 30, r: 12 }),
  tuerme: (i, seite, klasse) => svg('rect', { class: `wuerfel ${klasse}`, x: MITTE + seite * 44 - 17, y: 222 - i * 17, width: 34, height: 15, rx: 4 }),
};
const mitte = (form) => (form === 'spiegel' ? svg('line', { class: 'spiegel', x1: MITTE, x2: MITTE, y1: 58, y2: 232 }) : svg('line', { class: 'strahl', x1: 70, x2: 250, y1: 240, y2: 240 }));

// halb: Beim Halbieren liegen beide Seiten gleich da. Beim Verdoppeln ist die zweite Seite das blasse Spiegelbild.
function bildVon(n, form, halb) {
  const stueck = FORM[form], w = wesen(MITTE, 34), neu = svg('g');
  const zweite = Array.from({ length: n }, (_, i) => stueck(i, 1, halb ? 'da' : 'da abbild'));
  const bild = svg('g', { class: 'bild' }, mitte(form), Array.from({ length: n }, (_, i) => stueck(i, -1, 'da')), zweite, neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${n}` }, bild, w),
    async spiele(erg) {
      // Auf der zweiten Seite: Was der Antwort fehlt, wird leer. Was sie zu viel hat, liegt rot dahinter und fällt.
      for (const s of zweite.slice(n - Math.min(erg.fehlt, n))) s.classList.add('loch');
      neu.replaceChildren(...Array.from({ length: Math.min(erg.zuViel, 12 - n) }, (_, k) => stueck(n + k, 1, 'zuviel fallen')));
      if (erg.richtig) bild.classList.add('richtig');
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); for (const s of zweite) s.classList.remove('loch'); bild.classList.remove('richtig'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Punkte vor den Spiegel legen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let n = 0, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 34);
  const zahlA = el('b', {}, '0'), zahlB = el('b', {}, '0'), zahlN = el('b', { class: 'gesamt' }, '0');
  const ziel = ziele(MENGEN_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const plus = el('button', { class: 'neben puls', 'aria-label': '+', onclick: () => tipp(1) }, ZEICHEN.plus());
  const minus = el('button', { class: 'neben', 'aria-label': '−', disabled: true, onclick: () => tipp(-1) }, ZEICHEN.minus());
  function tipp(richtung) {
    if (!getippt) { getippt = true; plus.classList.remove('puls'); }
    const neu = lege(n, richtung);
    if (neu === n) return;
    const dazu = neu > n;
    n = neu;
    // Der neue Punkt und sein Spiegelbild springen zugleich hinein
    bild.replaceChildren(...[-1, 1].flatMap((seite) => Array.from({ length: n }, (_, i) => FORM.spiegel(i, seite, `${seite > 0 ? 'da abbild' : 'da'}${dazu && i === n - 1 ? ' rein' : ''}`))));
    zahlA.textContent = String(n); zahlB.textContent = String(n); zahlN.textContent = String(2 * n);
    plus.disabled = n >= MAX; minus.disabled = n <= 0;
    if (n > 0 && !gesehen.has(n)) {
      gesehen.add(n);
      bewege(w, 'hopp');
      ziel.setze(gesehen.size);
      if (gesehen.size >= MENGEN_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, mitte('spiegel'), bild, w)),
    el('div', { class: 'zaehler rechnung' }, zahlA, el('span', {}, '+'), zahlB, el('span', {}, '='), zahlN),
    el('div', { class: 'weiter' }, minus, plus, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(plus)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = {
  id: 'doppelt', logik, ziffern: 2, zeigeSpielen,
  bild: (r) => bildVon(r.n, r.bild === 'tuerme' ? 'tuerme' : 'spiegel', r.zeile === 'halb'),
  knopf: () => null,
};
