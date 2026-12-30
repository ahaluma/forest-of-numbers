// Forest of Numbers, Ort „Säulen ablesen“ (Entscheidung 70, docs/aufgaben.md).
// Die Idee: In einem Säulendiagramm ist die Höhe einer Säule eine Zahl. Die Leiter am Rand sagt, wie viel ein
// Strich zählt: 1, 2, 5 oder 10. So kann man ablesen, vergleichen und zusammenzählen.
// Die vier Phasen, nur als Logik:
//   spielen    drei Säulen aus Dingen wachsen lassen, oben zählen die Zahlen mit
//   entdecken  gestapelte Dinge: Wie viele sind es? Wie viele zusammen? Wie viele mehr?
//   verbinden  glatte Säulen mit einer Leiter in Zweier-, Fünfer- und Zehnerschritten
//   anwenden   10 Fragen an je ein eigenes Diagramm
// Das Diagramm ist hier die Aufgabe selbst und bleibt auch im Anwenden zu sehen. Das Auge öffnet Hilfslinien.
// Gezeichnet wird in app/orte/balken.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Vier Dinge aus dem Wald: 0 Apfel, 1 Blatt, 2 Eichel, 3 Blume
export const DINGE = 4;
export const LEITERN = [1, 2, 5, 10], FRAGEN_ARTEN = ['wert', 'summe', 'mehr'];
// So viele Striche hat die Leiter
export const STRICHE = 6;
export const oben = (r) => r.leiter * STRICHE;
// Eine Säule darf auch genau zwischen zwei Strichen enden, wo die Hälfte eine ganze Zahl ist.
export const halbe = (leiter) => (leiter % 2 === 0 ? leiter / 2 : leiter);

export function loesung(r) {
  const x = r.w[r.i], y = r.w[r.j];
  return r.frage === 'wert' ? x : r.frage === 'summe' ? x + y : x - y;
}
export function passt(r) {
  if (!LEITERN.includes(r.leiter) || !FRAGEN_ARTEN.includes(r.frage) || r.w.length !== DINGE) return false;
  if (!r.w.every((n) => Number.isInteger(n) && n >= 1 && n <= oben(r) && n % halbe(r.leiter) === 0)) return false;
  const ding = (i) => Number.isInteger(i) && i >= 0 && i < DINGE;
  if (!ding(r.i) || (r.frage === 'wert' ? r.j !== -1 : !ding(r.j) || r.i === r.j)) return false;
  return r.frage === 'wert' || (r.frage === 'summe' ? loesung(r) <= oben(r) : loesung(r) > 0);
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
//   frage   'wert' (wie viele i?), 'summe' (i und j zusammen) oder 'mehr' (wie viele i mehr als j?)
//   leiter  so viel zählt ein Strich. w: die vier Werte. i, j: welche Dinge gefragt sind (j ist -1 bei 'wert')
export const schluessel = (r) => `${r.frage}|${r.leiter}|${r.w.join(',')}|${r.i}|${r.j}`;

// Typische Fehler: die Striche zählen statt der Leiter, einen Strich daneben, plus und minus verwechseln
function angebote(z, r) {
  const L = loesung(r), s = halbe(r.leiter), x = r.w[r.i], y = r.w[r.j];
  const typisch = r.frage === 'wert' ? [L / r.leiter, ...z.mische([L + s, L - s]), L + r.leiter, L - r.leiter]
    : r.frage === 'summe' ? [...z.mische([L + s, L - s]), Math.abs(x - y), L + r.leiter] : [x + y, x, ...z.mische([L + s, L - s])];
  return dreiAngebote(z, L, typisch, { schritt: s });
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
      const [i, j] = z.mische([0, 1, 2, 3]), r = { frage, leiter, w, i, j: frage === 'wert' ? -1 : j, wahl: null, ...rest };
      if (!passt(r) || new Set(w).size < DINGE || benutzt.has(schluessel(r)) || (halb && w[i] % leiter === 0)) continue;
      benutzt.add(schluessel(r));
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const dinge = { bild: 'dinge', offen: true, eingabe: 'zahl' }, saeulen = { ...dinge, bild: 'saeulen' }, zu = { bild: 'saeulen', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') return [mit('wert', 1, dinge), mit('wert', 1, dinge), mit('summe', 1, dinge), mit('mehr', 1, dinge), mit('mehr', 1, dinge)];
  if (phase === 'verbinden') {
    return [mit('wert', 2, saeulen), mit('wert', 5, saeulen), mit('wert', 10, saeulen, true), mit('mehr', 2, saeulen), mit('wert', 2, zu, true), mit('summe', 10, zu)];
  }
  if (phase === 'anwenden') {
    return z.mische([mit('wert', 2, zu), mit('wert', 5, zu), mit('wert', 10, zu, true), mit('wert', 2, zu, true), mit('summe', 2, zu), mit('summe', 5, zu), mit('summe', 10, zu),
      mit('mehr', 2, zu), mit('mehr', 5, zu), mit('mehr', 10, zu)]);
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

export function pruefe(r, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(r), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile: { ding } ist eines der vier Dinge, null das Feld.
export const zeile = (r) => [{ ding: r.i }, ...(r.frage === 'wert' ? [] : [r.frage === 'summe' ? '+' : '−', { ding: r.j }]), '=', null];

export function ausSchluessel(text) {
  const [frage, leiter, w = '', i, j, ...rest] = String(text).split('|');
  const r = { frage, leiter: Number(leiter), w: w.split(',').map(Number), i: Number(i), j: Number(j), wahl: null, bild: 'saeulen', offen: false, eingabe: 'tasten' };
  return rest.length === 0 && passt(r) ? r : null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => ['wert', 'summe', 'mehr'].indexOf(r.frage);
