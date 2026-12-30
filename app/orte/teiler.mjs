// Forest of Numbers, Ort „Teiler und Primzahlen“ (Entscheidung 79): seine Bilder und sein freies Spiel.
// Bild 1 sind alle Rechtecke, die man aus einer Zahl legen kann, an den Seiten stehen die Teiler. Bild 2 sind die
// Teiler in einer Reihe, Bögen verbinden je zwei, die malgenommen die Zahl ergeben.
// Was ein Rätsel ist, steht in src/orte/teiler.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/teiler.mjs';

const { ANFANG, WERTE_FUER_WEITER, aendere, zaehlt, teilerVon, paare } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// ---------- Rechtecke ----------
const PLATZ = 196, OBEN = 62;
const kaestchen = (x, y, k, klasse) => svg('rect', { class: `quadrat ${klasse}`, x: x + 0.5, y: y + 0.5, width: k - 1, height: k - 1, rx: Math.min(3, k / 5) });
// Ein Rechteck mit seinen zwei Seitenzahlen. Eine Zahl ist null: Dort steht ein leeres Feld.
function rechteck(x, y, k, hoch, breit, klasse, zahlen) {
  const seite = (n, sx, sy) => (n === null ? svg('rect', { class: 'seitenfeld', x: sx - 8, y: sy - 9, width: 16, height: 18, rx: 4 }) : svg('text', { class: `marke klein fett ${klasse === 'gut' ? 'gut' : ''}`, x: sx, y: sy + 4.5 }, String(n)));
  return [Array.from({ length: hoch * breit }, (_, i) => kaestchen(x + (i % breit) * k, y + Math.floor(i / breit) * k, k, klasse)),
    zahlen && [seite(zahlen[0], x - 11, y + (hoch * k) / 2), seite(zahlen[1], x + breit * k + 12, y + (hoch * k) / 2)]];
}
// Alle Rechtecke einer Zahl untereinander. frage: der gesuchte Teiler, gut: Er ist gefunden.
function alleRechtecke(n, frage = 0, gut = false) {
  const ps = paare(n), reihen = ps.reduce((s, [h]) => s + h, 0), k = Math.min(15, PLATZ / n, (178 - ps.length * 12) / reihen), x = MITTE - (n * k) / 2;
  let y = OBEN;
  return ps.map((p) => {
    const hier = p.includes(frage), teil = { p, x, y, k, bild: rechteck(x, y, k, ...p, hier && gut ? 'gut' : 'da', p.map((t) => (t === frage && !gut ? null : t))) };
    y += p[0] * k + 12;
    return teil;
  });
}
// So viele Kästchen in Reihen, wie die Antwort lang ist. Die letzte Reihe geht nicht auf: Sie ist rot, der Rest fehlt.
function versuch(n, laenge) {
  const breit = Math.min(laenge, 40), reihen = Math.ceil(n / breit), k = Math.min(16, PLATZ / breit, 160 / reihen), x = MITTE - (breit * k) / 2, voll = Math.floor(n / breit) * breit;
  return [Array.from({ length: reihen * breit }, (_, i) => kaestchen(x + (i % breit) * k, OBEN + 8 + Math.floor(i / breit) * k, k, i < voll ? 'da' : i < n ? 'schlecht' : 'loch')),
    svg('text', { class: 'marke schlecht', x: MITTE, y: OBEN }, String(laenge))];
}

