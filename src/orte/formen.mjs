// Forest of Numbers, Ort „Formen erkennen“ (Entscheidung 68, docs/aufgaben.md).
// Die Idee: Eine Form erkennt man an ihren Ecken und Seiten. Größe, Farbe und Lage ändern sie nicht: Ein Quadrat auf
// der Spitze bleibt ein Quadrat, ein schmales Dreieck bleibt ein Dreieck.
// Die vier Phasen, nur als Logik:
//   spielen    einer Form Ecken geben und nehmen und sie drehen
//   entdecken  die Form: Wie viele Ecken? Welche ist dieselbe Form?
//   verbinden  dieselbe Form aus Stäben: Was kann man aus vier Stäben bauen? Dann ohne Bild
//   anwenden   10 Aufgaben: vier Mal Ecken, zwei Mal die Form zu einer Zahl von Ecken, zwei Mal dieselbe Form, zwei Mal bauen
// Gezeichnet wird in app/orte/formen.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Jede Form mit der Zahl ihrer Ecken. ◣ ist ein Dreieck, dessen Seiten verschieden lang sind.
export const ECKEN = { '●': 0, '▲': 3, '◣': 3, '■': 4, '▬': 4, '⬟': 5, '⬢': 6 };
export const FORMEN = Object.keys(ECKEN);
export const FRAGEN_ARTEN = ['ecken', 'finde', 'gleich', 'bauen'];
// Um so viel Grad kann eine Form gedreht sein. Um 45° steht das Quadrat auf der Spitze.
export const LAGEN = [0, 20, 45, 160];
// Was gewählt werden kann. ▲ steht für jedes Dreieck.
export const art = (form) => (form === '◣' ? '▲' : form);
const WAHLFORMEN = ['●', '▲', '■', '▬', '⬟', '⬢'];

// ---------- Freies Spiel ----------
export const ANFANG = { ecken: 3, dreh: 0 };
export const STUFEN = [0, 3, 4, 5, 6];
export const WERTE_FUER_WEITER = 5;
// was: 'ecken' (eine mehr oder weniger, unter 3 wird es ein Kreis) oder 'dreh' (ein Stück weiter)
export function aendere(lage, was, schritt = 1) {
  if (was === 'dreh') return { ...lage, dreh: (lage.dreh + 30) % 360 };
  return { ...lage, ecken: STUFEN[Math.max(0, Math.min(STUFEN.length - 1, STUFEN.indexOf(lage.ecken) + schritt))] };
}

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, form, dreh, wahl }
//   bild    'form' (die gefüllte Form) oder 'staebe' (aus Stäben gebaut)
//   frage   'ecken' (Form → ☐ Ecken), 'finde' (diese Zahl Ecken → welche Form?), 'gleich' (welche ist dieselbe
//           Form?) oder 'bauen' (diese Zahl Stäbe → welche Form?)
//   dreh    wie die Form liegt. Bei 'finde' liegen die Formen auf den Knöpfen so
// Zwei Formen stehen nie mit einem Plus da (Entscheidung 95): Viereck + Viereck sieht aus, als ergäbe es ein Achteck.
export const zahl = (r) => ECKEN[r.form];
export const istForm = (r) => r.frage !== 'ecken';
export const loesung = (r) => (istForm(r) ? art(r.form) : zahl(r));
export const schluessel = (r) => `${r.frage}|${r.form}|${r.dreh}`;

export function passt(r) {
  if (!FRAGEN_ARTEN.includes(r.frage) || !FORMEN.includes(r.form) || !LAGEN.includes(r.dreh)) return false;
  if (r.frage === 'finde') return !['●', '◣'].includes(r.form);
  // Aus Stäben: nur Formen mit lauter gleichen Stäben, gerade hingestellt
  return r.frage !== 'bauen' || (['▲', '■', '⬟', '⬢'].includes(r.form) && r.dreh === 0);
}

