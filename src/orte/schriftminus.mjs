// Forest of Numbers, Ort „Schriftlich minus“ (Entscheidung 53, docs/aufgaben.md).
// Die Idee: Große Zahlen zieht man Stelle für Stelle ab, von rechts nach links. Reicht es in einer Stelle nicht,
// wird aus der Stelle links daneben eins geholt und zu zehn gemacht: entbündeln. 352 − 178: 2 − 8 geht nicht,
// ein Zehner wird zu zehn Einern, 12 − 8 = 4.
// Die vier Phasen, nur als Logik:
//   spielen    von 352 gelbe Zahlen abziehen (±1, ±10), das Bild rechnet Stelle für Stelle mit und entbündelt
//   entdecken  die Stellentafel mit Plättchen: erst ohne Entbündeln, dann bei den Einern, bei den Zehnern, bei beiden
//   verbinden  dieselbe Rechnung untereinander geschrieben, dann ohne Bild: Das Kind tippt Ziffer für Ziffer von rechts
//   anwenden   10 Rechnungen mit Entbündeln: drei bei den Einern, drei bei den Zehnern, vier mit beiden
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/schriftminus.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Die Ziffern einer Zahl: [Hunderter, Zehner, Einer]
export const stellen = (n) => [Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
// Die Schritte einer Rechnung von rechts nach links. Je Spalte:
//   { i, oben, geliehen, holt, wert, unten, ziffer }
//   geliehen  diese Spalte hat eins nach rechts abgegeben
//   holt      diese Spalte holt sich zehn von links
//   wert      was nach Abgeben und Holen oben liegt, davon wird unten abgezogen
export function schritte(a, b) {
  const x = stellen(a), y = stellen(b), aus = [];
  let geliehen = false;
  for (let i = 2; i >= 0; i--) {
    const hat = x[i] - (geliehen ? 1 : 0), holt = hat < y[i], wert = hat + (holt ? 10 : 0);
    aus.push({ i, oben: x[i], geliehen, holt, wert, unten: y[i], ziffer: wert - y[i] });
    geliehen = holt;
  }
  return aus;
}
export const ARTEN = ['kein', 'einer', 'zehner', 'beide'];
// Wo wird entbündelt? 'einer': ein Zehner wird zu zehn Einern. 'zehner': ein Hunderter wird zu zehn Zehnern.
export function art(a, b) {
  const [einer, zehner] = schritte(a, b).map((s) => s.holt);
  return einer && zehner ? 'beide' : einer ? 'einer' : zehner ? 'zehner' : 'kein';
}
// Der häufigste Fehler: in jeder Stelle die kleinere Ziffer von der größeren abgezogen (352 − 178 = 226)
export function kleinerVonGroesser(a, b) {
  const x = stellen(a), y = stellen(b);
  return Math.abs(x[0] - y[0]) * 100 + Math.abs(x[1] - y[1]) * 10 + Math.abs(x[2] - y[2]);
}

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, a, b, wahl }: gefragt ist immer a − b.
//   bild    'tafel' (drei Spalten mit blauen Plättchen, darunter in Gelb, was weggeht) oder 'schrift' (untereinander).
//           Wo getippt wird, steht die Rechnung selbst untereinander. Hinter dem Auge liegt deshalb die Tafel.
export const loesung = (r) => r.a - r.b;
// Passt diese Rechnung? b ab 11 und nicht auf 0 endend, a höchstens 999, es bleiben mindestens 11. Und: Holen die
// Einer, dann hat a mindestens einen Zehner. Über eine Null hinweg geholt wird
// erst auf der letzten Stufe (ueberNull).
export function passt(a, b) {
  if (![a, b].every(Number.isInteger) || b < 11 || b % 10 === 0 || a > 999 || a - b < 11) return false;
  return !ueberNull(a, b);
}
// Wird über eine Null hinweg geholt? 304 − 128: Die Einer brauchen einen Zehner, aber dort steht eine Null.
// Das gibt es nur auf der letzten Stufe des Anwendens (dazu).
export function ueberNull(a, b) {
  const [, az, ae] = stellen(a), [, , be] = stellen(b);
  return az === 0 && ae < be;
}

// ---------- Freies Spiel ----------
// Die blaue Zahl steht fest, die gelbe wächst von 0 bis 99.
export const BLAU = 352, ANFANG = 2, GELB_MAX = 99, WERTE_FUER_WEITER = 5, SCHRITTE = [-10, -1, 1, 10];
export const aendere = (b, schritt) => (b + schritt < 0 || b + schritt > GELB_MAX ? b : b + schritt);
// Zählt diese Lage für „weiter“? Jede Rechnung, in der entbündelt wird.
export const zaehlt = (b) => art(BLAU, b) !== 'kein';

// Drei Angebote: das richtige und typische Fehler: die kleinere von der größeren Ziffer abgezogen, einen Zehner
// oder Hunderter daneben.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = [kleinerVonGroesser(r.a, r.b), ...z.mische(q < 100 ? [q + 10, q - 10] : [q + 10, q - 10, q + 100, q - 100]), q + 1, q - 1];
  return dreiAngebote(z, q, typisch, { schritt: 10, max: 999 });
}

// Das Beispiel, das die Hand stumm vormacht: 35 − 12, noch ohne Entbündeln.
export const beispiel = () => ({ bild: 'tafel', offen: true, eingabe: 'zahl', a: 35, b: 12, wahl: [33, 23, 24] });

export const schluessel = (r) => `${r.a}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['35|12']);
  // Eine Rechnung dieser Art, die in dieser Runde noch nicht vorkam. zwei: beide Zahlen zweistellig.
  const mit = (welche, rest, zwei = false) => {
    for (;;) {
      const a = zwei ? z.zahl(31, 98) : z.zahl(231, 989), b = zwei ? z.zahl(12, a - 11) : z.zahl(112, a - 11);
      if (!passt(a, b) || art(a, b) !== welche || benutzt.has(`${a}|${b}`)) continue;
      benutzt.add(`${a}|${b}`);
      const r = { a, b, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'tafel', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    const t = offen('tafel');
    return [mit('einer', t, true), mit('kein', t), mit('einer', t), mit('zehner', t), mit('beide', t)];
  }
  if (phase === 'verbinden') {
    const s = offen('schrift');
    return [mit('einer', s), mit('zehner', s), mit('beide', s), mit('beide', offen('tafel')), mit('einer', zu), mit('beide', zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische(['einer', 'einer', 'einer', 'zehner', 'zehner', 'zehner', 'beide', 'beide', 'beide', 'beide']).map((welche) => mit(welche, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild rechnet Stelle für Stelle vor.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld.
export const zeile = (r) => [r.a, '−', r.b, '=', null];

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const teile = String(text).split('|'), [a, b] = teile.map(Number);
  if (teile.length !== 2 || !(passt(a, b) || passtNull(a, b)) || art(a, b) === 'kein') return null;
  return { a, b, wahl: null, bild: 'tafel', offen: false, eingabe: 'tasten' };
}

const passtNull = (a, b) => [a, b].every(Number.isInteger) && a >= 201 && a <= 908 && b >= 112 && b % 10 !== 0 && a - b >= 11 && ueberNull(a, b);
export function dazu(z) {
  const liste = new Set();
  while (liste.size < 8) { const a = z.zahl(2, 9) * 100 + z.zahl(1, 8), b = z.zahl(112, 799); if (passtNull(a, b)) liste.add(`${a}|${b}`); }
  return [...liste].map(ausSchluessel);
}
// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => ueberNull(r.a, r.b) ? 2 : art(r.a, r.b) === 'beide' ? 1 : 0;
