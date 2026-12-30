// Forest of Numbers, Ort „Hundertstel“ (Entscheidung 36): seine Bilder und sein freies Spiel.
// Bild 1 ist das Hunderterquadrat: zehn Spalten mit je zehn Kästchen. Eine volle Spalte ist ein Zehntel, ein
// Kästchen ein Hundertstel. Bild 2 sind zwei solche Quadrate nebeneinander zum Vergleichen. Bild 3 ist der
// Zahlenstrahl: oben von 0 bis 1, darunter ein Zehntel vergrößert mit einem Strich je Hundertstel.
// Was ein Rätsel ist, steht in src/orte/hundertstel.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/hundertstel.mjs';

const { KOMMA, ZAHLEN_FUER_WEITER, schreibe, aendere, zaehlt, loesung } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// ---------- Das Hunderterquadrat ----------
// Kästchen nr (ab 0) liegt in Spalte nr / 10, von unten nach oben. n Kästchen sind gefärbt.
// klassen(nr) färbt ein Kästchen anders. farbe: '' (blau) oder 'gelbvoll'.
export function quadrat(x0, y0, seite, n, { klassen = () => null, farbe = '' } = {}) {
  const k = seite / 10;
  return [svg('rect', { class: 'ganzrahmen', x: x0 - 3, y: y0 - 3, width: seite + 6, height: seite + 6, rx: 6 }),
    Array.from({ length: 100 }, (_, nr) => svg('rect', { class: `teil duenn ${klassen(nr) ?? (nr < n ? `voll ${farbe}` : 'frei')}`, x: x0 + Math.floor(nr / 10) * k + 0.7, y: y0 + seite - ((nr % 10) + 1) * k + 0.7, width: k - 1.4, height: k - 1.4, rx: 2 }))];
}
const X0 = 90, Y0 = 56, SEITE = 140, KAST = SEITE / 10;
const unter = (spalte, text, klasse = '') => svg('text', { class: `marke winzig ${klasse}`, x: X0 + (spalte + 0.5) * KAST, y: Y0 + SEITE + 15 }, text);

