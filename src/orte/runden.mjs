// Forest of Numbers, Ort „Runden“ (Entscheidung 39, docs/aufgaben.md).
// Die Idee: Runden heißt, zum nächsten Zehner oder Hunderter zu gehen. Zwischen zwei Zehnern liegt ein Hügel: Wer vor
// der Mitte steht, rollt zurück, wer hinter der Mitte steht, rollt vor. Genau in der Mitte, bei der 5, geht es vor.
// Die vier Phasen, nur als Logik:
//   spielen    das Wesen am Hügel hin- und herschieben, oben steht 47 ≈ 50
//   entdecken  am Hügel zum Zehner runden: 43 ≈ ☐, 47 ≈ ☐, 45 ≈ ☐, dann 347 ≈ ☐
//   verbinden  am geraden Zahlenstrahl, dann zum Hunderter: 347 ≈ ☐, dann ohne Bild
//   anwenden   10 Rechnungen: fünf zum Zehner, fünf zum Hunderter
// Beim Wählen steht im Feld die ganze Zahl (47 ≈ 50): Der Hügel zeigt beide Nachbarn. Beim Tippen ist das Bild zugedeckt,
// deshalb stehen die Nullen schon da: 347 ≈ ☐0 fragt nach dem Zehner (35), 347 ≈ ☐00 nach dem Hunderter (3). So zeigt die
// Rechnung ohne Wort, auf welche Stelle gerundet wird.
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/runden.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const STELLEN = [10, 100];
// Die beiden Nachbarn von n: der Zehner oder Hunderter davor und der danach
export const unten = (n, stelle) => Math.floor(n / stelle) * stelle;
export const oben = (n, stelle) => unten(n, stelle) + stelle;
// Runden: ab der Mitte geht es hinauf
export const runde = (n, stelle) => (n - unten(n, stelle) >= stelle / 2 ? oben(n, stelle) : unten(n, stelle));
// Wie weit n zwischen seinen Nachbarn steht, von 0 bis 1
export const lage = (n, stelle) => (n - unten(n, stelle)) / stelle;

// ---------- Freies Spiel ----------
export const ANFANG = 43, VON = 10, BIS = 100;
export const aendere = (n, schritt) => (n + schritt < VON || n + schritt > BIS ? n : n + schritt);
// Was es zu entdecken gibt: zurückrollen, vorrollen, die Mitte, und eine Zahl, die schon rund ist
export const ARTEN = ['ab', 'auf', 'mitte', 'rund'];
export function art(n, stelle = 10) {
  const rest = n - unten(n, stelle);
  return rest === 0 ? 'rund' : rest * 2 === stelle ? 'mitte' : rest * 2 < stelle ? 'ab' : 'auf';
}

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, n, stelle, wahl }: n wird auf stelle (10 oder 100) gerundet.
//   bild    'huegel' (zwischen den beiden Nachbarn liegt ein Hügel, die Kuppe kurz vor der Mitte) oder
//           'strahl' (dieselbe Strecke als gerader Zahlenstrahl)
// Beim Wählen ist die Antwort die gerundete Zahl. Beim Tippen ist sie die Zahl vor den Nullen: bei 347 ≈ ☐0 die 35, bei
// 347 ≈ ☐00 die 3. nullen(r): wofür die Eingabe steht.
export const nullen = (r) => (r.eingabe === 'tasten' ? r.stelle : 1);
export const loesung = (r) => runde(r.n, r.stelle) / nullen(r);
// Passt diese Zahl? Sie ist nicht schon rund, und die Antwort ist nicht 0.
export const passt = (n, stelle) => STELLEN.includes(stelle) && Number.isInteger(n) && n > stelle && n < 1000 && n % stelle !== 0;

