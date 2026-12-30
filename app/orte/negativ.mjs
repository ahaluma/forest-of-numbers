// Forest of Numbers, Ort „Unter null“ (Entscheidung 25): seine Bilder und sein freies Spiel.
// Bild 1 ist der Turm: ein senkrechter Zahlenstrahl von −10 bis 10, unter der Null steht Wasser. Bild 2 ist derselbe
// Zahlenstrahl waagerecht. Was ein Rätsel ist, steht in src/orte/negativ.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/negativ.mjs';

const { RAND, ZAHLEN_FUER_WEITER, schreibe, aendere, zaehlt, start, wert } = logik;
const SICHT = '40 8 240 236', WEIT = 10.4;

// ---------- Der Zahlenstrahl, senkrecht (Turm) oder waagerecht ----------
// punkt(z): der Strich der Zahl z. platz(z): wo das Wesen bei z steht. schild(z): wo die Zahl neben dem Wesen steht.
function strahl(senkrecht) {
  const punkt = senkrecht ? (z) => ({ x: 130, y: 126 - z * WEIT }) : (z) => ({ x: 160 + z * WEIT, y: 164 });
  const platz = senkrecht ? (z) => ({ x: 166, y: punkt(z).y }) : (z) => ({ x: punkt(z).x, y: 138 });
  const schild = senkrecht ? (z) => ({ x: 200, y: punkt(z).y + 5 }) : (z) => ({ x: punkt(z).x, y: 116 });
  const zahlen = Array.from({ length: 2 * RAND + 1 }, (_, i) => i - RAND);
  const strich = (z) => { const p = punkt(z), l = z % 5 ? 4 : 8; return senkrecht ? { x1: p.x - l, x2: p.x + l, y1: p.y, y2: p.y } : { x1: p.x, x2: p.x, y1: p.y - l, y2: p.y + l }; };
  const fest = svg('g', {},
    // Unter der Null ist Wasser.
    senkrecht ? svg('rect', { class: 'wasser', x: 40, y: 126, width: 240, height: 118 }) : svg('rect', { class: 'wasser', x: 40, y: 150, width: 120, height: 94 }),
    senkrecht ? svg('line', { class: 'strahl', x1: 130, x2: 130, y1: punkt(RAND).y - 4, y2: punkt(-RAND).y + 4 }) : svg('line', { class: 'strahl', x1: punkt(-RAND).x - 4, x2: punkt(RAND).x + 4, y1: 164, y2: 164 }),
    zahlen.map((z) => svg('line', { class: 'strahl', ...strich(z) })),
    zahlen.filter((z) => z % 5 === 0).map((z) => svg('text', { class: z ? 'marke' : 'marke null', ...(senkrecht ? { x: 104, y: punkt(z).y + 5 } : { x: punkt(z).x, y: 192 }) }, schreibe(z))));
  // Das Wesen, klein, an seinem Platz
  // Ein kurzer Strich zeigt vom Wesen auf seinen Strich am Zahlenstrahl.
  const w = wesen(0, 0), figur = svg('g', { class: 'figur' },
    svg('line', { class: 'zeiger duenn', ...(senkrecht ? { x1: -29, x2: -13, y1: 0, y2: 0 } : { x1: 0, x2: 0, y1: 13, y2: 21 }) }), svg('g', { transform: 'scale(.62)' }, w));
  const setze = (z) => { const p = platz(z); figur.setAttribute('transform', `translate(${p.x} ${p.y})`); figur.dataset.z = String(z); };
  return { punkt, platz, schild, fest, figur, w, setze };
}

function strahlBild(r) {
  const s = strahl(r.bild === 'turm'), von = start(r), bis = wert(r), richtung = Math.sign(bis - von), neu = svg('g');
  const innen = (z) => Math.max(-RAND, Math.min(RAND, z));
  // Der Weg: ein Punkt auf jedem Strich, über den das Wesen geht, und ein offener Kreis am Ende
  const weg = r.frage === 'lage' ? [] : [
    Array.from({ length: Math.abs(bis - von) - 1 }, (_, k) => svg('circle', { class: 'wegpunkt', cx: s.punkt(von + richtung * (k + 1)).x, cy: s.punkt(von + richtung * (k + 1)).y, r: 3 })),
    svg('circle', { class: 'ziel offen', cx: s.punkt(bis).x, cy: s.punkt(bis).y, r: 5 }),
    svg('text', { class: 'marke start', x: s.schild(von).x, y: s.schild(von).y }, schreibe(von))];
  const startSchild = weg.at(-1);
  // Liegt eine Zahl nah am Start, rückt sie eine Reihe weiter, damit die beiden Schilder sich nicht überdecken.
  const schildFrei = (z) => { const t = s.schild(z), nah = startSchild && Math.abs(z - von) < 3; return !nah ? t : r.bild === 'turm' ? { x: t.x + 32, y: t.y } : { x: t.x, y: t.y - 18 }; };
  s.setze(von);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img' }, svg('g', { class: 'bild' }, s.fest, weg, neu), s.figur),
    async spiele(erg) {
      const meiner = laufNr();
      // Das Wesen geht den Weg Schritt für Schritt.
      if (startSchild) startSchild.classList.add('blass');
      for (let z = von; z !== bis; ) { z += richtung; s.setze(z); await warte(170); if (meiner !== laufNr()) return; }
      if (erg.richtig) neu.replaceChildren(svg('text', { class: 'marke gut', ...schildFrei(bis) }, schreibe(bis)));
      // Falsch: Ein roter Kreis zeigt, wo die Antwort liegt. Das Wesen steht woanders.
      else {
        const a = innen(erg.antwort), p = s.platz(a), t = schildFrei(a);
        neu.replaceChildren(svg('circle', { class: 'ziel schlecht', cx: p.x, cy: p.y, r: 13 }), svg('text', { class: 'marke schlecht', x: t.x, y: t.y }, schreibe(erg.antwort)));
      }
      bewege(s.w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 1800);
    },
    leere() { neu.replaceChildren(); s.setze(von); if (startSchild) startSchild.classList.remove('blass'); s.w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: am Turm hinauf und hinunter ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = 3, getippt = false;
  const gesehen = new Set(), s = strahl(true);
  const zahl = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(ZAHLEN_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (schritt) => `${schritt > 0 ? '+' : '−'}${Math.abs(schritt)}`;
  const regler = [-1, 1, -5, 5].map((schritt) => ({ schritt, knopf: el('button', { class: 'neben schritt-knopf', 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.at(0).knopf;
  function male() {
    s.setze(lage);
    zahl.textContent = schreibe(lage);
    zahl.classList.toggle('unten', lage < 0);
    for (const x of regler) x.knopf.disabled = aendere(lage, x.schritt) === lage;
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    const vorher = lage;
    lage = aendere(lage, schritt);
    male();
    // Durch die Null: Das Wesen taucht ein oder auf.
    if (Math.sign(vorher) !== Math.sign(lage) && vorher !== 0 && lage !== 0) bewege(s.w, 'hopp');
    if (zaehlt(lage) && !gesehen.has(lage)) {
      gesehen.add(lage);
      ziel.setze(Math.min(gesehen.size, ZAHLEN_FUER_WEITER));
      if (gesehen.size >= ZAHLEN_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler' }, zahl),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, s.fest, s.figur)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(-1));
  }
}

export const ort = { id: 'negativ', logik, ziffern: 1, zeigeSpielen, bild: strahlBild, knopf: () => null };
