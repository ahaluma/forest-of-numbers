// Forest of Numbers, Ort „Große Zahlen“ (Entscheidung 51): seine Bilder und sein freies Spiel.
// Bild 1 ist die Stellentafel mit zwei Gruppen: links die Tausender (blau hinterlegt, mit „× 1 000“ darüber), rechts
// die Einer. In beiden Gruppen heißen die Spalten 100, 10 und 1, die Tausender haben noch eine Spalte 1 000 für die
// Million. Bild 2 ist ein Zahlenstrahl bis 100 000 oder bis 1 000 000 mit zehn Abschnitten.
// Was ein Rätsel ist, steht in src/orte/grosszahl.mjs. Alle Zahlen dort sind in Tausendern gespeichert.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/grosszahl.mjs';

const { ANFANG, WERTE_FUER_WEITER, SCHRITTE, aendere, zaehlt, loesung, schreibe } = logik;
const SICHT = '0 0 320 240', B = 40, X0 = 20, Y0 = 86, H = 50;
const T = (n) => schreibe(n * 1000);

// ---------- Die Stellentafel ----------
// Sieben Spalten: 1 000, 100, 10, 1 (mal Tausend) und 100, 10, 1. Spalte i zählt von links.
const KOPF = ['1 000', '100', '10', '1', '100', '10', '1'].map((t) => t.replace(' ', '\u202f'));
const sx = (i) => X0 + i * B;
// Die Spalte einer Stelle in Tausendern: 1 → 3, 10 → 2, 100 → 1, 1000 → 0
const spalte = (b) => 3 - Math.round(Math.log10(b));
function tafel(n, betont = -1) {
  const ziffern = String(n * 1000).padStart(7, ' ').split('');
  return [svg('rect', { class: 'tabfeld blau', x: sx(0), y: Y0 - 22, width: 4 * B, height: H + 22 }), svg('rect', { class: 'tabfeld weiss', x: sx(4), y: Y0 - 22, width: 3 * B, height: H + 22 }),
    svg('text', { class: 'marke klein schrittzahl', x: sx(2), y: Y0 - 30 }, `× ${T(1)}`),
    ...KOPF.map((t, i) => svg('text', { class: 'marke klein', x: sx(i) + B / 2, y: Y0 - 7 }, t)),
    svg('line', { class: 'tafelstrich', x1: sx(0), x2: sx(7), y1: Y0, y2: Y0 }),
    ...[1, 2, 3, 5, 6].map((i) => svg('line', { class: 'tafelstrich duenn', x1: sx(i), x2: sx(i), y1: Y0 - 22, y2: Y0 + H })),
    svg('line', { class: 'tafelstrich dick', x1: sx(4), x2: sx(4), y1: Y0 - 26, y2: Y0 + H + 4 }),
    ...ziffern.map((z, i) => (z === ' ' ? null : svg('text', { class: `marke gross${i === betont ? ' hellzahl' : ''}`, x: sx(i) + B / 2, y: Y0 + H / 2 + 9 }, z))).filter(Boolean),
    ...(betont >= 0 ? [svg('rect', { class: 'ring blauring', x: sx(betont) + 2, y: Y0 + 3, width: B - 4, height: H - 6, rx: 6 })] : [])];
}
// Die Klammer unter den Tausendern mit ihrem Text
const klammer = (text, falsch = false) => [svg('path', { class: `gleichlinie fest${falsch ? ' schlecht' : ''}`, d: `M ${sx(0) + 4} ${Y0 + H + 8} v 8 h ${4 * B - 8} v -8` }), svg('text', { class: `marke ${falsch ? 'schlecht' : 'gutzahl'}`, x: sx(2) + (falsch ? 30 : 0), y: Y0 + H + 38 }, text)];
function tafelBild(r) {
  const neu = svg('g'), w = wesen(34, 30), stelle = r.frage === 'stelle';
  const bild = svg('g', { class: 'bild' }, ...tafel(r.n, stelle ? spalte(r.b) : -1), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 30) scale(.7) translate(-34 -30)' }, w)),
    async spiele(erg) {
      // Tausender zählen: die Klammer unter der linken Gruppe. Eine Stelle: ihre Ziffer mal ihrem Wert, unter der Spalte.
      const i = stelle ? spalte(r.b) : 0, a = erg.antwort;
      // Falsch: dieselbe Rechnung mit der Antwort. Sie ergibt eine andere Zahl als die in der Tafel.
      if (!erg.richtig) return zeigeFalsch(neu, w, stelle ? [svg('text', { class: 'marke schlecht', x: Math.max(90, sx(i) + B / 2), y: Y0 + H + 26 }, `${a} × ${T(r.b)} = ${T(a * r.b)}`)] : klammer(`${a} × ${T(1)} = ${T(a)}`, true));
      neu.replaceChildren(...(stelle ? [svg('text', { class: 'marke gutzahl', x: Math.max(70, sx(i) + B / 2), y: Y0 + H + 26 }, `${loesung(r)} × ${T(r.b)} = ${T(loesung(r) * r.b)}`)] : klammer(`${r.n} × ${T(1)}`)));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Zahlenstrahl ----------
function strahlBild(r) {
  const neu = svg('g'), w = wesen(34, 40), Y = 140, summe = r.n + r.b, ende = summe <= 100 ? 100 : 1000, x = (n) => 30 + (n / ende) * 260;
  const bogen = (a, b, text, hoch = 0) => { const m = (x(a) + x(b)) / 2; return [svg('path', { class: 'sprung', d: `M ${x(a)} ${Y - 9} Q ${m} ${Y - 54} ${x(b)} ${Y - 9}` }), svg('text', { class: 'marke klein schrittzahl', x: Math.max(m, 44 + hoch * 3), y: Y - 40 - hoch }, text)]; };
  const bild = svg('g', { class: 'bild' }, svg('line', { class: 'strahl', x1: 20, x2: 300, y1: Y, y2: Y }),
    Array.from({ length: 11 }, (_, i) => svg('line', { class: 'strahl duennstrich', x1: x((i * ende) / 10), x2: x((i * ende) / 10), y1: Y - (i % 5 ? 5 : 9), y2: Y + (i % 5 ? 5 : 9) })),
    [0, ende / 2, ende].map((n, i) => svg('text', { class: 'marke klein', x: Math.min(x(n), 272), y: Y + 26 }, n ? T(n) : '0')),
    r.frage === 'plus' ? [...bogen(0, r.n, T(r.n)), ...bogen(r.n, summe, `+ ${T(r.b)}`, 16), svg('circle', { class: 'ziel offen', cx: x(summe), cy: Y, r: 7 })] : svg('circle', { class: 'punkt da', cx: x(r.n), cy: Y, r: 7 }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) {
        // Der rote Punkt liegt dort, wo die Antwort liegt. Passt sie nicht mehr auf den Strahl, liegt er am Ende.
        const xa = Math.min(308, x(erg.antwort));
        return zeigeFalsch(neu, w, [svg('circle', { class: 'ziel schlecht', cx: xa, cy: Y, r: 9 }), svg('text', { class: 'marke schlecht', x: Math.min(Math.max(xa, 100), 215), y: Y + 52 }, `${erg.antwort} × ${T(1)} = ${T(erg.antwort)}`)]);
      }
      // Über den Abschnitten steht, der wievielte Teil es ist, unter dem Punkt die Zahl als Tausender.
      neu.replaceChildren(svg('circle', { class: 'punkt gutpunkt', cx: x(summe), cy: Y, r: 7 }),
        svg('text', { class: 'marke gutzahl', x: Math.min(Math.max(x(summe), 100), 215), y: Y + 52 }, `${T(summe)} = ${summe} × ${T(1)}`));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: eine große Zahl bauen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let n = ANFANG, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(34, 30);
  const ganz = el('b', {}, ''), anzahl = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (s) => `${s > 0 ? '+' : '−'}${T(Math.abs(s))}`;
  const regler = SCHRITTE.map((schritt) => ({ schritt, knopf: el('button', { class: 'neben schritt-knopf schmal', 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.find((x) => x.schritt === 1).knopf;
  function male() {
    bild.replaceChildren(...tafel(n), ...(n ? klammer(`${n} × ${T(1)}`) : []));
    ganz.textContent = T(n); anzahl.textContent = String(n);
    for (const x of regler) x.knopf.disabled = aendere(n, x.schritt) === n;
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    n = aendere(n, schritt);
    male();
    if (zaehlt(n) && !gesehen.has(n)) {
      gesehen.add(n);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung eng' }, ganz, el('span', {}, '='), anzahl, el('span', {}, '×'), el('b', {}, T(1))),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: 'translate(34 30) scale(.7) translate(-34 -30)' }, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = { id: 'grosszahl', logik, ziffern: 4, eng: true, zeigeSpielen, bild: (r) => (r.bild === 'tafel' ? tafelBild(r) : strahlBild(r)), knopf: () => null };
