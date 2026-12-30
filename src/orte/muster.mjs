// Forest of Numbers, Ort „Muster“ (Entscheidung 43, docs/aufgaben.md).
// Die Idee: Eine Zahlenfolge hat eine Regel. Hier ist es immer derselbe Schritt: 2, 5, 8, 11 wächst jedes Mal um 3.
// Wer den Schritt findet, kann die Folge fortsetzen, eine Lücke füllen und den Schritt nennen.
// Die vier Phasen, nur als Logik:
//   spielen    eine Treppe aus vier Türmen bauen: den ersten Turm und die Stufe ändern, oben steht 2 → 5 → 8 → 11
//   entdecken  die Treppe: 2 → 4 → 6 → ☐, dann größere Stufen, eine Lücke und eine Treppe abwärts
//   verbinden  Sprünge am Zahlenstrahl mit größeren Zahlen, den Schritt nennen (4 + ☐ = 9), dann ohne Bild
//   anwenden   10 Rechnungen: vier Mal weiter, drei Mal die Lücke, drei Mal der Schritt
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/muster.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const LAENGE = 4;
// Die vier Zahlen der Folge: a, a + d, a + 2d, a + 3d
export const folge = (r) => Array.from({ length: LAENGE }, (_, i) => r.a + i * r.d);
export const FRAGEN_ARTEN = ['weiter', 'luecke', 'schritt'];
// Passt diese Folge? Ein Schritt von höchstens 10, hinauf oder hinunter, alle Zahlen von 0 bis 99.
export const passt = (a, d) => Number.isInteger(a) && Number.isInteger(d) && d !== 0 && Math.abs(d) <= 10 && folge({ a, d }).every((n) => n >= 0 && n <= 99);

// ---------- Freies Spiel ----------
export const ANFANG = { a: 2, d: 1 };
export const A_MAX = 4, D_MAX = 3;
export const WERTE_FUER_WEITER = 5;
// was: 'a' (der erste Turm) oder 'd' (die Stufe)
export function aendere(lage, was, schritt) {
  const neu = { ...lage, [was]: lage[was] + schritt };
  return neu.a < 1 || neu.a > A_MAX || neu.d < 1 || neu.d > D_MAX ? lage : neu;
}
// Zählt diese Lage für „weiter“? Jede Treppe, die anders ist als der Anfang.
export const zaehlt = (lage) => lage.a !== ANFANG.a || lage.d !== ANFANG.d;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, a, d, wahl }: die Folge beginnt bei a und geht in Schritten von d.
//   bild    'treppe' (vier Türme aus Würfeln, nur für kleine Zahlen) oder 'strahl' (Sprünge am Zahlenstrahl)
//   frage   'weiter' (2 → 5 → 8 → ☐), 'luecke' (2 → 5 → ☐ → 11) oder 'schritt' (2 + ☐ = 5, abwärts 11 − ☐ = 8)
export function loesung(r) {
  return r.frage === 'weiter' ? r.a + 3 * r.d : r.frage === 'luecke' ? r.a + 2 * r.d : Math.abs(r.d);
}
// Welche Zahl der Folge fehlt im Bild? Beim Schritt keine.
export const fehlt = (r) => (r.frage === 'weiter' ? 3 : r.frage === 'luecke' ? 2 : -1);

// Drei Angebote: das richtige und typische Fehler: nur um eins weitergezählt, in die falsche Richtung gegangen, einen
// Schritt zu weit, beim Schritt eine Zahl der Folge genannt.
function angebote(z, r) {
  const q = loesung(r), t = folge(r), s = Math.sign(r.d);
  const typisch = r.frage === 'weiter' ? [t[2] + s, ...z.mische([q + r.d, t[2] - r.d]), q + 1, q - 1, q + 2, q - 2, q + 3, q + 4]
    : r.frage === 'luecke' ? [t[1] + s, ...z.mische([q + 1, q - 1]), q + 2, q - 2, q + 3]
      : [...z.mische([q + 1, q - 1]), t[1], q + 2];
  return dreiAngebote(z, q, typisch, { min: 0, passt: (x) => r.frage === 'schritt' || !t.includes(x) });
}

