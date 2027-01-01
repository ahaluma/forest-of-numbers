// Forest of Numbers: die Welt und ihre Orte (docs/konzept.md).
// Ohne Wörter: Auf dem Bildschirm stehen nur Bilder, Zahlen und Zeichen. Alles ist mit einfachen Formen gezeichnet,
// damit zuerst geprüft werden kann, ob das Spielen selbst Freude macht.
// Die Welt zeigt jeden Ort als Baum. Ein Ort führt durch vier Phasen: freies Spiel (app/orte/…), dann Rätsel
// (app/raetsel.mjs). Was ein Rätsel ist und was richtig ist, entscheidet die Logik unter src/.
// Adresse: ?seed=5 bringt immer dieselben Rätsel, ?schnell kürzt die Wartezeiten (für Tests), ?offen öffnet alle Orte,
// ?runde=40 tut so, als hätte das Kind schon 40 Runden gespielt (für Tests der gemischten Runde).
import { schild } from './schilder.mjs';
import { el, svg, wurzel, zeige, leer, ZEICHEN, baumBild, schritte, adresse, wesen, setzeWesenFarbe, laufNr, warte, handZu, phasenLeiste } from './basis.mjs';
import { zeigeProfile, zeigeNeu } from './profile.mjs';
import { starteFassung, sprachknopf, elternknopf } from './land.mjs';
import { zeigeRaetsel } from './raetsel.mjs';
import { lichtungsknopf, ortswesen, zeigeLichtung, zeigeSchluepfen } from './lichtung.mjs';
import { EBENEN, ebenenKnopf, ebenenZahl, zeigeEbene } from './ebenen.mjs';
import { ort as zehn } from './orte/zehn.mjs';
import { ort as plus } from './orte/plus.mjs';
import { ort as doppelt } from './orte/doppelt.mjs';
import { ort as vergleich } from './orte/vergleich.mjs';
import { ort as stellen } from './orte/stellen.mjs';
import { ort as zwanzig } from './orte/zwanzig.mjs';
import { ort as hundert } from './orte/hundert.mjs';
import { ort as bis100 } from './orte/bis100.mjs';
import { ort as mal } from './orte/mal.mjs';
import { ort as teilen } from './orte/teilen.mjs';
import { ort as einmaleins } from './orte/einmaleins.mjs';
import { ort as uhr } from './orte/uhr.mjs';
import { ort as prozent } from './orte/prozent.mjs';
import { ort as hundertstel } from './orte/hundertstel.mjs';
import { ort as bruchvgl } from './orte/bruchvgl.mjs';
import { ort as uebertrag } from './orte/uebertrag.mjs';
import { ort as hunderter } from './orte/hunderter.mjs';
import { ort as tausender } from './orte/tausender.mjs';
import { ort as bruch } from './orte/bruch.mjs';
import { ort as flaeche } from './orte/flaeche.mjs';
import { ort as umfang } from './orte/umfang.mjs';
import { ort as runden } from './orte/runden.mjs';
import { ort as volumen } from './orte/volumen.mjs';
import { ort as erweitern } from './orte/erweitern.mjs';
import { ort as fuenf } from './orte/fuenf.mjs';
import { ort as muster } from './orte/muster.mjs';
import { ort as kette } from './orte/kette.mjs';
import { ort as formen } from './orte/formen.mjs';
import { ort as wachsen } from './orte/wachsen.mjs';
import { ort as balken } from './orte/balken.mjs';
import { ort as anteil } from './orte/anteil.mjs';
import { ort as bruchplus } from './orte/bruchplus.mjs';
import { ort as dezimalplus } from './orte/dezimalplus.mjs';
import { ort as rest } from './orte/rest.mjs';
import { ort as vorrang } from './orte/vorrang.mjs';
import { ort as gewicht } from './orte/gewicht.mjs';
import { ort as koerper } from './orte/koerper.mjs';
import { ort as teiler } from './orte/teiler.mjs';
import { ort as dreieck } from './orte/dreieck.mjs';
import { ort as drehen } from './orte/drehen.mjs';
import { ort as grossmal } from './orte/grossmal.mjs';
import { ort as chance } from './orte/chance.mjs';
import { ort as winkelsumme } from './orte/winkelsumme.mjs';
import { ort as vierecke } from './orte/vierecke.mjs';
import { ort as achsen } from './orte/achsen.mjs';
import { ort as kombi } from './orte/kombi.mjs';
import { ort as dreieckarten } from './orte/dreieckarten.mjs';
import { ort as mittel } from './orte/mittel.mjs';
import { ort as winkel } from './orte/winkel.mjs';
import { ort as koordinaten } from './orte/koordinaten.mjs';
import { ort as verhaeltnis } from './orte/verhaeltnis.mjs';
import { ort as tausch } from './orte/tausch.mjs';
import { ort as schriftlich } from './orte/schriftlich.mjs';
import { ort as schriftminus } from './orte/schriftminus.mjs';
import { ort as schriftmal } from './orte/schriftmal.mjs';
import { ort as schriftgeteilt } from './orte/schriftgeteilt.mjs';
import { ort as muenzen } from './orte/muenzen.mjs';
import { ort as laengen } from './orte/laengen.mjs';
import { ort as symmetrie } from './orte/symmetrie.mjs';
import { ort as grosszahl } from './orte/grosszahl.mjs';
import { ort as dezimal } from './orte/dezimal.mjs';
import { ort as negativ } from './orte/negativ.mjs';
import { ort as waage } from './orte/waage.mjs';
import { leseStand, neuerStand, nachPhase, angefangen, naechstePhase, naechsteUebung, uebungVon, ebenenVon, nachEbene, urteil, merke, passeAn, PHASEN } from '../src/ort.mjs';
import { stufenZahl, uebungsrunde, vorgemacht } from '../src/uebungsstufen.mjs';
import { orteDerRunde, abwechselnd, aufgabenAus, nachRunde } from '../src/wiederholen.mjs';
import { ORTE, offen, dran } from '../src/welt.mjs';
import { leseAblage, aktives, legeAn, waehle, entferne, mitStand, mitRunde, mitGemischt, mitLichtung } from '../src/profile.mjs';
import { lichtungVon, nachNeuemTag, bringePaeckchen, wachstum } from '../src/lichtung.mjs';
import { zufall } from '../src/zufall.mjs';

