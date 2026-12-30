// Forest of Numbers, Ort „Zufall“ (Entscheidung 83): seine Bilder und sein freies Spiel.
// Bild 1 ist ein Beutel mit blauen und gelben Kugeln. Bild 2 ist ein Glücksrad mit blauen und gelben Feldern.
// Was ein Rätsel ist, steht in src/orte/chance.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch, zuViel } from '../basis.mjs';
import { bruchBild, vonPfeil } from '../formen.mjs';
import * as logik from '../../src/orte/chance.mjs';

const { ANFANG, WERTE_FUER_WEITER, ZIEHEN, aendere, zaehlt, ziehe, alle, zuegeVon } = logik;
const SICHT = '0 0 320 240', MITTE = 160;
const kleinesWesen = (w) => svg('g', { transform: 'translate(290 28) scale(.8) translate(-290 -28)' }, w);
const FARBE = { blau: 'da', gelb: 'gelbpunkt' };

// ---------- Beutel und Glücksrad ----------
// Beide geben { teile, blau, gelb }: die Zeichnung und die Plätze der blauen und gelben Kugeln oder Felder.
function beutel({ blau, gelb }, cx, cy, z = 1) {
  const n = blau + gelb, je = n > 9 ? 4 : 3, reihen = Math.ceil(n / je), d = 31 * z;
  const platz = Array.from({ length: n }, (_, i) => { const reihe = Math.floor(i / je), hier = Math.min(je, n - reihe * je); return [cx + (i % je - (hier - 1) / 2) * d, cy + 10 * z + ((reihen - 1) / 2 - reihe) * d]; });
  return { teile: [svg('path', { class: 'beutel', d: `M${cx - 30 * z} ${cy - 74 * z}C${cx - 30 * z} ${cy - 52 * z} ${cx - 86 * z} ${cy - 40 * z} ${cx - 78 * z} ${cy + 28 * z}Q${cx - 72 * z} ${cy + 74 * z} ${cx} ${cy + 74 * z}Q${cx + 72 * z} ${cy + 74 * z} ${cx + 78 * z} ${cy + 28 * z}C${cx + 86 * z} ${cy - 40 * z} ${cx + 30 * z} ${cy - 52 * z} ${cx + 30 * z} ${cy - 74 * z}Z` }),
    svg('path', { class: 'schnur', d: `M${cx - 32 * z} ${cy - 60 * z}H${cx + 32 * z}` }), platz.map(([x, y], i) => svg('circle', { class: `punkt ${i < blau ? FARBE.blau : FARBE.gelb}`, cx: x, cy: y, r: 13 * z }))],
  blau: platz.slice(0, blau), gelb: platz.slice(blau) };
}
function rad({ blau, gelb }, cx, cy, z = 1) {
  const n = blau + gelb, R = 84 * z, aus = { teile: [], blau: [], gelb: [] }, p = (w, r) => [cx + r * Math.sin(w), cy - r * Math.cos(w)].map((v) => Number(v.toFixed(1)));
  for (let i = 0; i < n; i++) {
    // Blaue Felder gleichmäßig auf das Rad verteilt
    const farbe = Math.floor(((i + 1) * blau) / n) > Math.floor((i * blau) / n) ? 'blau' : 'gelb', w = (2 * Math.PI) / n;
    aus.teile.push(svg('path', { class: `radfeld ${farbe}`, d: `M${cx} ${cy}L${p(i * w, R).join(' ')}A${R} ${R} 0 0 1 ${p((i + 1) * w, R).join(' ')}Z` }));
    aus[farbe].push(p((i + 0.5) * w, R * 0.72));
  }
  aus.teile.push(svg('circle', { class: 'drehmitte', cx, cy, r: 6 * z }), svg('path', { class: 'radzeiger', d: `M${cx - 9} ${cy - R - 14}H${cx + 9}L${cx} ${cy - R + 4}Z` }));
  return aus;
}
const ring = ([x, y], klasse) => svg('circle', { class: `chancenring ${klasse}`, cx: x, cy: y, r: 14 });
const nummer = ([x, y], n) => svg('text', { class: 'marke umrandet kugelzahl', x, y: y + 5 }, String(n));
// Ein Balken, von 0 bis 1: So viel davon ist gefärbt.
const balken = (y, anteil, klasse, breit = 240) => [svg('rect', { class: 'balkenrest', x: MITTE - breit / 2, y, width: breit, height: 18, rx: 3 }), svg('rect', { class: `balkenteil ${klasse}`, x: MITTE - breit / 2, y, width: Math.max(0, Math.min(1, anteil)) * breit, height: 18, rx: 3 })];

