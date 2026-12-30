// Forest of Numbers, Ort „Schriftlich geteilt“ (Entscheidung 55, docs/aufgaben.md).
// Die Idee: Eine große Zahl teilt man in Stücken. Erst nimmt man das größte Stück weg, das sich leicht teilen
// lässt, dann den Rest. 72 ÷ 3: 60 ÷ 3 = 20, es bleiben 12, 12 ÷ 3 = 4, zusammen 24. Das ist „Schriftlich mal“
// rückwärts: Dort sind die Seiten bekannt und die Fläche gesucht, hier die Fläche und eine Seite.
// Die vier Phasen, nur als Logik:
//   spielen    einem Rechteck mit drei Reihen Stücke von 30 und von 3 geben oder nehmen, oben steht die Rechnung
//   entdecken  das geteilte Rechteck: erst stehen beide Breiten da, dann eine, dann keine
//   verbinden  dieselbe Rechnung untereinander geschrieben: Stück für Stück abziehen. Dann dreistellig, dann ohne Bild
//   anwenden   10 Rechnungen: sechs mit zweistelligem, vier mit dreistelligem Ergebnis oder dreistelliger Zahl
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/schriftgeteilt.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const FRAGEN_ARTEN = ['summe', 'zehner', 'ganz'];
// Die Stücke einer Rechnung, vom größten an: [{ wert, produkt }]. 72 ÷ 3: [{20, 60}, {4, 12}]: 60 ÷ 3 = 20.
export function stuecke(a, b) {
  const q = a / b, aus = [];
  for (let stelle = 100; stelle >= 1; stelle /= 10) {
    const ziffer = Math.floor(q / stelle) % 10;
    if (q >= stelle) aus.push({ wert: ziffer * stelle, produkt: ziffer * stelle * b });
  }
  return aus;
}
// Muss getauscht werden? Ja, wenn das letzte Stück zehn oder mehr ist (72 ÷ 3: 12), nein bei 69 ÷ 3 (60 und 9).
export const tauscht = (a, b) => stuecke(a, b).at(-1).produkt >= 10;
// Zwei typische Fehler. Die Null vergessen: 72 ÷ 3 = 2 + 4 = 6. Jede Ziffer für sich geteilt und den Rest
// weggelassen: 7 ÷ 3 = 2, 2 ÷ 3 = 0, also 20.
export const ohneNull = (a, b) => String(a / b).split('').reduce((n, z) => n + Number(z), 0);
export const zifferFuerZiffer = (a, b) => Number(String(a).split('').map((z) => Math.floor(Number(z) / b)).join(''));

// ---------- Freies Spiel ----------
// Geteilt wird immer durch DURCH. Eine Lage ist das Ergebnis q von 11 bis 49, das nicht auf 0 endet. Die Knöpfe
// geben oder nehmen ein Stück: 30 (das Ergebnis wächst um 10) oder 3 (das Ergebnis wächst um 1).
export const DURCH = 3, ANFANG = 12, WERTE_FUER_WEITER = 5, SCHRITTE = [-10, 10, -1, 1];
export function aendere(q, schritt) {
  const neu = q + schritt;
  return neu < 11 || neu > 49 || neu % 10 === 0 || (Math.abs(schritt) === 1 && Math.floor(neu / 10) !== Math.floor(q / 10)) ? q : neu;
}
// Zählt diese Lage für „weiter“? Jede, in der getauscht werden muss.
export const zaehlt = (q) => tauscht(q * DURCH, DURCH);

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, a, b, wahl }: gefragt ist a ÷ b oder ein Stück davon.
//   bild    'feld' (ein Rechteck mit b Reihen, in Stücke geteilt, in jedem Stück steht seine Fläche) oder
//           'schrift' (untereinander: Stück für Stück wird abgezogen)
//   frage   'summe' (über jedem Stück steht seine Breite: Wie breit zusammen?), 'zehner' (die Breite des kleinen
//           Stücks steht da: Wie breit ist das große?) oder 'ganz' (keine Breite steht da)
export const loesung = (r) => (r.frage === 'zehner' ? stuecke(r.a, r.b).at(0).wert : r.a / r.b);
// Passt diese Rechnung? Sie geht ohne Rest auf, b ist 2 bis 9, das Ergebnis hat keine Null und liegt zwischen 12
// und 499, a ist höchstens 999. Einzelne Stücke fragt man nur bei zweistelligem Ergebnis.
export function passt(frage, a, b) {
  if (![a, b].every(Number.isInteger) || !FRAGEN_ARTEN.includes(frage) || b < 2 || b > 9 || a % b !== 0 || a > 999) return false;
  const q = a / b;
  return q >= 12 && q <= 499 && !String(q).includes('0') && (frage === 'ganz' || q <= 99);
}

