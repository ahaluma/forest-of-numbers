// Forest of Numbers, Ort „Plus und Minus bis 10“ (Entscheidung 11, docs/aufgaben.md).
// Die Idee: Plus heißt, es kommen welche dazu. Minus heißt, es gehen welche weg. Am Zahlenstrahl ist Plus ein Sprung
// nach vorn und Minus ein Sprung zurück.
// Die vier Phasen, nur als Logik:
//   spielen    am Zahlenstrahl einen Schritt vor oder zurück, das Zehnerfeld füllt und leert sich mit
//   entdecken  Zehnerfeld: Punkte kommen dazu (3 + 2 = ☐) oder sind durchgestrichen (5 − 2 = ☐)
//   verbinden  dieselbe Rechnung als Sprung am Zahlenstrahl, dann ohne Bild
//   anwenden   10 Rechnungen: a + b = ☐ und a − b = ☐
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/plus.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const MAX = 10;
// Freies Spiel: So viele Schritte, davon mindestens einer zurück, bevor es weitergeht.
export const SCHRITTE_FUER_WEITER = 8;

// ---------- Freies Spiel ----------
// Ein Schritt vor (+1) oder zurück (−1) zwischen 0 und 10. rechnung: was gerade passiert ist, etwa [4, '+', 1, '=', 5].
export function schritt(n, richtung) {
  const neu = Math.max(0, Math.min(MAX, n + richtung));
  return { n: neu, rechnung: neu === n ? null : [n, richtung > 0 ? '+' : '−', 1, '=', neu] };
}

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, zeile, a, b, wahl }
//   bild     'feld' (Zehnerfeld mit zwei Farben oder durchgestrichenen Punkten) oder 'strahl' (ein Sprung)
//   zeile    'plus' (a + b = ☐) oder 'minus' (a − b = ☐)
//   a, b     bei plus: a + b ≤ 10. Bei minus: b ≤ a ≤ 10. Beide mindestens 1.
export const FORMEN = ['plus', 'minus'];
// 'fehlt' gibt es nur auf der letzten Stufe des Anwendens: 3 + ☐ = 7. Gesucht ist, was dazukam.
export const loesung = (r) => (r.zeile === 'fehlt' ? r.b : r.zeile === 'minus' ? r.a - r.b : r.a + r.b);

// Drei Angebote: das richtige, das Ergebnis der anderen Rechenart (Zeichen verwechselt) und ein Nachbar.
function angebote(z, r) {
  const n = loesung(r), anders = r.zeile === 'minus' ? r.a + r.b : r.a - r.b;
  return dreiAngebote(z, n, [anders, ...z.mische([n - 1, n + 1]), n + 2, n - 2], { min: 0, max: MAX });
}

// Das Beispiel, das die Hand stumm vormacht: 2 Punkte, 1 kommt dazu.
export const beispiel = () => ({ bild: 'feld', offen: true, eingabe: 'zahl', zeile: 'plus', a: 2, b: 1, wahl: [1, 3, 4] });

// Alle Rechnungen einer Art. klein: Ergebnis und erste Zahl höchstens 5.
function alle(form, klein = false) {
  const liste = [];
  for (let a = 1; a <= MAX; a++) for (let b = 1; b <= MAX; b++) {
    const passt = form === 'plus' ? a + b <= MAX : b < a;
    if (passt && (!klein || (form === 'plus' ? a + b <= 5 : a <= 5))) liste.push({ a, b, zeile: form });
  }
  return liste;
}
const gleich = (x, y) => x.a === y.a && x.b === y.b && x.zeile === y.zeile;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed);
  const mit = (r, rest) => {
    const voll = { ...r, wahl: null, ...rest };
    return voll.eingabe === 'zahl' ? { ...voll, wahl: angebote(z, voll) } : voll;
  };
  const ohne = (liste, schon) => liste.filter((x) => !schon.some((y) => gleich(x, y)));
  if (phase === 'entdecken') {
    // Erst dazu, dann weg. Erst kleine Zahlen, dann bis 10. Das Beispiel 2 + 1 kommt nicht noch einmal.
    const p1 = z.mische(ohne(alle('plus', true), [beispiel()])).slice(0, 1), p2 = z.mische(ohne(alle('plus'), [...alle('plus', true)])).slice(0, 2);
    const m1 = z.mische(alle('minus', true)).slice(0, 1), m2 = z.mische(ohne(alle('minus'), alle('minus', true))).slice(0, 1);
    return [...p1, ...p2, ...m1, ...m2].map((r) => mit(r, { bild: 'feld', offen: true, eingabe: 'zahl' }));
  }
  if (phase === 'verbinden') {
    const p = z.mische(alle('plus')), m = z.mische(alle('minus'));
    return [
      mit(p.at(0), { bild: 'strahl', offen: true, eingabe: 'zahl' }),
      mit(m.at(0), { bild: 'strahl', offen: true, eingabe: 'zahl' }),
      mit(p.at(1), { bild: 'strahl', offen: true, eingabe: 'tasten' }),
      mit(m.at(1), { bild: 'strahl', offen: true, eingabe: 'tasten' }),
      mit(p.at(2), { bild: 'feld', offen: false, eingabe: 'tasten' }),
      mit(m.at(2), { bild: 'feld', offen: false, eingabe: 'tasten' }),
    ];
  }
  if (phase === 'anwenden') {
    // Fünf Plus, fünf Minus, gemischt. Jedes Ergebnis höchstens zweimal, damit nicht alles gleich aussieht.
    const waehle = (liste) => {
      const gewaehlt = [];
      for (const r of z.mische(liste)) {
        if (gewaehlt.filter((g) => loesung(g) === loesung(r)).length < 2) gewaehlt.push(r);
        if (gewaehlt.length === 5) break;
      }
      return gewaehlt;
    };
    return z.mische([...waehle(alle('plus')), ...waehle(alle('minus'))]).map((r) => mit(r, { bild: 'feld', offen: false, eingabe: 'tasten' }));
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
export const schluessel = (r) => `${r.zeile}|${r.a}|${r.b}`;
export function ausSchluessel(text) {
  const [form, x, y] = String(text).split('|'), a = Number(x), b = Number(y);
  if (form === 'fehlt' ? !fehlende().some((r) => gleich(r, { a, b, zeile: form })) : !alle(form === 'minus' ? 'minus' : 'plus').some((r) => gleich(r, { a, b, zeile: form }))) return null;
  return { a, b, zeile: form, wahl: null, bild: 'feld', offen: false, eingabe: 'tasten' };
}

// Die fehlende Zahl: 3 + ☐ = 7, zusammen höchstens 9. Bis zur 10 ergänzt schon der Ort „Ergänzen zur 10“.
const fehlende = () => alle('plus').filter((r) => r.a + r.b < MAX).map((r) => ({ ...r, zeile: 'fehlt' }));
export const dazu = (z) => z.mische(fehlende()).map((r) => ausSchluessel(schluessel(r)));
// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.zeile === 'fehlt' ? 2 : Math.max(r.a, r.zeile === 'plus' ? r.a + r.b : 0) <= 5 ? 0 : 1;
