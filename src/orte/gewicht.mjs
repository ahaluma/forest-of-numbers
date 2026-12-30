// Forest of Numbers, Ort „Liter und Kilogramm“ (Entscheidung 77, docs/aufgaben.md).
// Die Idee: Tausend kleine sind ein großes. 1 ℓ = 1000 mℓ und genauso 1 kg = 1000 g.
// Die vier Phasen, nur als Logik:
//   spielen    Krüge füllen, bei 1000 mℓ ist einer voll
//   entdecken  Krüge mit einer Leiter: ablesen, zusammenfassen, bis zum Liter ergänzen
//   verbinden  dasselbe mit Gewichten auf der Waage, dann ohne Bild
//   anwenden   10 Rechnungen, Liter und Kilogramm gemischt
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/gewicht.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// ℓ statt l: Der kleine Buchstabe sieht aus wie eine 1.
export const KLEIN = { ℓ: 'mℓ', kg: 'g' };
export const FRAGEN_ARTEN = ['klein', 'gross', 'voll'];

// ---------- Freies Spiel ----------
export const ANFANG = 800;
export const SPIEL_MAX = 2900;
export const WERTE_FUER_WEITER = 5;
export const aendere = (ml, schritt) => (ml + schritt < 0 || ml + schritt > SPIEL_MAX ? ml : ml + schritt);
// Zählt diese Menge für „weiter“? Ein voller Krug und noch etwas.
export const zaehlt = (ml) => ml > 1000 && ml % 1000 !== 0;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, einheit, frage, a, b, wahl }: a Liter und b Milliliter, oder kg und g
//   bild    'krug' (Liter) oder 'waage' (Kilogramm)
//   frage   'klein' (1 ℓ 300 mℓ = ☐ mℓ), 'gross' (1300 mℓ = 1 ℓ ☐ mℓ) oder 'voll' (300 mℓ + ☐ mℓ = 1 ℓ)
export const loesung = (r) => (r.frage === 'klein' ? 1000 * r.a + r.b : r.frage === 'gross' ? r.b : 1000 - r.b);
export function passt({ einheit, frage, a, b }) {
  if (!KLEIN[einheit] || !FRAGEN_ARTEN.includes(frage) || !Number.isInteger(a) || !Number.isInteger(b) || b < 50 || b > 950 || b % 50) return false;
  return frage === 'voll' ? a === 0 && b !== 500 : a === 1 || a === 2;
}

// Drei Angebote: das richtige und typische Fehler: mit 100 statt 1000 gerechnet (wie bei Metern), die Zahlen nur
// hintereinander geschrieben oder addiert, beim Ergänzen einen Hunderter daneben.
function angebote(z, r) {
  const q = loesung(r);
  return dreiAngebote(z, q, r.frage === 'klein' ? [100 * r.a + r.b, 10000 * r.a + r.b, q + 1000, r.a + r.b] : r.frage === 'gross' ? [1000 - r.b, r.b / 10, r.b + 100, r.b - 100, 1000 * r.a + r.b] : [q + 100, r.b, q - 100], { schritt: 100, min: 5, max: 9999 });
}

// Das Beispiel, das die Hand stumm vormacht: 1200 mℓ sind 1 ℓ und 200 mℓ.
export const beispiel = () => ({ bild: 'krug', offen: true, eingabe: 'zahl', einheit: 'ℓ', frage: 'gross', a: 1, b: 200, wahl: [100, 200, 800] });

export const schluessel = (r) => `${r.einheit}|${r.frage}|${r.a}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set([200]);
  // schritt: 100 (nur Hunderter) oder 50. Jedes b kommt in einer Runde nur einmal vor.
  const mit = (einheit, frage, a, schritt, rest) => {
    for (;;) {
      const b = z.zahl(1, 1000 / schritt - 1) * schritt, x = { einheit, frage, a: frage === 'voll' ? 0 : a, b };
      if (!passt(x) || benutzt.has(b)) continue;
      benutzt.add(b);
      const r = { ...x, bild: einheit === 'ℓ' ? 'krug' : 'waage', wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = { offen: true, eingabe: 'zahl' }, zu = { offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') return [mit('ℓ', 'gross', 1, 100, offen), mit('ℓ', 'klein', 1, 100, offen), mit('ℓ', 'voll', 0, 100, offen), mit('ℓ', 'klein', 2, 100, offen), mit('ℓ', 'gross', 2, 100, offen)];
  if (phase === 'verbinden') return [mit('kg', 'klein', 1, 100, offen), mit('kg', 'voll', 0, 100, offen), mit('kg', 'gross', 1, 100, offen), mit('kg', 'klein', 2, 100, offen), mit('ℓ', 'klein', 1, 100, zu), mit('kg', 'voll', 0, 100, zu)];
  if (phase === 'anwenden') {
    benutzt.clear();
    const einheiten = z.mische(['ℓ', 'ℓ', 'ℓ', 'ℓ', 'ℓ', 'kg', 'kg', 'kg', 'kg', 'kg']);
    return z.mische(['klein', 'klein', 'klein', 'klein', 'gross', 'gross', 'gross', 'voll', 'voll', 'voll']).map((frage, i) => mit(einheiten.at(i), frage, z.zahl(1, 2), 50, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild füllt so viel ein oder legt so viel auf die Waage, wie die Antwort sagt.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile, null ist das Feld.
export function zeile(r) {
  const e = r.einheit, k = KLEIN[e];
  if (r.frage === 'klein') return [r.a, e, r.b, k, '=', null, k];
  if (r.frage === 'gross') return [1000 * r.a + r.b, k, '=', r.a, e, null, k];
  return [r.b, k, '+', null, k, '=', 1, e];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [einheit, frage, a, b, ...mehr] = String(text).split('|'), x = { einheit, frage, a: Number(a), b: Number(b) };
  if (mehr.length || !passt(x)) return null;
  return { ...x, bild: einheit === 'ℓ' ? 'krug' : 'waage', wahl: null, offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => FRAGEN_ARTEN.indexOf(r.frage);
