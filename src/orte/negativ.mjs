// Forest of Numbers, Ort „Unter null“ (Entscheidung 25, docs/aufgaben.md).
// Die Idee: Die Zahlen gehen unter null weiter. −3 liegt drei Schritte unter der Null. Wer von 3 aus 5 Schritte nach
// unten geht, kommt durch die Null und landet bei −2.
// Die vier Phasen, nur als Logik:
//   spielen    das Wesen am senkrechten Zahlenstrahl nach oben und unten bewegen, durch die Wasserlinie bei null
//   entdecken  Wo steht das Wesen? (☐ = −3), dann nach unten durch die Null (3 − 5 = ☐) und wieder hinauf (−2 + 5 = ☐)
//   verbinden  dasselbe am waagerechten Zahlenstrahl, dann ohne Bild
//   anwenden   10 Rechnungen: 3 − 5 = −☐ und −2 + 5 = ☐
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/negativ.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const MINUS = '−';
// Eine Zahl schreiben: mit dem Minuszeichen, nicht mit dem Bindestrich
export const schreibe = (n) => (n < 0 ? `${MINUS}${-n}` : String(n));

// Freies Spiel: von −10 bis 10 in Schritten von 1 oder 5
export const RAND = 10;
export const ZAHLEN_FUER_WEITER = 5;
export const aendere = (lage, schritt) => Math.max(-RAND, Math.min(RAND, lage + schritt));
// Zählt diese Zahl für „weiter“? Sie liegt unter null.
export const zaehlt = (lage) => lage < 0;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, a, b, wahl }
//   bild    'turm' (senkrechter Zahlenstrahl mit Wasser unter der Null) oder 'strahl' (waagerecht)
//   frage   'lage' (das Wesen steht bei −a), 'ab' (a − b, mit b größer als a) oder 'auf' (−a + b, mit b größer als a)
// start: wo das Wesen zuerst steht. wert: wo es am Ende steht.
export const start = (r) => (r.frage === 'ab' ? r.a : -r.a);
// 'unten' gibt es nur auf der letzten Stufe des Anwendens: −2 − 3 = −5, der ganze Weg liegt unter der Null.
export const wert = (r) => (r.frage === 'unten' ? -r.a - r.b : r.frage === 'lage' ? -r.a : r.frage === 'ab' ? r.a - r.b : r.b - r.a);
// Der Ziffernblock hat kein Minus. Dort steht das Minus schon in der Rechnung (3 − 5 = −☐), getippt wird die 2.
export const loesung = (r) => (r.eingabe === 'tasten' ? Math.abs(wert(r)) : wert(r));

// Drei Angebote: das richtige und typische Fehler: das Minus vergessen, falsch herum gerechnet, zusammengezählt.
function angebote(z, r) {
  const q = wert(r);
  const typisch = { lage: [r.a], ab: [r.b - r.a], auf: [r.a - r.b, r.a + r.b] }[r.frage];
  return dreiAngebote(z, q, typisch, { min: -Infinity });
}

// Das Beispiel, das die Hand stumm vormacht: Das Wesen steht zwei Schritte unter der Null.
export const beispiel = () => ({ bild: 'turm', offen: true, eingabe: 'zahl', frage: 'lage', a: 2, b: 0, wahl: [2, -2, -3] });

export const schluessel = (r) => `${r.frage}|${r.a}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['lage|2|0']);
  // Zahlen für eine Frage, in der Runde nur einmal. weit: wie weit Start und Ende höchstens von der Null liegen.
  const zahlen = (frage, weit) => {
    for (let versuch = 0; ; versuch++) {
      const a = z.zahl(1, weit), b = frage === 'lage' ? 0 : a + z.zahl(1, weit);
      if (versuch < 500 && benutzt.has(`${frage}|${a}|${b}`)) continue;
      benutzt.add(`${frage}|${a}|${b}`);
      return { a, b };
    }
  };
  const mit = (frage, weit, rest) => {
    const r = { ...zahlen(frage, weit), frage, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'strahl', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [mit('lage', 4, offen('turm')), mit('lage', 9, offen('turm')), mit('ab', 4, offen('turm')), mit('ab', 5, offen('turm')), mit('auf', 5, offen('turm'))];
  }
  if (phase === 'verbinden') {
    return [mit('lage', 9, offen('strahl')), mit('ab', 5, offen('strahl')), mit('auf', 5, offen('strahl')), mit('auf', 6, offen('turm')), mit('ab', 6, zu), mit('auf', 6, zu)];
  }
  if (phase === 'anwenden') {
    return z.mische(['ab', 'ab', 'ab', 'ab', 'ab', 'auf', 'auf', 'auf', 'auf', 'auf']).map((frage) => mit(frage, 9, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. antwort im Ergebnis ist der Ort am Zahlenstrahl, den die Antwort meint, mit Vorzeichen.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && antwort !== '' && antwort !== null;
  const gemeint = raetsel.eingabe === 'tasten' && raetsel.frage !== 'auf' ? -a : a;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? gemeint : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld.
export function zeile(r) {
  if (r.frage === 'lage') return [null];
  if (r.frage === 'ab') return r.eingabe === 'tasten' ? [r.a, MINUS, r.b, '=', MINUS, null] : [r.a, MINUS, r.b, '=', null];
  if (r.frage === 'unten') return [schreibe(-r.a), MINUS, r.b, '=', MINUS, null];
  return [schreibe(-r.a), '+', r.b, '=', null];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, x, y] = String(text).split('|'), a = Number(x), b = Number(y);
  if (!['ab', 'auf', 'unten'].includes(frage)) return null;
  if (frage === 'unten') return passtUnten(a, b) ? { a, b, frage, wahl: null, bild: 'strahl', offen: false, eingabe: 'tasten' } : null;
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || a > 9 || b <= a || b - a > 9) return null;
  return { a, b, frage, wahl: null, bild: 'strahl', offen: false, eingabe: 'tasten' };
}

// Ganz unter null: Start und Ende liegen zwischen −1 und −9, damit eine Ziffer genügt.
const passtUnten = (a, b) => [a, b].every(Number.isInteger) && a >= 1 && b >= 2 && a + b < RAND;
export function dazu(z) {
  const liste = [];
  for (let a = 1; a < RAND; a++) for (let b = 2; a + b < RAND; b++) liste.push(ausSchluessel(`unten|${a}|${b}`));
  return z.mische(liste);
}
// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => ['ab', 'auf', 'unten'].indexOf(r.frage);
