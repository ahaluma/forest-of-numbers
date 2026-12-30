// Forest of Numbers, Ort „Teilen mit Rest“ (Entscheidung 74): seine Bilder und sein freies Spiel.
// Bild 1 sind Punkte in gleich großen Gruppen, was übrig bleibt, liegt gelb daneben. Bild 2 sind gleiche Sprünge am
// Zahlenstrahl, das Stück bis zur Zahl ist gelb.
// Ist beides gefragt, stehen Malzeichen und Plus schon im Feld, das Kind tippt nur die zwei Ziffern.
// Was ein Rätsel ist, steht in src/orte/rest.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import { achse } from '../strahl.mjs';
import * as logik from '../../src/orte/rest.mjs';

const { ANFANG, WERTE_FUER_WEITER, aendere, zaehlt, gruppen, uebrig, gemeint } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// ---------- Gruppen und einzelne Punkte ----------
const R = 6.5, SCHRITT = 16, BOX = 50, HOCH = 58;
// Wo die i-te Gruppe liegt: vier nebeneinander, dann die nächste Reihe. Darunter liegt, was übrig bleibt.
const platz = (i) => ({ x: 56 + (i % 4) * 53, y: 62 + Math.floor(i / 4) * 64 });
const unten = (viele) => 62 + Math.max(1, Math.ceil(viele / 4)) * 64 + 16;
const inGruppe = (i, k, d) => { const p = platz(i), reihen = Math.ceil(d / 2); return { x: p.x + BOX / 2 + ((k % 2) - 0.5) * (SCHRITT + 2), y: p.y + HOCH / 2 + (Math.floor(k / 2) - (reihen - 1) / 2) * SCHRITT }; };
const punkt = (p, klasse) => svg('circle', { class: `punkt ${klasse}`, cx: p.x, cy: p.y, r: R });
// aussehen: Im Abenteuer sind die Gruppen Boote und die Punkte Frösche (Entscheidung 89).
const SCHLICHT = { punkt, kasten: (p, klasse) => svg('rect', { class: klasse, x: p.x, y: p.y, width: BOX, height: HOCH, rx: 8 }) };
const gruppe = (i, d, klasse, farbe, a = SCHLICHT) => [a.kasten(platz(i), klasse), Array.from({ length: d }, (_, k) => a.punkt(inGruppe(i, k, d), farbe(k)))];
const lose = (k, viele) => ({ x: 65 + k * SCHRITT, y: unten(viele) });
const alles = ({ n, d }, a = SCHLICHT) => [Array.from({ length: gruppen({ n, d }) }, (_, i) => gruppe(i, d, 'teil blau', () => 'da', a)), Array.from({ length: uebrig({ n, d }) }, (_, k) => a.punkt(lose(k, gruppen({ n, d })), 'gelbpunkt'))].flat(Infinity);

