// Forest of Numbers, Ort „Brüche addieren und abziehen“ (Entscheidung 72, docs/aufgaben.md).
// Die Idee: Zusammenzählen lassen sich nur gleich große Teile. Dafür schneidet man beide Brüche in dieselben Teile:
// 1/2 + 1/4 = 2/4 + 1/4 = 3/4.
// Die vier Phasen, nur als Logik:
//   spielen    zwei Stücke aneinanderlegen und größer oder kleiner machen
//   entdecken  Stücke an einem Streifen messen: erst gleiche Nenner, dann ist einer ein Vielfaches des anderen
//   verbinden  dasselbe als Sprünge von 0 bis 1, dann Nenner, die beide nicht passen, dann ohne Bild
//   anwenden   10 Rechnungen, plus und minus, gemischte Nenner
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/bruchplus.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

const ggt = (a, b) => (b ? ggt(b, a % b) : a);
export const kgv = (a, b) => (a * b) / ggt(a, b);
export const NENNER = [2, 3, 4, 5, 6, 8, 10, 12];
export const FEINSTE = 12;
export const FRAGEN_ARTEN = ['zaehler', 'nenner'];
// Der gemeinsame Nenner und wie viele dieser Teile jeder Bruch und das Ergebnis haben
export const gemeinsam = (r) => kgv(r.n1, r.n2);
export const teile1 = (r) => (r.z1 * gemeinsam(r)) / r.n1;
export const teile2 = (r) => (r.z2 * gemeinsam(r)) / r.n2;
export const summe = (r) => (r.op === '+' ? teile1(r) + teile2(r) : teile1(r) - teile2(r));
// gleich: derselbe Nenner. vielfach: Ein Nenner passt in den anderen (2 und 4). fremd: Beide müssen neu geschnitten
// werden (2 und 3), nur mit Halben, Dritteln und Vierteln.
export const art = (r) => (r.n1 === r.n2 ? 'gleich' : gemeinsam(r) === Math.max(r.n1, r.n2) ? 'vielfach' : 'fremd');
export function passt(r) {
  if (!['+', '−'].includes(r.op) || ![r.n1, r.n2].every((n) => NENNER.includes(n))) return false;
  if (![[r.z1, r.n1], [r.z2, r.n2]].every(([z, n]) => Number.isInteger(z) && z >= 1 && z < n && ggt(z, n) === 1)) return false;
  if (gemeinsam(r) > FEINSTE || (art(r) === 'fremd' && Math.max(r.n1, r.n2) > 4)) return false;
  return summe(r) >= 1 && summe(r) <= gemeinsam(r);
}
const EINZELN = NENNER.flatMap((n) => Array.from({ length: n - 1 }, (_, i) => [i + 1, n]));
export const ALLE = ['+', '−'].flatMap((op) => EINZELN.flatMap(([z1, n1]) => EINZELN.map(([z2, n2]) => ({ op, z1, n1, z2, n2 })))).filter(passt);

// ---------- Freies Spiel ----------
// Vom kleinsten zum größten Stück. Zusammen sind sie nie mehr als ein Ganzes.
export const STUECKE = [6, 4, 3, 2];
export const ANFANG = { a: 3, b: 3 };
export const WERTE_FUER_WEITER = 5;
export function aendere(lage, was, schritt) {
  const i = lage[was] + schritt;
  return i < 0 || i >= STUECKE.length ? lage : { ...lage, [was]: i };
}
export const rechnung = (lage) => ({ op: '+', z1: 1, n1: STUECKE[lage.a], z2: 1, n2: STUECKE[lage.b] });
// Zählt diese Lage für „weiter“? Nur mit zwei verschieden großen Stücken.
export const zaehlt = (lage) => lage.a !== lage.b;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, op, z1, n1, z2, n2, wahl }
//   bild    'streifen' (beide Stücke, darunter ein Streifen im gemeinsamen Schnitt) oder 'strahl' (Sprünge von 0 bis 1)
//   frage   'zaehler' (1/2 + 1/4 = ☐/4) oder 'nenner' (1/2 + 1/4 = 3/☐)
export const loesung = (r) => (r.frage === 'nenner' ? gemeinsam(r) : summe(r));