// Das Beispiel, das die Hand stumm vormacht: 1, 2, 3 und dann 4.
export const beispiel = () => ({ bild: 'treppe', offen: true, eingabe: 'zahl', frage: 'weiter', a: 1, d: 1, wahl: [5, 4, 2] });

export const schluessel = (r) => `${r.frage}|${r.a}|${r.d}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['1|1']);
  // Eine Folge, die in dieser Runde noch nicht vorkam. schritte: die erlaubten Schritte. von, bis: der Bereich aller Zahlen.
  const mit = (frage, schritte, von, bis, rest) => {
    for (let versuch = 0; ; versuch++) {
      const d = z.wahl(schritte), a = d > 0 ? z.zahl(von, bis - 3 * d) : z.zahl(von - 3 * d, bis);
      if (!passt(a, d) || a < von || a > bis || (versuch < 5000 && benutzt.has(`${a}|${d}`)) || (versuch < 500 && [...benutzt].some((k) => k.endsWith(`|${d}`)))) continue;
      benutzt.add(`${a}|${d}`);
      const r = { a, d, frage, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'strahl', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [mit('weiter', [2], 1, 12, offen('treppe')), mit('weiter', [3], 1, 13, offen('treppe')), mit('luecke', [2, 3], 1, 13, offen('treppe')),
      mit('weiter', [-1, -2], 1, 12, offen('treppe')), mit('weiter', [4], 1, 13, offen('treppe'))];
  }
  if (phase === 'verbinden') {
    benutzt.clear();
    return [mit('weiter', [5], 5, 60, offen('strahl')), mit('luecke', [10], 3, 80, offen('strahl')), mit('schritt', [2, 3], 1, 13, offen('treppe')),
      mit('schritt', [4, 6], 10, 60, offen('strahl')), mit('weiter', [2, 3, 4], 10, 50, zu), mit('luecke', [-5, -10], 10, 90, zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    const AUF = [2, 3, 4, 5, 10], AB = [-2, -3, -5, -10];
    const eine = ([frage, schritte]) => {
      // Im Anwenden darf ein Schritt mehrmals vorkommen, aber keine Folge doppelt
      for (let versuch = 0; ; versuch++) {
        const d = z.wahl(schritte), a = d > 0 ? z.zahl(1, 60) : z.zahl(-3 * d, 90);
        if (!passt(a, d) || (versuch < 500 && benutzt.has(`${a}|${d}`))) continue;
        benutzt.add(`${a}|${d}`);
        return { a, d, frage, wahl: null, ...zu };
      }
    };
    return z.mische([['weiter', AUF], ['weiter', AUF], ['weiter', AUF], ['weiter', AB], ['luecke', AUF], ['luecke', AUF], ['luecke', AB], ['schritt', AUF], ['schritt', AUF], ['schritt', AB]]).map(eine);
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zeigt den Schritt zwischen je zwei Zahlen.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld. Der Pfeil heißt: Von hier geht es weiter zu.
export function zeile(r) {
  const t = folge(r);
  if (r.frage === 'schritt') return [t[0], r.d > 0 ? '+' : '−', null, '=', t[1]];
  return t.flatMap((n, i) => [...(i ? ['→'] : []), i === fehlt(r) ? null : n]);
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, ...zahlen] = String(text).split('|'), [a, d] = zahlen.map(Number);
  if (zahlen.length !== 2 || !FRAGEN_ARTEN.includes(frage) || !passt(a, d)) return null;
  return { a, d, frage, wahl: null, bild: 'strahl', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'luecke' ? 2 : r.frage === 'schritt' || r.d < 0 ? 1 : 0;
