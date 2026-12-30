// Forest of Numbers, dritter Ort: „Malnehmen als Reihen“ (Entscheidung 5, docs/konzept.md).
// Die Idee: Gleiche Reihen kann man malnehmen. 3 Reihen mit je 4 sind 4 + 4 + 4, und das schreibt man 3 × 4.
// Die vier Phasen, nur als Logik:
//   spielen    ein Punktefeld bauen: Reihen dazu und weg, Punkte je Reihe dazu und weg. Die Rechnung zählt mit.
//   entdecken  ein Feld aus gleichen Reihen: Wie viele sind 4 + 4 + 4?
//   verbinden  dasselbe Feld mit dem neuen Zeichen: 3 × 4 = ☐, dann als Sprünge am Zahlenstrahl, dann ohne Bild
//   anwenden   10 Rechnungen: 3 × 4 = ☐
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/mal.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Ein Feld: r Reihen mit je s Punkten. Freies Spiel und Bilder: bis 5 Reihen mit je 10.
export const REIHEN_MAX = 5;
export const JE_MAX = 10;
// Der Zahlenstrahl reicht bis 25, also bis 5 × 5.
export const STRAHL_MAX = 25;
// Freies Spiel: So viele verschiedene Felder mit mindestens 2 Reihen und 2 je Reihe, bevor es weitergeht.
export const FELDER_FUER_WEITER = 5;
// Je Reihe im Anwenden: das kleine Einmaleins bis 5 × 5, dazu die 10, die das Kind vom Zehner kennt.
export const JE_ANWENDEN = [2, 3, 4, 5, 10];
// Nur auf der letzten Stufe des Anwendens: 4 × 7. Sonst übt kein Ort die kleinen Reihen mit 6 bis 9.
export const JE_WEIT = [6, 7, 8, 9];

export const produkt = ({ r, s }) => r * s;

// ---------- Freies Spiel ----------
// was: 'r' (eine Reihe dazu oder weg) oder 's' (ein Punkt je Reihe dazu oder weg). Ein Feld hat immer mindestens 1 × 1.
export function aendere(feld, was, schritt) {
  const grenze = (x, max) => Math.max(1, Math.min(max, x));
  return was === 'r' ? { r: grenze(feld.r + schritt, REIHEN_MAX), s: feld.s } : { r: feld.r, s: grenze(feld.s + schritt, JE_MAX) };
}
// Zählt dieses Feld für „weiter“? Nur echte Felder aus mehreren gleichen Reihen.
export const zaehlt = ({ r, s }) => r >= 2 && s >= 2;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, zeile, r, s, wahl }
//   bild     'feld' (Punktefeld aus r Reihen mit je s) oder 'strahl' (r Sprünge der Weite s am Zahlenstrahl)
//   offen    Das Bild ist von Anfang an zu sehen. Sonst öffnet es der Knopf mit dem Auge, das zählt als Hilfe.
//   eingabe  'zahl' (eine von drei Zahlen wählen) oder 'tasten'
//   zeile    'plus' (4 + 4 + 4 = ☐) oder 'mal' (3 × 4 = ☐)
//   wahl     bei 'zahl' drei verschiedene Zahlen, genau eine stimmt
export const loesung = produkt;

// Drei Angebote: das richtige und zwei typische Fehler. Bei „mal“ ist immer r + s dabei (das Zeichen als Plus
// gelesen), sonst eine Reihe zu viel oder zu wenig.
function angebote(z, raetsel) {
  const { r, s } = raetsel, n = r * s;
  const reihe = z.mische([n - s, n + s]), nah = z.mische([n - 1, n + 1, n - r, n + r]);
  return dreiAngebote(z, n, [...(raetsel.zeile === 'mal' ? [r + s] : []), ...reihe, ...nah], { schritt: s });
}

// Das Beispiel, das die Hand stumm vormacht: 2 Reihen mit je 3 sind 3 + 3 = 6.
export const beispiel = () => ({ bild: 'feld', offen: true, eingabe: 'zahl', zeile: 'plus', r: 2, s: 3, wahl: [5, 6, 9] });

