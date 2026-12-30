// Forest of Numbers, Ort „Säulen ablesen“ (Entscheidung 70): seine Bilder und sein freies Spiel.
// Bild 1 sind gestapelte Dinge, jedes zählt 1. Unter ihnen steht kein Bild, sonst zählt das Kind es mit. Bild 2 sind glatte Säulen mit einer Leiter am Rand, ein Strich zählt 2, 5
// oder 10. Das Diagramm ist die Aufgabe und bleibt immer zu sehen. In der Gruppe „bild“, die das Auge öffnet, liegen
// nur die Hilfslinien von der gefragten Säule zur Leiter. Was ein Rätsel ist, steht in src/orte/balken.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import { ding, dingBild, korbBild } from '../formen.mjs';
import * as logik from '../../src/orte/balken.mjs';

const { NAMEN, DINGE, STRICHE, SPIEL_DINGE, WERTE_FUER_WEITER, oben, halbe, hoehen, aendere } = logik;
const SICHT = '0 0 320 240', BODEN = 202, HOCH = 162, LINKS = 46, RECHTS = 312, BREIT = 34;

// Das Gerüst: wo eine Säule steht und wie hoch ein Wert liegt
function geruest(anzahl, max) {
  const x = (i) => LINKS + ((i + 0.5) * (RECHTS - LINKS)) / anzahl, y = (n) => BODEN - (Math.max(0, n) / max) * HOCH;
  return { x, y, dinge: Array.from({ length: anzahl }, (_, i) => ding(i, x(i), BODEN + 19, 26)), boden: svg('line', { class: 'strahl', x1: LINKS, x2: RECHTS, y1: BODEN, y2: BODEN }) };
}
const stapel = (g, i, n) => Array.from({ length: n }, (_, k) => ding(i, g.x(i), g.y(k + 0.5), 25));

