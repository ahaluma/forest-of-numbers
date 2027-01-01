// Forest of Numbers, Ort „Schriftlich minus“ (Entscheidung 53): seine Bilder und sein freies Spiel.
// Bild 1 ist die Stellentafel: drei Spalten für Hunderter (Platte), Zehner (Stange) und Einer (Würfel). In jeder
// Spalte liegen die blauen Plättchen der ersten Zahl, darunter steht in Gelb, wie viele weggehen. Bild 2 ist die
// Rechnung untereinander geschrieben, mit Strich. Beim Vorrechnen geht das Bild von rechts nach links: Reicht es
// nicht, wird links ein Plättchen zum leeren Ring und rechts kommen zehn grüne dazu. Dann verblassen die Plättchen,
// die weggehen, und die Ziffer steht darunter. Was ein Rätsel ist, steht in src/orte/schriftminus.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/schriftminus.mjs';

const { BLAU, ANFANG, WERTE_FUER_WEITER, SCHRITTE, aendere, zaehlt, loesung, stellen, schritte } = logik;
const SICHT = '0 0 320 240', SPALTE = [90, 174, 258], BREIT = 78;
// Zeigt diese Spalte etwas? Die Hunderter nur, wenn die erste Zahl welche hat.
const zeigt = (a, s) => s.i > 0 || a >= 100;
// Die Ziffer unter der Spalte. Eine Null ganz vorn wird nicht geschrieben.
const schreibt = (a, b, s) => s.i === 2 || a - b >= 10 ** (2 - s.i);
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
// Die Plättchen einer Spalte: blau blaue, ein leerer Ring (wenn eins nach rechts ging), gruen grüne darunter.
// Die letzten fort Plättchen sind verblasst: Sie gehen weg. Gibt eine leere Spalte eins ab (blau −1, wie bei 304 − 128),
// fehlt es an den zehn grünen, die sie selbst gerade geholt hat.
function plaettchen(i, { blau, hohl = false, gruen = 0, fort = 0 }) {
  const ort = (j, y) => ({ cx: SPALTE[i] + ((j % 5) - 2) * 12, cy: y + Math.floor(j / 5) * 12 });
  const leer = blau < 0;
  if (leer) { blau = 0; gruen -= 1; }
  const alle = [...Array.from({ length: blau }, (_, j) => ({ ...ort(j, 62), klasse: 'da' })), ...Array.from({ length: gruen }, (_, j) => ({ ...ort(j, 90), klasse: 'gutpunkt' }))];
  alle.slice(alle.length - fort).forEach((p) => { p.klasse += ' fort'; });
  return [...alle.map((p) => svg('circle', { class: `punkt ${p.klasse}`, cx: p.cx, cy: p.cy, r: 4.6 })), ...(hohl ? [svg('circle', { class: 'punkt hohl', ...(leer ? ort(gruen, 90) : ort(blau, 62)), r: 4.2 })] : [])];
}
function tafelGrund(a, b) {
  const y = stellen(b);
  return [svg('rect', { class: 'tafelrahmen', x: SPALTE[0] - BREIT / 2 - 3, y: 14, width: BREIT * 3 + 18, height: 168, rx: 10 }),
    svg('line', { class: 'tafelstrich', x1: SPALTE[0] - BREIT / 2 - 3, x2: SPALTE[2] + BREIT / 2 + 3, y1: 46, y2: 46 }),
    [0, 1].map((i) => svg('line', { class: 'tafelstrich', x1: (SPALTE[i] + SPALTE[i + 1]) / 2, x2: (SPALTE[i] + SPALTE[i + 1]) / 2, y1: 14, y2: 182 })),
    [0, 1, 2].map((i) => [kopf(i), b >= 10 ** (2 - i) ? svg('text', { class: 'marke gelbzahl', x: SPALTE[i], y: 136 }, `− ${y[i]}`) : null])].flat(3).filter(Boolean);
}
// Eine Spalte, bevor gerechnet wird, nachdem geholt wurde, und nachdem abgezogen wurde
const vorher = (s) => plaettchen(s.i, { blau: s.oben });
const geholt = (s) => plaettchen(s.i, { blau: s.oben - (s.geliehen ? 1 : 0), hohl: s.geliehen, gruen: s.holt ? 10 : 0 });
const danach = (a, b, s) => [...plaettchen(s.i, { blau: s.oben - (s.geliehen ? 1 : 0), hohl: s.geliehen, gruen: s.holt ? 10 : 0, fort: s.unten }),
  // Die kleine Rechnung steht nur da, wo auch etwas weggeht.
  ...(b >= 10 ** (2 - s.i) ? [svg('text', { class: 'marke klein', x: SPALTE[s.i], y: 172 }, `${s.wert} − ${s.unten} = ${s.ziffer}`)] : []),
  ...(schreibt(a, b, s) ? [svg('text', { class: 'marke gross gutzahl', x: SPALTE[s.i], y: 214 }, String(s.ziffer))] : [])];