const gleich = (a, b) => a.r === b.r && a.s === b.s;
// Alle Felder mit r aus reihen und s aus je, gemischt
const felder = (z, reihen, je) => z.mische(reihen.flatMap((r) => je.map((s) => ({ r, s }))));

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed);
  const mit = (feld, rest) => {
    const r = { ...feld, wahl: null, ...rest };
    return r.eingabe === 'zahl' ? { ...r, wahl: angebote(z, r) } : r;
  };
  if (phase === 'entdecken') {
    // Erst zwei Reihen, dann drei, dann vier. Das Beispiel 2 × 3 kommt nicht noch einmal.
    const zwei = felder(z, [2], [2, 4, 5]).slice(0, 2), drei = felder(z, [3], [2, 3, 4, 5]).slice(0, 2), vier = felder(z, [4], [2, 3, 4, 5]).slice(0, 1);
    return [...zwei, ...drei, ...vier].map((f) => mit(f, { bild: 'feld', offen: true, eingabe: 'zahl', zeile: 'plus' }));
  }
  if (phase === 'verbinden') {
    // 2 × 2 fehlt, weil dort 2 + 2 dasselbe ergibt und das neue Zeichen nichts Neues zeigt.
    const alle = felder(z, [2, 3, 4, 5], [2, 3, 4, 5]).filter((f) => !(f.r === 2 && f.s === 2));
    const klein = alle.filter((f) => f.r <= 4), [a, b] = klein, rest = alle.filter((f) => !gleich(f, a) && !gleich(f, b));
    const [c, d, e, f] = rest;
    return [
      mit(a, { bild: 'feld', offen: true, eingabe: 'zahl', zeile: 'mal' }),
      mit(b, { bild: 'feld', offen: true, eingabe: 'zahl', zeile: 'mal' }),
      mit(c, { bild: 'strahl', offen: true, eingabe: 'zahl', zeile: 'mal' }),
      mit(d, { bild: 'strahl', offen: true, eingabe: 'zahl', zeile: 'mal' }),
      mit(e, { bild: 'feld', offen: false, eingabe: 'tasten', zeile: 'mal' }),
      mit(f, { bild: 'feld', offen: false, eingabe: 'tasten', zeile: 'mal' }),
    ];
  }
  if (phase === 'anwenden') {
    // Zehn verschiedene Rechnungen, jede Zahl der Reihen höchstens dreimal, die 10 je Reihe höchstens zweimal.
    const gewaehlt = [];
    for (const f of felder(z, [2, 3, 4, 5], JE_ANWENDEN)) {
      const zuOft = gewaehlt.filter((g) => g.r === f.r).length >= 3 || (f.s === 10 && gewaehlt.filter((g) => g.s === 10).length >= 2);
      if (!zuOft) gewaehlt.push(f);
      if (gewaehlt.length === 10) break;
    }
    return gewaehlt.map((f) => mit(f, { bild: 'feld', offen: false, eingabe: 'tasten', zeile: 'mal' }));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort ausspielen: Das Bild zeigt alle Punkte und daran, wie viele der Antwort fehlen oder zu viel sind.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  const n = produkt(raetsel), ist = gueltig ? a : 0;
  return { richtig: gueltig && a === n, antwort: ist, fehlt: Math.max(0, n - ist), zuViel: Math.max(0, ist - n) };
}

// Die Rechnung als Teile für die Zeile: Zahlen, Zeichen und genau ein Feld (null).
export function zeile(raetsel) {
  const { r, s } = raetsel;
  if (raetsel.zeile === 'mal') return [r, '×', s, '=', null];
  if (raetsel.zeile === 'plus') return [...Array.from({ length: r }, (_, i) => (i ? ['+', s] : [s])).flat(), '=', null];
  return null;
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export const schluessel = (raetsel) => `${raetsel.zeile}|${raetsel.r}|${raetsel.s}`;
export function ausSchluessel(text) {
  const [form, a, b] = String(text).split('|'), r = Number(a), s = Number(b);
  if (form !== 'mal' || !Number.isInteger(r) || !Number.isInteger(s) || r < 2 || r > REIHEN_MAX || ![...JE_ANWENDEN, ...JE_WEIT].includes(s)) return null;
  return { r, s, wahl: null, bild: 'feld', offen: false, eingabe: 'tasten', zeile: 'mal' };
}

// Rechnungen, die es nur auf der letzten Stufe gibt: 2 bis 5 Reihen mit je 6 bis 9
export const dazu = (z) => felder(z, [2, 3, 4, 5], JE_WEIT).map((f) => ausSchluessel(`mal|${f.r}|${f.s}`));
// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.s >= 6 && r.s <= 9 ? 2 : r.s === 3 || r.s === 4 ? 1 : 0;
