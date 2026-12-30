// Forest of Numbers, Ort „Drehen und Schieben“ (Entscheidung 81, docs/aufgaben.md).
// Die Idee: Wer eine Figur dreht oder verschiebt, ändert nur ihre Lage. Die Figur bleibt gleich.
// Die vier Phasen, nur als Logik:
//   spielen    eine Figur drehen und schieben
//   entdecken  schieben, dann eine Vierteldrehung, dann eine halbe: Welches Bild kommt heraus?
//   verbinden  drehen auf einer runden Scheibe, auch gegen die Uhr, dann in zwei Richtungen schieben, dann ohne Bild
//   anwenden   10 Aufgaben: sechsmal drehen, viermal in zwei Richtungen schieben
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/drehen.mjs.
import { zufall } from '../zufall.mjs';

// Ein Muster ist ein Quadrat aus Kästchen, Reihe für Reihe als Text: ■ voll, □ leer. Neun Zeichen sind 3 × 3.
export const kante = (m) => Math.sqrt([...m].length);
const baue = (n, voll) => Array.from({ length: n * n }, (_, i) => (voll(i % n, Math.floor(i / n)) ? '■' : '□')).join('');
const an = (m, x, y) => { const n = kante(m); return x >= 0 && y >= 0 && x < n && y < n && [...m].at(y * n + x) === '■'; };
// viertel: so viele Vierteldrehungen mit der Uhr
export const drehe = (m, viertel) => (viertel % 4 === 0 ? m : drehe(baue(kante(m), (x, y) => an(m, y, kante(m) - 1 - x)), viertel - 1));
export const spiegle = (m) => baue(kante(m), (x, y) => an(m, kante(m) - 1 - x, y));
const wieViele = (m) => [...m].filter((c) => c === '■').length;
// Verschieben, oder null, wenn die Figur aus dem Feld fiele
export function schiebe(m, dx, dy) {
  const neu = baue(kante(m), (x, y) => an(m, x - dx, y - dy));
  return wieViele(neu) === wieViele(m) ? neu : null;
}

// Figuren in 3 × 3, bei denen jede Drehung und jedes Spiegelbild anders aussieht. Die ersten drei sind leichter.
export const FIGUREN = ['■□□■□□■■□', '■■□■■□■□□', '■■■■□□□□□', '■□□■■■□■□', '□■■■■□□■□', '■■□■□□■■■', '■■■■□□■■□'];
// Kleine Figuren zum Schieben im Feld 5 × 5: [x, y] ihrer Kästchen
export const KLEINE = [[[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]]];
export const FELD = 5;
const lege = (figur, x0, y0) => baue(FELD, (x, y) => figur.some(([a, b]) => a + x0 === x && b + y0 === y));

// ---------- Freies Spiel ----------
export const ANFANG = { viertel: 0, x: 0 };
export const SPIEL_FIGUR = '■□□■■□■□□', SPIEL_X = 3, WERTE_FUER_WEITER = 5;
// was: 'dreh' (eine Vierteldrehung) oder 'x' (ein Kästchen nach links oder rechts)
export function aendere(lage, was, schritt) {
  if (was === 'dreh') return { ...lage, viertel: (lage.viertel + schritt + 4) % 4 };
  return lage.x + schritt < 0 || lage.x + schritt > SPIEL_X ? lage : { ...lage, x: lage.x + schritt };
}
export const zaehlt = (lage) => lage.viertel !== 0 || lage.x !== 0;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, m, viertel, dx, dy, wahl }: m ist das Muster vorher
//   bild    'gitter' (Kästchen) oder 'scheibe' (das Muster auf einer runden Scheibe mit Mittelpunkt)
//   frage   'dreh' (viertel: 1 mit der Uhr, 2 halb, 3 gegen die Uhr) oder 'schieb' (dx nach rechts, dy nach unten)
// Die Antwort ist das Muster nachher.
export const wende = (r) => (r.frage === 'dreh' ? drehe(r.m, r.viertel) : schiebe(r.m, r.dx, r.dy));
export const loesung = wende;

// Was wurde aus dem Muster, wenn das Kind diese Antwort wählt? { viertel }, { achse } oder { dx, dy }
export function zugZu(r, antwort) {
  if (r.frage === 'dreh') { const viertel = [1, 2, 3].find((v) => drehe(r.m, v) === antwort); return viertel ? { viertel } : { achse: antwort === spiegle(r.m) ? 'senkrecht' : 'waagerecht' }; }
  for (let dx = 1 - FELD; dx < FELD; dx++) for (let dy = 1 - FELD; dy < FELD; dy++) if (schiebe(r.m, dx, dy) === antwort) return { dx, dy };
  return null;
}

// Drei Angebote. Drehen: falsch herum gedreht und gespiegelt. Schieben: ein Kästchen zu viel oder zu wenig, die
// falsche Richtung, nur eine der zwei Richtungen. Gespiegelt wird nur an einer senkrechten oder waagerechten Achse,
// damit das Bild sie zeigen kann.
function angebote(z, r) {
  const q = wende(r);
  const falsch = r.frage === 'dreh' ? [z.wahl([1, 2, 3].filter((v) => v !== r.viertel).map((v) => drehe(r.m, v))), drehe(spiegle(r.m), z.wahl([0, 2]))]
    : z.mische([[r.dx - Math.sign(r.dx), r.dy], [r.dx + Math.sign(r.dx), r.dy], [r.dx, r.dy - Math.sign(r.dy)], [r.dx, r.dy + Math.sign(r.dy)], [-r.dx, r.dy], [r.dx, -r.dy], [r.dx, 0], [r.dy, r.dx]])
      .filter(([x, y]) => x !== 0 || y !== 0).map(([x, y]) => schiebe(r.m, x, y));
  return z.mische([q, ...[...new Set(falsch)].filter((m) => m !== null && m !== q && m !== r.m).slice(0, 2)]);
}