// Drei Angebote: das richtige und typische Fehler: in die falsche Richtung gerundet (abgeschnitten), die falsche
// Stelle genommen (347 wird 300 statt 350), einen zu weit. Alle sind runde Zahlen, sonst fielen sie sofort auf.
function angebote(z, r) {
  const q = runde(r.n, r.stelle), anderer = q === unten(r.n, r.stelle) ? oben(r.n, r.stelle) : unten(r.n, r.stelle);
  return dreiAngebote(z, q, [anderer, ...(r.n > 100 ? [runde(r.n, r.stelle === 10 ? 100 : 10)] : [])], { schritt: r.stelle });
}

// Das Beispiel, das die Hand stumm vormacht: 42 rollt zurück zur 40.
export const beispiel = () => ({ bild: 'huegel', offen: true, eingabe: 'zahl', n: 42, stelle: 10, wahl: [50, 40, 20] });

export const schluessel = (r) => `${r.stelle}|${r.n}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set([42]);
  // Eine Zahl, die in dieser Runde noch nicht vorkam. von, bis: der Bereich. reste: was nach dem Nachbarn übrig sein darf.
  const mit = (stelle, von, bis, reste, rest) => {
    for (let versuch = 0; ; versuch++) {
      const n = unten(z.zahl(von, bis), stelle) + z.wahl(reste);
      if (!passt(n, stelle) || n > 994 || (versuch < 500 && (benutzt.has(n) || [...benutzt].some((m) => unten(m, stelle) === unten(n, stelle))))) continue;
      benutzt.add(n);
      const r = { n, stelle, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'huegel', offen: false, eingabe: 'tasten' };
  const AB = [1, 2, 3], AUF = [7, 8, 9], KNAPP = [4, 6], ALLE = [1, 2, 3, 4, 6, 7, 8, 9];
  // Reste beim Hunderter: 12 bis 38 rollt zurück, 62 bis 88 vor, 50 bis 59 ist die Mitte, 45 bis 49 täuscht: Wer erst
  // zum Zehner rundet (450) und dann noch einmal, landet falsch beim nächsten Hunderter.
  const bereich = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i).filter((x) => x % 10 !== 0);
  const H_AB = bereich(12, 38), H_AUF = bereich(62, 88), H_MITTE = [50, ...bereich(51, 59)], H_TAEUSCHT = bereich(45, 49);
  if (phase === 'entdecken') {
    return [mit(10, 11, 99, AUF, offen('huegel')), mit(10, 11, 99, AB, offen('huegel')), mit(10, 11, 99, KNAPP, offen('huegel')),
      mit(10, 11, 99, [5], offen('huegel')), mit(10, 110, 989, ALLE, offen('huegel'))];
  }
  if (phase === 'verbinden') {
    return [mit(10, 11, 99, ALLE, offen('strahl')), mit(100, 110, 949, z.wahl([H_AB, H_AUF]), offen('huegel')), mit(100, 110, 949, H_MITTE, offen('huegel')),
      mit(100, 110, 949, H_TAEUSCHT, offen('strahl')), mit(10, 110, 989, [5], zu), mit(100, 110, 949, z.wahl([H_AB, H_AUF]), zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische([mit(10, 11, 99, AB, zu), mit(10, 11, 99, AUF, zu), mit(10, 11, 99, [5], zu), mit(10, 110, 989, ALLE, zu), mit(10, 110, 989, KNAPP, zu),
      mit(100, 110, 949, H_AB, zu), mit(100, 110, 949, H_AUF, zu), mit(100, 110, 949, H_MITTE, zu), mit(100, 110, 949, H_TAEUSCHT, zu), mit(100, 110, 949, [...H_AB, ...H_AUF], zu)]);
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild lässt das Wesen rollen und zeigt, wo die Antwort liegt.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld. Beim Tippen stehen dahinter die Nullen der Stelle.
export const zeile = (r) => [r.n, '≈', null, ...(r.eingabe === 'tasten' ? [r.stelle === 10 ? '0' : '00'] : [])];

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const teile = String(text).split('|').map(Number), [stelle, n] = teile;
  if (teile.length !== 2 || !passt(n, stelle)) return null;
  return { n, stelle, wahl: null, bild: 'huegel', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.stelle === 100 ? 2 : r.n > 99 ? 1 : 0;
