// Forest of Numbers, Ort „Plus und Minus mit Komma“ (Entscheidung 73, docs/aufgaben.md).
// Die Idee: Zehntel rechnet man mit Zehnteln. Zehn Zehntel werden ein Ganzes, und ein Ganzes lässt sich in zehn
// Zehntel wechseln: 0,7 + 0,5 = 1,2 und 1,2 − 0,5 = 0,7.
// Die vier Phasen, nur als Logik:
//   spielen    zwei Zahlen aus Zehnteln wachsen lassen, bei zehn Zehnteln wird ein Streifen voll
//   entdecken  Streifen aus zehn Teilen: erst ohne, dann über das Ganze, plus und minus
//   verbinden  Sprünge am Zahlenstrahl von 0 bis 3, dann ohne Bild
//   anwenden   10 Rechnungen, die meisten über ein Ganzes
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/dezimalplus.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const KOMMA = ',';
export const MAX = 29;
// Alle Zahlen sind Zehntel: 12 ist 1,2. Hier steht die Grundform mit Komma, die Anzeige übersetzt.
export const schreibe = (zehntel) => `${Math.floor(zehntel / 10)}${KOMMA}${zehntel % 10}`;

// ---------- Freies Spiel ----------
export const TEIL_MAX = 14;
export const ANFANG = { a: 7, b: 2 };
export const WERTE_FUER_WEITER = 5;
export function aendere(lage, was, schritt) {
  const n = lage[was] + schritt;
  return n < 1 || n > TEIL_MAX ? lage : { ...lage, [was]: n };
}
// Zählt diese Lage für „weiter“? Beide zusammen sind mehr als ein Ganzes, und es bleiben Zehntel.
export const zaehlt = (lage) => lage.a + lage.b > 10 && (lage.a + lage.b) % 10 !== 0;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, op, a, b, wahl }: a und b in Zehnteln, ebenso die Antwort (12 für 1,2)
//   bild    'streifen' (Streifen aus je zehn Teilen) oder 'strahl' (Zahlenstrahl von 0 bis 3)
export const loesung = (r) => (r.op === '+' ? r.a + r.b : r.a - r.b);
// Gehen die Zehntel über ein Ganzes? Plus: Sie werden mehr als zehn. Minus: Es sind zu wenige da.
export const ueber = (r) => (r.op === '+' ? (r.a % 10) + (r.b % 10) > 10 : r.a % 10 < r.b % 10);
export function passt(r) {
  if (!['+', '−'].includes(r.op) || ![r.a, r.b].every((n) => Number.isInteger(n) && n >= 1 && n <= MAX && n % 10 !== 0)) return false;
  return loesung(r) >= 1 && loesung(r) <= MAX && loesung(r) % 10 !== 0 && r.b < 20;
}
const ZAHLEN = Array.from({ length: MAX }, (_, i) => i + 1);
export const ALLE = ['+', '−'].flatMap((op) => ZAHLEN.flatMap((a) => ZAHLEN.map((b) => ({ op, a, b })))).filter(passt);

// Drei Angebote: das richtige und typische Fehler: das neue Ganze vergessen, das gewechselte Ganze vergessen, die
// kleineren Zehntel von den größeren abgezogen (1,2 − 0,5 = 1,3), um ein Zehntel verzählt.
function angebote(z, r) {
  const q = loesung(r);
  const verdreht = r.op === '−' && ueber(r) ? (Math.floor(r.a / 10) - Math.floor(r.b / 10)) * 10 + (r.b % 10) - (r.a % 10) : 0;
  return dreiAngebote(z, q, r.op === '+' ? [q - 10, q + 10, q - 1, q + 1] : [verdreht, q + 10, q - 1, q - 10, q + 1], { max: 39 });
}

// Das Beispiel, das die Hand stumm vormacht: 0,3 + 0,2 = 0,5
export const beispiel = () => ({ bild: 'streifen', offen: true, eingabe: 'komma', op: '+', a: 3, b: 2, wahl: [4, 5, 6] });

export const schluessel = (r) => `${r.op}|${r.a}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['+|3|2']);
  const mit = (op, drueber, erlaubt, rest) => {
    const x = z.wahl(ALLE.filter((y) => y.op === op && ueber(y) === drueber && erlaubt(y) && !benutzt.has(schluessel(y))));
    benutzt.add(schluessel(x));
    const r = { ...x, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'komma' }), zu = { bild: 'streifen', offen: false, eingabe: 'tasten' };
  const jede = () => true, unter1 = (x) => x.b < 10;
  if (phase === 'entdecken') {
    return [mit('+', false, (x) => x.a + x.b < 10 && x.b > 1, offen('streifen')), mit('+', false, (x) => x.a > 10 && x.a < 20 && unter1(x) && x.b > 1, offen('streifen')),
      mit('+', true, (x) => x.a < 10 && unter1(x), offen('streifen')), mit('−', false, (x) => x.a > 10 && x.a < 20 && unter1(x) && x.b > 1, offen('streifen')),
      mit('−', true, (x) => x.a < 20 && unter1(x), offen('streifen'))];
  }
  if (phase === 'verbinden') {
    return [mit('+', true, (x) => x.a < 10 && unter1(x), offen('strahl')), mit('−', true, (x) => x.a < 20 && unter1(x), offen('strahl')),
      mit('+', true, (x) => x.a > 10 && unter1(x), offen('streifen')), mit('−', true, (x) => x.a > 20, offen('strahl')),
      mit('+', true, (x) => x.a < 10 && unter1(x), zu), mit('−', true, (x) => x.a < 20 && unter1(x), zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische([['+', false], ['+', false], ['+', true], ['+', true], ['+', true], ['+', true], ['−', false], ['−', true], ['−', true], ['−', true]])
      .map(([op, drueber]) => mit(op, drueber, jede, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen, in Zehnteln. Das Bild umrandet so viele Zehntel, wie die Antwort sagt.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

export const zeile = (r) => [schreibe(r.a), r.op, schreibe(r.b), '=', null];

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [op, x, y, ...rest] = String(text).split('|'), r = { op, a: Number(x), b: Number(y) };
  if (rest.length || !passt(r)) return null;
  return { ...r, wahl: null, bild: 'streifen', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => !ueber(r) ? 0 : r.op === '+' ? 1 : 2;
