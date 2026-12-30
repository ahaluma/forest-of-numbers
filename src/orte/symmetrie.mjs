// Forest of Numbers, Ort „Symmetrie“ (Entscheidung 50, docs/aufgaben.md).
// Die Idee: Ein Spiegelbild liegt auf der anderen Seite der Spiegelachse, genauso weit weg. Liegt die Achse bei 10
// und der Punkt bei 7, dann liegt das Spiegelbild bei 13: beide sind 3 von der Achse weg.
// Die vier Phasen, nur als Logik:
//   spielen    einen Punkt und die Achse am Zahlenstrahl verschieben, das Spiegelbild wandert mit
//   entdecken  am Zahlenstrahl: Wo liegt das Spiegelbild? Erst links von der Achse, dann rechts
//   verbinden  dasselbe im Kästchengitter mit einer Figur, dann: Wo liegt die Achse? Dann ohne Bild
//   anwenden   10 Rechnungen: sieben Spiegelbilder, drei Achsen
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/symmetrie.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const FRAGEN_ARTEN = ['spiegel', 'achse'], MAX = 40;
// Das Spiegelbild von p an der Achse m
export const spiegel = (m, p) => 2 * m - p;

// ---------- Freies Spiel ----------
// Eine Lage: { m, p }: die Achse und der Punkt, beide am Zahlenstrahl von 0 bis 12.
export const STRAHL = 12, ANFANG = { m: 6, p: 5 }, WERTE_FUER_WEITER = 5;
export function aendere(lage, was, schritt) {
  const neu = { ...lage, [was]: lage[was] + schritt }, q = spiegel(neu.m, neu.p);
  return [neu.m, neu.p, q].some((n) => n < 0 || n > STRAHL) ? lage : neu;
}
// Zählt diese Lage für „weiter“? Jede, in der der Punkt mindestens 2 von der Achse weg ist.
export const zaehlt = (lage) => Math.abs(lage.m - lage.p) >= 2;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, m, p, wahl }: die Achse liegt bei m, der Punkt bei p.
//   bild    'strahl' (ein Zahlenstrahl mit Achse und Punkt) oder 'gitter' (Kästchen mit Spalten von 0 bis 10, eine
//           blaue Figur, ein Kästchen ist umrandet)
//   frage   'spiegel' (Wo liegt das Spiegelbild?) oder 'achse' (Punkt und Spiegelbild sind da: Wo liegt die Achse?)
export const loesung = (r) => (r.frage === 'spiegel' ? spiegel(r.m, r.p) : r.m);
export function passt(frage, m, p) {
  if (![m, p].every(Number.isInteger) || !FRAGEN_ARTEN.includes(frage)) return false;
  const q = spiegel(m, p), d = Math.abs(m - p);
  // Abstand mindestens 2: Bei 1 wäre „eins weiter“ schon richtig. Der Punkt ist nicht 0, sonst ist 2 × m die Antwort.
  return m >= 2 && p >= 1 && q >= 1 && p <= MAX && q <= MAX && d >= 2;
}

// Drei Angebote: das richtige und typische Fehler: den Abstand vom Punkt aus abgetragen statt von der Achse (das
// Bild verschoben statt gespiegelt), die Achse verdoppelt, knapp daneben. Bei der Achse: der Abstand statt der Mitte.
function angebote(z, r) {
  const q = loesung(r), s = spiegel(r.m, r.p), d = Math.abs(r.m - r.p);
  const typisch = r.frage === 'spiegel' ? [r.p < r.m ? r.m + r.p : r.m - (r.p - r.m) - 1, ...z.mische([q + 1, q - 1]), 2 * r.m, r.m + 2 * d]
    : [Math.abs(s - r.p), ...z.mische([q + 1, q - 1]), d, r.p + s];
  return dreiAngebote(z, q, typisch, { passt: (x) => x !== r.p });
}

// Das Beispiel, das die Hand stumm vormacht: Achse bei 5, Punkt bei 3, Spiegelbild bei 7.
export const beispiel = () => ({ bild: 'strahl', offen: true, eingabe: 'zahl', frage: 'spiegel', m: 5, p: 3, wahl: [8, 7, 6] });

export const schluessel = (r) => `${r.frage}|${r.m}|${r.p}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['5|3']);
  // Ein Rätsel, das noch nicht vorkam. m aus [m0, m1], Abstand aus [d0, d1]. seite: -1 (Punkt links), 1 (rechts), 0 (egal)
  const mit = (frage, [m0, m1], [d0, d1], seite, rest) => {
    for (;;) {
      const m = z.zahl(m0, m1), d = z.zahl(d0, d1), p = m + (seite || z.wahl([-1, 1])) * d;
      // Im Gitter gibt es nur die Spalten 0 bis 10.
      if (!passt(frage, m, p) || (rest.bild === 'gitter' && Math.max(p, spiegel(m, p)) > 10) || benutzt.has(`${m}|${p}`) || benutzt.has(`${m}|${spiegel(m, p)}`)) continue;
      benutzt.add(`${m}|${p}`);
      const r = { frage, m, p, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const strahl = { bild: 'strahl', offen: true, eingabe: 'zahl' }, gitter = { bild: 'gitter', offen: true, eingabe: 'zahl' }, zu = { bild: 'strahl', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [mit('spiegel', [5, 6], [2, 3], -1, strahl), mit('spiegel', [7, 9], [2, 4], -1, strahl), mit('spiegel', [6, 9], [2, 5], 1, strahl),
      mit('spiegel', [10, 10], [3, 8], -1, strahl), mit('spiegel', [8, 12], [4, 7], 1, strahl)];
  }
  if (phase === 'verbinden') {
    return [mit('spiegel', [4, 6], [2, 4], -1, gitter), mit('spiegel', [4, 6], [2, 4], 1, gitter), mit('achse', [5, 9], [2, 5], -1, strahl), mit('achse', [4, 6], [2, 4], -1, gitter),
      mit('spiegel', [10, 20], [3, 9], 0, zu), mit('achse', [8, 20], [3, 7], -1, zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische([['spiegel', -1], ['spiegel', -1], ['spiegel', -1], ['spiegel', -1], ['spiegel', 1], ['spiegel', 1], ['spiegel', 1], ['achse', -1], ['achse', -1], ['achse', -1]])
      .map(([frage, seite]) => mit(frage, [6, 20], [2, 12], seite, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zeigt beide Abstände.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Zeile ist ein kleines Stück Zahlenstrahl: links, Achse, rechts. In der Mitte steht immer die Achse, links und rechts
// der Punkt und sein Spiegelbild. null ist das Feld. Eine Gleichung (10 − 7 = ☐ − 10) wäre für Kinder ein Umweg.
export function zeile(r) {
  const q = spiegel(r.m, r.p), links = Math.min(r.p, q), rechts = Math.max(r.p, q);
  if (r.frage === 'achse') return [links, null, rechts];
  return r.p < r.m ? [r.p, r.m, null] : [null, r.m, r.p];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const teile = String(text).split('|'), [frage] = teile, [m, p] = teile.slice(1).map(Number);
  if (teile.length !== 3 || !passt(frage, m, p)) return null;
  return { frage, m, p, wahl: null, bild: 'strahl', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'achse' ? 2 : r.p < r.m ? 0 : 1;