function feldBild(r) {
  const w = wesen(MITTE, 30), bild = svg('g', { class: 'bild' }), z = Math.floor(r.n / 10), e = r.n % 10;
  const male = (wahl, dazu = []) => bild.replaceChildren(...quadrat(X0, Y0, SEITE, r.n, wahl).flat(), ...dazu);
  male();
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': schreibe(r.n) }, bild, w),
    async spiele(erg) {
      const art = erg.richtig ? 'gut' : 'schlecht', a = erg.antwort;
      // Die einzelnen Kästchen in der angefangenen Spalte abzählen
      const einzeln = Array.from({ length: e }, (_, i) => svg('text', { class: 'teilnummer klein hell', x: X0 + (z + 0.5) * KAST, y: Y0 + SEITE - (i + 0.5) * KAST + 4 }, String(i + 1)));
      if (!erg.richtig && r.frage !== 'rest') {
        const rot = (spalte, text) => svg('text', { class: 'marke winzig gross schlecht', x: X0 + (spalte + 0.5) * KAST, y: Y0 + SEITE + 15 }, text);
        // Falsch: Das Bild zählt nur so weit, wie die Antwort sagt. Beim Zählen aller Kästchen sind zu viele rot,
        // übersehene blass mit rotem Rand.
        if (r.frage === 'hundertstel') male({}, Array.from({ length: Math.min(a, 10) }, (_, i) => svg('text', { class: `teilnummer klein${i < e ? ' hell' : ' rot'}`, x: X0 + (z + 0.5) * KAST, y: Y0 + SEITE - (i + 0.5) * KAST + 4 }, String(i + 1))));
        else if (r.frage === 'zehntel') male({}, a ? Array.from({ length: Math.min(a, 10) }, (_, i) => rot(i, String(i + 1))) : [rot(0, '0')]);
        else male({ klassen: (nr) => (nr >= r.n && nr < a ? 'neu schlecht' : nr < r.n && nr >= a ? 'voll uebrig' : null) }, [svg('text', { class: 'marke schlecht', x: MITTE, y: Y0 + SEITE + 22 }, String(a))]);
      } else if (r.frage === 'hundertstel') male({}, einzeln);
      // Die vollen Spalten abzählen: 1, 2, 3. Ohne volle Spalte steht eine 0 unter der ersten.
      else if (r.frage === 'zehntel') male({}, z ? Array.from({ length: z }, (_, i) => unter(i, String(i + 1), 'gross')) : [unter(0, '0', 'gross')]);
      // Alle Hundertstel zählen: je volle Spalte zehn mehr, dann die einzelnen
      else if (r.frage === 'anzahl') male({}, [...Array.from({ length: z }, (_, i) => unter(i, String((i + 1) * 10))), ...(e ? [unter(z, String(r.n), 'gut')] : [])]);
      // Ergänzen: so viele Kästchen dazu färben, wie die Antwort sagt. Was fehlt, bleibt leer und rot gestrichelt.
      // Darunter steht, wie viele es mit der Antwort wären: 110 ≠ 100.
      else male({ klassen: (nr) => (nr >= r.n && nr < Math.min(r.n + a, 100) ? `neu ${art}` : nr >= r.n + a && !erg.richtig ? 'loch' : null) },
        [svg('text', { class: `marke ${art}`, x: MITTE, y: Y0 + SEITE + 22 }, erg.richtig ? '100' : `${r.n + a} ≠ 100`)]);
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 2000);
    },
    leere() { male(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Zwei Quadrate zum Vergleichen: die erste Zahl blau, die zweite gelb ----------
function zweiBild(r) {
  const w = wesen(MITTE, 30), neu = svg('g'), S = 100, Y = 70, XA = 52, XB = 168;
  const bild = svg('g', { class: 'bild' }, quadrat(XA, Y, S, r.n), quadrat(XB, Y, S, r.m, { farbe: 'gelbvoll' }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': `${schreibe(r.n, r.kurz)}|${schreibe(r.m)}` }, bild, w),
    async spiele(erg) {
      // Unter jedem Quadrat steht, wie viele Hundertstel es sind. Dazwischen das gewählte Zeichen.
      neu.replaceChildren(svg('text', { class: 'marke', x: XA + S / 2, y: Y + S + 26 }, String(r.n)), svg('text', { class: 'marke', x: XB + S / 2, y: Y + S + 26 }, String(r.m)),
        svg('text', { class: erg.richtig ? 'vgl gut rein' : 'vgl schlecht rein', x: MITTE, y: Y + S + 36 }, erg.antwort));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 2000);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Zahlenstrahl: oben von 0 bis 1, darunter ein Zehntel vergrößert ----------
function strahlBild(r) {
  const z = Math.floor(r.n / 10), e = r.n % 10, XL = 60, WEIT = 200, YO = 86, YU = 168, w = wesen(MITTE, 30), neu = svg('g');
  const xo = (zehntel) => XL + zehntel * (WEIT / 10), xu = (h) => XL + h * (WEIT / 10);
  const bild = svg('g', { class: 'bild' },
    // oben: das Ganze mit einem Strich je Zehntel, das vergrößerte Zehntel ist hervorgehoben
    svg('rect', { class: 'bandstueck', x: xo(z), y: YO - 6, width: WEIT / 10, height: 12, rx: 3 }),
    svg('line', { class: 'strahl', x1: xo(0), x2: xo(10), y1: YO, y2: YO }),
    Array.from({ length: 11 }, (_, i) => svg('line', { class: 'strahl', x1: xo(i), x2: xo(i), y1: YO - (i % 10 ? 4 : 8), y2: YO + (i % 10 ? 4 : 8) })),
    [0, 1].map((g) => svg('text', { class: 'marke klein blass', x: xo(g * 10), y: YO - 14 }, String(g))),
    svg('line', { class: 'lupe', x1: xo(z), y1: YO + 8, x2: xu(0), y2: YU - 12 }), svg('line', { class: 'lupe', x1: xo(z + 1), y1: YO + 8, x2: xu(10), y2: YU - 12 }),
    // unten: dieses Zehntel mit einem Strich je Hundertstel
    svg('line', { class: 'strahl', x1: xu(0), x2: xu(10), y1: YU, y2: YU }),
    Array.from({ length: 11 }, (_, i) => svg('line', { class: 'strahl', x1: xu(i), x2: xu(i), y1: YU - (i % 10 ? 5 : 10), y2: YU + (i % 10 ? 5 : 10) })),
    [z, z + 1].map((g, i) => svg('text', { class: 'marke klein', x: xu(i * 10), y: YU + 28 }, schreibe(g * 10, true))),
    svg('line', { class: 'zeiger', x1: xu(e), x2: xu(e), y1: YU - 30, y2: YU - 8 }), svg('circle', { class: 'landung', cx: xu(e), cy: YU, r: 5 }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': schreibe(r.n) }, bild, w),
    async spiele(erg) {
      if (!erg.richtig) {
        // Ein roter Zeiger steht dort, wohin die Antwort zeigt.
        const xa = Math.min(xu(erg.antwort), 274);
        neu.replaceChildren(svg('line', { class: 'minutenzeiger schlecht', x1: xa, x2: xa, y1: YU - 30, y2: YU + 8 }), svg('text', { class: 'marke schlecht', x: xa, y: YU - 36 }, String(erg.antwort)));
        bewege(w, 'nein');
        return warte(2000);
      }
      // Der Strahl zählt die Hundertstel vom Zehntel bis zum Zeiger ab.
      const art = erg.richtig ? 'gut' : 'schlecht';
      neu.replaceChildren(...Array.from({ length: e }, (_, k) => svg('text', { class: 'marke winzig', x: xu(k + 1), y: YU + 18 }, String(k + 1))),
        svg('text', { class: `marke ${art}`, x: xu(e), y: YU - 36 }, schreibe(r.n)));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 2000);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// Ein Bruch als Text: oben, Bruchstrich, unten
const bruch = (oben, unten) => el('span', { class: 'bruch' }, oben, el('i', { class: 'bruchstrich' }), unten);

// ---------- Freies Spiel: Hundertstel und Zehntel dazulegen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = 0, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 30);
  const zahl = el('b', { class: 'gesamt' }, ''), oben = el('b', {}, ''), unten = el('b', {}, '100');
  const ziel = ziele(ZAHLEN_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (s) => `${s > 0 ? '+' : '−'}0${KOMMA}${Math.abs(s) === 1 ? '01' : '1'}`;
  const regler = [-1, 1, -10, 10].map((schritt) => ({ schritt, knopf: el('button', { class: 'neben schritt-knopf', 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    bild.replaceChildren(...quadrat(X0, Y0, SEITE, lage).flat());
    zahl.textContent = schreibe(lage); oben.textContent = String(lage);
    for (const x of regler) x.knopf.disabled = aendere(lage, x.schritt) === lage;
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    const vorher = lage;
    lage = aendere(lage, schritt);
    male();
    // Eine Spalte wird voll: Zehn Hundertstel sind ein Zehntel.
    if (Math.abs(schritt) === 1 && Math.floor(lage / 10) > Math.floor(vorher / 10)) bewege(w, 'hopp');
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

export const ort = { id: 'hundertstel', logik, ziffern: 2, zeigeSpielen, bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : r.bild === 'zwei' ? zweiBild(r) : feldBild(r)), knopf: () => null };
