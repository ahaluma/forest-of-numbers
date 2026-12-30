// Forest of Numbers, Ort „Winkel“ (Entscheidung 44, docs/aufgaben.md).
// Die Idee: Ein Winkel ist eine Drehung. Eine ganze Drehung sind 360°, eine halbe 180° (eine Gerade), eine
// Vierteldrehung 90° (eine Ecke). Zwei Winkel, die zusammen eine Ecke, eine Gerade oder einen ganzen Kreis füllen,
// ergänzen sich zu 90°, 180° oder 360°.
// Die vier Phasen, nur als Logik:
//   spielen    einen Zeiger in Schritten von 30° drehen, oben steht der Winkel: 120°
//   entdecken  den Winkel an der Scheibe lesen: erst 90° und 180°, dann 60°, 150°, dann über 180°
//   verbinden  ergänzen: an der Geraden 60° + ☐° = 180°, in der Ecke 30° + ☐° = 90°, im Kreis 240° + ☐° = 360°
//   anwenden   10 Rechnungen: vier an der Geraden, drei in der Ecke, drei im Kreis
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/winkel.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Das Ganze, zu dem ergänzt wird: die Ecke, die Gerade, der Kreis
export const GANZ = { recht: 90, gerade: 180, voll: 360 };
export const FRAGEN_ARTEN = Object.keys(GANZ);
export const grad = (n) => `${n}°`;

// ---------- Freies Spiel ----------
export const SCHRITT = 30, ANFANG = 30;
// Der Zeiger dreht von 0° bis 360° und nicht weiter.
export const drehe = (a, schritt) => Math.max(0, Math.min(360, a + schritt));
// Die besonderen Drehungen, die es zu entdecken gibt: Viertel, halbe, Dreiviertel, ganze
export const BESONDERE = [90, 180, 270, 360];

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, a, wahl }: a ist der blaue Winkel in Grad.
//   bild    'scheibe' (ein Kreis mit einem Strich alle 30°, der Zeiger ist um a gedreht), 'ecke' (ein rechter
//           Winkel, geteilt in a und den Rest), 'gerade' (eine Gerade, geteilt in a und den Rest) oder
//           'kreis' (der ganze Kreis, geteilt in a und den Rest)
//   frage   'lies' (☐°), 'recht' (a° + ☐° = 90°), 'gerade' (a° + ☐° = 180°) oder 'voll' (a° + ☐° = 360°)
export const loesung = (r) => (r.frage === 'lies' ? r.a : GANZ[r.frage] - r.a);
// Passt dieser Winkel? Gelesen werden Vielfache von 30°, ergänzt werden Zehner. Nie 0 und nie das Ganze selbst.
export function passt(frage, a) {
  if (!Number.isInteger(a)) return false;
  if (frage === 'lies') return a % 30 === 0 && a >= 30 && a <= 330;
  if (frage === 'voll') return a % 30 === 0 && a >= 30 && a <= 330 && a !== 180;
  return frage in GANZ && a % 10 === 0 && a >= 10 && a <= GANZ[frage] - 10 && a * 2 !== GANZ[frage];
}

// Drei Angebote: das richtige und typische Fehler: von der falschen Seite gelesen (150° statt 30°), zum falschen
// Ganzen ergänzt (zu 90° statt zu 180°), den gegebenen Winkel wiederholt, um einen Strich verzählt.
function angebote(z, r) {
  const q = loesung(r);
  const typisch = r.frage === 'lies' ? [...z.mische([180 - r.a, 360 - r.a]), ...z.mische([q + 30, q - 30])]
    : [...z.mische(FRAGEN_ARTEN.filter((f) => f !== r.frage).map((f) => GANZ[f] - r.a)), r.a, ...z.mische([q + 10, q - 10])];
  return dreiAngebote(z, q, typisch, { schritt: r.frage === 'lies' ? 30 : 10, min: 10, max: 360 });
}

// Das Beispiel, das die Hand stumm vormacht: Eine Vierteldrehung sind 90°.
export const beispiel = () => ({ bild: 'scheibe', offen: true, eingabe: 'zahl', frage: 'lies', a: 90, wahl: [60, 90, 180] });

export const schluessel = (r) => `${r.frage}|${r.a}`;
const BILD = { lies: 'scheibe', recht: 'ecke', gerade: 'gerade', voll: 'kreis' };

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['lies|90']);
  // Ein Winkel, der in dieser Runde bei dieser Frage noch nicht vorkam. aus: die erlaubten Winkel.
  const mit = (frage, aus, zu = false) => {
    const gut = aus.filter((a) => passt(frage, a)), frei = gut.filter((a) => !benutzt.has(`${frage}|${a}`)), a = z.wahl(frei.length ? frei : gut);
    benutzt.add(`${frage}|${a}`);
    const r = { a, frage, wahl: null, bild: BILD[frage], offen: !zu, eingabe: zu ? 'tasten' : 'zahl' };
    return zu ? r : { ...r, wahl: angebote(z, r) };
  };
  const zehner = (von, bis) => Array.from({ length: (bis - von) / 10 + 1 }, (_, i) => von + i * 10);
  if (phase === 'entdecken') {
    return [mit('lies', [180]), mit('lies', [30, 60]), mit('lies', [120, 150]), mit('lies', [270]), mit('lies', [210, 240, 300, 330])];
  }
  if (phase === 'verbinden') {
    return [mit('gerade', [30, 60, 120, 150]), mit('recht', [30, 60]), mit('voll', [90, 270]), mit('gerade', zehner(20, 160)),
      mit('recht', zehner(10, 80), true), mit('gerade', zehner(10, 170), true)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische(['gerade', 'gerade', 'gerade', 'gerade', 'recht', 'recht', 'recht', 'voll', 'voll', 'voll']).map((frage) => mit(frage, frage === 'voll' ? zehner(30, 330) : zehner(10, GANZ[frage] - 10), true));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild beschriftet beide Winkel.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld, dahinter steht das Gradzeichen.
export function zeile(r) {
  if (r.frage === 'lies') return [null, '°'];
  return [grad(r.a), '+', null, '°', '=', grad(GANZ[r.frage])];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const teile = String(text).split('|'), [frage] = teile, a = Number(teile.at(1));
  if (teile.length !== 2 || !FRAGEN_ARTEN.includes(frage) || !passt(frage, a)) return null;
  return { a, frage, wahl: null, bild: BILD[frage], offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'voll' ? 1 : 0;
