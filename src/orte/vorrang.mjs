// Forest of Numbers, Ort „Punkt vor Strich“ (Entscheidung 75, docs/aufgaben.md).
// Die Idee: Malnehmen packt Dinge in Reihen, und eine Reihe bleibt zusammen. Deshalb rechnet man × vor + und −:
// 2 + 3 × 4 sind 2 Punkte und 3 Viererreihen, also 14. Erst eine Klammer macht aus 2 + 3 fünf Reihen: (2 + 3) × 4 = 20.
// Die vier Phasen, nur als Logik:
//   spielen    einzelne Punkte und Reihen dazulegen
//   entdecken  einzelne Punkte und Reihen: plus, dann minus, dann mit Klammer
//   verbinden  dasselbe als Sprünge am Zahlenstrahl, dann ohne Bild
//   anwenden   10 Rechnungen, alle Formen gemischt
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/vorrang.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Die Formen: plus (2 + 3 × 4), hinten (3 × 4 + 2), minus (20 − 3 × 4), klammer ((2 + 3) × 4)
export const FORMEN = ['plus', 'hinten', 'minus', 'klammer'];
export const loesung = (r) => ({ plus: r.a + r.b * r.c, hinten: r.a + r.b * r.c, minus: r.a - r.b * r.c, klammer: (r.a + r.b) * r.c })[r.form];
// Plus und Minus zuerst gerechnet, ohne auf das Malzeichen zu achten: der häufigste Fehler. Mit Klammer: sie übersehen.
export const strichZuerst = (r) => (r.form === 'minus' ? (r.a - r.b) * r.c : r.form === 'plus' ? (r.a + r.b) * r.c : r.form === 'hinten' ? r.b * (r.c + r.a) : r.a + r.b * r.c);
export function passt({ form, a, b, c }) {
  if (!FORMEN.includes(form) || ![a, b, c].every(Number.isInteger) || b < 2 || b > 9 || c < 2 || c > 9 || a < 1) return false;
  const l = loesung({ form, a, b, c });
  if (form === 'minus') return a <= 60 && a > b && l >= 1;
  return form === 'klammer' ? a + b <= 9 && l <= 60 : a <= 9 && l <= 60;
}
// Als Punkte: Reihen mit höchstens sechs Punkten, höchstens sechs Reihen
export const alsPunkte = (x) => x.c <= 6 && (x.form === 'klammer' ? x.a + x.b <= 6 : x.form === 'minus' ? x.a <= 6 * x.c && x.a <= 30 : x.b <= 5 && x.a <= 6);
const bis = (n) => Array.from({ length: n }, (_, i) => i + 1);
export const ALLE = FORMEN.flatMap((form) => bis(60).flatMap((a) => bis(9).flatMap((b) => bis(9).map((c) => ({ form, a, b, c }))))).filter(passt);

// ---------- Freies Spiel ----------
export const REIHE = 4;
export const ANFANG = { a: 2, b: 1 };
export const WERTE_FUER_WEITER = 5;
export function aendere(lage, was, schritt) {
  const x = lage[was] + schritt;
  return x < 1 || x > (was === 'a' ? 6 : 5) ? lage : { ...lage, [was]: x };
}
export const rechnung = (lage) => ({ form: 'plus', a: lage.a, b: lage.b, c: REIHE });
// Zählt diese Lage für „weiter“? Ab zwei Reihen, sonst ist nichts malgenommen.
export const zaehlt = (lage) => lage.b >= 2;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, form, a, b, c, wahl }
//   bild    'punkte' (einzelne Punkte und Reihen) oder 'strahl' (ein Sprung und gleiche Sprünge am Zahlenstrahl)
// Drei Angebote: das richtige und typische Fehler: Plus oder Minus zuerst gerechnet, alles addiert, eine Reihe verzählt. Mit
// Klammer: die Klammer übersehen.
function angebote(z, r) {
  const q = loesung(r), anders = r.form === 'minus' ? r.a - r.b - r.c : r.a + r.b + r.c;
  return dreiAngebote(z, q, [strichZuerst(r), anders, q - r.c, q + r.c, r.b * r.c], { max: 99 });
}

// Das Beispiel, das die Hand stumm vormacht: 1 + 2 × 3 = 7
export const beispiel = () => ({ bild: 'punkte', offen: true, eingabe: 'zahl', form: 'plus', a: 1, b: 2, c: 3, wahl: [6, 7, 9] });

export const schluessel = (r) => `${r.form}|${r.a}|${r.b}|${r.c}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['plus|1|2|3']);
  const mit = (form, erlaubt, rest) => {
    // Der Fehler, Plus oder Minus zuerst zu rechnen, muss eine andere Zahl ergeben, sonst zeigt die Rechnung nichts.
    const neu = ALLE.filter((x) => x.form === form && strichZuerst(x) !== loesung(x) && erlaubt(x) && !benutzt.has(schluessel(x)));
    // Erst die Reihen, dann die einzelnen: Sonst kämen kleine Reihen viel öfter vor.
    const c = z.wahl([...new Set(neu.map((x) => x.c))]), x = z.wahl(neu.filter((y) => y.c === c));
    benutzt.add(schluessel(x));
    const r = { ...x, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'strahl', offen: false, eingabe: 'tasten' };
  const strahl = (x) => Math.max(x.a, loesung(x)) <= 30 && x.c >= 3;
  if (phase === 'entdecken') {
    return [mit('plus', (x) => alsPunkte(x) && x.b === 2 && x.c > 2, offen('punkte')), mit('plus', (x) => alsPunkte(x) && x.b > 2 && x.c > 2, offen('punkte')),
      mit('hinten', (x) => alsPunkte(x) && x.c > 2, offen('punkte')), mit('minus', (x) => alsPunkte(x) && x.c > 2 && loesung(x) >= x.c, offen('punkte')),
      mit('klammer', (x) => alsPunkte(x) && x.c > 2, offen('punkte'))];
  }
  if (phase === 'verbinden') {
    return [mit('plus', strahl, offen('strahl')), mit('minus', strahl, offen('strahl')), mit('klammer', (x) => alsPunkte(x) && x.c > 2, offen('punkte')),
      mit('klammer', strahl, offen('strahl')), mit('plus', strahl, zu), mit('minus', strahl, zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische(['plus', 'plus', 'plus', 'hinten', 'hinten', 'minus', 'minus', 'minus', 'klammer', 'klammer']).map((form) => mit(form, () => true, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild färbt so viele Punkte oder zeigt die Stelle am Zahlenstrahl, wie die Antwort sagt.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile, null ist das Feld.
export const zeile = ({ form, a, b, c }) => (form === 'klammer' ? [`(${a}`, '+', `${b})`, '×', c, '=', null] : form === 'hinten' ? [b, '×', c, '+', a, '=', null] : [a, form === 'minus' ? '−' : '+', b, '×', c, '=', null]);

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [form, ...zahlen] = String(text).split('|'), [a, b, c] = zahlen.map(Number), x = { form, a, b, c };
  if (zahlen.length !== 3 || !passt(x)) return null;
  return { ...x, wahl: null, bild: 'strahl', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.form === 'klammer' ? 2 : r.form === 'minus' ? 1 : 0;
