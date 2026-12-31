// Forest of Numbers, Ort „Dreiecke sortieren“ (Entscheidung 85, docs/aufgaben.md).
// Die Idee: Dreiecke sortiert man auf zwei Arten: nach ihren Seiten (alle gleich, zwei gleich, alle verschieden) und
// nach ihrem größten Winkel (kleiner als eine Ecke, genau eine Ecke, größer). Beides hängt zusammen: Zwei gleiche Winkel
// heißen auch zwei gleiche Seiten.
// Die vier Phasen, nur als Logik:
//   spielen    ein Dreieck verändern, oben stehen seine zwei Zeichen
//   entdecken  Dreiecke nach Seiten und nach dem größten Winkel sortieren
//   verbinden  dasselbe mit Stäben und Zahlen, dann zum Zeichen das Dreieck finden, dann ohne Bild
//   anwenden   10 Aufgaben: nach Seiten, nach Winkeln, von den Winkeln auf die Seiten schließen, Dreiecke finden
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/dreieckarten.mjs.
import { zufall } from '../zufall.mjs';

// Die Arten als Zeichen: ▮ steht für gleich lange Seiten. ∠ mit <, = oder > vergleicht den größten Winkel mit 90°.
export const SEITEN = ['▮▮▮', '▮▮▯', '▮▯▫'], WINKEL = ['∠<', '∠=', '∠>'];
export const nachSeiten = (t) => SEITEN.at(new Set(t).size - 1);
export const nachWinkel = (w) => { const m = Math.max(...w); return WINKEL.at(m < 90 ? 0 : m === 90 ? 1 : 2); };

// Dreiecke mit ihren drei Winkeln. Man sieht jedem an, was es ist: Verschiedene Seiten sind deutlich verschieden, und
// kein Winkel liegt knapp neben 90°.
export const NACH_WINKELN = ['60,60,60', '75,75,30', '70,70,40', '50,65,65', '45,45,90', '30,30,120', '40,40,100', '35,35,110', '45,60,75', '40,60,80', '30,60,90', '35,55,90', '25,65,90', '30,45,105', '25,35,120', '20,50,110'];
export const winkelVon = (text) => text.split(',').map(Number);
// Dreiecke mit ihren drei Seiten
export const NACH_SEITEN = ['4,4,4', '5,5,5', '6,6,6', '7,7,7', '5,5,3', '6,6,4', '4,4,6', '7,7,3', '3,3,5', '8,8,5', '4,5,7', '3,5,6', '4,6,8', '5,7,9', '3,6,7', '5,6,8'];

// ---------- Freies Spiel ----------
export const ANFANG = { a: 60, b: 60 }, SCHRITT = 15, KLEINSTER = 30, WERTE_FUER_WEITER = 5;
export const drei = ({ a, b }) => [a, b, 180 - a - b];
export function aendere(lage, was, schritt) {
  const neu = { ...lage, [was]: lage[was] + schritt * SCHRITT };
  return neu[was] < KLEINSTER || drei(neu)[2] < KLEINSTER ? lage : neu;
}
export const art = (lage) => `${nachSeiten(drei(lage))}${nachWinkel(drei(lage))}`;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, t, dreh, wahl }
//   bild    'dreieck' oder 'vergleich' (die Seiten als Stäbe nebeneinander oder der größte Winkel an einer Ecke)
//   frage   'seiten' (t: drei Winkel, das Dreieck ist gezeichnet), 'laengen' (t: drei Seitenlängen als Zahlen),
//           'winkel' (t: drei Winkel, gezeichnet), 'grad' (t: drei Winkel als Zahlen), 'schluss' (drei Winkel als
//           Zahlen, gefragt sind die Seiten) oder 'finde' (t: ein Zeichen, gefragt ist das Dreieck)
export const FRAGEN_ARTEN = ['seiten', 'laengen', 'winkel', 'grad', 'schluss', 'finde'];
export function loesung(r) {
  if (r.frage === 'finde') return r.wahl.find((x) => gehoert(r.t, x));
  return ['winkel', 'grad'].includes(r.frage) ? nachWinkel(winkelVon(r.t)) : nachSeiten(winkelVon(r.t));
}
export const gehoert = (zeichen, dreieck) => [nachSeiten(winkelVon(dreieck)), nachWinkel(winkelVon(dreieck))].includes(zeichen);
const zeichenFuer = (frage) => (['winkel', 'grad'].includes(frage) ? WINKEL : SEITEN);

// Das Beispiel, das die Hand stumm vormacht: Alle Seiten sind gleich.
export const beispiel = () => ({ bild: 'dreieck', offen: true, eingabe: 'bild', frage: 'seiten', t: '60,60,60', dreh: 0, wahl: SEITEN });

