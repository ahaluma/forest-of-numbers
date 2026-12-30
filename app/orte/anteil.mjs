// Forest of Numbers, Ort „Bruchteil einer Menge“ (Entscheidung 71): seine Bilder und sein freies Spiel.
// Bild 1 ist die Menge als Punkte, in gleiche Teile geteilt, die gefragten Teile sind blau. Bild 2 ist ein Streifen
// aus denselben Teilen ohne Punkte, darüber eine Klammer mit der ganzen Menge.
// Was ein Rätsel ist, steht in src/orte/anteil.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import { bruchBild, vonPfeil } from '../formen.mjs';
import * as logik from '../../src/orte/anteil.mjs';

const { ANFANG, WERTE_FUER_WEITER, MENGE, aendere, bruch, zaehlt, menge } = logik;
const SICHT = '40 8 240 236', MITTE = 160, X0 = 52, BREIT = 216;

// ---------- Die Menge als Punkte in gleichen Teilen ----------
const OBEN = 82, HOCH = 116, R = 8.5, SCHRITT = 19;
const fach = (n, i, klasse, hoch = HOCH) => svg('rect', { class: klasse, x: X0 + (i * BREIT) / n + 2, y: OBEN, width: BREIT / n - 4, height: hoch, rx: 8 });
// Wo der k-te Punkt im Teil i liegt. In breiten Teilen liegen drei Punkte nebeneinander, sonst zwei.
const jeReihe = (n) => (n <= 3 ? 3 : n === 6 ? 1 : 2);
function platz(n, i, k) {
  const s = jeReihe(n), mitte = X0 + ((i + 0.5) * BREIT) / n;
  return { x: mitte + ((k % s) - (s - 1) / 2) * SCHRITT, y: OBEN + 17 + Math.floor(k / s) * (SCHRITT + 1) };
}
const punkt = (n, i, k, klasse) => { const p = platz(n, i, k); return svg('circle', { class: `punkt ${klasse}`, cx: p.x, cy: p.y, r: R }); };
const ziffer = (n, i, k, text, klasse) => { const p = platz(n, i, k); return svg('text', { class: `teilnummer klein ${klasse}`, x: p.x, y: p.y + 4 }, String(text)); };
const fuelleFach = (n, i, wie, klasse) => Array.from({ length: wie }, (_, k) => punkt(n, i, k, klasse));
// Sind alle Teile gefüllt, sind sie so hoch wie ihre Punkte.
const faecher = (r) => Array.from({ length: r.n }, (_, i) => [fach(r.n, i, i < r.z ? 'teil blau' : 'teil frei', Math.ceil(r.q / jeReihe(r.n)) * (SCHRITT + 1) + 14), fuelleFach(r.n, i, r.q, i < r.z ? 'da' : 'leise')]);

