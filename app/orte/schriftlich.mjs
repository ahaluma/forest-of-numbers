// Forest of Numbers, Ort „Schriftlich plus“ (Entscheidung 47): seine Bilder und sein freies Spiel.
// Bild 1 ist die Stellentafel: drei Spalten für Hunderter (Platte), Zehner (Stange) und Einer (Würfel). In jeder
// Spalte liegen oben die blauen Plättchen der ersten Zahl und darunter die gelben der zweiten. Bild 2 ist die
// Rechnung untereinander geschrieben, mit Strich. Beim Vorrechnen geht das Bild von rechts nach links: Es zählt die
// Spalte zusammen, schreibt die Ziffer darunter und setzt bei zehn oder mehr eine grüne Eins in die nächste Spalte.
// Was ein Rätsel ist, steht in src/orte/schriftlich.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/schriftlich.mjs';

const { BLAU, ANFANG, WERTE_FUER_WEITER, SCHRITTE, aendere, zaehlt, loesung, stellen } = logik;
const SICHT = '0 0 320 240', SPALTE = [90, 174, 258], BREIT = 78;
// Die Schritte einer Rechnung von rechts nach links: je Spalte { i, blau, gelb, merk, summe, ziffer }
function schritte(a, b) {
  const x = stellen(a), y = stellen(b), aus = [];
  let merk = 0;
  for (let i = 2; i >= 0; i--) {
    const summe = x[i] + y[i] + merk;
    aus.push({ i, blau: x[i], gelb: y[i], merk, summe, ziffer: summe % 10 });
    merk = summe >= 10 ? 1 : 0;
  }
  return aus;
}
// Eine leere Spalte links zählt nicht mit. Eine leere in der Mitte schon: 202 + 502 = 704, die 0 steht da.
const zaehltMit = (s, i, alle) => alle.slice(i).some((x) => x.summe > 0);
// Eine falsche Antwort, Ziffer für Ziffer unter ihrer Spalte (Mitten x). Wo sie nicht stimmt, ist sie rot und
// gestrichelt umrahmt: Das Kind sieht, welche Spalte es noch einmal rechnen soll, aber nicht, was dort hingehört.
function falscheZiffern(r, antwort, x, y) {
  const soll = stellen(loesung(r)), ist = stellen(antwort);
  return ist.map((d, i) => {
    const da = antwort >= 10 ** (2 - i), stimmt = da === (loesung(r) >= 10 ** (2 - i)) && d === soll[i];
    return [da && svg('text', { class: `marke gross${stimmt ? '' : ' schlecht'}`, x: x[i], y }, String(d)), !stimmt && svg('rect', { class: 'falschrahmen', x: x[i] - 15, y: y - 25, width: 30, height: 32, rx: 6 })];
  });
}

