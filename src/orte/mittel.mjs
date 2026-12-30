// Forest of Numbers, Ort „Durchschnitt“ (Entscheidung 76, docs/aufgaben.md).
// Die Idee: Der Durchschnitt ist die Höhe, wenn man alle Türme gleich hoch macht, ohne etwas dazuzulegen: Aus 2, 7 und
// 3 werden drei Vierer. Gerechnet: alles zusammen, dann gerecht verteilt, (2 + 7 + 3) ÷ 3 = 4.
// Die vier Phasen, nur als Logik:
//   spielen    zwei Türme verändern, die Linie zeigt den Durchschnitt
//   entdecken  Türme aus Bausteinen ausgleichen: zwei, dann drei Türme, zuletzt fehlt ein Turm
//   verbinden  dieselben Zahlen als Punkte am Zahlenstrahl, dann ohne Bild
//   anwenden   10 Rechnungen mit zwei bis vier Zahlen
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/mittel.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const MAX = 12;
export const FRAGEN_ARTEN = ['mittel', 'fehlt'];
export const summe = (werte) => werte.reduce((s, w) => s + w, 0);
export const mittel = (r) => summe(r.werte) / r.werte.length;
// Zwei bis vier Zahlen von 1 bis 12, nicht alle gleich, und der Durchschnitt ist eine ganze Zahl.
export const passt = (werte) => werte.length >= 2 && werte.length <= 4 && werte.every((w) => Number.isInteger(w) && w >= 1 && w <= MAX) && new Set(werte).size > 1 && summe(werte) % werte.length === 0;

// ---------- Freies Spiel ----------
export const SPIEL_MAX = 9;
export const ANFANG = { a: 5, b: 5 };
export const WERTE_FUER_WEITER = 5;
export function aendere(lage, was, schritt) {
  const x = lage[was] + schritt;
  return x < 1 || x > SPIEL_MAX ? lage : { ...lage, [was]: x };
}
// Die Mitte von zwei Zahlen kann auf einer halben liegen: 5 und 4 gibt 4,5.
export const schreibe = (lage) => { const s = lage.a + lage.b; return s % 2 ? `${(s - 1) / 2},5` : String(s / 2); };
export const zaehlt = (lage) => lage.a !== lage.b;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, werte, wahl }
//   bild    'tuerme' (Türme aus Bausteinen) oder 'strahl' (Punkte am Zahlenstrahl)
//   frage   'mittel' ((2 + 7 + 3) ÷ 3 = ☐) oder 'fehlt' ((2 + 7 + ☐) ÷ 3 = 4). Es fehlt immer die letzte Zahl.
export const loesung = (r) => (r.frage === 'fehlt' ? r.werte.at(-1) : mittel(r));

// Drei Angebote: das richtige und typische Fehler: die mittlere der Zahlen oder die Mitte zwischen der kleinsten und der
// größten genommen, durch eine falsche Anzahl geteilt, nicht geteilt. Fehlt ein Turm: den Durchschnitt selbst genannt.
function angebote(z, r) {
  const q = loesung(r), w = [...r.werte].sort((x, y) => x - y), n = w.length, s = summe(w);
  if (r.frage === 'fehlt') return dreiAngebote(z, q, [mittel(r), Math.abs(mittel(r) - r.werte.at(0)), r.werte.at(0), q + 1, q - 1], { max: 2 * MAX });
  return dreiAngebote(z, q, [w[1], (w[0] + w[n - 1]) / 2, w[n - 1], w[0], s / 2, q + 1, q - 1, s]);
}

// Das Beispiel, das die Hand stumm vormacht: Aus 2 und 4 werden zwei Dreier.
export const beispiel = () => ({ bild: 'tuerme', offen: true, eingabe: 'zahl', frage: 'mittel', werte: [2, 4], wahl: [2, 3, 4] });

export const schluessel = (r) => `${r.frage}|${r.werte.join('|')}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), name = (w) => [...w].sort((x, y) => x - y).join('|'), benutzt = new Set(['2|4']);
  const mit = (frage, anzahl, max, rest) => {
    for (;;) {
      const werte = Array.from({ length: anzahl }, () => z.zahl(1, max));
      // Der Unterschied muss zu sehen sein, und jede Menge von Zahlen kommt nur einmal vor.
      if (!passt(werte) || Math.max(...werte) - Math.min(...werte) < 2 || benutzt.has(name(werte))) continue;
      const r = { werte, frage, wahl: null, ...rest };
      if (frage === 'fehlt' && loesung(r) === mittel(r)) continue;
      benutzt.add(name(werte));
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'tuerme', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [mit('mittel', 2, 7, offen('tuerme')), mit('mittel', 2, 9, offen('tuerme')), mit('mittel', 3, 7, offen('tuerme')), mit('mittel', 3, 9, offen('tuerme')), mit('fehlt', 2, 8, offen('tuerme'))];
  }
  if (phase === 'verbinden') {
    return [mit('mittel', 2, 12, offen('strahl')), mit('mittel', 3, 12, offen('strahl')), mit('mittel', 4, 8, offen('tuerme')), mit('fehlt', 3, 9, offen('tuerme')),
      mit('mittel', 2, 12, zu), mit('mittel', 3, 9, zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische([['mittel', 2], ['mittel', 2], ['mittel', 3], ['mittel', 3], ['mittel', 3], ['mittel', 4], ['mittel', 4], ['fehlt', 2], ['fehlt', 2], ['fehlt', 3]]).map(([frage, n]) => mit(frage, n, n === 4 ? 9 : MAX, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild legt die Linie so hoch oder baut den Turm so hoch, wie die Antwort sagt.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile, null ist das Feld. Die Klammern stehen an der ersten und der letzten Zahl.
export function zeile(r) {
  const n = r.werte.length, zahlen = r.werte.flatMap((w, i) => [...(i ? ['+'] : []), ...(i === 0 ? [`(${w}`] : i === n - 1 ? (r.frage === 'fehlt' ? [null, ')'] : [`${w})`]) : [w])]);
  return [...zahlen, '÷', n, '=', r.frage === 'fehlt' ? mittel(r) : null];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, ...zahlen] = String(text).split('|'), werte = zahlen.map(Number);
  if (!FRAGEN_ARTEN.includes(frage) || !passt(werte)) return null;
  return { werte, frage, wahl: null, bild: 'tuerme', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'fehlt' ? 2 : r.werte.length === 2 ? 0 : 1;
