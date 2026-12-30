// Forest of Numbers, Ort „Längen“ (Entscheidung 49, docs/aufgaben.md).
// Die Idee: Eine Länge ist der Abstand vom Anfang bis zum Ende, nicht die Zahl am Ende. Ein Stab von der 2 bis zur 9
// ist 7 cm lang. Und 100 cm sind 1 m: 1 m 30 cm = 130 cm.
// Die Zeichen cm und m sind Einheitenzeichen wie ° und %, keine Wörter (Entscheidung 49).
// Die vier Phasen, nur als Logik:
//   spielen    einen Stab am Lineal verschieben und länger oder kürzer machen, oben steht 9 − 2 = 7 cm
//   entdecken  am Lineal ablesen: erst ab der 0, dann liegt der Stab versetzt
//   verbinden  der Meterstab bis 2 m: 1 m 30 cm = ☐ cm, 150 cm = 1 m ☐ cm, 60 cm + ☐ cm = 1 m
//   anwenden   10 Rechnungen: vier in cm umwandeln, drei in m und cm, drei bis 1 m ergänzen
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/laengen.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const LINEAL = 12, FRAGEN_ARTEN = ['lies', 'versetzt', 'mcm', 'cmm', 'voll'];

// ---------- Freies Spiel ----------
// Eine Lage: { a, b }: der Stab liegt von a bis b am Lineal.
export const ANFANG = { a: 0, b: 4 }, WERTE_FUER_WEITER = 5;
export function aendere(lage, was, schritt) {
  const neu = { ...lage, [was]: lage[was] + schritt };
  return neu.a < 0 || neu.b > LINEAL || neu.b - neu.a < 1 ? lage : neu;
}
// Zählt diese Lage für „weiter“? Jeder Stab, der nicht bei 0 anfängt.
export const zaehlt = (lage) => lage.a > 0;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, a, b, wahl }
//   bild    'lineal' (ein Lineal von 0 bis 12 cm, darüber der Stab) oder 'meter' (ein Meterstab bis 2 m)
//   frage   'lies' (der Stab liegt von 0 bis b: ☐ cm), 'versetzt' (von a bis b: ☐ cm),
//           'mcm' (a m b cm = ☐ cm), 'cmm' (so viele cm = a m ☐ cm) oder 'voll' (b cm + ☐ cm = 1 m)
export function loesung(r) {
  if (r.frage === 'lies' || r.frage === 'versetzt') return r.b - r.a;
  return r.frage === 'mcm' ? 100 * r.a + r.b : r.frage === 'cmm' ? r.b : 100 - r.b;
}
export function passt(frage, a, b) {
  if (![a, b].every(Number.isInteger)) return false;
  if (frage === 'lies') return a === 0 && b >= 2 && b <= LINEAL;
  if (frage === 'versetzt') return a >= 1 && b <= LINEAL && b - a >= 2 && b - a !== a;
  const fuenfer = b >= 5 && b <= 95 && b % 5 === 0;
  if (frage === 'voll') return a === 0 && fuenfer && b !== 50;
  return (frage === 'mcm' || frage === 'cmm') && (a === 1 || a === 2) && fuenfer;
}

// Drei Angebote: das richtige und typische Fehler: die Zahl am Ende gelesen statt den Abstand, m und cm einfach
// zusammengezählt (1 m 30 cm = 31 cm), beim Ergänzen einen Zehner daneben.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = r.frage === 'versetzt' ? [r.b, r.a, ...z.mische([q + 1, q - 1])] : r.frage === 'lies' ? z.mische([q + 1, q - 1, q + 2])
    : r.frage === 'mcm' ? [r.a + r.b, r.a * 10 + r.b, q + 100] : r.frage === 'cmm' ? [100 - r.b, r.b + 10, r.b - 5, 100 * r.a + r.b] : [q + 10, r.b, q - 10, q + 5];
  return dreiAngebote(z, q, typisch, { schritt: { mcm: 100, cmm: 10, versetzt: 1, lies: 1 }[r.frage] ?? 10 });
}

// Das Beispiel, das die Hand stumm vormacht: Ein Stab von 0 bis 3 ist 3 cm lang.
export const beispiel = () => ({ bild: 'lineal', offen: true, eingabe: 'zahl', frage: 'lies', a: 0, b: 3, wahl: [2, 3, 4] });

export const schluessel = (r) => `${r.frage}|${r.a}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['lies|0|3']);
  // Ein Rätsel dieser Frage, das noch nicht vorkam. a aus [a0, a1]. b aus [b0, b1], am Meterstab in Fünfern,
  // bei 'versetzt' ist [b0, b1] die Länge des Stabs.
  const mit = (frage, [a0, a1], [b0, b1], rest) => {
    for (;;) {
      const a = z.zahl(a0, a1), w = rest.bild === 'meter' ? z.zahl(b0 / 5, b1 / 5) * 5 : z.zahl(b0, b1), b = frage === 'versetzt' ? a + w : w;
      if (!passt(frage, a, b) || benutzt.has(`${frage}|${a}|${b}`)) continue;
      benutzt.add(`${frage}|${a}|${b}`);
      const r = { frage, a, b, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const lineal = { bild: 'lineal', offen: true, eingabe: 'zahl' }, meter = { bild: 'meter', offen: true, eingabe: 'zahl' }, zu = { bild: 'meter', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [mit('lies', [0, 0], [5, 8], lineal), mit('lies', [0, 0], [9, 12], lineal), mit('versetzt', [1, 3], [3, 5], lineal),
      mit('versetzt', [2, 5], [4, 7], lineal), mit('versetzt', [1, 6], [2, 9], lineal)];
  }
  if (phase === 'verbinden') {
    return [mit('mcm', [1, 1], [10, 90], meter), mit('voll', [0, 0], [10, 90], meter), mit('cmm', [1, 1], [10, 90], meter), mit('mcm', [2, 2], [5, 95], meter),
      mit('mcm', [1, 2], [5, 95], zu), mit('voll', [0, 0], [5, 95], zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische(['mcm', 'mcm', 'mcm', 'mcm', 'cmm', 'cmm', 'cmm', 'voll', 'voll', 'voll']).map((frage) => mit(frage, frage === 'voll' ? [0, 0] : [1, 2], [5, 95], zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zählt die Stücke ab.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld.
export function zeile(r) {
  if (r.frage === 'mcm') return [r.a, 'm', r.b, 'cm', '=', null, 'cm'];
  if (r.frage === 'cmm') return [100 * r.a + r.b, 'cm', '=', r.a, 'm', null, 'cm'];
  if (r.frage === 'voll') return [r.b, 'cm', '+', null, 'cm', '=', 1, 'm'];
  return [null, 'cm'];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
// Ablesen am Lineal geht nicht ohne Bild und kommt im Anwenden nicht vor.
export function ausSchluessel(text) {
  const teile = String(text).split('|'), [frage] = teile, [a, b] = teile.slice(1).map(Number);
  if (teile.length !== 3 || !['mcm', 'cmm', 'voll'].includes(frage) || !passt(frage, a, b)) return null;
  return { frage, a, b, wahl: null, bild: 'meter', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => ['mcm', 'cmm', 'voll'].indexOf(r.frage);
