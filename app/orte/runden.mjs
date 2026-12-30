// Forest of Numbers, Ort „Runden“ (Entscheidung 39): seine Bilder und sein freies Spiel.
// Bild 1 ist der Hügel: Zwischen zwei Zehnern (oder Hundertern) liegt ein Hügel mit der Kuppe kurz vor der Mitte. Das
// Wesen rollt zu der Seite, auf der es steht. Bild 2 ist dieselbe Strecke als gerader Zahlenstrahl.
// Was ein Rätsel ist, steht in src/orte/runden.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/runden.mjs';

const { ANFANG, ARTEN, unten, oben, runde, lage, aendere, art, nullen } = logik;
const SICHT = '0 0 320 240', LINKS = 40, BREIT = 240, GRUND = 178, HOCH = 62, KUPPE = 0.45;

// ---------- Die Strecke zwischen zwei Nachbarn, als Hügel oder gerade ----------
// t: die Lage von 0 (linker Nachbar) bis 1 (rechter Nachbar)
function strecke(huegel) {
  const x = (t) => LINKS + BREIT * t;
  // Die Kuppe liegt kurz vor der Mitte: Wer genau in der Mitte steht, steht schon auf der Seite nach vorn.
  const hoehe = (t) => (huegel ? HOCH * (1 - ((t - KUPPE) / (t < KUPPE ? KUPPE : 1 - KUPPE)) ** 2) : 0);
  const y = (t) => GRUND - hoehe(t);
  const punkte = Array.from({ length: 49 }, (_, i) => i / 48);
  const form = svg('path', { class: huegel ? 'huegel' : 'strahl', d: `M ${x(0)} ${y(0)} ${punkte.map((t) => `L ${x(t).toFixed(1)} ${y(t).toFixed(1)}`).join(' ')}${huegel ? ' Z' : ''}` });
  const striche = svg('g'), zahlen = svg('g');
  const w = wesen(0, 0), schild = svg('text', { class: 'marke start', y: -22 }, '');
  const figur = svg('g', { class: 'figur' }, svg('g', { transform: 'scale(.62)' }, w), schild);
  const setze = (t) => { figur.setAttribute('transform', `translate(${x(t).toFixed(1)} ${(y(t) - 15).toFixed(1)})`); };
  // Die Strecke von a bis a + stelle beschriften: zehn Schritte, die Nachbarn groß, die Mitte klein
  function beschrifte(a, stelle) {
    // Unter der Zahl der Mitte zeigt ein kleiner roter Pfeil nach vorn: Von hier geht es zum nächsten Nachbarn.
    const mx = x(0.5), my = GRUND + 38;
    striche.replaceChildren(...Array.from({ length: 11 }, (_, i) => svg('line', { class: i === 5 ? 'strahl mitte' : 'strahl', x1: x(i / 10), x2: x(i / 10), y1: y(i / 10) - (i % 5 ? 4 : 8), y2: y(i / 10) + (i % 5 ? 4 : 8) })),
      svg('path', { class: 'mittepfeil', d: `M ${mx - 5} ${my} L ${mx + 6} ${my} M ${mx + 2} ${my - 4} L ${mx + 6} ${my} L ${mx + 2} ${my + 4}` }));
    zahlen.replaceChildren(
      svg('text', { class: 'marke gross', x: x(0), y: GRUND + 34 }, String(a)), svg('text', { class: 'marke gross', x: x(1), y: GRUND + 34 }, String(a + stelle)),
      svg('text', { class: 'marke klein zahlen-mitte', x: x(0.5), y: GRUND + 26 }, String(a + stelle / 2)));
  }
  return { x, y, form, striche, zahlen, figur, w, schild, setze, beschrifte };
}

