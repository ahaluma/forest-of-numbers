// Forest of Numbers, Ort „Winkel“ (Entscheidung 44): seine Bilder und sein freies Spiel.
// Bild 1 ist die Scheibe: ein Kreis mit einem Strich alle 30°. Ein Zeiger ist vom Anfang (rechts) gegen den
// Uhrzeigersinn gedreht, die Drehung ist blau gefüllt. Bild 2 sind die Ecke, die Gerade und der Kreis, geteilt in
// einen blauen Winkel mit Zahl und einen gelben ohne. Was ein Rätsel ist, steht in src/orte/winkel.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele, zeigeFalsch } from '../basis.mjs';
import * as logik from '../../src/orte/winkel.mjs';

const { GANZ, SCHRITT, ANFANG, BESONDERE, grad, drehe, loesung } = logik;
const SICHT = '0 0 320 240', CX = 160, CY = 132, R = 78;

// Der Punkt auf dem Kreis bei diesem Winkel. 0° zeigt nach rechts, gedreht wird gegen den Uhrzeigersinn.
const punkt = (w, r = R) => ({ x: CX + r * Math.cos((w * Math.PI) / 180), y: CY - r * Math.sin((w * Math.PI) / 180) });
// Ein Kreisausschnitt von w1 bis w2
function ausschnitt(w1, w2, klasse) {
  if (w2 - w1 >= 360) return svg('circle', { class: klasse, cx: CX, cy: CY, r: R });
  const a = punkt(w1), b = punkt(w2);
  return svg('path', { class: klasse, d: `M ${CX} ${CY} L ${a.x.toFixed(1)} ${a.y.toFixed(1)} A ${R} ${R} 0 ${w2 - w1 > 180 ? 1 : 0} 0 ${b.x.toFixed(1)} ${b.y.toFixed(1)} Z` });
}
const strahl = (w, klasse = 'schenkel') => { const p = punkt(w); return svg('line', { class: klasse, x1: CX, y1: CY, x2: p.x, y2: p.y }); };
// Die Zahl eines Winkels, in der Mitte seines Ausschnitts. Schmale Winkel bekommen sie außen.
function zahl(w1, w2, text, klasse) {
  const p = punkt((w1 + w2) / 2, w2 - w1 < 40 ? R + 20 : R * 0.6);
  return svg('text', { class: `marke ${klasse}`, x: p.x, y: p.y + 5 }, text);
}
// Die Zahl eines falschen Winkels, außen an seinem Zeiger
const schild = (w, text = grad(w)) => { const p = punkt(w, R + 26); return svg('text', { class: 'marke schlecht', x: p.x, y: p.y + 5 }, text); };
// Die Striche der Scheibe: alle 30° einer, bei 90°, 180° und 270° länger
const striche = () => Array.from({ length: 12 }, (_, i) => { const w = i * 30, a = punkt(w, R + 2), b = punkt(w, R + (w % 90 ? 8 : 13)); return svg('line', { class: 'strahl duennstrich', x1: a.x, y1: a.y, x2: b.x, y2: b.y }); });

