// Forest of Numbers, Ort „Tausender“ (Entscheidung 32, docs/aufgaben.md).
// Die Idee: Zehn Hunderter sind ein Tausender. Eine Zahl bis 9999 sind Tausender, Hunderter, Zehner und Einer. Jede
// Ziffer zählt an ihrer Stelle: In 2045 steht die 0 für „kein Hunderter“.
// Die vier Phasen, nur als Logik:
//   spielen    Stangen, Platten und Blöcke dazulegen. Zehn Platten rasten zu einem Block ein.
//   entdecken  Blöcke, Platten, Stangen und Würfel: Welche Zahl ist das? Auch mit einer Null in der Mitte.
//   verbinden  dieselbe Zahl in der Stellentafel mit vier Spalten, dann mit Zeichen: 2000 + 300 + 5 = ☐, dann ohne Bild
//   anwenden   10 Rechnungen: 2000 + 300 + 5 = ☐, 2000 + ☐ + 5 = 2305, ☐ + 300 + 5 = 2305
// Jede Rechnung hat genau eine Null in der Zahl und damit drei Teile: Mehr passt nicht in eine Zeile auf dem Handy,
// und an der Null liegen die meisten Fehler.
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/tausender.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const HOECHSTENS = 9999;
export const BLOECKE_FUER_WEITER = 2;
// Die Stellen einer Zahl: t Tausender, h Hunderter, z Zehner, e Einer
export const teile = (n) => ({ t: Math.floor(n / 1000), h: Math.floor(n / 100) % 10, z: Math.floor(n / 10) % 10, e: n % 10 });
const zahlAus = ({ t, h, z, e }) => t * 1000 + h * 100 + z * 10 + e;

// ---------- Freies Spiel ----------
// Das freie Spiel beginnt bei 800: zwei Platten mehr, und der erste Block rastet ein.
export const ANFANG = 800;
// neu: die Zahl danach. block: Gerade sind zehn Platten zu einem Block eingerastet. platte: zehn Stangen zu einer Platte.
export function lege(n, schritt) {
  const neu = Math.max(0, Math.min(HOECHSTENS, n + schritt));
  return { n: neu, block: teile(neu).t > teile(n).t, platte: schritt === 10 && neu % 100 < 10 && neu !== n };
}

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, form, n, wahl }
//   bild   'bloecke' (Blöcke, Platten, Stangen, Würfel) oder 'tafel' (Stellentafel mit Plättchen in vier Spalten)
//   form   'zahl' (nur ☐), 'voll' (2000 + 300 + 5 = ☐), 'H' (2000 + ☐ + 5 = 2305) oder 'T' (☐ + 300 + 5 = 2305)
export const FORMEN = ['voll', 'H', 'T'];
export function loesung(r) {
  const { t, h } = teile(r.n);
  return r.form === 'H' ? h * 100 : r.form === 'T' ? t * 1000 : r.n;
}
// Die Zahl, die mit dieser Antwort dasteht. Bei 2000 + ☐ + 5 = 2305 mit der Antwort 3 stehen 2008 da.
export function gesamt(r, antwort) {
  const s = teile(r.n);
  return r.form === 'H' ? zahlAus({ ...s, h: 0 }) + antwort : r.form === 'T' ? zahlAus({ ...s, t: 0 }) + antwort : antwort;
}

// Typische Fehler: Nachbarstellen vertauscht (2354 statt 2345), die Null weggelassen (235 statt 2305) oder an die
// falsche Stelle gesetzt (2350 statt 2305).
export function verwechselt(n) {
  const { t, h, z, e } = teile(n), ziffern = [t, h, z, e];
  const getauscht = [[2, 3], [1, 2], [0, 1]].map(([a, b]) => { const neu = [...ziffern]; [neu[a], neu[b]] = [neu[b], neu[a]]; return Number(neu.join('')); });
  const ohneNull = ziffern.slice(1).includes(0) ? [Number(ziffern.filter((x, i) => i === 0 || x !== 0).join(''))] : [];
  return [...getauscht, ...ohneNull].filter((x, i, alle) => x !== n && x >= 100 && alle.indexOf(x) === i);
}
function angebote(z, r) {
  const q = loesung(r), n = r.n;
  const typisch = r.form === 'H' ? [q / 100, q / 10, q + 100] : r.form === 'T' ? [q / 1000, q / 10, q + 1000]
    : [...z.mische(verwechselt(n)), ...z.mische([n + 100, n - 100, n + 1000, n - 1000].filter((x) => x >= 1000 && x <= HOECHSTENS))];
  return dreiAngebote(z, q, typisch, { schritt: r.form === 'T' ? 1000 : 100, max: HOECHSTENS });
}

