// Forest of Numbers, Ort „Formen erkennen“ (Entscheidung 68): seine Bilder und sein freies Spiel.
// Bild 1 ist die gefüllte Form. Bild 2 ist dieselbe Form aus Stäben, die an den Ecken zusammenstoßen. Beim Bauen
// liegen die Stäbe noch lose nebeneinander. Was ein Rätsel ist, steht in src/orte/formen.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch, zuViel } from '../basis.mjs';
import { form, formBild, ecken, ECKE, STAB } from '../formen.mjs';
import * as logik from '../../src/orte/formen.mjs';

const { ECKEN, ANFANG, WERTE_FUER_WEITER, STUFEN, aendere, zahl } = logik;
const SICHT = '0 0 320 240', MITTE = 160, Y = 138;
const DREHUNG_AM_KNOPF = 25;

const eckpunkt = ([x, y], klasse) => svg('circle', { class: `eckpunkt ${klasse}`, cx: x, cy: y, r: 11 });
const nummer = ([x, y], n) => svg('text', { class: 'marke eckzahl', x, y: y + 5 }, String(n));
const stab = ([x1, y1], [x2, y2], klasse = '') => svg('line', { class: `stab ${klasse}`, x1, y1, x2, y2 });
const seiten = (ps) => ps.map((p, i) => [p, ps[(i + 1) % ps.length]]);

