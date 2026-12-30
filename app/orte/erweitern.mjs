// Forest of Numbers, Ort „Brüche erweitern“ (Entscheidung 41): seine Bilder und sein freies Spiel.
// Bild 1 sind zwei Streifen: oben der Bruch in Blau, darunter derselbe Streifen feiner geschnitten in Gelb. Eine
// gestrichelte Linie zeigt, dass beide gleich weit reichen. Bild 2 ist der Zahlenstrahl von 0 bis 1 mit langen
// Strichen für die groben und kurzen für die feinen Teile.
// Was ein Rätsel ist, steht in src/orte/erweitern.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/erweitern.mjs';

const { ANFANG, WERTE_FUER_WEITER, aendere, bruch, zaehlt, loesung } = logik;
const SICHT = '40 8 240 236', MITTE = 160, X0 = 56, BREIT = 208, YA = 78, YB = 138, HOCH = 40;

// ---------- Zwei Streifen ----------
const streifen = (teile, voll, y, farbe) => Array.from({ length: teile }, (_, i) =>
  svg('rect', { class: `teil ${i < voll ? `voll ${farbe}` : 'frei'}${teile > 8 ? ' duenn' : ''}`, x: X0 + (i * BREIT) / teile + 1.5, y, width: BREIT / teile - 3, height: HOCH, rx: teile > 8 ? 3 : 5 }));
const beide = (r) => [streifen(r.n, r.z, YA, ''), streifen(r.n * r.k, r.z * r.k, YB, 'gelbvoll')];
const linie = (r) => { const x = X0 + (r.z / r.n) * BREIT; return svg('line', { class: 'messlinie', x1: x, x2: x, y1: YA - 8, y2: YB + HOCH + 8 }); };
// Die Teile eines Streifens abzählen: 1, 2, 3
const nummern = (teile, bis, y) => Array.from({ length: bis }, (_, i) => svg('text', { class: `teilnummer${teile > 6 ? ' klein' : ''} ${y === YA ? 'hell' : ''}`, x: X0 + ((i + 0.5) * BREIT) / teile, y: y + HOCH / 2 + (teile > 6 ? 4 : 6) }, String(i + 1)));
// Wie weit die feinen Teile gezählt werden: bis zum Bruch, bei der Frage nach dem Nenner alle
const feinBis = (r) => (r.frage === 'nenner' ? r.n * r.k : r.z * r.k);
// Welchen Bruch die falsche Antwort ergibt: [gefärbte Teile, alle Teile]
const mitAntwort = (r, a) => (r.frage === 'zaehler' ? [a, r.n * r.k] : r.frage === 'nenner' ? [r.z * r.k, a] : [a, r.n]);

