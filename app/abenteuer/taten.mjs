// Das Abenteuer: Aufgaben, in denen die Rechnung selbst die Handlung ist (Entscheidung 89). Die Logik bleibt die des
// Ortes, nur das Bild ist ein anderes: Bei „Fläche“ pflanzt das Kind genau so viele Blumen, wie ins Beet passen. Bei
// „Teilen mit Rest“ steigen Frösche in Boote, und wer keinen Platz findet, bleibt am Ufer.
// Alle anderen Orte zeigen ihr Bild von der Karte.
import { svg, klinge } from '../basis.mjs';
import { flaecheBild } from '../orte/flaeche.mjs';
import { punkteBild } from '../orte/rest.mjs';

const BLUETEN = ['#ff8fb1', '#ffd23f', '#c99cff'];
// Ein Feld im Beet. da: leere Erde, gut und schlecht: eine Blume, loch: hier fehlt eine.
function feld({ x, y, kante, klasse, i }) {
  const mx = x + kante / 2, my = y + kante / 2, erde = svg('rect', { class: `erde ${klasse}`, x: x + 0.5, y: y + 0.5, width: kante - 1, height: kante - 1, rx: 3 });
  if (klasse === 'da') return [erde, svg('circle', { class: 'mulde', cx: mx, cy: my, r: 3.5 })];
  if (klasse === 'loch') return [erde];
  return [erde, svg('g', { class: 'pflanze rein', style: `animation-delay:${Math.min(i * 0.03, 0.9)}s` },
    [0, 72, 144, 216, 288].map((w) => svg('circle', { cx: mx + Math.sin((w * Math.PI) / 180) * 5.6, cy: my - Math.cos((w * Math.PI) / 180) * 5.6, r: 4.6, fill: klasse === 'gut' ? BLUETEN[i % 3] : '#e79a92' })),
    svg('circle', { class: 'bluetenmitte', cx: mx, cy: my, r: 6.6 }))];
}
// Ein Frosch: grün, mit zwei Augen. Ein leerer Platz ist rot gestrichelt wie auf der Karte.
function frosch(p, klasse) {
  if (klasse === 'fehlpunkt') return svg('circle', { class: 'punkt fehlpunkt', cx: p.x, cy: p.y, r: 6.5 });
  return svg('g', { class: `frosch ${klasse}` }, [-3.6, 3.6].map((d) => svg('circle', { cx: p.x + d, cy: p.y - 5, r: 3 })), svg('circle', { cx: p.x, cy: p.y, r: 6.5 }),
    [-3.4, 3.4].map((d) => svg('circle', { class: 'auge', cx: p.x + d, cy: p.y - 5, r: 1.3 })));
}
// Ein Boot von oben: spitz am Bug, darin die Plätze
const boot = (p) => svg('path', { class: 'boot', d: `M${p.x} ${p.y + 8}Q${p.x + 25} ${p.y - 10} ${p.x + 50} ${p.y + 8}V${p.y + 48}Q${p.x + 48} ${p.y + 58} ${p.x + 38} ${p.y + 58}H${p.x + 12}Q${p.x + 2} ${p.y + 58} ${p.x} ${p.y + 48}Z` });

// Das Pflanzen raschelt, die Frösche platschen, noch bevor man sieht, ob es stimmt
const mitTon = (bild, name) => ({ ...bild, spiele: (erg) => { klinge(name); return bild.spiele(erg); } });
const TATEN = {
  flaeche: (ort) => ({ ...ort, bild: (r) => mitTon(flaecheBild(r, { quadrat: feld }), 'blatt') }),
  rest: (ort) => ({ ...ort, bild: (r) => (r.bild === 'punkte' ? mitTon(punkteBild(r, { punkt: frosch, kasten: boot }), 'platsch') : ort.bild(r)) }),
};
export const mitTat = (ort) => TATEN[ort.id]?.(ort) ?? ort;
