// Forest of Numbers, Ort „Im Hunderterfeld“ (Entscheidung 16, docs/aufgaben.md).
// Die Idee: Im Hunderterfeld ist ein Schritt zur Seite einer mehr oder weniger, ein Schritt nach unten oder oben
// zehn mehr oder weniger. Bei plus 10 ändert sich nur der Zehner.
// Die vier Phasen, nur als Logik:
//   spielen    mit vier Knöpfen (+1, −1, +10, −10) durch das Feld zu fünf Zielen gehen
//   entdecken  ein Schritt im Feld: 25 + 1 = ☐, 25 + 10 = ☐, auch zurück
//   verbinden  mehrere Zehnerschritte (34 + 20 = ☐), dann als Stangen und Würfel, dann ohne Bild
//   anwenden   10 Rechnungen: 47 + 10, 63 − 20, 28 + 30
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/hundert.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const MAX = 100;
// Freies Spiel: Start und die fünf Ziele nacheinander. Jedes Ziel braucht Einer- und Zehnerschritte.
export const START = 1;
export const ZIELE = [3, 23, 26, 56, 52];
export const SCHRITTE = [1, -1, 10, -10];

// Ein Schritt im Feld. Er gilt nicht, wenn er aus dem Feld oder über den Rand der Zeile führt.
export function geh(pos, d) {
  const neu = pos + d;
  if (neu < 1 || neu > MAX) return pos;
  if (Math.abs(d) === 1 && Math.floor((neu - 1) / 10) !== Math.floor((pos - 1) / 10)) return pos;
  return neu;
}

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, n, d, wahl }
//   bild   'feld' (das Hunderterfeld) oder 'stangen' (Zehnerstangen und einzelne Würfel)
//   n, d   Start und Schritt mit Vorzeichen: 25 und −10 heißt 25 − 10. Gesucht ist immer n + d.
export const loesung = (r) => r.n + r.d;

// Drei Angebote: das richtige, der Schritt in der falschen Größe (1 statt 10 oder umgekehrt) und die falsche Richtung.
function angebote(z, r) {
  const q = loesung(r), gross = Math.abs(r.d), zeichen = Math.sign(r.d);
  const andere = gross === 1 ? r.n + zeichen * 10 : r.n + zeichen * (gross / 10);
  return dreiAngebote(z, q, [andere, r.n - r.d, q + zeichen * 10, q - zeichen], { max: MAX, passt: (x) => x !== r.n });
}

// Das Beispiel, das die Hand stumm vormacht: von der 25 einen Schritt nach rechts.
export const beispiel = () => ({ bild: 'feld', offen: true, eingabe: 'zahl', n: 25, d: 1, wahl: [35, 26, 24] });

export const schluessel = (r) => `${r.n}|${r.d}`;
// Passt der Start zum Schritt? Er liegt nicht am Rand der Zeile und nicht auf einem vollen Zehner, das Ergebnis im Feld.
const passt = (n, d) => n % 10 >= 2 && n % 10 <= 9 && n + d >= 1 && n + d <= 99 && n >= 11 && n <= 89;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set([25]);
  // Ein Start, der zum Schritt passt und in dieser Runde noch nicht vorkam. grenze: Stangen brauchen kleine Zahlen.
  const start = (d, grenze = 89) => {
    for (;;) { const n = z.zahl(11, grenze); if (passt(n, d) && !benutzt.has(n)) { benutzt.add(n); return n; } }
  };
  const mit = (d, rest, grenze) => {
    const r = { n: start(d, grenze), d, wahl: null, ...rest };
    return r.eingabe === 'zahl' ? { ...r, wahl: angebote(z, r) } : r;
  };
  if (phase === 'entdecken') {
    return [1, 10, -1, 10, -10].map((d) => mit(d, { bild: 'feld', offen: true, eingabe: 'zahl' }));
  }
  if (phase === 'verbinden') {
    return [
      mit(z.wahl([20, 30]), { bild: 'feld', offen: true, eingabe: 'zahl' }),
      mit(z.wahl([-20, -30]), { bild: 'feld', offen: true, eingabe: 'zahl' }),
      mit(10, { bild: 'stangen', offen: true, eingabe: 'zahl' }, 59),
      mit(z.wahl([-10, -20]), { bild: 'stangen', offen: true, eingabe: 'zahl' }, 69),
      mit(10, { bild: 'stangen', offen: false, eingabe: 'tasten' }, 59),
      mit(-10, { bild: 'stangen', offen: false, eingabe: 'tasten' }, 69),
    ];
  }
  if (phase === 'anwenden') {
    return z.mische([10, 10, 10, -10, -10, -10, 20, 30, -20, -30]).map((d) => mit(d, { bild: 'stangen', offen: false, eingabe: 'tasten' }, 69));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zeigt die Antwort an ihrer Stelle im Feld (imFeld) oder als Zahl bei den Stangen.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0, imFeld: gueltig && a >= 1 && a <= MAX };
}

// Die Rechnung als Teile für die Zeile
export const zeile = (r) => [r.n, r.d > 0 ? '+' : '−', Math.abs(r.d), '=', null];

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [x, y] = String(text).split('|'), n = Number(x), d = Number(y);
  if (!Number.isInteger(n) || ![10, 20, 30, -10, -20, -30].includes(d) || !passt(n, d) || n > 69) return null;
  return { n, d, wahl: null, bild: 'stangen', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => Math.abs(r.d) === 10 ? 0 : 1;
