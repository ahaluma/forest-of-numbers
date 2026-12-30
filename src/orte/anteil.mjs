// Forest of Numbers, Ort „Bruchteil einer Menge“ (Entscheidung 71, docs/aufgaben.md).
// Die Idee: 3/4 von 12 heißt: 12 in vier gleiche Teile teilen und drei davon nehmen. Für „von“ steht das Malzeichen.
// Die vier Phasen, nur als Logik:
//   spielen    zwölf Punkte in Teile teilen und Teile färben
//   entdecken  Punkte in gleichen Teilen: 1/2 × 8 = ☐, dann 2/3 und 3/4, zuletzt rückwärts 1/4 × ☐ = 3
//   verbinden  dasselbe an einem Streifen ohne Punkte, dann ohne Bild
//   anwenden   10 Rechnungen: ein Teil, mehrere Teile und rückwärts zum Ganzen
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/anteil.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const BRUECHE = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]];
// q: wie viel in einem Teil ist. Als Punkte höchstens sechs je Teil und 24 zusammen, sonst höchstens 50 zusammen.
export const Q_MAX = 10;
export const PUNKTE_MAX = 24;
export const FRAGEN_ARTEN = ['teil', 'ganz'];
export const passt = (z, n, q) => BRUECHE.some(([a, b]) => a === z && b === n) && Number.isInteger(q) && q >= 2 && q <= Q_MAX;
export const alsPunkte = (x) => x.q <= 6 && x.n * x.q <= PUNKTE_MAX;
export const ALLE = BRUECHE.flatMap(([z, n]) => Array.from({ length: Q_MAX - 1 }, (_, i) => ({ z, n, q: i + 2 })));

// ---------- Freies Spiel ----------
export const MENGE = 12;
export const TEILER = [2, 3, 4, 6];
export const ANFANG = { teiler: 0, z: 1 };
export const WERTE_FUER_WEITER = 5;
// was: 'teiler' (in mehr oder weniger Teile teilen) oder 'z' (einen Teil mehr oder weniger färben)
export function aendere(lage, was, schritt) {
  const neu = { ...lage, [was]: lage[was] + schritt };
  if (neu.teiler < 0 || neu.teiler >= TEILER.length || neu.z < 1) return lage;
  if (neu.z > TEILER[neu.teiler]) { if (was === 'z') return lage; neu.z = TEILER[neu.teiler]; }
  return neu;
}
export const bruch = (lage) => ({ z: lage.z, n: TEILER[lage.teiler], q: MENGE / TEILER[lage.teiler] });
// Zählt diese Lage für „weiter“? Alles außer dem Anfang.
export const zaehlt = (lage) => lage.teiler !== ANFANG.teiler || lage.z !== ANFANG.z;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, z, n, q, wahl }: z/n von n·q sind z·q.
//   bild    'punkte' (die Menge liegt als Punkte in n Teilen) oder 'streifen' (ein Streifen aus n Teilen mit Klammer)
//   frage   'teil' (z/n × 12 = ☐) oder 'ganz' (1/n × ☐ = 3, nur mit einem Teil)
export const menge = (r) => r.n * r.q;
export const loesung = (r) => (r.frage === 'ganz' ? menge(r) : r.z * r.q);

// Drei Angebote: das richtige und typische Fehler: nur einen Teil genommen, die anderen Teile gezählt, den Nenner
// genannt oder abgezogen. Rückwärts: einen Teil zu wenig, den Nenner dazugezählt, den Teil selbst genannt.
function angebote(z, r) {
  const m = menge(r);
  if (r.frage === 'ganz') return dreiAngebote(z, m, [r.q + r.n, m - r.q, m + r.q, r.q]);
  return dreiAngebote(z, loesung(r), r.z > 1 ? [r.q, (r.n - r.z) * r.q, m - r.n, m] : [r.n, m - r.n, m - r.q], { max: m });
}

// Das Beispiel, das die Hand stumm vormacht: Die Hälfte von sechs sind drei.
export const beispiel = () => ({ bild: 'punkte', offen: true, eingabe: 'zahl', frage: 'teil', z: 1, n: 2, q: 3, wahl: [2, 3, 4] });

export const schluessel = (r) => `${r.frage}|${r.z}|${r.n}|${r.q}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['1|2|3']), name = (x) => `${x.z}|${x.n}|${x.q}`;
  // Eine Menge, die in dieser Runde noch nicht vorkam, möglichst mit einem neuen Bruch
  const mit = (frage, erlaubt, rest) => {
    const neu = ALLE.filter((x) => erlaubt(x) && !benutzt.has(name(x)));
    const frisch = neu.filter((x) => ![...benutzt].some((s) => s.startsWith(`${x.z}|${x.n}|`)));
    const x = z.wahl(frisch.length ? frisch : neu);
    benutzt.add(name(x));
    const r = { ...x, frage, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'streifen', offen: false, eingabe: 'tasten' };
  const einer = (x) => x.z === 1, mehr = (x) => x.z > 1;
  if (phase === 'entdecken') {
    return [mit('teil', (x) => alsPunkte(x) && x.n === 2, offen('punkte')), mit('teil', (x) => alsPunkte(x) && einer(x) && x.n > 2, offen('punkte')),
      mit('teil', (x) => alsPunkte(x) && x.z === 2 && x.n === 3, offen('punkte')), mit('teil', (x) => alsPunkte(x) && x.z > 2, offen('punkte')),
      mit('ganz', (x) => alsPunkte(x) && einer(x), offen('punkte'))];
  }
  if (phase === 'verbinden') {
    return [mit('teil', (x) => einer(x) && menge(x) <= 30, offen('streifen')), mit('teil', (x) => mehr(x) && menge(x) <= 30, offen('streifen')),
      mit('ganz', (x) => einer(x) && menge(x) <= 30, offen('streifen')), mit('teil', (x) => mehr(x) && alsPunkte(x), offen('punkte')),
      mit('teil', (x) => einer(x) && menge(x) <= 30, zu), mit('teil', (x) => mehr(x) && menge(x) <= 30, zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische(['einer', 'einer', 'einer', 'mehr', 'mehr', 'mehr', 'mehr', 'ganz', 'ganz', 'ganz'])
      .map((art) => mit(art === 'ganz' ? 'ganz' : 'teil', art === 'mehr' ? mehr : einer, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zählt so viele Punkte ab oder teilt so viele aus, wie die Antwort sagt.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. Ein Bruch ist ein Paar [oben, unten], null ist das Feld.
export const zeile = (r) => (r.frage === 'ganz' ? [[r.z, r.n], '×', null, '=', r.z * r.q] : [[r.z, r.n], '×', menge(r), '=', null]);

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, ...zahlen] = String(text).split('|'), [z, n, q] = zahlen.map(Number);
  if (zahlen.length !== 3 || !FRAGEN_ARTEN.includes(frage) || !passt(z, n, q) || (frage === 'ganz' && z !== 1)) return null;
  return { z, n, q, frage, wahl: null, bild: 'streifen', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'ganz' ? 2 : r.z > 1 ? 1 : 0;
