// Das Abenteuer (Entscheidung 89, docs/abenteuer.md): Ein Fuchs läuft durch eine Landschaft. Hindernisse versperren den
// Weg, Tiere brauchen Hilfe. Wer eine Aufgabe löst, verändert die Welt. Hier steht nur die Logik, ohne Oberfläche:
// welche Bereiche es gibt, welche Aufgabe wo wartet und was eine gelöste Aufgabe bewirkt.
// Die Orte, ihre Phasen und ihr Stand sind dieselben wie auf der Karte mit den Bäumen (src/ort.mjs, src/welt.mjs).
import { ORTE, offen } from './welt.mjs';
import { PHASEN, neuerStand, naechstePhase, angefangen, nachPhase, merke } from './ort.mjs';
import { AUFGABEN_JE_ORT, ORTE_JE_RUNDE, faellig, nachRunde } from './wiederholen.mjs';

// ---------- Die Landschaft ----------
export const BREITE = 1100, HOEHE = 2160;
// Bereiche: Rechtecke, in denen der Fuchs frei läuft. Dazwischen liegen Bäche und eine Hecke.
export const BEREICHE = {
  lichtung: { x: 70, y: 1640, w: 960, h: 420 },
  teich: { x: 70, y: 1160, w: 420, h: 360 },
  huegel: { x: 610, y: 1160, w: 420, h: 360 },
  busch: { x: 70, y: 680, w: 420, h: 360 },
  wiese: { x: 610, y: 680, w: 420, h: 360 },
  garten: { x: 70, y: 130, w: 960, h: 430 },
};
// Hindernisse verbinden zwei Bereiche. a und b: wo der Fuchs davor und dahinter steht. art: wie es aussieht.
export const HINDERNISSE = [
  { id: 'h1', art: 'bruecke', von: 'lichtung', nach: 'teich', a: { x: 330, y: 1650 }, b: { x: 330, y: 1510 } },
  { id: 'h2', art: 'tor', von: 'teich', nach: 'huegel', a: { x: 480, y: 1390 }, b: { x: 620, y: 1390 } },
  { id: 'h3', art: 'steine', von: 'teich', nach: 'busch', a: { x: 210, y: 1170 }, b: { x: 210, y: 1030 } },
  { id: 'h4', art: 'bruecke', von: 'huegel', nach: 'wiese', a: { x: 880, y: 1170 }, b: { x: 880, y: 1030 } },
  { id: 'h5', art: 'bruecke', von: 'busch', nach: 'garten', a: { x: 330, y: 690 }, b: { x: 330, y: 550 } },
  { id: 'h6', art: 'steine', von: 'wiese', nach: 'garten', a: { x: 800, y: 690 }, b: { x: 800, y: 550 } },
];
// Stationen: Hier ist eine Idee zu Hause. Sie wird mit jeder geschafften Phase ein Stück weiter gebaut.
// tier: Wer hier wohnt, hat immer wieder einen Wunsch, auch wenn die eigene Idee fertig ist. steh: Platz des Fuchses.
export const STATIONEN = [
  { id: 'teich', bereich: 'teich', ort: 'rest', tier: 'frog', x: 370, y: 1290, steh: { x: 290, y: 1330 } },
  { id: 'muehle', bereich: 'wiese', ort: 'bruch', tier: 'bear', x: 740, y: 840, steh: { x: 935, y: 890 } },
  { id: 'busch', bereich: 'busch', ort: 'symmetrie', tier: 'owl', x: 360, y: 840, steh: { x: 280, y: 880 } },
  { id: 'garten', bereich: 'garten', ort: 'flaeche', tier: null, x: 560, y: 330, steh: { x: 560, y: 470 } },
];
export const START = { x: 560, y: 1880 };
const spot = (id) => HINDERNISSE.find((h) => h.id === id) ?? STATIONEN.find((s) => s.id === id);
const stationVon = (id) => STATIONEN.find((s) => s.id === id) ?? null;

