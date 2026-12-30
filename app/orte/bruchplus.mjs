// Forest of Numbers, Ort „Brüche addieren und abziehen“ (Entscheidung 72): seine Bilder und sein freies Spiel.
// Bild 1: oben der erste Bruch in Blau, darunter das zweite Stück in Gelb, das am Ende des blauen beginnt (plus) oder
// endet (minus). Ganz unten misst ein Streifen im gemeinsamen Schnitt, wie weit es zusammen reicht.
// Bild 2 sind dieselben Stücke als Sprünge auf dem Zahlenstrahl von 0 bis 1.
// Was ein Rätsel ist, steht in src/orte/bruchplus.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/bruchplus.mjs';

const { ANFANG, WERTE_FUER_WEITER, aendere, rechnung, zaehlt, gemeinsam, teile1, summe } = logik;
const SICHT = '40 8 240 236', MITTE = 160, X0 = 56, BREIT = 208, YA = 66, YB = 104, YC = 160, HOCH = 32;

// ---------- Zwei Stücke und der Streifen zum Messen ----------
const kaestchen = (von, breit, y, klasse) => svg('rect', { class: `teil ${klasse}`, x: X0 + von * BREIT + 1, y, width: breit * BREIT - 2, height: HOCH, rx: breit < 0.12 ? 3 : 5 });
const wert1 = (r) => r.z1 / r.n1, ende = (r) => summe(r) / gemeinsam(r);
// Der erste Bruch als ganzer Streifen, das zweite Stück darunter
const stuecke = (r) => [Array.from({ length: r.n1 }, (_, i) => kaestchen(i / r.n1, 1 / r.n1, YA, i < r.z1 ? 'voll' : 'frei')),
  Array.from({ length: r.z2 }, (_, i) => kaestchen((r.op === '+' ? wert1(r) : wert1(r) - r.z2 / r.n2) + i / r.n2, 1 / r.n2, YB, r.op === '+' ? 'voll gelbvoll' : 'weg'))];
const messer = (h, klasse = () => 'frei') => Array.from({ length: h }, (_, i) => kaestchen(i / h, 1 / h, YC, klasse(i)));
const linie = (r) => svg('line', { class: 'messlinie', x1: X0 + ende(r) * BREIT, x2: X0 + ende(r) * BREIT, y1: YB - 5, y2: YC + HOCH + 7 });
const nummern = (h, bis, hell) => Array.from({ length: bis }, (_, i) => svg('text', { class: `teilnummer klein${hell(i) ? ' hell' : ''}`, x: X0 + ((i + 0.5) * BREIT) / h, y: YC + HOCH / 2 + 4 }, String(i + 1)));
// Das Ergebnis im Streifen zum Messen: bei plus erst die blauen, dann die gelben Teile
const farbeAus = (r) => (i) => (i >= summe(r) ? 'frei' : r.op === '−' || i < teile1(r) ? 'voll' : 'voll gelbvoll');

