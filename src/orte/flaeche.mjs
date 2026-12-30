// Forest of Numbers, Ort „Fläche“ (Entscheidung 22, docs/aufgaben.md).
// Die Idee: Die Fläche einer Form ist die Zahl der gleichen Quadrate, die hineinpassen. Im Rechteck liegen sie in
// gleichen Reihen, deshalb ist die Fläche Breite mal Höhe.
// Die vier Phasen, nur als Logik:
//   spielen    ein Rechteck aus Quadraten breiter, schmaler, höher und flacher machen, die Rechnung zählt mit
//   entdecken  Quadrate zählen: erst im Rechteck, dann in einer Form mit fehlender Ecke
//   verbinden  nur noch der Umriss mit Seitenlängen (5 × 3 = ☐), dann die fehlende Seite (5 × ☐ = 15), dann ohne Bild
//   anwenden   10 Rechnungen: fünf Flächen, fünf fehlende Seiten
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/flaeche.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Das größte Rechteck, das ins Bild passt
export const BREIT_MAX = 8;
export const HOCH_MAX = 6;
export const RECHTECKE_FUER_WEITER = 5;
// Das Zeichen für „wie viele Quadrate?“
export const QUADRAT = '▢';

// ---------- Freies Spiel ----------
// was: 'w' (eine Spalte dazu oder weg) oder 'h' (eine Reihe dazu oder weg)
export function aendere(lage, was, schritt) {
  const grenze = (x, max) => Math.max(1, Math.min(max, x));
  return was === 'w' ? { w: grenze(lage.w + schritt, BREIT_MAX), h: lage.h } : { w: lage.w, h: grenze(lage.h + schritt, HOCH_MAX) };
}
export const zaehlt = ({ w, h }) => w >= 2 && h >= 2;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, w, h, ecke, wahl }
//   bild    'gitter' (jedes Quadrat ist zu sehen) oder 'umriss' (nur der Rand, an zwei Seiten steht ihre Länge)
//   frage   'zaehlen' (▢ = ☐), 'flaeche' (w × h = ☐) oder 'seite' (w × ☐ = Fläche)
//   ecke    null oder { w, h }: Oben rechts fehlt ein Rechteck dieser Größe. Nur bei 'zaehlen'.
export const quadrate = (r) => r.w * r.h - (r.ecke ? r.ecke.w * r.ecke.h : 0);
export const loesung = (r) => (r.frage === 'seite' ? r.h : quadrate(r));

// Drei Angebote: das richtige und typische Fehler: Seiten zusammengezählt, der Rand statt der Fläche, die fehlende
// Ecke mitgezählt, eine Reihe zu viel oder zu wenig.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = r.frage === 'seite' ? [r.w * r.h - r.w, r.w, q + 1, q - 1] : [r.ecke ? r.w * r.h : r.w + r.h, 2 * (r.w + r.h), ...z.mische([q - r.w, q + r.w]), q + 1];
  return dreiAngebote(z, q, typisch, { schritt: r.frage === 'seite' ? 1 : r.w });
}

// Das Beispiel, das die Hand stumm vormacht: 3 breit, 2 hoch, 6 Quadrate.
export const beispiel = () => ({ bild: 'gitter', offen: true, eingabe: 'zahl', frage: 'zaehlen', w: 3, h: 2, ecke: null, wahl: [5, 6, 10] });

export const schluessel = (r) => `${r.frage}|${r.w}|${r.h}${r.ecke ? `|${r.ecke.w}|${r.ecke.h}` : ''}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['3|2', '2|3']);
  // Ein Rechteck, das in dieser Runde noch nicht vorkam, auch nicht gedreht. Quadrate (w = h) nur, wenn erlaubt.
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
  if (phase === 'entdecken') {
    const eckig = () => { const f = rechteck(3, 6, 3, 5); return { ...f, ecke: { w: z.zahl(1, f.w - 2), h: z.zahl(1, f.h - 2) } }; };
    return [
      mit(rechteck(2, 4, 2, 3), { bild: 'gitter', offen: true, eingabe: 'zahl', frage: 'zaehlen' }),
      mit(rechteck(3, 5, 2, 4), { bild: 'gitter', offen: true, eingabe: 'zahl', frage: 'zaehlen' }),
      mit(rechteck(4, 6, 2, 4), { bild: 'gitter', offen: true, eingabe: 'zahl', frage: 'flaeche' }),
      (() => { const f = eckig(); return mit(f, { bild: 'gitter', offen: true, eingabe: 'zahl', frage: 'zaehlen', ecke: f.ecke }); })(),
      (() => { const f = eckig(); return mit(f, { bild: 'gitter', offen: true, eingabe: 'zahl', frage: 'zaehlen', ecke: f.ecke }); })(),
    ];
  }
  if (phase === 'verbinden') {
    return [
      mit(rechteck(3, 6, 2, 5), { bild: 'umriss', offen: true, eingabe: 'zahl', frage: 'flaeche' }),
      mit(rechteck(4, 8, 3, 6), { bild: 'umriss', offen: true, eingabe: 'zahl', frage: 'flaeche' }),
      mit(rechteck(3, 6, 2, 5), { bild: 'umriss', offen: true, eingabe: 'zahl', frage: 'seite' }),
      mit(rechteck(4, 8, 3, 6), { bild: 'umriss', offen: true, eingabe: 'zahl', frage: 'seite' }),
      mit(rechteck(3, 8, 2, 6), { bild: 'umriss', offen: false, eingabe: 'tasten', frage: 'flaeche' }),
      mit(rechteck(3, 8, 2, 6), { bild: 'umriss', offen: false, eingabe: 'tasten', frage: 'seite' }),
    ];
  }
  if (phase === 'anwenden') {
    return z.mische(['flaeche', 'flaeche', 'flaeche', 'flaeche', 'flaeche', 'seite', 'seite', 'seite', 'seite', 'seite'])
      .map((frage) => mit(rechteck(3, BREIT_MAX, 2, HOCH_MAX), { bild: 'umriss', offen: false, eingabe: 'tasten', frage }));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zählt so viele Quadrate ab, wie die Antwort sagt, oder baut das Rechteck so hoch.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile
export function zeile(r) {
  if (r.frage === 'zaehlen') return [QUADRAT, '=', null];
  if (r.frage === 'seite') return [r.w, '×', null, '=', r.w * r.h];
  return [r.w, '×', r.h, '=', null];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, x, y, mehr] = String(text).split('|'), w = Number(x), h = Number(y);
  if (!['flaeche', 'seite'].includes(frage) || mehr !== undefined) return null;
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 2 || w > BREIT_MAX || h < 2 || h > HOCH_MAX) return null;
  return { w, h, ecke: null, wahl: null, bild: 'umriss', offen: false, eingabe: 'tasten', frage };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'flaeche' ? 0 : 1;
