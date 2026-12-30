// Forest of Numbers, Ort „Winkel im Dreieck“ (Entscheidung 84): seine Bilder und sein freies Spiel.
// Bild 1 ist ein Dreieck, jede Ecke hat ihre Farbe. Bild 2 sind dieselben drei Winkel nebeneinander an einer Geraden.
// Was ein Rätsel ist, steht in src/orte/winkelsumme.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import { punktText } from '../formen.mjs';
import * as logik from '../../src/orte/winkelsumme.mjs';

const { ANFANG, WERTE_FUER_WEITER, aendere, zaehlt, dritter, grad, SUMME } = logik;
const SICHT = '0 0 320 240', MITTE = 160;
const kleinesWesen = (w) => svg('g', { transform: 'translate(294 24) scale(.7) translate(-294 -24)' }, w);
const FARBEN = ['blau', 'gelb', 'gruen'];
const bogenmass = (w) => (w * Math.PI) / 180;
// Ein Ausschnitt um x, y von Winkel w1 bis w2, gegen die Uhr, 0° zeigt nach rechts
function ausschnitt(x, y, r, w1, w2, klasse) {
  const p = (w) => `${(x + r * Math.cos(bogenmass(w))).toFixed(1)} ${(y - r * Math.sin(bogenmass(w))).toFixed(1)}`;
  return svg('path', { class: klasse, d: `M${x.toFixed(1)} ${y.toFixed(1)}L${p(w1)}A${r} ${r} 0 ${w2 - w1 > 180 ? 1 : 0} 0 ${p(w2)}Z` });
}
const leeresFeld = (x, y) => svg('rect', { class: 'fragefeld', x: x - 17, y: y - 16, width: 34, height: 22, rx: 6 });

// Das Dreieck mit den Winkeln links, rechts und oben, so groß es in den Kasten passt. texte: null ist ein leeres Feld.
function dreieck([a, b, c], texte, { oben = 48, unten = 204, breit = 236 } = {}) {
  const [ra, rb] = [a, b].map(bogenmass), h = (Math.sin(ra) * Math.sin(rb)) / Math.sin(ra + rb), sx = h / Math.tan(ra);
  const x0 = Math.min(0, sx), x1 = Math.max(1, sx), k = Math.min(breit / (x1 - x0), (unten - oben) / h), o = (x, y) => [MITTE + (x - (x0 + x1) / 2) * k, unten - y * k];
  const ecken = [o(0, 0), o(1, 0), o(sx, h)], von = [0, 180 - b, 180 + a], r = Math.min(30, h * k * 0.45), w = [a, b, c];
  const ort = [[ecken[0][0] - 4, unten + 20], [ecken[1][0] + 4, unten + 20], [ecken[2][0], ecken[2][1] - 9]];
  return [svg('polygon', { class: 'winkeldreieck', points: punktText(ecken) }),
    ecken.map(([x, y], i) => ausschnitt(x, y, r, von[i], von[i] + w[i], `winkel ${FARBEN[i]}`)), svg('polygon', { class: 'umriss leer duenn', points: punktText(ecken) }),
    // Eine rechte Ecke unten bekommt ihr Zeichen
    [a, b].map((x, i) => x === 90 && svg('rect', { class: 'eckzeichen', x: ecken[i][0] - (i ? 12 : 0), y: unten - 12, width: 12, height: 12 })),
    texte.map((t, i) => (t === null ? leeresFeld(...ort[i]) : t && svg('text', { class: 'marke', x: ort[i][0], y: ort[i][1] }, t)))].flat(Infinity).filter(Boolean);
}
// Die Winkel nebeneinander an einer Geraden. klassen: je Winkel eine Farbe. Der letzte darf über die Gerade hinausgehen.
function anGerade(w, texte, klassen, { y = 200, r = 112 } = {}) {
  let von = 0;
  const teile = w.map((x, i) => {
    const bis = Math.min(355, von + x), m = bogenmass((von + bis) / 2), weit = bis - von < 28 ? r + 17 : bis - von < 46 ? r * 0.78 : r * 0.66, stelle = [MITTE + weit * Math.cos(m), y - weit * Math.sin(m) + 5];
    const aus = [ausschnitt(MITTE, y, r, von, bis, `winkel ${klassen[i]}`), texte[i] === null ? leeresFeld(...stelle) : svg('text', { class: 'marke umrandet', x: stelle[0], y: stelle[1] }, texte[i])];
    von = bis;
    return aus;
  });
  return [teile.map((t) => t[0]), svg('line', { class: 'gerade', x1: MITTE - r - 12, x2: MITTE + r + 12, y1: y, y2: y }), svg('circle', { class: 'wegpunkt', cx: MITTE, cy: y, r: 4 }), teile.map((t) => t[1])].flat(Infinity);
}

