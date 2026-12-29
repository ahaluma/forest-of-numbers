// Forest of Numbers, Ort „Muster“ (Entscheidung 43): seine Bilder und sein freies Spiel.
// Bild 1 ist die Treppe: vier Türme aus Würfeln, jeder um dieselbe Stufe höher (oder niedriger) als der davor.
// Bild 2 ist der Zahlenstrahl mit gleich weiten Sprüngen. Was ein Rätsel ist, steht in src/orte/muster.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/muster.mjs';

const { ANFANG, WERTE_FUER_WEITER, LAENGE, folge, fehlt, aendere, zaehlt, loesung } = logik;
const SICHT = '0 0 320 240', BODEN = 196, TURM = 34, ABSTAND = 62, X0 = 50;
const schrittText = (d) => `${d > 0 ? '+' : '−'}${Math.abs(d)}`;
const falschText = (r, erg) => svg('text', { class: 'marke schlecht', x: 262, y: 26 }, `${erg.antwort} ≠ ${loesung(r)}`);

// ---------- Die Treppe ----------
// hoch: die höchste Zahl, die Platz haben muss. Gibt zurück, wie ein Turm gezeichnet wird.
function treppe(hoch) {
  const u = Math.min(14, 150 / Math.max(hoch, 1)), x = (i) => X0 + i * ABSTAND;
  const turm = (i, n, klasse) => Array.from({ length: n }, (_, k) => svg('rect', { class: `baustein ${klasse}`, x: x(i), y: BODEN - (k + 1) * u + 0.8, width: TURM, height: u - 1.6, rx: 2.5 }));
  const zahl = (i, n, klasse = '') => svg('text', { class: `marke ${klasse}`, x: x(i) + TURM / 2, y: BODEN + 22 }, String(n));
  const platz = (i) => svg('rect', { class: 'bauplatz', x: x(i), y: BODEN - u, width: TURM, height: u, rx: 2.5 });
  // Die Stufe zwischen zwei Türmen: ein kleiner Bogen über der Lücke mit dem Schritt
  const stufe = (i, von, bis, d) => { const xa = x(i) + TURM, xb = x(i + 1), y = BODEN - Math.max(von, bis) * u - 8; return svg('text', { class: 'marke klein schrittzahl', x: (xa + xb) / 2, y }, schrittText(d)); };
  return { u, x, turm, zahl, platz, stufe };
}
function treppenBild(r) {
  const t = folge(r), luecke = fehlt(r), tr = treppe(Math.max(...t, 4)), neu = svg('g'), w = wesen(292, 60);
  const bild = svg('g', { class: 'bild' }, svg('line', { class: 'strahl', x1: X0 - 12, x2: X0 + 3 * ABSTAND + TURM + 12, y1: BODEN, y2: BODEN }),
    t.map((n, i) => (i === luecke ? tr.platz(i) : [tr.turm(i, n, 'blau'), tr.zahl(i, n)])), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(292 60) scale(.7) translate(-292 -60)' }, w)),
    async spiele(erg) {
      // Zwischen den Türmen steht die Stufe. Der fehlende Turm wird gebaut, grün und in seiner richtigen Höhe.
      neu.replaceChildren(...t.slice(1).map((n, i) => tr.stufe(i, t[i], n, r.d)),
        ...(luecke >= 0 ? [...tr.turm(luecke, t[luecke], 'gruen'), tr.zahl(luecke, t[luecke], 'gut')] : []), ...(erg.richtig ? [] : [falschText(r, erg)]));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 2000);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Zahlenstrahl mit Sprüngen ----------
function strahlBild(r) {
  const t = folge(r), luecke = fehlt(r), lo = Math.min(...t), hi = Math.max(...t), Y = 150, neu = svg('g'), w = wesen(160, 44);
  const x = (n) => 44 + ((n - lo) / (hi - lo)) * 232;
  const bogen = (a, b) => { const xa = x(a), xb = x(b), m = (xa + xb) / 2; return svg('path', { class: 'sprung', d: `M ${xa} ${Y - 8} Q ${m} ${Y - 52} ${xb} ${Y - 8}` }); };
  const bild = svg('g', { class: 'bild' }, svg('line', { class: 'strahl', x1: 28, x2: 292, y1: Y, y2: Y }),
    t.slice(1).map((n, i) => bogen(t[i], n)),
    t.map((n, i) => (i === luecke ? svg('circle', { class: 'ziel offen', cx: x(n), cy: Y, r: 7 })
      : [svg('circle', { class: 'wegpunkt', cx: x(n), cy: Y, r: 5 }), svg('text', { class: 'marke', x: x(n), y: Y + 28 }, String(n))])), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(160 44) scale(.7) translate(-160 -44)' }, w)),
    async spiele(erg) {
      // Über jedem Sprung steht der Schritt, unter der Lücke die Zahl.
      neu.replaceChildren(...t.slice(1).map((n, i) => svg('text', { class: 'marke klein schrittzahl', x: (x(t[i]) + x(n)) / 2, y: Y - 40 }, schrittText(r.d))),
        ...(luecke >= 0 ? [svg('text', { class: 'marke gut', x: x(t[luecke]), y: Y + 28 }, String(t[luecke]))] : []), ...(erg.richtig ? [] : [falschText(r, erg)]));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 2000);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: eine Treppe bauen ----------
// Die Zeichen auf den Knöpfen: ein Turm (der erste Turm) oder eine Stufe, mit Plus oder Minus
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'a' ? svg('rect', { class: 'baustein blau', x: 7, y: 4, width: 10, height: 16, rx: 2 })
      : [svg('rect', { class: 'baustein blau', x: 2, y: 13, width: 9, height: 7, rx: 2 }), svg('rect', { class: 'baustein blau', x: 13, y: 4, width: 9, height: 16, rx: 2 })],
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(292, 60);
  const zahlen = Array.from({ length: LAENGE }, () => el('b', {}, ''));
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['a', -1, '▮−'], ['a', 1, '▮+'], ['d', -1, '◢−'], ['d', 1, '◢+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(3).knopf;
  function male() {
    const t = folge(lage), tr = treppe(13);
    bild.replaceChildren(svg('line', { class: 'strahl', x1: X0 - 12, x2: X0 + 3 * ABSTAND + TURM + 12, y1: BODEN, y2: BODEN }),
      ...t.flatMap((n, i) => [...tr.turm(i, n, 'blau'), tr.zahl(i, n)]), ...t.slice(1).map((n, i) => tr.stufe(i, t[i], n, lage.d)));
    zahlen.forEach((z, i) => { z.textContent = String(t[i]); });
    for (const x of regler) { const neu = aendere(lage, x.was, x.schritt); x.knopf.disabled = neu.a === lage.a && neu.d === lage.d; }
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const k = `${lage.a}|${lage.d}`;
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
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: 'translate(292 60) scale(.7) translate(-292 -60)' }, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('d', 1));
  }
}

export const ort = { id: 'muster', logik, ziffern: 2, zeigeSpielen, bild: (r) => (r.bild === 'treppe' ? treppenBild(r) : strahlBild(r)), knopf: () => null };