export function punkteBild(r, a = SCHLICHT) {
  const w = wesen(MITTE, 34), neu = svg('g'), fest = svg('g', {}, alles(r, a)), q = gruppen(r), u = uebrig(r);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, fest, neu), w),
    async spiele(erg) {
      if (!erg.richtig) {
        const g = gemeint(r, erg.antwort), viele = Math.min(g.q, 8);
        if (g.q === q) {
          // Die Gruppen stimmen, der Rest nicht: Rote Ringe liegen um so viele Punkte, wie die Antwort sagt.
          return zeigeFalsch(neu, w, Array.from({ length: Math.max(1, Math.min(g.u, 13)) }, (_, k) => svg('circle', { class: 'ziel schlecht', cx: lose(k, q).x, cy: unten(q), r: g.u ? 9 : 0 })));
        }
        // So viele Gruppen, wie die Antwort sagt. Reichen die Punkte nicht, bleiben rote Löcher. Bleiben zu viele übrig,
        // fasst ein roter Rahmen, was noch eine Gruppe wäre.
        fest.classList.add('versteckt');
        const mehr = Math.max(0, r.n - viele * r.d);
        return zeigeFalsch(neu, w, [Array.from({ length: viele }, (_, i) => gruppe(i, r.d, 'teil blau', (k) => (i * r.d + k < r.n ? 'da' : 'fehlpunkt'), a)),
          Array.from({ length: Math.min(mehr, 13) }, (_, k) => a.punkt(lose(k, viele), 'gelbpunkt')),
          mehr >= r.d && svg('rect', { class: 'rahmenrot', x: lose(0).x - 9, y: unten(viele) - 10, width: (Math.min(r.d, 13) - 1) * SCHRITT + 18, height: 20, rx: 9 })]);
      }
      // Die Gruppen bekommen ihre Nummer, die übrigen Punkte auch.
      neu.replaceChildren(...Array.from({ length: q }, (_, i) => svg('text', { class: 'marke klein fett gut umrandet', x: platz(i).x + 7, y: platz(i).y + 11 }, String(i + 1))),
        ...Array.from({ length: u }, (_, k) => svg('text', { class: 'teilnummer klein', x: lose(k, q).x, y: unten(q) + 4 }, String(k + 1))));
      bewege(w, 'hopp');
      await warte(1400);
    },
    leere() { neu.replaceChildren(); fest.classList.remove('versteckt'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Gleiche Sprünge am Zahlenstrahl ----------
function strahlBild(r) {
  const Y = 160, s = achse(r.n, Y), w = wesen(MITTE, 34), neu = svg('g'), q = gruppen(r), u = uebrig(r), hoch = Math.min(26, 10 + r.d * 2);
  const spruenge = (viele, klasse) => Array.from({ length: viele }, (_, i) => s.bogen(i * r.d, (i + 1) * r.d, hoch, klasse));
  const fest = [s.teile, spruenge(q, ''), u > 0 && svg('line', { class: 'reststueck', x1: s.x(q * r.d), x2: s.x(r.n), y1: Y, y2: Y }), svg('circle', { class: 'wegpunkt', cx: s.x(r.n), cy: Y, r: 5.5 })];
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, fest, neu), w),
    async spiele(erg) {
      if (!erg.richtig) {
        // Rote Sprünge, so viele, wie die Antwort sagt, dann der Rest: Der rote Zeiger steht nicht bei der Zahl. Steht er
        // doch dort, ist der Rest zu groß: Ein Sprung mehr hätte noch Platz.
        const a = gemeint(r, erg.antwort), viele = Math.min(a.q, Math.floor(s.ende / r.d));
        return zeigeFalsch(neu, w, [a.q !== q && spruenge(viele, 'schlecht'), a.q * r.d + a.u === r.n ? s.bogen(a.q * r.d, (a.q + 1) * r.d, hoch + 14, 'schlecht') : s.zeiger(a.q * r.d + a.u)]);
      }
      neu.replaceChildren(...Array.from({ length: q }, (_, i) => svg('text', { class: 'teilnummer klein', x: s.x((i + 0.5) * r.d), y: Y - 13 }, String(i + 1))),
        ...(u ? [svg('text', { class: 'marke gelbzahl', x: s.x(q * r.d + u / 2), y: Y - 14 }, String(u))] : []));
      bewege(w, 'hopp');
      await warte(1400);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Das Feld für beide Zahlen: ☐ × 4 + ☐ ----------
const stelle = (z) => (z === undefined ? el('i', { class: 'platzhalter' }) : el('span', {}, z));
const beideFeld = (text, r) => (r.frage === 'beide' ? el('span', { class: 'kommafeld beide' }, stelle(text[0]), el('span', { class: 'fest' }, `×${r.d}+`), stelle(text[1])) : null);

// ---------- Freies Spiel: Punkte dazulegen, Gruppen größer machen ----------
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'n' ? svg('circle', { class: 'punkt da', cx: 13, cy: 12, r: 6 }) : [svg('rect', { class: 'teil blau', x: 2, y: 2, width: 21, height: 20, rx: 5 }), [8, 17].map((x) => [7.5, 16.5].map((y) => svg('circle', { class: 'punkt da', cx: x, cy: y, r: 3 })))],
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 34);
  const n = el('b', {}, ''), q = el('b', { class: 'blauzahl' }, ''), d = el('b', {}, ''), u = el('b', { class: 'gelbzahl' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['n', -1, '●−'], ['n', 1, '●+'], ['d', -1, '▢−'], ['d', 1, '▢+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    bild.replaceChildren(...alles(lage));
    n.textContent = String(lage.n); q.textContent = String(gruppen(lage)); d.textContent = String(lage.d); u.textContent = String(uebrig(lage));
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt) === lage;
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    const vorher = gruppen(lage);
    lage = aendere(lage, was, schritt);
    male();
    // Eine Gruppe wird voll: Der Rest springt auf 0.
    if (was === 'n' && gruppen(lage) > vorher) bewege(w, 'hopp');
    const k = `${lage.n}|${lage.d}`;
    if (zaehlt(lage) && !gesehen.has(k)) {
      gesehen.add(k);
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung kommazeile' }, n, el('span', {}, '='), q, el('span', {}, '×'), d, el('span', {}, '+'), u),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('n', 1));
  }
}

export const ort = { id: 'rest', logik, ziffern: 2, stellen: (r) => (r.frage === 'beide' ? 2 : 0), feldbild: beideFeld, zeigeSpielen,
  bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : punkteBild(r)), knopf: () => null };
