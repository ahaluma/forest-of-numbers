// Forest of Numbers, Ort „Schriftlich mal“ (Entscheidung 54): seine Bilder und sein freies Spiel.
// Bild 1 ist ein Rechteck, nach Stellen geteilt: Hunderter grün getönt, Zehner blau, Einer gelb. Oben steht, wie
// breit jeder Teil ist, links, wie viele Reihen es sind. In jedem Teil steht sein Ergebnis. Bild 2 ist die Rechnung
// untereinander: Unter dem Strich steht für jeden Teil eine Zeile, darunter die Summe.
// Was ein Rätsel ist, steht in src/orte/schriftmal.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/schriftmal.mjs';

const { MAL, ANFANG, WERTE_FUER_WEITER, SCHRITTE, aendere, zaehlt, loesung, teile } = logik;
const SICHT = '0 0 320 240', LINKS = 46, OBEN = 54, BREIT = 256;
const FARBE = { 100: 'gruenteil', 10: 'blau', 1: 'gelb' };
const stelleVon = (wert) => (wert >= 100 ? 100 : wert >= 10 ? 10 : 1);

// ---------- Das geteilte Rechteck ----------
// Wie breit ist jeder Teil? Zweistellig nach Größe, aber die Einer mindestens 34 breit, damit ihr Ergebnis
// hineinpasst. Dreistellig fest: Die wahren Größen passen nicht auf das Bild.
function breiten(a) {
  const t = teile(a, 1);
  if (t.length === 3) return [124, 82, 50];
  const einer = Math.max(34, (t.at(1).wert / a) * BREIT);
  return [BREIT - einer, einer];
}
// Das Rechteck. zeigt: welche Teile ihr Ergebnis zeigen (Liste aus true/false), offen: welcher Teil gefragt ist.
function feld(a, b, zeigt, gefragt = -1) {
  const t = teile(a, b), w = breiten(a), hoch = Math.min(16, 118 / b) * b, aus = [];
  let x = LINKS;
  t.forEach((teil, i) => {
    const mitte = x + w[i] / 2;
    aus.push(svg('rect', { class: `teil ${FARBE[stelleVon(teil.wert)]}`, x, y: OBEN, width: w[i], height: hoch, rx: 3 }),
      svg('text', { class: 'marke fett', x: mitte, y: OBEN - 10 }, String(teil.wert)));
    if (zeigt[i]) aus.push(svg('text', { class: 'marke', x: mitte, y: OBEN + hoch / 2 + 5 }, String(teil.produkt)));
    if (i === gefragt) aus.push(svg('rect', { class: 'fragefeld', x: mitte - 20, y: OBEN + hoch / 2 - 13, width: 40, height: 26, rx: 6 }));
    x += w[i];
  });
  // Die Reihen als feine Linien, links ihre Zahl
  for (let k = 1; k < b; k++) aus.push(svg('line', { class: 'reihenlinie', x1: LINKS, x2: LINKS + w.reduce((s, n) => s + n, 0), y1: OBEN + (hoch / b) * k, y2: OBEN + (hoch / b) * k }));
  aus.push(svg('text', { class: 'marke fett', x: LINKS - 16, y: OBEN + hoch / 2 + 5 }, String(b)));
  return { teileEl: aus, unten: OBEN + hoch };
}
const summenText = (a, b, y) => svg('text', { class: 'marke gutzahl', x: 174, y }, `${teile(a, b).map((t) => t.produkt).join(' + ')} = ${a * b}`);
function feldBild(r) {
  const neu = svg('g'), w = wesen(22, 22), t = teile(r.a, r.b);
  const zeigt = r.frage === 'summe' ? t.map(() => true) : r.frage === 'teil' ? [false, true] : t.map(() => false);
  const f = feld(r.a, r.b, zeigt, r.frage === 'teil' ? 0 : -1);
  const svgTeil = (n) => [svg('text', { class: 'marke schlecht', x: LINKS + breiten(r.a)[0] / 2, y: (OBEN + f.unten) / 2 + 5 }, String(n)), svg('text', { class: 'marke schlecht', x: 174, y: f.unten + 28 }, `${t[0].wert} × ${r.b} ≠ ${n}`)];
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, f.teileEl, neu), svg('g', { transform: 'translate(22 22) scale(.65) translate(-22 -22)' }, w)),
    async spiele(erg) {
      // Falsch: Die Antwort steht rot im gefragten Teil. Ist das Ganze gefragt, stehen darunter die Teile, noch nicht
      // ausgerechnet, und dass sie nicht die Antwort ergeben.
      if (!erg.richtig) return zeigeFalsch(neu, w, r.frage === 'teil' ? svgTeil(erg.antwort)
        : [svg('text', { class: 'marke schlecht', x: 174, y: f.unten + 28 }, `${t.map((x) => (r.frage === 'summe' ? x.produkt : `${x.wert} × ${r.b}`)).join(' + ')} ≠ ${erg.antwort}`)]);
      // Jeder Teil zeigt sein Ergebnis, darunter steht die Summe.
      neu.replaceChildren(...feld(r.a, r.b, t.map(() => true)).teileEl, summenText(r.a, r.b, f.unten + 28));
      bewege(w, 'hopp');
      await warte(1400);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Die Rechnung untereinander ----------
function schriftBild(r) {
  const neu = svg('g'), w = wesen(34, 30), X = [150, 182, 214], t = teile(r.a, r.b).filter((x) => x.wert).reverse(); // 305 × 3: Die Null bringt keinen Teil
  // Eine Zahl rechtsbündig in die drei Spalten schreiben
  const zahl = (n, y, klasse = '') => String(n).split('').reverse().map((d, i) => svg('text', { class: `marke gross ${klasse}`, x: X[2 - i], y }, d));
  const bild = svg('g', { class: 'bild' }, zahl(r.a, 36), zahl(r.b, 66), svg('text', { class: 'marke gross', x: 108, y: 66 }, '×'),
    svg('line', { class: 'strahl', x1: 92, x2: 236, y1: 76, y2: 76 }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 30) scale(.7) translate(-34 -30)' }, w)),
    async spiele(erg) {
      const meiner = laufNr();
      if (!erg.richtig) {
        // Rechts steht, welche Teile zu rechnen sind, unter dem Strich in Rot die Antwort.
        const y = 106 + t.length * 28;
        return zeigeFalsch(neu, w, [t.map((teil, i) => [svg('rect', { class: 'bauplatz', x: 136, y: 86 + i * 28, width: 92, height: 22, rx: 5 }), svg('text', { class: 'marke klein fett', x: 272, y: 100 + i * 28 }, `${teil.wert} × ${r.b}`)]),
          svg('line', { class: 'strahl', x1: 92, x2: 236, y1: y - 18, y2: y - 18 }), zahl(erg.antwort, y + 12, 'schlecht')]);
      }
      neu.replaceChildren();
      // Für jeden Teil eine Zeile, von den Einern an. Rechts daneben steht klein, was gerechnet wurde.
      for (const [i, teil] of t.entries()) {
        const y = 106 + i * 28;
        neu.append(...zahl(teil.produkt, y), svg('text', { class: 'marke klein fett', x: 272, y: y - 6 }, `${teil.wert} × ${r.b}`));
        await warte(520); if (meiner !== laufNr()) return;
      }
      const y = 106 + t.length * 28;
      neu.append(svg('line', { class: 'strahl', x1: 92, x2: 236, y1: y - 18, y2: y - 18 }), ...zahl(r.a * r.b, y + 12, 'gutzahl'));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: das Rechteck breiter und schmaler machen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let a = ANFANG, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(22, 22);
  const zahlA = el('b', {}, ''), zehner = el('b', { class: 'blauzahl' }, ''), einer = el('b', { class: 'gelbzahl' }, ''), ganz = el('b', {}, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (s) => `${s > 0 ? '+' : '−'}${Math.abs(s)}`;
  const regler = SCHRITTE.map((schritt) => ({ schritt, knopf: el('button', { class: `neben schritt-knopf ${Math.abs(schritt) === 10 ? 'farbe-a' : 'farbe-b'}`, 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.find((x) => x.schritt === 1).knopf;
  function male() {
    const t = teile(a, MAL);
    bild.replaceChildren(...feld(a, MAL, [true, true]).teileEl);
    zahlA.textContent = String(a); zehner.textContent = String(t.at(0).produkt); einer.textContent = String(t.at(1).produkt); ganz.textContent = String(a * MAL);
    for (const x of regler) x.knopf.disabled = aendere(a, x.schritt) === a;
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    a = aendere(a, schritt);
    male();
    if (zaehlt(a) && !gesehen.has(a)) {
      gesehen.add(a);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung eng' }, zahlA, el('span', {}, '×'), el('b', {}, String(MAL)), el('span', {}, '='), zehner, el('span', {}, '+'), einer, el('span', {}, '='), ganz),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: 'translate(22 22) scale(.65) translate(-22 -22)' }, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = { id: 'schriftmal', logik, ziffern: 3, zeigeSpielen, bild: (r) => (r.bild === 'feld' ? feldBild(r) : schriftBild(r)), knopf: () => null };
