// Forest of Numbers, Ort „Tausender“ (Entscheidung 32): seine Bilder und sein freies Spiel.
// Bild 1 sind Blöcke (1000), Platten (100), Stangen (10) und Würfel (1). Bild 2 ist die Stellentafel mit vier
// Spalten: Über jeder steht klein, was ein Plättchen dort wert ist. Was ein Rätsel ist, steht in src/orte/tausender.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/tausender.mjs';

const { ANFANG, BLOECKE_FUER_WEITER, teile, lege } = logik;
const SICHT = '40 8 240 236', MITTE = 160, STELLEN = ['t', 'h', 'z', 'e'];

// ---------- Blöcke, Platten, Stangen, Würfel ----------
// Ein Block ist ein Würfel aus zehn Platten: vorn eine Platte, oben und rechts sieht man die Kanten der anderen.
function block(x, y, g = 20, klasse = '') {
  const d = g * 0.3, s = g / 5;
  return svg('g', { class: `block ${klasse}` },
    svg('polygon', { class: 'blockdach', points: `${x},${y + d} ${x + d},${y} ${x + g + d},${y} ${x + g},${y + d}` }),
    svg('polygon', { class: 'blockseite', points: `${x + g},${y + d} ${x + g + d},${y} ${x + g + d},${y + g} ${x + g},${y + g + d}` }),
    svg('rect', { class: 'plattenflaeche', x, y: y + d, width: g, height: g, rx: 1 }),
    Array.from({ length: 4 }, (_, i) => [svg('line', { class: 'plattenstrich', x1: x + (i + 1) * s, x2: x + (i + 1) * s, y1: y + d, y2: y + d + g }),
      svg('line', { class: 'plattenstrich', x1: x, x2: x + g, y1: y + d + (i + 1) * s, y2: y + d + (i + 1) * s })]));
}
function platte(x, y, g = 20, klasse = '') {
  const s = g / 5;
  return svg('g', { class: `platte ${klasse}` }, svg('rect', { class: 'plattenflaeche', x, y, width: g, height: g, rx: 1.5 }),
    Array.from({ length: 4 }, (_, i) => [svg('line', { class: 'plattenstrich', x1: x + (i + 1) * s, x2: x + (i + 1) * s, y1: y, y2: y + g }),
      svg('line', { class: 'plattenstrich', x1: x, x2: x + g, y1: y + (i + 1) * s, y2: y + (i + 1) * s })]));
}
const stange = (x, y, hoch = 30, klasse = '') => svg('rect', { class: `stange ${klasse}`, x, y, width: hoch / 6, height: hoch, rx: 1.5 });
const wuerfel = (x, y, gross = 7, klasse = '') => svg('rect', { class: `wuerfel da ${klasse}`, x, y, width: gross, height: gross, rx: 1.5 });
// neu: Was gerade dazukam, springt hinein: 't', 'h', 'z' oder 'e'.
function blockTeile({ t, h, z, e }, neu = '') {
  const rein = (stelle, i, n) => (neu === stelle && i === n - 1 ? 'rein' : '');
  return [Array.from({ length: t }, (_, i) => block(46 + i * 25, 50, 20, rein('t', i, t))),
    Array.from({ length: h }, (_, i) => platte(46 + i * 24, 98, 20, rein('h', i, h))),
    Array.from({ length: z }, (_, i) => stange(46 + i * 8, 142, 30, rein('z', i, z))),
    Array.from({ length: e }, (_, i) => wuerfel(150 + i * 10, 164, 7, rein('e', i, e)))];
}
const PLATZ = {
  bloecke: [{ x: 46, y: 91 }, { x: 46, y: 133 }, { x: 46, y: 188 }, { x: 150, y: 188 }],
  tafel: [0, 1, 2, 3].map((k) => ({ x: 92.5 + k * 45, y: 204 })),
};

