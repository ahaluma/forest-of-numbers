// Was für jeden Ort gleich ist (docs/konzept.md): Ein Ort ist eine Idee in vier Phasen. Nur Anwenden zählt, mit der
// Regel der Station, und die beiden Phasen davor sind nur geschafft, wer fast alles beim ersten Versuch weiß
// (Entscheidung 100). Der Stand eines Ortes ist, wie weit sein Baum gewachsen ist.
// Jeder Ort unter src/orte/ liefert dazu: raetselFuer(phase, seed), beispiel(), loesung(raetsel),
// pruefe(raetsel, antwort) und zeile(raetsel).
import { STATION, bewerteStation } from './regeln.mjs';

export const PHASEN = ['spielen', 'entdecken', 'verbinden', 'anwenden'];
// Nach so vielen falschen Versuchen zeigt die Hand die Lösung (wie die dritte Hilfe im Konzept).
export const VERSUCHE = 2;

// ---------- Anwenden: zählen wie eine Station ----------
// Je Frage: 'ohne' (beim ersten Versuch, ohne das Bild zu öffnen), 'mit' (selbst gelöst, aber mit Bild oder im
// zweiten Versuch), 'falsch' (die Hand hat die Lösung gezeigt).
export function wertung({ versuche, hilfe, gezeigt }) {
  if (gezeigt) return 'falsch';
  return versuche === 1 && !hilfe ? 'ohne' : 'mit';
}
export const FRAGEN = STATION.fragen;
export const bestanden = (antworten) => bewerteStation(antworten) === 'gekonnt';

// ---------- Entdecken und Verbinden: Raten genügt nicht (Entscheidung 100) ----------
// So viele Rätsel dürfen beim ersten Versuch danebengehen. Sonst kommt die Phase mit neuen Rätseln noch einmal.
export const FEHLER_ERLAUBT = 1;
export const verstanden = (antworten) => antworten.length > 0 && antworten.filter((a) => a === 'ohne').length >= antworten.length - FEHLER_ERLAUBT;

// ---------- Anwenden endet früh (Entscheidung 28) ----------
// Wer so viele Rechnungen hintereinander beim ersten Versuch und ohne Bild löst, kann es: Die Runde ist zu Ende und
// bestanden. Mehr gleiche Rechnungen am Stück machen müde und bringen wenig.
export const REIHE = 4;
// Wie viele 'ohne' am Ende hintereinander stehen
export const reihe = (antworten) => { let n = 0; while (n < antworten.length && antworten.at(-1 - n) === 'ohne') n += 1; return n; };
// Bei drei Angeboten trifft Raten jedes dritte Mal. Eine gewählte Antwort zählt in der Reihe deshalb nur zwei Drittel
// einer getippten: Es braucht vier getippte oder sechs gewählte hintereinander (Entscheidung 100).
const GETIPPT = 3, GEWAEHLT = 2;
const REIHE_VOLL = REIHE * GETIPPT;
// Das Urteil nach den bisherigen Antworten: 'gekonnt', 'nochmal' oder null (es geht weiter).
// auswahl: je Frage der Runde, ob das Kind die Antwort auswählt. Fehlt es, sind alle Antworten getippt.
// Die Runde endet auch früh, wenn sie nicht mehr zu bestehen ist: Dann führt der Weg zurück zum Bild.
export function urteil(antworten, auswahl = []) {
  const wert = (von, bis) => { let n = 0; for (let i = von; i < bis; i++) n += auswahl[i] ? GEWAEHLT : GETIPPT; return n; };
  const n = antworten.length, anfang = n - reihe(antworten);
  if (wert(anfang, n) >= REIHE_VOLL) return 'gekonnt';
  if (antworten.length >= FRAGEN) return bestanden(antworten) ? 'gekonnt' : 'nochmal';
  const rest = FRAGEN - antworten.length;
  const reiheMoeglich = wert(anfang, FRAGEN) >= REIHE_VOLL;
  const regelMoeglich = bestanden([...antworten, ...Array.from({ length: rest }, () => 'ohne')]);
  return reiheMoeglich || regelMoeglich ? null : 'nochmal';
}