function diagramm(r) {
  const max = oben(r), g = geruest(DINGE, max), neu = svg('g'), w = wesen(20, 20), { x, y } = g;
  const kasten = (i, von, bis, klasse) => svg('rect', { class: klasse, x: x(i) - BREIT / 2, y: y(bis), width: BREIT, height: Math.max(0, y(von) - y(bis)), rx: 2 });
  const linie = (n, klasse, bis = RECHTS) => svg('line', { class: klasse, x1: LINKS, x2: bis, y1: y(n), y2: y(n) });
  const leiter = r.bild === 'saeulen' && Array.from({ length: STRICHE + 1 }, (_, k) => [linie(k * r.leiter, 'gitterlinie'), svg('text', { class: 'marke leiterzahl', x: LINKS - 8, y: y(k * r.leiter) + 5 }, String(k * r.leiter))]);
  const saeulen = r.w.map((n, i) => (r.bild === 'dinge' ? stapel(g, i, n) : kasten(i, 0, n, 'saeule')));
  // Die Hilfslinien: von den gefragten Säulen zur Leiter, dazu kleine Striche für die Hälften
  const s = halbe(r.leiter), hilfe = r.bild === 'saeulen' && [r.i, r.j].filter((i) => i >= 0).map((i) => linie(r.w[i], 'hilfslinie', x(i)));
  const haelften = r.bild === 'saeulen' && s < r.leiter && Array.from({ length: STRICHE }, (_, k) => svg('line', { class: 'strahl', x1: LINKS - 4, x2: LINKS + 6, y1: y((k + 0.5) * r.leiter), y2: y((k + 0.5) * r.leiter) }));
  const bild = svg('g', { class: 'bild' }, hilfe, haelften, neu);
  // Bis wohin die Antwort reicht. Was über das Bild hinausgeht, hört oben auf.
  const bis = (n) => Math.min(n, max * 1.06);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'fest' }, leiter, saeulen, g.boden, r.bild === 'saeulen' && g.dinge), bild, svg('g', { transform: 'translate(20 20) scale(.6) translate(-20 -20)' }, w)),
    async spiele(erg) {
      if (r.frage === 'finde') {
        // Ein Rahmen um die gewählte Säule. Ist es die falsche, geht von der gesuchten Zahl eine rote Linie bis zu ihr:
        // Man sieht, dass die Säule darüber oder darunter endet.
        const k = NAMEN.indexOf(erg.antwort), n = r.w[r.i], rahmen = (klasse) => svg('rect', { class: klasse, x: x(k) - 22, y: y(r.w[k]) - 5, width: 44, height: y(0) - y(r.w[k]) + 8, rx: 6 });
        if (!erg.richtig) return zeigeFalsch(neu, w, k < 0 ? [] : [rahmen('falschrahmen'), linie(n, 'antwortlinie schlecht', x(k) + 22)]);
        neu.replaceChildren(rahmen('gutrahmen'), linie(n, 'antwortlinie gut', x(k) + 22));
        bewege(w, 'hopp');
        return warte(1500);
      }
      const a = erg.antwort, vi = r.w[r.i], vj = r.w[r.j], art = erg.richtig ? 'gut' : 'schlecht';
      // wert: eine Linie in der Höhe der Antwort. summe: Die zweite Säule steht auf der ersten, die Linie zeigt, wie hoch
      // beide nach der Antwort wären.
      const teile = r.frage === 'wert' ? [linie(bis(a), `antwortlinie ${art}`)]
        : [kasten(r.i, vi, vi + vj, 'saeule geist'), linie(bis(a), `antwortlinie ${art}`)];
      if (!erg.richtig) return zeigeFalsch(neu, w, teile);
      neu.replaceChildren(...teile, svg('text', { class: 'marke gross gut umrandet', x: x(r.i), y: Math.max(26, y(a) - 8) }, String(a)));
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Säulen aus Dingen bauen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let verlauf = [], getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(20, 20), g = geruest(SPIEL_DINGE, STRICHE);
  const zahlen = Array.from({ length: SPIEL_DINGE }, () => el('b', {}, ''));
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [0, 1, 2, 'weg'].map((was) => ({ was, knopf: el('button', { class: 'neben', 'aria-label': was === 'weg' ? '⌫' : `${was + 1}+`, onclick: () => tipp(was) }, was === 'weg' ? ZEICHEN.weg() : dingBild(was)) }));
  const lockt = regler.at(0).knopf;
  function male() {
    const h = hoehen(verlauf);
    bild.replaceChildren(...Array.from({ length: STRICHE + 1 }, (_, k) => [svg('line', { class: 'gitterlinie', x1: LINKS, x2: RECHTS, y1: g.y(k), y2: g.y(k) }), svg('text', { class: 'marke leiterzahl', x: LINKS - 8, y: g.y(k) + 5 }, String(k))]).flat(),
      ...h.flatMap((n, i) => stapel(g, i, n)), g.boden);
    zahlen.forEach((z, i) => { z.textContent = String(h[i]); });
    for (const x of regler) x.knopf.disabled = aendere(verlauf, x.was).length === verlauf.length;
  }
  function tipp(was) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    verlauf = aendere(verlauf, was);
    male();
    const k = hoehen(verlauf).join('|');
    if (verlauf.length && !gesehen.has(k)) {
      gesehen.add(k);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung dinge' }, zahlen.map((z, i) => el('span', {}, dingBild(i), z))),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: 'translate(20 20) scale(.6) translate(-20 -20)' }, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(0));
  }
}

export const ort = { id: 'balken', logik, ziffern: 2, zeigeSpielen, bild: diagramm, knopf: (n) => dingBild(NAMEN.indexOf(n)),
  stueck: (t) => (t.korb ? korbBild(...t.korb) : dingBild(t.ding)), feldbild: (n) => (NAMEN.includes(n) ? dingBild(NAMEN.indexOf(n)) : null) };
