// Forest of Numbers, Ort „Zehntel“ (Entscheidung 24): seine Bilder und sein freies Spiel.
// Bild 1 sind Streifen aus je zehn Teilen: volle Streifen sind Ganze, einzelne Teile Zehntel. Bild 2 ist der
// Zahlenstrahl von 0 bis 3 mit einem Strich je Zehntel. Was ein Rätsel ist, steht in src/orte/dezimal.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/dezimal.mjs';

const { KOMMA, ZAHLEN_FUER_WEITER, schreibe, aendere, zaehlt } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// ---------- Streifen aus zehn Teilen ----------
const X0 = 60, BREIT = 20, Y0 = 84, ABSTAND = 44, HOCH = 30;
const teil = (reihe, i, klasse) => svg('rect', { class: `teil ${klasse}`, x: X0 + i * BREIT + 1, y: Y0 + reihe * ABSTAND, width: BREIT - 2, height: HOCH, rx: 4 });
const nummer = (reihe, i, n, hell = true) => svg('text', { class: `teilnummer klein${hell ? ' hell' : ''}`, x: X0 + (i + 0.5) * BREIT, y: Y0 + reihe * ABSTAND + HOCH / 2 + 4 }, String(n));
// zehntel Teile sind gefärbt, Streifen für Streifen. Es stehen so viele Streifen da, wie nötig sind.
// klassen(nr) färbt das Teil Nummer nr (ab 0) anders, zahlen(nr) setzt eine Zahl hinein.
function streifen(zehntel, { klassen = () => null, zahlen = () => null, reihen = Math.max(1, Math.ceil(zehntel / 10)) } = {}) {
  const alle = Array.from({ length: reihen * 10 }, (_, nr) => ({ nr, reihe: Math.floor(nr / 10), i: nr % 10 }));
  return [Array.from({ length: reihen }, (_, r) => svg('rect', { class: 'ganzrahmen', x: X0 - 3, y: Y0 + r * ABSTAND - 4, width: 10 * BREIT + 6, height: HOCH + 8, rx: 7 })),
    alle.map((t) => teil(t.reihe, t.i, klassen(t.nr) ?? (t.nr < zehntel ? 'voll' : 'frei'))),
    alle.map((t) => (zahlen(t.nr) === null ? null : nummer(t.reihe, t.i, zahlen(t.nr), t.nr < zehntel)))];
}