// ---------- Die Stellentafel ----------
const kopf = (i) => {
  const x = SPALTE[i];
  return i === 0 ? svg('rect', { class: 'baustein blau', x: x - 8, y: 22, width: 16, height: 16, rx: 2 })
    : i === 1 ? svg('rect', { class: 'baustein blau', x: x - 2.5, y: 22, width: 5, height: 16, rx: 1.5 }) : svg('rect', { class: 'baustein blau', x: x - 2.5, y: 27.5, width: 5, height: 5, rx: 1.5 });
};
const plaettchen = (i, n, y, klasse) => Array.from({ length: n }, (_, j) => svg('circle', { class: `punkt ${klasse}`, cx: SPALTE[i] + ((j % 5) - 2) * 12, cy: y + Math.floor(j / 5) * 12, r: 4.6 }));
function tafelGrund(a, b) {
  const x = stellen(a), y = stellen(b);
  return [svg('rect', { class: 'tafelrahmen', x: SPALTE[0] - BREIT / 2 - 3, y: 14, width: BREIT * 3 + 18, height: 168, rx: 10 }),
    svg('line', { class: 'tafelstrich', x1: SPALTE[0] - BREIT / 2 - 3, x2: SPALTE[2] + BREIT / 2 + 3, y1: 46, y2: 46 }),
    [0, 1].map((i) => svg('line', { class: 'tafelstrich', x1: (SPALTE[i] + SPALTE[i + 1]) / 2, x2: (SPALTE[i] + SPALTE[i + 1]) / 2, y1: 14, y2: 182 })),
    [0, 1, 2].map((i) => [kopf(i), plaettchen(i, x[i], 62, 'da'), plaettchen(i, y[i], 96, 'gelbpunkt')])];
}
// Was das Vorrechnen in einer Spalte dazulegt: die grüne Eins aus der Spalte rechts, die kleine Rechnung, die Ziffer
function tafelSchritt(s, letzte) {
  return [s.merk ? plaettchen(s.i, 1, 130, 'gutpunkt') : [],
    svg('text', { class: 'marke klein', x: SPALTE[s.i], y: 172 }, [s.blau, s.gelb, ...(s.merk ? [1] : [])].join(' + ') + ` = ${s.summe}`),
    svg('text', { class: 'marke gross gutzahl', x: SPALTE[s.i], y: 214 }, String(letzte && s.summe >= 10 ? s.summe : s.ziffer))].flat();
}
function tafelBild(r) {
  const neu = svg('g'), w = wesen(22, 40);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, ...tafelGrund(r.a, r.b).flat(3), neu), svg('g', { transform: 'translate(22 40) scale(.7) translate(-22 -40)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) return zeigeFalsch(neu, w, falscheZiffern(r, erg.antwort, SPALTE, 214));
      const meiner = laufNr(), alle = schritte(r.a, r.b).filter(zaehltMit);
      neu.replaceChildren();
      for (const [n, s] of alle.entries()) {
        neu.append(...tafelSchritt(s, n === alle.length - 1));
        await warte(520); if (meiner !== laufNr()) return;
      }
      bewege(w, 'hopp');
      await warte(1100);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Die Rechnung untereinander ----------
function schriftBild(r) {
  const neu = svg('g'), w = wesen(34, 40), X = [136, 172, 208], x = stellen(r.a), y = stellen(r.b);
  const ziffern = (z, zahl, yy, klasse = '') => z.map((d, i) => (zahl >= 10 ** (2 - i) ? svg('text', { class: `marke gross ${klasse}`, x: X[i], y: yy }, String(d)) : null));
  const bild = svg('g', { class: 'bild' }, ziffern(x, r.a, 96), ziffern(y, r.b, 136), svg('text', { class: 'marke gross', x: 96, y: 136 }, '+'),
    svg('line', { class: 'strahl', x1: 80, x2: 232, y1: 150, y2: 150 }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) return zeigeFalsch(neu, w, falscheZiffern(r, erg.antwort, X, 186));
      const meiner = laufNr(), alle = schritte(r.a, r.b).filter(zaehltMit);
      neu.replaceChildren();
      for (const s of alle) {
        // Die gemerkte Eins steht klein über der Spalte, die Ziffer unter dem Strich.
        if (s.merk) neu.append(svg('text', { class: 'marke klein gutzahl', x: X[s.i], y: 66 }, '1'));
        neu.append(svg('text', { class: 'marke gross gutzahl', x: X[s.i], y: 186 }, String(s.ziffer)));
        await warte(520); if (meiner !== laufNr()) return;
      }
      bewege(w, 'hopp');
      await warte(1100);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: zur blauen Zahl gelbe Plättchen legen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let b = ANFANG, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(22, 40);
  const gelb = el('b', {}, ''), summe = el('b', {}, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (s) => `${s > 0 ? '+' : '−'}${Math.abs(s)}`;
  const regler = SCHRITTE.map((schritt) => ({ schritt, knopf: el('button', { class: 'neben schritt-knopf farbe-b', 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.find((x) => x.schritt === 1).knopf;
  function male() {
    const alle = schritte(BLAU, b).filter(zaehltMit);
    bild.replaceChildren(...tafelGrund(BLAU, b).flat(3), ...alle.flatMap((s, n) => tafelSchritt(s, n === alle.length - 1)));
    gelb.textContent = String(b); summe.textContent = String(BLAU + b);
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
    el('div', { class: 'zaehler rechnung eng' }, el('b', {}, String(BLAU)), el('span', {}, '+'), gelb, el('span', {}, '='), summe),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: 'translate(22 40) scale(.7) translate(-22 -40)' }, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = { id: 'schriftlich', logik, ziffern: 3, spalten: 3, zeigeSpielen, bild: (r) => (r.bild === 'tafel' ? tafelBild(r) : schriftBild(r)), knopf: () => null };
