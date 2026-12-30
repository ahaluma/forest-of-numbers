// Forest of Numbers, Ort „Prozent“ (Entscheidung 37, docs/aufgaben.md).
// Die Idee: Prozent heißt „von hundert“: 34 % sind 34 von 100 Kästchen, also 34/100 und 0,34. Einige Prozente sind
// einfache Teile: 50 % ist die Hälfte, 25 % ein Viertel, 10 % ein Zehntel. Damit rechnet man den Anteil an einer
// Zahl aus: 25 % von 80 ist ein Viertel von 80, also 20.
// Die vier Phasen, nur als Logik:
//   spielen    am Doppelstreifen den Anteil in Zehnerschritten ändern und die ganze Zahl wechseln: 40 →(30 %)→ 12
//   entdecken  das Hunderterquadrat: ☐ %, 34/100 = ☐ %, 0,34 = ☐ %, dann der Streifen aus gleichen Teilen: 25 % = 1/☐
//   verbinden  der Doppelstreifen: oben Prozent, unten die Zahl: 80 →(25 %)→ ☐, dann ohne Bild
//   anwenden   10 Rechnungen mit 50 %, 25 %, 10 %, 20 %, 30 % und 75 %
// „25 % von 80“ steht als Pfeil da: 80, Pfeil mit 25 %, ☐. So kommt die Rechnung ohne Wort und ohne Malzeichen aus.
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/prozent.mjs.
import { zufall } from '../zufall.mjs';
import { schreibe } from './hundertstel.mjs';
import { dreiAngebote } from '../angebote.mjs';

export { schreibe };
// Die Prozente, mit denen gerechnet wird, und in wie viele gleiche Teile man das Ganze dafür teilt
export const TEILE = { 50: 2, 25: 4, 75: 4, 10: 10, 20: 10, 30: 10 };
// Prozente, die ein einzelner Teil sind: 50 % = 1/2, 25 % = 1/4, 20 % = 1/5, 10 % = 1/10
export const EIN_TEIL = { 50: 2, 25: 4, 20: 5, 10: 10 };
export const anteil = (p, g) => (p * g) / 100;

// ---------- Freies Spiel ----------
export const GANZE = [20, 40, 50, 80, 200];
export const ANFANG = { p: 10, g: 40 };
export const WERTE_FUER_WEITER = 5;
// was: 'p' (zehn Prozent mehr oder weniger) oder 'g' (die nächste oder vorige ganze Zahl)
export function aendere(lage, was, schritt) {
  if (was === 'p') return { ...lage, p: Math.max(0, Math.min(100, lage.p + schritt * 10)) };
  const i = Math.max(0, Math.min(GANZE.length - 1, GANZE.indexOf(lage.g) + schritt));
  return { ...lage, g: GANZE[i] };
}
// Zählt diese Lage für „weiter“? Ein echter Teil, nicht nichts und nicht alles.
export const zaehlt = (lage) => lage.p > 0 && lage.p < 100;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, p, g, wahl }
//   bild    'feld' (Hunderterquadrat mit p gefärbten Kästchen), 'teile' (ein Streifen aus gleichen Teilen, einer
//           gefärbt) oder 'band' (Doppelstreifen: oben Prozent, unten die Zahl g)
//   frage   'prozent' (☐ %), 'bruch' (34/100 = ☐ %), 'dezimal' (0,34 = ☐ %), 'teil' (25 % = 1/☐) oder
//           'wert' (80 →(25 %)→ ☐)
export function loesung(r) {
  if (r.frage === 'teil') return EIN_TEIL[r.p];
  return r.frage === 'wert' ? anteil(r.p, r.g) : r.p;
}
// Passt diese Rechnung? Das Ergebnis ist eine ganze Zahl, nicht dieselbe wie die Prozentzahl, und g ist nicht 100.
export const passt = (p, g) => p in TEILE && Number.isInteger(g) && g >= 8 && g <= 200 && g !== 100 && Number.isInteger(anteil(p, g)) && anteil(p, g) !== p;

