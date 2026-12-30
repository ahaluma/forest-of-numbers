// Forest of Numbers, Ort „Durchschnitt“ (Entscheidung 76): seine Bilder und sein freies Spiel.
// Bild 1 sind Türme aus Bausteinen. Zum Ausgleichen wandern die Steine über der Linie in die Lücken darunter.
// Bild 2 sind dieselben Zahlen als Punkte am Zahlenstrahl: Der Durchschnitt liegt so, dass die Abstände nach links und
// nach rechts zusammen gleich lang sind.
// Was ein Rätsel ist, steht in src/orte/mittel.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import { achse } from '../strahl.mjs';
import * as logik from '../../src/orte/mittel.mjs';

const { ANFANG, SPIEL_MAX, WERTE_FUER_WEITER, aendere, schreibe, zaehlt, mittel, loesung } = logik;
const SICHT = '40 8 240 236', MITTE = 160, BODEN = 214, HOEHE = 156;

// ---------- Türme aus Bausteinen ----------
// max: die höchste Zahl im Bild, danach richtet sich, wie hoch ein Stein ist
function tuerme(anzahl, max) {
  const h = Math.min(17, HOEHE / max), b = 38, abstand = anzahl > 3 ? 50 : 60, x = (i) => MITTE + (i - (anzahl - 1) / 2) * abstand - b / 2, y = (n) => BODEN - n * h;
  const links = x(0) - 10, rechts = x(anzahl - 1) + b + 10;
  return { x, y, b, h, links, rechts,
    stein: (i, k, klasse) => svg('rect', { class: `baustein ${klasse}`, x: x(i), y: y(k + 1), width: b, height: h - 1, rx: 2 }),
    zahl: (i, text, klasse = '') => svg('text', { class: `marke ${klasse}`, x: x(i) + b / 2, y: BODEN + 19 }, String(text)),
    boden: () => svg('line', { class: 'strahl', x1: links, x2: rechts, y1: BODEN, y2: BODEN }),
    linie: (n, klasse) => svg('line', { class: klasse, x1: links, x2: rechts, y1: y(n), y2: y(n) }) };
}
const turm = (t, i, n, klasse) => Array.from({ length: n }, (_, k) => t.stein(i, k, klasse));

