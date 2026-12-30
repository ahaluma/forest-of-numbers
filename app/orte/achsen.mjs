// Forest of Numbers, Ort „Spiegelachsen“ (Entscheidung 87): seine Bilder und sein freies Spiel.
// Bild 1 ist eine Figur, Bild 2 ein Muster aus neun Feldern. Gefaltet wird an der gewählten Geraden: Was genau
// aufeinander liegt, ist grün, was übersteht, rot gestrichelt.
// Was ein Rätsel ist, steht in src/orte/achsen.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch, zuViel } from '../basis.mjs';
import { bogenmass, vieleck, kleinBild } from '../figuren.mjs';
import { muster } from '../muster.mjs';
import { FIGUREN, mitte, spiegele } from '../../src/formen.mjs';
import * as logik from '../../src/orte/achsen.mjs';

const { ANFANG, WERTE_FUER_WEITER, SPIELFIGUREN, aendere, istAchse, istMuster, achsenVon, falscheVon } = logik;
const SICHT = '0 0 320 240', MITTE = 160, Y = 122, R = 86;
const kleinesWesen = (w) => svg('g', { transform: 'translate(294 24) scale(.7) translate(-294 -24)' }, w);

// Eine Figur um ihre Mitte, so groß, dass sie in den Kreis mit Radius r passt. Ein Muster ist ein Quadrat.
function punkteUm(f, cx, cy, r) {
  const p = FIGUREN[f], m = mitte(p), k = r / Math.max(...p.map(([x, y]) => Math.hypot(x - m[0], y - m[1])));
  return p.map(([x, y]) => [cx + (x - m[0]) * k, cy + (y - m[1]) * k]);
}
const zeichne = (f, cx, cy, r, klasse = 'form lila') => (istMuster(f) ? muster(f, cx - r * 0.8, cy - r * 0.8, r * 1.6) : [vieleck(punkteUm(f, cx, cy, r), klasse)]);
const gerade = (w, cx, cy, r, klasse) => { const x = r * Math.cos(bogenmass(w)), y = r * Math.sin(bogenmass(w)); return svg('line', { class: `faltlinie ${klasse}`, x1: cx - x, y1: cy - y, x2: cx + x, y2: cy + y }); };
const klein = (f, w = null) => kleinBild(zeichne(f, 24, 24, 20), w !== null && gerade(w, 24, 24, 23, 'klein'));
const achsenZeichen = () => kleinBild(svg('path', { class: 'form lila', d: 'M20 12L6 36H20ZM28 12L42 36H28Z' }), svg('line', { class: 'faltlinie klein', x1: 24, x2: 24, y1: 4, y2: 44 }));

// Gefaltet: die Figur und ihr Spiegelbild an der Geraden w
function gefaltet(f, w, cx = MITTE, cy = Y, r = R) {
  // Auf dem Schirm zeigt y nach unten, dort dreht sich der Winkel genauso wie in den Punkten der Figur.
  if (istMuster(f)) {
    const zellen = [...f], bild = zellen.map((x, i) => spiegele([[i % 3, Math.floor(i / 3)]], w, [1, 1])[0].map(Math.round)), s = r * 1.6, k = s / 3, x0 = cx - s / 2, y0 = cy - s / 2;
    return [zeichne(f, cx, cy, r), zellen.map((x, i) => { const [a, b] = bild[i]; return x === '■' && svg('rect', { class: `umriss ${f[b * 3 + a] !== '■' ? 'schlecht' : istAchse(f, w) ? 'gut' : 'gezaehlt'}`, x: x0 + a * k + 6, y: y0 + b * k + 6, width: k - 12, height: k - 12 }); })];
  }
  const p = punkteUm(f, cx, cy, r);
  return [vieleck(p, 'form lila'), vieleck(spiegele(p, w, [cx, cy]), `umriss ${istAchse(f, w) ? 'gut' : 'schlecht'}`)];
}

