// Forest of Numbers, Ort „Dreiecke sortieren“ (Entscheidung 85): seine Bilder und sein freies Spiel.
// Bild 1 ist ein Dreieck. Bild 2 sind seine Seiten als Stäbe nebeneinander oder sein größter Winkel an einer rechten Ecke.
// Was ein Rätsel ist, steht in src/orte/dreieckarten.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import { bogenmass, passeEin, vieleck, kleinBild, dreieckAusWinkeln, dreieckAusSeiten, eckquadrat, setze, staebe, winkelZeichen } from '../figuren.mjs';
import * as logik from '../../src/orte/dreieckarten.mjs';

const { ANFANG, WERTE_FUER_WEITER, SEITEN, NACH_WINKELN, aendere, drei, art, winkelVon, nachSeiten, nachWinkel } = logik;
const SICHT = '0 0 320 240', MITTE = 160;
const kleinesWesen = (w) => svg('g', { transform: 'translate(294 24) scale(.7) translate(-294 -24)' }, w);
const zeichenBild = (z) => (SEITEN.includes(z) ? staebe(z) : winkelZeichen(z));
const dreieckKlein = (t, dreh = 0) => { const p = passeEin(dreieckAusWinkeln(winkelVon(t), dreh), 24, 24, 42, 38); return kleinBild(vieleck(p, 'form gelb')); };

// Die Seiten von der längsten zur kürzesten. laengen: gemessene Längen in Pixeln. Gleich lange haben dieselbe Farbe.
function stabreihe(laengen, x, unten, texte = null) {
  const l = [...laengen].sort((a, b) => b - a), arten = [...new Set(l.map((v) => v.toFixed(1)))];
  return l.map((h, i) => [svg('rect', { class: `form ${['blau', 'gelb', 'rot'][arten.indexOf(h.toFixed(1))]}`, x: x + i * 27, y: unten - h, width: 19, height: h, rx: 5 }),
    texte && svg('text', { class: 'marke umrandet', x: x + i * 27 + 9.5, y: unten - h / 2 + 5 }, String([...texte].sort((a, b) => b - a)[i]))]);
}
// Ein Winkel an einer Ecke, dazu die rechte Ecke zum Vergleich
function amRechten(w, x, y, r, klasse = 'blau') {
  const p = (g, l) => [x + l * Math.cos(bogenmass(g)), y - l * Math.sin(bogenmass(g))].map((v) => v.toFixed(1)).join(' ');
  return [svg('path', { class: `winkel ${klasse}`, d: `M${x} ${y}L${p(0, r * 0.6)}A${r * 0.6} ${r * 0.6} 0 0 0 ${p(w, r * 0.6)}Z` }), svg('path', { class: 'winkelarme', d: `M${x + r} ${y}H${x}L${p(w, r)}` }), svg('path', { class: 'vergleichslinie', d: `M${x} ${y}V${y - r - 8}` })];
}
const seitenVon = (p) => p.map((q, i) => Math.hypot(q[0] - p[(i + 1) % 3][0], q[1] - p[(i + 1) % 3][1]));
// Das Dreieck links, daneben gemessen: seine Seiten als Stäbe oder sein größter Winkel an der rechten Ecke
function gemessen(p, winkel, nachStaeben, texte = null) {
  const l = seitenVon(p), k = Math.min(1, 150 / Math.max(...l)), i = winkel.indexOf(Math.max(...winkel));
  return [vieleck(p, 'form gelb'), nachStaeben ? stabreihe(l.map((x) => x * k), 212, 214, texte) : [eckquadrat(p, i, 20, winkel[i] === 90 ? 'recht' : 'leise'), amRechten(winkel[i], winkel[i] > 90 ? 254 : 218, 190, 62)]];
}
const winkelAus = ([a, b, c]) => { const w = (x, y, z) => Math.round((Math.acos((x * x + y * y - z * z) / (2 * x * y)) * 180) / Math.PI); return [w(a, c, b), w(a, b, c), w(b, c, a)]; };

