// Forest of Numbers, Ort „Drehen und Schieben“ (Entscheidung 81): seine Bilder und sein freies Spiel.
// Bild 1 ist das Muster auf Kästchen, es bewegt sich beim Lösen wirklich. Bild 2 ist das Muster aus Punkten auf einer
// runden Scheibe. Die Zeichnungen stehen in app/muster.mjs. Was ein Rätsel ist, steht in src/orte/drehen.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import { muster, musterBild, drehPfeil, drehBild } from '../muster.mjs';
import * as logik from '../../src/orte/drehen.mjs';

const { ANFANG, SPIEL_FIGUR, SPIEL_X, WERTE_FUER_WEITER, aendere, zaehlt, zugZu, zuege } = logik;
const SICHT = '0 0 320 240', MITTE = 160, Y = 134;
const kleinesWesen = (w) => svg('g', { transform: 'translate(290 28) scale(.8) translate(-290 -28)' }, w);

function drehenBild(r) {
  const neu = svg('g'), w = wesen(290, 28), rund = r.bild === 'scheibe', s = rund ? 118 : r.frage === 'dreh' ? 132 : 170, x = MITTE - s / 2, y = Y - s / 2, k = s / 5;
  const boden = () => (rund ? [svg('circle', { class: 'scheibe', cx: MITTE, cy: Y, r: 92 }), svg('path', { class: 'scheibenkreuz', d: `M${MITTE - 92} ${Y}H${MITTE + 92}M${MITTE} ${Y - 92}V${Y + 92}` })] : []);
  const malen = (klasse, feld) => muster(r.m, x, y, s, klasse, { feld: feld && !rund, rund });
  const mitte = () => (r.frage === 'dreh' ? [svg('circle', { class: 'drehmitte', cx: MITTE, cy: Y, r: 5 })] : []);
  const fest = svg('g', {}, boden(), malen('da', true), mitte());
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': r.m }, svg('g', { class: 'bild' }, fest, neu), kleinesWesen(w)),
    async spiele(erg) {
      const meiner = laufNr();
      fest.classList.add('versteckt');
      if (!erg.richtig) {
        // Links das Muster, rechts die gewählte Antwort. Dazwischen steht rot, welche Bewegung dorthin führt. Bei einem
        // Spiegelbild ist es keine Drehung, sondern eine Spiegelachse.
        const zug = erg.antwort ? zugZu(r, erg.antwort) : null, teile = [muster(r.m, 18, 82, 104, 'da', { rund }), erg.antwort && muster(erg.antwort, 198, 82, 104, 'schlecht', { rund })];
        const wie = !zug ? null : zug.viertel ? drehPfeil(zug.viertel, MITTE, Y, 22, 'schlecht') : zug.achse ? svg('line', { class: 'spiegelachse schlecht', ...(zug.achse === 'senkrecht' ? { x1: MITTE, x2: MITTE, y1: 76, y2: 192 } : { x1: 126, x2: 194, y1: Y, y2: Y }) })
          : zuege(zug.dx, zug.dy).map(({ n, pfeil }, i) => svg('text', { class: 'marke schlecht', x: MITTE, y: Y - 4 + i * 26 }, `${n} ${pfeil}`));
        return zeigeFalsch(neu, w, [teile, wie].flat(Infinity));
      }
      // Das blasse Muster bleibt liegen, das grüne dreht oder schiebt sich an seinen neuen Platz.
      const teil = svg('g', { class: 'bewegt', style: `transform-origin:${MITTE}px ${Y}px` }, malen('gut', false));
      neu.replaceChildren(...boden(), ...malen('da blass', true), teil, ...mitte());
      void teil.getBoundingClientRect();
      teil.style.transform = r.frage === 'dreh' ? `rotate(${r.viertel === 3 ? -90 : r.viertel * 90}deg)` : `translate(${r.dx * k}px, ${r.dy * k}px)`;
      await warte(1000); if (meiner !== laufNr()) return;
      bewege(w, 'hopp');
      await warte(900);
    },
    leere() { neu.replaceChildren(); fest.classList.remove('versteckt'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: eine Figur drehen und schieben ----------
const pfeilBild = (schritt) => svg('svg', { viewBox: '0 0 48 48', 'aria-hidden': 'true' }, svg('path', { class: 'pfeil dick', d: schritt < 0 ? 'M40 24H9M20 12L8 24L20 36' : 'M8 24H39M28 12L40 24L28 36' }));

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, winkel = 0, getippt = false;
  const K = 44, X0 = MITTE - (3 + SPIEL_X) * K / 2, Y0 = Y - 1.5 * K;
  const gesehen = new Set(), w = wesen(290, 28), figur = svg('g', { class: 'bewegt', style: `transform-origin:${X0 + 1.5 * K}px ${Y}px` }, muster(SPIEL_FIGUR, X0, Y0, 3 * K, 'da', { feld: false }), svg('circle', { class: 'drehmitte', cx: X0 + 1.5 * K, cy: Y, r: 5 }));
  const gitter = Array.from({ length: 3 * (3 + SPIEL_X) }, (_, i) => svg('rect', { class: 'quadrat zart', x: X0 + (i % (3 + SPIEL_X)) * K, y: Y0 + Math.floor(i / (3 + SPIEL_X)) * K, width: K, height: K }));
  const zahlen = el('div', { class: 'zaehler rechnung kommazeile dinge' });
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['dreh', -1, '↺'], ['dreh', 1, '↻'], ['x', -1, '←'], ['x', 1, '→']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, was === 'dreh' ? drehBild(schritt < 0 ? 3 : 1) : pfeilBild(schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    figur.style.transform = `translate(${lage.x * K}px, 0px) rotate(${winkel}deg)`;
    // Oben steht, wie die Figur vom Anfang aus bewegt ist: die Drehung und die Kästchen nach rechts
    zahlen.replaceChildren(...[lage.viertel ? drehBild(lage.viertel) : null, el('b', {}, String(lage.x)), el('span', {}, '→')].filter(Boolean));
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt) === lage;
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    if (was === 'dreh') winkel += schritt * 90;
    male();
    const k = `${lage.viertel}|${lage.x}`;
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
    zahlen, el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, gitter, muster(SPIEL_FIGUR, X0, Y0, 3 * K, 'da blass', { feld: false }), figur, kleinesWesen(w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('dreh', 1));
  }
}

export const ort = {
  id: 'drehen', logik, ziffern: 1, zeigeSpielen, bild: drehenBild, knopf: musterBild,
  stueck: (t) => (t.muster ? musterBild(t.muster) : drehBild(t.viertel)), feldbild: (m) => (m ? musterBild(m) : null),
};
