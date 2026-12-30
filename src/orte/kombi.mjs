// Forest of Numbers, Ort „Möglichkeiten zählen“ (Entscheidung 88, docs/aufgaben.md).
// Die Idee: Wer geordnet zählt, vergisst nichts. Zu jedem der 3 Hüte passen alle 4 Hemden, also 3 × 4 Möglichkeiten.
// Beim Aufstellen in einer Reihe wird mit jedem Platz eine Wahl weniger: 3 × 2 × 1. Trifft sich jeder mit jedem einmal,
// zählt jedes Paar nur einmal: 4 × 3 ÷ 2.
// Die vier Phasen, nur als Logik:
//   spielen    Hüte und Hemden dazunehmen, alle Möglichkeiten stehen im Bild
//   entdecken  Hüte und Hemden kombinieren, eine Reihe umstellen, jeder mit jedem
//   verbinden  dasselbe in einer Tabelle, dann ohne Bild
//   anwenden   10 Aufgaben: fünfmal zwei Dinge, einmal drei Dinge, zweimal eine Reihe, zweimal jeder mit jedem
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/kombi.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const FRAGEN_ARTEN = ['paare', 'drei', 'reihe', 'jeder'];
export const MAX = 24;

// ---------- Freies Spiel ----------
export const ANFANG = { a: 2, b: 2 }, VON_BIS = { a: [1, 4], b: [1, 5] }, WERTE_FUER_WEITER = 5;
export function aendere(lage, was, schritt) {
  const n = lage[was] + schritt, [von, bis] = VON_BIS[was];
  return n < von || n > bis ? lage : { ...lage, [was]: n };
}
export const zaehlt = (lage) => lage.a !== ANFANG.a || lage.b !== ANFANG.b;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, a, b, c, wahl }
//   bild    'baum' (Linien verbinden, was zusammenpasst) oder 'tabelle'
//   frage   'paare' (a Hüte, b Hemden), 'drei' (dazu c Schuhe), 'reihe' (a Dinge in eine Reihe stellen) oder 'jeder'
//           (a Wesen, jedes gibt jedem einmal die Hand). Was nicht gebraucht wird, ist 1.
export const rechnung = ({ frage, a, b, c }) => (frage === 'paare' ? `${a} × ${b}` : frage === 'drei' ? `${a} × ${b} × ${c}` : frage === 'jeder' ? `${a} × ${a - 1} ÷ 2` : Array.from({ length: a }, (_, i) => a - i).join(' × '));
export function loesung({ frage, a, b, c }) {
  if (frage === 'jeder') return (a * (a - 1)) / 2;
  return frage === 'reihe' ? Array.from({ length: a }, (_, i) => i + 1).reduce((x, y) => x * y, 1) : a * b * c;
}
export function passt({ frage, a, b, c }) {
  if (!FRAGEN_ARTEN.includes(frage) || ![a, b, c].every(Number.isInteger)) return false;
  if (frage === 'reihe') return a >= 3 && a <= 4 && b === 1 && c === 1;
  if (frage === 'jeder') return a >= 3 && a <= 6 && b === 1 && c === 1;
  return a >= 2 && a <= 5 && b >= 2 && b <= 5 && (frage === 'paare' ? c === 1 : c >= 2 && c <= 3) && a * b * c <= MAX;
}
// Alle Möglichkeiten der Reihe nach, jede als Liste von Nummern
export function moeglichkeiten({ frage, a, b, c }) {
  const bis = (n) => Array.from({ length: n }, (_, i) => i);
  if (frage === 'jeder') return bis(a).flatMap((i) => bis(a).filter((j) => j > i).map((j) => [i, j]));
  if (frage === 'reihe') { const alle = (rest) => (rest.length ? rest.flatMap((x) => alle(rest.filter((y) => y !== x)).map((l) => [x, ...l])) : [[]]); return alle(bis(a)); }
  return bis(a).flatMap((i) => bis(b).flatMap((j) => (frage === 'drei' ? bis(c).map((k) => [i, j, k]) : [[i, j]])));
}

// Drei Angebote: das richtige und typische Fehler: addiert statt malgenommen, jedes Paar doppelt gezählt, eins vergessen.
function angebote(z, r) {
  const q = loesung(r), { frage, a, b, c } = r;
  const typisch = frage === 'jeder' ? [a * (a - 1), a, a * 2] : frage === 'reihe' ? [a * a, a, q + a] : [a + b + (frage === 'drei' ? c : 0), a * b + a, q - b];
  return dreiAngebote(z, q, typisch, { schritt: frage === 'paare' ? b : 2, min: 2, max: 40 });
}

// Das Beispiel, das die Hand stumm vormacht: 2 Hüte und 2 Hemden
export const beispiel = () => ({ bild: 'baum', offen: true, eingabe: 'zahl', frage: 'paare', a: 2, b: 2, c: 1, wahl: [2, 4, 6] });

export const schluessel = (r) => `${r.frage}|${r.a}|${r.b}|${r.c}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['paare|2|2|1']);
  const mit = (frage, max, rest) => {
    for (;;) {
      const zwei = frage === 'paare' || frage === 'drei', x = { frage, a: z.zahl(2, 6), b: zwei ? z.zahl(2, 5) : 1, c: frage === 'drei' ? z.zahl(2, 3) : 1 };
      if (!passt(x) || loesung(x) > max || benutzt.has(schluessel(x))) continue;
      benutzt.add(schluessel(x));
      const r = { ...x, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'baum', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') return [mit('paare', 8, offen('baum')), mit('paare', 15, offen('baum')), mit('reihe', 6, offen('baum')), mit('jeder', 6, offen('baum')), mit('jeder', 10, offen('baum'))];
  if (phase === 'verbinden') return [mit('paare', 12, offen('tabelle')), mit('jeder', 10, offen('tabelle')), mit('drei', 12, offen('baum')), mit('jeder', 15, offen('tabelle')), mit('paare', 20, zu), mit('reihe', 24, zu)];
  if (phase === 'anwenden') return z.mische(['paare', 'paare', 'paare', 'paare', 'paare', 'drei', 'reihe', 'reihe', 'jeder', 'jeder']).map((frage) => mit(frage, MAX, zu));
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild legt so viele Möglichkeiten hin, wie die Antwort sagt.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Aufgabe als Teile für die Zeile, null ist das Feld. { ding } zeichnet der Ort.
export function zeile({ frage, a, b, c }) {
  if (frage === 'reihe') return [a, { ding: 'reihe' }, '→', null];
  if (frage === 'jeder') return [a, { ding: 'wesen' }, '→', null, { ding: 'hand' }];
  return [a, { ding: 'hut' }, b, { ding: 'hemd' }, ...(frage === 'drei' ? [c, { ding: 'schuh' }] : []), '→', null];
}

// Eine Aufgabe wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, ...zahlen] = String(text).split('|'), [a, b, c] = zahlen.map(Number), x = { frage, a, b, c };
  return zahlen.length === 3 && passt(x) ? { ...x, wahl: null, bild: 'baum', offen: false, eingabe: 'tasten' } : null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'paare' ? 0 : 1;
