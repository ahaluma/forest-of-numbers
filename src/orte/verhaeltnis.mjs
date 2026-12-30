// Forest of Numbers, Ort „Verhältnis“ (Entscheidung 45, docs/aufgaben.md).
// Die Idee: Ein Verhältnis ist eine Mischung aus gleichen Gruppen. Auf 2 blaue kommen immer 3 gelbe. Mit drei
// Gruppen sind es 6 blaue und 9 gelbe: 2 : 3 = 6 : 9. Beide Zahlen wachsen mit derselben Zahl von Gruppen.
// Die vier Phasen, nur als Logik:
//   spielen    Gruppen dazulegen und die gelben Punkte je Gruppe ändern, oben steht 2 : 3 = 6 : 9
//   entdecken  Gruppen aus Punkten, eine Farbe ist nur in der ersten Gruppe zu sehen: 2 : 3 = 6 : ☐
//   verbinden  dieselbe Mischung als Tabelle mit zwei Zeilen, dann rückwärts (6 : 9 = 2 : ☐), dann ohne Bild
//   anwenden   10 Rechnungen: vier nach Gelb, drei nach Blau, drei rückwärts
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/verhaeltnis.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const FRAGEN_ARTEN = ['gelb', 'blau', 'kurz'];
export const TEIL_MAX = 5, GRUPPEN_MAX = 5;
const ggt = (x, y) => (y ? ggt(y, x % y) : x);

// ---------- Freies Spiel ----------
// Eine Lage: { b, k }: b gelbe Punkte je Gruppe, k Gruppen. Blau sind es immer 2 je Gruppe.
export const BLAU = 2, ANFANG = { b: 3, k: 1 }, WERTE_FUER_WEITER = 5;
export function aendere(lage, was, schritt) {
  const neu = { ...lage, [was]: lage[was] + schritt };
  return neu.b < 1 || neu.b > TEIL_MAX || neu.k < 1 || neu.k > GRUPPEN_MAX ? lage : neu;
}
// Zählt diese Lage für „weiter“? Jede Mischung mit mehr als einer Gruppe.
export const zaehlt = (lage) => lage.k > 1;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, a, b, k, wahl }: a blaue und b gelbe je Gruppe, k Gruppen.
//   bild    'gruppen' (k Kästen mit Punkten) oder 'tabelle' (zwei Zeilen: blau a, 2a, 3a … und gelb b, 2b, 3b …)
//   frage   'gelb' (a : b = a·k : ☐), 'blau' (a : b = ☐ : b·k) oder 'kurz' (a·k : b·k = a : ☐)
export const loesung = (r) => (r.frage === 'gelb' ? r.b * r.k : r.frage === 'blau' ? r.a * r.k : r.b);
// Passt diese Mischung? Die Gruppe ist so klein wie möglich (2 : 3, nicht 4 : 6) und nicht 1 : 1.
export const passt = (a, b, k) => [a, b, k].every(Number.isInteger) && a >= 1 && b >= 1 && a <= TEIL_MAX && b <= TEIL_MAX && a !== b && ggt(a, b) === 1 && k >= 2 && k <= GRUPPEN_MAX;

// Drei Angebote: das richtige und typische Fehler: dazugezählt statt malgenommen (2 : 3 = 6 : 7, weil 2 + 4 = 6),
// die andere Farbe genommen, eine Gruppe zu viel oder zu wenig.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = r.frage === 'kurz' ? [r.a, r.k, r.b * r.k, q + 1, q - 1]
    : r.frage === 'gelb' ? [r.b + r.a * r.k - r.a, r.a * r.k, r.b * (r.k + 1), r.b * (r.k - 1), q + 1]
      : [r.a + r.b * r.k - r.b, r.b * r.k, r.a * (r.k + 1), r.a * (r.k - 1), q + 1];
  return dreiAngebote(z, q, typisch);
}

// Das Beispiel, das die Hand stumm vormacht: Auf 1 blauen kommen 2 gelbe, mit zwei Gruppen sind es 4 gelbe.
export const beispiel = () => ({ bild: 'gruppen', offen: true, eingabe: 'zahl', frage: 'gelb', a: 1, b: 2, k: 2, wahl: [3, 4, 2] });

export const schluessel = (r) => `${r.frage}|${r.a}|${r.b}|${r.k}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['1|2|2']);
  // Eine Mischung, die in dieser Runde noch nicht vorkam. teile: die erlaubten Zahlen je Gruppe. ks: die erlaubten Gruppen.
  const mit = (frage, teile, ks, rest) => {
    for (let versuch = 0; ; versuch++) {
      const a = z.wahl(teile), b = z.wahl(teile), k = z.wahl(ks);
      if (!passt(a, b, k) || (versuch < 5000 && benutzt.has(`${a}|${b}|${k}`)) || (versuch < 300 && [...benutzt].some((s) => s.startsWith(`${a}|${b}|`)))) continue;
      benutzt.add(`${a}|${b}|${k}`);
      const r = { a, b, k, frage, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'tabelle', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [mit('gelb', [1, 2, 3], [2], offen('gruppen')), mit('gelb', [1, 2, 3], [3], offen('gruppen')), mit('blau', [1, 2, 3], [3], offen('gruppen')),
      mit('gelb', [2, 3, 4], [4], offen('gruppen')), mit('blau', [2, 3, 4, 5], [4, 5], offen('gruppen'))];
  }
  if (phase === 'verbinden') {
    return [mit('gelb', [1, 2, 3, 4], [3, 4], offen('tabelle')), mit('blau', [2, 3, 4, 5], [4, 5], offen('tabelle')), mit('kurz', [1, 2, 3], [2, 3], offen('gruppen')),
      mit('kurz', [2, 3, 4, 5], [3, 4, 5], offen('tabelle')), mit('gelb', [1, 2, 3, 4, 5], [2, 3, 4, 5], zu), mit('kurz', [1, 2, 3, 4, 5], [2, 3, 4, 5], zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    const alle = [1, 2, 3, 4, 5];
    return z.mische(['gelb', 'gelb', 'gelb', 'gelb', 'blau', 'blau', 'blau', 'kurz', 'kurz', 'kurz']).map((frage) => mit(frage, alle, [2, 3, 4, 5], zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild füllt die Gruppen und zählt mit.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld.
export function zeile(r) {
  if (r.frage === 'gelb') return [r.a, ':', r.b, '=', r.a * r.k, ':', null];
  if (r.frage === 'blau') return [r.a, ':', r.b, '=', null, ':', r.b * r.k];
  return [r.a * r.k, ':', r.b * r.k, '=', r.a, ':', null];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const teile = String(text).split('|'), [frage] = teile, [a, b, k] = teile.slice(1).map(Number);
  if (teile.length !== 4 || !FRAGEN_ARTEN.includes(frage) || !passt(a, b, k)) return null;
  return { a, b, k, frage, wahl: null, bild: 'tabelle', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => ['gelb', 'blau', 'kurz'].indexOf(r.frage);
