// Forest of Numbers, Ort „Volumen“ (Entscheidung 40, docs/aufgaben.md).
// Die Idee: Ein Quader besteht aus gleichen Schichten. Eine Schicht ist ein Rechteck aus Würfeln (Länge mal Breite),
// und davon liegen so viele übereinander, wie der Quader hoch ist: 3 × 2 × 4 = 24 Würfel. Man zählt auch die Würfel
// mit, die man nicht sieht.
// Die vier Phasen, nur als Logik:
//   spielen    einen Quader höher und niedriger bauen und seine Grundfläche wechseln, oben steht 3 × 2 × 4 = 24
//   entdecken  eine Schicht zählen (3 × 2 = ☐), dann Schichten stapeln (6 × 3 = ☐), dann der ganze Quader
//   verbinden  der Quader als Ganzes, die fehlende Höhe (3 × 2 × ☐ = 24), dann ohne Bild
//   anwenden   10 Rechnungen: sechs Mal alle Würfel, vier Mal die Höhe
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/volumen.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const inhalt = (q) => q.l * q.b * q.h;
export const schicht = (q) => q.l * q.b;

// ---------- Freies Spiel ----------
// Die Grundflächen, zwischen denen das Kind wechselt, und die Höhen
export const BOEDEN = [{ l: 2, b: 2 }, { l: 3, b: 2 }, { l: 3, b: 3 }, { l: 4, b: 3 }];
export const HOCH_MAX = 4;
export const ANFANG = { boden: 1, h: 1 };
export const WERTE_FUER_WEITER = 5;
// was: 'h' (eine Schicht mehr oder weniger) oder 'boden' (die nächste oder vorige Grundfläche)
export function aendere(lage, was, schritt) {
  const neu = { ...lage, [was]: lage[was] + schritt };
  return neu.h < 1 || neu.h > HOCH_MAX || neu.boden < 0 || neu.boden >= BOEDEN.length ? lage : neu;
}
export const quader = (lage) => ({ ...BOEDEN[lage.boden], h: lage.h });
// Zählt diese Lage für „weiter“? Erst ab zwei Schichten ist es ein Stapel.
export const zaehlt = (lage) => lage.h >= 2;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, l, b, h, wahl }: ein Quader, l Würfel lang, b breit, h hoch.
//   bild    'quader' (der ganze Quader aus Würfeln) oder 'schichten' (seine Schichten einzeln übereinander)
//   frage   'schicht' (l × b = ☐, die Würfel einer Schicht), 'stapel' (Schicht × h = ☐), 'inhalt' (l × b × h = ☐)
//           oder 'hoehe' (l × b × ☐ = Inhalt)
export function loesung(r) {
  return r.frage === 'schicht' ? schicht(r) : r.frage === 'hoehe' ? r.h : inhalt(r);
}
// Passt dieser Quader? Länge mindestens so groß wie die Breite, höchstens 60 Würfel.
export const passt = (r) => [r.l, r.b, r.h].every(Number.isInteger) && r.l >= 2 && r.l <= 5 && r.b >= 2 && r.b <= r.l && r.b <= 4 && r.h >= 1 && r.h <= 4 && inhalt(r) <= 60;

// Drei Angebote: das richtige und typische Fehler: nur die sichtbaren Würfel gezählt, die drei Zahlen addiert, nur
// eine Schicht gezählt, eine Schicht zu viel oder zu wenig.
function angebote(z, r) {
  const q = loesung(r), s = schicht(r), sichtbar = inhalt(r) - (r.l - 1) * (r.b - 1) * (r.h - 1);
  const typisch = r.frage === 'schicht' ? [r.l + r.b, 2 * (r.l + r.b), ...z.mische([q + r.l, q - r.b])]
    : r.frage === 'hoehe' ? [...z.mische([r.l, r.b]), q + 1, q - 1, q + 2]
      : [...z.mische([sichtbar, s, r.frage === 'inhalt' ? r.l + r.b + r.h : s + r.h]), q + s, q - s];
  return dreiAngebote(z, q, typisch, { schritt: r.frage === 'hoehe' ? 1 : r.frage === 'schicht' ? r.l : s });
}

// Das Beispiel, das die Hand stumm vormacht: Eine Schicht aus 3 mal 2 Würfeln.
export const beispiel = () => ({ bild: 'quader', offen: true, eingabe: 'zahl', frage: 'schicht', l: 3, b: 2, h: 1, wahl: [5, 6, 10] });

export const schluessel = (r) => `${r.frage}|${r.l}|${r.b}|${r.h}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['3|2']);
  // Ein Quader, dessen Grundfläche in dieser Runde noch nicht vorkam. hoehen: die erlaubten Höhen.
  const mit = (frage, hoehen, rest, gross = false) => {
    for (let versuch = 0; ; versuch++) {
      const l = z.zahl(gross ? 3 : 2, 5), b = z.zahl(2, Math.min(l, gross ? 4 : 3)), h = z.wahl(hoehen);
      const r = { l, b, h, frage, wahl: null, ...rest };
      if (!passt(r) || (versuch < 500 && (benutzt.has(`${l}|${b}`) || (frage !== 'schicht' && (inhalt(r) === l + b + h || h === l || h === b))))) continue;
      benutzt.add(`${l}|${b}`);
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'quader', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [mit('schicht', [1], offen('quader')), mit('stapel', [2], offen('schichten')), mit('stapel', [3], offen('schichten')),
      mit('inhalt', [2, 3], offen('schichten')), mit('inhalt', [2, 3], offen('quader'))];
  }
  if (phase === 'verbinden') {
    benutzt.clear();
    return [mit('inhalt', [3, 4], offen('quader')), mit('inhalt', [3, 4], offen('quader'), true), mit('hoehe', [2, 3, 4], offen('schichten')),
      mit('hoehe', [2, 3, 4], offen('quader')), mit('inhalt', [2, 3], zu), mit('hoehe', [2, 3, 4], zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    const eine = (frage) => {
      // Im Anwenden darf eine Grundfläche mehrmals vorkommen, aber keine Rechnung doppelt
      for (let versuch = 0; ; versuch++) {
        const l = z.zahl(2, 5), b = z.zahl(2, Math.min(l, 4)), h = z.zahl(2, 4), r = { l, b, h, frage, wahl: null, ...zu };
        if (!passt(r) || (versuch < 500 && (benutzt.has(`${l}|${b}|${h}`) || h === l || h === b))) continue;
        benutzt.add(`${l}|${b}|${h}`);
        return r;
      }
    };
    return z.mische(['inhalt', 'inhalt', 'inhalt', 'inhalt', 'inhalt', 'inhalt', 'hoehe', 'hoehe', 'hoehe', 'hoehe']).map(eine);
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zählt Schicht für Schicht ab.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld.
export function zeile(r) {
  if (r.frage === 'schicht') return [r.l, '×', r.b, '=', null];
  if (r.frage === 'stapel') return [schicht(r), '×', r.h, '=', null];
  if (r.frage === 'hoehe') return [r.l, '×', r.b, '×', null, '=', inhalt(r)];
  return [r.l, '×', r.b, '×', r.h, '=', null];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, ...zahlen] = String(text).split('|'), [l, b, h] = zahlen.map(Number), r = { l, b, h, frage, wahl: null, bild: 'quader', offen: false, eingabe: 'tasten' };
  return zahlen.length === 3 && ['inhalt', 'hoehe'].includes(frage) && passt(r) && h >= 2 ? r : null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'inhalt' ? 0 : 1;
