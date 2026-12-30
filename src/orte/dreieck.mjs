// Forest of Numbers, Ort „Fläche vom Dreieck“ (Entscheidung 80, docs/aufgaben.md).
// Die Idee: Ein Dreieck ist halb so groß wie das Rechteck darum: Seite mal Höhe, davon die Hälfte. Wo die Spitze
// steht, ändert daran nichts.
// Die vier Phasen, nur als Logik:
//   spielen    die Spitze verschieben und das Dreieck höher machen
//   entdecken  Dreiecke im Kästchengitter, erst mit rechtem Winkel, dann schief, zuletzt fehlt die Höhe
//   verbinden  zwei gleiche Dreiecke ergeben ein schiefes Viereck, dann ohne Bild
//   anwenden   10 Rechnungen: sieben Mal die Fläche, drei Mal die Höhe
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/dreieck.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const G = [3, 10], H = [2, 10];
export const FRAGEN_ARTEN = ['flaeche', 'hoehe'];
export const flaeche = (r) => (r.g * r.h) / 2;
// g: die Seite unten, h: die Höhe, p: über welcher Stelle der Seite die Spitze steht (0 bis g). Die Fläche geht auf.
export const passt = ({ g, h, p }) => [g, h, p].every(Number.isInteger) && g >= G[0] && g <= G[1] && h >= H[0] && h <= H[1] && p >= 0 && p <= g && (g * h) % 2 === 0;

// ---------- Freies Spiel ----------
export const ANFANG = { g: 8, h: 4, p: 0 };
export const SPIEL_H = [2, 7];
export const WERTE_FUER_WEITER = 5;
// was: 'p' (die Spitze um zwei Kästchen verschieben) oder 'h' (ein Kästchen niedriger oder höher)
export function aendere(lage, was, schritt) {
  const x = lage[was] + schritt * (was === 'p' ? 2 : 1), [min, max] = was === 'p' ? [0, lage.g] : SPIEL_H;
  return x < min || x > max ? lage : { ...lage, [was]: x };
}
export const zaehlt = (lage) => lage.h !== ANFANG.h || lage.p !== ANFANG.p;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, g, h, p, wahl }
//   bild    'gitter' (Dreieck im Rechteck, mit Kästchen) oder 'doppelt' (das Dreieck und eine gedrehte Kopie)
//   frage   'flaeche' (6 × 4 ÷ 2 = ☐) oder 'hoehe' (6 × ☐ ÷ 2 = 12)
export const loesung = (r) => (r.frage === 'hoehe' ? r.h : flaeche(r));

// Drei Angebote: das richtige und typische Fehler: das Halbieren vergessen, addiert statt malgenommen, nur die Höhe
// halbiert. Bei der Höhe: durch die Seite geteilt, ohne zu verdoppeln.
function angebote(z, r) {
  const q = loesung(r), f = flaeche(r);
  return dreiAngebote(z, q, r.frage === 'hoehe' ? [q / 2, 2 * q, f - r.g, q + 1, q - 1] : [2 * f, r.g + r.h, (r.g + r.h) / 2, f - r.h, f + r.g]);
}

// Das Beispiel, das die Hand stumm vormacht: 4 × 2 ÷ 2 = 4
export const beispiel = () => ({ bild: 'gitter', offen: true, eingabe: 'zahl', frage: 'flaeche', g: 4, h: 2, p: 0, wahl: [8, 4, 6] });

export const schluessel = (r) => `${r.frage}|${r.g}|${r.h}|${r.p}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['4|2']);
  // schief: Die Spitze steht nicht über einer Ecke. max: die größte Höhe im Bild.
  const mit = (frage, schief, max, rest) => {
    for (;;) {
      const g = z.zahl(...G), x = { g, h: z.zahl(H[0], max), p: schief ? z.zahl(1, g - 1) : z.wahl([0, g]) };
      if (!passt(x) || flaeche(x) < 5 || benutzt.has(`${x.g}|${x.h}`)) continue;
      benutzt.add(`${x.g}|${x.h}`);
      const r = { ...x, frage, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'gitter', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') return [mit('flaeche', false, 5, offen('gitter')), mit('flaeche', false, 7, offen('gitter')), mit('flaeche', true, 6, offen('gitter')), mit('flaeche', true, 7, offen('gitter')), mit('hoehe', true, 6, offen('gitter'))];
  if (phase === 'verbinden') return [mit('flaeche', true, 7, offen('doppelt')), mit('flaeche', true, 7, offen('doppelt')), mit('hoehe', true, 7, offen('doppelt')), mit('hoehe', true, 7, offen('gitter')), mit('flaeche', true, 6, zu), mit('flaeche', true, 8, zu)];
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische([...Array.from({ length: 7 }, () => 'flaeche'), 'hoehe', 'hoehe', 'hoehe']).map((frage) => mit(frage, true, H[1], zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild färbt so viele Kästchen oder zeichnet das Dreieck so hoch, wie die Antwort sagt.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile, null ist das Feld.
export const zeile = (r) => (r.frage === 'hoehe' ? [r.g, '×', null, '÷', 2, '=', flaeche(r)] : [r.g, '×', r.h, '÷', 2, '=', null]);

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, ...zahlen] = String(text).split('|'), [g, h, p] = zahlen.map(Number), x = { g, h, p };
  if (zahlen.length !== 3 || !FRAGEN_ARTEN.includes(frage) || !passt(x)) return null;
  return { ...x, frage, wahl: null, bild: 'gitter', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'flaeche' ? 0 : 1;