export const schluessel = (r) => `${r.frage}|${r.t}${r.frage === 'finde' ? `|${r.wahl.join('|')}` : ''}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set();
  // ziel: in welches Fach das Dreieck gehört
  const sortiere = (frage, ziel, bild, offen = true) => {
    const nach = zeichenFuer(frage) === WINKEL ? nachWinkel : nachSeiten, liste = (frage === 'laengen' ? NACH_SEITEN : NACH_WINKELN).filter((t) => nach(winkelVon(t)) === ziel);
    const frei = liste.filter((t) => !benutzt.has(t)), t = z.wahl(frei.length ? frei : liste);
    benutzt.add(t);
    // Die Fächer stehen immer in derselben Reihenfolge, wie Kisten beim Sortieren.
    return { bild, offen, eingabe: 'bild', frage, t, dreh: z.wahl([0, 0, 90, 180, 270]) * (offen ? 1 : 0), wahl: zeichenFuer(frage) };
  };
  const finde = (zeichen, offen = true) => {
    // Sind in dieser Runde schon alle passenden Dreiecke dran gewesen, darf eines noch einmal kommen (Entscheidung 98).
    const alle = NACH_WINKELN.filter((t) => gehoert(zeichen, t)), frei = alle.filter((t) => !benutzt.has(t)), ja = frei.length ? frei : alle, nein = z.mische(NACH_WINKELN.filter((t) => !gehoert(zeichen, t)));
    const t = z.wahl(ja), wahl = z.mische([t, ...nein.slice(0, 2)]);
    benutzt.add(t);
    return { bild: 'vergleich', offen, eingabe: 'bild', frage: 'finde', t: zeichen, dreh: 0, wahl };
  };
  const [s1, s2, s3] = z.mische(SEITEN), [w1, w2, w3] = z.mische(WINKEL);
  if (phase === 'entdecken') { benutzt.add('60,60,60'); return [sortiere('seiten', '▮▮▯', 'dreieck'), sortiere('seiten', '▮▯▫', 'dreieck'), sortiere('winkel', w1, 'dreieck'), sortiere('winkel', w2, 'dreieck'), sortiere('winkel', w3, 'dreieck')]; }
  if (phase === 'verbinden') return [sortiere('laengen', s1, 'vergleich'), sortiere('grad', w1, 'vergleich'), finde(w2), finde(z.wahl(SEITEN.slice(1))), sortiere('laengen', s2, 'vergleich', false), sortiere('schluss', s3, 'vergleich', false)];
  if (phase === 'anwenden') {
    return z.mische([...SEITEN.map((s) => () => sortiere('laengen', s, 'vergleich', false)), ...WINKEL.map((w) => () => sortiere('grad', w, 'vergleich', false)),
      ...z.mische(SEITEN).slice(0, 2).map((s) => () => sortiere('schluss', s, 'vergleich', false)), () => finde(w1, false), () => finde(z.wahl(SEITEN.slice(1)), false)]).map((f) => f());
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild stellt das Dreieck neben das gewählte Zeichen.
export function pruefe(raetsel, antwort) {
  const gueltig = raetsel.wahl.includes(antwort);
  return { richtig: gueltig && antwort === loesung(raetsel), antwort: gueltig ? antwort : null };
}

// Die Aufgabe als Teile für die Zeile, null ist das Feld. { dreieck } und { zeichen } zeichnet der Ort.
export function zeile(r) {
  if (r.frage === 'finde') return [{ zeichen: r.t }, '→', null];
  if (['seiten', 'winkel'].includes(r.frage)) return [{ dreieck: r.t, dreh: r.dreh }, '→', null];
  return [...winkelVon(r.t).map((n) => (r.frage === 'laengen' ? n : `${n}°`)), '→', null];
}

// Eine Aufgabe wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, t, ...wahl] = String(text).split('|'), grund = { bild: 'vergleich', offen: false, eingabe: 'bild', frage, t, dreh: 0 };
  if (frage === 'finde') return [...SEITEN, ...WINKEL].includes(t) && wahl.length === 3 && wahl.every((x) => NACH_WINKELN.includes(x)) && wahl.filter((x) => gehoert(t, x)).length === 1 ? { ...grund, wahl } : null;
  if (wahl.length || !['laengen', 'grad', 'schluss'].includes(frage) || !(frage === 'laengen' ? NACH_SEITEN : NACH_WINKELN).includes(t)) return null;
  return { ...grund, wahl: zeichenFuer(frage) };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'laengen' ? 0 : r.frage === 'grad' ? 1 : 2;
