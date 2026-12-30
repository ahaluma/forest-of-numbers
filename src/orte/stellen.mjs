// Forest of Numbers, zweiter Ort: „Zehner und Einer“ (Entscheidung 4, docs/konzept.md).
// Die Idee: Zehn Einer sind ein Zehner. Eine Zahl sind Zehner und die Einer, die übrig bleiben.
// Die vier Phasen, nur als Logik:
//   spielen    Würfel dazulegen und wegnehmen. Zehn lose Würfel rasten zu einer Stange ein.
//   entdecken  lose Würfel: Welches Bild aus Stangen und Würfeln ist dieselbe Zahl?
//   verbinden  dieselbe Idee im zweiten Bild (volle Zehnerfelder), dann mit Zeichen: 30 + 4 = ☐
//   anwenden   10 Rechnungen: 30 + 4 = ☐, 30 + ☐ = 34, ☐ + 4 = 34
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/stellen.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const BUENDEL = 10;
// Freies Spiel: bis 99, und so oft muss gebündelt worden sein, bevor es weitergeht.
export const HOECHSTENS = 99;
export const BUENDELN_FUER_WEITER = 2;

export const teile = (n) => ({ z: Math.floor(n / BUENDEL), e: n % BUENDEL });

// ---------- Freies Spiel ----------
// Ein Würfel dazu oder weg. gebuendelt: Gerade sind zehn lose Würfel zu einer Stange eingerastet.
// entbuendelt: Eine Stange ist wieder zu zehn Würfeln zerfallen, weil kein loser Würfel mehr da war.
export function lege(n, schritt) {
  const neu = Math.max(0, Math.min(HOECHSTENS, n + schritt));
  return { n: neu, gebuendelt: teile(neu).z > teile(n).z, entbuendelt: teile(neu).z < teile(n).z };
}

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, zeile, n, wahl }
//   bild     'lose' (einzelne Würfel in Zehnerreihen), 'felder' (Zehnerfelder), 'stangen' (Stangen und Würfel)
//   offen    Das Bild ist von Anfang an zu sehen. Sonst öffnet es der Knopf mit dem Auge, das zählt als Hilfe.
//   eingabe  'buendel' (ein Bild aus Stangen und Würfeln wählen), 'zahl' (eine von drei Zahlen wählen), 'tasten'
//   zeile    null oder die Form der Rechnung: 'Z+E' (30 + 4 = ☐), 'Z+_' (30 + ☐ = 34), '_+E' (☐ + 4 = 34)
//   n        die Zahl, um die es geht (11 bis 99)
//   wahl     bei 'buendel' und 'zahl' drei verschiedene Zahlen, genau eine stimmt
export const FORMEN = ['Z+E', 'Z+_', '_+E'];

// Die richtige Antwort: die ganze Zahl oder der Teil, der in der Rechnung fehlt.
export function loesung(raetsel) {
  const { z, e } = teile(raetsel.n);
  if (raetsel.zeile === 'Z+_') return e;
  if (raetsel.zeile === '_+E') return z * BUENDEL;
  return raetsel.n;
}

// Die Zahl, die mit dieser Antwort dasteht. Bei ☐ + 4 = 34 mit der Antwort 3 stehen 3 + 4 = 7 da, nicht 34.
function gesamt(raetsel, antwort) {
  const { z, e } = teile(raetsel.n);
  if (raetsel.zeile === 'Z+_') return z * BUENDEL + antwort;
  if (raetsel.zeile === '_+E') return antwort + e;
  return antwort;
}

// Der Zahlendreher (41 statt 14) ist der häufigste Fehler bei Zehnern und Einern. Es gibt ihn, wenn die Ziffern
// verschieden sind und keine 0 dabei ist.
export function dreher(n) {
  const { z, e } = teile(n);
  return z !== e && e !== 0 && z !== 0 ? e * BUENDEL + z : null;
}

// Drei Angebote: das richtige, wenn es geht der Zahlendreher, sonst Nachbarn (einer mehr oder weniger, ein Zehner
// mehr oder weniger). Alle zweistellig und höchstens max.
function angebote(z, n, max) {
  return dreiAngebote(z, n, [dreher(n), ...z.mische([n - 1, n + 1, n - BUENDEL, n + BUENDEL])], { min: BUENDEL + 1, max });
}

// Das Beispiel, das die Hand stumm vormacht: 12 lose Würfel sind eine Stange und 2 Würfel.
export const beispiel = () => ({ bild: 'lose', offen: true, eingabe: 'buendel', zeile: null, n: 12, wahl: [21, 12, 13] });

