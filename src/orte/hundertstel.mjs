// Forest of Numbers, Ort „Hundertstel“ (Entscheidung 36, docs/aufgaben.md).
// Die Idee: Ein Ganzes hat hundert Hundertstel, ein Zehntel hat zehn. Hinter dem Komma steht erst das Zehntel, dann
// das Hundertstel: 0,34 sind 3 Zehntel und 4 Hundertstel, also 34/100. Darum ist 0,4 mehr als 0,34 (40 gegen 34
// Hundertstel), und 0,04 ist nicht 0,4.
// Die vier Phasen, nur als Logik:
//   spielen    im Hunderterquadrat Hundertstel und Zehntel dazulegen, oben zählt 0,34 = 34/100 mit
//   entdecken  das Quadrat lesen: 34/100 = 0,3☐, dann 0,☐4, auch mit der Null (0,04), dann 0,34 = ☐/100 und 0,4 = ☐/100
//   verbinden  der vergrößerte Zahlenstrahl, zwei Quadrate vergleichen (0,4 ☐ 0,34), zum Ganzen ergänzen, dann ohne Bild
//   anwenden   10 Rechnungen: 0,34 + 0,☐ = 1 und 0,4 = ☐/100
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/hundertstel.mjs.
import { zufall } from '../zufall.mjs';
import { KOMMA } from './dezimal.mjs';
import { dreiAngebote } from '../angebote.mjs';

export { KOMMA };
export const ZEICHEN = ['<', '=', '>'];
// n Hundertstel als Dezimalzahl. kurz: ohne die letzte Null (0,4 statt 0,40), nur bei vollen Zehnteln.
export const schreibe = (n, kurz = false) => (n >= 100 ? '1' : `0${KOMMA}${kurz ? n / 10 : String(n).padStart(2, '0')}`);
const stellen = (n) => ({ z: Math.floor(n / 10), e: n % 10 });

// ---------- Freies Spiel ----------
// lage: Zahl der Hundertstel, 0 bis 100
export const ZAHLEN_FUER_WEITER = 5;
export const aendere = (n, schritt) => Math.max(0, Math.min(100, n + schritt));
// Zählt diese Zahl für „weiter“? Sie hat Zehntel und Hundertstel.
export const zaehlt = (n) => n > 10 && n < 100 && n % 10 !== 0;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, n, kurz, bruch, m, wahl }: die Zahl mit n Hundertsteln
//   bild    'feld' (das Hunderterquadrat), 'zwei' (zwei Quadrate nebeneinander) oder 'strahl' (ein Zehntel vergrößert)
//   frage   'hundertstel' (0,3☐), 'zehntel' (0,☐4), 'anzahl' (0,34 = ☐/100), 'rest' (0,34 + 0,☐ = 1) oder
//           'vergleich' (0,4 ☐ 0,34: n gegen m, die Antwort ist ein Zeichen)
//   kurz    Die Zahl steht ohne die letzte Null da: 0,4. bruch: Vor der Zahl steht der Bruch (34/100 = 0,3☐).
export function loesung(r) {
  const { z, e } = stellen(r.n);
  if (r.frage === 'hundertstel') return e;
  if (r.frage === 'zehntel') return z;
  if (r.frage === 'rest') return 100 - r.n;
  if (r.frage === 'vergleich') return r.n < r.m ? '<' : r.n > r.m ? '>' : '=';
  return r.n;
}

// Drei Angebote: das richtige und typische Fehler: Zehntel und Hundertstel verwechselt, die Null übersehen (4 statt
// 40 bei 0,4), beim Ergänzen jede Ziffer einzeln zur 10 ergänzt (76 statt 66).
function angebote(z, r) {
  if (r.frage === 'vergleich') return ZEICHEN;
  const q = loesung(r), s = stellen(r.n);
  const typisch = { hundertstel: [s.z, 10 - s.e], zehntel: [s.e, s.z + 1], rest: [q + 10, r.n, q - 10],
    anzahl: r.kurz ? [r.n / 10, r.n * 10] : s.z === 0 ? [r.n * 10, r.n + 10] : [s.e * 10 + s.z, s.z + s.e] }[r.frage];
  return dreiAngebote(z, q, typisch, { schritt: r.frage === 'rest' ? 10 : 1, min: 0 });
}

// Das Beispiel, das die Hand stumm vormacht: zwei volle Spalten und drei einzelne Kästchen.
export const beispiel = () => ({ bild: 'feld', offen: true, eingabe: 'zahl', frage: 'hundertstel', n: 23, kurz: false, bruch: true, m: 0, wahl: [2, 3, 7] });

