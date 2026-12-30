// Forest of Numbers, Ort „Körper und Netze“ (Entscheidung 78): seine Bilder und sein freies Spiel.
// Bild 1 ist der Körper mit seinen verdeckten Kanten, Bild 2 sein Netz. Die Zeichnungen stehen in app/koerper.mjs.
// Was ein Rätsel ist, steht in src/orte/koerper.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch, zuViel } from '../basis.mjs';
import { formBild } from '../formen.mjs';
import { koerper, netz, koerperKlein, netzKlein } from '../koerper.mjs';
import * as logik from '../../src/orte/koerper.mjs';

const { KOERPER, TEILE, ANFANG, WERTE_FUER_WEITER, aendere, zaehlt } = logik;
const SICHT = '0 0 320 240', MITTE = 160, Y = 130;
const kleinesWesen = (w) => svg('g', { transform: 'translate(290 28) scale(.8) translate(-290 -28)' }, w);

function koerperBild(r) {
  const neu = svg('g'), w = wesen(290, 28), zumNetz = r.frage === 'netz';
  const fest = svg('g', {}, r.bild === 'netz' ? netz(r.k, MITTE, Y, 100) : koerper(r.k, MITTE, Y, 88));
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, fest, neu), kleinesWesen(w)),
    async spiele(erg) {
      const a = erg.antwort;
      fest.classList.add('versteckt');
      if (r.frage === 'teile') {
        // Der Körper klappt auf, die Flächen bekommen Nummern, so weit die Antwort reicht. Was vergessen wurde, ist rot
        // gestrichelt. Was es nicht gibt, steht als leere Kästchen darüber, dann ohne Nummern.
        const [n, form] = TEILE[r.k][r.i], gefragt = (f) => f === form;
        const teile = netz(r.k, MITTE, Y, 100, { klasse: (f, nr) => (!gefragt(f) ? 'form blass' : erg.richtig ? 'form gutform' : nr > a ? 'umriss schlecht' : 'form gezaehlt'), text: (f, nr) => (gefragt(f) && nr <= a && a <= n ? nr : null) });
        if (!erg.richtig) return zeigeFalsch(neu, w, [teile, zuViel(a - n, MITTE, 14)]);
        neu.replaceChildren(...teile);
      } else {
        // Links die Frage. Rechts, was gewählt wurde, und darunter, wozu es gehört: Das falsche Netz ergibt einen anderen
        // Körper.
        const frage = zumNetz ? koerper(r.k, 82, Y, 62) : netz(r.k, 80, Y, 62);
        const gewaehlt = zumNetz ? [netz(a ?? r.k, 216, 88, 48), koerper(a ?? r.k, 216, 190, 36)] : [koerper(a ?? r.k, 216, 84, 46), netz(a ?? r.k, 216, 188, 42)];
        if (!erg.richtig) return zeigeFalsch(neu, w, [frage, gewaehlt, svg('rect', { class: 'rahmenrot', x: 160, y: 28, width: 112, height: 208, rx: 12 })]);
        neu.replaceChildren(...frage, ...(zumNetz ? netz(r.k, 230, Y, 68) : koerper(r.k, 230, Y, 60)), svg('rect', { class: 'rahmengut', x: 154, y: 50, width: 152, height: 160, rx: 12 }));
      }
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); fest.classList.remove('versteckt'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Körper ansehen, auf- und zuklappen ----------
const pfeil = (schritt) => svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { class: 'pfeil dick', d: schritt < 0 ? 'M15 4L7 12L15 20' : 'M9 4L17 12L9 20' }));
const klappBild = () => svg('svg', { viewBox: '0 0 48 48', 'aria-hidden': 'true' }, netz('6■', 24, 24, 21));

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(290, 28), zahlen = el('div', { class: 'zaehler rechnung kommazeile koerperzeile' });
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['nr', -1, '‹'], ['auf', 0, '⇅'], ['nr', 1, '›']].map(([was, schritt, name]) => el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, was === 'auf' ? klappBild() : pfeil(schritt)));
  const [, klapp, naechster] = regler;
  function male() {
    const k = KOERPER[lage.nr];
    bild.replaceChildren(...(lage.auf ? netz(k, MITTE, Y, 100, { text: (f, nr) => nr }) : koerper(k, MITTE, Y, 88)));
    zahlen.replaceChildren(...TEILE[k].flatMap(([n, form], i) => [i > 0 && el('span', {}, '+'), el('b', {}, String(n)), form === '◗' ? netzTeil() : formBild(form)]).filter(Boolean));
  }
  function tipp(was, schritt) {
    if (!getippt) getippt = true;
    lage = aendere(lage, was, schritt);
    male();
    if (zaehlt(lage) && !gesehen.has(lage.nr)) {
      gesehen.add(lage.nr);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
    // Es lockt, was als Nächstes etwas Neues zeigt: aufklappen oder der nächste Körper
    const reicht = gesehen.size >= WERTE_FUER_WEITER, neu = gesehen.has(lage.nr);
    klapp.classList.toggle('puls', !reicht && !neu); naechster.classList.toggle('puls', !reicht && neu);
  }
  klapp.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    zahlen, el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, kleinesWesen(w))),
    el('div', { class: 'regler' }, regler), el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(klapp)).then((da) => da && meiner === laufNr() && !getippt && tipp('auf', 0));
  }
}
// Der Mantel des Kegels als kleines Bild
const netzTeil = () => svg('svg', { viewBox: '0 0 48 48', class: 'sinnbild', 'aria-hidden': 'true' }, svg('path', { class: 'form gelb', d: 'M24 4L42 30A24 24 0 0 1 6 30Z' }));

const wahlBild = (k, r) => (r.frage === 'netz' ? netzKlein(k) : koerperKlein(k));
export const ort = {
  id: 'koerper', logik, ziffern: 1, zeigeSpielen, bild: koerperBild, knopf: wahlBild,
  stueck: (t) => (t.koerper ? koerperKlein(t.koerper) : t.netz ? netzKlein(t.netz) : formBild(t.form)), feldbild: (k, r) => (r.frage !== 'teile' && TEILE[k] ? wahlBild(k, r) : null),
};