function felderBild(r) {
  const w = wesen(MITTE, 30), fest = svg('g'), neu = svg('g'), prim = r.frage === 'prim';
  const k = prim && PLATZ / Math.max(...r.wahl), reihe = (i) => ({ x: 70, y: 86 + i * 50 });
  // Bei der Primzahl liegt jede der drei Zahlen als eine Reihe da
  const start = () => (prim ? r.wahl.flatMap((n, i) => [Array.from({ length: n }, (_, j) => kaestchen(reihe(i).x + j * k, reihe(i).y, k, 'da')), svg('text', { class: 'marke', x: 56, y: reihe(i).y + k / 2 + 5 }, String(n))])
    : alleRechtecke(r.n, r.t).map((t) => t.bild)).flat(Infinity).filter(Boolean);
  fest.replaceChildren(...start());
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, fest, neu), w),
    async spiele(erg) {
      const a = erg.antwort;
      if (!erg.richtig) {
        if (prim) {
          // Die gewählte Zahl geht auch als Rechteck mit mehreren Reihen: Sie hat noch andere Teiler.
          const [hoch, breit] = paare(a).at(-1), z = Math.min(20, PLATZ / breit, 130 / hoch);
          fest.classList.add('versteckt');
          return zeigeFalsch(neu, w, rechteck(MITTE - (breit * z) / 2, 80, z, hoch, breit, 'schlecht', [hoch, breit]).flat(Infinity));
        }
        // Ein Teiler, der schon dasteht: Sein Rechteck bekommt einen roten Rand.
        const schon = alleRechtecke(r.n).find((t) => t.p.includes(Math.max(1, a)));
        if (schon) return zeigeFalsch(neu, w, [svg('rect', { class: 'rahmenrot', x: schon.x - 3, y: schon.y - 3, width: schon.p[1] * schon.k + 6, height: schon.p[0] * schon.k + 6, rx: 5 })]);
        fest.classList.add('versteckt');
        return zeigeFalsch(neu, w, versuch(r.n, a).flat(Infinity));
      }
      fest.classList.add('versteckt');
      const z = Math.min(16, PLATZ / r.n);
      neu.replaceChildren(...(prim ? rechteck(MITTE - (r.n * z) / 2, 130, z, 1, r.n, 'gut', [1, r.n]) : alleRechtecke(r.n, r.t, true).map((t) => t.bild)).flat(Infinity).filter(Boolean));
      bewege(w, 'hopp');
      await warte(1400);
    },
    leere() { neu.replaceChildren(); fest.classList.remove('versteckt'); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Die Teiler in einer Reihe, mit Bögen ----------
function bogenBild(r) {
  const w = wesen(MITTE, 30), fest = svg('g'), neu = svg('g'), alle = teilerVon(r.n), viele = alle.length, Y = 176, weit = Math.min(44, 210 / viele);
  const x = (i) => MITTE + (i - (viele - 1) / 2) * weit, R = Math.min(15, weit / 2 - 1), wo = alle.indexOf(r.t), da = viele - 1 - wo;
  const bogen = (i, klasse = '') => { const j = viele - 1 - i, m = (x(i) + x(j)) / 2, hoch = Math.abs(j - i) * weit * 0.42 + 8; return i === j ? svg('path', { class: `sprung ${klasse}`, d: `M${m - 7} ${Y - R}C${m - 16} ${Y - R - 24} ${m + 16} ${Y - R - 24} ${m + 7} ${Y - R}` }) : svg('path', { class: `sprung ${klasse}`, d: `M${x(i)} ${Y - R}Q${m} ${Y - R - 2 * hoch} ${x(j)} ${Y - R}` }); };
  const knoten = (i, text, klasse) => [svg('circle', { class: `teilerkreis ${klasse}`, cx: x(i), cy: Y, r: R }), svg('text', { class: `marke ${klasse ? 'hell' : ''}`, x: x(i), y: Y + 5 }, text)];
  fest.replaceChildren(...[Array.from({ length: Math.ceil(viele / 2) }, (_, i) => bogen(i)), alle.map((t, i) => knoten(i, i === wo ? '' : String(t), '')),
    svg('text', { class: 'marke gross', x: MITTE, y: 224 }, String(r.n))].flat(Infinity));
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, svg('g', { class: 'bild' }, fest, neu), w),
    async spiele(erg) {
      const klasse = erg.richtig ? 'gut' : 'schlecht', mal = erg.antwort * alle[da];
      // Der Bogen rechnet nach: Die Antwort mal ihr Partner ergibt die Zahl oder eben nicht.
      const teile = [bogen(Math.min(wo, da), klasse), knoten(wo, String(erg.antwort), klasse), knoten(da, String(alle[da]), klasse),
        svg('text', { class: `marke umrandet ${klasse}`, x: MITTE, y: 72 }, `${erg.antwort} × ${alle[da]} = ${mal}`)].flat(Infinity);
      if (!erg.richtig) return zeigeFalsch(neu, w, teile);
      neu.replaceChildren(...teile);
      bewege(w, 'hopp');
      await warte(1400);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: eine Zahl ändern, alle ihre Rechtecke sehen ----------
const reglerBild = (schritt) => svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' }, svg('rect', { class: 'quadrat da', x: 4, y: 4, width: 16, height: 16, rx: 3 }),
  svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));

function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let n = ANFANG, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(MITTE, 30), zahl = el('b', {}, ''), liste = el('b', { class: 'teilerliste' });
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [-1, 1].map((schritt) => ({ schritt, knopf: el('button', { class: 'neben', 'aria-label': schritt > 0 ? '+' : '−', onclick: () => tipp(schritt) }, reglerBild(schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    // Eine Primzahl hat nur eine Reihe. Sie leuchtet grün.
    const prim = zaehlt(n);
    bild.replaceChildren(...alleRechtecke(n, prim ? n : 0, prim).flatMap((t) => t.bild.flat(Infinity)));
    zahl.textContent = String(n); liste.replaceChildren(...teilerVon(n).map((t) => el('span', {}, String(t)))); liste.classList.toggle('gutzahl', prim);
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
    el('div', { class: 'zaehler rechnung kommazeile schmal' }, zahl, el('span', {}, '→'), liste),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = { id: 'teiler', logik, ziffern: 2, zeilenart: (r) => `teilerzeile${logik.zeile(r).length > 8 ? ' viele' : ''}`, zeigeSpielen, bild: (r) => (r.bild === 'bogen' ? bogenBild(r) : felderBild(r)), knopf: () => null };
