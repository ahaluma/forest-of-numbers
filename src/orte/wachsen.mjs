// Forest of Numbers, Ort „Wachsende Folgen“ (Entscheidung 69, docs/aufgaben.md).
// Die Idee: Der Schritt einer Folge kann sich selbst nach einer Regel ändern. Er wächst jedes Mal um gleich viel
// (1, 2, 4, 7: erst +1, dann +2, dann +3), oder jede Zahl ist das Doppelte oder die Hälfte der vorigen (1, 2, 4, 8).
// Die vier Phasen, nur als Logik:
//   spielen    eine Treppe bauen: den ersten Schritt ändern und wie stark er wächst
//   entdecken  die Treppe: Was an jedem Turm neu ist, ist gelb
//   verbinden  Sprünge am Zahlenstrahl, die immer weiter werden, dann ohne Bild
//   anwenden   10 Folgen: sechs mit wachsendem Schritt, vier mit Verdoppeln oder Halbieren
// Gezeichnet wird in app/orte/wachsen.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const LAENGE = 5;
export const ARTEN = ['plus', 'mal', 'halb'], FRAGEN_ARTEN = ['weiter', 'luecke'];
// Die fünf Zahlen. plus: Der erste Schritt ist d, jeder weitere um e größer. mal: immer das Doppelte. halb: die Hälfte.
export const folge = (r) => Array.from({ length: LAENGE }, (_, i) => (r.art === 'plus' ? r.a + i * r.d + (r.e * i * (i - 1)) / 2 : r.art === 'mal' ? r.a * 2 ** i : r.a / 2 ** i));
export const schritte = (r) => folge(r).slice(1).map((n, i) => n - folge(r)[i]);
export function passt(r) {
  if (!ARTEN.includes(r.art) || ![r.a, r.d, r.e].every(Number.isInteger)) return false;
  if (r.art === 'plus' ? r.d < 1 || r.d > 5 || r.e < 1 || r.e > 2 : r.d !== 0 || r.e !== 0) return false;
  return folge(r).every((n) => Number.isInteger(n) && n >= 1 && n <= 99);
}
export const fehlt = (r) => (r.frage === 'weiter' ? 4 : 3);
export const loesung = (r) => folge(r)[fehlt(r)];

// ---------- Freies Spiel ----------
export const ANFANG = { art: 'plus', a: 1, d: 1, e: 0 };
export const D_MAX = 3, E_MAX = 2, WERTE_FUER_WEITER = 5;
// was: 'd' (der erste Schritt) oder 'e' (um so viel wächst der Schritt)
export function aendere(lage, was, schritt) {
  const neu = { ...lage, [was]: lage[was] + schritt };
  return neu.d < 1 || neu.d > D_MAX || neu.e < 0 || neu.e > E_MAX ? lage : neu;
}
export const zaehlt = (lage) => lage.e > 0;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, art, a, d, e, wahl }
//   bild    'treppe' (fünf Türme, was neu dazukommt ist gelb) oder 'strahl' (Sprünge am Zahlenstrahl)
//   frage   'weiter' (die fünfte Zahl fehlt) oder 'luecke' (die vierte)
export const schluessel = (r) => `${r.frage}|${r.art}|${r.a}|${r.d}|${r.e}`;

// Typische Fehler: den letzten Schritt noch einmal gehen, nur eins weiterzählen
function angebote(z, r) {
  const t = folge(r), i = fehlt(r), L = t[i], vor = t[i - 1], s = Math.sign(L - vor);
  return dreiAngebote(z, L, [vor + (vor - t[i - 2]), vor + s, L + s, L - s, L + 2 * s], { passt: (x) => !t.includes(x) });
}

// Das Beispiel, das die Hand stumm vormacht: 1, 2, 4, 7 und dann 11.
export const beispiel = () => ({ bild: 'treppe', offen: true, eingabe: 'zahl', frage: 'weiter', art: 'plus', a: 1, d: 1, e: 1, wahl: [10, 11, 8] });

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['plus|1|1|1']);
  const mit = (frage, art, rest, { a = [1, 20], d = [1, 4], e = [1, 2], max = 99 } = {}) => {
    for (;;) {
      const r = { art, a: art === 'halb' ? 16 * z.zahl(1, 6) : art === 'mal' ? z.zahl(...a.map((x) => Math.min(x, 6))) : z.zahl(...a), d: art === 'plus' ? z.zahl(...d) : 0, e: art === 'plus' ? z.zahl(...e) : 0, frage, wahl: null, ...rest };
      const k = `${art}|${r.a}|${r.d}|${r.e}`;
      if (benutzt.has(k) || !passt(r) || Math.max(...folge(r)) > max) continue;
      benutzt.add(k);
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'strahl', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    const klein = { a: [1, 5], d: [1, 2], e: [1, 1], max: 20 };
    return [mit('weiter', 'plus', offen('treppe'), klein), mit('weiter', 'mal', offen('treppe'), { a: [1, 1] }), mit('luecke', 'plus', offen('treppe'), klein),
      mit('weiter', 'plus', offen('treppe'), { a: [1, 5], d: [1, 2], e: [2, 2], max: 25 }), mit('luecke', 'mal', offen('treppe'), { a: [2, 2] })];
  }
  benutzt.clear();
  if (phase === 'verbinden') {
    return [mit('weiter', 'plus', offen('strahl'), { d: [2, 4] }), mit('weiter', 'mal', offen('strahl'), { a: [3, 5] }), mit('luecke', 'plus', offen('strahl'), { a: [10, 40], d: [2, 5], e: [1, 2] }),
      mit('weiter', 'halb', offen('strahl')), mit('weiter', 'plus', zu), mit('luecke', 'mal', zu, { a: [1, 6] })];
  }
  if (phase === 'anwenden') {
    // Der Schritt wächst nur um 1 oder 2, wie im freien Spiel: Sonst rät das Kind, statt die Regel zu sehen.
    const weit = { a: [1, 40], d: [1, 5], e: [1, 2] };
    return z.mische([mit('weiter', 'plus', zu), mit('weiter', 'plus', zu), mit('weiter', 'plus', zu, weit), mit('weiter', 'plus', zu, weit), mit('luecke', 'plus', zu), mit('luecke', 'plus', zu, weit),
      mit('weiter', 'mal', zu, { a: [1, 6] }), mit('weiter', 'mal', zu, { a: [1, 6] }), mit('luecke', 'mal', zu, { a: [1, 6] }), mit('weiter', 'halb', zu)]);
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

export function pruefe(r, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(r), antwort: gueltig ? a : 0 };
}

// Die Zeile: fünf Zahlen mit Pfeilen. null ist das Feld.
export const zeile = (r) => folge(r).flatMap((n, i) => [...(i ? ['→'] : []), i === fehlt(r) ? null : n]);

export function ausSchluessel(text) {
  const [frage, art, ...zahlen] = String(text).split('|'), [a, d, e] = zahlen.map(Number);
  const r = { art, a, d, e, frage, wahl: null, bild: 'strahl', offen: false, eingabe: 'tasten' };
  return zahlen.length === 3 && FRAGEN_ARTEN.includes(frage) && passt(r) ? r : null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'luecke' ? 2 : r.art === 'plus' ? 0 : 1;
