// Forest of Numbers, Ort „Vierecke sortieren“ (Entscheidung 86): seine Bilder und sein freies Spiel.
// Bild 1 ist ein Viereck auf Kästchenpapier. Bild 2 sind drei Vierecke als Karten, eines passt zu den Eigenschaften.
// Was ein Rätsel ist, steht in src/orte/vierecke.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import { passeEin, vieleck, kleinBild, eckquadrat, gestreckt, striche, setze, eigenschaftsZeichen } from '../figuren.mjs';
import { VIERECKE, rechteEcken, parallelePaare, gleicheSeiten } from '../../src/formen.mjs';
import * as logik from '../../src/orte/vierecke.mjs';

const { ANFANG, WERTE_FUER_WEITER, NAMEN, aendere, zaehlt, punkteVon, anzahl } = logik;
const SICHT = '0 0 320 240', MITTE = 160;
const kleinesWesen = (w) => svg('g', { transform: 'translate(294 24) scale(.7) translate(-294 -24)' }, w);
const viereckKlein = (name) => kleinBild(vieleck(passeEin(VIERECKE[name], 24, 24, 40, 36), 'form moos'));

// Das Kästchenpapier und ein Viereck darauf: Die Ecken liegen auf den Linien.
const K = 28;
const papier = (cx, cy, spalten, reihen) => [Array.from({ length: spalten + 1 }, (_, i) => svg('line', { class: 'papierlinie', x1: cx + (i - spalten / 2) * K, x2: cx + (i - spalten / 2) * K, y1: cy - (reihen * K) / 2, y2: cy + (reihen * K) / 2 })),
  Array.from({ length: reihen + 1 }, (_, i) => svg('line', { class: 'papierlinie', y1: cy + (i - reihen / 2) * K, y2: cy + (i - reihen / 2) * K, x1: cx - (spalten * K) / 2, x2: cx + (spalten * K) / 2 }))];
function aufPapier(name) {
  const p = VIERECKE[name], b = Math.max(...p.map((q) => q[0])), h = Math.max(...p.map((q) => q[1])), x0 = MITTE - 4 * K + Math.floor((8 - b) / 2) * K, y0 = 124 - 3 * K + Math.floor((6 - h) / 2) * K;
  return p.map(([x, y]) => [x0 + x * K, y0 + y * K]);
}
const seite = (p, i) => [p[i], p[(i + 1) % 4]];
// Ein Paar gegenüberliegender Seiten, verlängert: Parallele Linien treffen sich nie.
const paar = (p, [i, j], klasse, weit = 34) => [i, j].map((k) => gestreckt(seite(p, k), weit, `streckung ${klasse}`));
// Alles, was an einem Viereck auffällt: rechte Ecken, parallele Paare oder gleich lange Seiten
const merkmal = (p, z) => (z === '∟' ? rechteEcken(p).map((i) => eckquadrat(p, i, 15, 'recht')) : z === '∥' ? parallelePaare(p).map((x, i) => paar(p, x, i ? 'zwei' : 'eins', 16)) : gleicheSeiten(p).map((i) => striche(seite(p, i), 1)));

