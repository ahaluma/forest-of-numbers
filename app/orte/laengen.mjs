// Forest of Numbers, Ort „Längen“ (Entscheidung 49): seine Bilder und sein freies Spiel.
// Bild 1 ist das Lineal: von 0 bis 12 cm, darüber ein blauer Stab. Bild 2 ist der Meterstab: von 0 bis 3 m, ein
// Strich alle 10 cm, bei jedem Meter ein langer Strich mit „1 m“, „2 m“. Die Zeichen cm und m sind Einheitenzeichen.
// Was ein Rätsel ist, steht in src/orte/laengen.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/laengen.mjs';

const { LINEAL, ANFANG, WERTE_FUER_WEITER, aendere, zaehlt, loesung } = logik;
const SICHT = '0 0 320 240', EIN = 22, LX = 28, LY = 136;
const lx = (n) => LX + n * EIN;

// ---------- Das Lineal ----------
const lineal = () => [svg('rect', { class: 'linealholz', x: LX - 12, y: LY, width: LINEAL * EIN + 24, height: 44, rx: 6 }),
  ...Array.from({ length: LINEAL + 1 }, (_, n) => [svg('line', { class: 'strahl duennstrich', x1: lx(n), x2: lx(n), y1: LY, y2: LY + 12 }), svg('text', { class: 'marke klein', x: lx(n), y: LY + 28 }, String(n))]).flat(),
  svg('text', { class: 'marke klein einheit', x: LX + LINEAL * EIN + 2, y: LY + 41 }, 'cm')];
