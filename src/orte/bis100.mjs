// Forest of Numbers, Ort „Plus und Minus bis 100“ (Entscheidung 17, docs/aufgaben.md).
// Die Idee: Zweistellige Zahlen rechnet man in zwei Schritten, erst die Zehner, dann die Einer. 34 + 23 ist
// 34 + 20 + 3. In diesem Ort bleibt jeder Schritt in seinem Zehner: Die Einer gehen nie über die 10 (kein Übertrag).
// Die vier Phasen, nur als Logik:
//   spielen    zu 32 Würfeln gelbe Stangen und Würfel legen, die Rechnung zählt mit
//   entdecken  blaue und gelbe Stangen und Würfel: 34 + 23 = ☐
//   verbinden  Minus mit durchgestrichenen Stangen, dann zwei Sprünge am Zahlenstrahl, dann ohne Bild
//   anwenden   10 Rechnungen, fünf plus und fünf minus
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/bis100.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Freies Spiel: die feste erste Zahl, dazu höchstens so viele gelbe Stangen und Würfel
export const ERSTE = 32;
export const STANGEN_MAX = 5;
export const WUERFEL_MAX = 9 - (ERSTE % 10);
export const SUMMEN_FUER_WEITER = 5;

// was: 'z' (eine gelbe Stange dazu oder weg) oder 'e' (ein gelber Würfel dazu oder weg)
export function aendere(lage, was, schritt) {
  const grenze = (x, max) => Math.max(0, Math.min(max, x));
  return was === 'z' ? { z: grenze(lage.z + schritt, STANGEN_MAX), e: lage.e } : { z: lage.z, e: grenze(lage.e + schritt, WUERFEL_MAX) };
}
// Zählt diese Summe für „weiter“? Es liegen gelbe Stangen und gelbe Würfel.
export const zaehlt = ({ z, e }) => z >= 1 && e >= 1;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, a, op, b, wahl }
//   bild   'stangen' (Zehnerstangen und Würfel) oder 'strahl' (zwei Sprünge am Zahlenstrahl bis 100)
//   op     '+' oder '−'. Gesucht ist immer das Ergebnis.
export const loesung = (r) => (r.op === '+' ? r.a + r.b : r.a - r.b);
// Bleibt jeder Schritt in seinem Zehner? b hat Zehner und Einer, das Ergebnis liegt zwischen 11 und 99.
export function passt(a, op, b) {
  const ae = a % 10, be = b % 10, q = op === '+' ? a + b : a - b;
  return a >= 12 && a <= 98 && b >= 11 && be >= 1 && q >= 11 && q <= 99 && (op === '+' ? ae + be <= 9 : ae - be >= 0) && ae >= 1;
}

// Drei Angebote: das richtige und typische Fehler: nur die Zehner gerechnet, die Einer vergessen oder um 10 daneben.
function angebote(z, r) {
  const q = loesung(r), vz = r.op === '+' ? 1 : -1, bz = Math.floor(r.b / 10) * 10;
  return dreiAngebote(z, q, [r.a + vz * bz, ...z.mische([q + 10, q - 10]), q + 1, q - 1], { schritt: 10, max: 100 });
}

// Das Beispiel, das die Hand stumm vormacht
export const beispiel = () => ({ bild: 'stangen', offen: true, eingabe: 'zahl', a: 23, op: '+', b: 12, wahl: [33, 35, 45] });

export const schluessel = (r) => `${r.a}|${r.op}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set([schluessel(beispiel())]);
  // Eine Rechnung, die passt und in dieser Runde noch nicht vorkam. bMax: wie groß die zweite Zahl höchstens ist.
  const neu = (op, bMax, rest) => {
    for (;;) {
      const r = { a: z.zahl(12, 98), op, b: z.zahl(11, bMax), wahl: null, ...rest };
      if (!passt(r.a, op, r.b) || benutzt.has(schluessel(r))) continue;
      benutzt.add(schluessel(r));
      return r.eingabe === 'zahl' ? { ...r, wahl: angebote(z, r) } : r;
    }
  };
  if (phase === 'entdecken') {
    return [25, 25, 35, 35, 45].map((bMax) => neu('+', bMax, { bild: 'stangen', offen: true, eingabe: 'zahl' }));
  }
  if (phase === 'verbinden') {
    return [
      neu('−', 35, { bild: 'stangen', offen: true, eingabe: 'zahl' }),
      neu('−', 45, { bild: 'stangen', offen: true, eingabe: 'zahl' }),
      neu('+', 45, { bild: 'strahl', offen: true, eingabe: 'zahl' }),
      neu('−', 45, { bild: 'strahl', offen: true, eingabe: 'zahl' }),
      neu('+', 45, { bild: 'stangen', offen: false, eingabe: 'tasten' }),
      neu('−', 45, { bild: 'stangen', offen: false, eingabe: 'tasten' }),
    ];
  }
  if (phase === 'anwenden') {
    return z.mische(['+', '+', '+', '+', '+', '−', '−', '−', '−', '−']).map((op) => neu(op, 58, { bild: 'stangen', offen: false, eingabe: 'tasten' }));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild legt die Antwort als Stangen und Würfel unter die Rechnung.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  const wert = gueltig ? Math.min(a, 129) : 0;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0, zehner: Math.floor(wert / 10), einer: wert % 10 };
}

// Die Rechnung als Teile für die Zeile
export const zeile = (r) => [r.a, r.op, r.b, '=', null];

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [x, op, y] = String(text).split('|'), a = Number(x), b = Number(y);
  if (!['+', '−'].includes(op) || !Number.isInteger(a) || !Number.isInteger(b) || !passt(a, op, b)) return null;
  return { a, op, b, wahl: null, bild: 'stangen', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.op === '+' ? 0 : 1;
