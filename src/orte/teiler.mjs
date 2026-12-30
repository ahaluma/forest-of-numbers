// Forest of Numbers, Ort „Teiler und Primzahlen“ (Entscheidung 79, docs/aufgaben.md).
// Die Idee: Die Teiler einer Zahl sind die Seiten aller Rechtecke, die man aus ihr legen kann. 12 geht als 1 × 12,
// 2 × 6 und 3 × 4. Eine Primzahl geht nur als eine einzige Reihe.
// Die vier Phasen, nur als Logik:
//   spielen    eine Zahl ändern und alle ihre Rechtecke sehen
//   entdecken  Rechtecke: den fehlenden Teiler finden, dann die Primzahl unter drei Zahlen
//   verbinden  die Teiler in einer Reihe, Bögen verbinden die Paare, dann ohne Bild
//   anwenden   10 Aufgaben: sieben Mal ein fehlender Teiler, drei Mal die Primzahl
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/teiler.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const teilerVon = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((t) => n % t === 0);
export const paare = (n) => teilerVon(n).filter((t) => t * t <= n).map((t) => [t, n / t]);
export const istPrim = (n) => teilerVon(n).length === 2;
// Zahlen mit mindestens vier Teilern, aber höchstens acht, damit die Reihe auf das Handy passt
export const ZAHLEN = [6, 8, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 26, 27, 28, 30, 32];
export const PRIM_MAX = 31;
export const PRIMZAHLEN = Array.from({ length: PRIM_MAX }, (_, i) => i + 1).filter((n) => n >= 5 && istPrim(n));

// ---------- Freies Spiel ----------
export const SPIEL = [2, 30];
export const ANFANG = 4;
export const WERTE_FUER_WEITER = 5;
export const aendere = (n, schritt) => (n + schritt < SPIEL[0] || n + schritt > SPIEL[1] ? n : n + schritt);
// Zählt diese Zahl für „weiter“? Zu entdecken sind Primzahlen: Zahlen mit nur einer Reihe.
export const zaehlt = istPrim;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, n, t, wahl }
//   bild    'felder' (Rechtecke) oder 'bogen' (Teiler in einer Reihe)
//   frage   'luecke' (12 → 1 2 3 ☐ 6 12, t ist der fehlende Teiler) oder 'prim' (☐ → 1 ☐: Welche der drei Zahlen hat
//           nur 1 und sich selbst? n ist die Primzahl, t ist 0)
export const loesung = (r) => (r.frage === 'prim' ? r.n : r.t);
export const passt = (n, t) => ZAHLEN.includes(n) && t > 1 && t < n && n % t === 0;

// Drei Angebote. Lücke: Zahlen in der Nähe, die nicht aufgehen. Primzahl: ungerade Zahlen, die wie eine aussehen.
// Keine ist ein Vielfaches der Primzahl, sonst stünde die Lösung an ihrem Rechteck.
function angebote(z, r) {
  if (r.frage === 'luecke') return dreiAngebote(z, r.t, [r.t + 1, r.t - 1, r.t + 2, r.t - 2], { min: 2, max: r.n - 1, passt: (x) => r.n % x !== 0 });
  const falle = z.mische([9, 15, 21, 25, 27, 33, 35]).sort((a, b) => Math.abs(a - r.n) - Math.abs(b - r.n));
  return dreiAngebote(z, r.n, falle, { min: 4, max: 36, passt: (x) => !istPrim(x) && x % r.n !== 0 });
}

// Das Beispiel, das die Hand stumm vormacht: 6 geht als 1 × 6 und 2 × 3.
export const beispiel = () => ({ bild: 'felder', offen: true, eingabe: 'zahl', frage: 'luecke', n: 6, t: 3, wahl: [3, 4, 5] });

export const schluessel = (r) => (r.frage === 'prim' ? `prim|${r.wahl.join('|')}` : `luecke|${r.n}|${r.t}`);

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set([6]);
  const luecke = (von, bis, rest) => {
    const n = z.wahl(ZAHLEN.filter((x) => x >= von && x <= bis && !benutzt.has(x)));
    benutzt.add(n);
    // Eine Quadratzahl hat in der Mitte einen Teiler ohne Partner. Er ist nicht gefragt.
    const r = { frage: 'luecke', n, t: z.wahl(teilerVon(n).filter((t) => passt(n, t) && t * t !== n)), wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const prim = (bis, offen) => {
    const n = z.wahl(PRIMZAHLEN.filter((x) => x <= bis && !benutzt.has(x)));
    benutzt.add(n);
    const r = { frage: 'prim', n, t: 0, wahl: null, bild: 'felder', offen, eingabe: 'zahl' };
    return { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'felder', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') return [luecke(8, 14, offen('felder')), luecke(12, 20, offen('felder')), prim(13, true), luecke(16, 24, offen('felder')), prim(23, true)];
  if (phase === 'verbinden') return [luecke(8, 15, offen('bogen')), luecke(12, 24, offen('bogen')), prim(29, true), luecke(20, 32, offen('bogen')), luecke(8, 16, zu), luecke(12, 24, zu)];
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische([...Array.from({ length: 7 }, () => luecke(8, 32, zu)), ...Array.from({ length: 3 }, () => prim(PRIM_MAX, false))]);
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild legt die Zahl in Reihen, die so lang sind wie die Antwort.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile, null ist das Feld. Bei 'prim' gibt es zwei Felder mit derselben Zahl.
export const zeile = (r) => (r.frage === 'prim' ? [null, '→', 1, null] : [r.n, '→', ...teilerVon(r.n).map((t) => (t === r.t ? null : t))]);

// Eine Aufgabe wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, ...rest] = String(text).split('|'), zahlen = rest.map(Number);
  if (!zahlen.every(Number.isInteger)) return null;
  if (frage === 'luecke' && zahlen.length === 2 && passt(...zahlen)) return { frage, n: zahlen[0], t: zahlen[1], wahl: null, bild: 'felder', offen: false, eingabe: 'tasten' };
  if (frage !== 'prim' || zahlen.length !== 3 || new Set(zahlen).size !== 3 || zahlen.some((x) => x < 2 || x > 36) || zahlen.filter(istPrim).length !== 1) return null;
  return { frage, n: zahlen.find(istPrim), t: 0, wahl: zahlen, bild: 'felder', offen: false, eingabe: 'zahl' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'prim' ? 2 : r.n <= 20 ? 0 : 1;
