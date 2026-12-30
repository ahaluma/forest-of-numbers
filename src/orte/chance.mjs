// Forest of Numbers, Ort „Zufall“ (Entscheidung 83, docs/aufgaben.md).
// Die Idee: Die Chance ist ein Bruch: oben, was man haben will, unten alles, was kommen kann. In einem Beutel mit
// 3 blauen und 5 gelben Kugeln ist sie für Blau 3/8, nicht 3/5. Wer oft zieht, zieht ungefähr so oft Blau.
// Die vier Phasen, nur als Logik:
//   spielen    Kugeln in den Beutel legen und immer wieder ziehen
//   entdecken  Beutel: was unten steht, was oben steht, dann wie oft Blau etwa kommt
//   verbinden  dasselbe mit einem Glücksrad, dann ohne Bild
//   anwenden   10 Aufgaben: fünf Chancen, fünfmal „ungefähr wie oft“
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/chance.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const FRAGEN_ARTEN = ['alle', 'oben', 'oft'];
export const N_MAX = 12, ZUEGE_MAX = 60;

// ---------- Freies Spiel ----------
export const ANFANG = { blau: 2, gelb: 2, zuege: 0, treffer: 0 };
export const JE_FARBE = [1, 6], ZIEHEN = 10, WERTE_FUER_WEITER = 5;
// was: 'blau' oder 'gelb' (eine Kugel mehr, nach sechs wieder eine). Ein anderer Beutel fängt neu an zu zählen.
export const aendere = (lage, was) => ({ ...lage, [was]: lage[was] === JE_FARBE[1] ? JE_FARBE[0] : lage[was] + 1, zuege: 0, treffer: 0 });
// Zehnmal ziehen, jede Kugel kommt zurück. wuerfel() gibt eine Zahl von 0 bis unter 1. zuletzt: die zehn Farben.
export function ziehe(lage, wuerfel) {
  const zuletzt = Array.from({ length: ZIEHEN }, () => wuerfel() * (lage.blau + lage.gelb) < lage.blau);
  return { lage: { ...lage, zuege: lage.zuege + ZIEHEN, treffer: lage.treffer + zuletzt.filter(Boolean).length }, zuletzt };
}
export const zaehlt = (lage) => lage.zuege > 0;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, blau, gelb, mal, wahl }
//   bild    'beutel' (Kugeln) oder 'rad' (ein Glücksrad mit gleich großen Feldern)
//   frage   'alle' (3 blau, 5 gelb: 3/☐), 'oben' (☐/8) oder 'oft' (3/8 × 16 ≈ ☐, mal: so oft kommt der ganze Beutel)
export const alle = (r) => r.blau + r.gelb;
export const zuegeVon = (r) => alle(r) * r.mal;
export const loesung = (r) => (r.frage === 'alle' ? alle(r) : r.frage === 'oben' ? r.blau : r.blau * r.mal);
export function passt({ frage, blau, gelb, mal }) {
  if (!FRAGEN_ARTEN.includes(frage) || ![blau, gelb, mal].every(Number.isInteger) || blau < 1 || gelb < 1 || blau === gelb || blau + gelb > N_MAX || blau + gelb < 4) return false;
  return frage === 'oft' ? mal >= 2 && (blau + gelb) * mal <= ZUEGE_MAX : mal === 1;
}

// Drei Angebote: das richtige und typische Fehler: die andere Farbe statt aller, die Hälfte, weil es zwei Farben gibt.
function angebote(z, r) {
  const q = loesung(r), n = alle(r);
  return dreiAngebote(z, q, r.frage === 'alle' ? [r.gelb, ...z.mische([q + 1, q - 1]), q + 2] : r.frage === 'oben' ? [r.gelb, ...z.mische([q + 1, q - 1])] : [...z.mische([r.gelb * r.mal, zuegeVon(r) / 2, r.blau]), q + r.mal, q + 1].filter(Number.isInteger), { min: 1, max: n * r.mal + 3 });
}

// Das Beispiel, das die Hand stumm vormacht: 1 blaue und 3 gelbe, zusammen 4
export const beispiel = () => ({ bild: 'beutel', offen: true, eingabe: 'zahl', frage: 'alle', blau: 1, gelb: 3, mal: 1, wahl: [3, 4, 5] });

export const schluessel = (r) => `${r.frage}|${r.blau}|${r.gelb}|${r.mal}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['1|3']);
  const mit = (frage, max, rest) => {
    for (;;) {
      const x = { frage, blau: z.zahl(1, 8), gelb: z.zahl(1, 8), mal: frage === 'oft' ? z.zahl(2, 6) : 1 };
      if (!passt(x) || alle(x) > max || benutzt.has(`${x.blau}|${x.gelb}`) || (x.frage === 'oft' && x.blau * x.mal === 1)) continue;
      benutzt.add(`${x.blau}|${x.gelb}`);
      const r = { ...x, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'beutel', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') return [mit('alle', 6, offen('beutel')), mit('alle', 10, offen('beutel')), mit('oben', 10, offen('beutel')), mit('oft', 6, offen('beutel')), mit('oft', 8, offen('beutel'))];
  if (phase === 'verbinden') return [mit('oben', 8, offen('rad')), mit('alle', 12, offen('rad')), mit('oft', 6, offen('rad')), mit('oft', 10, offen('rad')), mit('alle', 12, zu), mit('oft', 8, zu)];
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische(['alle', 'alle', 'alle', 'alle', 'alle', 'oft', 'oft', 'oft', 'oft', 'oft']).map((frage) => mit(frage, 12, zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild legt die Kugeln neben die Antwort.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Aufgabe als Teile für die Zeile, null ist das Feld. { kugel } zeichnet der Ort.
export function zeile(r) {
  if (r.frage === 'oft') return [zuegeVon(r), { von: [r.blau, alle(r)] }, '≈', null, { kugel: 'blau' }];
  const beutel = [r.blau, { kugel: 'blau' }, r.gelb, { kugel: 'gelb' }, '→'];
  return [...beutel, { kugel: 'blau' }, r.frage === 'alle' ? [r.blau, null] : [null, alle(r)]];
}

// Eine Aufgabe wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, ...zahlen] = String(text).split('|'), [blau, gelb, mal] = zahlen.map(Number), x = { frage, blau, gelb, mal };
  return zahlen.length === 3 && passt(x) ? { ...x, wahl: null, bild: 'beutel', offen: false, eingabe: 'tasten' } : null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'alle' ? 0 : 1;