// Drei Angebote: das richtige und typische Fehler: die Null vergessen, Ziffer für Ziffer geteilt, knapp daneben.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = r.frage === 'zehner' ? [q / 10, ...z.mische([q + 10, q - 10]), q + 20, q * 10]
    : r.frage === 'summe' ? [...z.mische([q + 10, q - 10]), q + 1, q - 1]
      : [ohneNull(r.a, r.b), zifferFuerZiffer(r.a, r.b), ...z.mische([q + 10, q - 10]), q + 1, q - 1];
  return dreiAngebote(z, q, typisch, { schritt: 10, min: 2, max: 999 });
}

// Das Beispiel, das die Hand stumm vormacht: 36 ÷ 3, über den Stücken 30 und 6 stehen ihre Breiten 10 und 2.
export const beispiel = () => ({ bild: 'feld', offen: true, eingabe: 'zahl', frage: 'summe', a: 36, b: 3, wahl: [11, 12, 22] });

export const schluessel = (r) => `${r.frage}|${r.a}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['36|3']);
  // Eine Rechnung, die noch nicht vorkam, mit dem Ergebnis aus [q0, q1] und b aus [b0, b1]. tausch: Es muss
  // getauscht werden (true), nicht (false) oder egal (null).
  const mit = (frage, [q0, q1], [b0, b1], tausch, rest) => {
    for (;;) {
      const b = z.zahl(b0, b1), a = z.zahl(q0, q1) * b;
      if (!passt(frage, a, b) || (tausch !== null && tauscht(a, b) !== tausch) || benutzt.has(`${a}|${b}`)) continue;
      benutzt.add(`${a}|${b}`);
      const r = { frage, a, b, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'schrift', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    const f = offen('feld');
    return [mit('summe', [13, 29], [2, 4], false, f), mit('summe', [13, 49], [3, 6], true, f), mit('zehner', [21, 69], [3, 7], true, f), mit('ganz', [13, 39], [3, 6], true, f), mit('ganz', [41, 99], [4, 9], true, f)];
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

// Die Antwort prüfen. Das Bild rechnet Stück für Stück vor.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld.
export function zeile(r) {
  if (r.frage === 'zehner') return [r.a, '÷', r.b, '=', null, '+', stuecke(r.a, r.b).at(1).wert];
  return [r.a, '÷', r.b, '=', null];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const t = String(text).split('|'), [frage] = t, [a, b] = t.slice(1).map(Number);
  if (t.length !== 3 || frage !== 'ganz' || !(passt(frage, a, b) || passtNull(a, b))) return null;
  return { frage, a, b, wahl: null, bild: 'schrift', offen: false, eingabe: 'tasten' };
}

// Eine Null im Ergebnis gibt es nur auf der letzten Stufe: 618 ÷ 6 = 103. Der typische Fehler lässt sie weg (13).
const passtNull = (a, b) => [a, b].every(Number.isInteger) && b >= 2 && b <= 9 && a % b === 0 && a <= 999 && a / b >= 102 && a / b <= 409 && (a / b) % 10 >= 2 && Math.floor(a / b / 10) % 10 === 0;
export function dazu(z) {
  const liste = [];
  for (let q = 102; q <= 409; q++) for (let b = 2; b <= 9; b++) if (passtNull(q * b, b)) liste.push(`ganz|${q * b}|${b}`);
  return z.mische(liste).slice(0, 10).map(ausSchluessel);
}
// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => String(r.a / r.b).includes('0') ? 2 : r.a / r.b < 100 ? 0 : 1;