function punkteBild(r) {
  const w = wesen(MITTE, 38), neu = svg('g'), ganz = r.frage === 'ganz', L = r.z * r.q;
  // Rückwärts: Nur der erste Teil ist bekannt, die anderen sehen aus wie das Feld in der Rechnung.
  const offen = svg('g', {}, ganz && Array.from({ length: r.n - 1 }, (_, i) => fach(r.n, i + 1, 'luecke')));
  const fest = ganz ? [fach(r.n, 0, 'teil blau'), fuelleFach(r.n, 0, r.q, 'da'), offen] : faecher(r);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, fest, neu), w),
    async spiele(erg) {
      const a = erg.antwort;
      if (ganz) offen.classList.add('versteckt');
      if (!erg.richtig && ganz) {
        // Was über den ersten Teil hinausgeht, wird auf die anderen Teile verteilt: Sie sind nicht so voll wie der erste.
        const rest = Math.max(0, a - r.q), je = (i) => Math.min(r.n > 3 ? 10 : 15, Math.floor(rest / (r.n - 1)) + (i < rest % (r.n - 1) ? 1 : 0));
        return zeigeFalsch(neu, w, Array.from({ length: r.n - 1 }, (_, i) => [fach(r.n, i + 1, 'teil loch'), fuelleFach(r.n, i + 1, je(i), 'falschpunkt')]).flat(2));
      }
      if (!erg.richtig) {
        // So viele Punkte abzählen, wie die Antwort sagt: Blaue bleiben übrig, oder es geht in die anderen Teile hinein.
        const viele = Math.min(a, menge(r)), wo = (k) => [r.n, Math.floor(k / r.q), k % r.q];
        // Mehr Punkte, als es gibt, liegen unter den Teilen.
        const extra = Array.from({ length: Math.min(a - viele, 12) }, (_, k) => svg('circle', { class: 'punkt falschpunkt', cx: X0 + 9 + k * 18, cy: 212, r: 7 }));
        return zeigeFalsch(neu, w, [...Array.from({ length: viele }, (_, k) => [punkt(...wo(k), 'falschpunkt'), ziffer(...wo(k), k + 1, 'hell')]).flat(), ...extra]);
      }
      if (ganz) neu.replaceChildren(...Array.from({ length: r.n - 1 }, (_, i) => [fach(r.n, i + 1, 'teil frei'), fuelleFach(r.n, i + 1, r.q, 'leise')]).flat(2));
      neu.append(...Array.from({ length: ganz ? menge(r) : L }, (_, k) => ziffer(r.n, Math.floor(k / r.q), k % r.q, k + 1, k < L ? 'hell' : '')));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); offen.classList.remove('versteckt'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Streifen mit der Klammer ----------
const YS = 124, HS = 44;
// Eine Klammer von x1 bis x2. hoch: -1 über dem Streifen, 1 darunter.
const klammer = (x1, x2, y, hoch, klasse) => svg('path', { class: klasse, d: `M${x1} ${y}v${hoch * 9}H${x2}v${-hoch * 9}` });

function streifenBild(r) {
  const w = wesen(MITTE, 38), neu = svg('g'), ganz = r.frage === 'ganz', b = BREIT / r.n, L = r.z * r.q, x = (teile) => X0 + teile * b;
  const oben = YS - 6, unten = YS + HS + 6;
  const zahl = (wo, y, text, klasse = '') => svg('text', { class: `marke gross ${klasse}`, x: wo, y }, String(text));
  const feld = (wo, y) => svg('rect', { class: 'luecke', x: wo - 17, y: y - 21, width: 34, height: 26, rx: 6 });
  const offen = ganz ? feld(MITTE, oben - 16) : feld(x(r.z / 2), unten + 34);
  const fest = [Array.from({ length: r.n }, (_, i) => svg('rect', { class: `teil ${i < r.z ? 'voll' : 'frei'}`, x: x(i) + 1.5, y: YS, width: b - 3, height: HS, rx: 6 })),
    klammer(x(0) + 2, x(r.n) - 2, oben, -1, 'gruppenklammer'), klammer(x(0) + 2, x(r.z) - 2, unten, 1, 'gruppenklammer'),
    offen,
    ganz ? zahl(x(r.z / 2), unten + 34, L, 'start') : zahl(MITTE, oben - 16, menge(r))];
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, fest, neu), w),
    async spiele(erg) {
      if (!erg.richtig) {
        // Eine rote Klammer ist so lang wie die Antwort. Sie endet nicht dort, wo die blauen Teile oder der Streifen enden.
        const xa = Math.min(x(erg.antwort / r.q), X0 + BREIT + 11), y = ganz ? oben - 8 : unten + 8;
        return zeigeFalsch(neu, w, [svg('line', { class: 'antwortlinie schlecht', x1: X0, x2: Math.max(xa, X0 + 3), y1: y, y2: y }), svg('line', { class: 'zeiger schlecht', x1: xa, x2: xa, y1: YS - 9, y2: YS + HS + 9 })]);
      }
      // Jeder Teil zeigt, wie viel in ihm ist.
      neu.replaceChildren(...Array.from({ length: ganz ? r.n : r.z }, (_, i) => svg('text', { class: `teilnummer ${i < r.z ? 'hell' : ''}`, x: x(i + 0.5), y: YS + HS / 2 + 6 }, String(r.q))),
        ganz ? zahl(MITTE, oben - 16, menge(r), 'gut') : zahl(x(r.z / 2), unten + 34, L, 'gut'));
      offen.classList.add('versteckt');
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); offen.classList.remove('versteckt'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: zwölf Punkte teilen und färben ----------
// Die Zeichen auf den Knöpfen: ein Streifen mit Schnitten (in mehr Teile teilen) oder ein blaues Teil (eines mehr färben)
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    svg('rect', { class: was === 'z' ? 'teil voll' : 'teil frei', x: was === 'z' ? 7 : 2, y: 5, width: was === 'z' ? 11 : 21, height: 14, rx: 3 }),
    was === 'teiler' && [9, 16].map((x) => svg('line', { class: 'teilung', x1: x, x2: x, y1: 3, y2: 21 })),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 38);
  const oben = el('b', {}, ''), unten = el('b', {}, ''), ergebnis = el('b', { class: 'gesamt unten' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['teiler', -1, '✂−'], ['teiler', 1, '✂+'], ['z', -1, '▭−'], ['z', 1, '▭+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    const b = bruch(lage);
    bild.replaceChildren(...faecher(b).flat(2));
    oben.textContent = String(b.z); unten.textContent = String(b.n); ergebnis.textContent = String(b.z * b.q);
    for (const x of regler) x.knopf.disabled = aendere(lage, x.was, x.schritt) === lage;
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const k = `${lage.teiler}|${lage.z}`;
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
    el('div', { class: 'zaehler rechnung' }, el('b', {}, String(MENGE)), vonPfeil(el('span', { class: 'bruch' }, oben, el('i', { class: 'bruchstrich' }), unten)), ergebnis),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('teiler', 1));
  }
}

export const ort = { id: 'anteil', logik, ziffern: 2, zeigeSpielen, bild: (r) => (r.bild === 'punkte' ? punkteBild(r) : streifenBild(r)), knopf: () => null, stueck: (t) => vonPfeil(bruchBild(...t.von)) };
