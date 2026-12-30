// Forest of Numbers, Ort „Plus und Minus mit Komma“ (Entscheidung 73): seine Bilder und sein freies Spiel.
// Bild 1 sind Streifen aus je zehn Zehnteln: blau die erste Zahl, gelb, was dazukommt, gestrichelt, was weggeht.
// Bild 2 sind Sprünge auf dem Zahlenstrahl von 0 bis 3.
// Im Feld der Rechnung steht das Komma schon, das Kind tippt nur die Ziffern davor und dahinter.
// Was ein Rätsel ist, steht in src/orte/dezimalplus.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/dezimalplus.mjs';

const { KOMMA, ANFANG, WERTE_FUER_WEITER, MAX, schreibe, aendere, zaehlt, loesung } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// ---------- Streifen aus zehn Teilen ----------
const X0 = 54, BREIT = 20, Y0 = 84, ABSTAND = 46, HOCH = 30;
const rahmen = (reihe, klasse, teile = 10) => svg('rect', { class: klasse, x: X0 - 3, y: Y0 + reihe * ABSTAND - 4, width: teile * BREIT + 6, height: HOCH + 8, rx: 7 });
const teil = (nr, klasse) => svg('rect', { class: `teil ${klasse}`, x: X0 + (nr % 10) * BREIT + 1, y: Y0 + Math.floor(nr / 10) * ABSTAND, width: BREIT - 2, height: HOCH, rx: 4 });
// farbe(nr): wie das Zehntel Nummer nr (ab 0) aussieht
const streifen = (reihen, farbe) => [Array.from({ length: reihen }, (_, i) => rahmen(i, 'ganzrahmen')), Array.from({ length: reihen * 10 }, (_, nr) => teil(nr, farbe(nr)))];
const farben = ({ op, a, b }) => (nr) => (op === '+' ? (nr < a ? 'voll' : nr < a + b ? 'voll gelbvoll' : 'frei') : nr < a - b ? 'voll' : nr < a ? 'weg' : 'frei');
// Das Ergebnis lesen: Volle Streifen bekommen rechts ihre Nummer, die Zehntel im letzten zählen von 1 an.
function gelesen(r) {
  const q = loesung(r), ganze = Math.floor(q / 10), farbe = farben(r);
  return [Array.from({ length: ganze }, (_, i) => [rahmen(i, 'ganzrahmen gut'), svg('text', { class: 'marke gut', x: X0 + 214, y: Y0 + i * ABSTAND + 20 }, String(i + 1))]),
    Array.from({ length: q % 10 }, (_, i) => svg('text', { class: `teilnummer klein${farbe(ganze * 10 + i) === 'voll' ? ' hell' : ''}`, x: X0 + (i + 0.5) * BREIT, y: Y0 + ganze * ABSTAND + HOCH / 2 + 4 }, String(i + 1)))].flat(3);
}

