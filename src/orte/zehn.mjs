// Forest of Numbers, erster Ort: „Ergänzen zur 10“ (Entscheidungen 1 und 2, docs/konzept.md).
// Ein Ort ist eine Idee in vier Phasen. Hier steht nur die Logik, ohne Wörter und ohne Oberfläche:
//   spielen    freies Spiel im Zehnerfeld, nichts ist richtig oder falsch
//   entdecken  Rätsel im Zehnerfeld: Welches Bündel Punkte macht die 10 voll?
//   verbinden  dieselbe Idee im zweiten Bild (Brücke aus 10 Brettern), dann mit Zeichen: 7 + ☐ = 10
//   anwenden   10 Rechnungen, nur hier zählt richtig und falsch, mit derselben Regel wie eine Station
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/zehn.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const ZIEL = 10;
// Freies Spiel: So oft muss das Feld voll gewesen sein, bevor es weitergeht. Einmal kann Zufall sein.
export const VOLL_FUER_WEITER = 2;

// ---------- Freies Spiel ----------
export const leeresFeld = () => Array.from({ length: ZIEL }, () => false);
export const belegt = (feld) => feld.filter(Boolean).length;
export const tippe = (feld, i) => feld.map((x, k) => (k === i ? !x : x));

// ---------- Rätsel ----------
// Ein Rätsel: { bild, eingabe, zeile, da, wahl }
//   bild     'feld' (Zehnerfeld) oder 'bruecke', das Bild zur Aufgabe
//   offen    Das Bild ist von Anfang an zu sehen. Sonst öffnet es der Knopf mit dem Auge, das zählt als Hilfe.
//   eingabe  'buendel' (Punkte oder Bretter wählen), 'zahl' (eine von drei Ziffern wählen), 'tasten' (Ziffernblock)
//   zeile    null oder die Form der Rechnung: 'a+_' (7 + ☐ = 10), '_+a' (☐ + 7 = 10), '10-a' (10 − 7 = ☐)
//   da       wie viele schon da sind (1 bis 9). Gesucht ist immer ZIEL − da.
//   wahl     bei 'buendel' und 'zahl' drei verschiedene Angebote, genau eines stimmt
export const fehlt = (raetsel) => ZIEL - raetsel.da;
// Die richtige Antwort, unter dem Namen, den jeder Ort hat
export const loesung = fehlt;
export const FORMEN = ['a+_', '_+a', '10-a'];

// Drei Angebote: das richtige und zwei daneben, alle von 1 bis 9. Die falschen liegen nah am richtigen, damit
// Zählen nötig ist und Raten nicht reicht.
function angebote(z, richtig) {
  return dreiAngebote(z, richtig, z.mische([richtig - 2, richtig - 1, richtig + 1, richtig + 2]), { max: ZIEL - 1 });
}

// Das Beispiel, das die Hand stumm vormacht: das einfachste, es fehlt nur einer. Es kommt in den Rätseln nicht vor.
export const beispiel = () => ({ bild: 'feld', offen: true, eingabe: 'buendel', zeile: null, da: 9, wahl: [2, 1, 3] });

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed);
  const mit = (da, rest) => {
    const r = { da, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, ZIEL - da) };
  };
  if (phase === 'entdecken') {
    // Vom Leichten zum Schweren: erst fehlen wenige. Die 9 ist das Beispiel.
    const leicht = z.mische([8, 7, 6]).slice(0, 2), schwer = z.mische([5, 4, 3, 2, 1]).slice(0, 3);
    return [...leicht, ...schwer].map((da) => mit(da, { bild: 'feld', offen: true, eingabe: 'buendel', zeile: null }));
  }
  if (phase === 'verbinden') {
    const da = z.mische([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    return [
      mit(da.at(0), { bild: 'bruecke', offen: true, eingabe: 'buendel', zeile: null }),
      mit(da.at(1), { bild: 'bruecke', offen: true, eingabe: 'buendel', zeile: null }),
      mit(da.at(2), { bild: 'feld', offen: true, eingabe: 'zahl', zeile: 'a+_' }),
      mit(da.at(3), { bild: 'bruecke', offen: true, eingabe: 'zahl', zeile: 'a+_' }),
      mit(da.at(4), { bild: 'feld', offen: false, eingabe: 'tasten', zeile: 'a+_' }),
      mit(da.at(5), { bild: 'feld', offen: false, eingabe: 'tasten', zeile: '_+a' }),
    ];
  }
  if (phase === 'anwenden') {
    // Jede Zahl von 1 bis 9 einmal, dazu eine zweite in anderer Form. Jede Form kommt vor, keine Frage doppelt.
    const da = z.mische([1, 2, 3, 4, 5, 6, 7, 8, 9]), formen = z.mische([...FORMEN, ...FORMEN, ...FORMEN]);
    const fragen = da.map((a, i) => ({ da: a, zeile: formen.at(i) }));
    const nochmal = z.wahl(fragen);
    fragen.push({ da: nochmal.da, zeile: z.wahl(FORMEN.filter((f) => f !== nochmal.zeile)) });
    return z.mische(fragen).map((f) => mit(f.da, { bild: 'feld', offen: false, eingabe: 'tasten', zeile: f.zeile }));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort ausspielen: Das Bild zeigt, was die Antwort bewirkt. zuWenig: so viele Plätze bleiben leer,
// zuViel: so viele passen nicht mehr hinein.
export function pruefe(raetsel, antwort) {
  const soll = fehlt(raetsel), n = Number(antwort);
  if (!Number.isInteger(n) || n < 0) return { richtig: false, gelegt: 0, zuWenig: soll, zuViel: 0 };
  return { richtig: n === soll, gelegt: Math.min(n, soll), zuWenig: Math.max(0, soll - n), zuViel: Math.max(0, n - soll) };
}

// Die Rechnung als Teile für die Zeile: Zahlen, Zeichen und genau ein Feld (null).
export function zeile(raetsel) {
  const a = raetsel.da;
  if (raetsel.zeile === 'a+_') return [a, '+', null, '=', ZIEL];
  if (raetsel.zeile === '_+a') return [null, '+', a, '=', ZIEL];
  if (raetsel.zeile === '10-a') return [ZIEL, '−', a, '=', null];
  return null;
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export const schluessel = (raetsel) => `${raetsel.zeile}|${raetsel.da}`;
export function ausSchluessel(text) {
  const [form, da] = String(text).split('|'), n = Number(da);
  if (!FORMEN.includes(form) || !Number.isInteger(n) || n < 1 || n > ZIEL - 1) return null;
  return { da: n, wahl: null, bild: 'feld', offen: false, eingabe: 'tasten', zeile: form };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.zeile === '10-a' ? 2 : r.da >= 5 ? 0 : 1;
