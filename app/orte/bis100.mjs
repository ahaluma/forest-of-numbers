// Forest of Numbers, Ort „Plus und Minus bis 100“ (Entscheidung 17): seine Bilder und sein freies Spiel.
// Bild 1 sind Zehnerstangen und Würfel: die erste Zahl blau, was dazukommt gelb, was weggeht durchgestrichen.
// Bild 2 ist der Zahlenstrahl bis 100 mit zwei Sprüngen: einem weiten für die Zehner, einem kurzen für die Einer.
// Was ein Rätsel ist, steht in src/orte/bis100.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/bis100.mjs';

const { ERSTE, SUMMEN_FUER_WEITER, aendere, zaehlt, loesung } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// ---------- Stangen und Würfel ----------
// Eine Menge zeichnen: teile ist eine Liste aus { z, e, klasse }. Erst alle Stangen, dann alle Würfel in zwei Spalten.
const BREIT = 9, LUECKE = 3, KLEIN = 7.5;
export function menge(y, teile) {
  const stangen = teile.flatMap((t) => Array.from({ length: t.z }, () => t.klasse)), wuerfel = teile.flatMap((t) => Array.from({ length: t.e }, () => t.klasse));
  const breite = stangen.length * (BREIT + LUECKE) + (wuerfel.length ? 8 + Math.ceil(wuerfel.length / 5) * (KLEIN + 2) : 0), x0 = MITTE - breite / 2;
  const hoch = KLEIN * 10;
  return [
    stangen.map((klasse, i) => { const x = x0 + i * (BREIT + LUECKE); return svg('g', { class: `zehnerstange schmal ${klasse}` }, svg('rect', { x, y, width: BREIT, height: hoch, rx: 2 }),
      Array.from({ length: 9 }, (_, k) => svg('line', { x1: x, x2: x + BREIT, y1: y + (k + 1) * KLEIN, y2: y + (k + 1) * KLEIN })),
      klasse === 'weg' && svg('line', { class: 'strich-weg', x1: x - 2, y1: y + hoch + 3, x2: x + BREIT + 2, y2: y - 3 })); }),
    // Die Würfel stehen rechts, von unten nach oben, fünf je Spalte
    wuerfel.map((klasse, i) => { const x = x0 + stangen.length * (BREIT + LUECKE) + 8 + Math.floor(i / 5) * (KLEIN + 2), yy = y + hoch - KLEIN - (i % 5) * (KLEIN + 2);
      return svg('g', { class: `einer ${klasse}` }, svg('rect', { x, y: yy, width: KLEIN, height: KLEIN, rx: 1.5 }),
        klasse === 'weg' && svg('line', { class: 'strich-weg', x1: x - 2, y1: yy + KLEIN + 2, x2: x + KLEIN + 2, y2: yy - 2 })); }),
  ];
}
const zerlegt = (n) => ({ z: Math.floor(n / 10), e: n % 10 });
// Die Rechnung als Menge: bei plus blau und gelb, bei minus sind die letzten Stangen und Würfel durchgestrichen.
function rechnung(a, op, b) {
  const A = zerlegt(a), B = zerlegt(b);
  return op === '+' ? [{ ...A, klasse: '' }, { ...B, klasse: 'dazu' }] : [{ z: A.z - B.z, e: A.e - B.e, klasse: '' }, { ...B, klasse: 'weg' }];
}

function stangenBild(r) {
  const w = wesen(MITTE, 34), neu = svg('g');
  const bild = svg('g', { class: 'bild' }, menge(62, rechnung(r.a, r.op, r.b)), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.a}${r.op}${r.b}` }, bild, w),
    async spiele(erg) {
      // Die Antwort liegt als Stangen und Würfel unter der Rechnung: grün, wenn sie stimmt, sonst rot.
      neu.replaceChildren(...menge(156, [{ z: erg.zehner, e: erg.einer, klasse: erg.richtig ? 'gut' : 'schlecht' }]).flat(3));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Zahlenstrahl bis 100: ein weiter Sprung für die Zehner, ein kurzer für die Einer ----------
function strahlBild(r) {
  const X0 = 52, WEIT = 2.16, Y = 160, x = (n) => X0 + n * WEIT, vz = r.op === '+' ? 1 : -1;
  const bz = Math.floor(r.b / 10) * 10, be = r.b % 10, mitte = r.a + vz * bz, ziel = loesung(r), w = wesen(MITTE, 34), neu = svg('g');
  const sprung = (von, bis, klasse) => svg('path', { class: `sprung ${klasse}`, d: `M${x(von)} ${Y - 3}Q${x((von + bis) / 2)} ${Y - 14 - Math.abs(bis - von) * 1.6} ${x(bis)} ${Y - 3}` });
  const schild = (von, bis, text) => svg('text', { class: 'marke klein', x: x((von + bis) / 2), y: Y - 14 - Math.abs(bis - von) * 0.8 - 6 }, text);
  const bild = svg('g', { class: 'bild' },
    svg('line', { class: 'strahl', x1: x(0) - 4, x2: x(100) + 4, y1: Y, y2: Y }),
    Array.from({ length: 11 }, (_, k) => svg('line', { class: 'strahl', x1: x(k * 10), x2: x(k * 10), y1: Y - 6, y2: Y + 6 })),
    [0, 50, 100].map((n) => svg('text', { class: 'marke klein blass', x: x(n), y: Y + 20 }, String(n))),
    sprung(r.a, mitte, 'weit'), sprung(mitte, ziel, 'kurz'),
    schild(r.a, mitte, `${r.op}${bz}`), svg('text', { class: 'marke klein', x: x((mitte + ziel) / 2) + vz * 10, y: Y - 22 }, `${r.op}${be}`),
    svg('circle', { class: 'landung', cx: x(r.a), cy: Y, r: 4 }), svg('text', { class: 'marke', x: x(r.a), y: Y + 38 }, String(r.a)),
    svg('circle', { class: 'ziel offen', cx: x(ziel), cy: Y, r: 6 }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.a}${r.op}${r.b}` }, bild, w),
    async spiele(erg) {
      // Die Antwort steht als Zahl an ihrer Stelle am Strahl.
      const a = Math.max(0, Math.min(100, erg.antwort));
      neu.replaceChildren(svg('circle', { class: erg.richtig ? 'ziel gut rein' : 'ziel schlecht rein', cx: x(a), cy: Y, r: 8 }),
        svg('text', { class: erg.richtig ? 'marke gut' : 'marke schlecht', x: x(a), y: Y + 58 }, String(erg.antwort)));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: zu 32 gelbe Stangen und Würfel legen ----------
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
  const lockt = regler.at(1).knopf;
  function male() {
    const b = lage.z * 10 + lage.e;
    bild.replaceChildren(...menge(70, [{ ...zerlegt(ERSTE), klasse: '' }, { ...lage, klasse: 'dazu' }]).flat(3));
    zahlB.textContent = String(b); zahlN.textContent = String(ERSTE + b);
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt)[x.was] === lage[x.was];
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    if (zaehlt(lage) && !gesehen.has(`${lage.z}|${lage.e}`)) {
      gesehen.add(`${lage.z}|${lage.e}`);
      bewege(w, 'hopp');
      ziel.setze(gesehen.size);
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
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('z', 1));
  }
}

export const ort = { id: 'bis100', logik, ziffern: 2, zeigeSpielen, bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : stangenBild(r)), knopf: () => null };
