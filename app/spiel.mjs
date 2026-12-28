// Forest of Numbers: die Welt und ihre Orte (docs/konzept.md).
// Ohne Wörter: Auf dem Bildschirm stehen nur Bilder, Zahlen und Zeichen. Alles ist mit einfachen Formen gezeichnet,
// damit zuerst geprüft werden kann, ob das Spielen selbst Freude macht.
// Die Welt zeigt jeden Ort als Baum. Ein Ort führt durch vier Phasen: freies Spiel (app/orte/…), dann Rätsel
// (app/raetsel.mjs). Was ein Rätsel ist und was richtig ist, entscheidet die Logik unter src/.
// Adresse: ?seed=5 bringt immer dieselben Rätsel, ?schnell kürzt die Wartezeiten (für Tests), ?offen öffnet alle Orte.
import { el, svg, zeige, leer, ZEICHEN, baumBild, schritte, adresse } from './basis.mjs';
import { zeigeRaetsel } from './raetsel.mjs';
import { ort as zehn } from './orte/zehn.mjs';
import { ort as stellen } from './orte/stellen.mjs';
import { ort as mal } from './orte/mal.mjs';
import { leseStand, nachPhase, naechstePhase, bestanden, PHASEN } from '../src/ort.mjs';
import { ORTE, offen } from '../src/welt.mjs';

const OBERFLAECHE = { zehn, stellen, mal };
let seed = Number(adresse.get('seed')) || Date.now() % 1e9;

// Ohne localStorage (etwa im privaten Modus mancher Browser) spielt das Spiel, merkt sich aber nichts.
const schluessel = (id) => `forest-of-numbers-${id}`;
const ablage = (() => {
  try { localStorage.setItem('forest-of-numbers-probe', '1'); localStorage.removeItem('forest-of-numbers-probe'); return localStorage; }
  catch { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; }
})();
const staende = Object.fromEntries(ORTE.map((o) => [o.id, leseStand(ablage.getItem(schluessel(o.id)))]));
const istOffen = (id) => adresse.has('offen') || offen(id, staende);

// ---------- Die Welt: jeder Ort ein Baum, dazwischen die Wege ----------
function zeigeWelt() {
  // Der Ort, an dem es weitergeht, lockt: der erste offene, dessen Baum noch wächst
  const dran = ORTE.find((o) => istOffen(o.id) && staende[o.id].gewachsen < PHASEN.length)?.id;
  const orte = ORTE.flatMap((o, i) => {
    const auf = istOffen(o.id);
    const knopf = el('button', { class: `ortknopf${auf ? '' : ' zu'}${o.id === dran ? ' puls' : ''}`, disabled: !auf, 'aria-label': String(i + 1),
      onclick: () => zeigeOrt(o.id) }, baumBild(auf ? staende[o.id].gewachsen : 0, false, auf));
    const weg = i > 0 && svg('svg', { class: `pfad${auf ? ' auf' : ''}`, viewBox: '0 0 40 24', 'aria-hidden': 'true' },
      svg('path', { d: 'M2 12H30M24 5l8 7l-8 7', fill: 'none' }));
    return [weg, knopf];
  });
  zeige(el('div', { class: 'kopf' }), el('div', { class: 'welt' }, orte), el('div', { class: 'weiter' }));
}

// ---------- Ein Ort: sein Baum ----------
// gewachsen: Der Baum ist gerade größer geworden. letzte: die Wertung der zehn Rechnungen aus Anwenden, als Punkte.
// neuerWeg: Gerade hat sich ein Weg zu einem anderen Ort geöffnet, der Pfeil zurück zur Welt lockt.
function zeigeOrt(id, gewachsen = false, letzte = null, neuerWeg = false) {
  const stand = staende[id];
  const los = el('button', { class: neuerWeg ? 'gross' : 'gross puls', 'aria-label': '▶', onclick: () => starte(id, naechstePhase(stand)) }, ZEICHEN.los());
  // Das freie Spiel bleibt offen, sobald es einmal gespielt ist
  const frei = stand.gewachsen >= 1 ? el('button', { class: 'neben', 'aria-label': '○', onclick: () => starte(id, 'spielen') }, ZEICHEN.feld()) : el('span', { class: 'neben versteckt' });
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: neuerWeg ? 'rund puls' : 'rund', 'aria-label': '←', onclick: zeigeWelt }, ZEICHEN.zurueck()),
      letzte ? schritte(letzte.length, -1, letzte, true) : null, leer()),
    el('div', { class: 'buehne' }, baumBild(stand.gewachsen, gewachsen)),
    el('div', { class: 'weiter' }, frei, los, el('span', { class: 'neben versteckt' })));
}

function starte(id, phase) {
  seed += 1;
  const ort = OBERFLAECHE[id], zurueck = () => zeigeOrt(id);
  if (phase === 'spielen') return ort.zeigeSpielen({ erstesMal: staende[id].gewachsen === 0, zurueck, fertig: () => phaseFertig(id, 'spielen') });
  const rd = { phase, liste: ort.logik.raetselFuer(phase, seed), nr: 0, ergebnis: [] };
  const fertig = () => (phase === 'anwenden' ? phaseFertig(id, phase, bestanden(rd.ergebnis), rd.ergebnis) : phaseFertig(id, phase));
  // Vor den ersten Rätseln macht die Hand stumm ein Beispiel vor
  return zeigeRaetsel(ort, rd, { vormachen: phase === 'entdecken', zurueck, fertig });
}

function phaseFertig(id, phase, geschafft = true, letzte = null) {
  const vorher = staende[id].gewachsen, offenVorher = ORTE.filter((o) => istOffen(o.id)).length;
  staende[id] = nachPhase(staende[id], phase, geschafft);
  ablage.setItem(schluessel(id), JSON.stringify(staende[id]));
  zeigeOrt(id, staende[id].gewachsen > vorher, letzte, ORTE.filter((o) => istOffen(o.id)).length > offenVorher);
}

zeigeWelt();

// Installierbar und offline (Entscheidung 3). Dazu bittet das Spiel um dauerhaften Speicher, damit der Browser den
// Stand nicht von sich aus löscht.
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
