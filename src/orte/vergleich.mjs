// Forest of Numbers, Ort „Vergleichen“ (Entscheidung 13, docs/aufgaben.md).
// Die Idee: Von zwei Mengen ist eine größer, oder beide sind gleich. Dafür gibt es drei Zeichen: <, = und >.
// Das Zeichen ist zur größeren Zahl hin offen.
// Die vier Phasen, nur als Logik:
//   spielen    zwei Reihen Punkte bauen, das Zeichen dazwischen ändert sich mit
//   entdecken  zwei Reihen Punkte, Paar für Paar verbunden: Welches Zeichen gehört dazwischen?
//   verbinden  dieselben Zahlen als zwei Stellen am Zahlenstrahl bis 20, dann ohne Bild
//   anwenden   10 Vergleiche mit Zahlen von 0 bis 20
// Die Antwort ist hier keine Zahl, sondern eines der drei Zeichen. Gezeichnet wird in app/orte/vergleich.mjs.
import { zufall } from '../zufall.mjs';

export const MAX = 20;
// Freies Spiel: jede Reihe bis 10
export const SPIEL_MAX = 10;
export const ZEICHEN = ['<', '=', '>'];

export const vergleiche = (a, b) => (a < b ? '<' : a > b ? '>' : '=');

// ---------- Freies Spiel ----------
// seite: 'a' oder 'b'. Eine Reihe wächst oder schrumpft um einen Punkt.
export function aendere(paar, seite, schritt) {
  return { ...paar, [seite]: Math.max(0, Math.min(SPIEL_MAX, paar[seite] + schritt)) };
}

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, zeile, a, b, wahl }
//   bild     'paare' (zwei Reihen, Paar für Paar verbunden) oder 'strahl' (zwei Stellen am Zahlenstrahl)
//   eingabe  immer 'zahl': eines von drei Angeboten wählen. Die Angebote sind die drei Zeichen.
//   zeile    immer 'vgl': a ☐ b
export const loesung = (r) => vergleiche(r.a, r.b);

// Das Beispiel, das die Hand stumm vormacht: 1 ist weniger als 3.
export const beispiel = () => ({ bild: 'paare', offen: true, eingabe: 'zahl', zeile: 'vgl', a: 1, b: 3, wahl: ZEICHEN });

// Ein Paar von Zahlen von min bis max mit diesem Zeichen und diesem Abstand
function paar(z, zeichen, min, max, abstandMin = 1, abstandMax = max) {
  if (zeichen === '=') { const n = z.zahl(min, max); return { a: n, b: n }; }
  const d = z.zahl(abstandMin, Math.min(abstandMax, max - min)), klein = z.zahl(min, max - d);
  return zeichen === '<' ? { a: klein, b: klein + d } : { a: klein + d, b: klein };
}
const text = (p) => `${p.a}|${p.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), schon = new Set([text(beispiel())]);
  // Ein neues Paar, das in dieser Runde noch nicht vorkam
  const neu = (...angaben) => {
    for (let versuch = 0; versuch < 50; versuch++) {
      const p = paar(z, ...angaben);
      if (!schon.has(text(p))) { schon.add(text(p)); return p; }
    }
    return paar(z, ...angaben);
  };
  const mit = (p, rest) => ({ ...p, wahl: ZEICHEN, eingabe: 'zahl', zeile: 'vgl', ...rest });
  if (phase === 'entdecken') {
    // Erst ein großer Unterschied, den man sofort sieht, dann gleich viele, dann nur einer Unterschied.
    const [x, y] = z.mische(['<', '>']);
    return [neu(x, 1, 10, 3), neu(y, 1, 10, 3), neu('=', 2, 10), neu(y, 1, 10, 1, 1), neu(x, 1, 10, 1, 1)]
      .map((p) => mit(p, { bild: 'paare', offen: true }));
  }
  if (phase === 'verbinden') {
    const [x, y] = z.mische(['<', '>']);
    return [
      mit(neu(x, 0, 10, 2), { bild: 'strahl', offen: true }),
      mit(neu(y, 0, 10, 1, 2), { bild: 'strahl', offen: true }),
      mit(neu(y, 8, 20, 2), { bild: 'strahl', offen: true }),
      mit(neu('=', 8, 20), { bild: 'strahl', offen: true }),
      mit(neu(x, 0, 20, 1, 3), { bild: 'strahl', offen: false }),
      mit(neu(y, 0, 20, 1, 3), { bild: 'strahl', offen: false }),
    ];
  }
  if (phase === 'anwenden') {
    // Vier Mal kleiner, vier Mal größer, zwei Mal gleich. Je Richtung zwei knappe Vergleiche (Abstand 1 oder 2).
    const plan = ['<', '>'].flatMap((x) => [[x, 0, 20, 1, 2], [x, 0, 20, 1, 2], [x, 0, 20, 3], [x, 0, 20, 3]]);
    return z.mische([...plan, ['=', 0, 20], ['=', 0, 20]]).map((angaben) => mit(neu(...angaben), { bild: 'strahl', offen: false }));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort ausspielen: Das Bild zeigt das gewählte Zeichen zwischen den beiden Mengen und hebt hervor, was die
// größere mehr hat. soll: das richtige Zeichen.
export function pruefe(raetsel, antwort) {
  const soll = loesung(raetsel);
  return { richtig: antwort === soll, antwort: ZEICHEN.includes(antwort) ? antwort : '', soll, mehr: Math.abs(raetsel.a - raetsel.b) };
}

// Die Rechnung als Teile für die Zeile: zwei Zahlen und dazwischen das Feld für das Zeichen.
export const zeile = (r) => [r.a, null, r.b];

// Einen Vergleich wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export const schluessel = text;
export function ausSchluessel(wert) {
  const [a, b] = String(wert).split('|').map(Number);
  if (![a, b].every((n) => Number.isInteger(n) && n >= 0 && n <= MAX)) return null;
  return { a, b, wahl: ZEICHEN, eingabe: 'zahl', zeile: 'vgl', bild: 'strahl', offen: false };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.a <= 10 && r.b <= 10 ? 0 : r.a === r.b || Math.abs(r.a - r.b) > 2 ? 1 : 2;
