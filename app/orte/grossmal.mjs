// Forest of Numbers, Ort „Schriftlich mal mit zwei Stellen“ (Entscheidung 82): seine Bilder und sein freies Spiel.
// Bild 1 ist ein Rechteck aus vier Teilen: oben die erste Zahl in Zehnern und Einern, links die zweite. Rechts steht,
// wie viel jeder Streifen ist. Bild 2 ist die Rechnung untereinander: eine Zeile für die Einer, eine für die Zehner.
// Was ein Rätsel ist, steht in src/orte/grossmal.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/grossmal.mjs';

const { BREIT_A, ANFANG, WERTE_FUER_WEITER, SCHRITTE, aendere, zaehlt, zehner, streifen, vierTeile } = logik;
const SICHT = '0 0 320 240', LINKS = 42, OBEN = 44, BREIT = 196, HOCH = 144, RECHTS = 280;
const kleinesWesen = (w) => svg('g', { transform: 'translate(20 20) scale(.6) translate(-20 -20)' }, w);

// Zwei Teile einer Länge: nach Größe, aber die Einer nie zu schmal für ihre Zahl
const teilung = (n, lang, mindestens) => { const einer = Math.max(mindestens, ((n % 10) / n) * lang); return [lang - einer, einer]; };
// Das Rechteck. innen: In den vier Teilen stehen ihre Ergebnisse. rechts: was neben den zwei Streifen steht, 'feld' ist
// ein leeres Feld.
function rechteck(a, b, { innen = false, rechts = [null, null] } = {}) {
  const w = teilung(a, BREIT, 44), h = teilung(b, HOCH, 42), x = [LINKS, LINKS + w[0]], y = [OBEN, OBEN + h[0]], farben = [['blau', 'gelb'], ['gelb', 'gruenteil']], v = vierTeile(a, b);
  return [[0, 1].map((j) => [0, 1].map((i) => [svg('rect', { class: `teil ${farben[j][i]}`, x: x[i], y: y[j], width: w[i], height: h[j], rx: 3 }),
    innen && svg('text', { class: 'marke', x: x[i] + w[i] / 2, y: y[j] + h[j] / 2 + 5 }, String(v[j][i]))])),
  [zehner(a), a % 10].map((n, i) => svg('text', { class: 'marke fett', x: x[i] + w[i] / 2, y: OBEN - 9 }, String(n))),
  [zehner(b), b % 10].map((n, j) => svg('text', { class: 'marke fett', x: LINKS - 18, y: y[j] + h[j] / 2 + 5 }, String(n))),
  rechts.map((t, j) => t !== null && (t === 'feld' ? svg('rect', { class: 'fragefeld', x: RECHTS - 24, y: y[j] + h[j] / 2 - 13, width: 48, height: 26, rx: 6 }) : svg('text', { class: `marke fett ${t.klasse ?? ''}`, x: RECHTS, y: y[j] + h[j] / 2 + 5 }, String(t.n ?? t))))].flat(Infinity).filter(Boolean);
}
const unten = (text, klasse) => svg('text', { class: `marke ${klasse}`, x: MITTE, y: 218 }, text), MITTE = 160;

