// Forest of Numbers: Figuren mit genauen Ecken zeichnen (src/formen.mjs), dazu die Zeichen für Seiten, Winkel und
// Parallelen (Entscheidungen 85 bis 87).
import { svg } from './basis.mjs';
import { punktText } from './formen.mjs';

export const bogenmass = (w) => (w * Math.PI) / 180;
// Punkte so groß wie möglich in den Kasten mit der Mitte cx, cy legen
export function passeEin(punkte, cx, cy, breit, hoch) {
  const xs = punkte.map((p) => p[0]), ys = punkte.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min(breit / (x1 - x0), hoch / (y1 - y0));
  return punkte.map(([x, y]) => [cx + (x - (x0 + x1) / 2) * k, cy + (y - (y0 + y1) / 2) * k]);
}
export const vieleck = (punkte, klasse) => svg('polygon', { class: klasse, points: punktText(punkte) });
export const kleinBild = (...teile) => svg('svg', { viewBox: '0 0 48 48', class: 'sinnbild', 'aria-hidden': 'true' }, teile.flat(Infinity).filter(Boolean));

// Ein kleines Bild in ein größeres setzen: linke obere Ecke x, y und Seite s
export function setze(bild, x, y, s) {
  bild.setAttribute('class', '');
  for (const [k, v] of Object.entries({ x, y, width: s, height: s })) bild.setAttribute(k, v);
  return bild;
}

// Ein Dreieck aus seinen drei Winkeln (links, rechts, oben) oder seinen drei Seiten (unten, rechts, links)
export function dreieckAusWinkeln([a, b], dreh = 0) {
  const s = (w) => Math.sin(bogenmass(w)), l = s(b) / s(a + b), p = [[0, 0], [1, 0], [l * Math.cos(bogenmass(a)), -l * s(a)]], c = Math.cos(bogenmass(dreh)), d = s(dreh);
  return p.map(([x, y]) => [x * c - y * d, x * d + y * c]);
}
export function dreieckAusSeiten([u, r, l]) {
  const x = (u * u + l * l - r * r) / (2 * u);
  return [[0, 0], [u, 0], [x, -Math.sqrt(l * l - x * x)]];
}

const einheit = ([ax, ay], [bx, by]) => { const l = Math.hypot(bx - ax, by - ay); return [(bx - ax) / l, (by - ay) / l]; };
// Ein rechtes Winkelzeichen in der Ecke i, an die Seite zur nächsten Ecke gelegt. Passt es nicht, ist der Winkel nicht
// recht.
export function eckquadrat(punkte, i, s, klasse) {
  const p = punkte[i], n = punkte.length, a = einheit(p, punkte[(i + 1) % n]), b = einheit(p, punkte[(i + n - 1) % n]), dreh = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : -1, q = [-a[1] * dreh, a[0] * dreh];
  return vieleck([p, [p[0] + a[0] * s, p[1] + a[1] * s], [p[0] + (a[0] + q[0]) * s, p[1] + (a[1] + q[1]) * s], [p[0] + q[0] * s, p[1] + q[1] * s]], `eckquadrat ${klasse}`);
}
// Eine Seite über beide Enden verlängert
export function gestreckt([a, b], weit, klasse) {
  const e = einheit(a, b);
  return svg('line', { class: klasse, x1: a[0] - e[0] * weit, y1: a[1] - e[1] * weit, x2: b[0] + e[0] * weit, y2: b[1] + e[1] * weit });
}
// Kleine Striche quer auf einer Seite: Seiten mit gleich vielen Strichen sind gleich lang.
export function striche([a, b], n, klasse = '') {
  const e = einheit(a, b), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return Array.from({ length: n }, (_, i) => { const d = (i - (n - 1) / 2) * 6, x = m[0] + e[0] * d, y = m[1] + e[1] * d; return svg('line', { class: `seitenstrich ${klasse}`, x1: x - e[1] * 7, y1: y + e[0] * 7, x2: x + e[1] * 7, y2: y - e[0] * 7 }); });
}

// ---------- Zeichen ----------
// Stäbe nebeneinander: gleich lange haben dieselbe Farbe
const STABFARBEN = { '▮': 'blau', '▯': 'gelb', '▫': 'rot' }, STABHOEHE = { '▮': 34, '▯': 22, '▫': 12 };
export const staebe = (zeichen) => kleinBild([...zeichen].map((z, i, l) => svg('rect', { class: `form ${STABFARBEN[z]}`, x: 24 + (i - l.length / 2) * (l.length > 3 ? 11 : 14) + 1.5, y: 41 - STABHOEHE[z], width: l.length > 3 ? 8 : 10, height: STABHOEHE[z], rx: 3 })));
// Ein Winkel als Bild: spitz, recht oder stumpf. Die gestrichelte Linie zeigt die rechte Ecke zum Vergleich.
export function winkelZeichen(zeichen) {
  const w = { '<': 48, '=': 90, '>': 132 }[zeichen.at(1)], x = zeichen.at(1) === '>' ? 24 : 12, p = (g, r) => [x + r * Math.cos(bogenmass(g)), 40 - r * Math.sin(bogenmass(g))].map((v) => v.toFixed(1)).join(' ');
  return kleinBild(w === 90 ? svg('rect', { class: 'eckquadrat recht', x, y: 27, width: 13, height: 13 }) : [svg('path', { class: 'winkel blau', d: `M${x} 40L${p(0, 15)}A15 15 0 0 0 ${p(w, 15)}Z` }), svg('line', { class: 'vergleichslinie', x1: x, x2: x, y1: 40, y2: 8 })],
    svg('path', { class: 'winkelarme', d: `M${x + (x > 12 ? 21 : 31)} 40H${x}L${p(w, w > 90 ? 28 : 33)}` }));
}
// ∟ rechte Ecke, ∥ parallele Seiten, ▮ gleich lange Seiten
export const eigenschaftsZeichen = (z) => (z === '∟' ? kleinBild(svg('rect', { class: 'eckquadrat recht', x: 10, y: 23, width: 15, height: 15 }), svg('path', { class: 'winkelarme', d: 'M40 38H10V8' }))
  : z === '∥' ? kleinBild(svg('path', { class: 'parallelen', d: 'M12 40L24 8M26 40L38 8' })) : staebe('▮▮'));
