// Forest of Numbers, Ort „Teilen als Verteilen“ (Entscheidung 15, docs/aufgaben.md).
// Die Idee: Teilen heißt gerecht verteilen. 12 auf 3 Teller sind 4 auf jedem. Das ist Malnehmen rückwärts: 3 × 4 = 12.
// Die vier Phasen, nur als Logik:
//   spielen    Punkte und Teller wählen, das Spiel verteilt reihum. Was nicht aufgeht, bleibt übrig.
//   entdecken  verteilte Punkte auf zwei oder drei Tellern: ☐ + ☐ + ☐ = 12, auf jedem Teller gleich viele
//   verbinden  dasselbe mit dem neuen Zeichen (12 ÷ 3 = ☐), dann als Punktefeld aus gleichen Reihen, dann ohne Bild
//   anwenden   10 Rechnungen: 12 ÷ 3 = ☐
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/teilen.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Bilder und freies Spiel: bis 5 Teller mit je höchstens 10, zusammen höchstens 30 Punkte im freien Spiel.
export const TELLER_MAX = 5;
export const JE_MAX = 10;
export const PUNKTE_MAX = 30;
// Freies Spiel: So viele verschiedene Verteilungen, die aufgehen, bevor es weitergeht.
export const GLATT_FUER_WEITER = 5;
// Je Teller im Anwenden: wie beim Malnehmen bis 5, dazu die 10.
export const JE_ANWENDEN = [2, 3, 4, 5, 10];
// Nur auf der letzten Stufe des Anwendens: 28 ÷ 4 = 7
export const JE_WEIT = [6, 7, 8, 9];

// n Punkte auf k Teller: je so viele auf jedem, rest bleiben übrig.
export const verteile = (n, k) => ({ je: Math.floor(n / k), rest: n % k });

// ---------- Freies Spiel ----------
// was: 'n' (ein Punkt dazu oder weg, 1 bis 30) oder 'k' (ein Teller dazu oder weg, 1 bis 5)
export function aendere(lage, was, schritt) {
  const grenze = (x, max) => Math.max(1, Math.min(max, x));
  return was === 'n' ? { n: grenze(lage.n + schritt, PUNKTE_MAX), k: lage.k } : { n: lage.n, k: grenze(lage.k + schritt, TELLER_MAX) };
}
// Zählt diese Verteilung für „weiter“? Sie geht auf, mit mindestens 2 Tellern und 2 auf jedem.
export const zaehlt = ({ n, k }) => k >= 2 && n % k === 0 && n / k >= 2;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, zeile, n, k, wahl }
//   bild     'teller' (k Teller mit gleich vielen Punkten) oder 'feld' (k gleiche Reihen)
//   zeile    'teile' (☐ + ☐ + ☐ = 12, in jedem Feld dieselbe Zahl) oder 'geteilt' (12 ÷ 3 = ☐)
//   n, k     n ist durch k teilbar. Gesucht ist immer n ÷ k.
export const loesung = (r) => r.n / r.k;

// Drei Angebote: das richtige und typische Fehler: die Zahl der Teller, abgezogen statt geteilt, oder eins daneben.
function angebote(z, r) {
  const q = loesung(r);
  return dreiAngebote(z, q, [...(r.zeile === 'geteilt' ? z.mische([r.k, r.n - r.k]) : []), ...z.mische([q - 1, q + 1]), q + 2]);
}

// Das Beispiel, das die Hand stumm vormacht: 6 Punkte auf 2 Tellern, 3 auf jedem.
export const beispiel = () => ({ bild: 'teller', offen: true, eingabe: 'zahl', zeile: 'teile', n: 6, k: 2, wahl: [2, 3, 4] });

