// Forest of Numbers, Ort „Koordinaten“ (Entscheidung 52): seine Bilder und sein freies Spiel.
// Bild 1 ist ein Gitter mit zwei Achsen und einem blauen Punkt. Bild 2 ist dasselbe Gitter mit einem Pfeil: Der
// Punkt wandert und kommt an einem gelben Ring an. Die erste Zahl ist überall blau (nach rechts), die zweite gelb
// (nach oben). Was ein Rätsel ist, steht in src/orte/koordinaten.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/koordinaten.mjs';

const { X_MAX, Y_MAX, ANFANG, SPIEL_ZIELE, WERTE_FUER_WEITER, aendere, zielBei, loesung, ziel } = logik;
const SICHT = '0 0 320 240', K = 21, X0 = 62, YB = 204;
const px = (x) => X0 + x * K, py = (y) => YB - y * K;

// ---------- Das Gitter ----------
// Die Linien, die beiden Achsen und ihre Zahlen: unten blau, links gelb
function gitter() {
  const teile = [];
  for (let x = 0; x <= X_MAX; x++) teile.push(svg('line', { class: 'koordlinie', x1: px(x), x2: px(x), y1: py(0), y2: py(Y_MAX) }), svg('text', { class: 'marke klein achse-x', x: px(x), y: YB + 17 }, String(x)));
  for (let y = 0; y <= Y_MAX; y++) teile.push(svg('line', { class: 'koordlinie', x1: px(0), x2: px(X_MAX), y1: py(y), y2: py(y) }), y > 0 && svg('text', { class: 'marke klein achse-y', x: X0 - 13, y: py(y) + 4 }, String(y)));
  teile.push(svg('line', { class: 'strahl', x1: px(0), x2: px(X_MAX) + 8, y1: YB, y2: YB }), svg('line', { class: 'strahl', x1: X0, x2: X0, y1: YB, y2: py(Y_MAX) - 8 }));
  return teile.filter(Boolean);
}
const punkt = (x, y, klasse = 'punkt da') => svg('circle', { class: klasse, cx: px(x), cy: py(y), r: 6 });
// Der Weg vom Nullpunkt zum Punkt: erst blau nach rechts, dann gelb nach oben
const wegZu = (x, y) => [svg('line', { class: 'kx', x1: px(0), x2: px(x), y1: YB, y2: YB }), svg('line', { class: 'ky', x1: px(x), x2: px(x), y1: YB, y2: py(y) })];
// Gestrichelte Hilfslinien vom Punkt zu beiden Achsen
const hilfslinien = (x, y) => [svg('line', { class: 'gleichlinie duenn', x1: px(x), x2: px(x), y1: py(y), y2: YB }), svg('line', { class: 'gleichlinie duenn', x1: px(x), x2: X0, y1: py(y), y2: py(y) })];
// Ein Ring um eine Zahl an einer Achse: unten (fragtX) oder links
const ringAn = (fragtX, n, klasse) => (fragtX ? svg('circle', { class: klasse, cx: px(n), cy: YB + 13, r: 9 }) : svg('circle', { class: klasse, cx: X0 - 13, cy: py(n), r: 9 }));

