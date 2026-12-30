// Forest of Numbers, Ort „Schriftlich geteilt“ (Entscheidung 55): seine Bilder und sein freies Spiel.
// Bild 1 ist ein Rechteck mit so vielen Reihen, wie geteilt wird. Es ist in Stücke geteilt, in jedem Stück steht
// seine Fläche. Über jedem Stück steht seine Breite: Das ist sein Teil vom Ergebnis. Bild 2 ist die Rechnung
// untereinander: Stück für Stück wird abgezogen, bis nichts mehr bleibt. Rechts steht klein, welches Stück es war.
// Was ein Rätsel ist, steht in src/orte/schriftgeteilt.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/schriftgeteilt.mjs';

const { DURCH, ANFANG, WERTE_FUER_WEITER, SCHRITTE, aendere, zaehlt, loesung, stuecke } = logik;
const SICHT = '0 0 320 240', LINKS = 46, OBEN = 54, BREIT = 256;
// Die Probe zu einer falschen Antwort: 14 × 4 = 56. Käme dabei zufällig die Lösung heraus, bleibt sie weg.
const probe = (r, a) => [a, '×', r.b, ...(a * r.b === loesung(r) ? [] : ['=', a * r.b])];
const FARBE = { 100: 'gruenteil', 10: 'blau', 1: 'gelb' };
const stelleVon = (wert) => (wert >= 100 ? 100 : wert >= 10 ? 10 : 1);