function streifenBild(r) {
  const w = wesen(MITTE, 38), neu = svg('g');
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, beide(r), neu), w),
    async spiele(erg) {
      if (!erg.richtig) {
        // Der Streifen mit dem Fehler, neu gezeichnet: Sein roter Teil reicht nicht bis zur Linie oder darüber hinaus.
        const [voll, alle] = mitAntwort(r, erg.antwort), y = r.frage === 'kuerzen' ? YA : YB, b = BREIT / alle, bis = Math.min(280, X0 + voll * b);
        return zeigeFalsch(neu, w, [svg('rect', { class: 'teil frei', x: X0, y, width: BREIT, height: HOCH, rx: 5 }), svg('rect', { class: 'teil neu schlecht', x: X0, y, width: bis - X0, height: HOCH, rx: 5 }),
          Array.from({ length: Math.max(0, Math.min(alle, 40) - 1) }, (_, i) => svg('line', { class: 'teilstrich', x1: X0 + (i + 1) * b, x2: X0 + (i + 1) * b, y1: y, y2: y + HOCH })), linie(r)]);
      }
      // Beide Streifen zählen ihre gefärbten Teile ab, die Linie zeigt: gleich weit.
      neu.replaceChildren(linie(r), ...nummern(r.n, r.z, YA), ...nummern(r.n * r.k, feinBis(r), YB));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Zahlenstrahl von 0 bis 1 ----------
function strahlBild(r) {
  const Y = 150, fein = r.n * r.k, x = (t) => X0 + t * BREIT, w = wesen(x(r.z / r.n), Y - 40), neu = svg('g');
  const bild = svg('g', { class: 'bild' },
    svg('line', { class: 'strahl', x1: x(0), x2: x(1), y1: Y, y2: Y }),
    Array.from({ length: fein + 1 }, (_, i) => { const grob = i % r.k === 0; return svg('line', { class: grob ? 'strahl' : 'strahl fein', x1: x(i / fein), x2: x(i / fein), y1: Y - (grob ? 12 : 5), y2: Y + (grob ? 12 : 5) }); }),
    svg('text', { class: 'marke', x: x(0), y: Y + 34 }, '0'), svg('text', { class: 'marke', x: x(1), y: Y + 34 }, '1'),
    svg('line', { class: 'zeiger duenn', x1: x(r.z / r.n), x2: x(r.z / r.n), y1: Y - 24, y2: Y - 14 }),
    svg('circle', { class: 'wegpunkt', cx: x(r.z / r.n), cy: Y, r: 5 }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: `translate(${x(r.z / r.n)} ${Y - 40}) scale(.62) translate(${-x(r.z / r.n)} ${-(Y - 40)})` }, w)),
    async spiele(erg) {
      if (!erg.richtig) {
        // Ein roter Kreis zeigt, wo der Bruch mit der Antwort liegt: nicht dort, wo das Wesen steht.
        const [voll, alle] = mitAntwort(r, erg.antwort), xa = Math.min(272, x(voll / alle));
        return zeigeFalsch(neu, w, [svg('circle', { class: 'ziel schlecht', cx: xa, cy: Y, r: 9 }), svg('text', { class: 'marke schlecht', x: Math.min(262, xa), y: Y + 54 }, `${voll}/${alle}`)]);
      }
      // Über dem Strahl die groben Schritte, darunter die feinen: 1, 2 und 1, 2, 3, 4
      neu.replaceChildren(
        ...Array.from({ length: r.z - 1 }, (_, i) => svg('text', { class: 'teilnummer klein blau', x: x((i + 1) / r.n), y: Y - 16 }, String(i + 1))),
        svg('text', { class: 'marke start', x: x(r.z / r.n) + 22, y: Y - 34 }, String(r.z)),
        ...Array.from({ length: feinBis(r) }, (_, i) => svg('text', { class: 'teilnummer klein', x: x((i + 1) / fein), y: Y + 24 }, String(i + 1))));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: einen Streifen feiner schneiden ----------
// Die Zeichen auf den Knöpfen: ein Streifen mit Schnitten (feiner, gröber) oder ein gefärbter Streifen (anderer Bruch)
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    svg('rect', { class: was === 'k' ? 'teil frei' : 'teil voll', x: 2, y: 7, width: 20, height: 10, rx: 3 }),
    was === 'k' && [8.7, 15.3].map((x) => svg('line', { class: 'teilung', x1: x, x2: x, y1: 5, y2: 19 })),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}
const bruchEl = (oben, unten) => el('span', { class: 'bruch' }, oben, el('i', { class: 'bruchstrich' }), unten);

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 38);
  const z1 = el('b', {}, ''), n1 = el('b', {}, ''), z2 = el('b', { class: 'gesamt' }, ''), n2 = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['k', -1, '✂−'], ['k', 1, '✂+'], ['basis', -1, '▭−'], ['basis', 1, '▭+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    const b = bruch(lage);
    bild.replaceChildren(...beide(b).flat(), linie(b));
    z1.textContent = String(b.z); n1.textContent = String(b.n); z2.textContent = String(b.z * b.k); n2.textContent = String(b.n * b.k);
    for (const x of regler) { const neu = aendere(lage, x.was, x.schritt); x.knopf.disabled = neu.k === lage.k && neu.basis === lage.basis; }
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const k = `${lage.basis}|${lage.k}`;
    if (zaehlt(lage) && !gesehen.has(k)) {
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
    el('div', { class: 'zaehler rechnung' }, bruchEl(z1, n1), el('span', {}, '='), bruchEl(z2, n2)),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('k', 1));
  }
}

export const ort = { id: 'erweitern', logik, ziffern: 2, zeigeSpielen, bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : streifenBild(r)), knopf: () => null };