// Zahlen von a bis b ohne glatte Zehner, gemischt
const zahlen = (z, a, b) => z.mische(Array.from({ length: b - a + 1 }, (_, i) => a + i).filter((n) => n % BUENDEL !== 0));

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed);
  const mit = (n, max, rest) => (rest.eingabe === 'tasten' ? { n, wahl: null, ...rest } : { n, wahl: angebote(z, n, max), ...rest });
  if (phase === 'entdecken') {
    // Erst eine Stange, dann zwei oder drei. Mehr lose Würfel will niemand zählen. Die 12 ist das Beispiel.
    const eine = zahlen(z, 11, 19).filter((n) => n !== beispiel().n).slice(0, 2), mehr = zahlen(z, 21, 39).slice(0, 3);
    return [...eine, ...mehr].map((n) => mit(n, 49, { bild: 'lose', offen: true, eingabe: 'buendel', zeile: null }));
  }
  if (phase === 'verbinden') {
    const klein = zahlen(z, 11, 39), mittel = zahlen(z, 21, 59).filter((n) => dreher(n)), gross = zahlen(z, 21, 99);
    const noch = (liste, schon) => liste.find((n) => !schon.includes(n));
    const a = klein.at(0), b = klein.at(1), c = noch(mittel, [a, b]), d = noch(mittel, [a, b, c]), e = noch(gross, [a, b, c, d]), f = noch(gross, [a, b, c, d, e]);
    return [
      mit(a, 49, { bild: 'felder', offen: true, eingabe: 'buendel', zeile: null }),
      mit(b, 49, { bild: 'felder', offen: true, eingabe: 'buendel', zeile: null }),
      mit(c, 99, { bild: 'stangen', offen: true, eingabe: 'zahl', zeile: 'Z+E' }),
      mit(d, 99, { bild: 'stangen', offen: true, eingabe: 'zahl', zeile: 'Z+E' }),
      mit(e, 99, { bild: 'stangen', offen: false, eingabe: 'tasten', zeile: 'Z+E' }),
      mit(f, 99, { bild: 'stangen', offen: false, eingabe: 'tasten', zeile: 'Z+_' }),
    ];
  }
  if (phase === 'anwenden') {
    // Zehn verschiedene Zahlen, jede Zehnerzahl höchstens zweimal, jede Form kommt vor.
    const formen = z.mische(['Z+E', 'Z+E', 'Z+E', 'Z+E', 'Z+_', 'Z+_', 'Z+_', '_+E', '_+E', '_+E']), gewaehlt = [];
    for (const n of zahlen(z, 11, 99)) {
      if (gewaehlt.filter((m) => teile(m).z === teile(n).z).length < 2) gewaehlt.push(n);
      if (gewaehlt.length === formen.length) break;
    }
    return gewaehlt.map((n, i) => mit(n, 99, { bild: 'stangen', offen: false, eingabe: 'tasten', zeile: formen.at(i) }));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort ausspielen: Das Bild zeigt die Zahl und daran, was der Antwort fehlt oder was sie zu viel hat.
//   z, e              so viele Stangen und Würfel hat die Antwort mit der Zahl gemeinsam
//   fehltZ, fehltE    so viele Stangen und Würfel der Zahl deckt die Antwort nicht
//   zuVielZ, zuVielE  so viele Stangen und Würfel hat die Antwort zu viel
// Beim Zahlendreher 41 statt 14 heißt das: 3 Stangen zu viel, 3 Würfel fehlen.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  const soll = teile(raetsel.n), ist = teile(gueltig ? Math.min(gesamt(raetsel, a), HOECHSTENS) : 0);
  return {
    richtig: gueltig && a === loesung(raetsel),
    z: Math.min(soll.z, ist.z), e: Math.min(soll.e, ist.e),
    fehltZ: Math.max(0, soll.z - ist.z), fehltE: Math.max(0, soll.e - ist.e),
    zuVielZ: Math.max(0, ist.z - soll.z), zuVielE: Math.max(0, ist.e - soll.e),
  };
}

// Die Rechnung als Teile für die Zeile: Zahlen, Zeichen und genau ein Feld (null).
export function zeile(raetsel) {
  const { z, e } = teile(raetsel.n), zehner = z * BUENDEL;
  if (raetsel.zeile === 'Z+E') return [zehner, '+', e, '=', null];
  if (raetsel.zeile === 'Z+_') return [zehner, '+', null, '=', raetsel.n];
  if (raetsel.zeile === '_+E') return [null, '+', e, '=', raetsel.n];
  return null;
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export const schluessel = (raetsel) => `${raetsel.zeile}|${raetsel.n}`;
export function ausSchluessel(text) {
  const [form, zahl] = String(text).split('|'), n = Number(zahl);
  if (!FORMEN.includes(form) || !Number.isInteger(n) || n < BUENDEL + 1 || n > HOECHSTENS || n % BUENDEL === 0) return null;
  return { n, wahl: null, bild: 'stangen', offen: false, eingabe: 'tasten', zeile: form };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => ['Z+E', 'Z+_', '_+E'].indexOf(r.zeile);
