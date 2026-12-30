// Forest of Numbers, Ort „Koordinaten“ (Entscheidung 52, docs/aufgaben.md).
// Die Idee: Zwei Zahlen sagen, wo ein Punkt liegt. Die erste zählt nach rechts, die zweite nach oben. Geht der
// Punkt nach rechts oder links, ändert sich nur die erste Zahl. Geht er hoch oder runter, nur die zweite.
// Die vier Phasen, nur als Logik:
//   spielen    das Wesen mit vier Pfeilen durch das Gitter zu fünf gelben Zielen führen, oben stehen seine Zahlen
//   entdecken  einen Punkt im Gitter lesen: erst die erste Zahl, dann die zweite, erst mit Hilfslinien
//   verbinden  ein Pfeil im Gitter: Der Punkt wandert, wo kommt er an? Dann ohne Bild
//   anwenden   10 Rechnungen: (2|3), 4 nach rechts, (☐|3), auch nach links und nach unten
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/koordinaten.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const FRAGEN_ARTEN = ['x', 'y', 'geh'], X_MAX = 10, Y_MAX = 8;
// So steht ein Punkt in der Rechnung: (3|2)
export const schreibe = (x, y) => `(${x}|${y})`;

// ---------- Freies Spiel ----------
// Eine Lage: { x, y }. Das Wesen bleibt im Gitter. Fünf Ziele warten, jedes braucht eine andere Richtung.
export const ANFANG = { x: 1, y: 1 }, SPIEL_ZIELE = [[3, 1], [3, 4], [6, 4], [8, 7], [9, 2]], WERTE_FUER_WEITER = SPIEL_ZIELE.length;
export function aendere(lage, dx, dy) {
  const x = lage.x + dx, y = lage.y + dy;
  return x < 0 || x > X_MAX || y < 0 || y > Y_MAX ? lage : { x, y };
}
// Welches Ziel liegt hier? Die Nummer in SPIEL_ZIELE oder -1.
export const zielBei = (lage) => SPIEL_ZIELE.findIndex(([x, y]) => x === lage.x && y === lage.y);

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, x, y, dx, dy, linien, wahl }: der Punkt liegt bei (x|y).
//   bild    'gitter' (ein Punkt im Gitter) oder 'weg' (ein Punkt, ein Pfeil und der Punkt, an dem er ankommt)
//   frage   'x' (die erste Zahl des Punktes), 'y' (die zweite) oder 'geh' (der Punkt geht dx nach rechts oder dy
//           nach oben, bei Minus nach links oder unten: Welche Zahl ändert sich, und wie heißt sie dann?)
//   linien  Hilfslinien vom Punkt zu beiden Achsen (nur bei den ersten Rätseln)
export const ziel = (r) => ({ x: r.x + r.dx, y: r.y + r.dy });
export const loesung = (r) => (r.frage === 'x' ? r.x : r.frage === 'y' ? r.y : r.dx ? r.x + r.dx : r.y + r.dy);
export function passt(frage, x, y, dx, dy) {
  if (![x, y, dx, dy].every(Number.isInteger) || !FRAGEN_ARTEN.includes(frage)) return false;
  // Beide Zahlen sind verschieden, damit man sieht, wer sie vertauscht. Kein Punkt liegt auf einer Achse.
  if (x < 1 || x > X_MAX || y < 1 || y > Y_MAX || x === y) return false;
  if (frage !== 'geh') return dx === 0 && dy === 0;
  const z = { x: x + dx, y: y + dy }, d = dx || dy;
  // Genau eine Richtung, mindestens zwei Schritte, und am Ziel sind beide Zahlen wieder verschieden.
  // Der Start liegt nicht bei 10: Mit zwei zweistelligen Zahlen passt die Rechnung nicht in eine Zeile.
  return x <= 9 && (dx === 0) !== (dy === 0) && Math.abs(d) >= 2 && z.x >= 1 && z.x <= X_MAX && z.y >= 1 && z.y <= Y_MAX && z.x !== z.y;
}

// Drei Angebote: das richtige und typische Fehler: die beiden Zahlen vertauscht, knapp daneben. Beim Gehen: die
// falsche Zahl geändert, die Zahl gar nicht geändert, nur die Schritte genannt.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = r.frage === 'x' ? [r.y, ...z.mische([q + 1, q - 1])] : r.frage === 'y' ? [r.x, ...z.mische([q + 1, q - 1])]
    : [r.dx ? r.y + r.dx : r.x + r.dy, r.dx ? r.x : r.y, Math.abs(r.dx || r.dy), ...z.mische([q + 1, q - 1])];
  return dreiAngebote(z, q, typisch, { min: 0 });
}

