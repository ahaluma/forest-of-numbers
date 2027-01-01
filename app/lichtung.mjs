// „Meine Lichtung“ (Entscheidung 101): die Wesen der Orte, die Fundstücke, die Lichtung zum Einrichten und das Ei, aus
// dem am Anfang der Begleiter schlüpft. Ohne Wörter. Was dem Kind gehört und wo es steht, entscheidet src/lichtung.mjs.
import { el, svg, zeige, leer, ZEICHEN, wesen, bewege, handZu, laufNr, warte } from './basis.mjs';
import { schild } from './schilder.mjs';
import { AUSSEHEN, FUND_ARTEN, ICH_PLATZ, fundNr, imRegal, lichtungVon, stelle, raeumeWeg, freierPlatz, istVoll, packeAus, gibtNeues } from '../src/lichtung.mjs';

const T = '#1f2a24', STRICH = { stroke: T, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
const kreis = (cx, cy, r, fill, mehr = {}) => svg('circle', { cx, cy, r, fill, ...mehr });
const oval = (cx, cy, rx, ry, fill, mehr = {}) => svg('ellipse', { cx, cy, rx, ry, fill, ...mehr });
const weg = (d, fill = 'none', mehr = STRICH) => svg('path', { d, fill, ...mehr });
const bild = (klasse, ...teile) => svg('svg', { viewBox: '0 0 60 60', class: klasse, 'aria-hidden': 'true' }, teile);

// ---------- Die Wesen: alle im Kästchen 60 × 60, sie stehen auf y = 56 ----------
const FARBEN = ['#f7c948', '#7cc0e8', '#f0937a', '#93cf8c', '#c7a3e6', '#f3a9c6', '#b3c2cc'];
// Je Form: Umriss, wo der Kopfschmuck ansetzt, wo die Augen sitzen
const FORMEN = [
  ['M30 20a18 18 0 0 1 0 36a18 18 0 0 1 0-36Z', 21, 36],
  ['M30 14c8 0 13 6 13 14v16c0 8-5 12-13 12s-13-4-13-12V28c0-8 5-14 13-14Z', 15, 29],
  ['M30 26c14 0 24 6 24 15s-10 15-24 15S6 50 6 41s10-15 24-15Z', 27, 39],
  ['M30 15C34 26 48 32 48 43C48 52 40 56 30 56C20 56 12 52 12 43C12 32 26 26 30 15Z', 24, 41],
  ['M22 21h16q9 0 9 9v17q0 9-9 9H22q-9 0-9-9V30q0-9 9-9Z', 22, 36],
  ['M13 56V36a17 17 0 0 1 34 0V56l-5.7-5-5.7 5-5.6-5-5.6 5-5.7-5Z', 20, 34],
  ['M8 56C8 34 19 22 30 22S52 34 52 56Z', 23, 40],
];
// Der Kopfschmuck, y ab dem Ansatz. Er liegt hinter dem Körper.
const KOEPFE = [
  (y, f) => [weg(`M17 ${y + 9}L16 ${y - 9}L27 ${y + 3}ZM43 ${y + 9}L44 ${y - 9}L33 ${y + 3}Z`, f)],
  (y, f) => [kreis(19, y + 1, 6.5, f, STRICH), kreis(41, y + 1, 6.5, f, STRICH)],
  (y) => [weg(`M25 ${y + 6}Q24 ${y - 6} 18 ${y - 9}M35 ${y + 6}Q36 ${y - 6} 42 ${y - 9}`), kreis(18, y - 9, 3, T), kreis(42, y - 9, 3, T)],
  (y) => [weg(`M18 ${y + 8}Q12 ${y - 1} 17 ${y - 9}Q19 ${y - 1} 26 ${y + 3}ZM42 ${y + 8}Q48 ${y - 1} 43 ${y - 9}Q41 ${y - 1} 34 ${y + 3}Z`, '#fff7e0')],
  (y) => [weg(`M30 ${y + 4}Q22 ${y - 4} 23 ${y - 9}M30 ${y + 4}V${y - 12}M30 ${y + 4}Q38 ${y - 4} 37 ${y - 9}`, 'none', { ...STRICH, 'stroke-width': 3 })],
  (y) => [weg(`M30 ${y + 6}V${y - 4}`), weg(`M30 ${y - 3}Q32 ${y - 14} 45 ${y - 12}Q43 ${y - 1} 30 ${y - 3}Z`, '#5fa36e')],
  (y, f) => [weg(`M17 ${y + 9}L19 ${y - 3}L25 ${y + 3}L30 ${y - 10}L35 ${y + 3}L41 ${y - 3}L43 ${y + 9}Z`, f)],
];
const MUSTER = [
  (y) => [oval(30, y + 12, 9, 4.5, '#fff', { opacity: 0.6 })],
  (y) => [[19, y + 9], [30, y + 13], [41, y + 9]].map(([x, h]) => kreis(x, h, 2.4, T, { opacity: 0.35 })),
  (y) => [weg(`M20 ${y + 10}Q30 ${y + 14} 40 ${y + 10}M22 ${y + 14}Q30 ${y + 17} 38 ${y + 14}`, 'none', { stroke: T, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.4 })],
];
const augen = (y, r = 2.6) => [kreis(24, y, r, T), kreis(36, y, r, T), kreis(24.8, y - 0.9, 0.8, '#fff'), kreis(36.8, y - 0.9, 0.8, '#fff')];
const bluete = (x, y, r, f = '#fff') => [[0, -1], [0.95, -0.3], [0.6, 0.8], [-0.6, 0.8], [-0.95, -0.3]].map(([a, b]) => kreis(x + a * r, y + b * r, r * 0.68, f, { stroke: T, 'stroke-width': 0.7 }))
  .concat(kreis(x, y, r * 0.6, '#f2b632'));

// Ein Ei. risse: 0 ganz, 1 und 2 immer mehr Risse, 3 offen, und zwei Augen schauen heraus
const EI = 'M30 14C41 14 48 30 48 40A18 16 0 0 1 12 40C12 30 19 14 30 14Z';
const RISS = ['M12.5 35L19 31L23 36L28 30', 'M12.5 35L19 31L23 36L28 30L33 36L38 30L42 35L47.7 34'];
function ei(farbe, muster, risse) {
  const flecken = [[20, 45], [32, 49], [41, 43]].map(([x, y]) => (muster === 1 ? kreis(x, y, 2.6, '#fff') : muster === 2 ? weg(`M${x - 4} ${y}q4-4 8 0`, 'none', { stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round' }) : oval(x, y, 4, 2.4, '#fff'))).map((e) => { e.setAttribute('opacity', 0.75); return e; });
  if (risse < 3) return [weg(EI, farbe), flecken, risse > 0 && weg(RISS[risse - 1])];
  return [oval(30, 33, 17, 9, T), kreis(24, 33, 3, '#fff'), kreis(36, 33, 3, '#fff'), kreis(24, 33, 1.5, T), kreis(36, 33, 1.5, T),
    weg('M12 38L19 35L23 40L28 35L33 40L38 35L42 39L48 37C49 50 41 56 30 56C19 56 11 50 12 38Z', farbe), flecken,
    weg('M13 27L19 24L23 29L28 24L33 29L38 24L42 28L47 26C44 14 36 8 30 8C23 8 16 16 13 27Z', farbe, { ...STRICH, transform: 'rotate(8 47 26)' })];
}

// Das Wesen eines Ortes, so weit wie sein Baum: 0 noch nichts (nur ein Umriss), 1 Ei, 2 offenes Ei, 3 klein, 4 groß mit Blüten
export function ortswesen(ort, stufe, klasse = 'ortswesen') {
  const [form, kopf, muster, f] = [...AUSSEHEN[ort]].map(Number), farbe = FARBEN[f], [umriss, oben, blick] = FORMEN[form];
  if (stufe === 0) return bild(klasse, weg(EI, 'none', { stroke: '#a9a390', 'stroke-width': 2.5, 'stroke-dasharray': '5 5' }));
  if (stufe <= 2) return bild(klasse, ei(farbe, muster, stufe === 1 ? 0 : 3));
  return bild(klasse, svg('g', { transform: stufe === 3 ? 'translate(9 16.8) scale(.7)' : null },
    form === 5 ? null : [oval(22, 56, 6, 3, T), oval(38, 56, 6, 3, T)],
    KOEPFE[kopf](oben, farbe), weg(umriss, farbe), MUSTER[muster](blick), augen(blick, stufe === 3 ? 3.2 : 2.6),
    weg(`M26 ${blick + 5}Q30 ${blick + 9} 34 ${blick + 5}`),
    stufe >= 4 && [bluete(21, blick - 9, 3), bluete(30, blick - 11, 3.4), bluete(39, blick - 9, 3)]));
}

// ---------- Fundstücke: zwölf Arten in vier Farben ----------
const FUNDFARBEN = ['#f0937a', '#7cc0e8', '#c7a3e6', '#f7c948'], HOLZ = '#a9825c', STEIN = '#b9c0bd', LAUB = '#5fa36e';
const FUNDE = [
  (f) => [weg('M30 56V34M30 50Q20 50 18 42Q28 42 30 50M30 46Q40 46 42 38Q32 38 30 46'), bluete(30, 26, 8, f)],
  (f) => [weg('M25 56Q27 44 25 36H35Q33 44 35 56Z', '#fff7e0'), weg('M10 38Q12 16 30 16T50 38Z', f), kreis(22, 28, 3, '#fff'), kreis(34, 24, 3.4, '#fff'), kreis(41, 32, 2.6, '#fff')],
  (f) => [weg('M8 56Q6 40 18 36Q26 26 38 34Q54 38 52 56Z', STEIN), weg('M16 48Q26 44 32 50', 'none', { stroke: f, 'stroke-width': 4, 'stroke-linecap': 'round' })],
  (f) => [weg('M14 56L17 34H43L46 56Z', HOLZ), oval(30, 34, 13, 5, '#ecd3ad', STRICH), oval(30, 34, 6, 2.2, 'none', { stroke: HOLZ, 'stroke-width': 1.5 }), kreis(43, 47, 5, f, STRICH)],
  (f) => [oval(30, 46, 27, 10, '#8fc3ea', STRICH), weg('M12 45q5-3 10 0M36 50q5-3 10 0', 'none', { stroke: '#fff', 'stroke-width': 2 }), oval(34, 42, 8, 3, LAUB), bluete(34, 39, 3.6, f)],
  (f) => [weg('M30 56V22M30 22Q30 10 42 12V18'), weg('M36 18H48L50 34H34Z', f), kreis(42, 27, 4, '#fff7c8'), oval(30, 56, 9, 2.5, HOLZ)],
  (f) => [weg('M8 56Q4 42 15 38Q18 24 31 28Q44 22 46 38Q56 42 52 56Z', LAUB), [[18, 46], [30, 38], [41, 45], [29, 50]].map(([x, y]) => kreis(x, y, 3, f, STRICH))],
  (f) => [weg('M12 38H46V54H12Z', HOLZ), oval(46, 46, 5, 8, '#ecd3ad', STRICH), oval(12, 46, 5, 8, HOLZ, STRICH), weg('M24 38Q22 28 30 26Q32 34 24 38Z', f)],
  (f) => [weg('M20 56L14 38L22 24L30 38V56Z', f), weg('M30 56V32L38 14L46 34L42 56Z', f), weg('M38 14L37 56M22 24L22 56', 'none', { stroke: '#fff', 'stroke-width': 1.6, opacity: 0.8 })],
  (f) => [weg('M22 56Q18 30 34 16Q42 14 44 22'), weg('M37 22H51L53 34Q48 31 44 35Q40 31 35 34Z', f), weg('M20 34H32L34 45Q30 42 26 46Q22 42 18 45Z', f)],
  (f) => [weg('M8 56Q8 50 16 50H52V56Z', '#fff7e0'), kreis(30, 36, 17, f, STRICH), weg('M30 36q4-4 6 1t-7 7t-10-8t12-12', 'none')],
  (f) => [weg('M10 56V30M50 56V30M10 34Q30 48 50 34'), [[17, 41], [30, 45], [43, 41]].map(([x, y], i) => weg(`M${x - 5} ${y - 3}H${x + 5}L${x} ${y + 8}Z`, i === 1 ? '#fff' : f))],
];
export const fundbild = (nr) => bild('ortswesen', FUNDE[nr % FUND_ARTEN](FUNDFARBEN[Math.floor(nr / FUND_ARTEN) % FUNDFARBEN.length]));
const paeckchen = () => bild('ortswesen', weg('M10 32Q30 20 50 32L46 56H14Z', LAUB), weg('M30 27V56M12 42H48', 'none', { stroke: '#f2b632', 'stroke-width': 4 }), weg('M30 27Q18 10 16 22Q18 28 30 27Q42 28 44 22Q42 10 30 27Z', '#f2b632'));
const funken = () => el('span', { class: 'funken' }, Array.from({ length: 10 }, (_, i) => el('i', { style: `--w:${i * 36}deg` })));
const begleiter = () => svg('svg', { viewBox: '10 6 40 40', class: 'ortswesen', 'aria-hidden': 'true' }, wesen(30, 28));

// Der Knopf auf der Karte. Gibt es dort etwas Neues, trägt er einen Punkt. Er pulst nicht: Das Spiel drängt nicht (Regel 28).
export const lichtungsknopf = (profil, geh) => el('button', { class: 'lichtungsknopf', 'aria-label': '✿', onclick: geh },
  svg('svg', { viewBox: '0 0 60 60', 'aria-hidden': 'true' }, kreis(12, 22, 9, LAUB), kreis(48, 22, 9, LAUB), kreis(30, 15, 10, LAUB), oval(30, 43, 27, 14, '#cfe8b4', STRICH), svg('g', { transform: 'translate(10 18) scale(.7)' }, wesen(28, 26)), bluete(47, 46, 3.4)),
  gibtNeues(profil) && el('i', { class: 'neues' }));

// ---------- Der Anfang: Der Begleiter schlüpft ----------
// Drei Tipps auf das Ei, jeder macht den Riss größer. Tippt das Kind nicht, zeigt die Hand darauf.
export function zeigeSchluepfen(farbe, fertig) {
  let tipps = 0;
  const knopf = el('button', { class: 'brutei', 'aria-label': '●', onclick: async () => {
    if (tipps >= 3) return;
    tipps += 1;
    knopf.replaceChildren(tipps < 3 ? bild('ortswesen', ei(farbe, 1, tipps)) : bild('ortswesen', ei(farbe, 1, 3)));
    bewege(knopf, 'nein');
    if (tipps < 3) return;
    const meiner = laufNr();
    await warte(900);
    if (meiner !== laufNr()) return;
    const w = begleiter();
    knopf.replaceChildren(w, funken());
    bewege(w.firstChild, 'hopp');
    los.classList.remove('versteckt');
  } }, bild('ortswesen', ei(farbe, 1, 0)));
  const los = el('button', { class: 'gross puls versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  zeige(el('div', { class: 'kopf' }), el('div', { class: 'buehne' }, knopf), el('div', { class: 'weiter' }, los));
  const meiner = laufNr();
  warte(1500).then(() => { if (meiner === laufNr() && tipps === 0) handZu(knopf); });
}

// ---------- Die Lichtung ----------
// profil(): das Kind, immer frisch. sichere(lichtung) merkt sie. zuOrt(id) führt zum Baum eines Wesens. naechster: der
// Ort, an dem es weitergeht. Ist das Regal leer und wächst dort noch nichts, liegt sein leerer Umriss darin.
export function zeigeLichtung({ profil, sichere, zurueck, zuOrt, naechster }) {
  const l = () => lichtungVon(profil());
  const wiese = el('div', { class: 'wiese', onclick: (e) => { if (e.target === wiese) blase(null); } });
  const regal = el('div', { class: 'regal' });
  const zeichne = (ding) => (ding === 'ich' ? begleiter() : fundNr(ding) >= 0 ? fundbild(fundNr(ding)) : ortswesen(ding, profil().staende[ding].gewachsen));
  const setze = (e, x, y) => { e.style.left = `${x}%`; e.style.top = `${y}%`; e.style.zIndex = String(Math.round(y)); };

  // Ein Tipp auf ein Wesen: Es hüpft und zeigt, aus welchem Ort es kommt. Ein Tipp auf das Schild führt dorthin.
  let offen = null;
  function blase(ding, x, y) {
    offen?.e.remove();
    const war = offen?.ding;
    offen = null;
    if (!ding || war === ding || !AUSSEHEN[ding]) return;
    const e = el('button', { class: 'blase', 'aria-label': '→', onclick: () => zuOrt(ding) }, schild(ding));
    e.style.left = `${Math.min(86, Math.max(14, x))}%`; e.style.top = `max(138px, ${y}%)`;
    offen = { ding, e };
    wiese.append(e);
  }

  function stelleAuf(ding, [x, y], neu = false) {
    let zug = null, gezogen = false;
    const e = el('button', { class: `ding${neu ? ' neu' : ''}`, 'aria-label': ding === 'ich' ? '☺' : '●',
      onclick: () => {
        if (gezogen) { gezogen = false; return; }
        const p = l().plaetze[ding] ?? ICH_PLATZ;
        bewege(e, 'hopp'); blase(ding, ...p);
      },
      onpointerdown: (ev) => { gezogen = false; zug = { x: ev.clientX, y: ev.clientY }; e.setPointerCapture(ev.pointerId); },
      onpointermove: (ev) => {
        if (!zug || (!gezogen && Math.hypot(ev.clientX - zug.x, ev.clientY - zug.y) < 8)) return;
        if (!gezogen) { gezogen = true; blase(null); e.classList.add('gezogen'); }
        const r = wiese.getBoundingClientRect(), tief = ding !== 'ich' && ev.clientY > r.bottom;
        // Der Finger hält das Ding in der Mitte, sein Fuß steht etwas darunter
        setze(e, ((ev.clientX - r.left) / r.width) * 100, ((ev.clientY - r.top + 26) / r.height) * 100);
        regal.classList.toggle('nimmt', tief);
      },
      onpointerup: (ev) => {
        zug = null;
        if (!gezogen) return;
        e.classList.remove('gezogen'); regal.classList.remove('nimmt');
        const r = wiese.getBoundingClientRect();
        if (ding !== 'ich' && ev.clientY > r.bottom) { sichere(raeumeWeg(l(), ding)); e.remove(); fuelleRegal(); return; }
        sichere(stelle(l(), ding, ((ev.clientX - r.left) / r.width) * 100, ((ev.clientY - r.top + 26) / r.height) * 100));
        setze(e, ...l().plaetze[ding]);
      },
      onpointercancel: () => { zug = null; gezogen = false; e.classList.remove('gezogen'); regal.classList.remove('nimmt'); setze(e, ...(l().plaetze[ding] ?? ICH_PLATZ)); },
    }, zeichne(ding));
    setze(e, x, y);
    wiese.append(e);
    return e;
  }

  // Das Regal: alles, was noch keinen Platz hat. Ein Tipp stellt es dorthin, wo am meisten frei ist.
  function fuelleRegal() {
    regal.replaceChildren(...imRegal(profil()).map((ding) => el('button', { class: 'imregal', 'aria-label': '↑', onclick: () => {
      if (istVoll(l())) { bewege(regal, 'nein'); return; }
      const platz = freierPlatz(l());
      sichere(stelle(l(), ding, ...platz));
      blase(null); stelleAuf(ding, l().plaetze[ding], true); fuelleRegal();
    } }, zeichne(ding))));
    if (!regal.firstChild && naechster && !profil().staende[naechster]?.gewachsen) {
      regal.append(el('button', { class: 'imregal', 'aria-label': '→', onclick: () => zuOrt(naechster) }, ortswesen(naechster, 0)));
    }
  }

  // Ein Päckchen liegt vorn. Ein Tipp packt es aus, das Fundstück kommt ins Regal oder gleich auf die Wiese.
  function legePaeckchen() {
    if (l().wartet === 0) return;
    const e = el('button', { class: 'ding paeckchen', 'aria-label': '?', onclick: () => {
      sichere(packeAus(l()));
      const ding = `f${l().funde - 1}`;
      e.remove(); blase(null);
      if (!istVoll(l())) {
        sichere(stelle(l(), ding, ...freierPlatz(l())));
        stelleAuf(ding, l().plaetze[ding], true).append(funken());
      } else fuelleRegal();
      bewege(ich, 'hopp');
      legePaeckchen();
    } }, paeckchen());
    setze(e, 50, 84); e.style.zIndex = '120';
    wiese.append(e);
  }

  zeige(el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), null, leer()), wiese, regal);
  const ich = stelleAuf('ich', l().plaetze.ich ?? ICH_PLATZ);
  for (const [ding, platz] of Object.entries(l().plaetze)) if (ding !== 'ich' && (fundNr(ding) >= 0 || profil().staende[ding]?.gewachsen > 0)) stelleAuf(ding, platz);
  fuelleRegal();
  legePaeckchen();
  // Steht noch nichts auf der Wiese, zeigt die Hand einmal ins Regal.
  const erstes = regal.firstChild;
  if (erstes && Object.keys(l().plaetze).every((d) => d === 'ich')) handZu(erstes);
}
