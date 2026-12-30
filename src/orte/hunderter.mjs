// Forest of Numbers, Ort „Hunderter“ (Entscheidung 30, docs/aufgaben.md).
// Die Idee: Zehn Zehner sind ein Hunderter. Eine Zahl bis 999 sind Hunderter, Zehner und Einer. Jede Ziffer zählt
// an ihrer Stelle: In 305 steht die 0 für „kein Zehner“.
// Die vier Phasen, nur als Logik:
//   spielen    Würfel, Stangen und Platten dazulegen. Zehn Stangen rasten zu einer Platte ein.
//   entdecken  Platten, Stangen und Würfel: Welche Zahl ist das? Auch mit null Zehnern oder null Einern.
//   verbinden  dieselbe Zahl in der Stellentafel, dann mit Zeichen: 300 + 40 + 2 = ☐, dann ohne Bild
//   anwenden   10 Rechnungen: 300 + 40 + 2 = ☐, 300 + ☐ + 2 = 342, ☐ + 40 + 2 = 342
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/hunderter.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const HOECHSTENS = 999;
export const PLATTEN_FUER_WEITER = 2;
// Die Stellen einer Zahl: h Hunderter, z Zehner, e Einer
export const teile = (n) => ({ h: Math.floor(n / 100), z: Math.floor(n / 10) % 10, e: n % 10 });

// ---------- Freies Spiel ----------
// Das Freie Spiel beginnt bei 80: Zwei Zehner mehr, und die erste Platte rastet ein.
export const ANFANG = 80;
// neu: die Zahl danach. platte: Gerade sind zehn Stangen zu einer Platte eingerastet. stange: zehn Würfel zu einer Stange.
export function lege(n, schritt) {
  const neu = Math.max(0, Math.min(HOECHSTENS, n + schritt));
  return { n: neu, platte: teile(neu).h > teile(n).h, stange: schritt === 1 && neu % 10 === 0 && neu !== n };
}

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, form, n, wahl }
//   bild   'platten' (Platten, Stangen, Würfel) oder 'tafel' (Stellentafel mit Plättchen in drei Spalten)
//   form   'zahl' (nur ☐), 'voll' (300 + 40 + 2 = ☐), 'Z' (300 + ☐ + 2 = 342) oder 'H' (☐ + 40 + 2 = 342)
export const FORMEN = ['voll', 'Z', 'H'];
export function loesung(r) {
  const { h, z } = teile(r.n);
  return r.form === 'Z' ? z * 10 : r.form === 'H' ? h * 100 : r.n;
}
// Die Zahl, die mit dieser Antwort dasteht. Bei 300 + ☐ + 2 = 342 mit der Antwort 4 stehen 306 da.
export function gesamt(r, antwort) {
  const { h, z, e } = teile(r.n);
  return r.form === 'Z' ? h * 100 + antwort + e : r.form === 'H' ? antwort + z * 10 + e : antwort;
}

// Typische Fehler: Stellen vertauscht (243 statt 234), die Null weggelassen (35 statt 305) oder an die falsche
// Stelle gesetzt (350 statt 305).
export function verwechselt(n) {
  const { h, z, e } = teile(n);
  return [h * 100 + e * 10 + z, z * 100 + h * 10 + e, ...(z === 0 || e === 0 ? [h * 10 + z + e] : [])].filter((x) => x !== n && x >= 10);
}
function angebote(z, r) {
  const q = loesung(r), n = r.n;
  const typisch = r.form === 'Z' ? [q / 10, teile(n).e * 10, q + 10] : r.form === 'H' ? [q / 100, q / 10, q + 100] : [...verwechselt(n), ...z.mische([n + 10, n - 10, n + 100, n - 100].filter((x) => x >= 100 && x <= HOECHSTENS))];
  return dreiAngebote(z, q, typisch, { schritt: r.form === 'H' ? 100 : 10, max: HOECHSTENS });
}

// Das Beispiel, das die Hand stumm vormacht: eine Platte, zwei Stangen, drei Würfel.
export const beispiel = () => ({ bild: 'platten', offen: true, eingabe: 'zahl', form: 'zahl', n: 123, wahl: [132, 123, 213] });