// Das Beispiel, das die Hand stumm vormacht: Der Punkt liegt bei (3|2), gefragt ist die erste Zahl.
export const beispiel = () => ({ bild: 'gitter', offen: true, eingabe: 'zahl', frage: 'x', x: 3, y: 2, dx: 0, dy: 0, linien: true, wahl: [2, 3, 4] });

export const schluessel = (r) => `${r.frage}|${r.x}|${r.y}|${r.dx}|${r.dy}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['3|2']);
  // Ein Punkt, der noch nicht vorkam, mit x aus [x0, x1] und y aus [y0, y1]
  const lies = (frage, [x0, x1], [y0, y1], linien) => {
    for (;;) {
      const x = z.zahl(x0, x1), y = z.zahl(y0, y1);
      if (!passt(frage, x, y, 0, 0) || benutzt.has(`${x}|${y}`)) continue;
      benutzt.add(`${x}|${y}`);
      const r = { bild: 'gitter', offen: true, eingabe: 'zahl', frage, x, y, dx: 0, dy: 0, linien, wahl: null };
      return { ...r, wahl: angebote(z, r) };
    }
  };
  // Ein Weg: richtung ist 'rechts', 'hoch', 'links' oder 'runter', die Schritte aus [d0, d1]
  const geh = (richtung, [d0, d1], rest) => {
    for (;;) {
      const x = z.zahl(1, X_MAX - 1), y = z.zahl(1, Y_MAX), d = z.zahl(d0, d1);
      const dx = richtung === 'rechts' ? d : richtung === 'links' ? -d : 0, dy = richtung === 'hoch' ? d : richtung === 'runter' ? -d : 0;
      const k = `${x}|${y}|${dx}|${dy}`;
      if (!passt('geh', x, y, dx, dy) || benutzt.has(k)) continue;
      benutzt.add(k);
      const r = { bild: 'weg', frage: 'geh', x, y, dx, dy, linien: false, wahl: null, ...rest };
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const auf = { offen: true, eingabe: 'zahl' }, zu = { offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [lies('x', [2, 6], [1, 4], true), lies('y', [2, 6], [1, 5], true), lies('x', [4, 10], [1, 8], false), lies('y', [1, 10], [3, 8], false), lies('y', [5, 10], [1, 4], false)];
  }
  if (phase === 'verbinden') {
    return [geh('rechts', [2, 5], auf), geh('hoch', [2, 5], auf), geh('links', [2, 6], auf), geh('runter', [2, 5], auf), geh(z.wahl(['rechts', 'hoch']), [2, 7], zu), geh(z.wahl(['links', 'runter']), [2, 6], zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische(['rechts', 'rechts', 'rechts', 'hoch', 'hoch', 'hoch', 'links', 'links', 'runter', 'runter']).map((richtung) => geh(richtung, [2, 8], zu));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zeigt den Weg zu beiden Achsen.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld.
export function zeile(r) {
  if (r.frage === 'x') return ['(', null, `|${r.y})`];
  if (r.frage === 'y') return [`(${r.x}|`, null, ')'];
  const d = r.dx || r.dy, z = ziel(r);
  // Der Weg steht als Schild mit Zahl und Pfeil da, wie auf den Knöpfen im freien Spiel. Zwei Paare zusammenzuzählen
  // (2|3) + (4|0) wäre für Kinder ein Umweg.
  return [schreibe(r.x, r.y), { weg: Math.abs(d), hin: r.dx ? (d > 0 ? '→' : '←') : d > 0 ? '↑' : '↓' }, '=', ...(r.dx ? ['(', null, `|${z.y})`] : [`(${z.x}|`, null, ')'])];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const teile = String(text).split('|'), [frage] = teile, [x, y, dx, dy] = teile.slice(1).map(Number);
  if (teile.length !== 5 || frage !== 'geh' || !passt(frage, x, y, dx, dy)) return null;
  return { bild: 'weg', frage, x, y, dx, dy, linien: false, wahl: null, offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.dx + r.dy > 0 ? 0 : 1;
