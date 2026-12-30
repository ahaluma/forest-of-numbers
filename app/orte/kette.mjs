// Forest of Numbers, Ort „Muster aus Farben und Formen“ (Entscheidung 67): seine Bilder und sein freies Spiel.
// Bild 1 ist die Kette: alle Perlen auf einer Schnur. Bild 2 sind die Reihen: jede Gruppe in einer eigenen Reihe, so
// steht in jeder Spalte immer dasselbe. Was ein Rätsel ist, steht in src/orte/kette.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import { form, formBild } from '../formen.mjs';
import * as logik from '../../src/orte/kette.mjs';

const { PERLEN, PLATZ, GRUPPE_MAX, WERTE_FUER_WEITER, element, istZahl, aendere, zaehlt } = logik;
const SICHT = '0 0 320 240', MITTE = 160;

// Eine Perle oder eine Zahl an ihrer Stelle
const perle = (x, wo, r) => (typeof x === 'number'
  ? svg('g', {}, svg('circle', { class: 'zahlperle', cx: wo.x, cy: wo.y, r }), svg('text', { class: 'marke perlzahl', x: wo.x, y: wo.y + 6 }, String(x)))
  : form(x, wo.x, wo.y + (x === '▲' ? r * 0.18 : 0), r));
const ring = (wo, r, klasse) => svg('circle', { class: klasse, cx: wo.x, cy: wo.y, r: r + 4 });

// Wo die Stellen liegen. Die Klammer oder der Rahmen fasst eine Gruppe zusammen.
function lageKette(n) {
  const k = 304 / PLATZ, x0 = MITTE - ((n - 1) * k) / 2;
  return { r: 13, wo: (i) => ({ x: x0 + i * k, y: 122 }), schnur: svg('line', { class: 'schnur', x1: x0 - 14, x2: x0 + (n - 1) * k + 14, y1: 122, y2: 122 }),
    gruppe: (g, l) => { const a = x0 + g * l * k - 14, b = x0 + (Math.min((g + 1) * l, n) - 1) * k + 14; return svg('path', { class: 'gruppenklammer', d: `M${a} 148v8H${b}v-8` }); } };
}
function lageReihen(n, l) {
  const reihen = Math.ceil(n / l), k = Math.min(48, 176 / reihen), x0 = MITTE - ((l - 1) * 52) / 2, y0 = 146 - ((reihen - 1) * k) / 2;
  return { r: Math.min(17, k * 0.37), wo: (i) => ({ x: x0 + (i % l) * 52, y: y0 + Math.floor(i / l) * k }), schnur: null,
    gruppe: (g) => svg('rect', { class: 'gruppenklammer', x: x0 - 26, y: y0 + g * k - k / 2 + 2, width: (l - 1) * 52 + 52, height: k - 4, rx: 10 }) };
}
function musterBild(r) {
  const l = r.gruppe.length, L = r.bild === 'kette' ? lageKette(r.n) : lageReihen(r.n, l), neu = svg('g'), w = wesen(MITTE, 26), da = L.wo(r.f);
  const bild = svg('g', { class: 'bild' }, L.schnur, r.bild === 'reihen' && Array.from({ length: Math.ceil(r.n / l) }, (_, g) => L.gruppe(g, l)),
    Array.from({ length: r.n }, (_, i) => (i === r.f ? svg('circle', { class: 'luecke', cx: da.x, cy: da.y, r: L.r + 2 }) : perle(element(r, i), L.wo(i), L.r))), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: `translate(${MITTE} 26) scale(.8) translate(${-MITTE} -26)` }, w)),
    async spiele(erg) {
      const teile = [erg.antwort !== '' && erg.antwort !== 0 && perle(erg.antwort, da, L.r), ring(da, L.r, erg.richtig ? 'gutring' : 'falschrahmen')];
      // Falsch: Die erste Gruppe wird eingerahmt. Damit kann das Kind vergleichen, was sich wiederholt.
      if (!erg.richtig) return zeigeFalsch(neu, w, [...teile, r.bild === 'kette' && L.gruppe(0, l)]);
      neu.replaceChildren(...teile.filter(Boolean), ...(r.bild === 'kette' ? Array.from({ length: Math.ceil(r.n / l) }, (_, g) => L.gruppe(g, l)) : []));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: eine Gruppe bauen, die Kette wiederholt sie ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let gruppe = [], getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 26), oben = el('div', { class: 'zaehler rechnung perlenreihe' });
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [...PERLEN, 'weg'].map((was) => ({ was, knopf: el('button', { class: 'neben', 'aria-label': was === 'weg' ? '⌫' : was, onclick: () => tipp(was) }, was === 'weg' ? ZEICHEN.weg() : formBild(was)) }));
  const lockt = regler.at(0).knopf;
  function male() {
    // Oben steht die Gruppe, die sich wiederholt, im Bild die ganze Kette in zwei Reihen
    oben.replaceChildren(...Array.from({ length: GRUPPE_MAX }, (_, i) => (gruppe[i] ? formBild(gruppe[i]) : el('i', { class: 'platz' }))));
    const l = gruppe.length, zeilen = [0, 1, 2];
    bild.replaceChildren(...zeilen.map((z) => svg('line', { class: 'schnur', x1: 12, x2: 308, y1: 92 + z * 50, y2: 92 + z * 50 })),
      ...(l ? zeilen.flatMap((z) => Array.from({ length: 8 }, (_, i) => perle(gruppe[(z * 8 + i) % l], { x: 31 + i * 37, y: 92 + z * 50 }, 15))) : []));
    for (const x of regler) x.knopf.disabled = aendere(gruppe, x.was).length === l;
  }
  function tipp(was) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    gruppe = aendere(gruppe, was);
    male();
    const k = gruppe.join('');
    if (zaehlt(gruppe) && !gesehen.has(k)) {
      gesehen.add(k);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    oben,
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: `translate(${MITTE} 26) scale(.8) translate(${-MITTE} -26)` }, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('●'));
  }
}

export const ort = {
  id: 'kette', logik, ziffern: 1, zeilenart: 'perlen', zeigeSpielen, bild: musterBild,
  knopf: (n) => formBild(n), stueck: (t) => formBild(t.form), feldbild: (n) => (PERLEN.includes(n) ? formBild(n) : null),
};
