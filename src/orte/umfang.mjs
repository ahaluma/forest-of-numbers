// Forest of Numbers, Ort „Umfang“ (Entscheidung 27, docs/aufgaben.md).
// Die Idee: Der Umfang einer Form ist der Weg einmal außen herum, gezählt in Schritten von einer Quadratseite. Im
// Rechteck sind es Breite, Höhe, Breite und Höhe.
// Die vier Phasen, nur als Logik:
//   spielen    ein Rechteck aus Quadraten breiter und höher machen, die Schritte außen herum zählen mit
//   entdecken  die Schritte am Rand zählen: erst im Rechteck, dann in einer Form mit fehlender Ecke
//   verbinden  nur noch der Umriss mit Seitenlängen (5 + 3 + 5 + 3 = ☐), dann die fehlende Seite, dann ohne Bild
//   anwenden   10 Rechnungen: fünf Umfänge, fünf fehlende Seiten
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/umfang.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Das größte Rechteck, das mit den Zahlen am Rand ins Bild passt
export const BREIT_MAX = 8;
export const HOCH_MAX = 5;
export const RECHTECKE_FUER_WEITER = 5;

// ---------- Freies Spiel ----------
// was: 'w' (eine Spalte dazu oder weg) oder 'h' (eine Reihe dazu oder weg)
export function aendere(lage, was, schritt) {
  const grenze = (x, max) => Math.max(1, Math.min(max, x));
  return was === 'w' ? { w: grenze(lage.w + schritt, BREIT_MAX), h: lage.h } : { w: lage.w, h: grenze(lage.h + schritt, HOCH_MAX) };
}
export const zaehlt = ({ w, h }) => w >= 2 && h >= 2;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, w, h, ecke, wahl }
//   bild    'gitter' (jedes Quadrat ist zu sehen) oder 'umriss' (nur der Rand, an den Seiten steht ihre Länge)
//   frage   'zaehlen' (☐), 'rund' (w + h + w + h = ☐) oder 'seite' (w + ☐ + w + ☐ = Umfang)
//   ecke    null oder { w, h }: Oben rechts fehlt ein Rechteck dieser Größe. Der Umfang bleibt dabei gleich.
export const umfang = (r) => 2 * (r.w + r.h);
export const quadrate = (r) => r.w * r.h - (r.ecke ? r.ecke.w * r.ecke.h : 0);
export const loesung = (r) => (r.frage === 'seite' ? r.h : umfang(r));

// Der Weg außen herum als Schritte von einer Quadratseite: unten nach rechts, rechts hinauf, oben zurück, links
// hinunter. Spalte x von links, Reihe y von unten, beide ab 0.
export function rand(r) {
  const e = r.ecke, ecken = e
    ? [[0, 0], [r.w, 0], [r.w, r.h - e.h], [r.w - e.w, r.h - e.h], [r.w - e.w, r.h], [0, r.h]]
    : [[0, 0], [r.w, 0], [r.w, r.h], [0, r.h]];
  const schritte = [];
  ecken.forEach(([x, y], i) => {
    const [nx, ny] = ecken[(i + 1) % ecken.length], dx = Math.sign(nx - x), dy = Math.sign(ny - y);
    for (let px = x, py = y; px !== nx || py !== ny; px += dx, py += dy) schritte.push({ x: px, y: py, dx, dy });
  });
  return schritte;
}

// Drei Angebote: das richtige und typische Fehler: nur zwei Seiten zusammengezählt, die Quadrate statt der Schritte
// gezählt, bei der fehlenden Seite nicht halbiert.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = r.frage === 'seite' ? [2 * r.h, r.w, q + 1, q - 1] : [r.w + r.h, quadrate(r), ...z.mische([q - 2, q + 2]), q + 4];
  return dreiAngebote(z, q, typisch, { schritt: r.frage === 'seite' ? 1 : 2 });
}

// Das Beispiel, das die Hand stumm vormacht: 3 breit, 2 hoch, 10 Schritte außen herum.
export const beispiel = () => ({ bild: 'gitter', offen: true, eingabe: 'zahl', frage: 'zaehlen', w: 3, h: 2, ecke: null, wahl: [6, 10, 5] });

export const schluessel = (r) => `${r.frage}|${r.w}|${r.h}${r.ecke ? `|${r.ecke.w}|${r.ecke.h}` : ''}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['3|2', '2|3']);
  // Ein Rechteck, das in dieser Runde noch nicht vorkam, auch nicht gedreht, und kein Quadrat
  const rechteck = (wVon, wBis, hVon, hBis) => {
    // Nach 500 Versuchen darf sich ein Rechteck wiederholen, damit die Suche sicher endet.
    for (let versuch = 0; ; versuch++) {
      const w = z.zahl(wVon, wBis), h = z.zahl(hVon, hBis);
      if (w === h || (versuch < 500 && benutzt.has(`${w}|${h}`))) continue;
      benutzt.add(`${w}|${h}`); benutzt.add(`${h}|${w}`);
      return { w, h };
    }
  };
  const mit = (form, rest) => {
    const r = { ...form, ecke: null, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild, frage) => ({ bild, offen: true, eingabe: 'zahl', frage }), zu = (frage) => ({ bild: 'umriss', offen: false, eingabe: 'tasten', frage });
  if (phase === 'entdecken') {
    const eckig = () => { const f = rechteck(3, 6, 3, 5); return mit(f, { ...offen('gitter', 'zaehlen'), ecke: { w: z.zahl(1, f.w - 2), h: z.zahl(1, f.h - 2) } }); };
    return [mit(rechteck(2, 4, 2, 3), offen('gitter', 'zaehlen')), mit(rechteck(3, 5, 2, 4), offen('gitter', 'zaehlen')), mit(rechteck(4, 6, 2, 4), offen('gitter', 'rund')), eckig(), eckig()];
  }
  if (phase === 'verbinden') {
    return [mit(rechteck(3, 6, 2, 4), offen('umriss', 'rund')), mit(rechteck(4, 8, 3, 5), offen('umriss', 'rund')),
      mit(rechteck(3, 6, 2, 4), offen('umriss', 'seite')), mit(rechteck(4, 8, 3, 5), offen('umriss', 'seite')),
      mit(rechteck(3, 8, 2, 5), zu('rund')), mit(rechteck(3, 8, 2, 5), zu('seite'))];
  }
  if (phase === 'anwenden') {
    return z.mische(['rund', 'rund', 'rund', 'rund', 'rund', 'seite', 'seite', 'seite', 'seite', 'seite']).map((frage) => mit(rechteck(3, BREIT_MAX, 2, HOCH_MAX), zu(frage)));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zählt so viele Schritte ab, wie die Antwort sagt, oder baut das Rechteck so hoch.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld. Zwei Felder bekommen dieselbe Zahl.
export function zeile(r) {
  if (r.frage === 'zaehlen') return [null];
  if (r.frage === 'seite') return [r.w, '+', null, '+', r.w, '+', null, '=', umfang(r)];
  return [r.w, '+', r.h, '+', r.w, '+', r.h, '=', null];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, x, y, mehr] = String(text).split('|'), w = Number(x), h = Number(y);
  if (!['rund', 'seite'].includes(frage) || mehr !== undefined) return null;
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 2 || w > BREIT_MAX || h < 2 || h > HOCH_MAX) return null;
  return { w, h, ecke: null, wahl: null, bild: 'umriss', offen: false, eingabe: 'tasten', frage };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'rund' ? 0 : 1;