// In welchem Bereich liegt ein Punkt? Zwischen den Bereichen: der nächste.
const abstand = (b, x, y) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h));
export const bereichBei = (x, y) => Object.keys(BEREICHE).reduce((a, b) => (abstand(BEREICHE[b], x, y) < abstand(BEREICHE[a], x, y) ? b : a));
export function imBereich(x, y) {
  const b = BEREICHE[bereichBei(x, y)], in_ = (v, von, bis) => Math.max(von, Math.min(bis, v));
  return { x: in_(x, b.x, b.x + b.w), y: in_(y, b.y, b.y + b.h) };
}

// Der Weg des Fuchses zu einem Punkt: Halte der Reihe nach. Führt er nur durch ein geschlossenes Hindernis, endet er
// davor, und zu sagt, welches es ist.
export function weg(von, ziel, auf) {
  const start = bereichBei(von.x, von.y), ende = bereichBei(ziel.x, ziel.y);
  const kosten = { [start]: 0 }, davor = {}, liste = [start];
  while (liste.length) {
    liste.sort((p, q) => kosten[p] - kosten[q]);
    const b = liste.shift();
    for (const h of HINDERNISSE) {
      if (h.von !== b && h.nach !== b) continue;
      const n = h.von === b ? h.nach : h.von, k = kosten[b] + (auf[h.id] ? 1 : 100);
      if (n in kosten && kosten[n] <= k) continue;
      kosten[n] = k; davor[n] = { h, b }; liste.push(n);
    }
  }
  const kette = [];
  for (let b = ende; b !== start; b = davor[b].b) kette.unshift(davor[b]);
  const halte = [];
  for (const { h, b } of kette) {
    const [hier, dort] = h.von === b ? [h.a, h.b] : [h.b, h.a];
    halte.push(hier);
    if (!auf[h.id]) return { halte, zu: h.id };
    halte.push(dort);
  }
  return { halte: [...halte, { x: ziel.x, y: ziel.y }], zu: null };
}
// Alle Bereiche, die der Fuchs ohne neue Aufgabe erreicht
export function erreichbar(auf, von = 'lichtung') {
  const da = new Set([von]);
  for (const b of da) for (const h of HINDERNISSE) if (auf[h.id]) { if (h.von === b) da.add(h.nach); if (h.nach === b) da.add(h.von); }
  return da;
}

// ---------- Der Stand des Abenteuers, je Kind ----------
//   auf        gelöste Hindernisse: { h1: true }. Sie bleiben offen, nichts geht kaputt.
//   auftraege  welche Aufgabe an einem Platz wartet: { h2: { ort, art } }. Sie bleibt, bis sie gelöst ist, damit das Bild
//              in der Sprechblase nicht wechselt.
//   sterne     einer je gelöster Aufgabe. Sie werden nie ausgegeben oder abgezogen.
//   zuletzt    die Orte der letzten Aufgaben, damit nicht dieselbe Idee zweimal hintereinander kommt
//   platz      wo zuletzt eine Aufgabe gelöst wurde: Diese Station macht Pause, bis anderswo etwas gelöst ist
//   gesehen    Ideen, deren Beispiel die Hand im Abenteuer schon vorgemacht hat
//   wieder     angefangene Wiederholungen: { mal: ['ohne'] }. Nach zwei Aufgaben zählt der Besuch.
//   geuebt     Wertungen der Wiederholungen seit der letzten vollen Runde. Sechs sind eine Runde.
//   fuchs      wo der Fuchs steht
export const STERNE_JE_GESCHENK = 5;
export const AUFGABEN_JE_RUNDE = ORTE_JE_RUNDE * AUFGABEN_JE_ORT;
const MERKE = 3;
export const ARTEN = ['phase', 'wieder', 'warm'];
// Wer auf der Karte mit den Bäumen schon gespielt hat, beginnt mit einem Stern je geschaffter Phase.
export const neuesAbenteuer = (staende = {}) => ({ auf: {}, auftraege: {}, sterne: Object.values(staende).reduce((n, s) => n + s.gewachsen, 0),
  zuletzt: [], platz: null, gesehen: [], wieder: {}, geuebt: [], fuchs: { ...START } });