// Drei Angebote. Sie hängen nur vom Rätsel ab, damit es sich aus seinem Schlüssel genau so wieder bauen lässt.
// Quadrat und Rechteck stehen nie zusammen da: Jedes Quadrat ist auch ein Rechteck.
function angebote(r) {
  const z = zufall([...schluessel(r)].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7));
  for (let i = 0; i < 3; i++) z.zahl(0, 1);
  if (!istForm(r)) return dreiAngebote(z, zahl(r), z.mische([zahl(r) + 1, zahl(r) - 1]), { min: 0 });
  const L = loesung(r), nah = (f) => Math.abs(ECKEN[f] - ECKEN[L]);
  // Eine Form mit einer Ecke mehr oder weniger ist die typische Verwechslung. Sie steht immer da.
  const andere = z.mische(WAHLFORMEN.filter((f) => ECKEN[f] !== ECKEN[L])), erste = [...andere].sort((a, b) => nah(a) - nah(b))[0];
  const zweite = andere.find((f) => ECKEN[f] !== ECKEN[erste]);
  return z.mische([L, erste, zweite]);
}

// Das Beispiel, das die Hand stumm vormacht: Das Dreieck hat 3 Ecken.
export const beispiel = () => ({ bild: 'form', offen: true, eingabe: 'zahl', frage: 'ecken', form: '▲', dreh: 0, wahl: [4, 3, 2] });

const eingabeFuer = (frage, tasten) => (istForm({ frage }) ? 'form' : tasten ? 'tasten' : 'zahl');
const baue = (bild, offen, frage, form, dreh = 0) => {
  const r = { bild, offen, eingabe: eingabeFuer(frage, !offen), frage, form, dreh, wahl: null };
  return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(r) };
};

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), schief = () => z.wahl(LAGEN.slice(1));
  if (phase === 'entdecken') {
    const x = z.wahl(['⬟', '⬢']), [v, w] = z.mische(['▲', '■']);
    return [baue('form', true, 'ecken', z.wahl(['■', '▬'])), baue('form', true, 'gleich', v, 45), baue('form', true, 'ecken', '◣', schief()),
      baue('form', true, 'gleich', w === '▲' ? '◣' : w, schief()), baue('form', true, 'ecken', x, z.wahl(LAGEN))];
  }
  if (phase === 'verbinden') {
    const [a, b, c, d] = z.mische(['▲', '■', '⬟', '⬢']), [erste, letzte] = z.mische(FORMEN.slice(1));
    return [baue('staebe', true, 'ecken', erste, z.wahl(LAGEN)), baue('staebe', true, 'bauen', a), baue('staebe', true, 'bauen', b),
      baue('form', true, 'finde', d, schief()), baue('staebe', false, 'bauen', c), baue('form', false, 'ecken', letzte, schief())];
  }
  if (phase === 'anwenden') {
    const f = z.mische(FORMEN), g = z.mische(['●', '▲', '◣', '■', '▬', '⬟', '⬢']), b = z.mische(['▲', '■', '⬟', '⬢']), e = z.mische(['▲', z.wahl(['■', '▬']), '⬟', '⬢']);
    return z.mische([...f.slice(0, 4).map((x) => baue('form', false, 'ecken', x, z.wahl(LAGEN))), ...e.slice(0, 2).map((x) => baue('form', false, 'finde', x, schief())),
      ...g.slice(0, 2).map((x) => baue('form', false, 'gleich', x, schief())), ...b.slice(0, 2).map((x) => baue('staebe', false, 'bauen', x))]);
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen: eine Form oder eine Zahl.
export function pruefe(r, antwort) {
  if (istForm(r)) return { richtig: antwort === loesung(r), antwort: WAHLFORMEN.includes(antwort) ? antwort : '' };
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === zahl(r), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile. Zwischen einer Form und ihrer Zahl von Ecken steht ein Pfeil, denn gleich sind sie nicht.
// { form, dreh } ist eine Form, { ding } ein kleines Zeichen (eine Ecke oder ein Stab).
export function zeile(r) {
  const form = { form: r.form, dreh: r.dreh };
  if (r.frage === 'gleich') return [form, '=', null];
  if (r.frage !== 'ecken') return [zahl(r), { ding: r.frage === 'bauen' ? 'stab' : 'ecke' }, '→', null];
  return [form, '→', null, { ding: 'ecke' }];
}

export function ausSchluessel(text) {
  const [frage, form = '', dreh = '', ...rest] = String(text).split('|');
  const r = { frage, form, dreh: Number(dreh) };
  if (rest.length || dreh === '' || !passt(r)) return null;
  return baue(frage === 'bauen' ? 'staebe' : 'form', false, frage, form, r.dreh);
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => ['ecken', 'bauen'].includes(r.frage) ? 0 : r.frage === 'gleich' ? 1 : 2;
