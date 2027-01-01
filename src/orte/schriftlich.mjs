// Forest of Numbers, Ort „Schriftlich plus“ (Entscheidung 47, docs/aufgaben.md).
// Die Idee: Große Zahlen zählt man Stelle für Stelle zusammen, von rechts nach links. Sind es in einer Stelle zehn
// oder mehr, wandert eine Eins in die nächste Stelle: der Übertrag. 347 + 285: 7 + 5 = 12, schreibe 2, merke 1.
// Die vier Phasen, nur als Logik:
//   spielen    zu 158 gelbe Plättchen legen (+1, +10), das Bild rechnet Stelle für Stelle mit und zeigt den Übertrag
//   entdecken  die Stellentafel mit Plättchen: erst ohne Übertrag, dann einer bei den Einern, dann bei den Zehnern, dann beide
//   verbinden  dieselbe Rechnung untereinander geschrieben, dann ohne Bild: Das Kind tippt Ziffer für Ziffer von rechts
//   anwenden   10 Rechnungen mit Übertrag: drei bei den Einern, drei bei den Zehnern, vier mit beiden
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/schriftlich.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Die Ziffern einer Zahl: [Hunderter, Zehner, Einer]
export const stellen = (n) => [Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
// Wo gibt es einen Übertrag? { einer, zehner }: aus den Einern in die Zehner, aus den Zehnern in die Hunderter
export function uebertraege(a, b) {
  const [, az, ae] = stellen(a), [, bz, be] = stellen(b), einer = ae + be >= 10;
  return { einer, zehner: az + bz + (einer ? 1 : 0) >= 10 };
}
export const ARTEN = ['kein', 'einer', 'zehner', 'beide'];
export function art(a, b) {
  const u = uebertraege(a, b);
  return u.einer && u.zehner ? 'beide' : u.einer ? 'einer' : u.zehner ? 'zehner' : 'kein';
}
// Der häufigste Fehler: jede Stelle für sich gerechnet und den Übertrag vergessen (347 + 285 = 522)
export function ohneUebertrag(a, b) {
  const x = stellen(a), y = stellen(b);
  return ((x[0] + y[0]) % 10) * 100 + ((x[1] + y[1]) % 10) * 10 + ((x[2] + y[2]) % 10);
}

// ---------- Freies Spiel ----------
// Die blaue Zahl steht fest, die gelbe wächst von 0 bis 99.
export const BLAU = 158, ANFANG = 1, GELB_MAX = 99, WERTE_FUER_WEITER = 5, SCHRITTE = [-10, -1, 1, 10];
export const aendere = (b, schritt) => (b + schritt < 0 || b + schritt > GELB_MAX ? b : b + schritt);
// Zählt diese Lage für „weiter“? Jede Rechnung mit einem Übertrag.
export const zaehlt = (b) => art(BLAU, b) !== 'kein';

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, a, b, wahl }: gefragt ist immer a + b.
//   bild    'tafel' (drei Spalten mit blauen und gelben Plättchen) oder 'schrift' (die Zahlen untereinander).
//           Wo getippt wird, steht die Rechnung selbst untereinander. Hinter dem Auge liegt deshalb die Tafel.
export const loesung = (r) => r.a + r.b;
// Passt diese Rechnung? Beide Zahlen ab 11, keine endet auf 0, zusammen höchstens 999.
export const passt = (a, b) => [a, b].every((n) => Number.isInteger(n) && n >= 11 && n % 10 !== 0) && a + b <= 999;

// Drei Angebote: das richtige und typische Fehler: den Übertrag vergessen, einen Zehner oder Hunderter daneben.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = [ohneUebertrag(r.a, r.b), ...z.mische(q < 100 ? [q + 10, q - 10] : [q + 10, q - 10, q + 100, q - 100]), q + 1, q - 1];
  return dreiAngebote(z, q, typisch, { schritt: 10, min: 10, max: 999 });
}

// Das Beispiel, das die Hand stumm vormacht: 12 + 23, noch ohne Übertrag.
export const beispiel = () => ({ bild: 'tafel', offen: true, eingabe: 'zahl', a: 12, b: 23, wahl: [45, 35, 36] });

export const schluessel = (r) => `${r.a}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['12|23']);
  // Eine Rechnung dieser Art, die in dieser Runde noch nicht vorkam. zwei: beide Zahlen zweistellig.
  const mit = (welche, rest, zwei = false) => {
    for (;;) {
      const a = zwei ? z.zahl(12, 68) : z.zahl(112, 789), b = zwei ? z.zahl(12, 99 - a > 12 ? Math.min(79, 99 - a) : 12) : z.zahl(112, Math.max(112, 999 - a));
      if (!passt(a, b) || art(a, b) !== welche || (zwei && a + b > 99) || benutzt.has(`${a}|${b}`) || benutzt.has(`${b}|${a}`)) continue;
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
export const zeile = (r) => [r.a, '+', r.b, '=', null];

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const teile = String(text).split('|'), [a, b] = teile.map(Number);
  if (teile.length !== 2 || !passt(a, b) || art(a, b) === 'kein') return null;
  return { a, b, wahl: null, bild: 'tafel', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => art(r.a, r.b) === 'beide' ? 1 : 0;