// ---------- Das geteilte Rechteck ----------
// Wie breit ist jedes Stück? Bei zwei Stücken nach Größe, aber das kleine mindestens 34 breit, damit seine Zahl
// hineinpasst. Bei drei Stücken fest: Die wahren Größen passen nicht auf das Bild.
function breiten(t) {
  if (t.length === 3) return [124, 82, 50];
  const klein = Math.max(34, (t.at(1).wert / (t.at(0).wert + t.at(1).wert)) * BREIT);
  return [BREIT - klein, klein];
}
// Das Rechteck. oben: welche Stücke ihre Breite zeigen. gefragt: über welchem Stück ein leeres Feld steht.
function feld(a, b, oben, gefragt = -1) {
  const t = stuecke(a, b), w = breiten(t), hoch = Math.min(16, 118 / b) * b, aus = [];
  let x = LINKS;
  t.forEach((teil, i) => {
    const mitte = x + w[i] / 2;
    aus.push(svg('rect', { class: `teil ${FARBE[stelleVon(teil.wert)]}`, x, y: OBEN, width: w[i], height: hoch, rx: 3 }),
      svg('text', { class: 'marke', x: mitte, y: OBEN + hoch / 2 + 5 }, String(teil.produkt)));
    if (oben[i]) aus.push(svg('text', { class: 'marke fett gutzahl', x: mitte, y: OBEN - 10 }, String(teil.wert)));
    if (i === gefragt) aus.push(svg('rect', { class: 'fragefeld', x: mitte - 18, y: OBEN - 30, width: 36, height: 24, rx: 6 }));
    x += w[i];
  });
  for (let k = 1; k < b; k++) aus.push(svg('line', { class: 'reihenlinie', x1: LINKS, x2: LINKS + w.reduce((s, n) => s + n, 0), y1: OBEN + (hoch / b) * k, y2: OBEN + (hoch / b) * k }));
  aus.push(svg('text', { class: 'marke fett', x: LINKS - 16, y: OBEN + hoch / 2 + 5 }, String(b)));
  return { teileEl: aus, unten: OBEN + hoch };
}
const summe = (a, b) => { const t = stuecke(a, b); return `${t.map((x) => x.wert).join(' + ')} = ${a / b}`; };
function feldBild(r) {
  const neu = svg('g'), w = wesen(22, 22), t = stuecke(r.a, r.b);
  const oben = r.frage === 'summe' ? t.map(() => true) : r.frage === 'zehner' ? [false, true] : t.map(() => false);
  const f = feld(r.a, r.b, oben, r.frage === 'zehner' ? 0 : -1);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, f.teileEl, neu), svg('g', { transform: 'translate(22 22) scale(.65) translate(-22 -22)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) {
        // Die Probe: Malgenommen mit der Zahl der Reihen ergibt die Antwort nicht die Fläche.
        const a = erg.antwort, ziel = r.frage === 'zehner' ? t[0].produkt : r.a;
        return zeigeFalsch(neu, w, [r.frage === 'zehner' && svg('text', { class: 'marke schlecht', x: LINKS + breiten(t)[0] / 2, y: OBEN - 13 }, String(a)), svg('text', { class: 'marke schlecht', x: 174, y: f.unten + 28 }, `${probe(r, a).join(' ')} ≠ ${ziel}`)]);
      }
      // Über jedem Stück steht seine Breite, darunter die Summe der Breiten.
      neu.replaceChildren(...feld(r.a, r.b, t.map(() => true)).teileEl, svg('text', { class: 'marke gutzahl', x: 174, y: f.unten + 28 }, summe(r.a, r.b)));
      bewege(w, 'hopp');
      await warte(1400);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Die Rechnung untereinander ----------
function schriftBild(r) {
  const neu = svg('g'), w = wesen(34, 30), X = [152, 182, 212], t = stuecke(r.a, r.b).filter((x) => x.wert); // 618 ÷ 6: Bei den Zehnern gibt es kein Stück
  // Eine Zahl rechtsbündig in die drei Spalten schreiben
  const zahl = (n, y, klasse = '') => String(n).split('').reverse().map((d, i) => svg('text', { class: `marke gross ${klasse}`, x: X[2 - i], y }, d));
  const bild = svg('g', { class: 'bild' }, zahl(r.a, 34), svg('text', { class: 'marke gross', x: 244, y: 34 }, '÷'), svg('text', { class: 'marke gross', x: 272, y: 34 }, String(r.b)), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 30) scale(.7) translate(-34 -30)' }, w)),
    async spiele(erg) {
      const meiner = laufNr();
      // Falsch: die Probe unter der Rechnung
      if (!erg.richtig) return zeigeFalsch(neu, w, [svg('text', { class: 'marke gross schlecht', x: 160, y: 100 }, probe(r, erg.antwort).join(' ')), svg('text', { class: 'marke gross schlecht', x: 160, y: 136 }, `≠ ${r.a}`)]);
      neu.replaceChildren();
      // Stück für Stück: das Stück abziehen, rechts steht klein und grün sein Teil vom Ergebnis, darunter der Rest.
      let rest = r.a, y = 34;
      for (const teil of t) {
        y += 26;
        neu.append(svg('text', { class: 'marke gross', x: 118, y }, '−'), ...zahl(teil.produkt, y), svg('text', { class: 'marke klein fett gutzahl', x: 276, y: y - 6 }, `${teil.wert} × ${r.b}`),
          svg('line', { class: 'strahl duennstrich', x1: 104, x2: 232, y1: y + 7, y2: y + 7 }));
        await warte(480); if (meiner !== laufNr()) return;
        rest -= teil.produkt; y += 28;
        neu.append(...zahl(rest, y, rest === 0 ? 'blass' : ''));
        await warte(420); if (meiner !== laufNr()) return;
      }
      neu.append(svg('text', { class: 'marke klein fett gutzahl', x: 52, y: 118 }, t.map((x) => x.wert).join(' + ')), svg('text', { class: 'marke gutzahl', x: 52, y: 140 }, `= ${r.a / r.b}`));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: dem Rechteck Stücke geben und nehmen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let q = ANFANG, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(22, 22);
  const ganz = el('b', {}, ''), zehner = el('b', { class: 'blauzahl' }, ''), einer = el('b', { class: 'gelbzahl' }, ''), erg = el('b', {}, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  // Auf den Knöpfen steht, wie viel dazukommt oder weggeht: ein Stück von 30 oder von 3.
  const name = (s) => `${s > 0 ? '+' : '−'}${Math.abs(s) * DURCH}`;
  const regler = SCHRITTE.map((schritt) => ({ schritt, knopf: el('button', { class: `neben schritt-knopf ${Math.abs(schritt) === 10 ? 'farbe-a' : 'farbe-b'}`, 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.find((x) => x.schritt === 1).knopf;
  function male() {
    const a = q * DURCH, t = stuecke(a, DURCH);
    bild.replaceChildren(...feld(a, DURCH, [true, true]).teileEl);
    ganz.textContent = String(a); zehner.textContent = String(t.at(0).wert); einer.textContent = String(t.at(1).wert); erg.textContent = String(q);
    for (const x of regler) x.knopf.disabled = aendere(q, x.schritt) === q;
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    q = aendere(q, schritt);
    male();
    if (zaehlt(q) && !gesehen.has(q)) {
      gesehen.add(q);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung eng' }, ganz, el('span', {}, '÷'), el('b', {}, String(DURCH)), el('span', {}, '='), zehner, el('span', {}, '+'), einer, el('span', {}, '='), erg),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: 'translate(22 22) scale(.65) translate(-22 -22)' }, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = { id: 'schriftgeteilt', logik, ziffern: 3, zeigeSpielen, bild: (r) => (r.bild === 'feld' ? feldBild(r) : schriftBild(r)), knopf: () => null };