// ---------- Stand des Ortes ----------
// Der Stand gehört einem Kind (src/profile.mjs) und ist das, womit sich das Spiel anpasst (Entscheidung 9):
//   gewachsen  wie viele Phasen geschafft sind (0 bis 4). So groß ist der Baum, und dort geht es weiter.
//   zurueck    Das letzte Anwenden war nicht bestanden. Dann führt der Weg zuerst zurück zum Bild (Verbinden).
//   schwer     Rechnungen, die dem Kind schwerfallen: { Schlüssel: wie oft zuletzt nicht ohne Hilfe gelöst (1 bis 3) }
//   runde      die wievielte gespielte Runde des Kindes es war, als der Ort zuletzt im Anwenden oder in einer
//              gemischten Runde dran war (src/profile.mjs zählt die Runden). Fehlt, solange Anwenden noch nie
//              bestanden wurde. Früher stand hier ein Tag (geuebt): Solche Stände gelten als sofort fällig.
//   mitten     eine angefangene Runde (Entscheidung 65): { phase, seed, von, ergebnis }. von: wie viele Rätsel sie hat.
//              Aus phase und seed entstehen dieselben Rätsel noch einmal. Fehlt, wenn keine Runde angefangen ist.
//              Dazu versuche und hilfe, wenn das Kind am nächsten Rätsel schon falsch geantwortet oder das Auge
//              geöffnet hat: Weggehen und Wiederkommen bringt keinen neuen ersten Versuch (Entscheidung 100).
//   uebung     wie viele Stufen des Anwendens geschafft sind (src/uebungsstufen.mjs). Erst nach der letzten ist der Baum
//              ausgewachsen. Fehlt es an einem ausgewachsenen Baum, stammt er aus der Zeit mit nur einer Stufe.
//   ebenen     wie viele Ebenen des freien Spiels geschafft sind (app/ebenen.mjs, Entscheidung 97). Fehlt es an einem
//              Baum, der schon wächst, stammt er aus der Zeit mit nur einer Ebene.
//   ruht       die Runde, in der zuletzt eine Stufe geschafft wurde: Der Ort lockt erst nach einer kurzen Pause wieder.
//   stufe      wie lange der Ort bis zur nächsten gemischten Runde ruht (src/wiederholen.mjs)
export const SCHWER_MAX = 3;
// So viele schwere Rechnungen kommen höchstens in eine Runde Anwenden. Der Rest bleibt gemischt.
export const SCHWER_JE_RUNDE = 3;
export const neuerStand = () => ({ gewachsen: 0, zurueck: false, schwer: {} });
const WERTE = ['ohne', 'mit', 'falsch'];
export const istErgebnis = (e, von) => Array.isArray(e) && e.length >= 1 && e.length < von && e.every((w) => WERTE.includes(w));
const istStufe = (n) => Number.isInteger(n) && n >= 0;
// Was am nächsten Rätsel schon geschehen ist: { versuche, hilfe }, nur was es gibt
const schonVersucht = (m) => ({ ...(Number.isInteger(m?.versuche) && m.versuche >= 1 ? { versuche: Math.min(m.versuche, VERSUCHE) } : {}), ...(m?.hilfe === true ? { hilfe: true } : {}) });
function pruefeMitten(m) {
  const schon = schonVersucht(m), leer = Array.isArray(m?.ergebnis) && m.ergebnis.length === 0 && Object.keys(schon).length > 0;
  const gut = PHASEN.indexOf(m?.phase) >= 1 && Number.isInteger(m.seed) && Number.isInteger(m.von) && m.von >= 1 && m.von <= FRAGEN && (leer || istErgebnis(m.ergebnis, m.von));
  // Ein Anwenden ohne Stufe stammt aus der Zeit davor: Seine Rechnungen gibt es so nicht mehr.
  if (gut && m.phase === 'anwenden' && !istStufe(m.uebung)) return {};
  return gut ? { mitten: { ...(m.phase === 'anwenden' ? { uebung: m.uebung } : {}), phase: m.phase, seed: m.seed, von: m.von, ergebnis: [...m.ergebnis], ...schon } } : {};
}
export function pruefeStand(s) {
  if (!Number.isInteger(s?.gewachsen) || s.gewachsen < 0 || s.gewachsen > PHASEN.length) return neuerStand();
  const schwer = Object.fromEntries(Object.entries(s.schwer && typeof s.schwer === 'object' ? s.schwer : {})
    .filter(([, n]) => Number.isInteger(n) && n >= 1).map(([k, n]) => [k, Math.min(n, SCHWER_MAX)]));
  const ruhe = Number.isInteger(s.runde) && s.runde >= 0 && s.gewachsen === PHASEN.length ? { runde: s.runde, stufe: Number.isInteger(s.stufe) && s.stufe >= 0 ? s.stufe : 0 } : {};
  const uebung = s.gewachsen >= PHASEN.length - 1 && istStufe(s.uebung) && s.uebung > 0 ? { uebung: s.uebung, ...(istStufe(s.ruht) && s.gewachsen < PHASEN.length ? { ruht: s.ruht } : {}) } : {};
  return { gewachsen: s.gewachsen, zurueck: s.zurueck === true && s.gewachsen === PHASEN.length - 1, schwer, ...(istStufe(s.ebenen) && s.ebenen > 0 ? { ebenen: s.ebenen } : {}), ...ruhe, ...uebung, ...pruefeMitten(s.mitten) };
}
// Die angefangene Runde, wenn es die Phase ist, die gerade gespielt werden soll
export const angefangen = (stand, phase) => (stand.mitten?.phase === phase ? stand.mitten : null);
export function leseStand(text) {
  try { return pruefeStand(JSON.parse(text ?? 'null')); } catch { return neuerStand(); }
}
// Eine Phase ist geschafft. Der Baum wächst nur, wenn es die nächste offene war: Wiederholen lässt ihn nicht schrumpfen.
// Ein nicht bestandenes Anwenden schickt zurück zum Bild. Das nächste geschaffte Verbinden hebt das wieder auf.
// Ein nicht geschafftes Entdecken oder Verbinden ändert nichts: Dieselbe Phase kommt noch einmal.
// runde: die wievielte gespielte Runde des Kindes das war. Ein bestandenes Anwenden merkt sie sich, damit der Ort erst
// nach einer Pause von einigen Runden in einer gemischten Runde wiederkommt.
// stufen: so viele Stufen hat das Anwenden an diesem Ort. Der Baum wächst erst nach der letzten.
export function nachPhase(alt, phase, geschafft = true, runde = null, stufen = 1) {
  // Die Runde ist zu Ende gespielt, also nicht mehr angefangen
  const { mitten, ...ohne } = alt, stand = angefangen(alt, phase) ? ohne : alt;
  const i = PHASEN.indexOf(phase), offen = stand.gewachsen === PHASEN.length - 1;
  if (phase === 'anwenden' && !geschafft) return { ...stand, zurueck: offen };
  if (!geschafft) return stand;
  if (phase === 'anwenden' && stufen > 1 && stand.gewachsen >= PHASEN.length - 1) {
    const { ruht, ...rest } = stand, uebung = Math.min(stufen, uebungVon(stand) + 1);
    if (offen && uebung < stufen) return { ...rest, zurueck: false, uebung, ...(Number.isInteger(runde) ? { ruht: runde } : {}) };
    return { ...nachPhase(rest, phase, true, runde), uebung };
  }
  const zurueck = phase === 'verbinden' || phase === 'anwenden' ? false : stand.zurueck;
  const gewachsen = i === stand.gewachsen ? stand.gewachsen + 1 : stand.gewachsen;
  const ruhe = phase === 'anwenden' && gewachsen === PHASEN.length && Number.isInteger(runde) ? { runde, stufe: stand.stufe ?? 0 } : {};
  return { ...stand, zurueck, gewachsen, ...ruhe };
}
// Wie viele Ebenen des freien Spiels geschafft sind, und der Stand, wenn das Kind die Ebene nr (ab 0) geschafft hat
export const ebenenVon = (stand) => stand.ebenen ?? (stand.gewachsen > 0 ? 1 : 0);
export const nachEbene = (stand, nr) => ({ ...stand, ebenen: Math.max(ebenenVon(stand), nr + 1) });
// Wie viele Stufen des Anwendens geschafft sind
export const uebungVon = (stand) => stand.uebung ?? (stand.gewachsen === PHASEN.length ? 1 : 0);
// Welche Stufe als Nächstes geübt wird, ab 0. Sind alle geschafft, bleibt es die letzte.
export const naechsteUebung = (stand, stufen) => Math.min(uebungVon(stand), stufen - 1);
// Nach einer geschafften Stufe ruht der Ort so viele Runden, bevor die Karte wieder zu ihm lockt.
export const RUHE_NACH_STUFE = 2;
export const ruhtNoch = (stand, gespielt) => Number.isInteger(stand.ruht) && gespielt < stand.ruht + RUHE_NACH_STUFE;
// Was als Nächstes dran ist: die erste offene Phase, danach immer wieder Anwenden. Nach einem nicht bestandenen
// Anwenden zuerst noch einmal Verbinden.
export const naechstePhase = (stand) => (stand.zurueck ? 'verbinden' : PHASEN.at(Math.min(stand.gewachsen, PHASEN.length - 1)));