function bildFuer(r) {
  const neu = svg('g'), w = wesen(22, 22), z = ziel(r), geht = r.frage === 'geh', fragtX = r.frage === 'x' || (geht && r.dx !== 0);
  const pfeil = geht && [svg('line', { class: 'sprung', x1: px(r.x), y1: py(r.y), x2: px(z.x) - Math.sign(r.dx) * 9, y2: py(z.y) + Math.sign(r.dy) * 9 }),
    svg('polygon', { class: 'pfeilspitze', points: '0,-6 10,0 0,6', transform: `translate(${px(z.x) - Math.sign(r.dx) * 16} ${py(z.y) + Math.sign(r.dy) * 16}) rotate(${r.dx > 0 ? 0 : r.dx < 0 ? 180 : r.dy > 0 ? -90 : 90})` })];
  const bild = svg('g', { class: 'bild' }, gitter(), r.linien && hilfslinien(r.x, r.y), pfeil, geht && punkt(z.x, z.y, 'zielring'), neu, punkt(r.x, r.y));
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(22 22) scale(.65) translate(-22 -22)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) {
        // Der Weg führt zu dem Punkt, den die Antwort meint: Dort steht ein roter Punkt, nicht der gesuchte.
        const max = (fragtX ? X_MAX : Y_MAX) + 0.6, a = Math.min(erg.antwort, max), x = fragtX ? a : z.x, y = fragtX ? z.y : a;
        return zeigeFalsch(neu, w, [wegZu(x, y), punkt(x, y, 'punkt falschpunkt'), erg.antwort <= max ? (fragtX || erg.antwort > 0) && ringAn(fragtX, erg.antwort, 'falschring') : svg('text', { class: 'marke schlecht', x: 286, y: 20 }, String(erg.antwort))]);
      }
      // Der Weg vom Nullpunkt zum (neuen) Punkt, die gefragte Zahl an ihrer Achse grün umringt.
      neu.replaceChildren(...wegZu(z.x, z.y), ...hilfslinien(z.x, z.y), ringAn(fragtX, loesung(r), 'gutring'));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: das Wesen durch das Gitter führen ----------
// Ein Pfeil auf einem Knopf, gedreht in seine Richtung. Rechts und links sind blau, hoch und runter gelb.
const pfeilBild = (grad, klasse) => svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' },
  svg('g', { transform: `rotate(${grad} 12 12)` }, svg('line', { class: `vorzeichen ${klasse}`, x1: 4, x2: 19, y1: 12, y2: 12 }), svg('polyline', { class: `vorzeichen ${klasse}`, points: '13,6 19,12 13,18', fill: 'none' })));
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const erreicht = new Set(), bild = svg('g'), w = wesen(0, 0), figur = svg('g', {}, w);
  const xZahl = el('b', { class: 'blauzahl' }, ''), yZahl = el('b', { class: 'gelbzahl' }, '');
  const fortschritt = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [[-1, 0, '←', 180, 'farbe-a'], [1, 0, '→', 0, 'farbe-a'], [0, 1, '↑', -90, 'farbe-b'], [0, -1, '↓', 90, 'farbe-b']].map(([dx, dy, name, grad, farbe]) =>
    ({ dx, dy, knopf: el('button', { class: `neben ${farbe}`, 'aria-label': name, onclick: () => tipp(dx, dy) }, pfeilBild(grad, 'vorzeichen-bild')) }));
  const lockt = regler.at(1).knopf;
  function male() {
    bild.replaceChildren(...gitter(), ...wegZu(lage.x, lage.y),
      ...SPIEL_ZIELE.map(([x, y], i) => punkt(x, y, erreicht.has(i) ? 'zielring geschafft' : 'zielring')));
    figur.setAttribute('transform', `translate(${px(lage.x)} ${py(lage.y)}) scale(.55)`);
    xZahl.textContent = String(lage.x); yZahl.textContent = String(lage.y);
    for (const x of regler) x.knopf.disabled = aendere(lage, x.dx, x.dy) === lage;
  }
  function tipp(dx, dy) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, dx, dy);
    const i = zielBei(lage);
    if (i >= 0 && !erreicht.has(i)) {
      erreicht.add(i);
      bewege(w, 'hopp');
      fortschritt.setze(erreicht.size);
      if (erreicht.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
    male();
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), fortschritt, leer()),
    el('div', { class: 'zaehler rechnung' }, el('span', {}, '('), xZahl, el('span', {}, '|'), yZahl, el('span', {}, ')')),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, figur)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(1, 0));
  }
}

export const ort = { id: 'koordinaten', logik, ziffern: 2, knapp: true, zeigeSpielen, bild: bildFuer, knopf: () => null,
  stueck: (t) => el('span', { class: `wegschild ${'→←'.includes(t.hin) ? 'farbe-a' : 'farbe-b'}` }, el('span', { class: 'zahl' }, String(t.weg)), pfeilBild({ '→': 0, '←': 180, '↑': -90, '↓': 90 }[t.hin], 'vorzeichen-bild')) };