const OBERFLAECHE = { zehn, vierecke, achsen, kombi, dreieckarten, drehen, grossmal, chance, winkelsumme, gewicht, koerper, teiler, dreieck, rest, vorrang, mittel, anteil, bruchplus, dezimalplus, plus, kette, formen, wachsen, balken, doppelt, vergleich, fuenf, stellen, zwanzig, hundert, bis100, uebertrag, muster, mal, teilen, einmaleins, muenzen, laengen, tausch, uhr, hunderter, tausender, bruch, schriftlich, schriftminus, schriftmal, schriftgeteilt, symmetrie, flaeche, umfang, runden, grosszahl, bruchvgl, erweitern, dezimal, hundertstel, negativ, prozent, volumen, verhaeltnis, winkel, koordinaten, waage };
let seed = Number(adresse.get('seed')) || Date.now() % 1e9;

// ---------- Speicher: alle Kinder und ihre Stände in einem Wert (Entscheidungen 8 und 9) ----------
// Ohne localStorage (etwa im privaten Modus mancher Browser) spielt das Spiel, merkt sich aber nichts.
const SCHLUESSEL = 'forest-of-numbers-profile';
const speicher = (() => {
  try { localStorage.setItem('forest-of-numbers-probe', '1'); localStorage.removeItem('forest-of-numbers-probe'); return localStorage; }
  catch { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }
})();
let ablage = leseAblage(speicher.getItem(SCHLUESSEL));
function sichere(neu) {
  ablage = neu;
  try { speicher.setItem(SCHLUESSEL, JSON.stringify(ablage)); } catch { /* Speicher voll oder gesperrt: Das Spiel läuft weiter */ }
}
// Die Elternseite ändert das Alter eines Kindes (Entscheidung 103). Kommt das Spiel danach aus dem Gedächtnis des Browsers
// zurück oder ist es in einem anderen Fenster offen, darf es den neuen Stand nicht mit seinem alten überschreiben.
window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
window.addEventListener('storage', (e) => {
  if (e.key !== SCHLUESSEL) return;
  const neu = leseAblage(e.newValue);
  if (neu.profile.some((p) => p.id === ablage.aktiv)) ablage = { ...neu, aktiv: ablage.aktiv };
});
// Vor den Profilen hatte jeder Ort seinen eigenen Eintrag. Das erste Kind, das angelegt wird, bekommt diesen Stand.
function alterStand() {
  const alt = Object.fromEntries(ORTE.map((o) => [o.id, speicher.getItem(`forest-of-numbers-${o.id}`)]).filter(([, text]) => text).map(([id, text]) => [id, leseStand(text)]));
  for (const o of ORTE) speicher.removeItem(`forest-of-numbers-${o.id}`);
  return alt;
}

