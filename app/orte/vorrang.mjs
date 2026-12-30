// Forest of Numbers, Ort „Punkt vor Strich“ (Entscheidung 75): seine Bilder und sein freies Spiel.
// Bild 1: Was malgenommen wird, liegt als Reihen in Kästen. Einzelne Punkte sind gelb. Bei minus sind die Reihen
// gestrichelt, die weggehen. Mit Klammer werden auch die gelben zu ganzen Reihen.
// Bild 2 sind Sprünge am Zahlenstrahl: ein gelber für die einzelne Zahl, gleiche blaue für die Reihen.
// Was ein Rätsel ist, steht in src/orte/vorrang.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import { achse } from '../strahl.mjs';
import * as logik from '../../src/orte/vorrang.mjs';

const { ANFANG, REIHE, WERTE_FUER_WEITER, aendere, rechnung, zaehlt, loesung } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// ---------- Einzelne Punkte und Reihen ----------
const SX = 22, SY = 27, R = 8, Y0 = 72;
// Jeder Punkt der Rechnung: { x, y, art }, in der Reihenfolge, in der das Bild sie zählt. Dazu die Kästen der Reihen.
// art: 'da' (blau), 'gelbpunkt' oder 'weg' (geht bei minus weg).
function lege(r) {
  const punkte = [], kaesten = [], breit = (n) => n * SX;
  const reihe = (x, i, n, art) => { for (let k = 0; k < n; k++) punkte.push({ x: x + (k + 0.5) * SX, y: Y0 + i * SY, art }); };
  const kasten = (x, i, n, klasse) => kaesten.push({ x: x + 1, y: Y0 + i * SY - 12, breit: breit(n) - 2, klasse });
  if (r.form === 'klammer') {
    const x = MITTE - breit(r.c) / 2;
    for (let i = 0; i < r.a + r.b; i++) { kasten(x, i, r.c, i < r.a ? 'teil gelb' : 'teil blau'); reihe(x, i, r.c, i < r.a ? 'gelbpunkt' : 'da'); }
  } else if (r.form === 'minus') {
    // Die ganze Menge in Reihen derselben Länge. Die letzten b · c Punkte gehen weg: Sie liegen in ganzen Reihen unten.
    const x = MITTE - breit(r.c) / 2, bleibt = loesung(r), oben = Math.ceil(bleibt / r.c);
    for (let k = 0; k < bleibt; k++) punkte.push({ x: x + ((k % r.c) + 0.5) * SX, y: Y0 + Math.floor(k / r.c) * SY, art: 'da' });
    for (let i = 0; i < r.b; i++) { kasten(x, oben + i, r.c, 'teil weg'); reihe(x, oben + i, r.c, 'weg'); }
  } else {
    // Einzelne Punkte stehen untereinander, bei 2 + 3 × 4 links, bei 3 × 4 + 2 rechts von den Reihen.
    const luecke = 26, alles = SX + luecke + breit(r.c), links = MITTE - alles / 2, vorn = r.form === 'plus';
    const einzeln = () => { for (let i = 0; i < r.a; i++) punkte.push({ x: (vorn ? links : links + alles - SX) + SX / 2, y: Y0 + i * SY, art: 'gelbpunkt' }); };
    const x = vorn ? links + SX + luecke : links;
    if (vorn) einzeln();
    for (let i = 0; i < r.b; i++) { kasten(x, i, r.c, 'teil blau'); reihe(x, i, r.c, 'da'); }
    if (!vorn) einzeln();
  }
  return { punkte, kaesten };
}
const kreis = (p, klasse) => svg('circle', { class: `punkt ${klasse}`, cx: p.x, cy: p.y, r: R });
const zeichne = ({ punkte, kaesten }) => [kaesten.map((k) => svg('rect', { class: k.klasse, x: k.x, y: k.y, width: k.breit, height: 24, rx: 8 })), punkte.map((p) => kreis(p, p.art === 'weg' ? 'hohl' : p.art))];