function feldBild(r) {
  const w = wesen(20, 20), bild = svg('g', { class: 'bild' }), s = streifen(r.a, r.b);
  const rechts = r.frage === 'summe' ? s : r.frage === 'streifen' ? ['feld', s[1]] : [null, null];
  const ruhe = () => bild.replaceChildren(...rechteck(r.a, r.b, { rechts }));
  ruhe();
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, kleinesWesen(w)),
    async spiele(erg) {
      const n = erg.antwort;
      if (!erg.richtig) {
        // Darunter steht, was zu rechnen wäre, und dass die Antwort nicht dazu passt.
        bild.replaceChildren(...rechteck(r.a, r.b, { rechts: r.frage === 'streifen' ? [{ n, klasse: 'schlecht' }, s[1]] : rechts }),
          unten(r.frage === 'summe' ? `${s[0]} + ${s[1]} ≠ ${n}` : r.frage === 'streifen' ? `${r.a} × ${zehner(r.b)} ≠ ${n}` : `${r.a} × ${zehner(r.b)} + ${r.a} × ${r.b % 10} ≠ ${n}`, 'schlecht'));
        return zeigeFalsch(svg('g'), w, []);
      }
      bild.replaceChildren(...rechteck(r.a, r.b, { innen: true, rechts: s.map((x) => ({ n: x, klasse: 'gutzahl' })) }), unten(`${s[0]} + ${s[1]} = ${r.a * r.b}`, 'gutzahl'));
      bewege(w, 'hopp');
      await warte(1700);
    },
    leere() { ruhe(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Die Rechnung untereinander ----------
function schriftBild(r) {
  const neu = svg('g'), w = wesen(20, 20), X = [206, 174, 142, 110], s = streifen(r.a, r.b), Z = [112, 142];
  const zahl = (n, y, klasse = '') => String(n).split('').reverse().map((d, i) => svg('text', { class: `marke gross ${klasse}`, x: X[i] ?? X[3] - 26, y }, d));
  const strich = (y) => svg('line', { class: 'strahl', x1: 78, x2: 226, y1: y, y2: y }), rand = (j, n) => svg('text', { class: 'marke klein fett', x: 272, y: Z[j] - 6 }, `${r.a} × ${n}`);
  const platz = (j) => svg('rect', { class: 'bauplatz', x: 96, y: Z[j] - 21, width: 126, height: 24, rx: 5 });
  // Beim Zehner-Streifen ist die Zeile der Einer schon ausgerechnet.
  const fest = svg('g', {}, zahl(r.a, 40), zahl(r.b, 70), svg('text', { class: 'marke gross', x: 100, y: 70 }, '×'), strich(82), r.frage === 'streifen' && [zahl(s[1], Z[0]), rand(0, r.b % 10)]);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, fest, neu), kleinesWesen(w)),
    async spiele(erg) {
      const meiner = laufNr(), sucht = r.frage === 'streifen';
      if (!erg.richtig) {
        // Rechts steht, welche zwei Zeilen zu rechnen sind, in Rot die Antwort an ihrem Platz.
        return zeigeFalsch(neu, w, (sucht ? [platz(1), rand(1, zehner(r.b)), zahl(erg.antwort, Z[1], 'schlecht')] : [platz(0), platz(1), rand(0, r.b % 10), rand(1, zehner(r.b)), strich(154), zahl(erg.antwort, 184, 'schlecht')]).flat());
      }
      neu.replaceChildren();
      for (const j of sucht ? [1] : [0, 1]) {
        neu.append(...zahl(s[1 - j], Z[j], sucht ? 'gutzahl' : ''), rand(j, j ? zehner(r.b) : r.b % 10));
        await warte(600); if (meiner !== laufNr()) return;
      }
      neu.append(strich(154), ...zahl(r.a * r.b, 184, sucht ? '' : 'gutzahl'));
      bewege(w, 'hopp');
      await warte(1400);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: das Rechteck höher und niedriger machen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let b = ANFANG, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(20, 20);
  const zahlB = el('b', {}, ''), oben = el('b', { class: 'blauzahl' }, ''), drunter = el('b', { class: 'gelbzahl' }, ''), ganz = el('b', {}, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (s) => `${s > 0 ? '+' : '−'}${Math.abs(s)}`;
  const regler = SCHRITTE.map((schritt) => ({ schritt, knopf: el('button', { class: `neben schritt-knopf ${Math.abs(schritt) === 10 ? 'farbe-a' : 'farbe-b'}`, 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.find((x) => x.schritt === 1).knopf;
  function male() {
    const s = streifen(BREIT_A, b);
    bild.replaceChildren(...rechteck(BREIT_A, b, { innen: true, rechts: s }));
    zahlB.textContent = String(b); oben.textContent = String(s[0]); drunter.textContent = String(s[1]); ganz.textContent = String(BREIT_A * b);
    for (const x of regler) x.knopf.disabled = aendere(b, x.schritt) === b;
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    b = aendere(b, schritt);
    male();
    if (zaehlt(b) && !gesehen.has(b)) {
      gesehen.add(b);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung kommazeile schmal einheiten' }, el('b', {}, String(BREIT_A)), el('span', {}, '×'), zahlB, el('span', {}, '='), oben, el('span', {}, '+'), drunter, el('span', {}, '='), ganz),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, kleinesWesen(w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = { id: 'grossmal', logik, ziffern: 4, zeigeSpielen, bild: (r) => (r.bild === 'feld' ? feldBild(r) : schriftBild(r)), knopf: () => null };