function artenBild(r) {
  const w = wesen(294, 24), bild = svg('g', { class: 'bild' }), finde = r.frage === 'finde', nachStaeben = finde ? SEITEN.includes(r.t) : ['seiten', 'laengen', 'schluss'].includes(r.frage);
  const zahlen = finde ? null : winkelVon(r.t), winkel = finde ? null : r.frage === 'laengen' ? winkelAus(zahlen) : zahlen;
  const ecken = finde ? null : r.frage === 'laengen' ? dreieckAusSeiten(zahlen) : dreieckAusWinkeln(zahlen, r.dreh);
  // Zahlen an den Seiten oder in den Ecken
  function beschriftet(p) {
    const m = [0, 1].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3);
    if (r.frage === 'laengen') return p.map((q, i) => { const n = p[(i + 1) % 3], x = (q[0] + n[0]) / 2, y = (q[1] + n[1]) / 2, l = Math.hypot(x - m[0], y - m[1]) || 1; return svg('text', { class: 'marke', x: x + ((x - m[0]) / l) * 15, y: y + ((y - m[1]) / l) * 15 + 5 }, String(zahlen[i])); });
    if (['grad', 'schluss'].includes(r.frage)) return p.map((q, i) => { const l = Math.hypot(q[0] - m[0], q[1] - m[1]) || 1; return svg('text', { class: 'marke', x: q[0] + ((q[0] - m[0]) / l) * 17, y: q[1] + ((q[1] - m[1]) / l) * 15 + 5 }, `${zahlen[i]}°`); });
    return [];
  }
  function ruhe() {
    if (finde) return bild.replaceChildren(...r.wahl.map((t, i) => vieleck(passeEin(dreieckAusWinkeln(winkelVon(t)), 58 + i * 102, 138, 86, 110), 'form gelb')));
    const p = passeEin(ecken, MITTE, 126, r.bild === 'vergleich' ? 190 : 220, r.bild === 'vergleich' ? 146 : 170);
    bild.replaceChildren(vieleck(p, 'form gelb'), ...beschriftet(p));
  }
  ruhe();
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, kleinesWesen(w)),
    async spiele(erg) {
      const a = erg.antwort ?? r.wahl[0], t = finde ? winkelVon(a) : winkel, p = passeEin(finde ? dreieckAusWinkeln(t) : ecken, 100, 130, 152, 140);
      // Das Dreieck wird gemessen. Darüber steht, was gewählt wurde: Es passt zu den Stäben oder dem Winkel, oder nicht.
      const teile = [gemessen(p, t, nachStaeben, r.frage === 'laengen' ? zahlen : null), setze(zeichenBild(finde ? r.t : a), 20, 4, 40), svg('rect', { class: erg.richtig ? 'rahmengut' : 'rahmenrot', x: 17, y: 3, width: 46, height: 42, rx: 9 })].flat(Infinity).filter(Boolean);
      if (!erg.richtig) return zeigeFalsch(bild, w, teile);
      bild.replaceChildren(...teile);
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { ruhe(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: das Dreieck verändern, oben stehen seine beiden Zeichen ----------
const reglerBild = (farbe, schritt) => svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' }, svg('path', { class: `winkel ${farbe}`, d: 'M4 21H20A16 16 0 0 0 12 7Z' }), svg('path', { class: 'eckwinkel duenn', d: 'M14 4L4 21H24' }),
  svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set([art(ANFANG)]), bild = svg('g'), w = wesen(294, 24), oben = el('div', { class: 'zaehler rechnung kommazeile artenzeile' });
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['a', -1, '∠−'], ['a', 1, '∠+'], ['b', -1, '⦣−'], ['b', 1, '⦣+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was === 'a' ? 'blau' : 'gelb', schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    const winkel = drei(lage), p = passeEin(dreieckAusWinkeln(winkel), 106, 126, 170, 160), l = seitenVon(p), k = Math.min(1, 150 / Math.max(...l));
    bild.replaceChildren(...[vieleck(p, 'form gelb'), winkel.map((x, i) => x === 90 && eckquadrat(p, i, 18, 'recht')), stabreihe(l.map((x) => x * k), 220, 206)].flat(Infinity).filter(Boolean));
    oben.replaceChildren(staebe(nachSeiten(winkel)), winkelZeichen(nachWinkel(winkel)));
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt) === lage;
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    // Ein Punkt für jede neue Art von Dreieck
    if (!gesehen.has(art(lage))) {
      gesehen.add(art(lage));
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size - 1, WERTE_FUER_WEITER));
      if (gesehen.size > WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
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
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('a', 1));
  }
}

const wahlBild = (x) => (NACH_WINKELN.includes(x) ? dreieckKlein(x) : zeichenBild(x));
export const ort = { id: 'dreieckarten', logik, ziffern: 1, zeilenart: (r) => (['grad', 'schluss', 'laengen'].includes(r.frage) ? 'artenzeile gradzeile' : 'artenzeile'), zeigeSpielen, bild: artenBild, knopf: wahlBild,
  stueck: (t) => (t.dreieck ? dreieckKlein(t.dreieck, t.dreh) : zeichenBild(t.zeichen)), feldbild: (x) => (x === '' ? null : wahlBild(x)) };
