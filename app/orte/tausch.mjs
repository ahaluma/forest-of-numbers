// Forest of Numbers, Ort „Tauschaufgaben“ (Entscheidung 46): seine Bilder und sein freies Spiel.
// Bild 1 ist das Feld und sein Zwilling: links a Reihen mit je b blauen Punkten, rechts dasselbe Feld gedreht, b
// Reihen mit je a gelben Punkten. Links an jedem Feld steht die Zahl der Reihen, oben die Zahl je Reihe. Am Zwilling
// fehlt die gefragte Zahl. Bild 2 sind die Streifen: oben blau a und gelb b, darunter gelb b und blau a.
// Was ein Rätsel ist, steht in src/orte/tausch.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch, zuViel } from '../basis.mjs';
import * as logik from '../../src/orte/tausch.mjs';

const { ANFANG, WERTE_FUER_WEITER, aendere, zaehlt, loesung, rechne } = logik;
const SICHT = '0 0 320 240', MITTE_Y = 134;

// Ein Punktefeld um die Mitte (cx, MITTE_Y): reihen × spalten. Gibt die Punkte und die Plätze der zwei Zahlen zurück.
function feld(cx, reihen, spalten, klasse, d) {
  const x0 = cx - ((spalten - 1) * d) / 2, y0 = MITTE_Y - ((reihen - 1) * d) / 2;
  return {
    punkte: Array.from({ length: reihen * spalten }, (_, i) => svg('circle', { class: `punkt ${klasse}`, cx: x0 + (i % spalten) * d, cy: y0 + Math.floor(i / spalten) * d, r: d * 0.38 })),
    x0, y0,
    links: (text, k = '') => svg('text', { class: `marke ${k}`, x: x0 - d * 0.5 - 12, y: MITTE_Y + 5 }, String(text)),
    oben: (text, k = '') => svg('text', { class: `marke ${k}`, x: cx, y: y0 - d * 0.5 - 8 }, String(text)),
    unten: (text, k = '') => svg('text', { class: `marke ${k}`, x: cx, y: y0 + (reihen - 1) * d + d * 0.5 + 22 }, String(text)),
  };
}
const abstand = (a, b) => Math.min(20, 112 / Math.max(a, b));

