// Forest of Numbers, Ort „Waage“ (Entscheidung 26, docs/aufgaben.md).
// Die Idee: Eine Kiste versteckt eine Zahl. Die Waage steht gerade, wenn beide Seiten gleich schwer sind. Liegen
// links eine Kiste und 2 Steine und rechts 6 Steine, dann sind in der Kiste 4.
// Die vier Phasen, nur als Logik:
//   spielen    rechts Steine auflegen, bis die Waage gerade steht. Dann geht die Kiste auf.
//   entdecken  die Waage steht gerade: ☐ + 2 = 6, dann zwei gleiche Kisten: ☐ + ☐ = 8 und ☐ + ☐ + 1 = 9
//   verbinden  dasselbe als zwei gleich lange Streifen, dann ohne Bild
//   anwenden   10 Rechnungen: ☐ + 3 = 9 und ☐ + ☐ + 2 = 12
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/waage.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Freies Spiel: drei Waagen nacheinander. x Steine sind in der Kiste, b liegen daneben.
export const RUNDEN = [{ x: 4, b: 2 }, { x: 6, b: 1 }, { x: 3, b: 5 }];
export const RECHTS_MAX = 12;
export const aendere = (rechts, schritt) => Math.max(0, Math.min(RECHTS_MAX, rechts + schritt));
// Wie stark die Waage sich neigt: unter 0 ist links leichter, über 0 ist links schwerer. Höchstens 4 Stufen.
export const neigung = (links, rechts) => Math.max(-4, Math.min(4, links - rechts));

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, k, x, b, wahl }: k gleiche Kisten mit je x und b Steine sind zusammen c.
//   bild    'waage' oder 'balken' (zwei gleich lange Streifen)
export const summe = (r) => r.k * r.x + r.b;
// Was links liegt, wenn in jeder Kiste a ist
export const gewicht = (r, a) => r.k * a + r.b;
export const loesung = (r) => r.x;

// Drei Angebote: das richtige und typische Fehler: alle Steine rechts genommen, die Steine daneben nicht
// weggenommen, bei zwei Kisten nicht geteilt.
function angebote(z, r) {
  const q = r.x, c = summe(r);
  const typisch = r.k === 1 ? [c, c + r.b] : [c - r.b, c];
  return dreiAngebote(z, q, typisch);
}

// Das Beispiel, das die Hand stumm vormacht: eine Kiste und 2 Steine wiegen so viel wie 5 Steine.
export const beispiel = () => ({ bild: 'waage', offen: true, eingabe: 'zahl', k: 1, x: 3, b: 2, wahl: [5, 3, 4] });

export const schluessel = (r) => `${r.k}|${r.x}|${r.b}`;

// Welche Zahlen passen: eine Kiste bis 8 und zusammen höchstens 12, zwei Kisten bis je 5 und zusammen höchstens 14,
// drei Kisten bis je 4 und zusammen höchstens 16
export const passt = (k, x, b) => Number.isInteger(x) && Number.isInteger(b) && b >= 0 && b <= 5
  && (k === 1 ? x >= 1 && x <= 8 && b >= 1 && x + b <= 12 : k === 2 && x >= 1 && x <= 5 && 2 * x + b <= 14 || (k === 3 && x >= 2 && x <= 4 && b >= 1 && 3 * x + b <= 16));

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['1|3|2']);
  // k Kisten. klein: nahe Zahlen für den Anfang. ohne: Neben den Kisten liegt nichts.
  const zahlen = (k, { klein = false, ohne = false } = {}) => {
    for (let versuch = 0; ; versuch++) {
      const x = z.zahl(2, klein ? 4 : k === 1 ? 8 : 5), b = ohne ? 0 : z.zahl(1, klein ? 3 : 5);
      if (!passt(k, x, b) || (versuch < 500 && benutzt.has(`${k}|${x}|${b}`))) continue;
      benutzt.add(`${k}|${x}|${b}`);
      return { k, x, b };
    }
  };
  const mit = (k, art, rest) => {
    const r = { ...zahlen(k, art), wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'waage', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [mit(1, { klein: true }, offen('waage')), mit(1, {}, offen('waage')), mit(1, {}, offen('waage')), mit(2, { ohne: true }, offen('waage')), mit(2, {}, offen('waage'))];
  }
  if (phase === 'verbinden') {
    return [mit(1, {}, offen('balken')), mit(2, { ohne: true }, offen('balken')), mit(2, {}, offen('waage')), mit(2, {}, offen('balken')), mit(1, {}, zu), mit(2, {}, zu)];
  }
  if (phase === 'anwenden') return z.mische([1, 1, 1, 1, 1, 2, 2, 2, 2, 2]).map((k) => mit(k, {}, zu));
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild legt die Antwort in die Kiste, und die Waage neigt sich.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === raetsel.x, antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld. Zwei Felder bekommen dieselbe Zahl.
export function zeile(r) {
  const kisten = Array.from({ length: r.k }, (_, i) => (i ? ['+', null] : [null])).flat();
  return [...kisten, ...(r.b ? ['+', r.b] : []), '=', summe(r)];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [k, x, b] = String(text).split('|').map(Number);
  if (!passt(k, x, b) || b < 1 || x < 2) return null;
  return { k, x, b, wahl: null, bild: 'waage', offen: false, eingabe: 'tasten' };
}

// Drei Kisten gibt es nur auf der letzten Stufe: ☐ + ☐ + ☐ + 2 = 11
export function dazu(z) {
  const liste = [];
  for (let x = 2; x <= 4; x++) for (let b = 1; b <= 5; b++) if (passt(3, x, b)) liste.push(ausSchluessel(`3|${x}|${b}`));
  return z.mische(liste);
}
// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.k - 1;
