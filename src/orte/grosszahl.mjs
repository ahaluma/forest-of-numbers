// Forest of Numbers, Ort „Große Zahlen“ (Entscheidung 51, docs/aufgaben.md).
// Die Idee: Tausender zählt man wie Einer. 47 000 sind 47 Tausender, und in der Stellentafel wiederholen sich
// Einer, Zehner und Hunderter eine Gruppe weiter links. 1 000 Tausender sind eine Million.
// Alle Zahlen eines Rätsels sind in Tausendern gespeichert: n = 47 heißt 47 000.
// Die vier Phasen, nur als Logik:
//   spielen    eine Zahl in der Stellentafel bauen (+1 000, +10 000, +100 000), oben steht 347 000 = 347 × 1 000
//   entdecken  die Stellentafel lesen: 47 000 = ☐ × 1 000, dann eine einzelne Stelle: 47 000 = ☐0 000 + 7 000
//   verbinden  der Zahlenstrahl bis 100 000 und bis zur Million: 30 000 + 40 000 = ☐ 000, dann ohne Bild
//   anwenden   10 Rechnungen: vier Tausender zählen, drei zusammenzählen, drei einzelne Stellen
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/grosszahl.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const FRAGEN_ARTEN = ['tausend', 'plus', 'stelle'];
// Eine Zahl mit schmalem Abstand zwischen den Dreiergruppen: 47 000. Der Abstand ist in jeder Sprache lesbar,
// Punkt und Komma wären es nicht.
export const schreibe = (zahl) => String(zahl).replace(/\B(?=(\d{3})+$)/g, '\u202f');
const T = (n) => schreibe(n * 1000);

// ---------- Freies Spiel ----------
// Die Zahl in Tausendern, von 0 bis 999.
export const ANFANG = 8, SPIEL_MAX = 999, WERTE_FUER_WEITER = 5, SCHRITTE = [-10, 1, 10, 100];
export const aendere = (n, schritt) => (n + schritt < 0 || n + schritt > SPIEL_MAX ? n : n + schritt);
// Zählt diese Zahl für „weiter“? Jede ab 10 000.
export const zaehlt = (n) => n >= 10;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, n, b, wahl }
//   bild    'tafel' (die Stellentafel mit zwei Gruppen) oder 'strahl' (ein Zahlenstrahl bis 100 000 oder 1 000 000)
//   frage   'tausend' (n Tausender: 47 000 = ☐ × 1 000), 'plus' (n + b Tausender: 30 000 + 40 000 = ☐ 000) oder
//           'stelle' (b ist 10 oder 100: 47 000 = ☐0 000 + 7 000). Bei 'tausend' ist b 0.
const ziffer = (n, b) => Math.floor(n / b) % 10;
export const loesung = (r) => (r.frage === 'tausend' ? r.n : r.frage === 'plus' ? r.n + r.b : ziffer(r.n, r.b));
export function passt(frage, n, b) {
  if (![n, b].every(Number.isInteger)) return false;
  if (frage === 'tausend') return b === 0 && n >= 2 && n <= 1000;
  if (frage === 'plus') return n >= 2 && b >= 2 && n + b <= 999 && n !== b;
  // Gefragt ist immer die erste Ziffer: 47 000 = ☐0 000 + 7 000. Sie ist mindestens 2 und kommt in der Zahl nur einmal vor, der Rest ist nicht 0.
  return frage === 'stelle' && (b === 10 || b === 100) && n >= 2 * b && n < 10 * b && ziffer(n, b) >= 2 && n - ziffer(n, b) * b > 0
    && String(n).split('').filter((z) => z === String(ziffer(n, b))).length === 1;
}

// Drei Angebote: das richtige und typische Fehler: eine Null zu viel oder zu wenig gezählt (47 000 = 470 × 1 000),
// knapp daneben. Bei der Stelle: eine andere Ziffer derselben Zahl.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = r.frage === 'stelle' ? [...z.mische(String(r.n).split('').map(Number)), q + 1, q - 1, q + 2]
    : [...z.mische([q * 10, q % 10 === 0 ? q / 10 : q * 100]), ...z.mische([q + 1, q - 1, q + 10])];
  return dreiAngebote(z, q, typisch, { max: r.frage === 'stelle' ? 9 : 9999 });
}