// Das Beispiel, das die Hand stumm vormacht: ein Block, zwei Platten, drei Stangen, vier Würfel.
export const beispiel = () => ({ bild: 'bloecke', offen: true, eingabe: 'zahl', form: 'zahl', n: 1234, wahl: [1243, 1234, 2134] });

export const schluessel = (r) => `${r.form}|${r.n}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set([1234]);
  // Eine Zahl mit tVon bis tBis Tausendern. art: 'bunt' (keine Null, vier verschiedene Ziffern) oder die Stelle mit
  // der Null: 'h', 'z' oder 'e'. Mehrere Buchstaben: eine davon, zufällig.
  const zahl = (tVon, tBis, art = 'bunt') => {
    for (let versuch = 0; ; versuch++) {
      const s = { t: z.zahl(tVon, tBis), h: z.zahl(1, 9), z: z.zahl(1, 9), e: z.zahl(1, 9) };
      if (art !== 'bunt') s[z.wahl([...art])] = 0;
      const n = zahlAus(s);
      if (versuch < 500 && (benutzt.has(n) || (art === 'bunt' && new Set(Object.values(s)).size < 4))) continue;
      benutzt.add(n);
      return n;
    }
  };
  const mit = (n, rest) => {
    const r = { n, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild, form) => ({ bild, offen: true, eingabe: 'zahl', form }), zu = (form) => ({ bild: 'bloecke', offen: false, eingabe: 'tasten', form });
  if (phase === 'entdecken') {
    return [mit(zahl(1, 1), offen('bloecke', 'zahl')), mit(zahl(2, 4), offen('bloecke', 'zahl')), mit(zahl(2, 6, 'h'), offen('bloecke', 'zahl')),
      mit(zahl(2, 6, 'ze'), offen('bloecke', 'zahl')), mit(zahl(3, 9), offen('bloecke', 'zahl'))];
  }
  if (phase === 'verbinden') {
    return [mit(zahl(1, 5), offen('tafel', 'zahl')), mit(zahl(2, 9, 'h'), offen('tafel', 'zahl')), mit(zahl(2, 6, 'ze'), offen('bloecke', 'voll')),
      mit(zahl(3, 9, 'ze'), offen('tafel', 'H')), mit(zahl(2, 9, 'hze'), zu('voll')), mit(zahl(2, 9, 'hze'), zu('T'))];
  }
  if (phase === 'anwenden') {
    // Vier ganze Zahlen (die Null an jeder Stelle einmal), drei fehlende Hunderter, drei fehlende Tausender
    const arten = z.mische([['voll', 'h'], ['voll', 'z'], ['voll', 'e'], ['voll', 'hze'], ['H', 'ze'], ['H', 'ze'], ['H', 'ze'], ['T', 'hze'], ['T', 'hze'], ['T', 'hze']]);
    return arten.map(([form, art]) => mit(zahl(1, 9, art), zu(form)));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. ist: die Stellen der Zahl, die mit der Antwort dasteht. Das Bild stellt sie neben seine eigenen.
// antwort: die Antwort selbst. Fehlt ein Teil der Rechnung, stellt das Bild sie neben diesen Teil (3 ≠ 300).
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0, ist: teile(gueltig ? gesamt(raetsel, a) : 0) };
}

// Die Rechnung als Teile für die Zeile. Eine Stelle mit 0 steht nicht da: 2305 ist 2000 + 300 + 5.
export function zeile(r) {
  if (r.form === 'zahl') return [null];
  const { t, h, z, e } = teile(r.n);
  const stellen = [r.form === 'T' ? null : t * 1000, r.form === 'H' ? null : h * 100, z * 10, e].filter((x) => x !== 0);
  const summe = stellen.flatMap((x, i) => (i ? ['+', x] : [x]));
  return r.form === 'voll' ? [...summe, '=', null] : [...summe, '=', r.n];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [form, zahl] = String(text).split('|'), n = Number(zahl);
  if (!FORMEN.includes(form) || !Number.isInteger(n) || n < 1000 || n > HOECHSTENS) return null;
  const { h, z, e } = teile(n);
  // Jede Rechnung hat genau eine Null. Fehlt der Hunderter in der Rechnung, ist er nicht die Null.
  if ([h, z, e].filter((x) => x === 0).length !== 1 || (form === 'H' && h === 0)) return null;
  return { n, wahl: null, bild: 'bloecke', offen: false, eingabe: 'tasten', form };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => ['voll', 'H', 'T'].indexOf(r.form);
