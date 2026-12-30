// Forest of Numbers, Ort „Spielmünzen“ (Entscheidung 48): seine Bilder und sein freies Spiel.
// Bild 1 sind die Münzen: Kreise mit ihrer Zahl, große Werte sind größer und golden, kleine kupfern. Beim Ergänzen
// steht rechts ein Schild mit dem Ziel. Bild 2 ist der Streifen: Jede Münze ist ein Stück so lang wie ihr Wert, das
// fehlende Stück bis zum Ziel ist gestrichelt. Was ein Rätsel ist, steht in src/orte/muenzen.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/muenzen.mjs';

const { SPIEL_MUENZEN, WERTE_FUER_WEITER, lege, nimm, zaehlt, loesung, summe, zerlege } = logik;
const SICHT = '0 0 320 240', RADIUS = { 1: 11, 2: 12, 5: 13, 10: 15, 20: 17, 50: 19 };

// Eine Münze um (x, y)
const muenze = (m, x, y, klasse = '', k = 1) => [svg('circle', { class: `muenze ${m >= 10 ? 'gold' : 'kupfer'} ${klasse}`, cx: x, cy: y, r: RADIUS[m] * k }),
  svg('text', { class: `marke muenzzahl${k > 1.2 ? ' gross' : ''}`, x, y: y + 5 * k }, String(m))];
// Münzen in Reihen, um mitteX zentriert, ab y. breit: die größte Breite einer Reihe, k: so viel
// größer als sonst sind die Münzen. Gibt Elemente und Plätze zurück.
function reihen(muenzen, mitteX, y, breit, klasse = '', k = 1) {
  const zeilen = [[]];
  let w = 0;
  for (const m of muenzen) {
    const d = (RADIUS[m] * 2 + 6) * k;
    if (w + d > breit && zeilen.at(-1).length) { zeilen.push([]); w = 0; }
    zeilen.at(-1).push(m); w += d;
  }
  const elemente = [], plaetze = [];
  zeilen.forEach((zl, j) => {
    let x = mitteX - zl.reduce((s, m) => s + (RADIUS[m] * 2 + 6) * k, -6 * k) / 2;
    for (const m of zl) { const cx = x + RADIUS[m] * k, cy = y + j * 44 * k; elemente.push(...muenze(m, cx, cy, klasse, k)); plaetze.push({ x: cx, y: cy, m, r: RADIUS[m] * k }); x += (RADIUS[m] * 2 + 6) * k; }
  });
  return { elemente, plaetze, hoch: zeilen.length * 44 * k };
}

