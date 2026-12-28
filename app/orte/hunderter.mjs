// Forest of Numbers, Ort „Hunderter“ (Entscheidung 30): seine Bilder und sein freies Spiel.
// Bild 1 sind Platten (100), Stangen (10) und Würfel (1). Bild 2 ist die Stellentafel: drei Spalten mit Plättchen,
// über jeder Spalte steht klein, was ein Plättchen dort wert ist. Was ein Rätsel ist, steht in src/orte/hunderter.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/hunderter.mjs';

const { ANFANG, PLATTEN_FUER_WEITER, teile, lege } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// ---------- Platten, Stangen, Würfel ----------
const P = 34;
function platte(x, y, gross = P, klasse = '') {
  const s = gross / 10;
  return svg('g', { class: `platte ${klasse}` }, svg('rect', { class: 'plattenflaeche', x, y, width: gross, height: gross, rx: 2 }),
    Array.from({ length: 9 }, (_, i) => [svg('line', { class: 'plattenstrich', x1: x + (i + 1) * s, x2: x + (i + 1) * s, y1: y, y2: y + gross }),
      svg('line', { class: 'plattenstrich', x1: x, x2: x + gross, y1: y + (i + 1) * s, y2: y + (i + 1) * s })]));
}
const stange = (x, y, hoch = P, klasse = '') => svg('rect', { class: `stange ${klasse}`, x, y, width: hoch / 6, height: hoch, rx: 1.5 });
const wuerfel = (x, y, gross = 6, klasse = '') => svg('rect', { class: `wuerfel da ${klasse}`, x, y, width: gross, height: gross, rx: 1.5 });
// neu: Was gerade dazukam, springt hinein: 'h', 'z' oder 'e'.
function plattenTeile({ h, z, e }, neu = '') {
  return [Array.from({ length: h }, (_, i) => platte(46 + (i % 5) * 38, 54 + Math.floor(i / 5) * 38, P, neu === 'h' && i === h - 1 ? 'rein' : '')),
    Array.from({ length: z }, (_, i) => stange(46 + i * 9, 134, P, neu === 'z' && i === z - 1 ? 'rein' : '')),
    Array.from({ length: e }, (_, i) => wuerfel(146 + i * 10.5, 160, 8, neu === 'e' && i === e - 1 ? 'rein' : ''))];
}
const PLATZ = { platten: [{ x: 254, y: 96 }, { x: 86, y: 190 }, { x: 192, y: 190 }], tafel: [{ x: 100, y: 204 }, { x: 160, y: 204 }, { x: 220, y: 204 }] };

// ---------- Die Stellentafel ----------
function tafelTeile({ h, z, e }) {
  const spalte = (k, n) => Array.from({ length: n }, (_, i) => svg('circle', { class: 'wuerfel da', cx: 70 + k * 60 + 18 + (i % 2) * 24, cy: 98 + Math.floor(i / 2) * 18, r: 7 }));
  return [svg('rect', { class: 'tafelrahmen', x: 70, y: 52, width: 180, height: 134, rx: 6 }),
    svg('line', { class: 'tafelstrich', x1: 130, x2: 130, y1: 52, y2: 186 }), svg('line', { class: 'tafelstrich', x1: 190, x2: 190, y1: 52, y2: 186 }),
    svg('line', { class: 'tafelstrich', x1: 70, x2: 250, y1: 84, y2: 84 }),
    // Über jeder Spalte: was ein Plättchen dort wert ist
    platte(89, 57, 22), stange(158, 57, 22), wuerfel(217, 65, 6),
    spalte(0, h), spalte(1, z), spalte(2, e)];
}

function hunderterBild(r) {
  const soll = teile(r.n), w = wesen(MITTE, 30), bild = svg('g', { class: 'bild' }), neu = svg('g');
  bild.append(...(r.bild === 'tafel' ? tafelTeile(soll) : plattenTeile(soll)).flat(4).filter(Boolean), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img' }, bild, w),
    async spiele(erg) {
      // Unter jeder Gruppe steht, wie viele es sind. Sagt die Antwort etwas anderes, steht ihre Ziffer rot daneben.
      // Fehlt ein Teil der Rechnung (300 + ☐ + 2), steht nur dort etwas: der Wert des Teils oder 7 ≠ 70.
      const platz = PLATZ[r.bild === 'tafel' ? 'tafel' : 'platten'], gefragt = { Z: 'z', H: 'h' }[r.form];
      const schild = (k, text, art) => svg('text', { class: `stellenzahl ${art}`, ...platz[k] }, text);
      neu.replaceChildren(...['h', 'z', 'e'].map((s, k) => {
        if (gefragt) return s === gefragt ? schild(k, erg.richtig ? String(erg.antwort) : `${erg.antwort} ≠ ${logik.loesung(r)}`, erg.richtig ? 'gut' : 'schlecht') : null;
        const stimmt = erg.ist[s] === soll[s];
        return schild(k, stimmt ? String(soll[s]) : `${erg.ist[s]} ≠ ${soll[s]}`, stimmt ? (erg.richtig ? 'gut' : '') : 'schlecht');
      }).filter(Boolean));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 2000);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Würfel, Stangen und Platten dazulegen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let n = ANFANG, platten = 0, getippt = false;
  const w = wesen(MITTE, 30), bild = svg('g');
  const zahlH = el('b', {}, ''), zahlZ = el('b', {}, ''), zahlE = el('b', {}, ''), zahl = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(PLATTEN_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (s) => `${s > 0 ? '+' : '−'}${Math.abs(s)}`;
  const regler = [-10, 1, 10, 100].map((schritt) => ({ schritt, knopf: el('button', { class: 'neben schritt-knopf', 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.at(2).knopf;
  function male(neu = '') {
    const t = teile(n);
    bild.replaceChildren(...plattenTeile(t, neu).flat(4).filter(Boolean));
    zahlH.textContent = String(t.h); zahlZ.textContent = String(t.z); zahlE.textContent = String(t.e); zahl.textContent = String(n);
    for (const x of regler) x.knopf.disabled = lege(n, x.schritt).n === n;
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    const erg = lege(n, schritt);
    if (erg.n === n) return;
    n = erg.n;
    // Was neu ist, springt hinein: die Platte, die gerade eingerastet ist, sonst die Stange oder der Würfel
    male(schritt < 0 ? '' : erg.platte ? 'h' : erg.stange || schritt === 10 ? 'z' : schritt === 1 ? 'e' : 'h');
    if (erg.platte && schritt !== 100) {
      platten += 1;
      bewege(w, 'hopp');
      ziel.setze(Math.min(platten, PLATTEN_FUER_WEITER));
      if (platten >= PLATTEN_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler' }, el('span', { class: 'hunderterzahl' }, el('i'), zahlH), el('span', { class: 'zehnerzahl hoch' }, el('i'), zahlZ), el('span', { class: 'einerzahl' }, el('i'), zahlE), zahl),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(10));
  }
}

export const ort = { id: 'hunderter', logik, ziffern: 3, zeigeSpielen, bild: hunderterBild, knopf: () => null };
