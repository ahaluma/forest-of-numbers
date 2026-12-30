// Forest of Numbers, Ort „Brüche als Teile“ (Entscheidung 21): seine Bilder und sein freies Spiel.
// Bild 1 ist der Streifen: ein Ganzes aus gleichen Teilen nebeneinander. Bild 2 ist der Kreis aus gleichen Stücken.
// Was ein Rätsel ist, steht in src/orte/bruch.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zuViel } from '../basis.mjs';
import * as logik from '../../src/orte/bruch.mjs';

const { BRUECHE_FUER_WEITER, aendere, zaehlt } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// ---------- Die zwei Formen ----------
// Jede Form zeichnet Teil i von n mit einer Klasse und kennt die Mitte des Teils für eine Zahl.
const FORM = {
  streifen: (n) => {
    const X0 = 56, BREIT = 208, Y = 100, HOCH = 56, b = BREIT / n;
    return {
      teil: (i, klasse) => svg('rect', { class: `teil ${klasse}`, x: X0 + i * b + 1.5, y: Y, width: b - 3, height: HOCH, rx: 6 }),
      mitte: (i) => ({ x: X0 + (i + 0.5) * b, y: Y + HOCH / 2 + 6 }),
    };
  },
  kreis: (n) => {
    const CY = 136, R = 76, ecke = (w, r = R) => ({ x: MITTE + r * Math.sin(w), y: CY - r * Math.cos(w) }), w = (i) => (i / n) * 2 * Math.PI;
    return {
      teil: (i, klasse) => { const a = ecke(w(i)), e = ecke(w(i + 1)); return svg('path', { class: `teil ${klasse}`, d: `M${MITTE} ${CY}L${a.x} ${a.y}A${R} ${R} 0 0 1 ${e.x} ${e.y}Z` }); },
      mitte: (i) => { const m = ecke(w(i + 0.5), R * 0.62); return { x: m.x, y: m.y + 6 }; },
    };
  },
};
// n Teile, die ersten k gefärbt. klassen(i) kann einzelne Teile anders färben, zahlen(i) setzt eine Zahl in ein Teil.
function ganzes(form, n, k, { klassen = () => null, zahlen = () => null } = {}) {
  const f = FORM[form](n);
  return [Array.from({ length: n }, (_, i) => f.teil(i, klassen(i) ?? (i < k ? 'voll' : 'frei'))),
    Array.from({ length: n }, (_, i) => (zahlen(i) === null ? null : svg('text', { class: `teilnummer${i < k ? ' hell' : ''}`, x: f.mitte(i).x, y: f.mitte(i).y }, String(zahlen(i)))))];
}

function bruchBild(r) {
  const form = r.bild === 'kreis' ? 'kreis' : 'streifen', w = wesen(MITTE, form === 'kreis' ? 30 : 50), bild = svg('g', { class: 'bild' });
  // Bei der Frage nach dem Bild und beim Ganzen ist der Streifen zuerst leer, beim Ergänzen sind k Teile gefärbt.
  const start = r.frage === 'bild' || r.frage === 'ganz' ? 0 : r.k;
  const male = (wahl, dazu = []) => bild.replaceChildren(...ganzes(form, r.n, start, wahl).flat(3).filter(Boolean), ...dazu);
  male();
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.k}/${r.n}` }, bild, w),
    async spiele(erg) {
      const art = erg.richtig ? 'gut' : 'schlecht', a = erg.antwort;
      if (!erg.richtig && (r.frage === 'zaehler' || r.frage === 'nenner')) {
        // Das Bild zählt so weit, wie die Antwort sagt. Ein Teil ohne Nummer wurde vergessen, eine Nummer in einem
        // leeren Teil ist zu viel. Mehr Teile, als es gibt, stehen als leere Kästchen
        // darunter, dann ohne Nummern: Die letzte wäre die Lösung.
        male({ zahlen: (i) => (i < a && a <= r.n ? i + 1 : null) }, zuViel(a - r.n, MITTE, form === 'kreis' ? 218 : 168));
      } else if (r.frage === 'zaehler') {
        // Das Bild zählt die gefärbten Teile ab: 1, 2, 3
        male({ zahlen: (i) => (i < r.k ? i + 1 : null) });
      } else if (r.frage === 'nenner') {
        // Das Bild zählt alle Teile ab
        male({ zahlen: (i) => i + 1 });
      } else {
        // Das Bild färbt so viele Teile, wie die Antwort sagt. Was fehlt, bleibt leer und rot gestrichelt.
        const bis = Math.min(start + a, r.n), soll = r.frage === 'bild' ? r.k : r.n;
        male({ klassen: (i) => (i >= start && i < bis ? `neu ${art}` : i >= bis && i < soll && !erg.richtig ? 'loch' : null) });
      }
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 1700);
    },
    leere() { male(); w.classList.remove('hopp', 'nein'); },
  };
}

// Ein Knopf bei der Frage nach dem Bild: ein kleiner Streifen mit n gefärbten von r.n Teilen
function knopf(n, r) {
  const b = 72 / r.n;
  return svg('svg', { viewBox: '0 0 80 30', 'aria-hidden': 'true' }, Array.from({ length: r.n }, (_, i) => svg('rect', { class: `teil ${i < n ? 'voll' : 'frei'}`, x: 4 + i * b + 0.8, y: 5, width: b - 1.6, height: 20, rx: 2.5 })));
}

// Ein Bruch als Text: oben, Bruchstrich, unten
const bruch = (oben, unten) => el('span', { class: 'bruch' }, oben, el('i', { class: 'bruchstrich' }), unten);

// ---------- Freies Spiel: einen Streifen teilen und Teile färben ----------
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'n' ? [svg('rect', { class: 'teil frei', x: 3, y: 5, width: 8, height: 14, rx: 2 }), svg('rect', { class: 'teil frei', x: 12, y: 5, width: 8, height: 14, rx: 2 })]
      : svg('rect', { class: 'teil voll', x: 6, y: 5, width: 11, height: 14, rx: 2 }),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { n: 2, k: 0 }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 50);
  const oben = el('b', {}, ''), unten = el('b', {}, ''), gleich = el('span', { class: 'ganzes versteckt' }, '= 1');
  const ziel = ziele(BRUECHE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['k', -1, '■−'], ['k', 1, '■+'], ['n', -1, '□−'], ['n', 1, '□+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    bild.replaceChildren(...ganzes('streifen', lage.n, lage.k).flat(3).filter(Boolean));
    oben.textContent = String(lage.k); unten.textContent = String(lage.n);
    // Sind alle Teile gefärbt, ist es wieder das Ganze: 4/4 = 1
    gleich.classList.toggle('versteckt', lage.k !== lage.n);
    for (const x of regler) { const neu = aendere(lage, x.was, x.schritt); x.knopf.disabled = neu.n === lage.n && neu.k === lage.k; }
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    if (lage.k === lage.n) bewege(w, 'hopp');
    if (zaehlt(lage) && !gesehen.has(`${lage.k}/${lage.n}`)) {
      gesehen.add(`${lage.k}/${lage.n}`);
      ziel.setze(Math.min(gesehen.size, BRUECHE_FUER_WEITER));
      if (gesehen.size >= BRUECHE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, bruch(oben, unten), gleich),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('k', 1));
  }
}

export const ort = { id: 'bruch', logik, ziffern: 2, zeigeSpielen, bild: bruchBild, knopf };
