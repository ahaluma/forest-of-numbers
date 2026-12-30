// Forest of Numbers, Ort „Brüche vergleichen“ (Entscheidung 35, docs/aufgaben.md).
// Die Idee: Welcher Bruch größer ist, sieht man an zwei gleich langen Streifen. Bei gleichen Teilen zählt, wie viele
// gefärbt sind (3/8 < 5/8). Bei gleich vielen Teilen zählt, wie groß ein Teil ist: Je mehr Teile das Ganze hat,
// desto kleiner ist jedes (1/3 > 1/5). Und verschiedene Brüche können gleich groß sein (1/2 = 2/4).
// Die vier Phasen, nur als Logik:
//   spielen    unter dem halben blauen Streifen einen gelben teilen und färben, das Zeichen dazwischen ändert sich mit
//   entdecken  zwei Streifen: erst gleiche Teile, dann gleich viele Teile, dann gleich große Brüche
//   verbinden  dieselben Brüche als zwei Stellen am Zahlenstrahl von 0 bis 1, dann ohne Bild
//   anwenden   10 Vergleiche
// Die Antwort ist eines der drei Zeichen <, = und >. Gezeichnet wird in app/orte/bruchvgl.mjs.
import { zufall } from '../zufall.mjs';

export const ZEICHEN = ['<', '=', '>'];
export const NENNER = [2, 3, 4, 5, 6, 8, 10];
// Ein Bruch: { k, n }: k von n Teilen. Hier immer weniger als ein Ganzes.
export const vergleiche = (a, b) => { const d = a.k * b.n - b.k * a.n; return d < 0 ? '<' : d > 0 ? '>' : '='; };

// ---------- Freies Spiel ----------
// Der blaue Streifen bleibt bei 1/2. Der gelbe hat 2 bis 8 Teile, davon mindestens eines und nicht alle gefärbt.
export const FEST = { k: 1, n: 2 };
export const ANFANG = { k: 1, n: 3 };
export const TEILE_MAX = 8;
// was: 'n' (ein Teil mehr oder weniger) oder 'k' (ein gefärbtes Teil mehr oder weniger)
export function aendere(b, was, schritt) {
  const grenze = (x, min, max) => Math.max(min, Math.min(max, x));
  if (was === 'n') { const n = grenze(b.n + schritt, 2, TEILE_MAX); return { n, k: Math.min(b.k, n - 1) }; }
  return { n: b.n, k: grenze(b.k + schritt, 1, b.n - 1) };
}

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, art, a, b, wahl }: a ☐ b
//   bild   'streifen' (zwei gleich lange Streifen übereinander) oder 'strahl' (zwei Stellen zwischen 0 und 1)
//   art    'nenner' (gleiche Teile), 'zaehler' (gleich viele Teile), 'gleich' (gleich groß), 'vielfach' (die Teile
//          des einen sind die halben oder drittel Teile des anderen, etwa 3/4 und 5/8)
export const ARTEN = ['nenner', 'zaehler', 'gleich', 'vielfach'];
export const loesung = (r) => vergleiche(r.a, r.b);
export function artVon(a, b) {
  if (a.n === b.n) return a.k === b.k ? null : 'nenner';
  if (vergleiche(a, b) === '=') return 'gleich';
  if (a.k === b.k) return 'zaehler';
  return Math.max(a.n, b.n) % Math.min(a.n, b.n) === 0 ? 'vielfach' : null;
}
const gueltig = (x) => Number.isInteger(x.k) && NENNER.includes(x.n) && x.k >= 1 && x.k < x.n;

// Das Beispiel, das die Hand stumm vormacht: 1 von 4 Teilen ist weniger als 3 von 4.
export const beispiel = () => ({ bild: 'streifen', offen: true, eingabe: 'zahl', art: 'nenner', a: { k: 1, n: 4 }, b: { k: 3, n: 4 }, wahl: ZEICHEN });

const text = (x) => `${x.k}/${x.n}`;
export const schluessel = (r) => `${text(r.a)}|${text(r.b)}`;

