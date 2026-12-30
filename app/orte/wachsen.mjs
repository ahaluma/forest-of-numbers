// Forest of Numbers, Ort „Wachsende Folgen“ (Entscheidung 69): seine Bilder und sein freies Spiel.
// Bild 1 ist die Treppe: fünf Türme. Was an einem Turm neu dazukommt, ist gelb, der Rest blau. So sieht man den Schritt
// wachsen. Bild 2 ist der Zahlenstrahl mit immer weiteren Sprüngen. Was ein Rätsel ist, steht in src/orte/wachsen.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/wachsen.mjs';

const { ANFANG, WERTE_FUER_WEITER, LAENGE, folge, fehlt, aendere, zaehlt } = logik;
const SICHT = '0 0 320 240', BODEN = 200, TURM = 34, ABSTAND = 57, X0 = 28, OBEN = 44;
const schrittText = (d) => `${d > 0 ? '+' : '−'}${Math.abs(d)}`;
const klein = (w) => svg('g', { transform: 'translate(40 30) scale(.8) translate(-40 -30)' }, w);

// ---------- Die Treppe ----------
function treppe(hoch) {
  const u = Math.min(12, (BODEN - OBEN) / hoch), x = (i) => X0 + i * ABSTAND, h = (n) => Math.min(n * u, BODEN - OBEN + 8);
  // Ein Stück Turm von der Höhe von bis zur Höhe bis, mit einem Strich je Eins, solange Platz ist
  const stueck = (i, von, bis, klasse) => [svg('rect', { class: `baustein ${klasse}`, x: x(i), y: BODEN - h(bis), width: TURM, height: Math.max(0, h(bis) - h(von)), rx: 2 }),
    u >= 5 && Array.from({ length: Math.max(0, bis - von - 1) }, (_, k) => h(von + k + 1) < h(bis) && svg('line', { class: 'fuge', x1: x(i), x2: x(i) + TURM, y1: BODEN - h(von + k + 1), y2: BODEN - h(von + k + 1) }))].flat().filter(Boolean);
  const zahl = (i, n, klasse = '') => svg('text', { class: `marke ${klasse}`, x: x(i) + TURM / 2, y: BODEN + 22 }, String(n));
  // Ein Turm: unten blau, was schon der vorige hatte, oben gelb, was neu ist
  const turm = (i, t) => (i ? [...stueck(i, 0, t[i - 1], 'blau'), ...stueck(i, t[i - 1], t[i], 'gelbstein')] : stueck(i, 0, t[i], 'blau'));
  const stufe = (i, bis, d, klasse = 'schrittzahl') => svg('text', { class: `marke klein ${klasse}`, x: x(i) + TURM / 2, y: BODEN - h(bis) - 6 }, schrittText(d));
  const platz = (i) => svg('rect', { class: 'bauplatz', x: x(i), y: BODEN - 22, width: TURM, height: 22, rx: 2.5 });
  return { stueck, zahl, turm, stufe, platz };
}
const boden = () => svg('line', { class: 'strahl', x1: X0 - 10, x2: X0 + 4 * ABSTAND + TURM + 10, y1: BODEN, y2: BODEN });
function treppenBild(r) {
  const t = folge(r), l = fehlt(r), tr = treppe(Math.max(...t)), neu = svg('g'), w = wesen(40, 30);
  // Nach einer Lücke steht der letzte Turm ganz blau da: Der gelbe Teil würde die fehlende Zahl verraten.
  const bild = svg('g', { class: 'bild' }, boden(), t.map((n, i) => (i === l ? tr.platz(i) : [i > l ? tr.stueck(i, 0, n, 'blau') : tr.turm(i, t), tr.zahl(i, n)])), neu);
  const stufen = (bis) => t.slice(1, bis).map((n, i) => tr.stufe(i + 1, n, n - t[i]));
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, klein(w)),
    async spiele(erg) {
      const a = erg.antwort;
      // Der Turm wird so hoch gebaut, wie die Antwort sagt. Darüber steht der Schritt, der dadurch entsteht.
      if (!erg.richtig) return zeigeFalsch(neu, w, [stufen(l), tr.stueck(l, 0, a, 'rot'), tr.zahl(l, a, 'schlecht'), a !== t[l - 1] && tr.stufe(l, a, a - t[l - 1], 'schlecht')]);
      neu.replaceChildren(...stufen(LAENGE), ...tr.stueck(l, 0, t[l - 1], 'blau'), ...tr.stueck(l, t[l - 1], t[l], 'gruen'), tr.zahl(l, t[l], 'gut'));
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Zahlenstrahl ----------
function strahlBild(r) {
  const t = folge(r), l = fehlt(r), lo = Math.min(...t), hi = Math.max(...t), Y = 156, neu = svg('g'), w = wesen(40, 30);
  const x = (n) => Math.max(14, Math.min(306, 34 + ((n - lo) / (hi - lo)) * 252));
  // Die Zahlen stehen abwechselnd hoch und tief, weil die ersten eng beieinander liegen
  const tief = (i) => Y + (i % 2 ? 46 : 26);
  const hoehe = (a, b) => 24 + Math.abs(x(b) - x(a)) * 0.45;
  const bogen = (a, b, klasse = '') => svg('path', { class: `sprung ${klasse}`, d: `M ${x(a)} ${Y - 7} Q ${(x(a) + x(b)) / 2} ${Y - 7 - hoehe(a, b)} ${x(b)} ${Y - 7}` });
  const schritt = (a, b, klasse = 'schrittzahl') => svg('text', { class: `marke klein ${klasse}`, x: (x(a) + x(b)) / 2, y: Y - 14 - hoehe(a, b) / 2 }, schrittText(b - a));
  const strich = (i) => svg('line', { class: 'faden', x1: x(t[i]), x2: x(t[i]), y1: Y + 6, y2: tief(i) - 13 });
  const bild = svg('g', { class: 'bild' }, svg('line', { class: 'strahl', x1: 14, x2: 306, y1: Y, y2: Y }), t.slice(1).map((n, i) => bogen(t[i], n)),
    t.map((n, i) => (i === l ? svg('circle', { class: 'ziel offen', cx: x(n), cy: Y, r: 7 }) : [strich(i), svg('circle', { class: 'wegpunkt', cx: x(n), cy: Y, r: 4.5 }), svg('text', { class: 'marke', x: x(n), y: tief(i) }, String(n))])), neu);
  const stufen = (bis) => t.slice(1, bis).map((n, i) => schritt(t[i], n));
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, klein(w)),
    async spiele(erg) {
      const a = erg.antwort, vor = t[l - 1];
      if (!erg.richtig) return zeigeFalsch(neu, w, [stufen(l), a !== vor && bogen(vor, a, 'schlecht'), svg('circle', { class: 'ziel schlecht', cx: x(a), cy: Y, r: 8 }),
        svg('text', { class: 'marke schlecht', x: x(a), y: Y + 68 }, String(a)), a !== vor && svg('text', { class: 'marke schlecht', x: (x(vor) + x(a)) / 2, y: Y - 24 - Math.max(hoehe(vor, a), hoehe(vor, t[l])) / 2 }, schrittText(a - vor))]);
      neu.replaceChildren(...stufen(LAENGE), svg('text', { class: 'marke gut', x: x(t[l]), y: tief(l) }, String(t[l])));
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: den ersten Schritt ändern und wie stark er wächst ----------
// Die Zeichen: ein gelber Stein (der erste Schritt) oder drei wachsende gelbe Steine (das Wachsen)
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'd' ? svg('rect', { class: 'baustein gelbstein', x: 8, y: 8, width: 10, height: 12, rx: 2 }) : [[2, 5], [9, 10], [16, 16]].map(([x, h]) => svg('rect', { class: 'baustein gelbstein', x, y: 20 - h, width: 6, height: h, rx: 1 })),
    svg('line', { class: 'vorzeichen', x1: 29, x2: 41, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 35, x2: 35, y1: 6, y2: 18 }));
}
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(40, 30);
  const zahlen = Array.from({ length: LAENGE }, () => el('b', {}, ''));
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['d', -1, '▮−'], ['d', 1, '▮+'], ['e', -1, '◢−'], ['e', 1, '◢+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(3).knopf;
  function male() {
    const t = folge(lage), tr = treppe(25);
    bild.replaceChildren(boden(), ...t.flatMap((n, i) => [...tr.turm(i, t), tr.zahl(i, n), ...(i ? [tr.stufe(i, n, n - t[i - 1])] : [])]));
    zahlen.forEach((z, i) => { z.textContent = String(t[i]); });
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt) === lage;
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const k = `${lage.d}|${lage.e}`;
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
    el('div', { class: 'zaehler rechnung eng' }, zahlen.flatMap((z, i) => [...(i ? [el('span', {}, '→')] : []), z])),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, klein(w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('e', 1));
  }
}

export const ort = { id: 'wachsen', logik, ziffern: 2, zeilenart: 'folge', zeigeSpielen, bild: (r) => (r.bild === 'treppe' ? treppenBild(r) : strahlBild(r)), knopf: () => null };