function streifenBild(r) {
  const n = r.g * 10 + r.t, w = wesen(MITTE, 34), bild = svg('g', { class: 'bild' });
  const male = (wahl) => bild.replaceChildren(...streifen(n, wahl).flat(3).filter(Boolean));
  male();
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': schreibe(r.g, r.t) }, bild, w),
    async spiele(erg) {
      const art = erg.richtig ? 'gut' : 'schlecht', a = erg.antwort;
      if (!erg.richtig && r.frage !== 'rest') {
        // Das Bild zählt nur so weit, wie die Antwort sagt: die Zehntel im letzten Streifen, die Streifen oder alle Zehntel.
        const letzter = Math.max(0, Math.ceil(n / 10) - 1) * 10, ab = r.frage === 'zehntel' ? Math.min(r.g * 10, letzter) : 0;
        male({ zahlen: (nr) => (r.frage === 'ganze' ? (nr % 10 === 0 && nr / 10 < a ? nr / 10 + 1 : null) : nr >= ab && nr - ab < a ? nr - ab + 1 : null) });
      } else if (r.frage === 'zehntel') male({ zahlen: (nr) => (nr >= r.g * 10 && nr < n ? nr - r.g * 10 + 1 : null) }); // die Zehntel im letzten Streifen abzählen
      else if (r.frage === 'ganze') male({ zahlen: (nr) => (nr < r.g * 10 && nr % 10 === 0 ? nr / 10 + 1 : null) }); // die vollen Streifen abzählen
      else if (r.frage === 'anzahl') male({ zahlen: (nr) => (nr < n ? nr + 1 : null) }); // alle Zehntel abzählen
      // Ergänzen: so viele Teile dazu färben, wie die Antwort sagt. Was fehlt, bleibt leer und rot gestrichelt.
      else male({ klassen: (nr) => (nr >= n && nr < Math.min(n + a, 10) ? `neu ${art}` : nr >= n + a && !erg.richtig ? 'loch' : null) });
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 1800);
    },
    leere() { male(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Zahlenstrahl von 0 bis 3 ----------
function strahlBild(r) {
  const n = r.g * 10 + r.t, XS = 52, WEIT = 7.2, Y = 150, x = (z) => XS + z * WEIT, w = wesen(MITTE, 34), neu = svg('g');
  const bild = svg('g', { class: 'bild' },
    svg('line', { class: 'strahl', x1: x(0) - 4, x2: x(30) + 4, y1: Y, y2: Y }),
    Array.from({ length: 31 }, (_, z) => svg('line', { class: 'strahl', x1: x(z), x2: x(z), y1: Y - (z % 10 ? 4 : 9), y2: Y + (z % 10 ? 4 : 9) })),
    [0, 1, 2, 3].map((g) => svg('text', { class: 'marke', x: x(g * 10), y: Y + 28 }, String(g))),
    svg('line', { class: 'zeiger', x1: x(n), x2: x(n), y1: Y - 34, y2: Y - 8 }), svg('circle', { class: 'landung', cx: x(n), cy: Y, r: 5 }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': schreibe(r.g, r.t) }, bild, w),
    async spiele(erg) {
      // Der Strahl zählt die Zehntel bis zum Zeiger ab: vom letzten Ganzen aus oder, wenn alle gefragt sind, von 0 aus.
      if (!erg.richtig) {
        // Ein roter Zeiger zeigt, wo die Zahl mit der Antwort liegt.
        const a = erg.antwort, wo = r.frage === 'anzahl' ? a : r.frage === 'ganze' ? a * 10 + r.t : r.g * 10 + a, xa = Math.min(x(wo), x(30) + 10);
        neu.replaceChildren(svg('line', { class: 'minutenzeiger schlecht', x1: xa, x2: xa, y1: Y - 34, y2: Y + 9 }), svg('text', { class: 'marke schlecht', x: xa, y: Y - 42 }, String(a)));
        bewege(w, 'nein');
        return warte(1800);
      }
      const von = r.frage === 'anzahl' ? 0 : r.g * 10, art = erg.richtig ? 'gut' : 'schlecht';
      neu.replaceChildren(
        ...(r.frage === 'ganze' ? [svg('circle', { class: `ziel ${art}`, cx: x(r.g * 10), cy: Y + 23, r: 11 })]
          : Array.from({ length: n - von }, (_, k) => svg('text', { class: 'marke winzig', x: x(von + k + 1), y: Y - 10 - (k % 2) * 9 }, String(von + k + 1 - (r.frage === 'anzahl' ? 0 : von))))),
        svg('text', { class: `marke ${art}`, x: x(n), y: Y - 42 }, r.frage === 'anzahl' ? String(n) : schreibe(r.g, r.t)));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 1800);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// Ein Bruch als Text: oben, Bruchstrich, unten
const bruch = (oben, unten) => el('span', { class: 'bruch' }, oben, el('i', { class: 'bruchstrich' }), unten);

// ---------- Freies Spiel: Zehntel und Ganze dazulegen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = 0, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 34);
  const zahl = el('b', { class: 'gesamt' }, ''), oben = el('b', {}, ''), unten = el('b', {}, '10');
  const ziel = ziele(ZAHLEN_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (s) => `${s > 0 ? '+' : '−'}${Math.abs(s) === 1 ? `0${KOMMA}1` : '1'}`;
  const regler = [-1, 1, -10, 10].map((schritt) => ({ schritt, knopf: el('button', { class: 'neben schritt-knopf', 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    bild.replaceChildren(...streifen(lage, { reihen: 3 }).flat(3).filter(Boolean));
    zahl.textContent = schreibe(Math.floor(lage / 10), lage % 10); oben.textContent = String(lage);
    for (const x of regler) x.knopf.disabled = aendere(lage, x.schritt) === lage;
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    const vorher = lage;
    lage = aendere(lage, schritt);
    male();
    // Ein Streifen wird voll: Zehn Zehntel sind ein Ganzes.
    if (Math.floor(lage / 10) > Math.floor(vorher / 10)) bewege(w, 'hopp');
    if (zaehlt(lage) && !gesehen.has(lage)) {
      gesehen.add(lage);
      ziel.setze(Math.min(gesehen.size, ZAHLEN_FUER_WEITER));
      if (gesehen.size >= ZAHLEN_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, zahl, el('span', {}, '='), bruch(oben, unten)),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = { id: 'dezimal', logik, ziffern: 2, zeigeSpielen, bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : streifenBild(r)), knopf: () => null };