const WERTE = ['ohne', 'mit', 'falsch'], bekannt = (id) => ORTE.some((o) => o.id === id);
const paare = (o) => Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {});
const reihe = (a, gut) => (Array.isArray(a) ? a.filter(gut) : []);
export function pruefeAbenteuer(a, staende = {}) {
  if (!Number.isInteger(a?.sterne) || a.sterne < 0) return neuesAbenteuer(staende);
  const f = a.fuchs, gut = Number.isFinite(f?.x) && Number.isFinite(f?.y);
  const auf = Object.fromEntries(HINDERNISSE.filter((h) => a.auf?.[h.id] === true).map((h) => [h.id, true]));
  const da = gut && erreichbar(auf).has(bereichBei(f.x, f.y)) ? imBereich(f.x, f.y) : { ...START };
  return { auf, sterne: a.sterne, fuchs: da,
    auftraege: Object.fromEntries(paare(a.auftraege).filter(([id, t]) => spot(id) && bekannt(t?.ort) && ARTEN.includes(t.art)).map(([id, t]) => [id, { ort: t.ort, art: t.art }])),
    zuletzt: reihe(a.zuletzt, bekannt).slice(-MERKE), platz: spot(a.platz) ? a.platz : null, gesehen: [...new Set(reihe(a.gesehen, bekannt))],
    wieder: Object.fromEntries(paare(a.wieder).filter(([id, w]) => bekannt(id) && Array.isArray(w) && w.length === 1 && WERTE.includes(w[0]))),
    geuebt: reihe(a.geuebt, (w) => WERTE.includes(w)).slice(-(AUFGABEN_JE_RUNDE - 1)) };
}
export const geschenke = (sterne) => Math.floor(sterne / STERNE_JE_GESCHENK);

// ---------- Welche Aufgabe wartet wo? ----------
// kind: { staende, alter, runden }
const stand = (kind, id) => kind.staende[id] ?? neuerStand();
const einzeln = (s) => ['entdecken', 'verbinden'].includes(naechstePhase(s)) && s.gewachsen >= 1;

// Alles, was an einem beliebigen Platz warten kann:
//   phase   das nächste Rätsel einer Idee, die das Kind schon frei ausprobiert hat
//   wieder  eine ausgewachsene Idee, deren Pause vorbei ist
//   warm    eine Idee jüngerer Kinder, die noch nicht dran war, als Rätsel mit offenem Bild. Es ändert ihren Stand nicht:
//           Wer 9 ist, muss das Einmaleins nicht erst freispielen, übt es aber unterwegs mit.
export function moeglich(kind) {
  const jung = Math.max(kind.alter, ORTE[0].ab + 1);
  return ORTE.flatMap(({ id, ab }) => {
    const s = stand(kind, id);
    if (faellig(s, kind.runden)) return [{ ort: id, art: 'wieder' }];
    if (!offen(id, kind.staende, kind.alter)) return [];
    if (einzeln(s)) return [{ ort: id, art: 'phase' }];
    // Die Ideen der Stationen beginnen immer an ihrer Station, mit dem freien Spiel
    return ab < jung && s.gewachsen === 0 && !STATIONEN.some((x) => x.ort === id) ? [{ ort: id, art: 'warm', ab }] : [];
  });
}
const gleich = (a, b) => a.ort === b.ort && a.art === b.art;
// Was gerade an einem Platz wartet. art 'station': die ganze Phase am Stück (freies Spiel oder Anwenden).
// null: Hier wartet nichts, die Station macht Pause oder schläft noch.
export function auftragAn(platz, kind, ab, z) {
  const st = stationVon(platz);
  if (st) {
    const s = stand(kind, st.ort), wach = offen(st.ort, kind.staende, kind.alter);
    // Nach dem freien Spiel geht es gleich weiter, sonst liegt immer eine andere Aufgabe dazwischen
    if (ab.platz === platz) return null;
    if (wach && s.gewachsen < PHASEN.length) return einzeln(s) ? { ort: st.ort, art: 'phase' } : { ort: st.ort, art: 'station' };
    if (!st.tier) return wach && faellig(s, kind.runden) ? { ort: st.ort, art: 'wieder' } : null;
  }
  const alle = moeglich(kind), alt = ab.auftraege[platz];
  if (alt && alle.some((x) => gleich(x, alt))) return alt;
  const anderswo = Object.entries(ab.auftraege).filter(([id]) => id !== platz).map(([, t]) => t.ort);
  const punkte = (x) => ({ wieder: 3, phase: 2, warm: 1 + Math.max(0, 1 - (kind.alter - x.ab - 1) / 2) })[x.art] + z.zahl(0, 100) / 80
    - (ab.zuletzt.includes(x.ort) ? 4 : 0) - (anderswo.includes(x.ort) ? 2 : 0);
  const best = alle.map((x) => [punkte(x), x]).sort((a, b) => b[0] - a[0])[0]?.[1];
  return best ? { ort: best.ort, art: best.art } : null;
}
// Alle Plätze, zu denen der Fuchs jetzt kann und an denen etwas wartet, mit ihren gemerkten Aufträgen
export function verteile(kind, ab, z) {
  const da = erreichbar(ab.auf);
  let neu = ab;
  const wartet = {};
  for (const p of [...HINDERNISSE.filter((h) => !ab.auf[h.id] && (da.has(h.von) || da.has(h.nach))), ...STATIONEN.filter((s) => da.has(s.bereich))]) {
    const t = auftragAn(p.id, kind, neu, z);
    if (!t) continue;
    wartet[p.id] = t;
    if (t.art !== 'station') neu = { ...neu, auftraege: { ...neu.auftraege, [p.id]: t } };
  }
  return { wartet, abenteuer: neu };
}