// ---------- Die Münzen ----------
function muenzenBild(r) {
  const neu = svg('g'), w = wesen(34, 40), fehlt = r.frage === 'fehlt';
  // So groß, wie es in einer Reihe geht, höchstens anderthalbmal so groß wie die Münzen der Antwort
  const platz = fehlt ? 196 : 280, gross = Math.max(1, Math.min(1.5, platz / r.muenzen.reduce((b, m) => b + RADIUS[m] * 2 + 6, 0)));
  const lage = reihen(r.muenzen, fehlt ? 116 : 160, 110, platz, '', gross);
  const bild = svg('g', { class: 'bild' }, lage.elemente,
    // Beim Ergänzen: rechts das Schild mit dem Ziel
    fehlt && [svg('rect', { class: 'zielschild', x: 226, y: 88, width: 64, height: 44, rx: 10 }), svg('text', { class: 'marke gross', x: 258, y: 119 }, String(r.ziel))], neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) {
        // Die Antwort als Münzen, rot umrandet. Beim Ergänzen steht darüber, wie viel es damit zusammen wäre.
        const a = erg.antwort, schon = summe(r.muenzen);
        return zeigeFalsch(neu, w, fehlt ? [reihen(zerlege(a), 258, 164, 100, 'schlecht').elemente, svg('text', { class: 'marke schlecht', x: 250, y: 78 }, `${schon} + ${a} = ${schon + a}`)]
          : [reihen(zerlege(a), 160, 110 + lage.hoch + 34, 250, 'schlecht').elemente, svg('text', { class: 'marke gross schlecht', x: 160, y: 110 + lage.hoch + 6 }, String(a))]);
      }
      const meiner = laufNr();
      neu.replaceChildren();
      // Das Bild zählt die Münzen der Reihe nach zusammen: über jeder steht, wie viel es bis dahin ist.
      let s = 0;
      for (const p of lage.plaetze) {
        s += p.m;
        neu.append(svg('text', { class: 'marke klein', x: p.x, y: p.y - p.r - 5 }, String(s)));
        await warte(200); if (meiner !== laufNr()) return;
      }
      // Beim Ergänzen kommen die fehlenden Münzen grün umrandet unter das Schild.
      if (fehlt) neu.append(...reihen(zerlege(r.ziel - s), 258, 164, 100, 'gut').elemente, svg('text', { class: 'marke gutzahl', x: 258, y: 82 }, `+ ${r.ziel - s}`));
      else neu.append(svg('text', { class: 'marke gross gutzahl', x: 160, y: 110 + lage.hoch + 14 }, String(s)));
      bewege(w, 'hopp');
      await warte(1200);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Der Streifen ----------
function streifenBild(r) {
  const neu = svg('g'), w = wesen(34, 40), fehlt = r.frage === 'fehlt', s = summe(r.muenzen), ganz = fehlt ? r.ziel : s, X0 = 30, B = 260, Y = 104, H = 34;
  const x = (n) => X0 + (n / ganz) * B;
  let bis = 0;
  const stuecke = r.muenzen.map((m) => { const von = bis; bis += m; return { m, von }; });
  const bild = svg('g', { class: 'bild' },
    stuecke.map(({ m, von }) => [svg('rect', { class: `muenzstueck ${m >= 10 ? 'gold' : 'kupfer'}`, x: x(von) + 0.5, y: Y, width: x(von + m) - x(von) - 1, height: H, rx: 4 }),
      x(von + m) - x(von) >= 15 && svg('text', { class: 'marke muenzzahl', x: (x(von) + x(von + m)) / 2, y: Y + H / 2 + 5 }, String(m))]),
    fehlt && [svg('rect', { class: 'bauplatz', x: x(s) + 1, y: Y, width: x(ganz) - x(s) - 2, height: H, rx: 4 }), svg('text', { class: 'marke', x: x(ganz), y: Y + H + 24 }, String(ganz)),
      svg('text', { class: 'marke', x: x(s), y: Y + H + 24 }, String(s))],
    svg('text', { class: 'marke', x: X0, y: Y + H + 24 }, '0'), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) {
        // Ein roter Streifen, so lang wie die Antwort: beim Ergänzen ab dem letzten Stück, sonst ab der 0.
        const von = fehlt ? s : 0, xe = Math.min(312, x(von + erg.antwort)), y = fehlt ? Y - 14 : Y + H + 32;
        return zeigeFalsch(neu, w, [svg('rect', { class: 'baustein rot', x: x(von), y, width: Math.max(3, xe - x(von)), height: 10, rx: 3 }),
          svg('text', { class: 'marke schlecht', x: (x(von) + xe) / 2, y: fehlt ? y - 7 : y + 28 }, fehlt ? `+ ${erg.antwort}` : String(erg.antwort))]);
      }
      // Beim Zusammenzählen steht am Ende die Summe, beim Ergänzen im gestrichelten Stück, was fehlt.
      neu.replaceChildren(fehlt ? svg('text', { class: 'marke gutzahl', x: (x(s) + x(ganz)) / 2, y: Y - 10 }, `+ ${ganz - s}`) : svg('text', { class: 'marke gutzahl', x: x(ganz), y: Y + H + 24 }, String(ganz)));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Münzen in den Beutel legen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let beutel = [], getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(34, 40), rechnung = el('div', { class: 'zaehler rechnung eng' });
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const knopfBild = (m) => svg('svg', { viewBox: '0 0 44 44', 'aria-hidden': 'true' }, muenze(m, 22, 22));
  const weg = el('button', { class: 'neben', 'aria-label': '−', onclick: () => tipp(null) }, svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' }, svg('line', { class: 'vorzeichen', x1: 14, x2: 30, y1: 12, y2: 12 })));
  const regler = SPIEL_MUENZEN.map((m) => ({ m, knopf: el('button', { class: 'neben muenzknopf', 'aria-label': `+${m}`, onclick: () => tipp(m) }, knopfBild(m)) }));
  const lockt = regler.at(-1).knopf;
  function male() {
    const sortiert = [...beutel].sort((a, b) => b - a);
    bild.replaceChildren(svg('rect', { class: 'beutel', x: 40, y: 70, width: 240, height: 130, rx: 22 }), ...reihen(sortiert, 160, 104, 220).elemente);
    // Oben die Rechnung: 10 + 5 + 1 = 16. Bei vielen Münzen nur die Summe der gleichen: 3 × 10 wäre ein neues Zeichen, also bleibt es bei Plus.
    rechnung.replaceChildren(...(beutel.length ? [...sortiert.flatMap((m, i) => [...(i ? [el('span', {}, '+')] : []), el('b', {}, String(m))]), el('span', {}, '='), el('b', { class: 'gesamt' }, String(summe(beutel)))] : [el('b', { class: 'gesamt' }, '0')]));
    rechnung.classList.toggle('winzig', beutel.length > 5);
    weg.disabled = !beutel.length;
    for (const x of regler) x.knopf.disabled = lege(beutel, x.m) === beutel;
  }
  function tipp(m) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    beutel = m === null ? nimm(beutel) : lege(beutel, m);
    male();
    const s = summe(beutel);
    if (zaehlt(beutel) && !gesehen.has(s)) {
      gesehen.add(s);
      bewege(w, 'hopp');
      ziel.setze(Math.min(gesehen.size, WERTE_FUER_WEITER));
      if (gesehen.size >= WERTE_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    rechnung,
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w))),
    el('div', { class: 'regler' }, weg, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(SPIEL_MUENZEN.at(-1)));
  }
}

export const ort = { id: 'muenzen', logik, ziffern: 3, zeigeSpielen, bild: (r) => (r.bild === 'muenzen' ? muenzenBild(r) : streifenBild(r)), knopf: () => null };