const stab = (a, b) => svg('rect', { class: 'baustein blau', x: lx(a), y: LY - 30, width: (b - a) * EIN, height: 22, rx: 4 });
// Das Abzählen: in jedem Zentimeter des Stabs steht seine Nummer
const zaehlung = (a, b, bis = b - a) => Array.from({ length: bis }, (_, i) => svg('text', { class: 'marke klein hell', x: lx(a + i) + EIN / 2, y: LY - 15 }, String(i + 1)));
function linealBild(r) {
  const neu = svg('g'), w = wesen(34, 40);
  const bild = svg('g', { class: 'bild' }, ...lineal(), stab(r.a, r.b), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      const meiner = laufNr(), lang = r.b - r.a, rand = (n) => svg('line', { class: 'gleichlinie', x1: lx(n), x2: lx(n), y1: LY - 36, y2: LY + 14 });
      if (!erg.richtig) {
        // Über dem Stab liegt ein roter, so lang wie die Antwort. Er ist zu kurz oder zu lang.
        const ende = Math.min(LINEAL + 0.7, r.a + erg.antwort);
        return zeigeFalsch(neu, w, [rand(r.a), rand(r.b), svg('rect', { class: 'baustein rot', x: lx(r.a), y: LY - 56, width: (ende - r.a) * EIN, height: 14, rx: 3 }), svg('text', { class: 'marke schlecht', x: (lx(r.a) + lx(ende)) / 2, y: LY - 63 }, String(erg.antwort))]);
      }
      neu.replaceChildren();
      // Zwei Linien zeigen Anfang und Ende am Lineal, dann zählt das Bild die Zentimeter des Stabs ab.
      neu.append(rand(r.a), rand(r.b));
      for (let i = 1; i <= lang; i++) {
        neu.append(zaehlung(r.a, r.b, i).at(-1));
        await warte(110); if (meiner !== laufNr()) return;
      }
      neu.append(svg('text', { class: 'marke gutzahl', x: (lx(r.a) + lx(r.b)) / 2, y: LY - 42 }, r.a ? `${r.b} − ${r.a} = ${lang}` : String(lang)));
      bewege(w, 'hopp');
      await warte(1200);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Meterstab ----------
function meterBild(r) {
  const neu = svg('g'), w = wesen(34, 40), X0 = 22, Y = 130, mx = (n) => X0 + n * 0.88;
  const voll = r.frage === 'voll', lang = voll ? r.b : 100 * r.a + r.b;
  const bild = svg('g', { class: 'bild' }, svg('rect', { class: 'linealholz', x: X0 - 6, y: Y, width: 300 * 0.88 + 12, height: 40, rx: 6 }),
    Array.from({ length: 31 }, (_, i) => svg('line', { class: 'strahl duennstrich', x1: mx(i * 10), x2: mx(i * 10), y1: Y, y2: Y + (i % 10 ? (i % 5 ? 7 : 11) : 16) })),
    [0, 1, 2, 3].map((m) => svg('text', { class: 'marke klein', x: mx(m * 100) - (m === 3 ? 7 : 0), y: Y + 31 }, m ? `${m} m` : '0')),
    svg('rect', { class: 'baustein blau', x: mx(0), y: Y - 28, width: lang * 0.88, height: 20, rx: 4 }),
    voll && svg('rect', { class: 'bauplatz', x: mx(lang) + 1, y: Y - 28, width: (100 - lang) * 0.88 - 2, height: 20, rx: 4 }),
    // Über dem Stab steht, was die Rechnung schon sagt: die ganze Länge in cm (bei cmm) oder das Stück (bei voll)
    r.frage === 'cmm' && svg('text', { class: 'marke klein', x: mx(lang / 2), y: Y - 36 }, `${lang} cm`),
    voll && svg('text', { class: 'marke klein', x: mx(lang / 2), y: Y - 36 }, `${lang} cm`), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) {
        // Ein roter Stab, so lang wie die Antwort: von 0 an (in cm), ab dem letzten vollen Meter oder ab dem Ende des Stabs.
        const a = erg.antwort, von = voll ? lang : r.frage === 'mcm' ? 0 : 100 * r.a, xe = Math.min(312, mx(von + a)), y = r.frage === 'mcm' ? Y - 46 : Y - 66;
        return zeigeFalsch(neu, w, [voll || r.frage === 'mcm' ? null : svg('line', { class: 'gleichlinie', x1: mx(von), x2: mx(von), y1: Y - 70, y2: Y + 4 }),
          svg('rect', { class: 'baustein rot', x: mx(von), y, width: Math.max(3, xe - mx(von)), height: 14, rx: 3 }), svg('text', { class: 'marke schlecht', x: Math.max(r.frage === 'mcm' ? 44 : 66, (mx(von) + xe) / 2), y: y - 7 }, `${voll ? '+ ' : ''}${a} cm`)]);
      }
      // Unter jedem Meter steht, wie viele cm es sind. Das gefragte Stück bekommt seine Zahl in Grün.
      neu.replaceChildren(...[1, 2, 3].map((m) => svg('text', { class: 'marke klein', x: mx(m * 100), y: Y + 44 + 14 }, `${m * 100} cm`)),
        ...(voll ? [svg('text', { class: 'marke gutzahl', x: mx((lang + 100) / 2), y: Y - 36 }, `+ ${100 - lang}`)]
          : r.frage === 'mcm' ? [svg('text', { class: 'marke gutzahl', x: mx(lang / 2), y: Y - 36 }, `${100 * r.a} + ${r.b} = ${lang} cm`)]
            : [svg('line', { class: 'gleichlinie', x1: mx(100 * r.a), x2: mx(100 * r.a), y1: Y - 34, y2: Y + 4 }), svg('text', { class: 'marke gutzahl', x: mx(100 * r.a + r.b / 2), y: Y - 52 }, String(r.b))]));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: einen Stab am Lineal verschieben ----------
// Die Zeichen auf den Knöpfen: ein Stab, dessen linkes oder rechtes Ende markiert ist, mit Plus oder Minus
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' }, svg('rect', { class: 'baustein blau', x: 3, y: 8, width: 20, height: 8, rx: 2 }),
    svg('circle', { class: 'endpunkt', cx: was === 'a' ? 3 : 23, cy: 12, r: 3.5 }),
    svg('line', { class: 'vorzeichen', x1: 30, x2: 41, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 35.5, x2: 35.5, y1: 6.5, y2: 17.5 }));
}
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(34, 40);
  const zahlen = Array.from({ length: 3 }, () => el('b', {}, ''));
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['a', -1, '⊢−'], ['a', 1, '⊢+'], ['b', -1, '⊣−'], ['b', 1, '⊣+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    const { a, b } = lage;
    bild.replaceChildren(...lineal(), stab(a, b), ...zaehlung(a, b));
    [b, a, b - a].forEach((n, i) => { zahlen[i].textContent = String(n); });
    for (const x of regler) { const neu = aendere(lage, x.was, x.schritt); x.knopf.disabled = neu.a === lage.a && neu.b === lage.b; }
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const s = `${lage.a}|${lage.b}`;
    if (zaehlt(lage) && !gesehen.has(s)) {
      gesehen.add(s);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  const [ende, anfang, lang] = zahlen;
  lang.className = 'gesamt';
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung eng' }, ende, el('span', {}, '−'), anfang, el('span', {}, '='), lang, el('span', { class: 'einheit' }, logik.zeile({ frage: 'lies' }).at(1))),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('a', 1));
  }
}

export const ort = { id: 'laengen', logik, ziffern: 3, zeigeSpielen, bild: (r) => (r.bild === 'lineal' ? linealBild(r) : meterBild(r)), knopf: () => null };