// ---------- Nach einer Aufgabe ----------
const ohne = (o, k) => Object.fromEntries(Object.entries(o).filter(([x]) => x !== k));
// Der Teil, der für jede Aufgabe gilt. geloest false: Die Hand hat die Lösung gezeigt. Dann gibt es keinen Stern, das
// Hindernis bleibt zu, und dort wartet eine neue Aufgabe.
export function nachAufgabe(ab, platz, ort, sterne, geloest = sterne > 0) {
  const h = HINDERNISSE.some((x) => x.id === platz);
  return { ...ab, sterne: ab.sterne + sterne, auftraege: ohne(ab.auftraege, platz), platz,
    auf: h && geloest ? { ...ab.auf, [platz]: true } : ab.auf, zuletzt: [...ab.zuletzt, ort].slice(-MERKE), gesehen: [...new Set([...ab.gesehen, ort])] };
}
// Ein einzelnes Rätsel aus Entdecken oder Verbinden. Die angefangene Runde steht im Stand des Ortes (Entscheidung 65), die
// Karte mit den Bäumen führt sie also weiter. runde: { phase, seed, von }. runden: gespielte Runden des Kindes.
// Liefert den neuen Stand und, wenn die Phase damit fertig ist, ihr Ergebnis.
export function nachRaetsel(alt, { phase, seed, von }, wert, runden) {
  const ergebnis = [...(angefangen(alt, phase)?.ergebnis ?? []), wert];
  if (ergebnis.length < von) return { stand: { ...alt, mitten: { phase, seed, von, ergebnis } }, fertig: null };
  return { stand: nachPhase(alt, phase, true, runden + 1), fertig: ergebnis };
}
// Eine Aufgabe aus dem Wiederholen. Nach zweien ist der Besuch vorbei: Die Pause des Ortes wird länger oder beginnt
// wieder kurz. Nach sechs solchen Aufgaben ist eine Runde gespielt, wie bei der gemischten Runde.
export function nachWieder(ab, alt, ort, schluessel, wert, runden) {
  const werte = [...(ab.wieder[ort] ?? []), wert], fertig = werte.length >= AUFGABEN_JE_ORT, gemerkt = merke(alt, schluessel, wert);
  const geuebt = [...ab.geuebt, wert], voll = geuebt.length >= AUFGABEN_JE_RUNDE;
  return { stand: fertig ? nachRunde(gemerkt, werte, runden) : gemerkt, runde: voll ? geuebt : null,
    abenteuer: { ...ab, wieder: fertig ? ohne(ab.wieder, ort) : { ...ab.wieder, [ort]: werte }, geuebt: voll ? [] : geuebt } };
}