function winkelBild(r) {
  const w = wesen(294, 24), bild = svg('g', { class: 'bild' }), gleich = r.frage === 'gleich', c = dritter(r);
  // Bei zwei gleichen Winkeln ist die bekannte Ecke oben, die gleichen liegen unten.
  const ruhe = () => bild.replaceChildren(...(r.bild === 'gerade' ? anGerade([r.a, r.b, c], [grad(r.a), gleich ? null : grad(r.b), null], gleich ? ['blau', 'offen', 'offen'] : ['blau', 'gelb', 'offen'])
    : gleich ? dreieck([r.b, r.b, r.a], [null, null, grad(r.a)]) : dreieck([r.a, r.b, c], [grad(r.a), grad(r.b), null])));
  ruhe();
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, kleinesWesen(w)),
    async spiele(erg) {
      // Die drei Winkel liegen an einer Geraden. Passt die Antwort nicht, bleibt eine Lücke, oder es geht über die Gerade.
      const x = erg.antwort, winkel = gleich ? [r.a, x, x] : [r.a, r.b, x], art = erg.richtig ? 'gruen' : 'rot';
      bild.replaceChildren(...anGerade(winkel, winkel.map(grad), gleich ? ['blau', art, art] : ['blau', 'gelb', art], { y: erg.richtig ? 200 : 170 }),
        svg('text', { class: `marke ${erg.richtig ? 'gutzahl' : 'schlecht'}`, x: MITTE, y: erg.richtig ? 230 : 24 }, `${winkel.map(grad).join(' + ')} = ${grad(winkel.reduce((s, n) => s + n, 0))}`));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1500 : 1900);
    },
    leere() { ruhe(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: das Dreieck verändern ----------
const reglerBild = (farbe, schritt) => svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' }, ausschnitt(4, 21, 18, 0, 60, `winkel ${farbe}`), svg('path', { class: 'eckwinkel duenn', d: 'M14 4L4 21H24' }),
  svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(294, 24), a = el('b', { class: 'blauzahl' }, ''), b = el('b', { class: 'gelbzahl' }, ''), c = el('b', { class: 'gutzahl' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['a', -1, '∠−'], ['a', 1, '∠+'], ['b', -1, '⦣−'], ['b', 1, '⦣+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was === 'a' ? 'blau' : 'gelb', schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    const winkel = [lage.a, lage.b, dritter(lage)];
    bild.replaceChildren(...dreieck(winkel, ['', '', ''], { oben: 14, unten: 106, breit: 210 }), ...anGerade(winkel, winkel.map(grad), FARBEN, { y: 226, r: 78 }));
    a.textContent = grad(lage.a); b.textContent = grad(lage.b); c.textContent = grad(winkel[2]);
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt) === lage;
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const k = `${lage.a}|${lage.b}`;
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
    el('div', { class: 'zaehler rechnung kommazeile schmal einheiten' }, a, el('span', {}, '+'), b, el('span', {}, '+'), c, el('span', {}, '='), el('b', {}, grad(SUMME))),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, kleinesWesen(w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('a', 1));
  }
}

export const ort = { id: 'winkelsumme', logik, ziffern: 3, zeilenart: 'winkelzeile', zeigeSpielen, bild: winkelBild, knopf: () => null };