// Ein Paar dieser Art. nenner: welche Nenner erlaubt sind.
function paar(z, art, nenner) {
  if (art === 'nenner') { const n = z.wahl(nenner.filter((x) => x >= 3)), [k1, k2] = z.mische(Array.from({ length: n - 1 }, (_, i) => i + 1)); return [{ k: k1, n }, { k: k2, n }]; }
  if (art === 'zaehler') { const [n1, n2] = z.mische(nenner.filter((x) => x >= 3)), k = z.zahl(1, Math.min(3, n1 - 1, n2 - 1)); return [{ k, n: n1 }, { k, n: n2 }]; }
  // Ein Bruch und derselbe mit m Mal so vielen Teilen
  const m = z.wahl([2, 2, 3, 4, 5]), n = z.wahl(nenner.filter((x) => nenner.includes(x * m))), k = z.zahl(1, n - 1);
  if (art === 'gleich') return z.mische([{ k, n }, { k: k * m, n: n * m }]);
  // vielfach: knapp daneben, ein oder zwei kleine Teile mehr oder weniger
  const j = k * m + z.wahl([-2, -1, 1, 2]);
  return z.mische([{ k, n }, { k: j, n: n * m }]);
}

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), schon = new Set([schluessel(beispiel())]);
  // Ein neues Paar dieser Art mit diesem Zeichen (oder egal), das in dieser Runde noch nicht vorkam
  const neu = (art, zeichen, rest, nenner = NENNER) => {
    for (let versuch = 0; ; versuch++) {
      const [a, b] = paar(z, art, nenner), r = { a, b, art, wahl: ZEICHEN, eingabe: 'zahl', ...rest };
      if (!gueltig(a) || !gueltig(b) || artVon(a, b) !== art || (zeichen && loesung(r) !== zeichen)) continue;
      if (versuch < 2000 && schon.has(schluessel(r))) continue;
      schon.add(schluessel(r));
      return r;
    }
  };
  const [x, y] = z.mische(['<', '>']), klein = [2, 3, 4, 5, 6, 8];
  const offen = (bild) => ({ bild, offen: true }), zu = { bild: 'streifen', offen: false };
  if (phase === 'entdecken') {
    return [neu('nenner', x, offen('streifen'), klein), neu('zaehler', y, offen('streifen'), klein), neu('zaehler', x, offen('streifen'), klein),
      neu('gleich', '=', offen('streifen'), klein), neu('vielfach', y, offen('streifen'), klein)];
  }
  if (phase === 'verbinden') {
    return [neu('zaehler', x, offen('strahl')), neu('gleich', '=', offen('strahl')), neu('vielfach', y, offen('strahl')), neu('vielfach', x, offen('strahl')),
      neu('zaehler', y, zu), neu('gleich', '=', zu)];
  }
  if (phase === 'anwenden') {
    // Zwei Mal gleiche Teile, drei Mal gleich viele Teile, zwei Mal gleich groß, drei Mal knapp daneben. Vier Mal <, vier Mal >.
    const plan = [['nenner', '<'], ['nenner', '>'], ['zaehler', '<'], ['zaehler', '>'], ['zaehler', x], ['gleich', '='], ['gleich', '='], ['vielfach', '<'], ['vielfach', '>'], ['vielfach', y]];
    return z.mische(plan).map(([art, zeichen]) => neu(art, zeichen, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild stellt das gewählte Zeichen zwischen die Streifen und zieht eine Linie am Ende des kleineren.
export function pruefe(raetsel, antwort) {
  const soll = loesung(raetsel);
  return { richtig: antwort === soll, antwort: ZEICHEN.includes(antwort) ? antwort : '', soll };
}

// Die Rechnung als Teile für die Zeile: zwei Brüche und dazwischen das Feld für das Zeichen.
export const zeile = (r) => [[r.a.k, r.a.n], null, [r.b.k, r.b.n]];

// Einen Vergleich wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(wert) {
  const [a, b] = String(wert).split('|').map((t) => { const [k, n] = t.split('/').map(Number); return { k, n }; });
  if (!a || !b || !gueltig(a) || !gueltig(b)) return null;
  const art = artVon(a, b);
  return art ? { a, b, art, wahl: ZEICHEN, eingabe: 'zahl', bild: 'streifen', offen: false } : null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.a.n === r.b.n ? 0 : r.a.k === r.b.k ? 1 : 2;