function formenBild(r) {
  const neu = svg('g'), w = wesen(286, 30), gross = 78, alle = ecken(r.form, MITTE, Y, gross, r.dreh), n = zahl(r);
  const lose = (k, klasse = '', von = 0) => Array.from({ length: k }, (_, i) => { const x = MITTE + (i + von - (n - 1) / 2) * 34; return stab([x - 7, Y + 40], [x + 7, Y - 40], klasse); });
  // Lose Ecken: ein Winkel mit Punkt, wie das Zeichen in der Zeile
  const loseEcken = (k) => Array.from({ length: k }, (_, i) => { const x = MITTE + (i - (k - 1) / 2) * 46; return [svg('path', { class: 'eckwinkel', d: `M${x + 13} ${Y - 14}L${x - 9} ${Y + 10}H${x + 17}` }), svg('circle', { class: 'eckpunkt', cx: x - 9, cy: Y + 10, r: 7 })]; });
  const start = r.frage === 'bauen' ? lose(n) : r.frage === 'finde' ? loseEcken(n) : r.bild === 'staebe' && alle.length ? [seiten(alle).map(([a, b]) => stab(a, b)), alle.map((p) => svg('circle', { class: 'gelenk', cx: p[0], cy: p[1], r: 6 }))]
    : form(r.form, MITTE, Y, gross, { dreh: r.dreh });
  const fest = svg('g', {}, start), bild = svg('g', { class: 'bild' }, fest, neu);
  // Alle Ecken bis zur Nummer k
  const gezaehlt = (k, klasse) => alle.slice(0, k).flatMap((p, i) => [eckpunkt(p, i === k - 1 ? klasse : ''), nummer(p, i + 1)]);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(286 30) scale(.8) translate(-286 -30)' }, w)),
    async spiele(erg) {
      const a = erg.antwort;
      if (!erg.richtig) {
        if (r.frage === 'gleich') return zeigeFalsch(neu, w, [a && form(a, MITTE, Y, gross, { dreh: r.dreh, klasse: 'umriss schlecht' })]);
        if (r.frage === 'finde') {
          // Die gewählte Form nimmt die losen Ecken: Eine Ecke zu viel ist ein roter Ring, übrige liegen rot daneben.
          fest.classList.add('versteckt');
          const ps = a ? ecken(a, 124, Y, 66, r.dreh) : [], uebrig = a ? Math.max(0, n - ps.length) : 0;
          return zeigeFalsch(neu, w, [a && form(a, 124, Y, 66, { dreh: r.dreh, klasse: 'umriss schlecht' }), ps.map((p, i) => (i < n ? [eckpunkt(p, ''), nummer(p, i + 1)] : svg('circle', { class: 'zuviel', cx: p[0], cy: p[1], r: 11 }))),
            Array.from({ length: uebrig }, (_, i) => svg('circle', { class: 'zuviel', cx: 236 + (i % 2) * 32, cy: Y - 32 + Math.floor(i / 2) * 32, r: 11 }))]);
        }
        if (r.frage === 'bauen') {
          // Die gewählte Form wird aus den Stäben gebaut: Was fehlt, ist rot gestrichelt. Was übrig ist, liegt rot daneben.
          fest.classList.add('versteckt');
          const s = a ? seiten(ecken(a, 130, Y, 66)) : [], uebrig = Math.max(0, n - s.length);
          return zeigeFalsch(neu, w, [a === '●' && form(a, 130, Y, 66, { klasse: 'umriss schlecht' }), s.map(([p, q], i) => stab(p, q, i < n ? '' : 'fehlt')),
            Array.from({ length: uebrig }, (_, i) => stab([232 + i * 14, Y + 34], [244 + i * 14, Y - 34], 'zuviel'))]);
        }
        // Zu wenige gezählt: Ecken ohne Nummer wurden vergessen. Zu viele: nur die Ecken, ohne Nummern, und was es nicht gibt.
        return zeigeFalsch(neu, w, a < n ? [gezaehlt(a, ''), alle.slice(a).map((p) => svg('circle', { class: 'zuviel', cx: p[0], cy: p[1], r: 11 }))]
          : [alle.map((p) => eckpunkt(p, '')), zuViel(a - n, MITTE, 30)]);
      }
      if (r.frage === 'gleich') neu.replaceChildren(form(r.form, MITTE, Y, gross + 9, { dreh: r.dreh, klasse: 'umriss gut' }));
      else if (r.frage === 'bauen') {
        fest.classList.add('versteckt');
        const ps = ecken(r.form, MITTE, Y, gross);
        neu.replaceChildren(...seiten(ps).map(([p, q]) => stab(p, q, 'gut')), ...ps.map((p) => svg('circle', { class: 'gelenk', cx: p[0], cy: p[1], r: 6 })));
      } else if (r.frage === 'finde') {
        fest.classList.add('versteckt');
        neu.replaceChildren(form(r.form, MITTE, Y, gross, { dreh: r.dreh }), ...gezaehlt(n, 'gut'));
      } else neu.replaceChildren(...gezaehlt(n, 'gut'));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); fest.classList.remove('versteckt'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Ecken geben, nehmen und drehen ----------
const NACH_ECKEN = { 0: '●', 3: '▲', 4: '■', 5: '⬟', 6: '⬢' };
const drehBild = () => svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d: 'M19 12a7 7 0 1 1-3-5.7M16.5 2v5h-5', fill: 'none', stroke: '#1f2a24', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
const eckKnopf = (schritt) => svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' }, svg('path', { class: 'eckwinkel duenn', d: 'M19 5L6 18H21' }), svg('circle', { class: 'eckpunkt', cx: 6, cy: 18, r: 4 }),
  svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(286, 30), anzahl = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['ecken', -1, '∠−'], ['ecken', 1, '∠+'], ['dreh', 1, '↻']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, was === 'dreh' ? drehBild() : eckKnopf(schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    const f = NACH_ECKEN[lage.ecken];
    bild.replaceChildren(form(f, MITTE, Y, 80, { dreh: lage.dreh }), ...ecken(f, MITTE, Y, 80, lage.dreh).flatMap((p, i) => [eckpunkt(p, ''), nummer(p, i + 1)]));
    anzahl.textContent = String(lage.ecken);
    for (const x of regler) x.knopf.disabled = x.was === 'ecken' && aendere(lage, 'ecken', x.schritt).ecken === lage.ecken;
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    // Zu entdecken: jede andere Form einmal, und das Drehen, das die Zahl der Ecken nicht ändert
    const k = was === 'dreh' ? 'dreh' : lage.ecken === ANFANG.ecken ? null : `e${lage.ecken}`;
    if (k && !gesehen.has(k)) {
      gesehen.add(k);
      bewege(w, 'hopp');
      ziel.setze(gesehen.size);
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
      // Fehlt nur noch das Drehen, lockt sein Knopf
      else if (gesehen.size === STUFEN.length - 1 && !gesehen.has('dreh')) regler.at(2).knopf.classList.add('puls');
    }
    if (was === 'dreh') regler.at(2).knopf.classList.remove('puls');
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, anzahl, ECKE()),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: 'translate(286 30) scale(.8) translate(-286 -30)' }, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('ecken', 1));
  }
}

// Auf den Knöpfen liegt die Form anders da als in der Frage und ist kleiner: Größe und Lage zählen nicht.
const amKnopf = (n, r) => formBild(n, r.frage === 'gleich' ? r.dreh + DREHUNG_AM_KNOPF : r.frage === 'finde' ? r.dreh : 0, r.frage === 'bauen' ? 20 : 16);
export const ort = {
  id: 'formen', logik, ziffern: 2, zeigeSpielen, bild: formenBild, knopf: amKnopf,
  stueck: (t) => (t.form ? formBild(t.form, t.dreh) : t.ding === 'ecke' ? ECKE() : STAB()), feldbild: (n, r) => (ECKEN[n] !== undefined ? amKnopf(n, r) : null),
};
