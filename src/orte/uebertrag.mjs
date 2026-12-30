// Forest of Numbers, Ort „Über den Zehner bis 100“ (Entscheidung 33, docs/aufgaben.md).
// Die Idee: Werden es bei plus zehn Einer oder mehr, entsteht ein neuer Zehner: 37 + 25 sind 5 Stangen und 12
// Würfel, also 6 Stangen und 2 Würfel. Am Zahlenstrahl hält man am Zehner an: 37 + 20 = 57, + 3 = 60, + 2 = 62.
// Bei minus genauso zurück: 52 − 20 = 32, − 2 = 30, − 3 = 27.
// Die vier Phasen, nur als Logik:
//   spielen    zu 36 gelbe Würfel und Stangen legen. Sind zehn Würfel beisammen, werden sie eine Stange.
//   entdecken  blaue und gelbe Stangen und Würfel, zehn Würfel sind eingerahmt: 37 + 5 = ☐, dann 37 + 25 = ☐
//   verbinden  Sprünge am Zahlenstrahl mit Halt am Zehner, plus und minus, dann ohne Bild
//   anwenden   10 Rechnungen, fünf plus und fünf minus
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/uebertrag.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// ---------- Freies Spiel ----------
// Die feste erste Zahl, dazu höchstens so viele gelbe Stangen und Würfel
export const ERSTE = 36;
export const STANGEN_MAX = 4;
export const WUERFEL_MAX = 9;
export const SUMMEN_FUER_WEITER = 4;
// was: 'z' (eine gelbe Stange dazu oder weg) oder 'e' (ein gelber Würfel dazu oder weg)
export function aendere(lage, was, schritt) {
  const grenze = (x, max) => Math.max(0, Math.min(max, x));
  return was === 'z' ? { z: grenze(lage.z + schritt, STANGEN_MAX), e: lage.e } : { z: lage.z, e: grenze(lage.e + schritt, WUERFEL_MAX) };
}
// Sind zehn Würfel beisammen? Dann werden sie eine Stange, und diese Summe zählt für „weiter“.
export const gebuendelt = (a, b) => (a % 10) + (b % 10) >= 10;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, a, op, b, wahl }
//   bild   'stangen' (Stangen und Würfel, zehn Würfel eingerahmt, nur bei plus) oder 'strahl' (Sprünge mit Halt am Zehner)
//   op     '+' oder '−'. Gesucht ist immer das Ergebnis.
export const loesung = (r) => (r.op === '+' ? r.a + r.b : r.a - r.b);
// Geht die Rechnung über einen Zehner, mit einem Rest danach? b ist einstellig (2 bis 9) oder hat Zehner und Einer.
export function passt(a, op, b) {
  const ae = a % 10, be = b % 10, q = op === '+' ? a + b : a - b;
  return Number.isInteger(a) && Number.isInteger(b) && a >= 13 && a <= 98 && b >= 2 && b <= 69 && be >= 2 && ae >= 1 && q >= 11 && q <= 99 && (op === '+' ? ae + be >= 11 : be > ae);
}
// Die Sprünge am Zahlenstrahl: erst die Zehner, dann bis zum Zehner, dann der Rest. Jeder: { von, bis, weite }.
export function schritte(r) {
  const vz = r.op === '+' ? 1 : -1, bz = Math.floor(r.b / 10) * 10, be = r.b % 10, liste = [];
  let ort = r.a;
  const sprung = (weite) => { if (weite > 0) { liste.push({ von: ort, bis: ort + vz * weite, weite }); ort += vz * weite; } };
  sprung(bz);
  const bisZehner = r.op === '+' ? 10 - (ort % 10) : ort % 10;
  sprung(bisZehner);
  sprung(be - bisZehner);
  return liste;
}

// Drei Angebote: das richtige und typische Fehler. Bei plus den neuen Zehner vergessen (52 statt 62), bei minus die
// kleinere Ziffer von der größeren abgezogen (52 − 25 = 33) oder den angebrochenen Zehner vergessen (37 statt 27).
function angebote(z, r) {
  const q = loesung(r), ae = r.a % 10, be = r.b % 10;
  const typisch = r.op === '+' ? [q - 10, ...z.mische([q + 10, q + 1, q - 1])]
    : [(Math.floor(r.a / 10) - Math.floor(r.b / 10)) * 10 + (be - ae), q + 10, ...z.mische([q - 10, q + 1, q - 1])];
  return dreiAngebote(z, q, typisch, { schritt: 10, max: 109 });
}

// Das Beispiel, das die Hand stumm vormacht: 8 Würfel und 4 Würfel sind eine Stange und 2 Würfel.
export const beispiel = () => ({ bild: 'stangen', offen: true, eingabe: 'zahl', a: 28, op: '+', b: 4, wahl: [22, 32, 42] });

export const schluessel = (r) => `${r.a}|${r.op}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set([schluessel(beispiel())]);
  // Eine Rechnung, die passt und in dieser Runde noch nicht vorkam. bVon bis bBis: die zweite Zahl.
  const neu = (op, bVon, bBis, rest) => {
    for (let versuch = 0; ; versuch++) {
      const r = { a: z.zahl(13, 98), op, b: z.zahl(bVon, bBis), wahl: null, ...rest };
      if (!passt(r.a, op, r.b) || (versuch < 2000 && benutzt.has(schluessel(r)))) continue;
      benutzt.add(schluessel(r));
      return r.eingabe === 'zahl' ? { ...r, wahl: angebote(z, r) } : r;
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'strahl', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [neu('+', 2, 9, offen('stangen')), neu('+', 2, 9, offen('stangen')), neu('+', 12, 19, offen('stangen')), neu('+', 12, 29, offen('stangen')), neu('+', 22, 39, offen('stangen'))];
  }
  if (phase === 'verbinden') {
    return [neu('+', 12, 39, offen('strahl')), neu('−', 2, 9, offen('strahl')), neu('−', 12, 29, offen('strahl')), neu('−', 12, 39, offen('strahl')),
      neu('+', 12, 39, zu), neu('−', 12, 39, zu)];
  }
  if (phase === 'anwenden') {
    // Je Zeichen zwei Rechnungen mit einstelliger und drei mit zweistelliger zweiter Zahl
    return z.mische(['+', '−'].flatMap((op) => [[2, 9], [2, 9], [12, 49], [12, 49], [12, 49]].map(([von, bis]) => [op, von, bis]))).map(([op, von, bis]) => neu(op, von, bis, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild legt die Antwort als Stangen und Würfel unter die Rechnung oder zeigt sie am Strahl.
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
  if (!['+', '−'].includes(op) || !passt(a, op, b)) return null;
  return { a, op, b, wahl: null, bild: 'strahl', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.b < 10 ? 0 : r.op === '+' ? 1 : 2;