// Das Beispiel, das die Hand stumm vormacht: zwei Kästchen nach rechts
const VORHER = lege(KLEINE[0], 0, 1);
export const beispiel = () => ({ bild: 'gitter', offen: true, eingabe: 'bild', frage: 'schieb', m: VORHER, viertel: 0, dx: 2, dy: 0, wahl: [schiebe(VORHER, 1, 0), schiebe(VORHER, 2, 0), schiebe(VORHER, 3, 0)] });

export const schluessel = (r) => `${r.frage}|${r.m}|${r.frage === 'dreh' ? r.viertel : `${r.dx},${r.dy}`}|${r.wahl.join('|')}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set([`${VORHER}|2|0`]);
  const fertig = (r) => ({ ...r, wahl: angebote(z, r) });
  const dreh = (viertel, wie, bild = 'gitter', offen = true) => {
    for (;;) {
      const nr = z.zahl(0, wie - 1), m = drehe(FIGUREN[nr], z.zahl(0, 3)), k = `${m}|${viertel}`;
      if (benutzt.has(k)) continue;
      benutzt.add(k);
      return fertig({ bild, offen, eingabe: 'bild', frage: 'dreh', m, viertel, dx: 0, dy: 0 });
    }
  };
  // zwei: in zwei Richtungen schieben
  const schieb = (zwei, offen = true) => {
    for (;;) {
      const m = lege(z.wahl(KLEINE), z.zahl(0, FELD - 1), z.zahl(0, FELD - 1)), weit = () => z.wahl([-3, -2, 2, 3, 1, -1]);
      const dx = weit(), dy = zwei ? weit() : 0, k = `${m}|${dx}|${dy}`;
      if (!KLEINE.some((f) => f.length === wieViele(m)) || (!zwei && Math.abs(dx) < 2) || Math.abs(dx) + Math.abs(dy) < 2 || schiebe(m, dx, dy) === null || benutzt.has(k)) continue;
      const r = fertig({ bild: 'gitter', offen, eingabe: 'bild', frage: 'schieb', m, viertel: 0, dx, dy });
      if (r.wahl.length < 3) continue;
      benutzt.add(k);
      return r;
    }
  };
  if (phase === 'entdecken') return [schieb(false), schieb(false), dreh(1, 3), dreh(1, 3), dreh(2, 3)];
  if (phase === 'verbinden') return [dreh(1, 7, 'scheibe'), dreh(3, 7, 'scheibe'), dreh(2, 7, 'scheibe'), schieb(true), dreh(z.wahl([1, 3]), 7, 'gitter', false), schieb(true, false)];
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische([1, 1, 2, 2, 3, 3, 0, 0, 0, 0]).map((v) => (v ? dreh(v, 7, 'gitter', false) : schieb(true, false)));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zeigt, welche Bewegung wirklich zur gewählten Antwort führt.
export function pruefe(raetsel, antwort) {
  const gueltig = typeof antwort === 'string' && /^[■□]+$/.test(antwort) && antwort.length === raetsel.m.length;
  return { richtig: gueltig && antwort === loesung(raetsel), antwort: gueltig ? antwort : null };
}

// Die Aufgabe als Teile für die Zeile: das Muster, die Bewegung, dann das Feld
export const zeile = (r) => [{ muster: r.m }, ...(r.frage === 'dreh' ? [{ viertel: r.viertel }] : zuege(r.dx, r.dy).flatMap(({ n, pfeil }) => [n, pfeil])), '=', null];
export const zuege = (dx, dy) => [dx && { n: Math.abs(dx), pfeil: dx > 0 ? '→' : '←' }, dy && { n: Math.abs(dy), pfeil: dy > 0 ? '↓' : '↑' }].filter(Boolean);

// Eine Aufgabe wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, m, zug, ...wahl] = String(text).split('|'), gut = (x) => /^[■□]+$/.test(x ?? '') && [9, FELD * FELD].includes(x.length);
  if (!['dreh', 'schieb'].includes(frage) || !gut(m) || m.length !== (frage === 'dreh' ? 9 : FELD * FELD) || wahl.length !== 3 || new Set(wahl).size !== 3 || !wahl.every((x) => gut(x) && x.length === m.length)) return null;
  const [a, b] = zug.split(',').map(Number), r = { bild: 'gitter', offen: false, eingabe: 'bild', frage, m, viertel: frage === 'dreh' ? a : 0, dx: frage === 'dreh' ? 0 : a, dy: frage === 'dreh' ? 0 : b, wahl };
  if (frage === 'dreh' ? ![1, 2, 3].includes(a) || b !== undefined : ![a, b].every(Number.isInteger)) return null;
  return wahl.includes(wende(r)) ? r : null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'schieb' ? 0 : 1;