function chanceBild(r) {
  const neu = svg('g'), w = wesen(290, 28), oft = r.frage === 'oft', zeichne = r.bild === 'rad' ? rad : beutel, bild = zeichne(r, MITTE, 132), n = alle(r), jede = [...bild.blau, ...bild.gelb];
  const fest = svg('g', {}, bild.teile);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, fest, neu), kleinesWesen(w)),
    async spiele(erg) {
      const a = erg.antwort;
      if (oft) {
        fest.classList.add('versteckt');
        const klein = zeichne(r, erg.richtig ? 60 : MITTE, erg.richtig ? 130 : 82, erg.richtig ? 0.6 : 0.7).teile;
        // Falsch: Der obere Balken zeigt, wie viel im Beutel blau ist, der untere, wie viel die Antwort wäre. Sie passen
        // nicht zusammen.
        if (!erg.richtig) return zeigeFalsch(neu, w, [klein, balken(158, r.blau / n, 'blau'), balken(190, a / zuegeVon(r), 'schlecht')].flat(Infinity));
        // Richtig: Jede Reihe ist einmal der ganze Beutel. In jeder sind gleich viele blaue.
        const d = Math.min(24, 190 / n), y0 = 134 - ((r.mal - 1) * 25) / 2;
        neu.replaceChildren(...[klein, Array.from({ length: r.mal }, (_, j) => Array.from({ length: n }, (_, i) => svg('circle', { class: `punkt ${i < r.blau ? 'gutpunkt' : 'gelbpunkt'}`, cx: 122 + i * d, cy: y0 + j * 25, r: d * 0.4 }))),
          svg('text', { class: 'marke gutzahl', x: 122 + ((n - 1) * d) / 2, y: 232 }, `${r.mal} × ${r.blau} = ${a}`)].flat(Infinity));
      } else if (!erg.richtig) {
        // Gezählt wird, was zur Antwort passt: Wer nur die gelben zählt, sieht die blauen rot gestrichelt.
        const gezaehlt = a === r.gelb ? bild.gelb : jede.slice(0, a), vergessen = (r.frage === 'alle' ? jede : bild.blau).filter((p) => !gezaehlt.includes(p));
        return zeigeFalsch(neu, w, [r.frage === 'alle' && a < n ? gezaehlt.map((p, i) => nummer(p, i + 1)) : r.frage === 'oben' ? gezaehlt.map((p) => ring(p, 'voll')) : null, vergessen.map((p) => ring(p, 'fehlt')), zuViel(a - n, 60, 14)].flat(Infinity));
      } else neu.replaceChildren(...(r.frage === 'alle' ? jede : bild.blau).flatMap((p, i) => [ring(p, 'gut'), nummer(p, i + 1)]));
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); fest.classList.remove('versteckt'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Kugeln in den Beutel legen und ziehen ----------
const kugel = (farbe) => svg('svg', { viewBox: '0 0 48 48', class: 'sinnbild kugelbild', 'aria-hidden': 'true' }, svg('circle', { class: `punkt ${FARBE[farbe]}`, cx: 24, cy: 24, r: 17 }));
const kugelPlus = (farbe) => svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' }, svg('circle', { class: `punkt ${FARBE[farbe]}`, cx: 13, cy: 12, r: 8 }), svg('path', { class: 'vorzeichen', d: 'M28 12H40M34 6V18' }));
const ziehBild = () => svg('svg', { viewBox: '0 0 70 24', 'aria-hidden': 'true' }, svg('path', { class: 'beutel duenn', d: 'M8 2C8 7 2 9 3 16Q4 22 13 22Q22 22 23 16C24 9 18 7 18 2Z' }), svg('path', { class: 'pfeil', d: 'M13 14V3M9 7L13 3L17 7' }), svg('text', { class: 'marke', x: 48, y: 17.5 }, String(ZIEHEN)));

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, zuletzt = [], gezogen = 0, getippt = false;
  const bild = svg('g'), w = wesen(290, 28);
  const oben = el('b', { class: 'blauzahl' }, ''), unten = el('b', {}, ''), treffer = el('b', { class: 'blauzahl' }, ''), zuege = el('b', {}, ''), ungefaehr = el('span', {}, '≈');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const mehr = ['blau', 'gelb'].map((farbe) => el('button', { class: 'neben', 'aria-label': farbe === 'blau' ? '●+' : '○+', onclick: () => tipp(farbe) }, kugelPlus(farbe)));
  const lockt = el('button', { class: 'neben ziehknopf', 'aria-label': `${ZIEHEN}×`, onclick: () => tipp('ziehen') }, ziehBild());
  function male() {
    const anteil = lage.blau / alle(lage);
    // Unter dem Beutel die letzten zehn Kugeln, dann zwei Balken: wie viel im Beutel blau ist, wie viel gezogen wurde
    bild.replaceChildren(...[beutel(lage, MITTE, 78, 0.85).teile, zuletzt.map((blau, i) => svg('circle', { class: `punkt ${blau ? FARBE.blau : FARBE.gelb}`, cx: MITTE + (i - 4.5) * 24, cy: 164, r: 9 })),
      balken(184, anteil, 'blau'), zaehlt(lage) && balken(208, lage.treffer / lage.zuege, 'hell')].flat(Infinity).filter(Boolean));
    oben.textContent = String(lage.blau); unten.textContent = String(alle(lage)); treffer.textContent = String(lage.treffer); zuege.textContent = String(lage.zuege);
    // Nach einem neuen Beutel ist noch nichts gezogen: Der zweite Bruch bleibt leer.
    for (const x of [ungefaehr, zuege.parentNode]) x?.classList.toggle('versteckt', !zaehlt(lage));
  }
  function tipp(was) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    if (was === 'ziehen') {
      ({ lage, zuletzt } = ziehe(lage, Math.random));
      gezogen += 1;
      bewege(w, 'hopp');
      ziel.setze(Math.min(gezogen, WERTE_FUER_WEITER));
      if (gezogen >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    } else { lage = aendere(lage, was); zuletzt = []; }
    male();
  }
  lockt.classList.add('puls');
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung kommazeile schmal chancenzeile' }, el('span', { class: 'bruch' }, oben, el('i', { class: 'bruchstrich' }), unten), ungefaehr, el('span', { class: 'bruch' }, treffer, el('i', { class: 'bruchstrich' }), zuege)),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, kleinesWesen(w))),
    el('div', { class: 'regler' }, mehr, lockt),
    el('div', { class: 'weiter' }, weiter));
  male();
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('ziehen'));
  }
}

export const ort = { id: 'chance', logik, ziffern: 2, zeilenart: 'chancen', zeigeSpielen, bild: chanceBild, knopf: () => null, stueck: (t) => (t.von ? vonPfeil(bruchBild(...t.von)) : kugel(t.kugel)) };