function streifenBild(r) {
  const w = wesen(MITTE, 36), neu = svg('g'), reihen = Math.ceil(Math.max(r.a, loesung(r)) / 10);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, streifen(reihen, farben(r)), neu), w),
    async spiele(erg) {
      if (!erg.richtig) {
        // Ein roter Rahmen um so viele Zehntel, wie die Antwort sagt: Er endet zu früh oder reicht zu weit.
        const a = Math.min(erg.antwort, MAX + 1);
        return zeigeFalsch(neu, w, Array.from({ length: Math.ceil(a / 10) }, (_, i) => [i >= reihen && svg('rect', { class: 'teil loch', x: X0, y: Y0 + i * ABSTAND, width: Math.min(10, a - i * 10) * BREIT, height: HOCH, rx: 4 }), rahmen(i, 'umriss schlecht', Math.min(10, a - i * 10))]).flat().filter(Boolean));
      }
      neu.replaceChildren(...gelesen(r));
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Sprünge am Zahlenstrahl von 0 bis 3 ----------
function strahlBild(r) {
  const XS = 52, WEIT = 7.2, Y = 164, x = (n) => XS + n * WEIT, w = wesen(MITTE, 36), neu = svg('g'), q = loesung(r), plus = r.op === '+';
  const bogen = (von, bis, hoch, klasse) => svg('path', { class: `sprung ${klasse}`, d: `M${x(von)} ${Y - 9}Q${(x(von) + x(bis)) / 2} ${Y - 9 - 2 * hoch} ${x(bis)} ${Y - 9}` });
  const fest = [svg('line', { class: 'strahl', x1: x(0) - 4, x2: x(30) + 4, y1: Y, y2: Y }),
    Array.from({ length: 31 }, (_, z) => svg('line', { class: 'strahl', x1: x(z), x2: x(z), y1: Y - (z % 10 ? 4 : 9), y2: Y + (z % 10 ? 4 : 9) })),
    [0, 1, 2, 3].map((g) => svg('text', { class: 'marke', x: x(g * 10), y: Y + 27 }, String(g))),
    svg('circle', { class: 'landung klein', cx: x(r.a), cy: Y, r: 4 }), svg('text', { class: 'marke start', x: x(r.a) + (plus ? -14 : 14), y: Y - 18 }, schreibe(r.a)),
    svg('circle', { class: 'wegpunkt', cx: x(q), cy: Y, r: 5.5 })];
  const sprung = svg('g', {}, bogen(r.a, q, 26, 'gelbsprung'));
  // Der Sprung in zwei Teilen: erst bis zum Ganzen, dann der Rest
  const ganzes = plus ? Math.ceil(r.a / 10) * 10 : Math.floor(r.a / 10) * 10, halt = plus ? ganzes < q : ganzes > q;
  const teile = halt ? [[r.a, ganzes], [ganzes, q]] : [[r.a, q]];
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, fest, sprung, neu), w),
    async spiele(erg) {
      if (!erg.richtig) {
        // Ein roter Zeiger zeigt, wo die Antwort liegt: nicht dort, wo der Sprung landet.
        const xa = Math.min(x(erg.antwort), x(30) + 8);
        return zeigeFalsch(neu, w, [svg('line', { class: 'minutenzeiger schlecht', x1: xa, x2: xa, y1: Y - 58, y2: Y + 10 }), svg('text', { class: 'marke schlecht', x: Math.max(62, Math.min(xa, 262)), y: Y - 64 }, schreibe(erg.antwort))]);
      }
      sprung.replaceChildren(...teile.map(([von, bis]) => bogen(von, bis, 26, 'gelbsprung')));
      neu.replaceChildren(...teile.map(([von, bis]) => svg('text', { class: 'marke klein fett gelbzahl', x: (x(von) + x(bis)) / 2, y: Y - 42 }, schreibe(Math.abs(bis - von)))),
        svg('text', { class: 'marke gut', x: x(q), y: Y + 48 }, schreibe(q)));
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); sprung.replaceChildren(bogen(r.a, q, 26, 'gelbsprung')); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Das Feld mit dem Komma ----------
// text: die Ziffern, die schon da sind. Wo noch keine steht, ist ein Strich.
const kommafeld = (text) => el('span', { class: 'kommafeld' }, [0, 1].map((i) => [i === 1 && el('span', { class: 'komma' }, KOMMA), text[i] === undefined ? el('i', { class: 'platzhalter' }) : el('span', {}, text[i])]));

// ---------- Freies Spiel: zwei Zahlen aus Zehnteln ----------
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    svg('rect', { class: was === 'a' ? 'teil voll' : 'teil voll gelbvoll', x: 7, y: 3, width: 11, height: 18, rx: 3 }),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 36);
  const a = el('b', { class: 'blauzahl' }, ''), b = el('b', { class: 'gelbzahl' }, ''), zusammen = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['a', -1, '🔵−'], ['a', 1, '🔵+'], ['b', -1, '🟡−'], ['b', 1, '🟡+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(3).knopf;
  function male() {
    const r = { op: '+', ...lage };
    bild.replaceChildren(...[streifen(3, farben(r)), gelesen(r)].flat(3));
    a.textContent = schreibe(lage.a); b.textContent = schreibe(lage.b); zusammen.textContent = schreibe(loesung(r));
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt) === lage;
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    const vorher = lage.a + lage.b;
    lage = aendere(lage, was, schritt);
    male();
    // Ein Streifen wird voll: Zehn Zehntel sind ein Ganzes.
    if (Math.floor((lage.a + lage.b) / 10) > Math.floor(vorher / 10)) bewege(w, 'hopp');
    const k = `${lage.a}|${lage.b}`;
    if (zaehlt(lage) && !gesehen.has(k)) {
      gesehen.add(k);
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung kommazeile' }, a, el('span', {}, '+'), b, el('span', {}, '='), zusammen),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('b', 1));
  }
}

// stellen: So viele Ziffern hat jede Antwort. Vorher lässt sich nicht bestätigen: „5“ ist noch keine Antwort, „0,5“ schon.
export const ort = { id: 'dezimalplus', logik, ziffern: 2, stellen: 2, feldbild: kommafeld, zeigeSpielen,
  bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : streifenBild(r)), knopf: (n) => el('span', {}, schreibe(n)) };