function turmBild(r) {
  const n = r.werte.length, t = tuerme(n, Math.max(...r.werte, 6)), fehlt = r.frage === 'fehlt', m = mittel(r), w = wesen(MITTE, 30);
  const neu = svg('g'), steine = svg('g');
  const bekannt = fehlt ? r.werte.slice(0, -1) : r.werte;
  const male = () => steine.replaceChildren(...bekannt.flatMap((x, i) => turm(t, i, x, 'blau')));
  male();
  // Fehlt ein Turm, ist sein Platz gestrichelt, und die Linie zeigt den Durchschnitt.
  const platz = svg('g', {}, fehlt && svg('rect', { class: 'luecke', x: t.x(n - 1), y: t.y(m), width: t.b, height: BODEN - t.y(m) - 1, rx: 4 }));
  const fest = [t.boden(), steine, bekannt.map((x, i) => t.zahl(i, x)), platz, fehlt && t.linie(m, 'messlinie')];
  // Ausgeglichen: unter der Linie voll, dazugekommene Steine gelb, darüber nur noch leere Umrisse
  const gleich = () => r.werte.flatMap((x, i) => [...Array.from({ length: m }, (_, k) => t.stein(i, k, k < x ? 'blau' : 'gelbstein')), ...Array.from({ length: Math.max(0, x - m) }, (_, k) => t.stein(i, m + k, 'leerstein'))]);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, fest, neu), w),
    async spiele(erg) {
      platz.classList.add('versteckt');
      if (!erg.richtig) {
        const a = Math.min(erg.antwort, Math.floor(HOEHE / t.h) + 1);
        // Der fehlende Turm wird in Rot so hoch wie die Antwort.
        if (fehlt) return zeigeFalsch(neu, w, turm(t, n - 1, a, 'rot'));
        // Eine rote Linie liegt so hoch wie die Antwort. Was darüber ist, füllt die Lücken darunter nicht genau.
        return zeigeFalsch(neu, w, [r.werte.map((x, i) => (x > a ? Array.from({ length: x - a }, (_, k) => t.stein(i, a + k, 'rot')) : Array.from({ length: Math.min(a, 14) - x }, (_, k) => t.stein(i, x + k, 'loch')))), t.linie(a, 'antwortlinie schlecht')]);
      }
      if (fehlt) {
        neu.replaceChildren(...turm(t, n - 1, loesung(r), 'gruen'), t.zahl(n - 1, loesung(r), 'gut'), t.linie(m, 'messlinie'));
        await warte(900);
      }
      steine.replaceChildren(...gleich());
      neu.replaceChildren(t.linie(m, 'antwortlinie gut'), svg('text', { class: 'marke gut umrandet', x: t.rechts + 10, y: t.y(m) + 5 }, String(m)), ...(fehlt ? [t.zahl(n - 1, loesung(r), 'gut')] : []));
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); platz.classList.remove('versteckt'); male(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Punkte am Zahlenstrahl ----------
function strahlBild(r) {
  const Y = 150, m = mittel(r), s = achse(Math.max(...r.werte), Y), w = wesen(MITTE, 30), neu = svg('g');
  // Jeder Punkt trägt seine Zahl. Liegen zwei zu nah beieinander oder gleich, steht einer höher.
  const ebenen = [];
  for (const x of [...r.werte].sort((p, q) => p - q)) { let e = 0; while (ebenen.some((o) => o.e === e && s.x(x) - s.x(o.x) < 21)) e += 1; ebenen.push({ x, e }); }
  const punkte = ebenen.map(({ x, e }) => [e > 0 && svg('line', { class: 'faden', x1: s.x(x), x2: s.x(x), y1: Y, y2: Y - 20 - 21 * e }), svg('circle', { class: 'punkt da', cx: s.x(x), cy: Y - 20 - 21 * e, r: 10 }), svg('text', { class: 'teilnummer klein hell', x: s.x(x), y: Y - 16 - 21 * e }, String(x))]);
  const dreieck = (n, klasse) => svg('path', { class: klasse, d: `M${s.x(n)} ${Y + 32}l10 17h-20Z` });
  // Die Abstände zu einer Stelle, jeder in seiner eigenen Zeile: links gelb, rechts blau
  const abstaende = (n) => r.werte.filter((x) => x !== n).map((x, i) => svg('line', { class: `abstand ${x < n ? 'links' : 'rechts'}`, x1: s.x(x), x2: s.x(n), y1: Y + 58 + i * 9, y2: Y + 58 + i * 9 }));
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, s.teile, punkte.map((p) => p[0]), punkte.map((p) => p.slice(1)), neu), w),
    async spiele(erg) {
      // Die Stütze unter der Antwort: Bei einer falschen sind die Abstände auf einer Seite länger.
      if (!erg.richtig) { const a = Math.min(erg.antwort, s.ende); return zeigeFalsch(neu, w, [dreieck(a, 'stuetze schlecht'), abstaende(a)]); }
      neu.replaceChildren(dreieck(m, 'stuetze gut'), ...abstaende(m), svg('text', { class: 'marke gut', x: s.x(m) + 20, y: Y + 47 }, String(m)));
      bewege(w, 'hopp');
      await warte(1500);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: zwei Türme und ihre Mitte ----------
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    svg('rect', { class: was === 'a' ? 'baustein blau' : 'baustein gelbstein', x: 3, y: 7, width: 19, height: 10, rx: 2 }),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 30), t = tuerme(2, SPIEL_MAX);
  const a = el('b', { class: 'blauzahl' }, ''), b = el('b', { class: 'gelbzahl' }, ''), m = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['a', -1, '🔵−'], ['a', 1, '🔵+'], ['b', -1, '🟡−'], ['b', 1, '🟡+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: 'neben', 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    bild.replaceChildren(t.boden(), ...turm(t, 0, lage.a, 'blau'), ...turm(t, 1, lage.b, 'gelbstein'), t.zahl(0, lage.a), t.zahl(1, lage.b), t.linie((lage.a + lage.b) / 2, 'antwortlinie gut'));
    a.textContent = `(${lage.a}`; b.textContent = `${lage.b})`; m.textContent = schreibe(lage);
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
    el('div', { class: 'zaehler rechnung kommazeile schmal' }, a, el('span', {}, '+'), b, el('span', {}, '÷'), el('b', {}, '2'), el('span', {}, '='), m),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('a', 1));
  }
}

export const ort = { id: 'mittel', logik, ziffern: 2, knapp: true, zeigeSpielen, bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : turmBild(r)), knopf: () => null };
