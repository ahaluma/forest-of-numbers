// Forest of Numbers, Ort „Brüche erweitern“ (Entscheidung 41, docs/aufgaben.md).
// Die Idee: Schneidet man jeden Teil eines Bruchs in gleich viele kleinere Teile, bleibt der Bruch gleich groß. Es
// werden mehr Teile, oben und unten gleich oft so viele: 1/2 = 2/4 = 3/6. Rückwärts heißt das Kürzen: 6/8 = 3/4.
// Die vier Phasen, nur als Logik:
//   spielen    einen Streifen feiner und gröber schneiden, oben steht 2/3 = 4/6
//   entdecken  zwei Streifen untereinander: 1/2 = ☐/4, dann 2/3 = 4/☐, dann kürzen: 6/8 = ☐/4
//   verbinden  derselbe Bruch am Zahlenstrahl mit groben und feinen Strichen, dann ohne Bild
//   anwenden   10 Rechnungen: vier Mal der Zähler, drei Mal der Nenner, drei Mal kürzen
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/erweitern.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Die Brüche, von denen es ausgeht (gekürzt), und der feinste Schnitt, der noch gut zu sehen ist
export const BRUECHE = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5]];
export const FEINSTE = 12;
export const FRAGEN_ARTEN = ['zaehler', 'nenner', 'kuerzen'];
// Passt das? z/n ist einer der Brüche, jeder Teil wird in k Teile geschnitten, und es werden höchstens zwölf.
export const passt = (z, n, k) => BRUECHE.some(([a, b]) => a === z && b === n) && Number.isInteger(k) && k >= 2 && n * k <= FEINSTE;
// Alle Paare aus Bruch und Schnitt
export const ALLE = BRUECHE.flatMap(([z, n]) => Array.from({ length: 5 }, (_, i) => i + 2).filter((k) => passt(z, n, k)).map((k) => ({ z, n, k })));

// ---------- Freies Spiel ----------
export const BASEN = [[1, 2], [1, 3], [2, 3], [3, 4]];
export const ANFANG = { basis: 0, k: 1 };
export const WERTE_FUER_WEITER = 5;
// was: 'k' (jeden Teil in einen Teil mehr oder weniger schneiden) oder 'basis' (der nächste oder vorige Bruch)
export function aendere(lage, was, schritt) {
  const neu = { ...lage, [was]: lage[was] + schritt };
  if (neu.basis < 0 || neu.basis >= BASEN.length || neu.k < 1) return lage;
  // Wechselt der Bruch, bleibt der Schnitt nur, wenn er noch zu sehen ist.
  while (BASEN[neu.basis][1] * neu.k > FEINSTE) { if (was === 'k') return lage; neu.k -= 1; }
  return neu;
}
export const bruch = (lage) => { const [z, n] = BASEN[lage.basis]; return { z, n, k: lage.k }; };
// Zählt diese Lage für „weiter“? Erst wenn geschnitten ist.
export const zaehlt = (lage) => lage.k >= 2;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, z, n, k, wahl }: z/n = (z·k)/(n·k).
//   bild    'streifen' (oben z/n, darunter derselbe Streifen feiner geschnitten) oder
//           'strahl' (Zahlenstrahl von 0 bis 1 mit n groben und n·k feinen Schritten)
//   frage   'zaehler' (z/n = ☐/(n·k)), 'nenner' (z/n = (z·k)/☐) oder 'kuerzen' ((z·k)/(n·k) = ☐/n)
export function loesung(r) {
  return r.frage === 'zaehler' ? r.z * r.k : r.frage === 'nenner' ? r.n * r.k : r.z;
}

// Drei Angebote: das richtige und typische Fehler: die Zahl unverändert übernommen, den Unterschied addiert statt
// malgenommen (1/2 = 3/4, weil 2 + 2 = 4 und 1 + 2 = 3), nur die Zahl genannt, mit der geschnitten wurde.
function angebote(z, r) {
  const q = loesung(r), zz = r.z * r.k, nn = r.n * r.k;
  const typisch = r.frage === 'zaehler' ? [r.z, r.z + nn - r.n, r.k, q + 1, q - 1]
    : r.frage === 'nenner' ? [r.n, r.n + zz - r.z, r.k, q + 1, q - 1]
      : [zz, zz - (nn - r.n), r.k, q + 1, q + 2];
  return dreiAngebote(z, q, typisch);
}

// Das Beispiel, das die Hand stumm vormacht: Ein Halbes sind zwei Viertel.
export const beispiel = () => ({ bild: 'streifen', offen: true, eingabe: 'zahl', frage: 'zaehler', z: 1, n: 2, k: 2, wahl: [1, 2, 3] });

export const schluessel = (r) => `${r.frage}|${r.z}|${r.n}|${r.k}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['1|2|2']);
  // Ein Paar, das in dieser Runde noch nicht vorkam. erlaubt: welche Paare infrage kommen.
  const mit = (frage, erlaubt, rest) => {
    const frei = ALLE.filter((x) => erlaubt(x)), neu = frei.filter((x) => !benutzt.has(`${x.z}|${x.n}|${x.k}`));
    // Möglichst auch ein Bruch, der in dieser Runde noch nicht dran war
    const frisch = neu.filter((x) => ![...benutzt].some((s) => s.startsWith(`${x.z}|${x.n}|`)));
    const x = z.wahl(frisch.length ? frisch : neu.length ? neu : frei);
    benutzt.add(`${x.z}|${x.n}|${x.k}`);
    const r = { ...x, frage, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'streifen', offen: false, eingabe: 'tasten' };
  const stamm = (x) => x.z === 1, mehr = (x) => x.z > 1, jede = () => true;
  if (phase === 'entdecken') {
    return [mit('zaehler', (x) => x.n === 2 && x.k === 3, offen('streifen')), mit('zaehler', (x) => stamm(x) && x.n > 2, offen('streifen')),
      mit('zaehler', mehr, offen('streifen')), mit('nenner', jede, offen('streifen')), mit('kuerzen', jede, offen('streifen'))];
  }
  if (phase === 'verbinden') {
    return [mit('zaehler', jede, offen('strahl')), mit('nenner', mehr, offen('strahl')), mit('kuerzen', mehr, offen('streifen')),
      mit('kuerzen', jede, offen('strahl')), mit('zaehler', jede, zu), mit('kuerzen', jede, zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische(['zaehler', 'zaehler', 'zaehler', 'zaehler', 'nenner', 'nenner', 'nenner', 'kuerzen', 'kuerzen', 'kuerzen']).map((frage) => mit(frage, jede, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zählt die groben und die feinen Teile ab.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. Ein Bruch ist ein Paar [oben, unten], null ist das Feld.
export function zeile(r) {
  const zz = r.z * r.k, nn = r.n * r.k;
  if (r.frage === 'zaehler') return [[r.z, r.n], '=', [null, nn]];
  if (r.frage === 'nenner') return [[r.z, r.n], '=', [zz, null]];
  return [[zz, nn], '=', [null, r.n]];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, ...zahlen] = String(text).split('|'), [z, n, k] = zahlen.map(Number);
  if (zahlen.length !== 3 || !FRAGEN_ARTEN.includes(frage) || !passt(z, n, k)) return null;
  return { z, n, k, frage, wahl: null, bild: 'streifen', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => ['zaehler', 'nenner', 'kuerzen'].indexOf(r.frage);
