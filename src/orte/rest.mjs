// Forest of Numbers, Ort „Teilen mit Rest“ (Entscheidung 74, docs/aufgaben.md).
// Die Idee: Nicht jede Menge geht beim Teilen auf. 14 sind 3 Vierer und 2 bleiben übrig. Der Rest ist immer kleiner als
// eine Gruppe, sonst ginge noch eine: 14 = 3 × 4 + 2.
// Die vier Phasen, nur als Logik:
//   spielen    Punkte dazulegen und die Gruppengröße ändern, der Rest wächst und springt zurück
//   entdecken  Punkte in Gruppen: erst wie viele Gruppen, dann wie viele übrig sind
//   verbinden  dasselbe als Sprünge am Zahlenstrahl, dann ohne Bild beides auf einmal
//   anwenden   10 Rechnungen: 14 = ☐ × 4 + ☐
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/rest.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const N_MAX = 60;
export const FRAGEN_ARTEN = ['gruppen', 'rest', 'beide'];
export const gruppen = (r) => Math.floor(r.n / r.d);
export const uebrig = (r) => r.n % r.d;
// d: so viele in einer Gruppe. Es sind zwei bis neun Gruppen.
export const passt = (n, d) => Number.isInteger(n) && Number.isInteger(d) && d >= 2 && d <= 9 && n <= N_MAX && gruppen({ n, d }) >= 2 && gruppen({ n, d }) <= 9;
// Als Punkte höchstens sechs in einer Gruppe und sechs Gruppen
export const alsPunkte = (x) => x.d <= 6 && gruppen(x) <= 6;
export const ALLE = Array.from({ length: N_MAX }, (_, i) => i + 1).flatMap((n) => [2, 3, 4, 5, 6, 7, 8, 9].map((d) => ({ n, d }))).filter((x) => passt(x.n, x.d));

// ---------- Freies Spiel ----------
export const SPIEL_N = [4, 24];
export const SPIEL_D = [3, 6];
export const ANFANG = { n: 12, d: 4 };
export const WERTE_FUER_WEITER = 5;
export function aendere(lage, was, schritt) {
  const x = lage[was] + schritt, [min, max] = was === 'n' ? SPIEL_N : SPIEL_D;
  return x < min || x > max ? lage : { ...lage, [was]: x };
}
// Zählt diese Lage für „weiter“? Nur wenn etwas übrig bleibt.
export const zaehlt = (lage) => uebrig(lage) > 0;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, n, d, wahl }
//   bild    'punkte' (Gruppen und einzelne Punkte) oder 'strahl' (gleiche Sprünge und ein Stück, das übrig bleibt)
//   frage   'gruppen' (14 = ☐ × 4 + 2), 'rest' (14 = 3 × 4 + ☐) oder 'beide' (14 = ☐ × 4 + ☐). Bei 'beide' ist die
//           Antwort eine Zahl aus zwei Ziffern: 32 heißt 3 Gruppen und 2 übrig.
export const loesung = (r) => (r.frage === 'gruppen' ? gruppen(r) : r.frage === 'rest' ? uebrig(r) : gruppen(r) * 10 + uebrig(r));

// Drei Angebote: das richtige und typische Fehler: eine Gruppe zu wenig oder zu viel, die Gruppengröße genannt. Beim
// Rest: was zur nächsten Gruppe fehlt, eine Gruppe übersehen (der Rest ist dann größer als eine Gruppe).
function angebote(z, r) {
  const q = loesung(r);
  return dreiAngebote(z, q, r.frage === 'gruppen' ? [q - 1, q + 1, r.d, q + uebrig(r)] : [r.d - q, q + r.d, q - 1, q + 1], { min: r.frage === 'rest' ? 0 : 1 });
}

// Das Beispiel, das die Hand stumm vormacht: 7 sind 2 Dreier und 1 bleibt übrig.
export const beispiel = () => ({ bild: 'punkte', offen: true, eingabe: 'zahl', frage: 'gruppen', n: 7, d: 3, wahl: [1, 2, 3] });

export const schluessel = (r) => `${r.frage}|${r.n}|${r.d}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['7|3']);
  const mit = (frage, erlaubt, rest, bleibt = true) => {
    const neu = ALLE.filter((x) => (uebrig(x) > 0) === bleibt && erlaubt(x) && !benutzt.has(`${x.n}|${x.d}`));
    // Erst die Gruppengröße, dann die Menge: So kommen alle Größen gleich oft vor. Möglichst eine neue Größe.
    const alle = [...new Set(neu.map((x) => x.d))], frisch = alle.filter((d) => ![...benutzt].some((s) => s.endsWith(`|${d}`)));
    const d = z.wahl(frisch.length ? frisch : alle), x = z.wahl(neu.filter((y) => y.d === d));
    benutzt.add(`${x.n}|${x.d}`);
    const r = { ...x, frage, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'strahl', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [mit('gruppen', (x) => x.n <= 14 && alsPunkte(x), offen('punkte')), mit('gruppen', (x) => x.n <= 25 && alsPunkte(x) && x.d > 2, offen('punkte')),
      mit('rest', (x) => x.n <= 14 && alsPunkte(x) && x.d > 2, offen('punkte')), mit('rest', (x) => x.n <= 25 && alsPunkte(x) && x.d > 3, offen('punkte')),
      mit('rest', (x) => x.n <= 30 && alsPunkte(x) && x.d > 3, offen('punkte'))];
  }
  if (phase === 'verbinden') {
    const strahl = (x) => x.n <= 30 && x.d >= 3;
    return [mit('gruppen', strahl, offen('strahl')), mit('rest', strahl, offen('strahl')), mit('gruppen', (x) => x.n <= 30 && alsPunkte(x) && x.d > 3, offen('punkte')),
      mit('rest', (x) => x.n > 20 && x.n <= 40 && x.d >= 5, offen('strahl')), mit('beide', (x) => x.n <= 20 && x.d >= 3 && x.d <= 5, zu), mit('beide', (x) => x.n <= 30 && x.d >= 3 && x.d <= 6, zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    // Eine der zehn geht auf: Der Rest kann auch 0 sein.
    return z.mische([false, true, true, true, true, true, true, true, true, true]).map((bleibt) => mit('beide', (x) => x.n >= 10, zu, bleibt));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild legt so viele Gruppen, wie die Antwort sagt.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}
// Was die Antwort bedeutet: so viele Gruppen, so viele übrig
export const gemeint = (r, a) => (r.frage === 'gruppen' ? { q: a, u: uebrig(r) } : r.frage === 'rest' ? { q: gruppen(r), u: a } : { q: Math.floor(a / 10), u: a % 10 });

// Die Rechnung als Teile für die Zeile, null ist das Feld. Bei 'beide' steht × und + im Feld selbst.
export const zeile = (r) => (r.frage === 'beide' ? [r.n, '=', null] : r.frage === 'gruppen' ? [r.n, '=', null, '×', r.d, '+', uebrig(r)] : [r.n, '=', gruppen(r), '×', r.d, '+', null]);

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, x, y, ...rest] = String(text).split('|'), n = Number(x), d = Number(y);
  if (rest.length || !FRAGEN_ARTEN.includes(frage) || !passt(n, d)) return null;
  return { n, d, frage, wahl: null, bild: 'strahl', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.d <= 4 ? 0 : r.d <= 6 ? 1 : 2;
