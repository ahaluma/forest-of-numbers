// Die Stufen des Anwendens (Entscheidung 92, docs/regeln.md, Regel 39).
// Eine Runde Anwenden endet nach vier richtigen hintereinander. Mit einer einzigen Runde wäre ein Ort fertig, obwohl
// das Kind nur vier zufällige Rechnungen gelöst hat, vielleicht alle von derselben leichten Art. Deshalb hat das
// Anwenden zwei oder drei Stufen: Jede ist eine eigene kurze Runde, und jede bringt eine Art, die vorher fehlte.
// Jeder Ort sagt mit uebungsstufe(raetsel), zu welcher Stufe eine Rechnung gehört (ab 0). Ein Ort darf außerdem mit
// dazu(z) Rechnungen liefern, die es nur auf einer späteren Stufe gibt.
// Reine Logik.
import { zufall } from './zufall.mjs';
import { FRAGEN, REIHE } from './ort.mjs';

// So viele der ersten vier Rechnungen einer späteren Stufe gehören zu dieser Stufe. Die vierte kommt von einer früheren.
export const NEU_VORN = REIHE - 1;
// So viele frühere Rechnungen hat eine spätere Stufe ungefähr, die erste davon unter den ersten vier.
const FRUEHER = 3;
const SUCHE = 60;

// Was ein Ort üben kann, gesammelt aus vielen Startwerten. Nur, um zu zählen: Die Runden selbst mischen neu.
const gezaehlt = new WeakMap();
export function stufenZahl(logik) {
  if (!gezaehlt.has(logik)) {
    let n = 0;
    for (let seed = 1; seed <= 12; seed++) for (const r of quelle(logik, seed)) n = Math.max(n, logik.uebungsstufe(r) + 1);
    gezaehlt.set(logik, n);
  }
  return gezaehlt.get(logik);
}
const quelle = (logik, seed) => [...logik.raetselFuer('anwenden', seed), ...(logik.dazu?.(zufall(seed)) ?? [])];

// Welche Art Rechnung ist das? Damit nicht vier gleiche am Anfang stehen. Steht vorn im Schlüssel ein Wort, ist es
// das. Wo Zeichen gefragt sind (<, =, >), ist es die Antwort.
function art(logik, r) {
  const L = logik.loesung(r), wort = logik.schluessel(r).split('|')[0];
  return typeof L === 'string' && L.length === 1 && r.eingabe !== 'bild' ? L : /\d/.test(wort) ? '' : wort;
}
// Die ersten n einer Liste so aussuchen, dass Art und Antwort möglichst wechseln.
function bunt(logik, liste, n) {
  const rest = [...liste], aus = [];
  while (aus.length < n && rest.length) {
    const wie = (r) => 2 * aus.filter((x) => art(logik, x) === art(logik, r)).length + aus.filter((x) => String(logik.loesung(x)) === String(logik.loesung(r))).length;
    let best = 0;
    rest.forEach((r, i) => { if (wie(r) < wie(rest[best])) best = i; });
    aus.push(...rest.splice(best, 1));
  }
  return [aus, rest];
}

// Zehn verschiedene Rechnungen für diese Stufe, immer dieselben für denselben seed.
//   Stufe 0          nur Rechnungen dieser Stufe. Reichen sie nicht, folgen am Ende die nächsten.
//   Stufe 1 und 2    unter den ersten vier drei neue und eine von früher, danach gemischt
export function uebungsrunde(logik, stufe, seed) {
  const z = zufall(seed), gesehen = new Set(), neu = [], frueher = [], spaeter = [];
  for (let i = 0; i < SUCHE && (neu.length < FRAGEN || (stufe > 0 && frueher.length < FRUEHER)); i++) {
    // Weit auseinander, damit benachbarte Startwerte nicht dieselben Rechnungen bringen
    for (const r of z.mische(quelle(logik, seed + i * 7919))) {
      const k = logik.schluessel(r), s = logik.uebungsstufe(r);
      if (gesehen.has(k)) continue;
      gesehen.add(k);
      (s === stufe ? neu : s < stufe ? frueher : spaeter).push(r);
    }
  }
  if (stufe === 0) {
    const [vorn, rest] = bunt(logik, neu, REIHE);
    return [...vorn, ...rest, ...spaeter.sort((a, b) => logik.uebungsstufe(a) - logik.uebungsstufe(b))].slice(0, FRAGEN);
  }
  // Hat die Stufe nur wenige Rechnungen, bleibt eine übrig, damit die Hand sie vormachen kann.
  if (neu.length <= FRAGEN - FRUEHER) neu.pop();
  const [vorn, rest] = bunt(logik, neu, NEU_VORN), alt = frueher.slice(0, Math.max(FRUEHER, FRAGEN - neu.length));
  const anfang = z.mische([...vorn, ...alt.slice(0, REIHE - vorn.length)]);
  return [...anfang, ...z.mische([...rest.slice(0, FRAGEN - anfang.length - (alt.length - (REIHE - vorn.length))), ...alt.slice(REIHE - vorn.length)])].slice(0, FRAGEN);
}

// ---------- Vorgemachte Beispiele ----------
const ohneWahl = (r) => JSON.stringify({ ...r, wahl: null });
// Was die Hand vor einer Runde vormacht, mit offenem Bild. Es kommt in der Runde selbst nicht vor (Regel 6).
//   verbinden   das erste Rätsel: Dort steht zum ersten Mal das zweite Bild
//   anwenden    eine Rechnung der neuen Stufe. Die erste Stufe braucht keine: Sie schließt an das Verbinden an.
export function vorgemacht(logik, phase, stufe, liste, seed) {
  const drin = new Set(liste.map((r) => (phase === 'anwenden' ? logik.schluessel(r) : ohneWahl(r))));
  if (phase === 'entdecken') return logik.beispiel();
  if (phase === 'anwenden' && stufe === 0) return null;
  for (let i = 1; i <= SUCHE; i++) {
    const s = seed + i * 104729;
    const r = phase === 'verbinden' ? logik.raetselFuer('verbinden', s)[0] : uebungsrunde(logik, stufe, s).find((x) => logik.uebungsstufe(x) === stufe && !drin.has(logik.schluessel(x)));
    if (r && !drin.has(phase === 'anwenden' ? logik.schluessel(r) : ohneWahl(r))) return { ...r, offen: true };
  }
  return null;
}