// Das Beispiel, das die Hand stumm vormacht: 3 000 sind 3 Tausender.
export const beispiel = () => ({ bild: 'tafel', offen: true, eingabe: 'zahl', frage: 'tausend', n: 3, b: 0, wahl: [30, 3, 300] });

export const schluessel = (r) => `${r.frage}|${r.n}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['tausend|3|0']);
  // Ein Rätsel, das noch nicht vorkam. n aus [n0, n1] in Schritten von nSchritt. b: fest (Stelle), 0 oder ein Bereich (plus).
  const mit = (frage, [n0, n1, nSchritt = 1], bWahl, rest) => {
    for (;;) {
      const n = z.zahl(Math.ceil(n0 / nSchritt), Math.floor(n1 / nSchritt)) * nSchritt;
      const b = Array.isArray(bWahl) ? z.zahl(Math.ceil(bWahl[0] / nSchritt), Math.floor(bWahl[1] / nSchritt)) * nSchritt : bWahl;
      if (!passt(frage, n, b) || benutzt.has(`${frage}|${n}|${b}`) || benutzt.has(`${frage}|${b}|${n}`)) continue;
      benutzt.add(`${frage}|${n}|${b}`);
      // Zusammenzählen zeigt auch zugedeckt der Zahlenstrahl, alles andere die Stellentafel.
      const r = { frage, n, b, wahl: null, ...rest, ...(frage === 'plus' ? { bild: 'strahl' } : {}) };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const tafel = { bild: 'tafel', offen: true, eingabe: 'zahl' }, strahl = { bild: 'strahl', offen: true, eingabe: 'zahl' }, zu = { bild: 'tafel', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [mit('tausend', [4, 9], 0, tafel), mit('tausend', [12, 98], 0, tafel), mit('tausend', [120, 980, 10], 0, tafel), mit('stelle', [21, 99], 10, tafel), mit('stelle', [210, 990, 10], 100, tafel)];
  }
  if (phase === 'verbinden') {
    return [mit('plus', [10, 60, 10], [10, 40, 10], strahl), mit('plus', [100, 600, 100], [100, 300, 100], strahl), mit('tausend', [1000, 1000], 0, strahl), mit('stelle', [121, 989], 100, tafel),
      mit('tausend', [105, 995, 5], 0, zu), mit('plus', [15, 400, 5], [15, 400, 5], zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische(['tausend', 'tausend', 'tausend', 'tausend', 'plus', 'plus', 'plus', 'stelle10', 'stelle10', 'stelle100'])
      .map((art) => (art === 'tausend' ? mit('tausend', [11, 999], 0, zu) : art === 'plus' ? mit('plus', [10, 600, 10], [10, 390, 10], zu) : mit('stelle', art === 'stelle10' ? [21, 99] : [121, 989], art === 'stelle10' ? 10 : 100, zu)));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild klammert die Tausender zusammen.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld. Die Nullen stehen schon da: Das Kind tippt nur, was davor fehlt.
export function zeile(r) {
  if (r.frage === 'tausend') return [T(r.n), '=', null, '×', T(1)];
  if (r.frage === 'plus') return [T(r.n), '+', T(r.b), '=', null, '\u202f000'];
  return [T(r.n), '=', null, T(r.b).slice(1), '+', T(r.n - ziffer(r.n, r.b) * r.b)];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const teile = String(text).split('|'), [frage] = teile, [n, b] = teile.slice(1).map(Number);
  if (teile.length !== 3 || !FRAGEN_ARTEN.includes(frage) || !passt(frage, n, b)) return null;
  return { frage, n, b, wahl: null, bild: frage === 'plus' ? 'strahl' : 'tafel', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => ['tausend', 'stelle', 'plus'].indexOf(r.frage);
