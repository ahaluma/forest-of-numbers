// Gezeichnete Formen und Dinge, die mehrere Orte, die Rechenzeile und die Knöpfe brauchen (Entscheidungen 67 bis 70).
import { el, svg } from './basis.mjs';

const vieleck = (n) => Array.from({ length: n }, (_, i) => { const w = ((i + (n === 4 ? 0.5 : 0)) * 2 * Math.PI) / n - Math.PI / 2; return [Math.cos(w), Math.sin(w)]; });
// Die Ecken jeder Form in einem Kreis mit Radius 1
const PUNKTE = { '●': [], '▲': vieleck(3), '◣': [[-0.95, 0.5], [-0.35, -0.9], [0.98, 0.5]], '■': vieleck(4), '▬': [[-0.92, -0.42], [0.92, -0.42], [0.92, 0.42], [-0.92, 0.42]], '⬟': vieleck(5), '⬢': vieleck(6) };
// Jede Form hat ihre Farbe
export const FARBE = { '●': 'blau', '▲': 'gelb', '◣': 'gelb', '■': 'moos', '▬': 'moos', '⬟': 'rot', '⬢': 'lila' };
export function ecken(form, cx, cy, r, dreh = 0) {
  const w = (dreh * Math.PI) / 180;
  return PUNKTE[form].map(([x, y]) => [cx + r * (x * Math.cos(w) - y * Math.sin(w)), cy + r * (x * Math.sin(w) + y * Math.cos(w))]);
}
export const punktText = (ps) => ps.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
// klasse: statt der eigenen Farbe, zum Beispiel 'umriss schlecht'
export function form(f, cx, cy, r, { dreh = 0, klasse = `form ${FARBE[f]}` } = {}) {
  return f === '●' ? svg('circle', { class: klasse, cx, cy, r: r * 0.88 }) : svg('polygon', { class: klasse, points: punktText(ecken(f, cx, cy, r, dreh)) });
}
// Eine Form als kleines Bild für die Zeile oder einen Knopf
export const formBild = (f, dreh = 0, r = 21) => svg('svg', { viewBox: '0 0 48 48', class: 'sinnbild', 'aria-hidden': 'true' }, form(f, 24, f === '▲' && dreh === 0 ? 27 : 24, r, { dreh }));

// Kleine Zeichen: eine Ecke (zwei Seiten und ein Punkt) und ein Stab
export const ECKE = () => svg('svg', { viewBox: '0 0 48 48', class: 'sinnbild', 'aria-hidden': 'true' }, svg('path', { class: 'eckwinkel', d: 'M38 10L12 36H42' }), svg('circle', { class: 'eckpunkt', cx: 12, cy: 36, r: 7 }));
// Ein Pfeil, auf dem steht, was mit der Zahl geschieht: 18, Pfeil mit 1/3, ☐ (ein Drittel von 18, Entscheidung 96)
export const vonPfeil = (...inhalt) => el('span', { class: 'vonpfeil' }, el('span', { class: 'vontext' }, ...inhalt),
  svg('svg', { viewBox: '0 0 64 12', 'aria-hidden': 'true' }, svg('path', { class: 'pfeil', d: 'M3 6H60M54 2L60 6L54 10' })));
export const bruchBild = (oben, unten) => el('span', { class: 'bruch' }, el('span', { class: 'zahl' }, String(oben)), el('i', { class: 'bruchstrich' }), el('span', { class: 'zahl' }, String(unten)));
export const STAB = () => svg('svg', { viewBox: '0 0 48 48', class: 'sinnbild', 'aria-hidden': 'true' }, svg('line', { class: 'stab', x1: 12, y1: 40, x2: 36, y2: 8 }));

// Vier Dinge aus dem Wald in einem Kästchen von 24 × 24, die Mitte bei cx, cy
const FORMEN_DER_DINGE = [
  () => [svg('circle', { cx: 12, cy: 14, r: 8, fill: '#d2483c', stroke: '#8f2a22' }), svg('path', { d: 'M12 7V2', stroke: '#8a6a4a', 'stroke-width': 2.5, 'stroke-linecap': 'round' }), svg('path', { d: 'M12.5 5Q17 0 20 3Q17 7 12.5 5Z', fill: '#5fa36e' })],
  () => [svg('path', { d: 'M4 21C1 8 11 2 21 3C22 14 15 22 4 21Z', fill: '#5fa36e', stroke: '#1f4a37' }), svg('path', { d: 'M4 21L16 8', stroke: '#1f4a37', 'stroke-width': 1.5, fill: 'none' })],
  () => [svg('path', { d: 'M5 10Q5 19 12 23Q19 19 19 10Z', fill: '#c98f4e', stroke: '#6d4f33' }), svg('path', { d: 'M3 10Q3 4 12 4Q21 4 21 10Z', fill: '#6d4f33' }), svg('path', { d: 'M12 4V1', stroke: '#6d4f33', 'stroke-width': 2.5, 'stroke-linecap': 'round' })],
  () => [[12, 4.5], [19, 9.5], [16.3, 18], [7.7, 18], [5, 9.5]].map(([cx, cy]) => svg('circle', { cx, cy, r: 4.3, fill: '#c9a0e8', stroke: '#7d55a0' })).concat(svg('circle', { cx: 12, cy: 12, r: 4, fill: '#f2b632', stroke: '#b98510' })),
];
export const ding = (i, cx, cy, k = 24) => svg('g', { transform: `translate(${cx - k / 2} ${cy - k / 2}) scale(${k / 24})` }, FORMEN_DER_DINGE[i]());
export const dingBild = (i) => svg('svg', { viewBox: '0 0 24 24', class: 'sinnbild', 'aria-hidden': 'true' }, FORMEN_DER_DINGE[i]());
// Zwei Dinge zusammen in einem Korb: „Wie viele sind das zusammen?“ ohne Rechenzeichen zwischen Bildern
export const korbBild = (a, b) => svg('svg', { viewBox: '0 0 72 48', class: 'korbbild', 'aria-hidden': 'true' }, svg('path', { class: 'korbhenkel', d: 'M8 26C8 -4 64 -4 64 26' }),
  ding(a, 24, 21, 25), ding(b, 48, 21, 25), svg('path', { class: 'korb', d: 'M4 27H68L61 46H11Z' }));
