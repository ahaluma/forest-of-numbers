// Forest of Numbers, Ort „Säulen ablesen“ (Entscheidung 70, docs/aufgaben.md).
// Die Idee: In einem Säulendiagramm ist die Höhe einer Säule eine Zahl. Die Leiter am Rand sagt, wie viel ein
// Strich zählt: 1, 2, 5 oder 10. So kann man ablesen, wiederfinden und zusammenzählen.
// Die vier Phasen, nur als Logik:
//   spielen    drei Säulen aus Dingen wachsen lassen, oben zählen die Zahlen mit
//   entdecken  gestapelte Dinge: Wie viele sind es? Wovon gibt es 8? Wie viele sind es zusammen?
//   verbinden  glatte Säulen mit einer Leiter in Zweier-, Fünfer- und Zehnerschritten
//   anwenden   10 Fragen an je ein eigenes Diagramm
// Das Diagramm ist hier die Aufgabe selbst und bleibt auch im Anwenden zu sehen. Das Auge öffnet Hilfslinien.
// Gezeichnet wird in app/orte/balken.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Vier Dinge aus dem Wald. Gezeichnet werden sie in app/formen.mjs, hier steht nur, wie sie heißen.
export const NAMEN = ['🍎', '🍃', '🌰', '🌼'], DINGE = NAMEN.length;
export const LEITERN = [1, 2, 5, 10], FRAGEN_ARTEN = ['wert', 'finde', 'summe'];
// So viele Striche hat die Leiter
export const STRICHE = 6;
export const oben = (r) => r.leiter * STRICHE;
// Eine Säule darf auch genau zwischen zwei Strichen enden, wo die Hälfte eine ganze Zahl ist.
export const halbe = (leiter) => (leiter % 2 === 0 ? leiter / 2 : leiter);

export function loesung(r) {
  const x = r.w[r.i], y = r.w[r.j];
  return r.frage === 'finde' ? NAMEN[r.i] : r.frage === 'wert' ? x : x + y;
}
export function passt(r) {
  if (!LEITERN.includes(r.leiter) || !FRAGEN_ARTEN.includes(r.frage) || r.w.length !== DINGE) return false;
  if (!r.w.every((n) => Number.isInteger(n) && n >= 1 && n <= oben(r) && n % halbe(r.leiter) === 0)) return false;
  const ding = (i) => Number.isInteger(i) && i >= 0 && i < DINGE;
  if (!ding(r.i) || (r.frage !== 'summe' ? r.j !== -1 : !ding(r.j) || r.i === r.j)) return false;
  // Gesucht ist das Ding mit dieser Zahl: Es darf nur eines geben.
  if (r.frage === 'finde') return r.w.filter((n) => n === r.w[r.i]).length === 1;
  return r.frage === 'wert' || loesung(r) <= oben(r);
}

// ---------- Freies Spiel ----------
export const SPIEL_DINGE = 3, WERTE_FUER_WEITER = 6;
// was: 0, 1, 2 (ein Ding mehr) oder 'weg' (das letzte Ding wieder weg). verlauf: in welcher Folge getippt wurde.
export function aendere(verlauf, was) {
  if (was === 'weg') return verlauf.slice(0, -1);
  return hoehen(verlauf)[was] < STRICHE ? [...verlauf, was] : verlauf;
}
export const hoehen = (verlauf) => Array.from({ length: SPIEL_DINGE }, (_, k) => verlauf.filter((x) => x === k).length);

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, leiter, w, i, j, wahl }
//   bild    'dinge' (jedes Ding zählt 1) oder 'saeulen' (glatte Säulen mit Leiter)
//   frage   'wert' (wie viele i?), 'finde' (wovon gibt es so viele?) oder 'summe' (i und j zusammen in einem Korb)
//   leiter  so viel zählt ein Strich. w: die vier Werte. i, j: welche Dinge gefragt sind (j gibt es nur bei 'summe', sonst -1)
export const schluessel = (r) => `${r.frage}|${r.leiter}|${r.w.join(',')}|${r.i}|${r.j}`;