// ---------- Das Feld und sein Zwilling ----------
function feldBild(r) {
  const neu = svg('g'), w = wesen(34, 40), d = abstand(r.a, r.b);
  const eins = feld(82, r.a, r.b, 'da', d), zwei = feld(248, r.b, r.a, 'gelbpunkt', d);
  // Am Zwilling fehlt die gefragte Zahl: hinten ist die Zahl je Reihe (oben), vorn die Zahl der Reihen (links).
  const bild = svg('g', { class: 'bild' }, eins.punkte, eins.links(r.a), eins.oben(r.b), zwei.punkte,
    r.frage !== 'vorn' && zwei.links(r.b), r.frage !== 'hinten' && zwei.oben(r.a), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) {
        const a = erg.antwort, X = zwei.x0 - d / 2, O = zwei.y0 - d / 2;
        // Gefragt ist eine Seite: Der rote Rahmen ist so breit oder so hoch wie die Antwort und passt nicht um das Feld.
        if (r.frage !== 'wert') return zeigeFalsch(neu, w, [svg('rect', { class: 'falschrahmen', x: X, y: O, width: Math.min(316 - X, (r.frage === 'hinten' ? a : r.a) * d), height: Math.min(236 - O, (r.frage === 'hinten' ? r.b : a) * d), rx: 4 }),
          r.frage === 'hinten' ? zwei.oben(a, 'schlecht') : zwei.links(a, 'schlecht')]);
        // Gefragt sind alle Punkte: So viele bekommen einen roten Ring, wie die Antwort sagt.
        return zeigeFalsch(neu, w, [Array.from({ length: Math.min(a, r.a * r.b) }, (_, i) => svg('circle', { class: 'zaehlring', cx: eins.x0 + (i % r.b) * d, cy: eins.y0 + Math.floor(i / r.b) * d, r: d * 0.44 })), eins.unten(a, 'schlecht'), zuViel(a - r.a * r.b, 163, 30)]);
      }
      // Zwischen den Feldern steht das Gleichheitszeichen, die fehlende Zahl kommt in Grün dazu.
      const e = rechne('mal', r.a, r.b);
      neu.replaceChildren(svg('text', { class: 'marke gross', x: 160, y: MITTE_Y + 8 }, '='),
        ...(r.frage === 'hinten' ? [zwei.oben(r.a, 'gutzahl')] : r.frage === 'vorn' ? [zwei.links(r.b, 'gutzahl')] : [eins.unten(e, 'gutzahl'), zwei.unten(e, 'gutzahl')]));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Die Streifen ----------
function streifenBild(r) {
  const neu = svg('g'), w = wesen(34, 40), n = r.a + r.b, u = Math.min(16, 256 / n), x0 = (320 - n * u) / 2, H = 26, Y1 = 92, Y2 = 150;
  // Ein Streifen aus einzelnen Kästchen, solange sie groß genug sind, sonst ein Balken
  const streifen = (von, lang, y, klasse) => (u >= 9 ? Array.from({ length: lang }, (_, i) => svg('rect', { class: `baustein ${klasse}`, x: x0 + (von + i) * u + 0.5, y, width: u - 1, height: H, rx: 3 }))
    : [svg('rect', { class: `baustein ${klasse}`, x: x0 + von * u, y, width: lang * u, height: H, rx: 3 })]);
  const zahl = (von, lang, y, text, k = '') => svg('text', { class: `marke ${k}`, x: x0 + (von + lang / 2) * u, y: y - 7 }, String(text));
  const bild = svg('g', { class: 'bild' }, streifen(0, r.a, Y1, 'blau'), streifen(r.a, r.b, Y1, 'gelbstein'), zahl(0, r.a, Y1, r.a), zahl(r.a, r.b, Y1, r.b),
    streifen(0, r.b, Y2, 'gelbstein'), streifen(r.b, r.a, Y2, 'blau'), r.frage !== 'vorn' && zahl(0, r.b, Y2 + H + 26, r.b), r.frage !== 'hinten' && zahl(r.b, r.a, Y2 + H + 26, r.a), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      // Eine gestrichelte Linie am Ende zeigt: Beide Streifen sind gleich lang. Die fehlende Zahl kommt in Grün dazu.
      const xe = x0 + n * u + 3, ende = svg('line', { class: 'gleichlinie', x1: xe, x2: xe, y1: Y1 - 8, y2: Y2 + H + 8 });
      if (!erg.richtig) {
        // Ein roter Streifen, so lang wie die Antwort, unter dem gefragten Stück. Er endet vor oder hinter der Linie.
        const xa = x0 + (r.frage === 'hinten' ? r.b : 0) * u, xb = Math.min(316, xa + erg.antwort * u);
        return zeigeFalsch(neu, w, [ende, svg('rect', { class: 'baustein rot', x: xa, y: Y2 + H + 2, width: Math.max(3, xb - xa), height: 6, rx: 2 }), svg('text', { class: 'marke schlecht', x: (xa + xb) / 2, y: Y2 + H + 48 }, String(erg.antwort))]);
      }
      neu.replaceChildren(ende,
        ...(r.frage === 'hinten' ? [zahl(r.b, r.a, Y2 + H + 26, r.a, 'gutzahl')] : r.frage === 'vorn' ? [zahl(0, r.b, Y2 + H + 26, r.b, 'gutzahl')]
          : [svg('text', { class: 'marke gutzahl', x: 160, y: 222 }, String(r.a + r.b))]));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: ein Feld bauen und gedreht sehen ----------
// Die Zeichen auf den Knöpfen: drei Punkte übereinander (Reihen) oder nebeneinander (Punkte je Reihe), mit Plus oder Minus
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    [0, 1, 2].map((i) => svg('circle', { class: 'punkt da', cx: was === 'a' ? 12 : 5 + i * 7, cy: was === 'a' ? 5 + i * 7 : 12, r: 2.8 })),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(34, 40);
  const zahlen = Array.from({ length: 4 }, () => el('b', {}, ''));
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['a', -1, '⋮−'], ['a', 1, '⋮+'], ['b', -1, '⋯−'], ['b', 1, '⋯+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(3).knopf;
  function male() {
    const { a, b } = lage, d = abstand(a, b), eins = feld(82, a, b, 'da', d), zwei = feld(248, b, a, 'gelbpunkt', d), e = a * b;
    bild.replaceChildren(...eins.punkte, eins.links(a), eins.oben(b), eins.unten(e, 'klein'), svg('text', { class: 'marke gross', x: 160, y: MITTE_Y + 8 }, '='),
      ...zwei.punkte, zwei.links(b), zwei.oben(a), zwei.unten(e, 'klein'));
    [a, b, b, a].forEach((n, i) => { zahlen[i].textContent = String(n); });
    for (const x of regler) { const neu = aendere(lage, x.was, x.schritt); x.knopf.disabled = neu.a === lage.a && neu.b === lage.b; }
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    // 2 × 3 und 3 × 2 sind zwei verschiedene Felder, aber dieselbe Entdeckung.
    const s = [lage.a, lage.b].sort((x, y) => x - y).join('|');
    if (zaehlt(lage) && !gesehen.has(s)) {
      gesehen.add(s);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  const [a1, b1, b2, a2] = zahlen;
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung eng' }, a1, el('span', {}, '×'), b1, el('span', {}, '='), b2, el('span', {}, '×'), a2),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('b', 1));
  }
}

export const ort = { id: 'tausch', logik, ziffern: 3, zeigeSpielen, bild: (r) => (r.bild === 'feld' ? feldBild(r) : streifenBild(r)), knopf: () => null };
