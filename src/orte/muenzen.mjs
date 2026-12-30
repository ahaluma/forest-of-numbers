// Forest of Numbers, Ort „Spielmünzen“ (Entscheidung 48, docs/aufgaben.md).
// Die Idee: Ein Betrag setzt sich aus Münzen zusammen, und jede Münze zählt so viel, wie auf ihr steht. Drei Münzen
// können 7 sein oder 80. Wer weiß, was schon da ist, weiß auch, was bis zum Ziel fehlt: 65 + ☐ = 100.
// Die Münzen sind Spielmünzen ohne Währung: 1, 2, 5, 10, 20, 50.
// Die vier Phasen, nur als Logik:
//   spielen    Münzen in den Beutel legen (1, 5, 10) oder die letzte wieder herausnehmen, oben steht 10 + 5 + 1 = 16
//   entdecken  Münzen zusammenzählen, dann ergänzen bis 10
//   verbinden  dieselben Münzen als Streifen bis zum Ziel, dann ohne Bild
//   anwenden   10 Rechnungen: fünf zusammenzählen, fünf ergänzen bis 50 oder 100
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/muenzen.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

export const MUENZEN = [50, 20, 10, 5, 2, 1], ZIELE = [10, 20, 50, 100];
export const summe = (muenzen) => muenzen.reduce((s, m) => s + m, 0);
// Ein Betrag mit möglichst wenigen Münzen, die größten zuerst
export function zerlege(betrag) {
  const aus = [];
  let rest = betrag;
  for (const m of MUENZEN) while (rest >= m) { aus.push(m); rest -= m; }
  return aus;
}

// ---------- Freies Spiel ----------
// Der Beutel ist eine Liste von Münzen. Hinein kommen 1, 5 und 10, höchstens acht Münzen.
export const SPIEL_MUENZEN = [1, 5, 10], BEUTEL_MAX = 8, WERTE_FUER_WEITER = 5;
export const lege = (beutel, m) => (beutel.length >= BEUTEL_MAX || !SPIEL_MUENZEN.includes(m) ? beutel : [...beutel, m]);
export const nimm = (beutel) => beutel.slice(0, -1);
// Zählt dieser Beutel für „weiter“? Jeder Betrag aus mindestens zwei verschiedenen Münzen.
export const zaehlt = (beutel) => new Set(beutel).size >= 2;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, muenzen, ziel, wahl }
//   bild     'muenzen' (die Münzen liegen da, beim Ergänzen daneben ein Schild mit dem Ziel) oder 'streifen' (jede
//            Münze ist ein Stück so lang wie ihr Wert, beim Ergänzen ist das fehlende Stück gestrichelt)
//   frage    'wert' (20 + 5 + 2 = ☐) oder 'fehlt' (65 + ☐ = 100)
//   muenzen  die Münzen, die größten zuerst. ziel: nur bei 'fehlt', sonst 0
export const loesung = (r) => (r.frage === 'wert' ? summe(r.muenzen) : r.ziel - summe(r.muenzen));
export function passt(frage, muenzen, ziel) {
  if (!Array.isArray(muenzen) || !muenzen.every((m) => MUENZEN.includes(m)) || muenzen.some((m, i) => i && m > muenzen[i - 1])) return false;
  const s = summe(muenzen);
  if (frage === 'wert') return ziel === 0 && muenzen.length >= 2 && muenzen.length <= 4 && s <= 100 && new Set(muenzen).size >= 2;
  return frage === 'fehlt' && ZIELE.includes(ziel) && s >= 1 && s < ziel && String(muenzen) === String(zerlege(s));
}

// Drei Angebote: das richtige und typische Fehler: die Münzen gezählt statt ihren Wert, knapp daneben, beim Ergänzen
// einen Zehner zu viel (65 + 45 = 100) oder das, was schon da ist.
function angebote(z, r) {
  const q = loesung(r), s = summe(r.muenzen);
  const typisch = r.frage === 'wert' ? [r.muenzen.length, ...z.mische([q + 10, q - 10, q + 5, q - 1, q + 1])] : [q + 10, ...z.mische([q - 10, s, q + 1, q - 1, q + 5])];
  return dreiAngebote(z, q, typisch, { schritt: 10 });
}

