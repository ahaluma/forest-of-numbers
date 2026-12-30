// Forest of Numbers, Ort „Die Kraft der Fünf“ (Entscheidung 42, docs/aufgaben.md).
// Die Idee: Die Zahlen von 6 bis 10 sind „fünf und noch etwas“: 7 ist 5 und 2. Wer die Fünf auf einen Blick sieht,
// muss nicht mehr einzeln zählen und rechnet mit ihr: 5 + 3 = 8, 8 − 5 = 3.
// Die vier Phasen, nur als Logik:
//   spielen    Perlen an der Kette schieben: fünf blaue, fünf gelbe. Oben steht 7 = 5 + 2
//   entdecken  die Perlen auf einen Blick: ☐, dann 5 + 2 = ☐ und 5 + ☐ = 7
//   verbinden  dasselbe mit zwei Würfeln, dann wegnehmen (7 − 5 = ☐, 7 − ☐ = 5), dann ohne Bild
//   anwenden   10 Rechnungen mit der Fünf, plus und minus gemischt
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/fuenf.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const FUENF = 5, MAX = 10;
// Der Teil über der Fünf: bei 7 die 2
export const rest = (n) => n - FUENF;

// ---------- Freies Spiel ----------
export const ANFANG = 3;
export const aendere = (n, schritt) => Math.max(0, Math.min(MAX, n + schritt));
// Zählt diese Zahl für „weiter“? Zu entdecken sind die fünf Zahlen über der Fünf.
export const zaehlt = (n) => n > FUENF;
export const ZAHLEN_FUER_WEITER = 5;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, n, wahl }: n ist die ganze Zahl, von 6 bis 10 (bei 'anzahl' auch 5).
//   bild    'perlen' (die Kette: n Perlen sind nach links geschoben, erst fünf blaue, dann gelbe) oder
//           'wuerfel' (zwei Würfel: einer zeigt die Fünf, der andere den Rest)
//   frage   'anzahl' (☐), 'summe' (5 + 2 = ☐), 'teil' (5 + ☐ = 7), 'weg' (7 − 5 = ☐) oder 'bleibt' (7 − ☐ = 5)
export const FRAGEN_ARTEN = ['summe', 'teil', 'weg', 'bleibt'];
export const loesung = (r) => (r.frage === 'anzahl' || r.frage === 'summe' ? r.n : rest(r.n));
export const passt = (frage, n) => Number.isInteger(n) && n <= MAX && (frage === 'anzahl' ? n >= FUENF : FRAGEN_ARTEN.includes(frage) && n > FUENF);

// Drei Angebote: das richtige und typische Fehler: nur den Rest genannt statt der ganzen Zahl (oder umgekehrt), die
// Fünf selbst, um eins verzählt.
function angebote(z, r) {
  const q = loesung(r), k = rest(r.n);
  const typisch = r.frage === 'anzahl' ? [...z.mische([q + 1, q - 1]), k]
    : r.frage === 'summe' ? [k, ...z.mische([q + 1, q - 1]), FUENF]
      : [r.n, ...z.mische([q + 1, q - 1]), FUENF];
  return dreiAngebote(z, q, typisch, { max: MAX + 1 });
}

// Das Beispiel, das die Hand stumm vormacht: Fünf Perlen sind geschoben.
export const beispiel = () => ({ bild: 'perlen', offen: true, eingabe: 'zahl', frage: 'anzahl', n: 5, wahl: [4, 5, 6] });

export const schluessel = (r) => `${r.frage}|${r.n}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set();
  // Eine Zahl über der Fünf, die in dieser Runde noch nicht vorkam. aus: die erlaubten Zahlen.
  const mit = (frage, aus, rest_) => {
    const frei = aus.filter((n) => !benutzt.has(n)), n = z.wahl(frei.length ? frei : aus);
    benutzt.add(n);
    const r = { n, frage, wahl: null, ...rest_ };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'perlen', offen: false, eingabe: 'tasten' };
  const NAH = [6, 7], ALLE = [6, 7, 8, 9, 10], WEIT = [8, 9, 10];
  if (phase === 'entdecken') {
    return [mit('anzahl', NAH, offen('perlen')), mit('anzahl', WEIT, offen('perlen')), mit('summe', ALLE, offen('perlen')),
      mit('summe', ALLE, offen('perlen')), mit('teil', ALLE, offen('perlen'))];
  }
  if (phase === 'verbinden') {
    const erste = [mit('summe', ALLE, offen('wuerfel')), mit('teil', ALLE, offen('wuerfel')), mit('weg', ALLE, offen('perlen')), mit('bleibt', ALLE, offen('perlen'))];
    // Ohne Bild dieselben Fragen noch einmal, aber mit anderen Zahlen als eben
    benutzt.clear();
    const ohne = (n) => ALLE.filter((x) => x !== n);
    return [...erste, mit('summe', ohne(erste.at(0).n), zu), mit('weg', ohne(erste.at(2).n), zu)];
  }
  if (phase === 'anwenden') {
    // Zwanzig Rechnungen gibt es: vier Fragen mal fünf Zahlen. Zehn davon, von jeder Frage mindestens zwei.
    const alle = FRAGEN_ARTEN.flatMap((frage) => z.mische(ALLE).map((n) => ({ n, frage, wahl: null, ...zu })));
    const fest = FRAGEN_ARTEN.flatMap((frage) => alle.filter((r) => r.frage === frage).slice(0, 2));
    const dazu = z.mische(alle.filter((r) => !fest.includes(r))).slice(0, 2);
    return z.mische([...fest, ...dazu]);
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zeigt die Fünf und den Rest mit ihren Zahlen.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld.
export function zeile(r) {
  const k = rest(r.n);
  if (r.frage === 'anzahl') return [null];
  if (r.frage === 'summe') return [FUENF, '+', k, '=', null];
  if (r.frage === 'teil') return [FUENF, '+', null, '=', r.n];
  if (r.frage === 'weg') return [r.n, '−', FUENF, '=', null];
  return [r.n, '−', null, '=', FUENF];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const teile = String(text).split('|'), [frage] = teile, n = Number(teile.at(1));
  if (teile.length !== 2 || !FRAGEN_ARTEN.includes(frage) || !passt(frage, n)) return null;
  return { n, frage, wahl: null, bild: 'perlen', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => ['summe', 'teil'].includes(r.frage) ? 0 : 1;
