// Forest of Numbers, Ort „Das ganze Einmaleins“ (Entscheidung 20, docs/aufgaben.md).
// Die Idee: Eine schwere Malaufgabe zerlegt man in zwei leichte. 7 × 6 sind 5 × 6 und 2 × 6, also 30 + 12.
// Die Fünferreihen kennt das Kind vom Ort „Malnehmen als Reihen“.
// Die vier Phasen, nur als Logik:
//   spielen    ein Punktefeld aus 5 blauen Reihen und 1 bis 4 gelben, an jedem Teil steht seine Zahl
//   entdecken  das geteilte Feld mit beiden Zahlen: 7 × 6 = ☐
//   verbinden  das geteilte Feld ohne Zahlen, dann ein weiter und kurze Sprünge am Zahlenstrahl, dann ohne Bild
//   anwenden   10 Rechnungen von 6 × 3 bis 9 × 9
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/einmaleins.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Das Feld hat immer 5 blaue Reihen und dazu 1 bis 4 gelbe. Je Reihe 2 bis 9 Punkte.
export const FUENF = 5;
export const REIHEN = [6, 7, 8, 9];
export const JE_MIN = 2;
export const JE_MAX = 9;
export const FELDER_FUER_WEITER = 5;

// Die zwei Teile einer Aufgabe: r × s = 5 × s + (r − 5) × s
export const zerlege = (r, s) => ({ blau: FUENF * s, gelb: (r - FUENF) * s });

// ---------- Freies Spiel ----------
// was: 'r' (eine gelbe Reihe dazu oder weg) oder 's' (ein Punkt je Reihe dazu oder weg)
export function aendere(feld, was, schritt) {
  const grenze = (x, min, max) => Math.max(min, Math.min(max, x));
  return was === 'r' ? { r: grenze(feld.r + schritt, REIHEN[0], REIHEN.at(-1)), s: feld.s } : { r: feld.r, s: grenze(feld.s + schritt, JE_MIN, JE_MAX) };
}

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, r, s, zahlen, wahl }
//   bild     'feld' (das geteilte Punktefeld) oder 'strahl' (ein weiter Sprung für 5 × s, dann kurze Sprünge)
//   zahlen   true: An den zwei Teilen des Feldes stehen ihre Zahlen (30 und 12).
//   frage    fehlt, oder 'je': Das Ergebnis steht da, gesucht ist die zweite Zahl (7 × ☐ = 42). Nur im Anwenden.
export const loesung = (r) => (r.frage === 'je' ? r.s : r.r * r.s);

// Drei Angebote: das richtige und typische Fehler: nur der blaue Teil, eine Reihe zu viel oder zu wenig.
function angebote(z, r) {
  const q = loesung(r);
  return dreiAngebote(z, q, [FUENF * r.s, ...z.mische([q - r.s, q + r.s])], { schritt: r.s });
}

// Das Beispiel, das die Hand stumm vormacht: 6 × 3 sind 15 und 3.
export const beispiel = () => ({ bild: 'feld', offen: true, eingabe: 'zahl', r: 6, s: 3, zahlen: true, wahl: [15, 18, 21] });

export const schluessel = (r) => `${r.frage === 'je' ? 'je|' : ''}${r.r}|${r.s}`;
const alle = (z, reihen, je) => z.mische(reihen.flatMap((r) => je.map((s) => ({ r, s }))));

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed);
  const mit = (r, rest) => {
    const voll = { ...r, zahlen: false, wahl: null, ...rest };
    return voll.eingabe === 'zahl' ? { ...voll, wahl: angebote(z, voll) } : voll;
  };
  if (phase === 'entdecken') {
    // Erst eine gelbe Reihe, dann zwei, dann mehr. Das Beispiel 6 × 3 kommt nicht noch einmal.
    const sechs = alle(z, [6], [2, 4, 5]).slice(0, 2), sieben = alle(z, [7], [3, 4, 5, 6]).slice(0, 2), mehr = alle(z, [8, 9], [3, 4, 5, 6]).slice(0, 1);
    return [...sechs, ...sieben, ...mehr].map((r) => mit(r, { bild: 'feld', offen: true, eingabe: 'zahl', zahlen: true }));
  }
  if (phase === 'verbinden') {
    const [a, b, c, d, e, f] = alle(z, REIHEN, [3, 4, 6, 7, 8]);
    return [
      mit(a, { bild: 'feld', offen: true, eingabe: 'zahl' }),
      mit(b, { bild: 'feld', offen: true, eingabe: 'zahl' }),
      mit(c, { bild: 'strahl', offen: true, eingabe: 'zahl' }),
      mit(d, { bild: 'strahl', offen: true, eingabe: 'zahl' }),
      mit(e, { bild: 'feld', offen: false, eingabe: 'tasten' }),
      mit(f, { bild: 'feld', offen: false, eingabe: 'tasten' }),
    ];
  }
  if (phase === 'anwenden') {
    // Zehn verschiedene Rechnungen: jede Zahl von Reihen mindestens zweimal, höchstens dreimal.
    // Erst zwei je Zahl von Reihen, dann aus dem Rest zwei weitere. In einem einzigen Durchgang blieben selten nur
    // neun übrig (gefunden mit GRUENDLICH=1, 17 von 20 000 Startwerten).
    const liste = alle(z, REIHEN, [3, 4, 6, 7, 8, 9]), gewaehlt = [], wieOft = (n) => gewaehlt.filter((g) => g.r === n).length;
    for (const r of liste) if (wieOft(r.r) < 2) gewaehlt.push(r);
    for (const r of liste) if (gewaehlt.length < 10 && !gewaehlt.includes(r) && wieOft(r.r) < 3) gewaehlt.push(r);
    return z.mische(gewaehlt).map((r) => mit(r, { bild: 'feld', offen: false, eingabe: 'tasten' }));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zeigt danach die zwei Teile mit ihren Zahlen, damit das Kind nachrechnen kann.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0, ...zerlege(raetsel.r, raetsel.s) };
}

// Die Rechnung als Teile für die Zeile
export const zeile = (r) => (r.frage === 'je' ? [r.r, '×', null, '=', r.r * r.s] : [r.r, '×', r.s, '=', null]);

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const t = String(text), je = t.startsWith('je|'), [x, y] = (je ? t.slice(3) : t).split('|'), r = Number(x), s = Number(y);
  if (!REIHEN.includes(r) || !Number.isInteger(s) || s < JE_MIN || s > JE_MAX) return null;
  return { r, s, zahlen: false, wahl: null, bild: 'feld', offen: false, eingabe: 'tasten', ...(je ? { frage: 'je' } : {}) };
}

// Rechnungen, die es nur auf der letzten Stufe gibt: die fehlende Zahl, der Schritt vom Mal zum Geteilt
export const dazu = (z) => alle(z, REIHEN, [3, 4, 6, 7, 8, 9]).map((r) => ausSchluessel(`je|${r.r}|${r.s}`));
// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'je' ? 2 : r.r === 6 || r.s <= 4 ? 0 : 1;