// ---------- Anpassen: was schwerfällt, kommt wieder ----------
// Nach jeder Rechnung im Anwenden: Ohne Hilfe gelöst macht sie leichter, alles andere schwerer. Eine angefangene Runde
// Anwenden fällt dabei weg: Ihre Rechnungen hingen davon ab, was vorher schwerfiel.
export function merke({ mitten, ...rest }, schluessel, wert) {
  const stand = mitten && mitten.phase !== 'anwenden' ? { ...rest, mitten } : rest;
  const alt = stand.schwer[schluessel] ?? 0, neu = wert === 'ohne' ? alt - 1 : Math.min(alt + 1, SCHWER_MAX);
  const schwer = { ...stand.schwer };
  if (neu > 0) schwer[schluessel] = neu; else delete schwer[schluessel];
  return { ...stand, schwer };
}
// Eine Runde Anwenden anpassen: Bis zu drei Rechnungen, die dem Kind schwerfallen, die schwersten zuerst, kommen unter
// die ersten vier. Nur diese vier sind sicher dran, denn nach vier richtigen hintereinander ist die Runde zu Ende
// (Entscheidung 60). Unter den vieren ist die Reihenfolge gemischt, und mindestens eine ist nicht schwer.
// logik: der Ort, mit schluessel(raetsel) und ausSchluessel(text). z: Zufall zum Mischen.
export function passeAn(liste, schwer, logik, z) {
  const vorn = Object.entries(schwer).sort((a, b) => b[1] - a[1]).map(([k]) => logik.ausSchluessel(k)).filter(Boolean).slice(0, SCHWER_JE_RUNDE);
  if (vorn.length === 0) return liste;
  const drin = new Set(vorn.map(logik.schluessel)), andere = liste.filter((r) => !drin.has(logik.schluessel(r)));
  const leicht = andere.filter((r) => !(logik.schluessel(r) in schwer)), auch = andere.filter((r) => logik.schluessel(r) in schwer);
  const anfang = z.mische([...vorn, ...leicht.slice(0, REIHE - vorn.length)]), dabei = new Set(anfang.map(logik.schluessel));
  // Weitere schwere stehen gleich dahinter, der Rest füllt die Liste auf ihre alte Länge auf.
  return [...anfang, ...[...auch, ...leicht].filter((r) => !dabei.has(logik.schluessel(r)))].slice(0, liste.length);
}
