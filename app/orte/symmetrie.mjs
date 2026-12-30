// Forest of Numbers, Ort „Symmetrie“ (Entscheidung 50): seine Bilder und sein freies Spiel.
// Bild 1 ist der Zahlenstrahl mit einer grünen gestrichelten Spiegelachse, einem blauen Punkt und seinem gelben
// Spiegelbild. Bild 2 ist ein Kästchengitter mit den Spalten 0 bis 10: links eine blaue Figur, ein Kästchen ist
// umrandet, sein Spiegelbild ist gefragt. Was ein Rätsel ist, steht in src/orte/symmetrie.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/symmetrie.mjs';

const { STRAHL, ANFANG, WERTE_FUER_WEITER, aendere, zaehlt, loesung, spiegel } = logik;
const SICHT = '0 0 320 240', Y = 140;

// ---------- Der Zahlenstrahl ----------
// Ein Strahl von lo bis hi. Gibt x(n) und die Grundelemente zurück. Bei langen Strahlen stehen nur Fünfer und die
// genannten Zahlen da.
function strahl(lo, hi, wichtig = []) {
  const x = (n) => 30 + ((n - lo) / (hi - lo)) * 260, dicht = hi - lo > 14;
  const teile = [svg('line', { class: 'strahl', x1: 20, x2: 300, y1: Y, y2: Y })];
  for (let n = lo; n <= hi; n++) {
    // Eine Fünferzahl direkt neben einer genannten Zahl bleibt weg, sonst liegen beide übereinander.
    const zeigt = !dicht || wichtig.includes(n) || (n % 5 === 0 && !wichtig.some((m) => Math.abs(m - n) === 1));
    teile.push(svg('line', { class: 'strahl duennstrich', x1: x(n), x2: x(n), y1: Y - (zeigt ? 6 : 3), y2: Y + (zeigt ? 6 : 3) }));
    if (zeigt) teile.push(svg('text', { class: `marke klein${wichtig.includes(n) ? ' fett' : ''}`, x: x(n), y: Y + 22 }, String(n)));
  }
  return { x, teile };
}
const achse = (x, klasse = '') => svg('line', { class: `gleichlinie ${klasse}`, x1: x, x2: x, y1: Y - 62, y2: Y + 9 });
const bogen = (xa, xb, text, klasse = '') => { const m = (xa + xb) / 2; return [svg('path', { class: `sprung ${klasse}`, d: `M ${xa} ${Y - 10} Q ${m} ${Y - 50} ${xb} ${Y - 10}` }), svg('text', { class: 'marke klein schrittzahl', x: m, y: Y - 36 }, String(text))]; };
function strahlBild(r) {
  const neu = svg('g'), w = wesen(34, 40), q = spiegel(r.m, r.p), lo = Math.max(0, Math.min(r.p, q) - 1), hi = Math.max(r.p, q) + 1, d = Math.abs(r.m - r.p);
  const fragtAchse = r.frage === 'achse', s = strahl(lo, hi, fragtAchse ? [r.p, q] : [r.p, r.m]);
  const bild = svg('g', { class: 'bild' }, s.teile, !fragtAchse && achse(s.x(r.m)), svg('circle', { class: 'punkt da', cx: s.x(r.p), cy: Y, r: 7 }),
    fragtAchse && svg('circle', { class: 'punkt gelbpunkt', cx: s.x(q), cy: Y, r: 7 }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) {
        // Der rote Punkt oder die rote Achse steht dort, wo die Antwort liegt. Die zwei Bögen sind verschieden weit.
        const a = erg.antwort, xa = Math.max(8, Math.min(312, s.x(a))), text = svg('text', { class: 'marke schlecht', x: xa, y: Y + 42 }, String(a));
        return zeigeFalsch(neu, w, fragtAchse ? [achse(xa, 'schlecht'), bogen(s.x(r.p), xa, Math.abs(a - r.p), 'schlecht'), bogen(xa, s.x(q), Math.abs(q - a), 'schlecht'), text]
          : [svg('circle', { class: 'punkt falschpunkt', cx: xa, cy: Y, r: 7 }), bogen(s.x(r.p), s.x(r.m), d), a !== r.m && bogen(s.x(r.m), xa, Math.abs(a - r.m), 'schlecht'), text]);
      }
      // Achse, Spiegelbild und zwei gleich große Bögen: Der Abstand ist auf beiden Seiten derselbe.
      neu.replaceChildren(achse(s.x(r.m)), svg('circle', { class: 'punkt gelbpunkt', cx: s.x(q), cy: Y, r: 7 }), ...bogen(s.x(r.p), s.x(r.m), d), ...bogen(s.x(r.m), s.x(q), d),
        svg('text', { class: 'marke gutzahl', x: s.x(fragtAchse ? r.m : q), y: Y + 42 }, String(loesung(r))));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Das Kästchengitter ----------
function gitterBild(r) {
  const neu = svg('g'), w = wesen(22, 22), q = spiegel(r.m, r.p), K = 26, X0 = 17, Y0 = 62, REIHEN = 4, seite = Math.sign(r.p - r.m);
  const gx = (s) => X0 + s * K, fragtAchse = r.frage === 'achse';
  // Die blaue Figur: das umrandete Kästchen in Reihe 1 und ein paar Nachbarn auf derselben Seite der Achse
  const figur = [[1, r.p], [2, r.p], [2, r.p - seite], [0, r.m + seite], [3, r.p]].filter(([, s], i) => i === 0 || (Math.sign(s - r.m) === seite && s >= 0 && s <= 10));
  const kasten = (z, s, klasse) => svg('rect', { class: `gitterfeld ${klasse}`, x: gx(s) + 1, y: Y0 + z * K + 1, width: K - 2, height: K - 2, rx: 4 });
  const rahmen = (s, klasse) => svg('rect', { class: `ring ${klasse}`, x: gx(s) - 1, y: Y0 + K - 1, width: K + 2, height: K + 2, rx: 6 });
  const linie = (s = r.m, klasse = '') => svg('line', { class: `gleichlinie ${klasse}`, x1: gx(s) + K / 2, x2: gx(s) + K / 2, y1: Y0 - 10, y2: Y0 + REIHEN * K + 10 });
  const bild = svg('g', { class: 'bild' },
    Array.from({ length: REIHEN * 11 }, (_, i) => kasten(Math.floor(i / 11), i % 11, 'leer')),
    figur.map(([z, s]) => kasten(z, s, 'blau')), fragtAchse && figur.map(([z, s]) => kasten(z, spiegel(r.m, s), 'gelb')),
    Array.from({ length: 11 }, (_, s) => svg('text', { class: 'marke klein', x: gx(s) + K / 2, y: Y0 + REIHEN * K + 20 }, String(s))),
    rahmen(r.p, 'blauring'), fragtAchse && rahmen(q, 'gelbring'), !fragtAchse && linie(), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(22 22) scale(.65) translate(-22 -22)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) {
        // Die Figur landet in Rot dort, wo die Antwort sie hinstellt, oder die rote Achse steht in der falschen Spalte.
        const a = erg.antwort, passt = (s) => s >= 0 && s <= 10, spalte = Math.min(a, 10.6), text = svg('text', { class: 'marke schlecht', x: gx(spalte) + K / 2, y: Y0 + REIHEN * K + 40 }, String(a));
        const dort = fragtAchse ? spiegel(a, r.p) : a;
        return zeigeFalsch(neu, w, [fragtAchse ? linie(spalte, 'schlecht') : figur.map(([z, s]) => [z, spiegel(r.m, s) + a - q]).filter(([, s]) => passt(s)).map(([z, s]) => kasten(z, s, 'rot')), passt(dort) && rahmen(dort, 'rotring'), text]);
      }
      // Die ganze Figur erscheint gespiegelt in Gelb, die Achse steht da, die gefragte Spalte ist grün.
      neu.replaceChildren(...(fragtAchse ? [] : figur.map(([z, s]) => kasten(z, spiegel(r.m, s), 'gelb'))), linie(), ...(fragtAchse ? [] : [rahmen(q, 'gelbring')]),
        svg('text', { class: 'marke gutzahl', x: gx(loesung(r)) + K / 2, y: Y0 + REIHEN * K + 40 }, String(loesung(r))));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: Punkt und Achse verschieben ----------
// Die Zeichen auf den Knöpfen: ein blauer Punkt oder die gestrichelte Achse, mit Plus oder Minus
function reglerBild(was, schritt) {
  return svg('svg', { viewBox: '0 0 44 24', 'aria-hidden': 'true' },
    was === 'p' ? svg('circle', { class: 'punkt da', cx: 12, cy: 12, r: 6 }) : svg('line', { class: 'gleichlinie', x1: 12, x2: 12, y1: 2, y2: 22 }),
    svg('line', { class: `vorzeichen${was === 'p' ? ' vorzeichen-bild' : ''}`, x1: 28, x2: 40, y1: 12, y2: 12 }), schritt > 0 && svg('line', { class: `vorzeichen${was === 'p' ? ' vorzeichen-bild' : ''}`, x1: 34, x2: 34, y1: 6, y2: 18 }));
}
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let lage = { ...ANFANG }, getippt = false;
  const gesehen = new Set(), bild = svg('g'), w = wesen(34, 40), s = strahl(0, STRAHL);
  const zahlen = Array.from({ length: 3 }, () => el('b', {}, '')), oben = el('div', { class: 'zaehler rechnung spiegelzeile' }, zahlen);
  const ziel = ziele(WERTE_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [['p', -1, '●−'], ['p', 1, '●+'], ['m', -1, '┆−'], ['m', 1, '┆+']].map(([was, schritt, name]) =>
    ({ was, schritt, knopf: el('button', { class: `neben${was === 'p' ? ' farbe-a' : ''}`, 'aria-label': name, onclick: () => tipp(was, schritt) }, reglerBild(was, schritt)) }));
  const lockt = regler.at(0).knopf;
  function male() {
    const { m, p } = lage, q = spiegel(m, p), d = Math.abs(m - p), links = Math.min(p, q), rechts = Math.max(p, q);
    bild.replaceChildren(...s.teile, achse(s.x(m)), ...(d ? [...bogen(s.x(links), s.x(m), d), ...bogen(s.x(m), s.x(rechts), d)] : []),
      svg('circle', { class: 'punkt gelbpunkt', cx: s.x(q), cy: Y, r: 7 }), svg('circle', { class: 'punkt da', cx: s.x(p), cy: Y, r: 7 }));
    // Oben stehen der Punkt, die Achse und das Spiegelbild, von links nach rechts wie am Strahl
    [links, m, rechts].forEach((n, i) => { zahlen[i].textContent = String(n); });
    oben.classList.toggle('links', p <= m); oben.classList.toggle('rechts', p > m);
    for (const x of regler) { const neu = aendere(lage, x.was, x.schritt); x.knopf.disabled = neu.m === lage.m && neu.p === lage.p; }
  }
  function tipp(was, schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    lage = aendere(lage, was, schritt);
    male();
    const k = `${lage.m}|${Math.min(lage.p, spiegel(lage.m, lage.p))}`;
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
    oben,
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w))),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp('p', -1));
  }
}

export const ort = { id: 'symmetrie', logik, ziffern: 2, zeilenart: (r) => `spiegelzeile ${r.p < r.m ? 'links' : 'rechts'}`, zeigeSpielen, bild: (r) => (r.bild === 'strahl' ? strahlBild(r) : gitterBild(r)), knopf: () => null };
