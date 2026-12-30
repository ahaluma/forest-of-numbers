// Forest of Numbers, Ort „Über den Zehner“ (Entscheidung 13, docs/aufgaben.md): Plus und Minus bis 20.
// Die Idee: Über die 10 rechnet man in zwei Schritten. Erst bis zur 10, dann den Rest: 8 + 5 = 8 + 2 + 3.
// Zurück genauso: 13 − 5 = 13 − 3 − 2.
// Die vier Phasen, nur als Logik:
//   spielen    im Zwanzigerfeld blaue und gelbe Punkte legen: Die gelben füllen erst die obere Reihe, dann die untere
//   entdecken  Zwanzigerfeld: 8 blaue, 5 gelbe kommen dazu. 8 + 5 = ☐
//   verbinden  dieselbe Rechnung als zwei Sprünge am Zahlenstrahl, über die 10. Dann Minus, dann ohne Bild
//   anwenden   10 Rechnungen über den Zehner: 5 Mal Plus, 5 Mal Minus
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/zwanzig.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const ZEHN = 10;
export const MAX = 20;
// Freies Spiel: jede Farbe bis 10, und so viele verschiedene Summen über 10, bevor es weitergeht.
export const UEBER_FUER_WEITER = 4;

// ---------- Freies Spiel ----------
export function aendere(paar, seite, schritt) {
  return { ...paar, [seite]: Math.max(0, Math.min(ZEHN, paar[seite] + schritt)) };
}

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, zeile, a, b, wahl }
//   bild     'feld' (Zwanzigerfeld: zwei Reihen mit je 10) oder 'strahl' (zwei Sprünge über die 10)
//   zeile    'plus' (a + b = ☐, beide 2 bis 9, zusammen mehr als 10) oder 'minus' (a − b = ☐, a von 11 bis 18, b von
//            2 bis 9, das Ergebnis unter 10)
export const FORMEN = ['plus', 'minus'];
// 'fehlt' gibt es nur auf der letzten Stufe des Anwendens: 8 + ☐ = 13. Gesucht ist, was dazukam.
export const loesung = (r) => (r.zeile === 'fehlt' ? r.b : r.zeile === 'minus' ? r.a - r.b : r.a + r.b);
// Die zwei Schritte über die 10: erst bis zur 10, dann der Rest. Bei 8 + 5 sind das 2 und 3, bei 13 − 5 sind es 3 und 2.
export const schritte = (r) => { const bisZehn = Math.abs(ZEHN - r.a); return [bisZehn, r.b - bisZehn]; };

const passt = (r) => [r.a, r.b].every(Number.isInteger) && r.b >= 2 && r.b <= 9
  && (r.zeile === 'plus' ? r.a >= 2 && r.a <= 9 && r.a + r.b > ZEHN : r.zeile === 'minus' && r.a > ZEHN && r.a <= 18 && r.a - r.b < ZEHN);
function alle(form) {
  const liste = [];
  for (let a = 2; a <= 18; a++) for (let b = 2; b <= 9; b++) if (passt({ a, b, zeile: form })) liste.push({ a, b, zeile: form });
  return liste;
}

// Drei Angebote: das richtige und zwei typische Fehler: um 1 verzählt, oder an der 10 hängen geblieben (um 10 daneben).
function angebote(z, r) {
  const n = loesung(r);
  return dreiAngebote(z, n, [...z.mische([n - 1, n + 1]), r.zeile === 'plus' ? n - ZEHN : n + ZEHN, n + 2], { min: 0, max: MAX });
}

// Das Beispiel, das die Hand stumm vormacht: 9 + 2. Einer füllt die Reihe, einer bleibt übrig.
export const beispiel = () => ({ bild: 'feld', offen: true, eingabe: 'zahl', zeile: 'plus', a: 9, b: 2, wahl: [10, 11, 12] });

export const schluessel = (r) => `${r.zeile}|${r.a}|${r.b}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), schon = new Set([schluessel(beispiel())]);
  const mit = (r, rest) => {
    schon.add(schluessel(r));
    const voll = { ...r, wahl: null, ...rest };
    return voll.eingabe === 'zahl' ? { ...voll, wahl: angebote(z, voll) } : voll;
  };
  const eine = (form, wie = () => true) => z.mische(alle(form)).find((r) => wie(r) && !schon.has(schluessel(r)));
  if (phase === 'entdecken') {
    // Erst fehlt nur einer bis zur 10 (9 + …), dann zwei (8 + …), dann mehr.
    const feld = { bild: 'feld', offen: true, eingabe: 'zahl' };
    return [mit(eine('plus', (r) => r.a === 9), feld), mit(eine('plus', (r) => r.a === 8), feld), mit(eine('plus', (r) => r.a === 7), feld),
      mit(eine('plus', (r) => r.a <= 6), feld), mit(eine('plus', (r) => r.a <= 6), feld)];
  }
  if (phase === 'verbinden') {
    return [
      mit(eine('plus'), { bild: 'strahl', offen: true, eingabe: 'zahl' }),
      mit(eine('plus'), { bild: 'strahl', offen: true, eingabe: 'tasten' }),
      mit(eine('minus'), { bild: 'feld', offen: true, eingabe: 'zahl' }),
      mit(eine('minus'), { bild: 'strahl', offen: true, eingabe: 'zahl' }),
      mit(eine('plus'), { bild: 'feld', offen: false, eingabe: 'tasten' }),
      mit(eine('minus'), { bild: 'feld', offen: false, eingabe: 'tasten' }),
    ];
  }
  if (phase === 'anwenden') {
    const fuenf = (form) => [1, 2, 3, 4, 5].map(() => mit(eine(form), { bild: 'feld', offen: false, eingabe: 'tasten' }));
    return z.mische([...fuenf('plus'), ...fuenf('minus')]);
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort ausspielen: Das Bild zeigt das Ergebnis und daran, wie viele der Antwort fehlen oder zu viel sind.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  const n = loesung(raetsel), ist = gueltig ? a : 0;
  return { richtig: gueltig && a === n, antwort: ist, fehlt: Math.max(0, n - ist), zuViel: Math.max(0, ist - n) };
}

// Die Rechnung als Teile für die Zeile: Zahlen, Zeichen und genau ein Feld (null).
export const zeile = (r) => (r.zeile === 'fehlt' ? [r.a, '+', null, '=', r.a + r.b] : [r.a, r.zeile === 'minus' ? '−' : '+', r.b, '=', null]);

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [form, x, y] = String(text).split('|'), r = { a: Number(x), b: Number(y), zeile: form };
  return passt(form === 'fehlt' ? { ...r, zeile: 'plus' } : r) ? { ...r, wahl: null, bild: 'feld', offen: false, eingabe: 'tasten' } : null;
}

export const dazu = (z) => z.mische(alle('plus')).map((r) => ausSchluessel(`fehlt|${r.a}|${r.b}`));
// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => ['plus', 'minus', 'fehlt'].indexOf(r.zeile);
