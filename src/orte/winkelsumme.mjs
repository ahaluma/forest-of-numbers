// Forest of Numbers, Ort „Winkel im Dreieck“ (Entscheidung 84, docs/aufgaben.md).
// Die Idee: Die drei Winkel jedes Dreiecks sind zusammen 180°. Legt man die drei Ecken aneinander, wird es eine Gerade.
// Die vier Phasen, nur als Logik:
//   spielen    ein Dreieck verändern, die Summe bleibt 180°
//   entdecken  den dritten Winkel finden, auch mit einer rechten Ecke
//   verbinden  die drei Winkel an einer Geraden, dann Dreiecke mit zwei gleichen Winkeln, dann ohne Bild
//   anwenden   10 Rechnungen: sieben Mal der dritte Winkel, drei Mal zwei gleiche
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/winkelsumme.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const SUMME = 180;
export const FRAGEN_ARTEN = ['dritter', 'gleich'];
export const grad = (n) => `${n}°`;

// ---------- Freies Spiel ----------
export const ANFANG = { a: 60, b: 60 }, KLEINSTER = 20, SCHRITT = 10, WERTE_FUER_WEITER = 5;
export const dritter = ({ a, b }) => SUMME - a - b;
export function aendere(lage, was, schritt) {
  const neu = { ...lage, [was]: lage[was] + schritt * SCHRITT };
  return neu[was] < KLEINSTER || dritter(neu) < KLEINSTER ? lage : neu;
}
export const zaehlt = (lage) => lage.a !== ANFANG.a || lage.b !== ANFANG.b;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, a, b, wahl }
//   bild    'dreieck' oder 'gerade' (die drei Winkel nebeneinander an einer Geraden)
//   frage   'dritter' (a° + b° + ☐° = 180°) oder 'gleich' (a° + ☐° + ☐° = 180°, beide gleich groß, b ist die Lösung)
export const loesung = (r) => (r.frage === 'gleich' ? r.b : dritter(r));
export function passt({ frage, a, b }) {
  if (!FRAGEN_ARTEN.includes(frage) || ![a, b].every((x) => Number.isInteger(x) && x % 5 === 0 && x >= KLEINSTER)) return false;
  return dritter({ a, b }) >= KLEINSTER && (frage === 'dritter' ? dritter({ a, b }) !== a && dritter({ a, b }) !== b : a + 2 * b === SUMME && a !== b);
}

// Drei Angebote: das richtige und typische Fehler: die zwei Winkel nur addiert, einen übersehen, um 10° verrechnet,
// bei zwei gleichen nicht halbiert.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = r.frage === 'gleich' ? [2 * q, r.a, q + 10, q - 10] : [z.wahl([r.a + r.b, SUMME - r.a, SUMME - r.b]), ...z.mische([q + 10, q - 10]), q + 20];
  return dreiAngebote(z, q, z.wahl([0, 1]) ? typisch : [q - 10, ...typisch], { schritt: 10, min: 5, max: 175 });
}

// Das Beispiel, das die Hand stumm vormacht: 90° + 50° + 40°
export const beispiel = () => ({ bild: 'dreieck', offen: true, eingabe: 'zahl', frage: 'dritter', a: 90, b: 50, wahl: [140, 40, 50] });

export const schluessel = (r) => `${r.frage}|${r.a}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['50|90']);
  // schritt: Vielfache von 10° oder von 5°. a: fester erster Winkel oder null
  const mit = (frage, schritt, fest, rest) => {
    for (;;) {
      const a = fest ?? z.zahl(KLEINSTER / schritt, 130 / schritt) * schritt, b = frage === 'gleich' ? (SUMME - a) / 2 : z.zahl(KLEINSTER / schritt, 130 / schritt) * schritt;
      const x = { frage, a, b }, k = [a, b].sort((m, n) => m - n).join('|');
      if (!passt(x) || (fest === null && frage === 'dritter' && (a === 90 || b === 90)) || benutzt.has(k)) continue;
      benutzt.add(k);
      const r = { ...x, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'dreieck', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') return [mit('dritter', 10, 90, offen('dreieck')), mit('dritter', 10, null, offen('dreieck')), mit('dritter', 10, null, offen('dreieck')), mit('dritter', 10, 90, offen('dreieck')), mit('dritter', 10, null, offen('dreieck'))];
  if (phase === 'verbinden') return [mit('dritter', 10, null, offen('gerade')), mit('dritter', 10, null, offen('gerade')), mit('gleich', 10, null, offen('dreieck')), mit('gleich', 10, null, offen('gerade')), mit('dritter', 10, null, zu), mit('gleich', 10, null, zu)];
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische([10, 10, 10, 10, 5, 5, 5, 0, 0, 0]).map((s) => (s ? mit('dritter', s, null, zu) : mit('gleich', 10, null, zu)));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild legt die drei Winkel an einer Geraden aneinander.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile, null ist das Feld. Bei zwei gleichen Winkeln gibt es zwei Felder.
export const zeile = (r) => (r.frage === 'gleich' ? [grad(r.a), '+', null, '°', '+', null, '°', '=', grad(SUMME)] : [grad(r.a), '+', grad(r.b), '+', null, '°', '=', grad(SUMME)]);

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, ...zahlen] = String(text).split('|'), [a, b] = zahlen.map(Number), x = { frage, a, b };
  return zahlen.length === 2 && passt(x) ? { ...x, wahl: null, bild: 'dreieck', offen: false, eingabe: 'tasten' } : null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'gleich' ? 2 : r.a % 10 || r.b % 10 ? 1 : 0;