function punkteBild(r) {
  const w = wesen(MITTE, 34), neu = svg('g'), l = lege(r), zaehlen = l.punkte.filter((p) => p.art !== 'weg');
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, zeichne(l), neu), w),
    async spiele(erg) {
      if (!erg.richtig) {
        // So viele Punkte werden rot, wie die Antwort sagt: Es bleiben welche übrig, oder es fehlen welche.
        const da = l.punkte.slice(0, erg.antwort), fehlt = Math.min(20, erg.antwort - da.length);
        return zeigeFalsch(neu, w, [da.map((p) => kreis(p, 'falschpunkt')), Array.from({ length: Math.max(0, fehlt) }, (_, k) => svg('circle', { class: 'punkt fehlpunkt', cx: 55 + k * 11, cy: 236, r: 4 }))]);
      }
      // Bei einer Reihe zählt der letzte Punkt mit: 2, dann 6, 10, 14.
      neu.replaceChildren(...zaehlen.map((p, i) => svg('text', { class: `teilnummer klein${p.art === 'da' ? ' hell' : ''}`, x: p.x, y: p.y + 4 }, String(i + 1))));
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Sprünge am Zahlenstrahl ----------
function strahlBild(r) {
  const Y = 160, L = loesung(r), s = achse(Math.max(r.a, L), Y), w = wesen(MITTE, 34), neu = svg('g'), hoch = Math.min(26, 10 + r.c * 2);
  // Die Sprünge als [von, bis, Klasse]
  const spruenge = [], mal = (von, wie, richtung, klasse) => { for (let i = 0; i < wie; i++) spruenge.push([von + richtung * i * r.c, von + richtung * (i + 1) * r.c, klasse]); };
  if (r.form === 'plus') { spruenge.push([0, r.a, 'gelbsprung']); mal(r.a, r.b, 1, ''); }
  if (r.form === 'hinten') { mal(0, r.b, 1, ''); spruenge.push([r.b * r.c, L, 'gelbsprung']); }
  if (r.form === 'klammer') { mal(0, r.a, 1, 'gelbsprung'); mal(r.a * r.c, r.b, 1, ''); }
  if (r.form === 'minus') mal(r.a, r.b, -1, '');
  const fest = [s.teile, spruenge.map(([von, bis, klasse]) => s.bogen(von, bis, Math.abs(bis - von) === r.c ? hoch : 14, klasse)),
    r.form === 'minus' && [svg('circle', { class: 'landung klein', cx: s.x(r.a), cy: Y, r: 4 }), svg('text', { class: 'marke start umrandet', x: s.x(r.a), y: Y + 45 }, String(r.a))],
    svg('circle', { class: 'wegpunkt', cx: s.x(L), cy: Y, r: 5.5 })];
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, fest, neu), w),
    async spiele(erg) {
      if (!erg.richtig) return zeigeFalsch(neu, w, [s.zeiger(erg.antwort)]);
      // Über jedem Sprung steht, wie weit er geht, unter dem Ziel das Ergebnis.
      neu.replaceChildren(...spruenge.map(([von, bis, klasse]) => svg('text', { class: `marke klein fett ${klasse ? 'gelbzahl' : 'blauzahl'}`, x: (s.x(von) + s.x(bis)) / 2, y: Y - 14 - (Math.abs(bis - von) === r.c ? hoch : 14) }, String(Math.abs(bis - von)))),
        svg('text', { class: 'marke gut umrandet', x: s.x(L), y: Y + (r.form === 'minus' ? 45 : 45) }, String(L)));
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: einzelne Punkte und Reihen dazulegen ----------
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'a' ? svg('circle', { class: 'punkt gelbpunkt', cx: 13, cy: 12, r: 6 }) : [svg('rect', { class: 'teil blau', x: 1, y: 6, width: 24, height: 12, rx: 5 }), [6, 13, 20].map((x) => svg('circle', { class: 'punkt da', cx: x, cy: 12, r: 2.8 }))],
    svg('line', { class: 'vorzeichen', x1: 29, x2: 41, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 35, x2: 35, y1: 6, y2: 18 }));
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 34);
  const a = el('b', { class: 'gelbzahl' }, ''), b = el('b', { class: 'blauzahl' }, ''), l = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['a', -1, '🟡−'], ['a', 1, '🟡+'], ['b', -1, '🔵−'], ['b', 1, '🔵+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(3).knopf;
  function male() {
    const r = rechnung(lage);
    bild.replaceChildren(...zeichne(lege(r)).flat(2));
    a.textContent = String(r.a); b.textContent = String(r.b); l.textContent = String(loesung(r));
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
    el('div', { class: 'zaehler rechnung kommazeile' }, a, el('span', {}, '+'), b, el('span', {}, '×'), el('b', { class: 'blauzahl' }, String(REIHE)), el('span', {}, '='), l),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('b', 1));
  }
}

export const ort = { id: 'vorrang', logik, ziffern: 2, zeigeSpielen, bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : punkteBild(r)), knopf: () => null };
