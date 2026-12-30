// Forest of Numbers, Ort „Vierecke sortieren“ (Entscheidung 86, docs/aufgaben.md).
// Die Idee: Vierecke erkennt man an ihren Eigenschaften, nicht an ihrem Aussehen: Wie viele rechte Ecken? Wie viele
// Paare paralleler Seiten? Sind alle vier Seiten gleich lang? Ein schief liegendes Quadrat ist deshalb ein Quadrat, und
// ein Quadrat hat alles, was ein Rechteck hat.
// Die vier Phasen, nur als Logik:
//   spielen    zwei Ecken verschieben, oben stehen die Eigenschaften
//   entdecken  rechte Ecken und Paare paralleler Seiten zählen, das Viereck liegt auf Kästchenpapier
//   verbinden  zu Eigenschaften das passende Viereck finden, dann ohne Bild
//   anwenden   10 Aufgaben: dreimal rechte Ecken, dreimal parallele Paare, viermal das passende Viereck
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/vierecke.mjs.
import { zufall } from '../zufall.mjs';
import { VIERECKE, rechteEcken, parallelePaare, gleicheSeiten } from '../formen.mjs';

export const NAMEN = Object.keys(VIERECKE);
// Die Eigenschaften mit ihren Zeichen: 4∟ heißt vier rechte Ecken, 2∥ zwei Paare paralleler Seiten, 4▮ vier gleich
// lange Seiten.
export const anzahl = (punkte, art) => (art === '∟' ? rechteEcken(punkte) : art === '∥' ? parallelePaare(punkte) : gleicheSeiten(punkte)).length;
export const hat = (name, eigenschaft) => anzahl(VIERECKE[name], eigenschaft.at(1)) === Number(eigenschaft.at(0));
export const passtZu = (name, zwei) => zwei.split(' ').every((e) => hat(name, e));
// Je zwei Eigenschaften, zu denen es ein Viereck gibt
export const STECKBRIEFE = ['4∟ 4▮', '4∟ 2∥', '0∟ 4▮', '0∟ 2∥', '2∟ 1∥', '0∟ 1∥', '0∟ 0∥'];

// ---------- Freies Spiel ----------
// Die beiden oberen Ecken liegen auf einer Reihe aus sieben Kästchen, unten liegt eine feste Seite von 2 bis 5.
// h: Höhe. Das Kind schiebt die Ecken und ändert die Höhe.
export const ANFANG = { l: 1, r: 6, h: 3 }, UNTEN = [2, 5], HOEHEN = [2, 5], WERTE_FUER_WEITER = 5;
export const punkteVon = ({ l, r, h }) => [[l, 0], [r, 0], [UNTEN[1], h], [UNTEN[0], h]];
export function aendere(lage, was, schritt) {
  const neu = { ...lage, [was]: lage[was] + schritt };
  return neu.l < 0 || neu.r > 7 || neu.r - neu.l < 1 || neu.h < HOEHEN[0] || neu.h > HOEHEN[1] ? lage : neu;
}
export const zaehlt = (lage) => Object.keys(ANFANG).some((k) => lage[k] !== ANFANG[k]);

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, t, wahl }
//   bild    'papier' (ein Viereck auf Kästchenpapier) oder 'karten' (die drei zur Auswahl nebeneinander)
//   frage   'recht' (t: ein Viereck, wie viele rechte Ecken?), 'paare' (wie viele Paare paralleler Seiten?) oder
//           'finde' (t: zwei Eigenschaften, welches Viereck hat beide?)
export const FRAGEN_ARTEN = ['recht', 'paare', 'finde'], ZEICHEN_FUER = { recht: '∟', paare: '∥' };
const WAHL = { recht: [0, 2, 4], paare: [0, 1, 2] };
export const loesung = (r) => (r.frage === 'finde' ? r.wahl.find((n) => passtZu(n, r.t)) : anzahl(VIERECKE[r.t], ZEICHEN_FUER[r.frage]));

// Das Beispiel, das die Hand stumm vormacht: Ein Quadrat hat vier rechte Ecken.
export const beispiel = () => ({ bild: 'papier', offen: true, eingabe: 'zahl', frage: 'recht', t: '□', wahl: WAHL.recht });

export const schluessel = (r) => `${r.frage}|${r.t}${r.frage === 'finde' ? `|${r.wahl.join('|')}` : ''}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['recht|□']);
  const zaehle = (frage, n, offen = true) => {
    const frei = NAMEN.filter((t) => anzahl(VIERECKE[t], ZEICHEN_FUER[frage]) === n && !benutzt.has(`${frage}|${t}`)), t = z.wahl(frei);
    benutzt.add(`${frage}|${t}`);
    return { bild: 'papier', offen, eingabe: 'zahl', frage, t, wahl: WAHL[frage] };
  };
  const finde = (t, offen = true) => ({ bild: 'karten', offen, eingabe: 'bild', frage: 'finde', t, wahl: z.mische([z.wahl(NAMEN.filter((n) => passtZu(n, t))), ...z.mische(NAMEN.filter((n) => !passtZu(n, t))).slice(0, 2)]) });
  const ecken = z.mische(WAHL.recht), paare = z.mische(WAHL.paare), briefe = z.mische(STECKBRIEFE);
  if (phase === 'entdecken') return [zaehle('recht', ecken[0]), zaehle('recht', ecken[1]), zaehle('paare', paare[0]), zaehle('paare', paare[1]), zaehle('paare', paare[2])];
  if (phase === 'verbinden') return [...briefe.slice(0, 4).map((t) => finde(t)), zaehle('recht', ecken[0], false), zaehle('paare', paare[0], false)];
  if (phase === 'anwenden') return z.mische([...ecken.map((n) => () => zaehle('recht', n, false)), ...paare.map((n) => () => zaehle('paare', n, false)), ...briefe.slice(0, 4).map((t) => () => finde(t, false))]).map((f) => f());
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild prüft die gezählten Ecken und Seiten nach.
export function pruefe(raetsel, antwort) {
  const gueltig = raetsel.wahl.includes(antwort);
  return { richtig: gueltig && antwort === loesung(raetsel), antwort: gueltig ? antwort : null };
}

// Die Aufgabe als Teile für die Zeile, null ist das Feld. { viereck } und { zeichen } zeichnet der Ort.
export function zeile(r) {
  if (r.frage !== 'finde') return [{ viereck: r.t }, '→', null, { zeichen: ZEICHEN_FUER[r.frage] }];
  return [...r.t.split(' ').flatMap((e) => [Number(e.at(0)), { zeichen: e.at(1) }]), '→', null];
}

// Eine Aufgabe wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, t, ...wahl] = String(text).split('|');
  if (frage === 'finde') return STECKBRIEFE.includes(t) && wahl.length === 3 && wahl.every((n) => NAMEN.includes(n)) && wahl.filter((n) => passtZu(n, t)).length === 1 ? { bild: 'karten', offen: false, eingabe: 'bild', frage, t, wahl } : null;
  return !wahl.length && ['recht', 'paare'].includes(frage) && NAMEN.includes(t) ? { bild: 'papier', offen: false, eingabe: 'zahl', frage, t, wahl: WAHL[frage] } : null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'finde' ? 1 : 0;