function viereckBild(r) {
  const w = wesen(294, 24), bild = svg('g', { class: 'bild' }), finde = r.frage === 'finde';
  const ruhe = () => bild.replaceChildren(...(finde ? r.wahl.map((n, i) => vieleck(passeEin(VIERECKE[n], 58 + i * 102, 130, 84, 100), 'form moos'))
    : [papier(MITTE, 124, 8, 6), vieleck(aufPapier(r.t), 'form moos')].flat(Infinity)));
  ruhe();
  // Die Antwort nachprüfen: An jede gezählte Ecke kommt ein rechter Winkel, jedes gezählte Paar wird verlängert. Rot
  // ist, was nicht passt oder vergessen wurde.
  function geprueft(a) {
    const p = aufPapier(r.t), recht = rechteEcken(p), par = parallelePaare(p), teile = [papier(MITTE, 124, 8, 6), vieleck(p, 'form moos')];
    if (r.frage === 'recht') {
      const reihe = [...recht, ...[0, 1, 2, 3].filter((i) => !recht.includes(i))];
      return [teile, reihe.map((i, k) => (k < a ? eckquadrat(p, i, 20, recht.includes(i) ? (a === recht.length ? 'gut' : 'recht') : 'schlecht') : recht.includes(i) && eckquadrat(p, i, 20, 'fehlt')))];
    }
    const reihe = [...par, ...[[0, 2], [1, 3]].filter(([i]) => !par.some(([x]) => x === i))];
    return [teile, reihe.map((x, k) => { const ja = par.includes(x); return k < a ? paar(p, x, ja ? (k ? 'zwei' : 'eins') : 'schlecht', ja ? 34 : 60) : ja ? paar(p, x, 'fehlt', 0) : paar(p, x, 'zart', 60); })];
  }
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, kleinesWesen(w)),
    async spiele(erg) {
      const a = erg.antwort, zwei = finde ? r.t.split(' ') : [];
      // Beim Suchen steht das gewählte Viereck einmal je Eigenschaft da, mit allem, was daran stimmt. Rot ist die
      // Eigenschaft, die nicht passt.
      const teile = (finde ? zwei.map((e, i) => {
        const p = passeEin(VIERECKE[a ?? r.wahl[0]], 86 + i * 148, 136, 92, 108), ja = anzahl(p, e.at(1)) === Number(e.at(0));
        return [vieleck(p, 'form moos'), merkmal(p, e.at(1)), setze(eigenschaftsZeichen(e.at(1)), 76 + i * 148, 13, 32), svg('text', { class: 'marke', x: 60 + i * 148, y: 34 }, e.at(0)), svg('rect', { class: erg.richtig ? 'rahmengut' : ja ? 'rahmenleise' : 'rahmenrot', x: 16 + i * 148, y: 8, width: 140, height: 214, rx: 12 })];
      }) : geprueft(a ?? 0)).flat(Infinity).filter(Boolean);
      if (!erg.richtig) return zeigeFalsch(bild, w, teile);
      bild.replaceChildren(...teile);
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { ruhe(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Ecken verschieben, oben zählen die Eigenschaften mit ----------
const pfeilBild = (x, d) => svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' }, svg('circle', { class: `punkt ${x}`, cx: 10, cy: 12, r: 6 }), svg('path', { class: 'pfeil', d }));
const PFEIL = { links: 'M38 12H22M28 6L22 12L28 18', rechts: 'M22 12H38M32 6L38 12L32 18' };

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(294, 24), oben = el('div', { class: 'zaehler rechnung kommazeile artenzeile' });
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['l', -1, '●←', 'da', 'links'], ['l', 1, '●→', 'da', 'rechts'], ['r', -1, '○←', 'gelbpunkt', 'links'], ['r', 1, '○→', 'gelbpunkt', 'rechts']].map(([was, schritt, name, farbe, wohin]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, pfeilBild(farbe, PFEIL[wohin])) }));
  const lockt = regler.at(1).knopf;
  function male() {
    const p = punkteVon(lage).map(([x, y]) => [MITTE + (x - 3.5) * K, 194 - (lage.h - y) * K]);
    bild.replaceChildren(...[papier(MITTE, 138, 9, 6), vieleck(p, 'form moos'), merkmal(p, '∥'), merkmal(p, '∟'), gleicheSeiten(p).length === 4 && merkmal(p, '▮'),
      svg('circle', { class: 'punkt da', cx: p[0][0], cy: p[0][1], r: 8 }), svg('circle', { class: 'punkt gelbpunkt', cx: p[1][0], cy: p[1][1], r: 8 })].flat(Infinity).filter(Boolean));
    oben.replaceChildren(...['∟', '∥'].flatMap((z) => [el('b', {}, String(anzahl(p, z))), eigenschaftsZeichen(z)]));
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt) === lage;
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const k = `${lage.l}|${lage.r}`;
    if (zaehlt(lage) && !gesehen.has(k)) {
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
    oben, el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, kleinesWesen(w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)), el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('l', 1));
  }
}

export const ort = { id: 'vierecke', logik, ziffern: 1, zeilenart: 'artenzeile', zeigeSpielen, bild: viereckBild, knopf: viereckKlein,
  stueck: (t) => (t.viereck ? viereckKlein(t.viereck) : eigenschaftsZeichen(t.zeichen)), feldbild: (x) => (NAMEN.includes(x) ? viereckKlein(x) : null) };
