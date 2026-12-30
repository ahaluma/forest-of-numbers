// Forest of Numbers, Ort „Prozent“ (Entscheidung 37): seine Bilder und sein freies Spiel.
// Bild 1 ist das Hunderterquadrat aus „Hundertstel“: p von 100 Kästchen sind gefärbt. Bild 2 ist ein Streifen aus
// gleichen Teilen, einer ist gefärbt. Bild 3 ist der Doppelstreifen: über ihm die Prozente von 0 bis 100, unter ihm
// die Zahl von 0 bis zum Ganzen. Was ein Rätsel ist, steht in src/orte/prozent.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import { quadrat } from './hundertstel.mjs';
import { vonPfeil } from '../formen.mjs';
import * as logik from '../../src/orte/prozent.mjs';

const { TEILE, EIN_TEIL, ANFANG, WERTE_FUER_WEITER, anteil, aendere, zaehlt, loesung } = logik;
const SICHT = '40 8 240 236', MITTE = 160, XL = 60, WEIT = 200;

// ---------- Das Hunderterquadrat ----------
const X0 = 90, Y0 = 56, SEITE = 140, KAST = SEITE / 10;
function feldBild(r) {
  const w = wesen(MITTE, 30), bild = svg('g', { class: 'bild' }), z = Math.floor(r.p / 10), e = r.p % 10;
  const male = (dazu = [], wahl) => bild.replaceChildren(...quadrat(X0, Y0, SEITE, r.p, wahl).flat(), ...dazu);
  male();
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.p} %` }, bild, w),
    async spiele(erg) {
      if (!erg.richtig) {
        // So viele Kästchen, wie die Antwort sagt: Zu viele sind rot, übersehene blass mit rotem Rand.
        const a = erg.antwort;
        male([svg('text', { class: 'marke schlecht', x: MITTE, y: Y0 + SEITE + 22 }, `${a} %`)], { klassen: (nr) => (nr >= r.p && nr < a ? 'neu schlecht' : nr < r.p && nr >= a ? 'voll uebrig' : null) });
        bewege(w, 'nein');
        return warte(2000);
      }
      // Alle gefärbten Kästchen zählen: je volle Spalte zehn mehr, dann die einzelnen
      const unter = (spalte, text, klasse = '') => svg('text', { class: `marke winzig ${klasse}`, x: X0 + (spalte + 0.5) * KAST, y: Y0 + SEITE + 15 }, text);
      male([...Array.from({ length: z }, (_, i) => unter(i, String((i + 1) * 10))), ...(e ? [unter(z, String(r.p), 'gut')] : [])]);
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { male(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Ein Streifen aus gleichen Teilen, einer ist gefärbt ----------
function teileBild(r) {
  const k = EIN_TEIL[r.p], w = wesen(MITTE, 34), neu = svg('g'), Y = 96, HOCH = 56, b = WEIT / k;
  const bild = svg('g', { class: 'bild' },
    Array.from({ length: k }, (_, i) => svg('rect', { class: `teil ${i === 0 ? 'voll' : 'frei'}`, x: XL + i * b + 1.5, y: Y, width: b - 3, height: HOCH, rx: 5 })),
    // Über dem Streifen die Prozente: 0 am Anfang, p am Ende des gefärbten Teils, 100 am Ende
    [[0, '0'], [r.p, `${r.p} %`], [100, '100 %']].map(([p, text]) => svg('text', { class: 'marke klein', x: XL + (p / 100) * WEIT, y: Y - 10 }, text)), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${r.p} %` }, bild, w),
    async spiele(erg) {
      if (!erg.richtig) {
        // Derselbe Streifen, in so viele Teile geschnitten, wie die Antwort sagt: Ein Teil ist nicht so breit wie der gefärbte.
        const a = Math.min(erg.antwort, 40), t = WEIT / a;
        return zeigeFalsch(neu, w, [Array.from({ length: a }, (_, i) => svg('rect', { class: `teil ${i === 0 ? 'neu schlecht' : 'frei'}`, x: XL + i * t + 0.7, y: Y + HOCH + 10, width: t - 1.4, height: 26, rx: 2 })), svg('text', { class: 'marke schlecht', x: MITTE, y: Y + HOCH + 60 }, String(erg.antwort))]);
      }
      // Das Bild zählt die Teile ab: 1, 2, 3, 4
      neu.replaceChildren(...Array.from({ length: k }, (_, i) => svg('text', { class: `teilnummer${i === 0 ? ' hell' : ''}`, x: XL + (i + 0.5) * b, y: Y + HOCH / 2 + 6 }, String(i + 1))));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Doppelstreifen: oben Prozent, unten die Zahl ----------
const YB = 110, HB = 34;
function band(p, g) {
  return [svg('rect', { class: 'band', x: XL, y: YB, width: WEIT, height: HB, rx: 6 }),
    svg('rect', { class: 'bandteil', x: XL, y: YB, width: (p / 100) * WEIT, height: HB, rx: 6 }),
    Array.from({ length: 9 }, (_, i) => svg('line', { class: 'minutenstrich dick', x1: XL + (i + 1) * (WEIT / 10), x2: XL + (i + 1) * (WEIT / 10), y1: YB - 5, y2: YB })),
    // oben die Prozente, unten die Zahl: 0 und das Ganze
    [[0, '0'], [100, '100 %']].map(([q, text]) => svg('text', { class: 'marke klein blass', x: XL + (q / 100) * WEIT, y: YB - 12 }, text)),
    p > 0 && p < 100 && svg('text', { class: 'marke klein', x: XL + (p / 100) * WEIT, y: YB - 12 }, `${p} %`),
    svg('text', { class: 'marke klein blass', x: XL, y: YB + HB + 18 }, '0'), svg('text', { class: 'marke', x: XL + WEIT, y: YB + HB + 20 }, String(g))];
}
function bandBild(r) {
  const k = TEILE[r.p], q = loesung(r), w = wesen(MITTE, 34), neu = svg('g');
  const bild = svg('g', { class: 'bild' }, band(r.p, r.g), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, w),
    async spiele(erg) {
      // Der Streifen wird in gleiche Teile geteilt. Unter jedem Teilstrich bis zum Anteil steht sein Wert: 20, 40, 60.
      // Falsch: Die Antwort steht rot an ihrer eigenen Stelle unter dem Streifen, dazu nur die Teilstriche.
      const bis = (r.p * k) / 100, a = Math.max(0, Math.min(r.g, erg.antwort));
      const teilung = Array.from({ length: k - 1 }, (_, i) => svg('line', { class: 'teilung', x1: XL + ((i + 1) / k) * WEIT, x2: XL + ((i + 1) / k) * WEIT, y1: YB, y2: YB + HB }));
      if (!erg.richtig) return zeigeFalsch(neu, w, [teilung, svg('line', { class: 'minutenzeiger schlecht', x1: XL + (a / r.g) * WEIT, x2: XL + (a / r.g) * WEIT, y1: YB - 4, y2: YB + HB + 26 }),
        svg('text', { class: 'marke schlecht', x: XL + (a / r.g) * WEIT, y: YB + HB + 44 }, String(erg.antwort))]);
      neu.replaceChildren(...teilung,
        ...Array.from({ length: bis }, (_, i) => svg('text', { class: `marke ${i === bis - 1 ? 'gut' : 'klein'}`, x: XL + ((i + 1) / k) * WEIT, y: YB + HB + (i === bis - 1 ? 20 : 18) }, String(((i + 1) * r.g) / k))));
      bewege(w, 'hopp');
      await warte(1400);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
    q,
  };
}

// ---------- Freies Spiel: den Anteil und die ganze Zahl ändern ----------
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'p' ? [svg('rect', { class: 'band', x: 2, y: 7, width: 20, height: 10, rx: 3 }), svg('rect', { class: 'bandteil', x: 2, y: 7, width: 9, height: 10, rx: 3 })]
      : svg('rect', { class: 'band', x: 2, y: 7, width: 20, height: 10, rx: 3 }),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 34);
  const zahlP = el('b', {}, ''), zahlG = el('b', {}, ''), zahlW = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['p', -1, '%−'], ['p', 1, '%+'], ['g', -1, '▭−'], ['g', 1, '▭+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    const wert = anteil(lage.p, lage.g);
    bild.replaceChildren(...band(lage.p, lage.g).flat(2).filter(Boolean),
      ...(zaehlt(lage) ? [svg('text', { class: 'marke gut', x: XL + (lage.p / 100) * WEIT, y: YB + HB + 20 }, String(wert))] : []));
    zahlP.textContent = `${lage.p} %`; zahlG.textContent = String(lage.g); zahlW.textContent = String(wert);
    for (const x of regler) { const neu = aendere(lage, x.was, x.schritt); x.knopf.disabled = neu.p === lage.p && neu.g === lage.g; }
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const k = `${lage.p}|${lage.g}`;
    if (zaehlt(lage) && !gesehen.has(k)) {
      gesehen.add(k);
      if (was === 'g') bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, zahlG, vonPfeil(zahlP), zahlW),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('p', 1));
  }
}

export const ort = { id: 'prozent', logik, ziffern: 3, zeigeSpielen, bild: (r) => (r.bild === 'band' ? bandBild(r) : r.bild === 'teile' ? teileBild(r) : feldBild(r)), knopf: () => null, stueck: (t) => vonPfeil(t.von) };
