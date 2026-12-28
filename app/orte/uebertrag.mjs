// Forest of Numbers, Ort „Über den Zehner bis 100“ (Entscheidung 33): seine Bilder und sein freies Spiel.
// Bild 1 sind Stangen und Würfel: die erste Zahl blau, die zweite gelb. Die Würfel stehen in einer Säule. Sind es
// zehn, bekommt die Säule einen Rahmen: Sie ist eine neue Stange. Bild 2 ist ein Ausschnitt des Zahlenstrahls mit
// Sprüngen, die am Zehner anhalten. Was ein Rätsel ist, steht in src/orte/uebertrag.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import { menge } from './bis100.mjs';
import * as logik from '../../src/orte/uebertrag.mjs';

const { ERSTE, SUMMEN_FUER_WEITER, aendere, gebuendelt, loesung, schritte } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// ---------- Stangen und Würfel, zehn Würfel werden eine Stange ----------
const BREIT = 9, LUECKE = 3, KLEIN = 7.5, HOCH = KLEIN * 10;
function summe(y, a, b) {
  const az = Math.floor(a / 10), ae = a % 10, bz = Math.floor(b / 10), be = b % 10;
  const stangen = [...Array(az).fill(''), ...Array(bz).fill('dazu')], wuerfel = [...Array(ae).fill(''), ...Array(be).fill('dazu')];
  const saeulen = Math.ceil(wuerfel.length / 10), breite = stangen.length * (BREIT + LUECKE) + (saeulen ? 10 + saeulen * (BREIT + 6) : 0), x0 = MITTE - breite / 2;
  const xs = (k) => x0 + stangen.length * (BREIT + LUECKE) + 10 + k * (BREIT + 6);
  return [
    stangen.map((klasse, i) => { const x = x0 + i * (BREIT + LUECKE); return svg('g', { class: `zehnerstange schmal ${klasse}` }, svg('rect', { x, y, width: BREIT, height: HOCH, rx: 2 }),
      Array.from({ length: 9 }, (_, k) => svg('line', { x1: x, x2: x + BREIT, y1: y + (k + 1) * KLEIN, y2: y + (k + 1) * KLEIN }))); }),
    // Die Würfel stehen von unten nach oben, zehn je Säule: erst die blauen, dann die gelben
    wuerfel.map((klasse, i) => svg('g', { class: `einer ${klasse}` }, svg('rect', { x: xs(Math.floor(i / 10)) + 0.75, y: y + HOCH - KLEIN * ((i % 10) + 1) + 0.75, width: KLEIN, height: KLEIN - 1.5, rx: 1.5 }))),
    // Zehn Würfel beisammen: Der Rahmen macht aus der Säule eine Stange.
    wuerfel.length >= 10 && svg('rect', { class: 'buendelrahmen', x: xs(0) - 2.5, y: y - 3, width: BREIT + 5, height: HOCH + 6, rx: 4 }),
  ];
}

