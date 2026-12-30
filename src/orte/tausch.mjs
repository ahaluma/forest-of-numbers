// Forest of Numbers, Ort „Tauschaufgaben“ (Entscheidung 46, docs/aufgaben.md).
// Die Idee: Beim Malnehmen und beim Plusrechnen darf man die Zahlen tauschen. 3 × 4 und 4 × 3 sind dasselbe Feld,
// nur gedreht. 2 + 9 und 9 + 2 sind dieselben zwei Streifen, nur andersherum gelegt. Wer tauscht, rechnet leichter:
// 4 + 57 ist 57 + 4.
// Die vier Phasen, nur als Logik:
//   spielen    ein Punktefeld bauen, daneben liegt es gedreht, oben steht 3 × 4 = 4 × 3
//   entdecken  das Feld und sein gedrehter Zwilling: 3 × 5 = 5 × ☐, 2 × 6 = ☐ × 2, am Ende 4 × 3 = 3 × 4 = ☐
//   verbinden  zwei Streifen, vertauscht: 2 + 9 = 9 + ☐, dann das Ergebnis, dann ohne Bild
//   anwenden   10 Rechnungen: vier Mal-Tausch, drei Plus-Tausch, drei mit Ergebnis
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/tausch.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const ARTEN = ['mal', 'plus'], FRAGEN_ARTEN = ['hinten', 'vorn', 'wert'];
export const ZEICHEN_FUER = { mal: '×', plus: '+' };
export const rechne = (art, a, b) => (art === 'mal' ? a * b : a + b);

// ---------- Freies Spiel ----------
// Eine Lage: { a, b }: a Reihen mit je b Punkten.
export const ANFANG = { a: 2, b: 2 }, REIHEN_MAX = 5, SPALTEN_MAX = 6, WERTE_FUER_WEITER = 5;
export function aendere(lage, was, schritt) {
  const neu = { ...lage, [was]: lage[was] + schritt };
  return neu.a < 1 || neu.a > REIHEN_MAX || neu.b < 1 || neu.b > SPALTEN_MAX ? lage : neu;
}
// Zählt diese Lage für „weiter“? Jedes Feld, das gedreht anders aussieht.
export const zaehlt = (lage) => lage.a !== lage.b;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, art, frage, a, b, wahl }
//   bild    'feld' (a Reihen mit je b Punkten, daneben b Reihen mit je a) oder 'streifen' (blau a und gelb b,
//           darunter gelb b und blau a)
//   art     'mal' oder 'plus'
//   frage   'hinten' (a × b = b × ☐), 'vorn' (a × b = ☐ × a) oder 'wert' (a × b = b × a = ☐)
export const loesung = (r) => (r.frage === 'hinten' ? r.a : r.frage === 'vorn' ? r.b : rechne(r.art, r.a, r.b));
// Passt diese Rechnung? Die Zahlen sind verschieden. Mal: 2 bis 9. Plus: zusammen höchstens 100.
export function passt(art, a, b) {
  if (![a, b].every(Number.isInteger) || a === b) return false;
  return art === 'mal' ? a >= 2 && b >= 2 && a <= 9 && b <= 9 : art === 'plus' && a >= 1 && b >= 1 && a + b <= 100;
}

// Drei Angebote: das richtige und typische Fehler: die andere Zahl noch einmal, das Ergebnis statt der Zahl,
// knapp daneben. Beim Ergebnis: plus statt mal gerechnet, eine Reihe zu viel oder zu wenig.
function angebote(z, r) {
  const q = loesung(r), e = rechne(r.art, r.a, r.b);
  const typisch = r.frage === 'wert' ? (r.art === 'mal' ? [r.a + r.b, ...z.mische([e + r.a, e - r.a, e + r.b, e - r.b])] : [r.a * r.b, ...z.mische([e + 1, e - 1, e + 10])])
    : [r.frage === 'hinten' ? r.b : r.a, e, ...z.mische([q + 1, q - 1])];
  return dreiAngebote(z, q, typisch);
}

// Das Beispiel, das die Hand stumm vormacht: 2 Reihen mit 3 Punkten sind gedreht 3 Reihen mit 2.
export const beispiel = () => ({ bild: 'feld', offen: true, eingabe: 'zahl', art: 'mal', frage: 'hinten', a: 2, b: 3, wahl: [3, 2, 6] });

export const schluessel = (r) => `${r.art}|${r.frage}|${r.a}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['mal|2|3']);
  // Eine Rechnung, die in dieser Runde noch nicht vorkam, auch nicht getauscht. a aus [a0, a1], b aus [b0, b1].
  const mit = (art, frage, [a0, a1], [b0, b1], rest) => {
    for (let versuch = 0; ; versuch++) {
      const a = z.zahl(a0, a1), b = z.zahl(b0, b1);
      if (!passt(art, a, b) || (versuch < 5000 && (benutzt.has(`${art}|${a}|${b}`) || benutzt.has(`${art}|${b}|${a}`)))) continue;
      benutzt.add(`${art}|${a}|${b}`);
      const r = { art, frage, a, b, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = (bild) => ({ bild, offen: false, eingabe: 'tasten' });
  if (phase === 'entdecken') {
    const f = offen('feld');
    return [mit('mal', 'hinten', [2, 3], [4, 5], f), mit('mal', 'vorn', [2, 4], [3, 6], f), mit('mal', 'hinten', [4, 6], [2, 3], f),
      mit('mal', 'vorn', [3, 6], [3, 6], f), mit('mal', 'wert', [2, 5], [2, 5], f)];
  }
  if (phase === 'verbinden') {
    const s = offen('streifen');
    return [mit('plus', 'hinten', [1, 4], [5, 9], s), mit('plus', 'vorn', [2, 5], [6, 12], s), mit('plus', 'wert', [1, 4], [7, 9], s),
      mit('mal', 'wert', [3, 6], [2, 6], offen('feld')), mit('plus', 'hinten', [2, 9], [20, 80], zu('streifen')), mit('mal', 'hinten', [6, 9], [3, 9], zu('feld'))];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    const s = zu('streifen'), f = zu('feld');
    return z.mische([['mal', 'hinten'], ['mal', 'vorn'], ['mal', 'hinten'], ['mal', 'vorn'], ['plus', 'hinten'], ['plus', 'vorn'], ['plus', 'hinten'], ['mal', 'wert'], ['plus', 'wert'], ['plus', 'wert']])
      .map(([art, frage]) => (art === 'mal' ? mit(art, frage, [2, 9], [2, 9], f) : frage === 'wert' ? mit(art, frage, [2, 9], [21, 88], s) : mit(art, frage, [2, 40], [11, 60], s)));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild beschriftet den Zwilling.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld.
export function zeile(r) {
  const o = ZEICHEN_FUER[r.art];
  if (r.frage === 'hinten') return [r.a, o, r.b, '=', r.b, o, null];
  if (r.frage === 'vorn') return [r.a, o, r.b, '=', null, o, r.a];
  return [r.a, o, r.b, '=', r.b, o, r.a, '=', null];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const teile = String(text).split('|'), [art, frage] = teile, [a, b] = teile.slice(2).map(Number);
  if (teile.length !== 4 || !ARTEN.includes(art) || !FRAGEN_ARTEN.includes(frage) || !passt(art, a, b)) return null;
  return { art, frage, a, b, wahl: null, bild: art === 'mal' ? 'feld' : 'streifen', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'wert' ? 2 : r.art === 'mal' ? 0 : 1;
