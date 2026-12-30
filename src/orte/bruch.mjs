// Forest of Numbers, Ort „Brüche als Teile“ (Entscheidung 21, docs/aufgaben.md).
// Die Idee: Ein Ganzes wird in gleiche Teile geteilt. Die untere Zahl sagt, in wie viele, die obere, wie viele davon
// gemeint sind. Alle Teile zusammen sind wieder das Ganze: 3/4 und 1/4 sind 1.
// Die vier Phasen, nur als Logik:
//   spielen    einen Streifen in 2 bis 8 Teile teilen und Teile färben, der Bruch zählt mit
//   entdecken  ein gefärbter Streifen: erst die obere Zahl finden, dann die untere
//   verbinden  dasselbe am Kreis, dann zum Bruch das passende Bild wählen, dann ohne Bild zum Ganzen ergänzen
//   anwenden   10 Rechnungen: 3/4 + ☐/4 = 1 und ☐/5 = 1
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/bruch.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const TEILE_MIN = 2;
export const TEILE_MAX = 8;
// Freies Spiel: so viele verschiedene echte Brüche (nicht 0, nicht das Ganze), bevor es weitergeht
export const BRUECHE_FUER_WEITER = 5;
// In so viele Teile wird in den Rätseln geteilt
export const NENNER = [2, 3, 4, 5, 6, 8];
export const NENNER_ANWENDEN = [3, 4, 5, 6, 8, 10];

// ---------- Freies Spiel ----------
// was: 'n' (ein Teil mehr oder weniger, 2 bis 8) oder 'k' (ein Teil mehr oder weniger gefärbt, 0 bis n)
export function aendere(lage, was, schritt) {
  if (was === 'n') { const n = Math.max(TEILE_MIN, Math.min(TEILE_MAX, lage.n + schritt)); return { n, k: Math.min(lage.k, n) }; }
  return { n: lage.n, k: Math.max(0, Math.min(lage.n, lage.k + schritt)) };
}
export const zaehlt = ({ n, k }) => k >= 1 && k < n;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, n, k, wahl }
//   bild    'streifen' oder 'kreis': n gleiche Teile, k davon gefärbt
//   frage   'zaehler' (☐/n: wie viele sind gefärbt?), 'nenner' (k/☐: in wie viele Teile ist geteilt?),
//           'bild' (zum Bruch k/n das Bild wählen: wie viele Teile sind zu färben?),
//           'rest' (k/n + ☐/n = 1), 'ganz' (☐/n = 1)
export function loesung(r) {
  if (r.frage === 'zaehler' || r.frage === 'bild') return r.k;
  if (r.frage === 'rest') return r.n - r.k;
  return r.n;
}

// Drei Angebote: das richtige und typische Fehler: die ungefärbten Teile gezählt, obere und untere Zahl verwechselt.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = r.frage === 'nenner' ? [r.n - r.k, r.k] : [r.n - r.k, r.n];
  return dreiAngebote(z, q, typisch, { max: r.frage === 'bild' ? r.n : Infinity });
}

// Das Beispiel, das die Hand stumm vormacht: ein Streifen aus vier Teilen, einer ist gefärbt.
export const beispiel = () => ({ bild: 'streifen', offen: true, eingabe: 'zahl', frage: 'zaehler', n: 4, k: 1, wahl: [3, 1, 4] });

export const schluessel = (r) => `${r.frage}|${r.k}|${r.n}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['1|4']);
  // Ein echter Bruch k/n, der in dieser Runde noch nicht vorkam. halb: k ist nicht die Hälfte, damit die
  // gefärbten und die ungefärbten Teile verschieden viele sind.
  const bruch = (nenner, { halb = false } = {}) => {
    for (;;) {
      const n = z.wahl(nenner), k = z.zahl(1, n - 1);
      if (benutzt.has(`${k}|${n}`) || (!halb && k * 2 === n)) continue;
      benutzt.add(`${k}|${n}`);
      return { n, k };
    }
  };
  const mit = (b, rest) => {
    const r = { ...b, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  if (phase === 'entdecken') {
    return ['zaehler', 'zaehler', 'zaehler', 'nenner', 'nenner'].map((frage, i) => mit(bruch(i < 2 ? [3, 4, 5] : NENNER.slice(1)), { bild: 'streifen', offen: true, eingabe: 'zahl', frage }));
  }
  if (phase === 'verbinden') {
    return [
      mit(bruch([3, 4, 5, 6, 8]), { bild: 'kreis', offen: true, eingabe: 'zahl', frage: 'zaehler' }),
      mit(bruch([3, 4, 5, 6, 8]), { bild: 'kreis', offen: true, eingabe: 'zahl', frage: 'nenner' }),
      mit(bruch([4, 5, 6, 8]), { bild: 'streifen', offen: true, eingabe: 'buendel', frage: 'bild' }),
      mit(bruch([4, 5, 6, 8]), { bild: 'streifen', offen: true, eingabe: 'buendel', frage: 'bild' }),
      mit(bruch([3, 4, 5, 6], { halb: true }), { bild: 'streifen', offen: false, eingabe: 'tasten', frage: 'rest' }),
      mit(bruch([4, 5, 6, 8], { halb: true }), { bild: 'streifen', offen: false, eingabe: 'tasten', frage: 'rest' }),
    ];
  }
  if (phase === 'anwenden') {
    // Sieben Mal zum Ganzen ergänzen, drei Mal das Ganze selbst, mit drei verschiedenen Nennern
    const ganze = z.mische(NENNER_ANWENDEN).slice(0, 3).map((n) => ({ n, k: n, wahl: null, bild: 'streifen', offen: false, eingabe: 'tasten', frage: 'ganz' }));
    const reste = Array.from({ length: 7 }, () => mit(bruch(NENNER_ANWENDEN, { halb: true }), { bild: 'streifen', offen: false, eingabe: 'tasten', frage: 'rest' }));
    return z.mische([...ganze, ...reste]);
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zählt die Teile ab oder färbt so viele, wie die Antwort sagt.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. Ein Bruch ist ein Paar [oben, unten], null ist das Feld.
export function zeile(r) {
  if (r.frage === 'zaehler') return [[null, r.n]];
  if (r.frage === 'nenner') return [[r.k, null]];
  if (r.frage === 'bild') return [[r.k, r.n]];
  if (r.frage === 'rest') return [[r.k, r.n], '+', [null, r.n], '=', 1];
  return [[null, r.n], '=', 1];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, x, y] = String(text).split('|'), k = Number(x), n = Number(y);
  if (!NENNER_ANWENDEN.includes(n) || !Number.isInteger(k)) return null;
  if (!((frage === 'rest' && k >= 1 && k < n) || (frage === 'ganz' && k === n))) return null;
  return { n, k, wahl: null, bild: 'streifen', offen: false, eingabe: 'tasten', frage };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'ganz' || r.n <= 6 ? 0 : 1;