export const schluessel = (r) => `${r.zeile}|${r.n}|${r.k}`;
// Alle Verteilungen mit k aus teller und q aus je, gemischt
const alle = (z, teller, je) => z.mische(teller.flatMap((k) => je.map((q) => ({ n: k * q, k }))));

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed);
  const mit = (r, rest) => {
    const voll = { ...r, wahl: null, ...rest };
    return voll.eingabe === 'zahl' ? { ...voll, wahl: angebote(z, voll) } : voll;
  };
  if (phase === 'entdecken') {
    // Erst zwei Teller, dann drei. Mehr Felder passen nicht in eine Zeile. Das Beispiel 6 auf 2 kommt nicht noch einmal.
    const zwei = alle(z, [2], [2, 4, 5]).slice(0, 2), drei = alle(z, [3], [2, 3, 4, 5]).slice(0, 3);
    return [...zwei, ...drei].map((r) => mit(r, { bild: 'teller', offen: true, eingabe: 'zahl', zeile: 'teile' }));
  }
  if (phase === 'verbinden') {
    // 4 ÷ 2 fehlt: Dort ist das Ergebnis gleich der Zahl der Teller, und beide Fehler sähen richtig aus.
    const [a, b, c, d, e, f] = alle(z, [2, 3, 4, 5], [2, 3, 4, 5]).filter((r) => r.n !== 4);
    return [
      mit(a, { bild: 'teller', offen: true, eingabe: 'zahl', zeile: 'geteilt' }),
      mit(b, { bild: 'teller', offen: true, eingabe: 'zahl', zeile: 'geteilt' }),
      mit(c, { bild: 'feld', offen: true, eingabe: 'zahl', zeile: 'geteilt' }),
      mit(d, { bild: 'feld', offen: true, eingabe: 'zahl', zeile: 'geteilt' }),
      mit(e, { bild: 'teller', offen: false, eingabe: 'tasten', zeile: 'geteilt' }),
      mit(f, { bild: 'teller', offen: false, eingabe: 'tasten', zeile: 'geteilt' }),
    ];
  }
  if (phase === 'anwenden') {
    // Zehn verschiedene Rechnungen, jede Zahl von Tellern höchstens dreimal, die 10 je Teller höchstens zweimal.
    const gewaehlt = [];
    for (const r of alle(z, [2, 3, 4, 5], JE_ANWENDEN)) {
      const zuOft = gewaehlt.filter((g) => g.k === r.k).length >= 3 || (r.n / r.k === 10 && gewaehlt.filter((g) => g.n / g.k === 10).length >= 2);
      if (!zuOft) gewaehlt.push(r);
      if (gewaehlt.length === 10) break;
    }
    return gewaehlt.map((r) => mit(r, { bild: 'teller', offen: false, eingabe: 'tasten', zeile: 'geteilt' }));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort ausspielen: Das Bild verteilt die Punkte so, wie die Antwort sagt, Teller für Teller.
//   teller  je Teller: { da, fehlt }: so viele Punkte liegen dort, so viele fehlen, weil keine mehr da waren
//   rest    so viele Punkte bleiben übrig, weil die Antwort zu klein war
// Bei 12 ÷ 3 mit der Antwort 5 bekommen zwei Teller 5, der dritte nur 2, und ihm fehlen 3.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  const je = gueltig ? Math.min(a, JE_MAX + 2) : 0;
  let uebrig = raetsel.n;
  const teller = Array.from({ length: raetsel.k }, () => { const da = Math.min(je, uebrig); uebrig -= da; return { da, fehlt: je - da }; });
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0, teller, rest: uebrig };
}

// Die Rechnung als Teile für die Zeile. Bei 'teile' gibt es so viele Felder wie Teller, in allen steht dieselbe Zahl.
export function zeile(r) {
  if (r.zeile === 'teile') return [...Array.from({ length: r.k }, (_, i) => (i ? ['+', null] : [null])).flat(), '=', r.n];
  return [r.n, '÷', r.k, '=', null];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [form, x, y] = String(text).split('|'), n = Number(x), k = Number(y);
  if (form !== 'geteilt' || !Number.isInteger(n) || !Number.isInteger(k) || k < 2 || k > TELLER_MAX || ![...JE_ANWENDEN, ...JE_WEIT].includes(n / k)) return null;
  return { n, k, wahl: null, bild: 'teller', offen: false, eingabe: 'tasten', zeile: 'geteilt' };
}

// Rechnungen, die es nur auf der letzten Stufe gibt: 6 bis 9 auf jedem Teller
export const dazu = (z) => alle(z, [2, 3, 4, 5], JE_WEIT).map((r) => ausSchluessel(`geteilt|${r.n}|${r.k}`));
// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.n / r.k >= 6 && r.n / r.k <= 9 ? 2 : [3, 4].includes(r.n / r.k) ? 1 : 0;