const kind = () => aktives(ablage);
// Heute, in Tagen seit 1970, für den Verlauf.
const heute = () => Math.floor(Date.now() / 86400000);
// Wie viele Runden das Kind bisher gespielt hat. Danach richtet sich, wann ein Ort wiederkommt (Entscheidung 38).
const gespielt = () => Number(adresse.get('runde')) || kind().runden;
const alleStaende = () => Object.fromEntries(ORTE.map((o) => [o.id, stand(o.id)]));
const stand = (id) => kind().staende[id] ?? neuerStand();
const istOffen = (id) => adresse.has('offen') || offen(id, kind().staende, kind().alter);

// ---------- Wer spielt? ----------
function zeigeStart() {
  if (ablage.profile.length === 0) return zeigeNeu({ zurueck: null, fertig: neuesKind });
  return zeigeProfile(ablage, {
    waehle: (id) => { sichere(waehle(ablage, id)); zeigeWelt(); },
    neu: () => zeigeNeu({ zurueck: zeigeStart, fertig: neuesKind }),
    loesche: (id) => { sichere(entferne(ablage, id)); zeigeStart(); },
  });
}
function neuesKind(angaben) {
  sichere(legeAn(ablage, angaben, ablage.profile.length === 0 ? alterStand() : {}));
  // Der Begleiter schlüpft in der Farbe, die das Kind gewählt hat (Entscheidung 101)
  setzeWesenFarbe(kind().farbe);
  zeigeSchluepfen(kind().farbe, zeigeWelt);
}

