// Forest of Numbers, Ort „Verdoppeln und Halbieren“ (Entscheidung 11, docs/aufgaben.md).
// Die Idee: Das Doppelte ist dasselbe noch einmal. Die Hälfte ist einer von zwei gleichen Teilen.
// Die vier Phasen, nur als Logik:
//   spielen    Punkte vor einen Spiegel legen: Dahinter liegen immer gleich viele. Die Rechnung zählt mit (4 + 4 = 8).
//   entdecken  Punkte vor dem Spiegel: Wie viele sind es mit dem Spiegelbild? 3 + 3 = ☐
//   verbinden  dieselbe Idee als zwei gleich hohe Türme, dann halbieren (☐ + ☐ = 8), dann ohne Bild
//   anwenden   10 Rechnungen: 6 + 6 = ☐ und ☐ + ☐ = 12
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/doppelt.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Eine Seite hat höchstens 10, das Doppelte also höchstens 20.
export const MAX = 10;
// Freies Spiel: So viele verschiedene Mengen müssen vor dem Spiegel gelegen haben, bevor es weitergeht.
export const MENGEN_FUER_WEITER = 5;

// ---------- Freies Spiel ----------
export const lege = (n, schritt) => Math.max(0, Math.min(MAX, n + schritt));

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, zeile, n, wahl }
//   bild     'spiegel' (Punkte und ihr Spiegelbild) oder 'tuerme' (zwei gleich hohe Türme)
//   zeile    'doppelt' (n + n = ☐) oder 'halb' (☐ + ☐ = 2n, in beiden Feldern steht dieselbe Zahl)
//   n        die eine Seite, 1 bis 10
export const FORMEN = ['doppelt', 'halb'];
export const loesung = (r) => (r.zeile === 'halb' ? r.n : 2 * r.n);

// Drei Angebote: das richtige und zwei typische Fehler. Beim Verdoppeln: nur eine Seite gezählt (n) oder einer
// daneben. Beim Halbieren: das Ganze (2n) oder einer daneben.
function angebote(z, r) {
  const n = loesung(r), typisch = r.zeile === 'halb' ? 2 * r.n : r.n;
  return dreiAngebote(z, n, [typisch, ...z.mische([n - 1, n + 1]), n + 2]);
}

// Das Beispiel, das die Hand stumm vormacht: 2 Punkte und ihr Spiegelbild sind 4.
export const beispiel = () => ({ bild: 'spiegel', offen: true, eingabe: 'zahl', zeile: 'doppelt', n: 2, wahl: [2, 4, 5] });

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed);
  const mit = (n, rest) => {
    const voll = { n, wahl: null, ...rest };
    return voll.eingabe === 'zahl' ? { ...voll, wahl: angebote(z, voll) } : voll;
  };
  if (phase === 'entdecken') {
    // Erst bis 5, dann bis 10. Die 2 ist das Beispiel.
    const klein = z.mische([1, 3, 4, 5]).slice(0, 3), gross = z.mische([6, 7, 8, 9, 10]).slice(0, 2);
    return [...klein, ...gross].map((n) => mit(n, { bild: 'spiegel', offen: true, eingabe: 'zahl', zeile: 'doppelt' }));
  }
  if (phase === 'verbinden') {
    const n = z.mische([2, 3, 4, 5, 6, 7, 8, 9, 10]);
    return [
      mit(n.at(0), { bild: 'tuerme', offen: true, eingabe: 'zahl', zeile: 'doppelt' }),
      mit(n.at(1), { bild: 'tuerme', offen: true, eingabe: 'zahl', zeile: 'doppelt' }),
      mit(n.at(2), { bild: 'spiegel', offen: true, eingabe: 'zahl', zeile: 'halb' }),
      mit(n.at(3), { bild: 'tuerme', offen: true, eingabe: 'zahl', zeile: 'halb' }),
      mit(n.at(4), { bild: 'spiegel', offen: false, eingabe: 'tasten', zeile: 'doppelt' }),
      mit(n.at(5), { bild: 'spiegel', offen: false, eingabe: 'tasten', zeile: 'halb' }),
    ];
  }
  if (phase === 'anwenden') {
    // Sechs Mal verdoppeln, vier Mal halbieren, zehn verschiedene Rechnungen. Die 1 ist zu leicht und fehlt.
    const d = z.mische([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 6), h = z.mische([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 4);
    return z.mische([...d.map((n) => ({ n, zeile: 'doppelt' })), ...h.map((n) => ({ n, zeile: 'halb' }))])
      .map((r) => mit(r.n, { bild: 'spiegel', offen: false, eingabe: 'tasten', zeile: r.zeile }));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort ausspielen. Das Bild zeigt beide Seiten. seite: so viele liegen mit dieser Antwort auf der zweiten
// Seite. Beim Verdoppeln ist das die Antwort ohne die erste Seite, beim Halbieren die Antwort selbst.
//   fehlt, zuViel  so viele fehlen auf der zweiten Seite oder sind dort zu viel
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  const ist = gueltig ? a : 0, seite = raetsel.zeile === 'halb' ? ist : Math.max(0, ist - raetsel.n);
  return { richtig: gueltig && a === loesung(raetsel), antwort: ist, fehlt: Math.max(0, raetsel.n - seite), zuViel: Math.max(0, seite - raetsel.n) };
}

// Die Rechnung als Teile für die Zeile. Beim Halbieren gibt es zwei Felder, in beiden steht dieselbe Zahl.
export const zeile = (r) => (r.zeile === 'halb' ? [null, '+', null, '=', 2 * r.n] : [r.n, '+', r.n, '=', null]);

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export const schluessel = (r) => `${r.zeile}|${r.n}`;
export function ausSchluessel(text) {
  const [form, zahl] = String(text).split('|'), n = Number(zahl);
  if (!FORMEN.includes(form) || !Number.isInteger(n) || n < 1 || n > MAX) return null;
  return { n, wahl: null, bild: 'spiegel', offen: false, eingabe: 'tasten', zeile: form };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.n <= 6 ? 0 : 1;