// Das Beispiel, das die Hand stumm vormacht: Eine 5 und eine 2 sind 7, nicht 2.
export const beispiel = () => ({ bild: 'muenzen', offen: true, eingabe: 'zahl', frage: 'wert', muenzen: [5, 2], ziel: 0, wahl: [2, 7, 8] });

export const schluessel = (r) => (r.frage === 'wert' ? `wert|${r.muenzen.join('-')}` : `fehlt|${summe(r.muenzen)}|${r.ziel}`);

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['wert|5-2']);
  const fertig = (r) => { benutzt.add(schluessel(r)); return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) }; };
  // n Münzen aus dieser Auswahl, die zusammen passen und noch nicht vorkamen
  const wert = (n, aus, rest) => {
    for (;;) {
      const muenzen = Array.from({ length: n }, () => z.wahl(aus)).sort((a, b) => b - a), r = { frage: 'wert', muenzen, ziel: 0, wahl: null, ...rest };
      if (passt('wert', muenzen, 0) && !benutzt.has(schluessel(r))) return fertig(r);
    }
  };
  // Ein Betrag zwischen von und bis, der bis zum Ziel ergänzt wird. schritt: 1 oder 5 (nur Fünfer und Zehner)
  const fehlt = (ziel, von, bis, schritt, rest) => {
    for (;;) {
      const s = z.zahl(Math.ceil(von / schritt), Math.floor(bis / schritt)) * schritt, r = { frage: 'fehlt', muenzen: zerlege(s), ziel, wahl: null, ...rest };
      if (passt('fehlt', r.muenzen, ziel) && !benutzt.has(schluessel(r))) return fertig(r);
    }
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'streifen', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    const m = offen('muenzen');
    return [wert(2, [5, 10], m), wert(3, [1, 2, 5, 10], m), wert(3, [10, 20, 50], m), fehlt(10, 3, 8, 1, m), wert(4, MUENZEN, m)];
  }
  if (phase === 'verbinden') {
    const s = offen('streifen');
    return [fehlt(20, 6, 17, 1, s), fehlt(50, 15, 45, 5, s), wert(4, [1, 5, 10, 20], s), fehlt(100, 30, 85, 5, offen('muenzen')), wert(3, MUENZEN, zu), fehlt(100, 20, 90, 5, zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    return z.mische(['wert3', 'wert3', 'wert4', 'wert4', 'wert4', 'fehlt50', 'fehlt50', 'fehlt100', 'fehlt100', 'fehlt100'])
      .map((art) => (art === 'wert3' ? wert(3, MUENZEN, zu) : art === 'wert4' ? wert(4, MUENZEN, zu) : art === 'fehlt50' ? fehlt(50, 11, 44, 1, zu) : fehlt(100, 15, 95, 5, zu)));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zählt die Münzen der Reihe nach zusammen.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld.
export function zeile(r) {
  if (r.frage === 'fehlt') return [summe(r.muenzen), '+', null, '=', r.ziel];
  return [...r.muenzen.flatMap((m, i) => (i ? ['+', m] : [m])), '=', null];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const teile = String(text).split('|'), zu = { wahl: null, bild: 'streifen', offen: false, eingabe: 'tasten' };
  if (teile[0] === 'wert' && teile.length === 2) {
    const muenzen = teile[1].split('-').map(Number);
    return passt('wert', muenzen, 0) ? { frage: 'wert', muenzen, ziel: 0, ...zu } : null;
  }
  if (teile[0] === 'fehlt' && teile.length === 3) {
    const s = Number(teile[1]), ziel = Number(teile[2]);
    if (!Number.isInteger(s) || s < 1 || s > 100) return null;
    return passt('fehlt', zerlege(s), ziel) ? { frage: 'fehlt', muenzen: zerlege(s), ziel, ...zu } : null;
  }
  return null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'fehlt' ? 2 : r.muenzen.length === 3 ? 0 : 1;
