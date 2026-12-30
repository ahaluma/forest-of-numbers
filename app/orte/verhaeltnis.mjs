// Forest of Numbers, Ort „Verhältnis“ (Entscheidung 45): seine Bilder und sein freies Spiel.
// Bild 1 sind die Gruppen: Kästen nebeneinander, in jedem oben die blauen und unten die gelben Punkte. Die gefragte
// Farbe ist nur im ersten Kasten zu sehen, in den anderen ist ihr Platz gestrichelt. Bild 2 ist die Tabelle: oben
// die blaue Zeile (2, 4, 6), unten die gelbe (3, 6, 9), das gefragte Feld ist leer.
// Was ein Rätsel ist, steht in src/orte/verhaeltnis.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch, zuViel } from '../basis.mjs';
import * as logik from '../../src/orte/verhaeltnis.mjs';

const { BLAU, ANFANG, WERTE_FUER_WEITER, aendere, zaehlt, loesung } = logik;
const SICHT = '0 0 320 240', KASTEN = 56, LUECKE = 6, OBEN = 84, HOCH = 64;
const kx = (i, k) => (320 - k * KASTEN - (k - 1) * LUECKE) / 2 + i * (KASTEN + LUECKE);
// Eine Reihe Punkte in einem Kasten. reihe: 0 (blau, oben) oder 1 (gelb, unten)
const punkte = (i, k, n, reihe, klasse) => Array.from({ length: n }, (_, j) => svg('circle', { class: `punkt ${klasse}`, cx: kx(i, k) + KASTEN / 2 + (j - (n - 1) / 2) * 10, cy: OBEN + 20 + reihe * 26, r: 4.2 }));
const platz = (i, k, reihe) => svg('rect', { class: 'bauplatz', x: kx(i, k) + 5, y: OBEN + 11 + reihe * 26, width: KASTEN - 10, height: 18, rx: 6 });
const kasten = (i, k, klasse = '') => svg('rect', { class: `mischkasten ${klasse}`, x: kx(i, k), y: OBEN, width: KASTEN, height: HOCH, rx: 10 });

