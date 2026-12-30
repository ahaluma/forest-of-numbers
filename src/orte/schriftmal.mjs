// Forest of Numbers, Ort „Schriftlich mal“ (Entscheidung 54, docs/aufgaben.md).
// Die Idee: Eine große Zahl nimmt man mal, indem man jede Stelle einzeln malnimmt und die Teile zusammenzählt.
// 34 × 6 = 30 × 6 + 4 × 6 = 180 + 24 = 204.
// Die vier Phasen, nur als Logik:
//   spielen    ein Rechteck aus Zehnern (blau) und Einern (gelb) breiter und schmaler machen, die Teile zählen mit
//   entdecken  das geteilte Rechteck: erst die Teile zusammenzählen, dann einen Teil finden, dann alles
//   verbinden  dieselbe Rechnung untereinander geschrieben, Teil für Teil. Dann dreistellig, dann ohne Bild
//   anwenden   10 Rechnungen: sechs mit zweistelligen, vier mit dreistelligen Zahlen
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/schriftmal.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const FRAGEN_ARTEN = ['summe', 'teil', 'ganz'];
// Die Teile einer Rechnung, von links nach rechts: [{ wert, produkt }], etwa 34 × 6: [{30, 180}, {4, 24}]
export function teile(a, b) {
  const aus = [];
  for (let stelle = 100; stelle >= 1; stelle /= 10) {
    const ziffer = Math.floor(a / stelle) % 10;
    if (a >= stelle) aus.push({ wert: ziffer * stelle, produkt: ziffer * stelle * b });
  }
  return aus;
}
// Zwei typische Fehler. Die Null vergessen: 34 × 6 = 18 + 24 = 42. Nur Ziffer mal Ziffer hingeschrieben, ohne
// Übertrag: 34 × 6 = „18“ „24“, davon je die letzte Ziffer: 84.
export const ohneNull = (a, b) => String(a).split('').reduce((n, z) => n + Number(z) * b, 0);
export const ohneUebertrag = (a, b) => Number(String(a).split('').map((z) => (Number(z) * b) % 10).join(''));

// ---------- Freies Spiel ----------
// Eine Lage ist die Zahl a von 11 bis 49, die nicht auf 0 endet. Malgenommen wird immer mit MAL.
export const MAL = 4, ANFANG = 12, WERTE_FUER_WEITER = 5, SCHRITTE = [-10, 10, -1, 1];
export function aendere(a, schritt) {
  const neu = a + schritt;
  // Die Einer bleiben zwischen 1 und 9, die Zehner zwischen 1 und 4.
  return neu < 11 || neu > 49 || neu % 10 === 0 || (Math.abs(schritt) === 1 && Math.floor(neu / 10) !== Math.floor(a / 10)) ? a : neu;
}
// Zählt diese Lage für „weiter“? Jede, in der der gelbe Teil über zehn geht (ab 3 Einern).
export const zaehlt = (a) => (a % 10) * MAL >= 10;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, a, b, wahl }
//   bild    'feld' (ein Rechteck, in Zehner und Einer geteilt) oder 'schrift' (untereinander, Teil für Teil)
//   frage   'summe' (beide Teile stehen im Rechteck: Wie viel zusammen?), 'teil' (der Einer-Teil steht da: Wie
//           groß ist der Zehner-Teil?) oder 'ganz' (nur die Seiten stehen da)
export const loesung = (r) => (r.frage === 'teil' ? teile(r.a, r.b).at(0).produkt : r.a * r.b);
// Passt diese Rechnung? a hat keine Null, b ist 2 bis 9, das Ergebnis höchstens 999. Teile gibt es nur zweistellig.
export function passt(frage, a, b) {
  if (![a, b].every(Number.isInteger) || !FRAGEN_ARTEN.includes(frage)) return false;
  return a >= 12 && a <= 499 && !String(a).includes('0') && b >= 2 && b <= 9 && a * b <= 999 && (frage === 'ganz' || a <= 99);
}

