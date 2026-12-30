// Forest of Numbers, Ort „Schriftlich mal mit zwei Stellen“ (Entscheidung 82, docs/aufgaben.md).
// Die Idee: Mal 14 ist mal 10 und mal 4. 23 × 14 = 230 + 92 = 322. Als Rechteck sind das zwei Streifen aus vier Teilen.
// Die vier Phasen, nur als Logik:
//   spielen    ein Rechteck höher und niedriger machen, die zwei Streifen zählen mit
//   entdecken  das geteilte Rechteck: Teile zusammenzählen, den Zehner-Streifen finden, dann alles
//   verbinden  dieselbe Rechnung untereinander, zwei Zeilen und die Summe, dann ohne Bild
//   anwenden   10 Rechnungen, zweistellig mal zweistellig
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/grossmal.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const FRAGEN_ARTEN = ['summe', 'streifen', 'ganz'];
export const zehner = (n) => n - (n % 10);
// Die zwei Streifen: [mal die Zehner, mal die Einer]
export const streifen = (a, b) => [a * zehner(b), a * (b % 10)];
// Die vier Teile, Streifen für Streifen: 20 × 10, 3 × 10, 20 × 4, 3 × 4
export const vierTeile = (a, b) => [zehner(b), b % 10].map((y) => [zehner(a), a % 10].map((x) => x * y));
// Typische Fehler. Die Null vergessen: 23 × 1 + 23 × 4. Nur Zehner mal Zehner und Einer mal Einer: 200 + 12.
export const ohneNull = (a, b) => (a * zehner(b)) / 10 + a * (b % 10);
export const nurGerade = (a, b) => zehner(a) * zehner(b) + (a % 10) * (b % 10);

// ---------- Freies Spiel ----------
// Eine Lage ist b von 11 bis 29, ohne Null am Ende. Breit ist das Rechteck immer BREIT_A.
export const BREIT_A = 12, ANFANG = 11, WERTE_FUER_WEITER = 5, SCHRITTE = [-10, 10, -1, 1];
export function aendere(b, schritt) {
  const neu = b + schritt;
  return neu < 11 || neu > 29 || neu % 10 === 0 || (Math.abs(schritt) === 1 && zehner(neu) !== zehner(b)) ? b : neu;
}
export const zaehlt = (b) => b !== ANFANG;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, a, b, wahl }
//   bild    'feld' (ein Rechteck aus vier Teilen) oder 'schrift' (untereinander)
//   frage   'summe' (230 + 92 = ☐), 'streifen' (23 × 14 = ☐ + 92) oder 'ganz' (23 × 14 = ☐)
export const loesung = (r) => (r.frage === 'streifen' ? streifen(r.a, r.b)[0] : r.a * r.b);
export const passt = (frage, a, b) => FRAGEN_ARTEN.includes(frage) && [a, b].every((n) => Number.isInteger(n) && n >= 12 && n <= 99 && n % 10 !== 0) && a * b <= 2999;

function angebote(z, r) {
  const q = loesung(r), { a, b } = r;
  const typisch = r.frage === 'streifen' ? [q / 10, q + 10 * z.wahl([-1, 1]), q + 100, zehner(a) * zehner(b)] : r.frage === 'summe' ? [...z.mische([q - 100, q + 100]), q + 10, q - 10] : [...z.mische([ohneNull(a, b), nurGerade(a, b)]), q + 100, q - 100];
  // Eines der zwei falschen Angebote ist größer als die Lösung, sonst wäre die größte Zahl oft richtig
  const klein = typisch.filter((x) => x < q), gross = [q + 100, q + 10 * (1 + (b % 10))];
  return dreiAngebote(z, q, z.wahl([true, false]) ? [klein.at(0) ?? q - 100, z.wahl(gross)] : typisch, { schritt: 10, min: 10, max: 9999 });
}

// Das Beispiel, das die Hand stumm vormacht: 12 × 13 = 120 + 36
export const beispiel = () => ({ bild: 'feld', offen: true, eingabe: 'zahl', frage: 'summe', a: 12, b: 13, wahl: [146, 156, 256] });

export const schluessel = (r) => `${r.frage}|${r.a}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['12|13']);
  const mit = (frage, [a0, a1], [b0, b1], rest) => {
    for (;;) {
      const a = z.zahl(a0, a1), b = z.zahl(b0, b1);
      if (!passt(frage, a, b) || benutzt.has(`${a}|${b}`) || benutzt.has(`${b}|${a}`)) continue;
      benutzt.add(`${a}|${b}`);
      const r = { frage, a, b, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'schrift', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') return [mit('summe', [12, 29], [12, 16], offen('feld')), mit('summe', [21, 39], [12, 19], offen('feld')), mit('streifen', [12, 39], [12, 19], offen('feld')), mit('streifen', [12, 39], [21, 34], offen('feld')), mit('ganz', [12, 29], [12, 19], offen('feld'))];
  if (phase === 'verbinden') return [mit('ganz', [12, 29], [12, 19], offen('schrift')), mit('streifen', [21, 49], [21, 39], offen('schrift')), mit('ganz', [21, 49], [21, 39], offen('feld')), mit('ganz', [21, 59], [21, 39], offen('schrift')), mit('ganz', [12, 29], [12, 19], zu), mit('ganz', [21, 49], [12, 29], zu)];
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische([0, 0, 0, 0, 0, 1, 1, 1, 1, 1]).map((schwer) => (schwer ? mit('ganz', [21, 79], [21, 49], zu) : mit('ganz', [12, 49], [12, 19], zu)));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild rechnet Streifen für Streifen vor.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile, null ist das Feld.
export function zeile(r) {
  const [oben, unten] = streifen(r.a, r.b);
  return r.frage === 'summe' ? [oben, '+', unten, '=', null] : r.frage === 'streifen' ? [r.a, '×', r.b, '=', null, '+', unten] : [r.a, '×', r.b, '=', null];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, ...zahlen] = String(text).split('|'), [a, b] = zahlen.map(Number);
  return zahlen.length === 2 && frage === 'ganz' && passt(frage, a, b) ? { frage, a, b, wahl: null, bild: 'schrift', offen: false, eingabe: 'tasten' } : null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.b < 20 ? 0 : 1;