// ---------- Die Gruppen ----------
function gruppenBild(r) {
  const neu = svg('g'), w = wesen(34, 40), k = r.k;
  // Welche Reihe ist gefragt? Bei „kurz“ ist alles zu sehen, gefragt ist eine Gruppe.
  const reihe = r.frage === 'gelb' ? 1 : r.frage === 'blau' ? 0 : -1, je = reihe === 1 ? r.b : r.a;
  const bild = svg('g', { class: 'bild' }, Array.from({ length: k }, (_, i) => [kasten(i, k),
    reihe === 0 && i > 0 ? platz(i, k, 0) : punkte(i, k, r.a, 0, 'da'),
    reihe === 1 && i > 0 ? platz(i, k, 1) : punkte(i, k, r.b, 1, 'gelbpunkt')]), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      const meiner = laufNr();
      if (!erg.richtig) {
        const a = erg.antwort;
        // Rückwärts: Unter der ersten Gruppe steht, was die Antwort sagt. Im Kasten liegt etwas anderes.
        if (reihe < 0) return zeigeFalsch(neu, w, [svg('rect', { class: 'falschrahmen', x: kx(0, k), y: OBEN, width: KASTEN, height: HOCH, rx: 10 }), svg('text', { class: 'marke schlecht', x: kx(0, k) + KASTEN / 2, y: OBEN + HOCH + 24 }, `${r.a} : ${a}`)]);
        // So viele Punkte, wie die Antwort sagt, auf die Gruppen verteilt: Eine Gruppe bleibt leer, oder es sind welche übrig.
        return zeigeFalsch(neu, w, [Array.from({ length: k - 1 }, (_, i) => punkte(i + 1, k, Math.max(0, Math.min(je, a - je * (i + 1))), reihe, reihe ? 'gelbpunkt' : 'da')), svg('text', { class: 'marke gross schlecht', x: 160, y: OBEN + HOCH + 34 }, String(a)), zuViel(a - je * k, 160, OBEN + HOCH + 46)]);
      }
      neu.replaceChildren();
      if (reihe < 0) {
        // Rückwärts: Die erste Gruppe wird grün umrandet, darunter steht sie als Zahlen.
        neu.append(kasten(0, k, 'gut'), svg('text', { class: 'marke gutzahl', x: kx(0, k) + KASTEN / 2, y: OBEN + HOCH + 24 }, `${r.a} : ${r.b}`));
      } else {
        // Jede Gruppe bekommt ihre Punkte, darunter zählt das Bild mit: 3, 6, 9
        for (let i = 0; i < k; i++) {
          if (i > 0) neu.append(...punkte(i, k, je, reihe, reihe ? 'gelbpunkt' : 'da'));
          neu.append(svg('text', { class: `marke klein${i === k - 1 ? ' gutzahl' : ''}`, x: kx(i, k) + KASTEN / 2, y: OBEN + HOCH + 22 }, String(je * (i + 1))));
          await warte(220); if (meiner !== laufNr()) return;
        }
      }
      bewege(w, 'hopp');
      await warte(1200);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Die Tabelle ----------
function tabellenBild(r) {
  const neu = svg('g'), w = wesen(34, 40), k = r.k, B = 50, H = 44, x0 = (320 - k * B) / 2 + 8, y0 = 86;
  // Das leere Feld: [Spalte, Zeile]
  const leerFeld = r.frage === 'gelb' ? [k - 1, 1] : r.frage === 'blau' ? [k - 1, 0] : [0, 1];
  const wert = (i, z) => (z ? r.b : r.a) * (i + 1);
  const feld = (i, z, klasse) => svg('rect', { class: `tabfeld ${klasse}`, x: x0 + i * B, y: y0 + z * H, width: B, height: H });
  const zahl = (i, z, klasse = '', n = wert(i, z)) => svg('text', { class: `marke ${klasse}`, x: x0 + i * B + B / 2, y: y0 + z * H + H / 2 + 6 }, String(n));
  const bild = svg('g', { class: 'bild' },
    // Vor jeder Zeile ein Punkt in ihrer Farbe
    svg('circle', { class: 'punkt da', cx: x0 - 14, cy: y0 + H / 2, r: 6 }), svg('circle', { class: 'punkt gelbpunkt', cx: x0 - 14, cy: y0 + H + H / 2, r: 6 }),
    Array.from({ length: k }, (_, i) => [0, 1].map((z) => {
      const offen = i === leerFeld[0] && z === leerFeld[1];
      return [feld(i, z, offen ? 'frei' : z ? 'gelb' : 'blau'), !offen && zahl(i, z)];
    })), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      // Über jeder Spalte steht, wie viele Gruppen es sind. Das leere Feld bekommt seine Zahl.
      const gruppen = Array.from({ length: k }, (_, i) => svg('text', { class: 'marke klein schrittzahl', x: x0 + i * B + B / 2, y: y0 - 10 }, `×${i + 1}`));
      // Falsch: Die Antwort steht rot im leeren Feld, und das Kind kann sie mit den Nachbarn in der Zeile vergleichen.
      if (!erg.richtig) return zeigeFalsch(neu, w, [gruppen, zahl(leerFeld[0], leerFeld[1], 'schlecht', erg.antwort)]);
      neu.replaceChildren(...gruppen, zahl(leerFeld[0], leerFeld[1], 'gutzahl'));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Gruppen mischen ----------
// Die Zeichen auf den Knöpfen: ein gelber Punkt (die gelben je Gruppe) oder ein Kasten (die Gruppen), mit Plus oder Minus
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'b' ? svg('circle', { class: 'punkt gelbpunkt', cx: 12, cy: 12, r: 7 }) : svg('rect', { class: 'mischkasten', x: 3, y: 4, width: 18, height: 16, rx: 4 }),
    svg('line', { class: 'vorzeichen', x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: 'vorzeichen', x1: 34, x2: 34, y1: 6, y2: 18 }));
}
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(34, 40);
  const zahlen = Array.from({ length: 4 }, () => el('b', {}, ''));
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['b', -1, '●−'], ['b', 1, '●+'], ['k', -1, '▢−'], ['k', 1, '▢+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: `neben${was === 'b' ? ' farbe-b' : ''}`, 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(3).knopf;
  function male() {
    const { b, k } = lage;
    bild.replaceChildren(...Array.from({ length: k }, (_, i) => [kasten(i, k), ...punkte(i, k, BLAU, 0, 'da'), ...punkte(i, k, b, 1, 'gelbpunkt'),
      svg('text', { class: 'marke klein', x: kx(i, k) + KASTEN / 2, y: OBEN - 10 }, String(BLAU * (i + 1))), svg('text', { class: 'marke klein', x: kx(i, k) + KASTEN / 2, y: OBEN + HOCH + 20 }, String(b * (i + 1)))]).flat());
    [BLAU, b, BLAU * k, b * k].forEach((n, i) => { zahlen[i].textContent = String(n); });
    for (const x of regler) { const neu = aendere(lage, x.was, x.schritt); x.knopf.disabled = neu.b === lage.b && neu.k === lage.k; }
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const s = `${lage.b}|${lage.k}`;
    if (zaehlt(lage) && !gesehen.has(s)) {
      gesehen.add(s);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  const [a1, b1, a2, b2] = zahlen;
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung eng' }, a1, el('span', {}, ':'), b1, el('span', {}, '='), a2, el('span', {}, ':'), b2),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('k', 1));
  }
}

export const ort = { id: 'verhaeltnis', logik, ziffern: 2, zeigeSpielen, bild: (r) => (r.bild === 'gruppen' ? gruppenBild(r) : tabellenBild(r)), knopf: () => null };