// Drei Angebote: das richtige und typische Fehler: die Null vergessen, den Übertrag vergessen, knapp daneben.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = r.frage === 'teil' ? [q / 10, ...z.mische([q + 10 * r.b, q - 10 * r.b]), q + 10, q * 10]
    : r.frage === 'summe' ? [...z.mische([q + 10, q - 10]), q + 100, q - 1, q + 1]
      : [ohneNull(r.a, r.b), ohneUebertrag(r.a, r.b), ...z.mische([q + 10, q - 10]), q + r.b, q - r.b];
  return dreiAngebote(z, q, typisch, { schritt: 10, min: r.frage === 'teil' ? 2 : 10, max: 999 });
}

// Das Beispiel, das die Hand stumm vormacht: 12 × 3, beide Teile stehen im Rechteck: 30 + 6.
export const beispiel = () => ({ bild: 'feld', offen: true, eingabe: 'zahl', frage: 'summe', a: 12, b: 3, wahl: [46, 36, 35] });

export const schluessel = (r) => `${r.frage}|${r.a}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['12|3']);
  // Eine Rechnung, die noch nicht vorkam, mit a aus [a0, a1] und b aus [b0, b1]. uebertrag: Der Einer-Teil ist
  // mindestens 10 (true), kleiner (false) oder egal (null).
  const mit = (frage, [a0, a1], [b0, b1], uebertrag, rest) => {
    for (;;) {
      const a = z.zahl(a0, a1), b = z.zahl(b0, b1), gross = (a % 10) * b >= 10;
      if (!passt(frage, a, b) || (uebertrag !== null && gross !== uebertrag) || benutzt.has(`${a}|${b}`)) continue;
      benutzt.add(`${a}|${b}`);
      const r = { frage, a, b, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'schrift', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    const f = offen('feld');
    return [mit('summe', [13, 29], [2, 4], false, f), mit('summe', [13, 49], [3, 6], true, f), mit('teil', [21, 69], [3, 7], true, f), mit('ganz', [13, 39], [3, 6], true, f), mit('ganz', [41, 99], [4, 9], true, f)];
  }
  if (phase === 'verbinden') {
    const s = offen('schrift');
    return [mit('ganz', [13, 39], [3, 6], true, s), mit('ganz', [41, 99], [4, 9], true, s), mit('ganz', [112, 249], [2, 4], null, offen('feld')), mit('ganz', [112, 329], [2, 5], null, s),
      mit('ganz', [13, 99], [3, 9], true, zu), mit('ganz', [112, 499], [2, 6], null, zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische([2, 2, 2, 2, 2, 2, 3, 3, 3, 3]).map((n) => (n === 2 ? mit('ganz', [13, 99], [3, 9], true, zu) : mit('ganz', [112, 499], [2, 8], null, zu)));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild rechnet Teil für Teil vor.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld.
export function zeile(r) {
  if (r.frage === 'teil') return [r.a, '×', r.b, '=', null, '+', teile(r.a, r.b).at(1).produkt];
  return [r.a, '×', r.b, '=', null];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const t = String(text).split('|'), [frage] = t, [a, b] = t.slice(1).map(Number);
  if (t.length !== 3 || frage !== 'ganz' || !(passt(frage, a, b) || passtNull(a, b))) return null;
  return { frage, a, b, wahl: null, bild: 'schrift', offen: false, eingabe: 'tasten' };
}

// Eine Null in der Mitte gibt es nur auf der letzten Stufe: 305 × 3. Der typische Fehler lässt sie weg (35 × 3).
const passtNull = (a, b) => [a, b].every(Number.isInteger) && a >= 102 && a <= 409 && a % 10 >= 2 && Math.floor(a / 10) % 10 === 0 && b >= 2 && b <= 9 && a * b <= 999;
export function dazu(z) {
  const liste = [];
  for (let a = 102; a <= 409; a++) for (let b = 2; b <= 9; b++) if (passtNull(a, b)) liste.push(`ganz|${a}|${b}`);
  return z.mische(liste).slice(0, 10).map(ausSchluessel);
}
// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => String(r.a).includes('0') ? 2 : r.a < 100 ? 0 : 1;