// Drei Angebote: das richtige und typische Fehler: die leeren Kästchen gezählt, die Prozentzahl selbst genannt,
// abgezogen statt geteilt (80 − 25), durch die Prozentzahl geteilt, Zehner und Einer vertauscht.
function angebote(z, r) {
  const q = loesung(r), dreh = (r.p % 10) * 10 + Math.floor(r.p / 10);
  const typisch = r.frage === 'wert' ? [r.p, r.g - r.p, q * 2, Math.round(q / 2), r.g - q]
    : r.frage === 'teil' ? [r.p, 100 - r.p, ...z.mische([2, 4, 5, 10])]
      : [100 - r.p, dreh, ...z.mische([r.p + 10, r.p - 10])];
  return dreiAngebote(z, q, typisch, { schritt: q % 10 ? 1 : 10 });
}

// Das Beispiel, das die Hand stumm vormacht: 23 von 100 Kästchen sind gefärbt.
export const beispiel = () => ({ bild: 'feld', offen: true, eingabe: 'zahl', frage: 'prozent', p: 23, g: 100, wahl: [77, 23, 32] });

export const schluessel = (r) => `${r.p}|${r.g}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['23|100']);
  const fertig = (r) => (r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) });
  // Eine Prozentzahl mit Zehnern und Einern für das Quadrat, in der Runde nur einmal
  const feld = (frage) => {
    for (let versuch = 0; ; versuch++) {
      const p = z.zahl(1, 8) * 10 + z.zahl(1, 9);
      if (versuch < 500 && (benutzt.has(`${p}|100`) || p % 11 === 0)) continue;
      benutzt.add(`${p}|100`);
      return fertig({ p, g: 100, wahl: null, bild: 'feld', offen: true, eingabe: 'zahl', frage });
    }
  };
  const teil = (p) => fertig({ p, g: 100, wahl: null, bild: 'teile', offen: true, eingabe: 'zahl', frage: 'teil' });
  // Eine Rechnung mit dieser Prozentzahl. Die ganze Zahl passt zu den Teilen: gerade, durch 4 oder durch 10 teilbar.
  const wert = (p, rest) => {
    for (let versuch = 0; ; versuch++) {
      const g = TEILE[p] === 2 ? z.zahl(4, 60) * 2 : TEILE[p] === 4 ? z.zahl(2, 30) * 4 : z.zahl(2, 20) * 10;
      if (!passt(p, g) || (versuch < 500 && benutzt.has(`${p}|${g}`))) continue;
      benutzt.add(`${p}|${g}`);
      return fertig({ p, g, wahl: null, frage: 'wert', ...rest });
    }
  };
  const offen = { bild: 'band', offen: true, eingabe: 'zahl' }, zu = { bild: 'band', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [feld('prozent'), feld('bruch'), feld('dezimal'), teil(50), teil(z.wahl([25, 20, 10]))];
  }
  if (phase === 'verbinden') {
    return [wert(50, offen), wert(25, offen), wert(10, offen), wert(z.wahl([75, 20, 30]), offen), wert(50, zu), wert(10, zu)];
  }
  if (phase === 'anwenden') {
    return z.mische([50, 50, 25, 25, 10, 10, 20, 20, 75, 30]).map((p) => wert(p, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zählt ab oder stellt die Antwort an ihre Stelle am Streifen.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. Ein Bruch ist ein Paar [oben, unten], null ist das Feld.
export function zeile(r) {
  if (r.frage === 'prozent') return [null, '%'];
  if (r.frage === 'bruch') return [[r.p, 100], '=', null, '%'];
  if (r.frage === 'dezimal') return [schreibe(r.p), '=', null, '%'];
  if (r.frage === 'teil') return [`${r.p} %`, '=', [1, null]];
  return [r.g, { von: `${r.p} %` }, null];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [p, g] = String(text).split('|').map(Number);
  return passt(p, g) ? { p, g, wahl: null, frage: 'wert', bild: 'band', offen: false, eingabe: 'tasten' } : null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.p === 50 || r.p === 10 ? 0 : r.p === 25 || r.p === 20 ? 1 : 2;