export const schluessel = (r) => `${r.frage}|${r.n}|${r.kurz ? 1 : 0}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set([23]);
  // Eine Zahl dieser Art, in der Runde nur einmal. art: 'bunt' (Zehntel und Hundertstel, verschieden), 'null' (kein
  // Zehntel: 0,04), 'voll' (nur Zehntel: 0,4), 'rest' (11 bis 89, kein volles Zehntel)
  const zahl = (art) => {
    for (let versuch = 0; ; versuch++) {
      const n = art === 'null' ? z.zahl(2, 9) : art === 'voll' ? z.zahl(2, 9) * 10 : z.zahl(1, 8) * 10 + z.zahl(1, 9);
      if (versuch < 500 && (benutzt.has(n) || (art === 'bunt' && n % 11 === 0))) continue;
      benutzt.add(n);
      return n;
    }
  };
  const mit = (art, rest) => {
    const r = { n: zahl(art), kurz: art === 'voll', bruch: false, m: 0, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  // Ein Vergleich, bei dem die Ziffern täuschen: volle Zehntel gegen eine Zahl mit zwei Ziffern dahinter.
  // zeichen: was herauskommen soll. 0,4 > 0,34 oder 0,3 < 0,34.
  const vergleich = (zeichen, rest) => {
    const n = z.zahl(2, 8) * 10, m = zeichen === '>' ? n - 10 + z.zahl(2, 9) : n + z.zahl(2, 9);
    return { n, kurz: true, bruch: false, m, wahl: ZEICHEN, ...rest };
  };
  const offen = (bild, frage, mehr = {}) => ({ bild, offen: true, eingabe: 'zahl', frage, ...mehr }), zu = (frage) => ({ bild: 'feld', offen: false, eingabe: 'tasten', frage });
  if (phase === 'entdecken') {
    return [mit('bunt', offen('feld', 'hundertstel', { bruch: true })), mit('bunt', offen('feld', 'zehntel')), mit('null', offen('feld', 'zehntel')),
      mit('bunt', offen('feld', 'anzahl')), mit('voll', offen('feld', 'anzahl'))];
  }
  if (phase === 'verbinden') {
    const [x, y] = z.mische(['<', '>']);
    return [mit('bunt', offen('strahl', 'hundertstel')), vergleich(x, offen('zwei', 'vergleich')), vergleich(y, offen('zwei', 'vergleich')),
      mit('rest', offen('feld', 'rest')), mit('bunt', zu('anzahl')), mit('rest', zu('rest'))];
  }
  if (phase === 'anwenden') {
    // Vier Mal zum Ganzen ergänzen, sechs Mal Hundertstel zählen: zwei gewöhnliche, zwei volle Zehntel, zwei ohne Zehntel
    return z.mische([['rest', 'rest'], ['rest', 'rest'], ['rest', 'rest'], ['rest', 'rest'], ['anzahl', 'bunt'], ['anzahl', 'bunt'], ['anzahl', 'voll'], ['anzahl', 'voll'], ['anzahl', 'null'], ['anzahl', 'null']])
      .map(([frage, art]) => mit(art, zu(frage)));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zählt Spalten und Kästchen ab oder färbt so viele, wie die Antwort sagt.
export function pruefe(raetsel, antwort) {
  if (raetsel.frage === 'vergleich') return { richtig: antwort === loesung(raetsel), antwort: ZEICHEN.includes(antwort) ? antwort : '' };
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. Ein Bruch ist ein Paar [oben, unten], null ist das Feld.
export function zeile(r) {
  const { z, e } = stellen(r.n);
  if (r.frage === 'hundertstel') return [...(r.bruch ? [[r.n, 100], '='] : []), `0${KOMMA}${z}`, null];
  if (r.frage === 'zehntel') return [`0${KOMMA}`, null, String(e)];
  if (r.frage === 'rest') return [schreibe(r.n), '+', `0${KOMMA}`, null, '=', 1];
  if (r.frage === 'vergleich') return [schreibe(r.n, r.kurz), null, schreibe(r.m)];
  return [schreibe(r.n, r.kurz), '=', [null, 100]];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, x, k] = String(text).split('|'), n = Number(x), kurz = k === '1';
  if (!Number.isInteger(n) || n < 2 || n > 90 || !['0', '1'].includes(k)) return null;
  const { z, e } = stellen(n);
  if (frage === 'rest' ? kurz || z < 1 || e < 1 : !(frage === 'anzahl' && (kurz ? e === 0 && z >= 2 : e >= 1))) return null;
  return { n, kurz, bruch: false, m: 0, wahl: null, bild: 'feld', offen: false, eingabe: 'tasten', frage };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'rest' ? 1 : r.n < 10 || r.n % 10 === 0 ? 2 : 0;