// ---------- Die Welt: eine Karte, jeder Ort ein Baum an einem Weg ----------
// Die Karte ist so lang wie nötig und lässt sich schieben. Die Orte liegen abwechselnd links und rechts am Weg.
const ABSTAND = 170, SEITEN = [30, 70];
function zeigeWelt() {
  const k = kind();
  if (!k) return zeigeStart();
  setzeWesenFarbe(k.farbe);
  // Kommt das Kind an einem neuen Tag wieder, liegt auf der Lichtung ein Päckchen (Entscheidung 101)
  const heim = nachNeuemTag(k, heute());
  if (heim !== lichtungVon(k) && heim.runde !== lichtungVon(k).runde) sichere(mitLichtung(ablage, k.id, heim));
  // Der Ort, an dem es für dieses Kind weitergeht, lockt
  const lockt = dran(alleStaende(), adresse.has('offen') ? 99 : k.alter, gespielt());
  const lage = (i) => ({ x: SEITEN.at(i % 2), y: 100 + i * ABSTAND });
  const hoehe = 100 + (ORTE.length - 1) * ABSTAND + 110;
  const wege = ORTE.slice(1).map((o, i) => {
    const a = lage(i), b = lage(i + 1);
    return svg('path', { class: istOffen(o.id) ? 'pfad auf' : 'pfad', d: `M${a.x} ${a.y}C${a.x} ${a.y + 90} ${b.x} ${b.y - 90} ${b.x} ${b.y}`, 'vector-effect': 'non-scaling-stroke' });
  });
  // Ein Ort, der noch zu ist, zeigt ein Schloss und drei Punkte: so viele Phasen sind am Ort davor geschafft, drei
  // öffnen ihn. Ein Tipp darauf öffnet nichts, aber die Hand zeigt auf den Ort, an dem es weitergeht.
  const knoepfe = new Map();
  const zeigeWeg = async (o, knopf) => {
    knopf.classList.remove('nein'); void knopf.getBoundingClientRect(); knopf.classList.add('nein');
    const davor = knoepfe.get(o.braucht.ort), meiner = laufNr();
    davor.scrollIntoView({ block: 'center', behavior: 'smooth' });
    await warte(400);
    if (meiner === laufNr() && await handZu(davor)) { davor.classList.remove('wink'); void davor.getBoundingClientRect(); davor.classList.add('wink'); }
  };
  const orte = ORTE.map((o, i) => {
    const auf = istOffen(o.id), { x, y } = lage(i);
    const schloss = !auf && el('span', { class: 'schloss' }, ZEICHEN.schloss(),
      [1, 2, 3].map((n) => el('i', { class: stand(o.braucht.ort).gewachsen >= n ? 'voll' : '' })));
    const knopf = el('button', { class: `ortknopf${auf ? '' : ' zu'}${o.id === lockt ? ' puls' : ''}`, style: `left:${x}%;top:${y}px`, 'aria-disabled': auf ? null : 'true',
      'aria-label': String(i + 1), onclick: () => (auf ? zeigeOrt(o.id) : zeigeWeg(o, knopf)) }, baumBild(auf ? stand(o.id).gewachsen : 0, false, o.id === lockt), schild(o.id), schloss,
      // Wer hier wohnt: erst ein leerer Umriss, dann Ei, geschlüpft, groß (Entscheidung 101)
      auf && ortswesen(o.id, stand(o.id).gewachsen, 'bewohner'),
      auf && el('span', { class: 'punkte' }, PHASEN.map((_, n) => el('i', { class: stand(o.id).gewachsen > n ? 'voll' : PHASEN.indexOf(stand(o.id).mitten?.phase) === n || (n === PHASEN.length - 1 && uebungVon(stand(o.id)) > 0) ? 'halb' : '' }))));
    knoepfe.set(o.id, knopf);
    return knopf;
  });
  const ziel = knoepfe.get(lockt);
  const ich = el('button', { class: 'rund ich', 'aria-label': '☺', onclick: zeigeStart }, svg('svg', { viewBox: '0 0 44 44', 'aria-hidden': 'true' }, wesen(22, 22)));
  // Sind Orte nach ihrer Pause wieder dran, lockt oben rechts die gemischte Runde (Entscheidung 28). Sonst fehlt der Knopf.
  // Auch eine angefangene Runde bleibt erreichbar (Entscheidung 65).
  const gemischt = angefangeneMischung() || orteDerRunde(alleStaende(), ORTE.map((o) => o.id), gespielt()).length
    ? el('button', { class: 'rund gemischt puls', 'aria-label': '↻', onclick: starteGemischt }, ZEICHEN.wieder()) : null;
  // Der Sprachknopf und der Weg zur Elternseite stehen auch hier (Entscheidungen 57 und 58): Ein einzelnes Kind kommt
  // gleich in seine Welt und sieht die Seite mit den Kindern sonst nie.
  zeige(
    el('div', { class: 'kopf' }, ich, el('b', { class: 'wer', 'data-roh': '' }, k.name), el('span', { class: 'rechts' }, gemischt, sprachknopf(), elternknopf())),
    el('div', { class: 'karte' }, el('div', { class: 'land', style: `height:${hoehe}px` },
      svg('svg', { class: 'wege', viewBox: `0 0 100 ${hoehe}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, wege), orte)),
    lichtungsknopf(kind(), zurLichtung));
  ziel?.scrollIntoView({ block: 'center' });
}

// ---------- Meine Lichtung (Entscheidung 101) ----------
function zurLichtung() {
  const sichereLichtung = (l) => sichere(mitLichtung(ablage, kind().id, l));
  sichereLichtung({ ...lichtungVon(kind()), gesehen: wachstum(kind()) });
  zeigeLichtung({ profil: kind, sichere: sichereLichtung, zurueck: zeigeWelt, zuOrt: (id) => zeigeOrt(id),
    naechster: dran(alleStaende(), kind().alter, gespielt()) });
}

// ---------- Ein Ort: sein Baum ----------
// gewachsen: Der Baum ist gerade größer geworden. letzte: die Wertung der zehn Rechnungen aus Anwenden, als Punkte.
// neueStufe: Gerade ist eine Stufe des Anwendens geschafft. Unter der letzten Phase füllt sich ein Punkt. Ruht
// der Ort danach, lockt der Pfeil zur Welt: Weiter geht es woanders, die nächste Stufe kommt später (Entscheidung 92).
// neuerWeg: Gerade hat sich ein Weg zu einem anderen Ort geöffnet, der Pfeil zurück zur Welt lockt.
function zeigeOrt(id, gewachsen = false, letzte = null, neuerWeg = false, neueStufe = false) {
  // Eine angefangene Runde zeigt oben ihre Punkte: So weit ist das Kind schon, hier geht es weiter (Entscheidung 65).
  const s = stand(id), phase = naechstePhase(s), mitten = angefangen(s, phase);
  const stufen = stufenZahl(OBERFLAECHE[id].logik), weg = neuerWeg || (neueStufe && dran(alleStaende(), kind().alter, gespielt()) !== id);
  const los = el('button', { class: weg ? 'gross' : 'gross puls', 'aria-label': '▶', onclick: () => starte(id, phase) }, ZEICHEN.los());
  // Das freie Spiel bleibt offen, sobald es einmal gespielt ist
  const frei = s.gewachsen >= 1 ? el('button', { class: 'neben', 'aria-label': '○', onclick: () => starte(id, 'spielen') }, ZEICHEN.feld()) : el('span', { class: 'neben versteckt' });
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: weg ? 'rund puls' : 'rund', 'aria-label': '←', onclick: zeigeWelt }, ZEICHEN.zurueck()),
      letzte ? schritte(letzte.length, -1, letzte, true) : mitten ? schritte(mitten.von, mitten.ergebnis.length, phase === 'anwenden' ? mitten.ergebnis : mitten.ergebnis.map(() => 'ohne')) : null, el('span', { class: 'rund schildplatz' }, schild(id))),
    el('div', { class: 'buehne' }, baumBild(s.gewachsen, gewachsen),
      // Das Wesen dieses Ortes. Ein Tipp führt zur Lichtung.
      s.gewachsen > 0 && el('button', { class: `wohnt${gewachsen ? ' neu' : ''}`, 'aria-label': '✿', onclick: zurLichtung }, ortswesen(id, s.gewachsen)), (gewachsen || neueStufe) && el('div', { class: 'funken' }, Array.from({ length: 10 }, (_, i) => el('i', { style: `--w:${i * 36}deg` })))),
    phasenLeiste(s.gewachsen, PHASEN.length, gewachsen, s.gewachsen >= PHASEN.length - 1 ? { geschafft: uebungVon(s), von: stufen, neu: neueStufe } : null, { geschafft: ebenenVon(s), von: ebenenZahl(id) }),
    el('div', { class: 'weiter' }, frei, los, el('span', { class: 'neben versteckt' })));
}

function starte(id, phase) {
  seed += 1;
  const ort = OBERFLAECHE[id], zurueck = () => zeigeOrt(id);
  // Das freie Spiel beginnt bei der ersten Ebene, die noch offen ist. Sind alle geschafft, wieder bei der ersten.
  if (phase === 'spielen') return spieleEbene(id, ebenenVon(stand(id)) % ebenenZahl(id));
  // Eine angefangene Runde geht dort weiter, wo das Kind sie verlassen hat, mit denselben Rätseln (Entscheidung 65)
  const alt = angefangen(stand(id), phase), rundenSeed = alt?.seed ?? seed;
  const anwenden = phase === 'anwenden', uebung = anwenden ? alt?.uebung ?? naechsteUebung(stand(id), stufenZahl(ort.logik)) : 0;
  let liste = anwenden ? uebungsrunde(ort.logik, uebung, rundenSeed) : ort.logik.raetselFuer(phase, rundenSeed);
  // Anwenden passt sich an: Was diesem Kind schwerfällt, kommt wieder (Entscheidung 9)
  if (anwenden) liste = passeAn(liste, stand(id).schwer, ort.logik, zufall(rundenSeed + 1));
  // Anwenden endet früh: nach vier Rechnungen hintereinander ohne Hilfe, oder wenn es nicht mehr zu bestehen ist
  const genug = anwenden ? (ergebnis) => urteil(ergebnis) !== null : null;
  const ergebnis = alt && alt.von === liste.length && !genug?.(alt.ergebnis) ? [...alt.ergebnis] : [];
  const sichereRunde = (e) => sichere(mitStand(ablage, kind().id, id, { ...stand(id), mitten: { ...(anwenden ? { uebung } : {}), phase, seed: rundenSeed, von: liste.length, ergebnis: [...e] } }));
  const rd = { phase, liste, nr: ergebnis.length, ergebnis, genug, sichere: sichereRunde, beispiel: vorgemacht(ort.logik, phase, uebung, liste, rundenSeed) };
  const fertig = () => phaseFertig(id, phase, phase !== 'anwenden' || urteil(rd.ergebnis) === 'gekonnt', rd);
  // Vor jedem neuen Bild und jeder neuen Art macht die Hand stumm ein Beispiel vor (Entscheidung 93). Wer einen
  // ausgewachsenen Ort noch einmal spielt und alle Stufen kennt, beginnt gleich.
  const neu = !anwenden || uebungVon(stand(id)) < stufenZahl(ort.logik);
  return zeigeRaetsel(ort, rd, { vormachen: rd.beispiel !== null && neu && rd.nr === 0, zurueck, fertig });
}

// Das freie Spiel hat mehrere Ebenen (Entscheidung 97): zuerst das Hauptbild des Ortes, dann dieselbe Idee in anderen
// Bildern und Sätzen. Jede geschaffte Ebene bleibt geschafft. Nach der letzten ist die Phase zu Ende.
function spieleEbene(id, nr) {
  const von = ebenenZahl(id), geschafft = ebenenVon(stand(id)), zurueck = () => zeigeOrt(id), erstesMal = geschafft <= nr;
  const anzeige = ebenenKnopf({ nr, von, offen: Math.min(von, geschafft + 1), wechsle: (n) => spieleEbene(id, n) });
  const fertig = () => {
    sichere(mitStand(ablage, kind().id, id, nachEbene(stand(id), nr)));
    if (nr + 1 < von) spieleEbene(id, nr + 1); else phaseFertig(id, 'spielen');
  };
  if (nr > 0) return zeigeEbene(EBENEN[id][nr - 1], { anzeige, erstesMal, zurueck, fertig });
  OBERFLAECHE[id].zeigeSpielen({ erstesMal, zurueck, fertig });
  // Das Hauptbild zeichnet der Ort selbst. Rechts oben ist dort ein Platz frei.
  wurzel.querySelector('.kopf > .leer:last-child')?.replaceWith(anzeige);
}

// Eine Phase ist zu Ende: Stand und Verlauf des Kindes sichern, dann zurück zum Baum.
function phaseFertig(id, phase, geschafft = true, rd = null) {
  const ort = OBERFLAECHE[id], k = kind(), vorher = stand(id).gewachsen, stufenVorher = uebungVon(stand(id)), offenVorher = ORTE.filter((o) => istOffen(o.id)).length;
  let s = stand(id);
  if (phase === 'anwenden') rd.ergebnis.forEach((wert, i) => { s = merke(s, ort.logik.schluessel(rd.liste.at(i)), wert); });
  s = nachPhase(s, phase, geschafft, gespielt() + 1, stufenZahl(ort.logik));
  let neu = mitStand(ablage, k.id, id, s);
  // Jede gespielte Phase zählt als Runde, auch das freie Spiel (docs/regeln.md, Regel 26)
  neu = mitRunde(neu, k.id, { ort: id, phase, ergebnis: rd?.ergebnis ?? [], jetzt: heute() * 86400000 });
  sichere(neu);
  zeigeOrt(id, s.gewachsen > vorher, phase === 'anwenden' ? rd.ergebnis : null, ORTE.filter((o) => istOffen(o.id)).length > offenVorher, uebungVon(s) > stufenVorher);
}

// ---------- Die gemischte Runde: wenige Aufgaben aus verschiedenen Orten, abwechselnd (Entscheidung 28) ----------
function starteGemischt() {
  seed += 1;
  const vorher = gespielt(), ids = orteDerRunde(alleStaende(), ORTE.map((o) => o.id), vorher);
  const alt = angefangeneMischung();
  if (ids.length === 0 && !alt) return zeigeWelt();
  const folge = alt?.folge ?? abwechselnd(ids.map((id, i) => {
    const { logik } = OBERFLAECHE[id], { schwer } = stand(id);
    // Aus der schwersten Stufe, die das Kind an diesem Ort schon geschafft hat
    const liste = passeAn(uebungsrunde(logik, Math.min(uebungVon(stand(id)), stufenZahl(logik)) - 1, seed + i), schwer, logik, zufall(seed + 100 + i));
    return aufgabenAus(liste, schwer, logik).map((r) => ({ id, r }));
  }));
  const rd = { phase: 'anwenden', liste: folge.map((x) => x.r), orte: folge.map((x) => OBERFLAECHE[x.id]), nr: alt?.ergebnis.length ?? 0, ergebnis: alt?.ergebnis ?? [],
    sichere: (e) => sichere(mitGemischt(ablage, kind().id, { folge: folge.map((x) => [x.id, OBERFLAECHE[x.id].logik.schluessel(x.r)]), ergebnis: [...e] })) };
  return zeigeRaetsel(null, rd, { zurueck: zeigeWelt, fertig: () => gemischtFertig(folge, rd, vorher) });
}
// Eine gemischte Runde, die das Kind verlassen hat: dieselben Aufgaben, aus ihren Schlüsseln neu gebaut. Gibt es einen
// Ort oder eine Aufgabe nicht mehr, beginnt eine neue Runde.
function angefangeneMischung() {
  const g = kind().gemischt;
  if (!g) return null;
  const folge = g.folge.map(([id, schluessel]) => ({ id, r: OBERFLAECHE[id]?.logik.ausSchluessel(schluessel) }));
  return folge.every((x) => x.r) ? { folge, ergebnis: [...g.ergebnis] } : null;
}
// Die Runde ist zu Ende: Jeder Ort merkt sich, was schwerfiel, und ruht länger oder wieder kurz.
function gemischtFertig(folge, rd, vorher) {
  const k = kind();
  let neu = ablage;
  for (const id of new Set(folge.map((x) => x.id))) {
    let s = stand(id);
    const werte = [];
    folge.forEach((x, i) => {
      if (x.id !== id || !rd.ergebnis.at(i)) return;
      s = merke(s, OBERFLAECHE[id].logik.schluessel(x.r), rd.ergebnis.at(i)); werte.push(rd.ergebnis.at(i));
    });
    neu = mitStand(neu, k.id, id, nachRunde(s, werte, vorher));
  }
  // Jede gemischte Runde bringt ein Päckchen auf die Lichtung, gleich wie viel richtig war (Entscheidung 101)
  neu = mitLichtung(mitGemischt(neu, k.id, null), k.id, bringePaeckchen(lichtungVon(k)));
  sichere(mitRunde(neu, k.id, { ort: 'gemischt', phase: 'gemischt', ergebnis: rd.ergebnis, jetzt: heute() * 86400000 }));
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zeigeWelt }, ZEICHEN.zurueck()), schritte(rd.ergebnis.length, -1, rd.ergebnis, true), leer()),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: '0 0 120 120', role: 'img' }, svg('g', { transform: 'translate(60 64) scale(1.5)' }, wesen(0, 0))),
      el('div', { class: 'funken' }, Array.from({ length: 10 }, (_, i) => el('i', { style: `--w:${i * 36}deg` })))),
    el('div', { class: 'weiter' }, el('span', { class: 'neben versteckt' }), el('button', { class: 'gross puls', 'aria-label': '▶', onclick: zeigeWelt }, ZEICHEN.los()), el('span', { class: 'neben versteckt' })));
}

// Von jetzt an erscheint jeder Text in der gewählten Fassung (Entscheidung 56).
starteFassung();
// Ein Kind, das zuletzt gespielt hat, kommt gleich in seine Welt. Bei mehreren Kindern fragt das Spiel, wer spielt.
if (ablage.profile.length === 1) sichere(waehle(ablage, ablage.profile.at(0).id));
if (ablage.profile.length === 1) zeigeWelt(); else zeigeStart();

// Installierbar und offline (Entscheidung 3). Dazu bittet das Spiel um dauerhaften Speicher, damit der Browser den
// Stand nicht von sich aus löscht.
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