function streifenBild(r) {
  const w = wesen(MITTE, 36), neu = svg('g'), h = gemeinsam(r);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, stuecke(r), messer(h), linie(r), neu), w),
    async spiele(erg) {
      if (!erg.richtig) {
        // Der Streifen zum Messen mit dem Fehler: Seine roten Teile enden vor oder hinter der gestrichelten Linie.
        const [voll, alle] = r.frage === 'nenner' ? [summe(r), erg.antwort] : [erg.antwort, h], b = BREIT / Math.max(alle, 0.5), bis = Math.min(280, X0 + voll * b);
        return zeigeFalsch(neu, w, [svg('rect', { class: 'teil frei', x: X0, y: YC, width: BREIT, height: HOCH, rx: 5 }), svg('rect', { class: 'teil neu schlecht', x: X0, y: YC, width: bis - X0, height: HOCH, rx: 5 }),
          ...Array.from({ length: Math.max(0, Math.min(alle, 40) - 1) }, (_, i) => svg('line', { class: 'teilstrich', x1: X0 + (i + 1) * b, x2: X0 + (i + 1) * b, y1: YC, y2: YC + HOCH })), linie(r)]);
      }
      // Die gemessenen Teile färben und abzählen. Bei der Frage nach dem Nenner zählt der Streifen alle seine Teile.
      const farbe = farbeAus(r);
      neu.replaceChildren(...messer(h, farbe), ...nummern(h, r.frage === 'nenner' ? h : summe(r), (i) => farbe(i) === 'voll'), linie(r));
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Sprünge von 0 bis 1 ----------
function strahlBild(r) {
  const Y = 164, h = gemeinsam(r), x = (t) => X0 + t * BREIT, w = wesen(MITTE, 36), neu = svg('g'), a = wert1(r), e = ende(r);
  const bogen = (von, bis, hoch, klasse) => svg('path', { class: `sprung ${klasse}`, d: `M${x(von)} ${Y - 7}Q${(x(von) + x(bis)) / 2} ${Y - 7 - 2 * hoch} ${x(bis)} ${Y - 7}` });
  const spitze = (bis, nach, klasse) => svg('path', { class: `sprung ${klasse}`, d: `M${x(bis) - nach * 8} ${Y - 14}L${x(bis)} ${Y - 7}l${nach * 1} -10` });
  // Bei minus liegt der gelbe Sprung unter dem blauen: Er geht zurück.
  const fest = [svg('line', { class: 'strahl', x1: x(0), x2: x(1), y1: Y, y2: Y }),
    Array.from({ length: h + 1 }, (_, i) => { const lang = i % h === 0 ? 11 : 5; return svg('line', { class: i % h === 0 ? 'strahl' : 'strahl fein', x1: x(i / h), x2: x(i / h), y1: Y - lang, y2: Y + lang }); }),
    svg('text', { class: 'marke', x: x(0), y: Y + 46 }, '0'), svg('text', { class: 'marke', x: x(1), y: Y + 46 }, '1'),
    bogen(0, a, r.op === '+' ? 32 : 44, ''), bogen(a, e, r.op === '+' ? 32 : 20, 'gelbsprung'), spitze(e, r.op === '+' ? 1 : -1, 'gelbsprung'),
    svg('circle', { class: 'landung klein', cx: x(a), cy: Y, r: 3.5 }), svg('circle', { class: 'wegpunkt', cx: x(e), cy: Y, r: 5.5 })];
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, fest, neu), w),
    async spiele(erg) {
      if (!erg.richtig) {
        // Ein roter Kreis zeigt, wo der Bruch mit der Antwort liegt: nicht dort, wo der Sprung landet.
        const [voll, alle] = r.frage === 'nenner' ? [summe(r), erg.antwort] : [erg.antwort, h], xa = Math.min(272, x(voll / Math.max(alle, 0.5)));
        return zeigeFalsch(neu, w, [svg('circle', { class: 'ziel schlecht', cx: xa, cy: Y, r: 10 }), svg('text', { class: 'marke schlecht', x: Math.min(262, xa), y: Y + 28 }, `${voll}/${alle}`)]);
      }
      neu.replaceChildren(...Array.from({ length: r.frage === 'nenner' ? h : summe(r) }, (_, i) => svg('text', { class: 'teilnummer klein', x: x((i + 1) / h), y: Y + 24 }, String(i + 1))));
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: zwei Stücke aneinanderlegen ----------
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    svg('rect', { class: was === 'a' ? 'teil voll' : 'teil voll gelbvoll', x: 2, y: 7, width: 20, height: 10, rx: 3 }),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}
const bruchEl = (oben, unten) => el('span', { class: 'bruch' }, oben, el('i', { class: 'bruchstrich' }), unten);

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 36);
  const n1 = el('b', { class: 'blauzahl' }, ''), n2 = el('b', { class: 'gelbzahl' }, ''), zs = el('b', { class: 'gesamt' }, ''), ns = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['a', -1, '🔵−'], ['a', 1, '🔵+'], ['b', -1, '🟡−'], ['b', 1, '🟡+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(2).knopf;
  function male() {
    const r = rechnung(lage);
    bild.replaceChildren(...[stuecke(r), messer(gemeinsam(r), farbeAus(r)), linie(r)].flat(3));
    n1.textContent = String(r.n1); n2.textContent = String(r.n2); zs.textContent = String(summe(r)); ns.textContent = String(gemeinsam(r));
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt) === lage;
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const k = `${lage.a}|${lage.b}`;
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
    el('div', { class: 'zaehler rechnung' }, bruchEl(el('b', { class: 'blauzahl' }, '1'), n1), el('span', {}, '+'), bruchEl(el('b', { class: 'gelbzahl' }, '1'), n2), el('span', {}, '='), bruchEl(zs, ns)),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('b', -1));
  }
}

export const ort = { id: 'bruchplus', logik, ziffern: 2, zeigeSpielen, bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : streifenBild(r)), knopf: () => null };