// Typische Fehler: die Striche zählen statt der Leiter, einen Strich daneben, abziehen statt zusammenzählen
function angebote(z, r) {
  const L = loesung(r), s = halbe(r.leiter), x = r.w[r.i], y = r.w[r.j];
  const typisch = r.frage === 'wert' ? [L / r.leiter, ...z.mische([L + s, L - s]), L + r.leiter, L - r.leiter]
    : [...z.mische([L + s, L - s]), Math.abs(x - y), L + r.leiter];
  return dreiAngebote(z, L, typisch, { schritt: s });
}

// Zur Wahl stehen das gesuchte Ding und die zwei, deren Säulen am ähnlichsten sind, immer in derselben Folge.
function dreiDinge(r) {
  const weit = (k) => Math.abs(r.w[k] - r.w[r.i]), weg = [0, 1, 2, 3].reduce((a, k) => (weit(k) > weit(a) ? k : a), r.i);
  return NAMEN.filter((_, k) => k !== weg);
}

// Das Beispiel, das die Hand stumm vormacht: 3 Äpfel.
export const beispiel = () => ({ bild: 'dinge', offen: true, eingabe: 'zahl', frage: 'wert', leiter: 1, w: [3, 1, 5, 2], i: 0, j: -1, wahl: [2, 3, 4] });

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set();
  // halb: Die gefragte Säule endet zwischen zwei Strichen.
  const mit = (frage, leiter, rest, halb = false) => {
    for (;;) {
      const s = halb ? halbe(leiter) : leiter, w = Array.from({ length: DINGE }, () => s * z.zahl(1, oben({ leiter }) / s));
      const [i, j] = z.mische([0, 1, 2, 3]), r = { frage, leiter, w, i, j: frage === 'summe' ? j : -1, wahl: null, ...rest };
      if (!passt(r) || new Set(w).size < DINGE || benutzt.has(schluessel(r)) || (halb && w[i] % leiter === 0)) continue;
      benutzt.add(schluessel(r));
      if (frage === 'finde') return { ...r, eingabe: 'bild', wahl: dreiDinge(r) };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const dinge = { bild: 'dinge', offen: true, eingabe: 'zahl' }, saeulen = { ...dinge, bild: 'saeulen' }, zu = { bild: 'saeulen', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') return [mit('wert', 1, dinge), mit('wert', 1, dinge), mit('finde', 1, dinge), mit('finde', 1, dinge), mit('summe', 1, dinge)];
  if (phase === 'verbinden') {
    return [mit('wert', 2, saeulen), mit('wert', 5, saeulen), mit('wert', 10, saeulen, true), mit('finde', 2, saeulen), mit('wert', 2, zu, true), mit('summe', 10, zu)];
  }
  if (phase === 'anwenden') {
    return z.mische([mit('wert', 2, zu), mit('wert', 5, zu), mit('wert', 10, zu, true), mit('wert', 2, zu, true), mit('summe', 2, zu), mit('summe', 5, zu), mit('summe', 10, zu),
      mit('finde', 2, zu), mit('finde', 5, zu), mit('finde', 10, zu)]);
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

export function pruefe(r, antwort) {
  if (r.frage === 'finde') return { richtig: antwort === loesung(r), antwort: NAMEN.includes(antwort) ? antwort : null };
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(r), antwort: gueltig ? a : 0 };
}

// Die Frage als Teile: { ding } ist eines der vier Dinge, { korb } sind zwei zusammen in einem Korb, null das Feld.
// Zwischen einem Ding und seiner Zahl steht ein Pfeil: Dinge kann man nicht rechnen (Entscheidungen 95 und 96).
export const zeile = (r) => (r.frage === 'finde' ? [r.w[r.i], '→', null] : [r.frage === 'summe' ? { korb: [r.i, r.j] } : { ding: r.i }, '→', null]);

export function ausSchluessel(text) {
  const [frage, leiter, w = '', i, j, ...rest] = String(text).split('|');
  const r = { frage, leiter: Number(leiter), w: w.split(',').map(Number), i: Number(i), j: Number(j), wahl: null, bild: 'saeulen', offen: false, eingabe: 'tasten' };
  if (rest.length || !passt(r)) return null;
  return frage === 'finde' ? { ...r, eingabe: 'bild', wahl: dreiDinge(r) } : r;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => FRAGEN_ARTEN.indexOf(r.frage);