function stangenBild(r) {
  const w = wesen(MITTE, 34), neu = svg('g');
  const bild = svg('g', { class: 'bild' }, summe(62, r.a, r.b), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.a}${r.op}${r.b}` }, bild, w),
    async spiele(erg) {
      // Die Antwort liegt als Stangen und Würfel unter der Rechnung: grün, wenn sie stimmt, sonst rot.
      neu.replaceChildren(...menge(156, [{ z: erg.zehner, e: erg.einer, klasse: erg.richtig ? 'gut' : 'schlecht' }]).flat(3).filter(Boolean));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1500 : 2000);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Zahlenstrahl: Sprünge mit Halt am Zehner ----------
function strahlBild(r) {
  const liste = schritte(r), q = loesung(r), vz = r.op === '+' ? 1 : -1;
  const lo = Math.floor(Math.min(r.a, q) / 10) * 10, hi = Math.ceil(Math.max(r.a, q) / 10) * 10;
  const X0 = 54, WEIT = 212 / (hi - lo), Y = 160, x = (n) => X0 + (n - lo) * WEIT, w = wesen(MITTE, 34), neu = svg('g');
  const halt = liste.at(-2).bis;
  const sprung = (s, kurz) => svg('path', { class: `sprung ${kurz ? 'kurz' : 'weit'}`, d: `M${x(s.von)} ${Y - 3}Q${x((s.von + s.bis) / 2)} ${Y - 16 - Math.min(s.weite * WEIT * 0.5, 56)} ${x(s.bis)} ${Y - 3}` });
  // Die Weite steht über dem Sprung. Die beiden kurzen Sprünge liegen dicht beisammen: Ihre Zahlen rücken auseinander.
  const kurze = liste.length - (r.b > 9 ? 1 : 0);
  const schild = (s, i) => {
    const weit = r.b > 9 && i === 0, k = i - (r.b > 9 ? 1 : 0);
    return svg('text', { class: 'marke klein', x: x((s.von + s.bis) / 2) + (weit ? 0 : (k === 0 ? -1 : 1) * vz * (kurze > 1 ? 9 : 0)), y: weit ? Y - 16 - Math.min(s.weite * WEIT * 0.25, 28) - 8 : Y - 26 - Math.min(s.weite * WEIT * 0.25, 20) }, `${r.op}${s.weite}`);
  };
  const bild = svg('g', { class: 'bild' },
    svg('line', { class: 'strahl', x1: x(lo) - 6, x2: x(hi) + 6, y1: Y, y2: Y }),
    Array.from({ length: hi - lo + 1 }, (_, k) => svg('line', { class: (lo + k) % 10 ? 'minutenstrich' : 'strahl', x1: x(lo + k), x2: x(lo + k), y1: Y - ((lo + k) % 10 ? 3 : 7), y2: Y + ((lo + k) % 10 ? 3 : 7) })),
    Array.from({ length: (hi - lo) / 10 + 1 }, (_, k) => svg('text', { class: `marke klein ${lo + k * 10 === halt ? '' : 'blass'}`, x: x(lo + k * 10), y: Y + 22 }, String(lo + k * 10))),
    liste.map((s, i) => sprung(s, !(r.b > 9 && i === 0))), liste.map(schild),
    svg('circle', { class: 'landung', cx: x(r.a), cy: Y, r: 4 }), svg('text', { class: 'marke', x: x(r.a), y: Y + 42 }, String(r.a)),
    svg('circle', { class: 'landung klein', cx: x(halt), cy: Y, r: 3 }),
    svg('circle', { class: 'ziel offen', cx: x(q), cy: Y, r: 6 }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.a}${r.op}${r.b}` }, bild, w),
    async spiele(erg) {
      // Die Antwort steht als Zahl an ihrer Stelle am Strahl. Liegt sie außerhalb des Ausschnitts, steht sie am Rand.
      const a = Math.max(lo - 2, Math.min(hi + 2, erg.antwort));
      neu.replaceChildren(svg('circle', { class: erg.richtig ? 'ziel gut rein' : 'ziel schlecht rein', cx: x(a), cy: Y, r: 8 }),
        svg('text', { class: erg.richtig ? 'marke gut' : 'marke schlecht', x: x(a), y: Y + 62 }, String(erg.antwort)));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 2000);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: zu 36 gelbe Stangen und Würfel legen ----------
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'z' ? svg('rect', { class: 'gelb', x: 8, y: 1, width: 6, height: 22, rx: 2 }) : svg('rect', { class: 'gelb', x: 6, y: 7, width: 10, height: 10, rx: 2 }),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { z: 0, e: 0 }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 34);
  const zahlB = el('b', { class: 'gelbzahl' }, ''), zahlN = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(SUMMEN_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['z', -1, '▮−'], ['z', 1, '▮+'], ['e', -1, '▪−'], ['e', 1, '▪+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(3).knopf;
  function male() {
    const b = lage.z * 10 + lage.e;
    bild.replaceChildren(...summe(70, ERSTE, b).flat(3).filter(Boolean));
    zahlB.textContent = String(b); zahlN.textContent = String(ERSTE + b);
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt)[x.was] === lage[x.was];
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    // Zehn Würfel sind beisammen: eine neue Stange. Jede solche Summe zählt einmal.
    const b = lage.z * 10 + lage.e;
    if (gebuendelt(ERSTE, b) && !gesehen.has(b)) {
      gesehen.add(b);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, SUMMEN_FUER_WEITER));
      if (gesehen.size >= SUMMEN_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, el('b', {}, String(ERSTE)), el('span', {}, '+'), zahlB, el('span', {}, '='), zahlN),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('e', 1));
  }
}

export const ort = { id: 'uebertrag', logik, ziffern: 2, zeigeSpielen, bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : stangenBild(r)), knopf: () => null };