function streckenBild(r) {
  const s = strecke(r.bild === 'huegel'), a = unten(r.n, r.stelle), t0 = lage(r.n, r.stelle), ziel = runde(r.n, r.stelle) === a ? 0 : 1, neu = svg('g');
  s.beschrifte(a, r.stelle);
  s.schild.textContent = String(r.n);
  s.setze(t0);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img' }, svg('g', { class: 'bild' }, s.form, s.striche, s.zahlen, neu), s.figur),
    async spiele(erg) {
      const meiner = laufNr();
      const ring = (t, klasse) => svg('circle', { class: `ziel ${klasse}`, cx: s.x(t), cy: GRUND + 28, r: a + r.stelle >= 100 ? 26 : 21 });
      if (!erg.richtig) {
        // Der rote Kreis zeigt, wohin die Antwort führt. Das Wesen läuft ein Stück dorthin und kommt zurück.
        const wert = erg.antwort * nullen(r), t = Math.max(0, Math.min(1, (wert - a) / r.stelle)), aussen = wert !== a && wert !== a + r.stelle;
        neu.replaceChildren(aussen ? svg('text', { class: 'marke gross schlecht', x: s.x(t < 0.5 ? 0.2 : 0.8), y: 40 }, `${r.n} ≈ ${wert}`) : ring(t, 'schlecht'));
        for (let k = 1; k <= 12; k++) { s.setze(t0 + (t - t0) * 0.4 * Math.sin((k / 12) * Math.PI)); await warte(60); if (meiner !== laufNr()) return; }
        bewege(s.w, 'nein');
        return warte(1500);
      }
      // Das Wesen rollt zu seinem Nachbarn.
      for (let k = 1; k <= 12; k++) { s.setze(t0 + ((ziel - t0) * k) / 12); await warte(45); if (meiner !== laufNr()) return; }
      neu.replaceChildren(ring(ziel, 'gut'));
      bewege(s.w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); s.setze(t0); s.w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: das Wesen am Hügel schieben ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let n = ANFANG, getippt = false;
  const gesehen = new Set(), s = strecke(true), spur = svg('g');
  const zahl = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(ARTEN.length);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (schritt) => `${schritt > 0 ? '+' : '−'}${Math.abs(schritt)}`;
  const regler = [-1, 1, -10, 10].map((schritt) => ({ schritt, knopf: el('button', { class: 'neben schritt-knopf', 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    // Eine runde Zahl steht am Fuß des Hügels, der bei ihr beginnt. Die 100 steht am Ende des letzten.
    const a = n === 100 ? 90 : unten(n, 10), t = (n - a) / 10, r = runde(n, 10);
    s.beschrifte(a, 10);
    s.schild.textContent = String(n);
    s.setze(t);
    zahl.textContent = art(n) === 'rund' ? `${n} = ${n}` : `${n} ≈ ${r}`;
    // Wohin es rollt: Punkte auf den Strichen bis zum Nachbarn und ein offener Kreis am Ziel
    const tz = (r - a) / 10, schritte = Math.round(Math.abs(tz - t) * 10);
    spur.replaceChildren(...Array.from({ length: Math.max(0, schritte - 1) }, (_, k) => { const p = t + (Math.sign(tz - t) * (k + 1)) / 10; return svg('circle', { class: 'wegpunkt', cx: s.x(p), cy: s.y(p), r: 3 }); }),
      ...(schritte ? [svg('circle', { class: 'ziel offen', cx: s.x(tz), cy: s.y(tz), r: 6 })] : []));
    for (const x of regler) x.knopf.disabled = aendere(n, x.schritt) === n;
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    n = aendere(n, schritt);
    male();
    const was = art(n);
    if (!gesehen.has(was)) {
      gesehen.add(was);
      bewege(s.w, 'hopp');
      ziel.setze(gesehen.size);
      if (gesehen.size >= ARTEN.length) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  gesehen.add(art(n));
  ziel.setze(gesehen.size);
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler' }, zahl),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, s.form, s.striche, s.zahlen, spur, s.figur)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = { id: 'runden', logik, ziffern: 2, zeigeSpielen, bild: streckenBild, knopf: () => null };