// ---------- Die Scheibe: einen Winkel lesen ----------
function scheibenBild(r) {
  const neu = svg('g'), w = wesen(34, 40);
  const bild = svg('g', { class: 'bild' }, svg('circle', { class: 'scheibe', cx: CX, cy: CY, r: R }), ausschnitt(0, r.a, 'winkel blau'), striche(), strahl(0), strahl(r.a, 'schenkel zeigerarm'),
    svg('circle', { class: 'wegpunkt', cx: CX, cy: CY, r: 4 }), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': grad(r.a) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      const meiner = laufNr();
      // Falsch: Ein roter Zeiger zeigt, wohin die Antwort dreht.
      if (!erg.richtig) return zeigeFalsch(neu, w, [strahl(erg.antwort, 'schenkel schlecht'), schild(erg.antwort)]);
      // Das Bild zählt die Striche ab: 30, 60, 90
      neu.replaceChildren();
      for (let x = 30; x <= r.a; x += 30) {
        const p = punkt(x, R + 24);
        neu.append(svg('text', { class: `marke klein${x === r.a ? ' gutzahl' : ''}`, x: p.x, y: p.y + 4 }, String(x)));
        await warte(120); if (meiner !== laufNr()) return;
      }
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Ecke, Gerade, Kreis: zwei Winkel, die zusammen das Ganze füllen ----------
function teileBild(r) {
  const g = GANZ[r.frage], neu = svg('g'), w = wesen(34, 40);
  const bild = svg('g', { class: 'bild' }, ausschnitt(0, r.a, 'winkel blau'), ausschnitt(r.a, g, 'winkel gelb'), strahl(0), strahl(g), strahl(r.a, 'schenkel zeigerarm'),
    // Die Ecke bekommt ihr Zeichen: ein kleines Quadrat am Scheitel
    r.frage === 'recht' && svg('rect', { class: 'eckzeichen', x: CX, y: CY - 14, width: 14, height: 14 }),
    svg('circle', { class: 'wegpunkt', cx: CX, cy: CY, r: 4 }), zahl(0, r.a, grad(r.a), 'hellzahl'), neu);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img', 'aria-label': logik.schluessel(r) }, bild, svg('g', { transform: 'translate(34 40) scale(.7) translate(-34 -40)' }, w)),
    async spiele(erg) {
      if (!erg.richtig) {
        // Der gelbe Winkel, so weit wie die Antwort: Der rote Zeiger trifft den Rand nicht. Unten steht, wie viel es zusammen wäre.
        const a = erg.antwort, summe = r.a + a;
        return zeigeFalsch(neu, w, [strahl(summe, 'schenkel schlecht'), schild(summe, grad(a)), svg('text', { class: 'marke schlecht', x: CX, y: 236 }, `${grad(r.a)} + ${grad(a)} = ${grad(summe)}`)]);
      }
      // Der gelbe Winkel bekommt seine Zahl, unten steht das Ganze.
      neu.replaceChildren(zahl(r.a, g, grad(g - r.a), 'gutzahl'), svg('text', { class: 'marke klein', x: CX, y: 232 }, `${grad(r.a)} + ${grad(g - r.a)} = ${grad(g)}`));
      bewege(w, 'hopp');
      await warte(1300);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: den Zeiger drehen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let a = ANFANG, getippt = false;
  const gesehen = new Set(), dreh = svg('g'), w = wesen(0, 0), figur = svg('g', {}, svg('g', { transform: 'scale(.6)' }, w));
  const anzeige = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(BESONDERE.length);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (schritt) => `${schritt > 0 ? '+' : '−'}${Math.abs(schritt)}°`;
  const regler = [-SCHRITT, SCHRITT].map((schritt) => ({ schritt, knopf: el('button', { class: 'neben schritt-knopf', 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    dreh.replaceChildren(...(a > 0 ? [ausschnitt(0, a, 'winkel blau')] : []), ...striche(), strahl(0), strahl(a, 'schenkel zeigerarm'), svg('circle', { class: 'wegpunkt', cx: CX, cy: CY, r: 4 }),
      // Eine Vierteldrehung ist eine Ecke: Sie bekommt ihr Zeichen.
      ...(a === 90 ? [svg('rect', { class: 'eckzeichen', x: CX, y: CY - 14, width: 14, height: 14 })] : []));
    const p = punkt(a, R + 22);
    figur.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
    anzeige.textContent = grad(a);
    for (const x of regler) x.knopf.disabled = drehe(a, x.schritt) === a;
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    a = drehe(a, schritt);
    male();
    if (BESONDERE.includes(a) && !gesehen.has(a)) {
      gesehen.add(a);
      bewege(w, 'hopp');
      ziel.setze(gesehen.size);
      if (gesehen.size >= BESONDERE.length) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler' }, anzeige),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, svg('circle', { class: 'scheibe', cx: CX, cy: CY, r: R }), dreh, figur)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(SCHRITT));
  }
}

export const ort = { id: 'winkel', logik, ziffern: 3, zeigeSpielen, bild: (r) => (r.bild === 'scheibe' ? scheibenBild(r) : teileBild(r)), knopf: () => null };