export const schluessel = (r) => `${r.form}|${r.n}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set([123]);
  // Eine Zahl mit h Hunderten aus dem Bereich. art: 'bunt' (keine Null, alle Ziffern verschieden), 'z0' (null
  // Zehner), 'e0' (null Einer), 'frei' (keine Null)
  const zahl = (hVon, hBis, art = 'bunt') => {
    for (let versuch = 0; ; versuch++) {
      const h = z.zahl(hVon, hBis), zz = art === 'z0' ? 0 : z.zahl(1, 9), e = art === 'e0' ? 0 : z.zahl(1, 9), n = h * 100 + zz * 10 + e;
      if (versuch < 500 && (benutzt.has(n) || (art === 'bunt' && new Set([h, zz, e]).size < 3))) continue;
      benutzt.add(n);
      return n;
    }
  };
  const mit = (n, rest) => {
    const r = { n, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild, form) => ({ bild, offen: true, eingabe: 'zahl', form }), zu = (form) => ({ bild: 'platten', offen: false, eingabe: 'tasten', form });
  if (phase === 'entdecken') {
    return [mit(zahl(1, 1), offen('platten', 'zahl')), mit(zahl(2, 4), offen('platten', 'zahl')), mit(zahl(2, 6, 'z0'), offen('platten', 'zahl')),
      mit(zahl(2, 6, 'e0'), offen('platten', 'zahl')), mit(zahl(3, 9), offen('platten', 'zahl'))];
  }
  if (phase === 'verbinden') {
    return [mit(zahl(1, 5), offen('tafel', 'zahl')), mit(zahl(2, 9, 'z0'), offen('tafel', 'zahl')), mit(zahl(2, 6), offen('platten', 'voll')),
      mit(zahl(3, 9), offen('tafel', 'Z')), mit(zahl(2, 9), zu('voll')), mit(zahl(2, 9), zu('H'))];
  }
  if (phase === 'anwenden') {
    // Vier ganze Zahlen (zwei davon mit einer Null), drei fehlende Zehner, drei fehlende Hunderter
    const arten = z.mische([['voll', 'frei'], ['voll', 'frei'], ['voll', 'z0'], ['voll', 'e0'], ['Z', 'frei'], ['Z', 'frei'], ['Z', 'frei'], ['H', 'frei'], ['H', 'frei'], ['H', 'frei']]);
    return arten.map(([form, art]) => mit(zahl(1, 9, art), zu(form)));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. ist: die Stellen der Zahl, die mit der Antwort dasteht. Das Bild stellt sie neben seine eigenen.
// antwort: die Antwort selbst. Fehlt ein Teil der Rechnung, stellt das Bild sie neben diesen Teil (7 ≠ 70).
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  const steht = gueltig ? gesamt(raetsel, a) : 0;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0, ist: steht > HOECHSTENS ? { h: 10, z: teile(steht).z, e: teile(steht).e } : teile(steht) };
}

// Die Rechnung als Teile für die Zeile. Eine Stelle mit 0 steht nicht da: 305 ist 300 + 5.
export function zeile(r) {
  if (r.form === 'zahl') return [null];
  const { h, z, e } = teile(r.n);
  const stellen = [r.form === 'H' ? null : h * 100, r.form === 'Z' ? null : z * 10, e].filter((x) => x !== 0);
  const summe = stellen.flatMap((x, i) => (i ? ['+', x] : [x]));
  return r.form === 'voll' ? [...summe, '=', null] : [...summe, '=', r.n];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [form, zahl] = String(text).split('|'), n = Number(zahl);
  if (!FORMEN.includes(form) || !Number.isInteger(n) || n < 101 || n > HOECHSTENS) return null;
  const { z, e } = teile(n);
  // Fehlt ein Teil der Rechnung, hat die Zahl keine Null. Eine ganze Zahl hat höchstens eine.
  if ((form !== 'voll' && (z === 0 || e === 0)) || (z === 0 && e === 0)) return null;
  return { n, wahl: null, bild: 'platten', offen: false, eingabe: 'tasten', form };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => String(r.n).includes('0') ? 2 : r.form === 'voll' ? 0 : 1;