function achsenBild(r) {
  const w = wesen(294, 24), bild = svg('g', { class: 'bild' }), figur = r.frage === 'figur';
  const ruhe = () => bild.replaceChildren(...(figur ? r.wahl.map((f, i) => zeichne(f, 58 + i * 102, Y, 44)) : [zeichne(r.t, MITTE, Y, R)]).flat(Infinity).filter(Boolean));
  ruhe();
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, kleinesWesen(w)),
    async spiele(erg) {
      const a = erg.antwort;
      let teile;
      if (r.frage === 'welche') teile = [gefaltet(r.t, Number(a ?? r.wahl[0])), gerade(Number(a ?? r.wahl[0]), MITTE, Y, R + 18, erg.richtig ? 'gut' : 'schlecht')];
      else if (figur) teile = [zeichne(a ?? r.wahl[0], MITTE, Y, R), achsenVon(a ?? r.wahl[0]).map((x) => gerade(x, MITTE, Y, R + 18, erg.richtig ? 'gut' : 'schlecht'))];
      else {
        // Die gezählten Achsen. Vergessene sind rot gestrichelt. Wer zu viele zählt, sieht eine Gerade, an der das Falten
        // nicht aufgeht, und für jede weitere ein leeres Kästchen.
        const echt = achsenVon(r.t), falsch = falscheVon(r.t).at(0), extra = a > echt.length && falsch !== undefined;
        teile = [extra ? gefaltet(r.t, falsch) : zeichne(r.t, MITTE, Y, R), echt.map((x, i) => gerade(x, MITTE, Y, R + 18, i >= a ? 'schlecht' : erg.richtig ? 'gut' : 'gezaehlt')), extra && gerade(falsch, MITTE, Y, R + 18, 'schlecht'), zuViel(a - echt.length - (extra ? 1 : 0), 52, 14)];
      }
      teile = teile.flat(Infinity).filter(Boolean);
      if (!erg.richtig) return zeigeFalsch(bild, w, teile);
      bild.replaceChildren(...teile);
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { ruhe(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: die Gerade drehen, die Figur faltet sich daran ----------
const drehKnopf = (schritt) => svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('g', schritt < 0 ? { transform: 'translate(24 0) scale(-1 1)' } : {}, svg('path', { class: 'pfeil', d: 'M5 17A8 8 0 1 1 19 15M20 9L19 15L13 13' })));

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gefunden = new Set(), bild = svg('g'), w = wesen(294, 24), oben = el('div', { class: 'zaehler rechnung kommazeile artenzeile' });
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const naechste = el('button', { class: 'neben', 'aria-label': '›' });
  const regler = [-1, 1].map((s) => el('button', { class: 'neben', 'aria-label': s < 0 ? '↺' : '↻', onclick: () => tipp('w', s) }, drehKnopf(s)));
  const lockt = regler.at(1);
  naechste.addEventListener('click', () => tipp('nr', 1));
  function male() {
    const f = SPIELFIGUREN[lage.nr], hier = achsenVon(f).filter((x) => gefunden.has(`${f}|${x}`)), ja = istAchse(f, lage.w);
    // Gefundene Achsen bleiben dünn stehen.
    bild.replaceChildren(...[gefaltet(f, lage.w), hier.map((x) => gerade(x, MITTE, Y, R + 18, 'gut zart')), gerade(lage.w, MITTE, Y, R + 18, ja ? 'gut' : 'schlecht')].flat(Infinity).filter(Boolean));
    oben.replaceChildren(el('b', { class: 'gutzahl' }, String(hier.length)), achsenZeichen());
    naechste.replaceChildren(klein(SPIELFIGUREN[(lage.nr + 1) % SPIELFIGUREN.length]));
    naechste.classList.toggle('puls', hier.length === achsenVon(f).length && gefunden.size < WERTE_FUER_WEITER);
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    const f = SPIELFIGUREN[lage.nr], k = `${f}|${lage.w}`;
    if (was === 'w' && istAchse(f, lage.w) && !gefunden.has(k)) {
      gefunden.add(k);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gefunden.size, WERTE_FUER_WEITER));
      if (gefunden.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
    male();
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    oben, el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, kleinesWesen(w))),
    el('div', { class: 'regler' }, regler, naechste), el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('w', 1));
  }
}

const wahlBild = (x, r) => (r.frage === 'welche' ? klein(r.t, Number(x)) : klein(x));
export const ort = { id: 'achsen', logik, ziffern: 1, zeilenart: 'artenzeile', zeigeSpielen, bild: achsenBild, knopf: wahlBild,
  stueck: (t) => (t.figur ? klein(t.figur) : achsenZeichen()), feldbild: (x, r) => (r.frage === 'zahl' || x === '' ? null : wahlBild(x, r)) };