// Drei Angebote: das richtige und typische Fehler: Zähler und Nenner einfach zusammengezählt oder abgezogen, einen
// Bruch nicht neu geschnitten, einen der beiden Nenner behalten.
function angebote(z, r) {
  const q = loesung(r), h = gemeinsam(r);
  if (r.frage === 'nenner') return dreiAngebote(z, q, [r.n1 + r.n2, Math.min(r.n1, r.n2), Math.max(r.n1, r.n2), r.n1 * r.n2, q - 1], { min: 2 });
  const plus = r.op === '+';
  return dreiAngebote(z, q, [plus ? r.z1 + r.z2 : Math.abs(r.z1 - r.z2), plus ? r.z1 + teile2(r) : Math.abs(teile1(r) - r.z2), plus ? teile1(r) + r.z2 : r.z1, teile1(r), q + 1, q - 1], { max: Math.max(h, 3) });
}

// Das Beispiel, das die Hand stumm vormacht: Ein Fünftel und zwei Fünftel sind drei Fünftel.
export const beispiel = () => ({ bild: 'streifen', offen: true, eingabe: 'zahl', frage: 'zaehler', op: '+', z1: 1, n1: 5, z2: 2, n2: 5, wahl: [2, 3, 4] });

const name = (r) => `${r.op}|${r.z1}|${r.n1}|${r.z2}|${r.n2}`;
export const schluessel = (r) => `${r.frage}|${name(r)}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['+|1|5|2|5']);
  const mit = (op, welche, frage, rest, erlaubt = () => true) => {
    const frei = ALLE.filter((x) => x.op === op && art(x) === welche && erlaubt(x) && !benutzt.has(name(x)));
    // Erst ein gemeinsamer Nenner aussuchen, dann die Brüche: Sonst kämen fast nur Zehntel und Zwölftel vor.
    const h = z.wahl([...new Set(frei.map(gemeinsam))]), x = z.wahl(frei.filter((y) => gemeinsam(y) === h));
    benutzt.add(name(x));
    const r = { ...x, frage, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'streifen', offen: false, eingabe: 'tasten' };
  const klein = (x) => gemeinsam(x) <= 8;
  if (phase === 'entdecken') {
    return [mit('+', 'gleich', 'zaehler', offen('streifen'), klein), mit('+', 'gleich', 'nenner', offen('streifen'), klein),
      mit('−', 'gleich', 'zaehler', offen('streifen'), klein), mit('+', 'vielfach', 'zaehler', offen('streifen'), klein),
      mit('−', 'vielfach', 'zaehler', offen('streifen'), klein)];
  }
  if (phase === 'verbinden') {
    return [mit('+', 'vielfach', 'zaehler', offen('strahl')), mit('−', 'vielfach', 'zaehler', offen('strahl')),
      mit('+', 'fremd', 'zaehler', offen('streifen')), mit('+', 'fremd', 'nenner', offen('streifen')),
      mit('+', 'vielfach', 'zaehler', zu, klein), mit('−', 'vielfach', 'zaehler', zu, klein)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische([['+', 'gleich', 'nenner'], ['−', 'gleich', 'zaehler'], ['+', 'vielfach', 'zaehler'], ['+', 'vielfach', 'zaehler'], ['+', 'vielfach', 'zaehler'],
      ['+', 'vielfach', 'nenner'], ['−', 'vielfach', 'zaehler'], ['−', 'vielfach', 'zaehler'], ['+', 'fremd', 'zaehler'], ['−', 'fremd', 'zaehler']])
      .map(([op, welche, frage]) => mit(op, welche, frage, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild misst das Ergebnis mit so vielen oder so großen Teilen, wie die Antwort sagt.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. Ein Bruch ist ein Paar [oben, unten], null ist das Feld.
export const zeile = (r) => [[r.z1, r.n1], r.op, [r.z2, r.n2], '=', r.frage === 'nenner' ? [summe(r), null] : [null, gemeinsam(r)]];

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, op, ...zahlen] = String(text).split('|'), [z1, n1, z2, n2] = zahlen.map(Number), x = { op, z1, n1, z2, n2 };
  if (zahlen.length !== 4 || !FRAGEN_ARTEN.includes(frage) || !passt(x)) return null;
  return { ...x, frage, wahl: null, bild: 'streifen', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => ['gleich', 'vielfach', 'fremd'].indexOf(art(r));