function tafelBild(r) {
  const spalten = [svg('g'), svg('g'), svg('g')], neu = svg('g'), w = wesen(22, 40), alle = schritte(r.a, r.b).filter((s) => zeigt(r.a, s));
  const anfang = () => { for (const s of schritte(r.a, r.b)) spalten[s.i].replaceChildren(...vorher(s)); };
  anfang();
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, ...tafelGrund(r.a, r.b), ...spalten, neu), svg('g', { transform: 'translate(22 40) scale(.7) translate(-22 -40)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) return zeigeFalsch(neu, w, falscheZiffern(r, erg.antwort, SPALTE, 214));
      const meiner = laufNr();
      anfang(); neu.replaceChildren();
      for (const s of alle) {
        if (s.holt) {
          // Links wird ein Plättchen zum leeren Ring, hier kommen zehn grüne dazu.
          const links = alle.find((t) => t.i === s.i - 1);
          if (links.oben === 0) {
            // Links liegt nichts: Zuerst holt sich die Spalte links selbst zehn.
            const ganzLinks = alle.find((t) => t.i === links.i - 1);
            spalten[ganzLinks.i].replaceChildren(...plaettchen(ganzLinks.i, { blau: ganzLinks.oben - 1, hohl: true }));
            spalten[links.i].replaceChildren(...plaettchen(links.i, { blau: 0, gruen: 10 }));
            await warte(650); if (meiner !== laufNr()) return;
          }
          spalten[links.i].replaceChildren(...plaettchen(links.i, { blau: links.oben - 1, hohl: true, gruen: links.oben === 0 ? 10 : 0 }));
          spalten[s.i].replaceChildren(...geholt(s));
          await warte(650); if (meiner !== laufNr()) return;
        }
        spalten[s.i].replaceChildren(...danach(r.a, r.b, s));
        await warte(560); if (meiner !== laufNr()) return;
      }
      bewege(w, 'hopp');
      await warte(1100);
    },
    leere() { anfang(); neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Die Rechnung untereinander ----------
function schriftBild(r) {
  const neu = svg('g'), w = wesen(34, 40), X = [136, 172, 208], x = stellen(r.a), y = stellen(r.b);
  const ziffern = (z, zahl, yy, klasse = '') => z.map((d, i) => (zahl >= 10 ** (2 - i) ? svg('text', { class: `marke gross ${klasse}`, x: X[i], y: yy }, String(d)) : null));
  const bild = svg('g', { class: 'bild' }, ziffern(x, r.a, 96), ziffern(y, r.b, 136), svg('text', { class: 'marke gross', x: 96, y: 136 }, '−'),
    svg('line', { class: 'strahl', x1: 80, x2: 232, y1: 150, y2: 150 }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) return zeigeFalsch(neu, w, falscheZiffern(r, erg.antwort, X, 186));
      const meiner = laufNr(), alle = schritte(r.a, r.b).filter((s) => zeigt(r.a, s));
      neu.replaceChildren();
      for (const s of alle) {
        // Hat sich die obere Ziffer geändert, wird sie durchgestrichen. Der neue Wert steht klein und grün darüber.
        if (s.geliehen || s.holt) {
          neu.append(svg('line', { class: 'durch', x1: X[s.i] - 9, x2: X[s.i] + 9, y1: 100, y2: 74 }), svg('text', { class: 'marke klein gutzahl fett', x: X[s.i], y: 64 }, String(s.wert)));
          await warte(420); if (meiner !== laufNr()) return;
        }
        if (schreibt(r.a, r.b, s)) neu.append(svg('text', { class: 'marke gross gutzahl', x: X[s.i], y: 186 }, String(s.ziffer)));
        await warte(520); if (meiner !== laufNr()) return;
      }
      bewege(w, 'hopp');
      await warte(1100);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: von der blauen Zahl gelbe abziehen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let b = ANFANG, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(22, 40);
  const gelb = el('b', { class: 'gelbzahl' }, ''), rest = el('b', {}, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (s) => `${s > 0 ? '+' : '−'}${Math.abs(s)}`;
  const regler = SCHRITTE.map((schritt) => ({ schritt, knopf: el('button', { class: 'neben schritt-knopf farbe-b', 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.find((x) => x.schritt === 1).knopf;
  function male() {
    bild.replaceChildren(...tafelGrund(BLAU, b), ...schritte(BLAU, b).flatMap((s) => danach(BLAU, b, s)));
    gelb.textContent = String(b); rest.textContent = String(BLAU - b);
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
    el('div', { class: 'zaehler rechnung eng' }, el('b', {}, String(BLAU)), el('span', {}, '−'), gelb, el('span', {}, '='), rest),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: 'translate(22 40) scale(.7) translate(-22 -40)' }, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = { id: 'schriftminus', logik, ziffern: 3, spalten: 3, zeigeSpielen, bild: (r) => (r.bild === 'tafel' ? tafelBild(r) : schriftBild(r)), knopf: () => null };