// ---------- Die Stellentafel mit vier Spalten ----------
function tafelTeile(s) {
  const spalte = (k, n) => Array.from({ length: n }, (_, i) => svg('circle', { class: 'wuerfel da', cx: 70 + k * 45 + 13 + (i % 2) * 19, cy: 98 + Math.floor(i / 2) * 18, r: 6.5 }));
  return [svg('rect', { class: 'tafelrahmen', x: 70, y: 52, width: 180, height: 134, rx: 6 }),
    [115, 160, 205].map((x) => svg('line', { class: 'tafelstrich', x1: x, x2: x, y1: 52, y2: 186 })),
    svg('line', { class: 'tafelstrich', x1: 70, x2: 250, y1: 84, y2: 84 }),
    // Über jeder Spalte: was ein Plättchen dort wert ist
    block(81, 56, 18), platte(128, 59, 18), stange(181, 57, 22), wuerfel(224, 65, 6),
    STELLEN.map((stelle, k) => spalte(k, s[stelle]))];
}

function tausenderBild(r) {
  const soll = teile(r.n), w = wesen(MITTE, 30), bild = svg('g', { class: 'bild' }), neu = svg('g');
  bild.append(...(r.bild === 'tafel' ? tafelTeile(soll) : blockTeile(soll)).flat(4).filter(Boolean), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img' }, bild, w),
    async spiele(erg) {
      // Unter jeder Gruppe steht, wie viele es sind. Sagt die Antwort etwas anderes, steht ihre Ziffer rot daneben.
      // Fehlt ein Teil der Rechnung (2000 + ☐ + 5), steht nur dort etwas: der Wert des Teils oder 3 ≠ 300.
      const platz = PLATZ[r.bild === 'tafel' ? 'tafel' : 'bloecke'], gefragt = { H: 'h', T: 't' }[r.form];
      const schild = (k, text, art) => svg('text', { class: `stellenzahl ${r.bild === 'tafel' ? '' : 'links'} ${art}`, ...platz[k] }, text);
      neu.replaceChildren(...STELLEN.map((s, k) => {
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

// ---------- Freies Spiel: Stangen, Platten und Blöcke dazulegen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let n = ANFANG, bloecke = 0, getippt = false;
  const w = wesen(MITTE, 30), bild = svg('g');
  const zahlT = el('b', {}, ''), zahlH = el('b', {}, ''), zahlZ = el('b', {}, ''), zahl = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(BLOECKE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (s) => `${s > 0 ? '+' : '−'}${Math.abs(s)}`;
  const regler = [-100, 10, 100, 1000].map((schritt) => ({ schritt, knopf: el('button', { class: 'neben schritt-knopf', 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.at(2).knopf;
  function male(neu = '') {
    const t = teile(n);
    bild.replaceChildren(...blockTeile(t, neu).flat(4).filter(Boolean));
    zahlT.textContent = String(t.t); zahlH.textContent = String(t.h); zahlZ.textContent = String(t.z); zahl.textContent = String(n);
    for (const x of regler) x.knopf.disabled = lege(n, x.schritt).n === n;
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    const erg = lege(n, schritt);
    if (erg.n === n) return;
    n = erg.n;
    // Was neu ist, springt hinein: der Block, der gerade eingerastet ist, sonst die Platte oder die Stange
    male(schritt < 0 ? '' : erg.block ? 't' : erg.platte || schritt === 100 ? 'h' : schritt === 10 ? 'z' : 't');
    if (erg.block && schritt !== 1000) {
      bloecke += 1;
      bewege(w, 'hopp');
      ziel.setze(Math.min(bloecke, BLOECKE_FUER_WEITER));
      if (bloecke >= BLOECKE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler eng' }, el('span', { class: 'tausenderzahl' }, el('i'), zahlT), el('span', { class: 'hunderterzahl' }, el('i'), zahlH), el('span', { class: 'zehnerzahl hoch' }, el('i'), zahlZ), zahl),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(100));
  }
}

export const ort = { id: 'tausender', logik, ziffern: 4, zeigeSpielen, bild: tausenderBild, knopf: () => null };
