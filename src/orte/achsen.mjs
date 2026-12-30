// Forest of Numbers, Ort „Spiegelachsen“ (Entscheidung 87, docs/aufgaben.md).
// Die Idee: Eine Gerade ist eine Spiegelachse, wenn beim Falten beide Hälften genau aufeinander liegen. Gleich große
// Hälften reichen nicht: Die Diagonale halbiert ein Rechteck, ist aber keine Achse. Manche Figuren haben keine Achse,
// manche viele.
// Die vier Phasen, nur als Logik:
//   spielen    eine Gerade drehen und die Figur daran falten
//   entdecken  die Achse unter drei Geraden finden, dann Achsen zählen
//   verbinden  dasselbe mit Mustern aus neun Feldern, dann ohne Bild
//   anwenden   10 Aufgaben: viermal die Achse finden, viermal zählen, zweimal die Figur zur Zahl finden
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/achsen.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';
import { FIGUREN, achsen, falscheAchsen, spiegele } from '../formen.mjs';

// Muster aus neun Feldern, ■ ist gefärbt
export const MUSTER = ['■■■□■□□■□', '■□■□■□■□■', '□■□■■■□■□', '■■□■■□□□■', '■□□■□□■■■', '■■■□□□■■■', '□■■□■□■■□', '■■□□■□□■■', '□□■□■□■□□', '■□□■■□■■■', '■□■■■■□□□', '■■□■□□□□□'];
export const istMuster = (f) => f.length === 9;
const M = [1, 1], punkte = (f) => [...f].flatMap((x, i) => (x === '■' ? [[i % 3, Math.floor(i / 3)]] : []));
const GERADEN = [0, 45, 90, 135];
const musterAchse = (f, w) => { const p = punkte(f); return spiegele(p, w, M).every(([x, y]) => p.some(([a, b]) => Math.hypot(a - x, b - y) < 1e-3)); };
// Die Achsen einer Figur oder eines Musters als Winkel, und Geraden, die keine sind. Einmal gerechnet, dann gemerkt.
const merke = (f) => { const da = new Map(); return (x) => { if (!da.has(x)) da.set(x, f(x)); return da.get(x); }; };
export const achsenVon = merke((f) => (istMuster(f) ? GERADEN.filter((w) => musterAchse(f, w)) : achsen(FIGUREN[f])).map((w) => Math.round(w)));
export const falscheVon = merke((f) => (istMuster(f) ? GERADEN.filter((w) => !musterAchse(f, w)) : falscheAchsen(FIGUREN[f])).map((w) => Math.round(w) % 180));
export const NAMEN = Object.keys(FIGUREN), ALLE = [...NAMEN, ...MUSTER];
const zumSuchen = (liste) => liste.filter((f) => achsenVon(f).length > 0 && falscheVon(f).length > 1);

// ---------- Freies Spiel ----------
export const SPIELFIGUREN = ['▭', '△', '♥', '✚', '▱', '□'], ANFANG = { nr: 0, w: 45 }, SCHRITT = 15, WERTE_FUER_WEITER = 5;
export function aendere(lage, was, schritt) {
  if (was === 'nr') return { nr: (lage.nr + schritt + SPIELFIGUREN.length) % SPIELFIGUREN.length, w: ANFANG.w };
  return { ...lage, w: (lage.w + schritt * SCHRITT + 180) % 180 };
}
export const istAchse = (f, w) => achsenVon(f).includes(w);

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, t, wahl }
//   bild    'figur' oder 'muster' (neun Felder)
//   frage   'welche' (t: eine Figur, welche der drei Geraden ist eine Achse?), 'zahl' (t: eine Figur, wie viele Achsen
//           hat sie?) oder 'figur' (t: eine Zahl, welche Figur hat so viele?)
export const FRAGEN_ARTEN = ['welche', 'zahl', 'figur'], ZAHLEN = [0, 1, 2, 3, 4, 5, 6];
export const loesung = (r) => (r.frage === 'welche' ? r.wahl.find((w) => istAchse(r.t, Number(w))) : r.frage === 'zahl' ? achsenVon(r.t).length : r.wahl.find((f) => achsenVon(f).length === r.t));

// Das Beispiel, das die Hand stumm vormacht: Das Herz lässt sich nur senkrecht falten.
export const beispiel = () => ({ bild: 'figur', offen: true, eingabe: 'bild', frage: 'welche', t: '♥', wahl: ['45', '90', '0'] });

