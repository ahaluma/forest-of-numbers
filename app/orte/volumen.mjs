// Forest of Numbers, Ort „Volumen“ (Entscheidung 40): seine Bilder und sein freies Spiel.
// Bild 1 ist der Quader aus Würfeln, schräg von vorn gesehen. Bild 2 sind seine Schichten, einzeln übereinander mit
// Abstand. Jede Schicht hat ihre eigene Helligkeit, damit man die Schichten auch im ganzen Quader sieht.
// Was ein Rätsel ist, steht in src/orte/volumen.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch, zuViel } from '../basis.mjs';
import * as logik from '../../src/orte/volumen.mjs';

const { ANFANG, WERTE_FUER_WEITER, inhalt, schicht, aendere, quader, zaehlt } = logik;
const SICHT = '0 0 320 240', MITTE = 160, BODEN = 214;

// ---------- Der Quader aus Würfeln ----------
// q: { l, b, h }. luft: der Abstand zwischen zwei Schichten (0 für den ganzen Quader).
// Gibt die Zeichnung zurück, für jede Schicht den Platz ihrer Zahl rechts daneben und die Oberkante.
// gezaehlt: So viele Würfel, Schicht für Schicht von unten, sind rot.
// Ein Würfel hat die Kante u. Nach hinten geht es schräg nach rechts oben.
function zeichne(q, luft, gezaehlt = 0) {
  const u = Math.min(30, 150 / (q.l + q.b * 0.5), (170 - (q.h - 1) * luft) / (q.h + q.b * 0.35)), tx = u * 0.5, ty = u * 0.35;
  const breit = q.l * u + q.b * tx, x0 = MITTE - breit / 2 - 14;
  const fuss = (i, j, k) => ({ x: x0 + i * u + j * tx, y: BODEN - k * (u + luft) - j * ty });
  const rauf = (e) => ({ x: e.x, y: e.y - u }), rein = (e) => ({ x: e.x + tx, y: e.y - ty });
  const fl = (klasse, k, rot, ...p) => svg('polygon', { class: `wuerfel ${klasse} ${rot ? 'gezaehlt' : `schicht${k % 2}`}`, points: p.map((e) => `${e.x.toFixed(1)},${e.y.toFixed(1)}`).join(' ') });
  const teile = [];
  for (let k = 0; k < q.h; k++) for (let j = q.b - 1; j >= 0; j--) for (let i = 0; i < q.l; i++) {
    const a = fuss(i, j, k), b = fuss(i + 1, j, k), c = rauf(b), d = rauf(a), rot = (k * q.b + j) * q.l + i < gezaehlt;
    teile.push(fl('vorn', k, rot, a, b, c, d), fl('oben', k, rot, d, c, rein(c), rein(d)), fl('seite', k, rot, b, rein(b), rein(c), c));
  }
  const neben = (k) => ({ x: x0 + breit + 22, y: BODEN - k * (u + luft) - u / 2 - (q.b * ty) / 2 + 6 });
  return { g: svg('g', {}, teile), neben, oben: BODEN - (q.h - 1) * (u + luft) - u - q.b * ty };
}

function quaderBild(r) {
  const luft = r.bild === 'schichten' ? 12 : 0, z = zeichne(r, luft), w = wesen(MITTE, Math.max(20, z.oben - 22)), neu = svg('g'), s = schicht(r);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.l} × ${r.b} × ${r.h}` }, svg('g', { class: 'bild' }, z.g, neu), w),
    async spiele(erg) {
      const meiner = laufNr(), a = erg.antwort;
      if (!erg.richtig) {
        // So viele Schichten bekommen eine Nummer oder so viele Würfel werden rot, wie die Antwort sagt. Bleibt etwas
        // blau, fehlt es. Was zu viel ist, steht als leere Kästchen daneben, dann ohne
        // Nummern: Die letzte wäre die Lösung.
        const text = svg('text', { class: 'marke gross schlecht', x: 44, y: 60 }, String(a));
        return zeigeFalsch(neu, w, r.frage === 'hoehe' ? [text, Array.from({ length: a > r.h ? 0 : a }, (_, k) => svg('text', { class: 'marke schlecht', ...z.neben(k) }, String(k + 1))), zuViel(a - r.h, 48, 74)]
          : [zeichne(r, luft, a).g, text, zuViel(a - inhalt(r), 48, 74)]);
      }
      // Das Bild zählt Schicht für Schicht: 6, 12, 18. Bei der Frage nach der Höhe zählt es die Schichten: 1, 2, 3.
      neu.replaceChildren();
      for (let k = 0; k < r.h; k++) {
        const p = z.neben(k), letzte = k === r.h - 1;
        neu.append(svg('text', { class: `marke${letzte ? ' gut' : ''}`, x: p.x, y: p.y }, String(r.frage === 'hoehe' ? k + 1 : (k + 1) * s)));
        await warte(200); if (meiner !== laufNr()) return;
      }
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: einen Quader bauen ----------
// Die Zeichen auf den Knöpfen: eine Schicht (flach) oder eine Grundfläche (Raster), mit Plus oder Minus
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'h' ? [svg('rect', { class: 'wuerfel vorn schicht0', x: 2, y: 13, width: 20, height: 7, rx: 1.5 }), svg('rect', { class: 'wuerfel vorn schicht1', x: 2, y: 4, width: 20, height: 7, rx: 1.5 })]
      : [0, 1].map((i) => [0, 1].map((j) => svg('rect', { class: 'wuerfel oben schicht0', x: 2 + i * 10.5, y: 3 + j * 9.5, width: 9.5, height: 8.5, rx: 1.5 }))),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 30);
  const zahlL = el('b', {}, ''), zahlB = el('b', {}, ''), zahlH = el('b', {}, ''), zahlW = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['h', -1, '▤−'], ['h', 1, '▤+'], ['boden', -1, '▦−'], ['boden', 1, '▦+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    const q = quader(lage), z = zeichne(q, 0);
    bild.replaceChildren(z.g, ...Array.from({ length: q.h }, (_, k) => svg('text', { class: `marke${k === q.h - 1 ? ' gut' : ' blass'}`, x: z.neben(k).x, y: z.neben(k).y }, String((k + 1) * schicht(q)))));
    w.setAttribute('transform', `translate(0 ${Math.max(0, z.oben - 52)})`);
    zahlL.textContent = String(q.l); zahlB.textContent = String(q.b); zahlH.textContent = String(q.h); zahlW.textContent = String(inhalt(q));
    for (const x of regler) { const neu = aendere(lage, x.was, x.schritt); x.knopf.disabled = neu.h === lage.h && neu.boden === lage.boden; }
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const k = `${lage.boden}|${lage.h}`;
    if (zaehlt(lage) && !gesehen.has(k)) {
      gesehen.add(k);
      if (was === 'boden') bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung eng' }, zahlL, el('span', {}, '×'), zahlB, el('span', {}, '×'), zahlH, el('span', {}, '='), zahlW),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', {}, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('h', 1));
  }
}

export const ort = { id: 'volumen', logik, ziffern: 2, zeigeSpielen, bild: quaderBild, knopf: () => null };
