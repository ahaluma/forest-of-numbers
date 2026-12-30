// Forest of Numbers, Ort „Zehntel“ (Entscheidung 24, docs/aufgaben.md).
// Die Idee: Ein Ganzes hat zehn Zehntel. Hinter dem Komma stehen die Zehntel: 0,3 sind 3/10, und 1,3 sind ein Ganzes
// und 3 Zehntel, also 13 Zehntel.
// Die vier Phasen, nur als Logik:
//   spielen    Zehntel dazulegen und wegnehmen, bei zehn Zehnteln wird ein Ganzes voll
//   entdecken  Streifen aus zehn Teilen: 3/10 = 0,☐, dann über das Ganze hinaus 1,☐ und ☐,4
//   verbinden  dasselbe am Zahlenstrahl, dann Zehntel zählen (1,3 = ☐/10), dann ohne Bild zum Ganzen ergänzen
//   anwenden   10 Rechnungen: 0,7 + 0,☐ = 1 und 1,3 = ☐/10
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/dezimal.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Das Zeichen zwischen Ganzen und Zehnteln. Hier steht immer die Grundform, das Komma. Ob ein Komma oder ein Punkt
// zu sehen ist, entscheidet die Fassung in der Anzeige (src/land.mjs, Entscheidung 56).
export const KOMMA = ',';
export const schreibe = (g, t) => `${g}${KOMMA}${t}`;

// Freies Spiel: von 0 bis 2,9 in Schritten von einem Zehntel oder einem Ganzen
export const GANZE_MAX = 2;
export const ZAHLEN_FUER_WEITER = 5;
// lage: Zahl der Zehntel insgesamt, 0 bis 29
export const aendere = (zehntel, schritt) => Math.max(0, Math.min(GANZE_MAX * 10 + 9, zehntel + schritt));
// Zählt diese Zahl für „weiter“? Sie hat Ganze und Zehntel.
export const zaehlt = (zehntel) => zehntel > 10 && zehntel % 10 !== 0;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, g, t, bruch, wahl }: die Zahl g,t
//   bild    'streifen' (Streifen aus je zehn Teilen) oder 'strahl' (Zahlenstrahl von 0 bis 3 mit Zehnteln)
//   frage   'zehntel' (g,☐), 'ganze' (☐,t), 'rest' (0,t + 0,☐ = 1) oder 'anzahl' (g,t = ☐/10)
//   bruch   true: Vor der Zahl steht der Bruch (3/10 = 0,☐). Nur bei 'zehntel' ohne Ganze.
export function loesung(r) {
  if (r.frage === 'zehntel') return r.t;
  if (r.frage === 'ganze') return r.g;
  if (r.frage === 'rest') return 10 - r.t;
  return r.g * 10 + r.t;
}

// Drei Angebote: das richtige und typische Fehler: die leeren Teile gezählt, Ganze und Zehntel verwechselt oder
// zusammengezählt.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = { zehntel: [10 - r.t, r.g], ganze: [r.t, r.g + 1], rest: [r.t], anzahl: [r.t, r.g + r.t, q + 10] }[r.frage];
  return dreiAngebote(z, q, typisch);
}

// Das Beispiel, das die Hand stumm vormacht: Drei von zehn Teilen sind gefärbt.
export const beispiel = () => ({ bild: 'streifen', offen: true, eingabe: 'zahl', frage: 'zehntel', g: 0, t: 3, bruch: true, wahl: [7, 3, 4] });

export const schluessel = (r) => `${r.frage}|${r.g}|${r.t}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['0|3']);
  // Eine Zahl mit g Ganzen (aus der Liste) und 1 bis 9 Zehnteln, nie genau die Hälfte, in der Runde nur einmal
  const zahl = (ganze) => {
    for (let versuch = 0; ; versuch++) {
      const g = z.wahl(ganze), t = z.zahl(1, 9);
      if (t === 5 || (versuch < 500 && benutzt.has(`${g}|${t}`))) continue;
      benutzt.add(`${g}|${t}`);
      return { g, t };
    }
  };
  const mit = (ganze, rest) => {
    const r = { ...zahl(ganze), bruch: false, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  if (phase === 'entdecken') {
    return [
      mit([0], { bild: 'streifen', offen: true, eingabe: 'zahl', frage: 'zehntel', bruch: true }),
      mit([0], { bild: 'streifen', offen: true, eingabe: 'zahl', frage: 'zehntel', bruch: true }),
      mit([1], { bild: 'streifen', offen: true, eingabe: 'zahl', frage: 'zehntel' }),
      mit([2], { bild: 'streifen', offen: true, eingabe: 'zahl', frage: 'ganze' }),
      mit([1, 2], { bild: 'streifen', offen: true, eingabe: 'zahl', frage: 'zehntel' }),
    ];
  }
  if (phase === 'verbinden') {
    return [
      mit([0, 1], { bild: 'strahl', offen: true, eingabe: 'zahl', frage: 'zehntel' }),
      mit([1, 2], { bild: 'strahl', offen: true, eingabe: 'zahl', frage: 'ganze' }),
      mit([1], { bild: 'streifen', offen: true, eingabe: 'zahl', frage: 'anzahl' }),
      mit([1, 2], { bild: 'strahl', offen: true, eingabe: 'zahl', frage: 'anzahl' }),
      mit([0], { bild: 'streifen', offen: false, eingabe: 'tasten', frage: 'rest' }),
      mit([0], { bild: 'streifen', offen: false, eingabe: 'tasten', frage: 'rest' }),
    ];
  }
  if (phase === 'anwenden') {
    return z.mische(['rest', 'rest', 'rest', 'rest', 'rest', 'anzahl', 'anzahl', 'anzahl', 'anzahl', 'anzahl'])
      .map((frage) => mit(frage === 'rest' ? [0] : [1, 2], { bild: 'streifen', offen: false, eingabe: 'tasten', frage }));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zählt die Zehntel ab oder färbt so viele, wie die Antwort sagt.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. Ein Bruch ist ein Paar [oben, unten], null ist das Feld.
export function zeile(r) {
  if (r.frage === 'zehntel') return r.bruch ? [[r.t, 10], '=', `${r.g}${KOMMA}`, null] : [`${r.g}${KOMMA}`, null];
  if (r.frage === 'ganze') return [null, `${KOMMA}${r.t}`];
  if (r.frage === 'rest') return [schreibe(0, r.t), '+', `0${KOMMA}`, null, '=', 1];
  return [schreibe(r.g, r.t), '=', [null, 10]];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, x, y] = String(text).split('|'), g = Number(x), t = Number(y);
  if (!Number.isInteger(g) || !Number.isInteger(t) || t < 1 || t > 9) return null;
  if (!((frage === 'rest' && g === 0) || (frage === 'anzahl' && g >= 1 && g <= GANZE_MAX))) return null;
  return { g, t, bruch: false, wahl: null, bild: 'streifen', offen: false, eingabe: 'tasten', frage };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'anzahl' ? 0 : 1;