export const schluessel = (r) => `${r.frage}|${r.t}${r.frage === 'zahl' ? '' : `|${r.wahl.join('|')}`}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['♥']);
  const nimm = (liste) => { const frei = liste.filter((f) => !benutzt.has(f)), f = z.wahl(frei); benutzt.add(f); return f; };
  const welche = (bild, offen = true) => {
    const t = nimm(zumSuchen(bild === 'muster' ? MUSTER : NAMEN));
    return { bild, offen, eingabe: 'bild', frage: 'welche', t, wahl: z.mische([z.wahl(achsenVon(t)), ...z.mische(falscheVon(t)).slice(0, 2)]).map(String) };
  };
  // Keine Achse ist immer die kleinste Zahl. Zum Ausgleich sind große Anzahlen nie die kleinste (Entscheidung 61).
  const zahl = (bild, offen = true, passt = () => true) => {
    const t = nimm((bild === 'muster' ? MUSTER : NAMEN).filter((f) => passt(achsenVon(f).length))), n = achsenVon(t).length, falsch = falscheVon(t).length;
    return { bild, offen, eingabe: offen ? 'zahl' : 'tasten', frage: 'zahl', t, wahl: offen ? dreiAngebote(z, n, z.mische([n + 2, n * 2, n - 1, falsch ? n + 1 : n - 2]), { min: 0, max: n > 2 ? n + z.zahl(0, 1) : 8 }) : null };
  };
  const figur = () => {
    const n = z.wahl([0, 1, 2, 3, 4, 5].filter((k) => NAMEN.some((f) => achsenVon(f).length === k && !benutzt.has(f)))), t = nimm(NAMEN.filter((f) => achsenVon(f).length === n));
    return { bild: 'figur', offen: false, eingabe: 'bild', frage: 'figur', t: n, wahl: z.mische([t, ...z.mische(NAMEN.filter((f) => achsenVon(f).length !== n)).slice(0, 2)]) };
  };
  if (phase === 'entdecken') return [welche('figur'), welche('figur'), zahl('figur', true, (n) => n === 1 || n === 2), zahl('figur', true, (n) => n > 2), zahl('figur', true, (n) => n === 0)].map((r, i, l) => l[[0, 1, 2, 4, 3][i]]);
  if (phase === 'verbinden') return [welche('muster'), zahl('muster'), welche('muster'), zahl('muster'), zahl('figur', false), welche('figur', false)];
  if (phase === 'anwenden') { benutzt.clear(); return z.mische([...Array(4).fill(() => welche('figur', false)), ...Array(4).fill(() => zahl('figur', false)), figur, figur]).map((f) => f()); }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild faltet die Figur an der gewählten Geraden.
export function pruefe(raetsel, antwort) {
  if (raetsel.frage !== 'zahl') { const da = raetsel.wahl.includes(antwort); return { richtig: da && antwort === loesung(raetsel), antwort: da ? antwort : null }; }
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : null };
}

// Die Aufgabe als Teile für die Zeile, null ist das Feld. { figur } und { achse } zeichnet der Ort.
export function zeile(r) {
  if (r.frage === 'figur') return [r.t, { achse: true }, '→', null];
  return r.frage === 'zahl' ? [{ figur: r.t }, '→', null, { achse: true }] : [{ figur: r.t }, '→', null];
}

// Eine Aufgabe wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, t, ...wahl] = String(text).split('|'), grund = { bild: 'figur', offen: false, frage };
  if (frage === 'zahl') return !wahl.length && NAMEN.includes(t) ? { ...grund, eingabe: 'tasten', t, wahl: null } : null;
  if (wahl.length !== 3 || new Set(wahl).size !== 3) return null;
  if (frage === 'welche') return NAMEN.includes(t) && wahl.every((w) => [...achsenVon(t), ...falscheVon(t)].map(String).includes(w)) && wahl.filter((w) => istAchse(t, Number(w))).length === 1 ? { ...grund, eingabe: 'bild', t, wahl } : null;
  const n = Number(t);
  return frage === 'figur' && t !== '' && ZAHLEN.includes(n) && wahl.every((f) => NAMEN.includes(f)) && wahl.filter((f) => achsenVon(f).length === n).length === 1 ? { ...grund, eingabe: 'bild', t: n, wahl } : null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'zahl' ? 0 : r.frage === 'welche' ? 1 : 2;
