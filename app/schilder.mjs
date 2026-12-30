// Die Schilder (Entscheidung 64): Jeder Ort hat auf der Karte sein eigenes kleines Bild, damit ein Kind ihn
// wiederfindet, ohne zu lesen. Es zeigt das Hauptbild des Ortes, so einfach wie möglich. Alle im Kästchen 48 × 48.
// Ein Ort ohne Schild fällt in test/schilder.test.mjs auf.
import { svg } from './basis.mjs';

const T = '#1f2a24', B = '#2f6fd6', G = '#f2b632', R = '#d2483c', N = '#2e6b4f', H = '#cfe3f5', W = '#ffffff', L = '#b9b19c';
const kreis = (cx, cy, r, fill, mehr = {}) => svg('circle', { cx, cy, r, fill, ...mehr });
const eck = (x, y, width, height, fill, mehr = {}) => svg('rect', { x, y, width, height, fill, ...mehr });
const linie = (d, stroke = T, dicke = 2.5, mehr = {}) => svg('path', { d, fill: 'none', stroke, 'stroke-width': dicke, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...mehr });
const text = (x, y, s, groesse = 16, fill = T) => svg('text', { x, y, 'font-size': groesse, 'font-weight': 800, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill }, s);
const reihe = (n, wie) => Array.from({ length: n }, (_, i) => wie(i));
const RAND = { stroke: T, 'stroke-width': 1.5 }, STRICHEL = { 'stroke-dasharray': '3 3' };
// Ein Gitter aus s Spalten und z Zeilen. farbe(spalte, zeile) färbt ein Kästchen.
const gitter = (x, y, s, z, k, farbe, stroke = T, dicke = 1) => reihe(z, (j) => reihe(s, (i) => eck(x + i * k, y + j * k, k, k, farbe(i, j), { stroke, 'stroke-width': dicke })));
const punkte = (x, y, s, z, k, r, farbe) => reihe(z, (j) => reihe(s, (i) => kreis(x + i * k, y + j * k, r, farbe(i, j))));
// Stange aus Würfeln, unten bei y
const stange = (x, y, n, farbe, k = 6) => reihe(n, (i) => eck(x, y - (i + 1) * k, k, k, farbe, { stroke: W, 'stroke-width': 0.8 }));
const tortenstueck = (r, von, bis) => {
  const p = (g) => `${24 + r * Math.cos((g * Math.PI) / 180)} ${24 - r * Math.sin((g * Math.PI) / 180)}`;
  return `M24 24L${p(von)}A${r} ${r} 0 ${bis - von > 180 ? 1 : 0} 0 ${p(bis)}Z`;
};
const zeichen = (z) => text(24, 25, z, 34);
// Drei Zeilen untereinander wie beim schriftlichen Rechnen, davor das Rechenzeichen
const untereinander = (z) => [punkte(24, 9, 3, 1, 8, 3, () => B), punkte(24, 21, 3, 1, 8, 3, () => G), text(9, 21, z, 18), linie('M5 30H44'), punkte(24, 39, 3, 1, 8, 3, () => L)];

export const SCHILDER = {
  zehn: () => [gitter(4, 16, 5, 2, 8, () => W), punkte(8, 20, 5, 2, 8, 3, (i, j) => (j === 0 || i < 2 ? B : 'none'))],
  plus: () => [text(14, 15, '+', 28, B), text(34, 33, '−', 28, R), linie('M10 42L38 6', L, 2)],
  doppelt: () => [punkte(8, 14, 2, 3, 9, 3.6, () => B), punkte(31, 14, 2, 3, 9, 3.6, () => G), linie('M24 5V43', T, 2, STRICHEL)],
  vergleich: () => zeichen('<'),
  fuenf: () => [linie('M2 24H46', T, 2), reihe(5, (i) => kreis(6 + i * 6, 24, 3.6, B)), reihe(2, (i) => kreis(39 + i * 6 - 3, 24, 3.6, G)), text(17, 11, '5', 14, B)],
  stellen: () => [stange(12, 44, 6, B), eck(25, 38, 6, 6, G), eck(34, 38, 6, 6, G), eck(25, 29, 6, 6, G)],
  zwanzig: () => [linie('M4 34H44', T, 2), linie('M7 34Q16 12 25 34', B, 3), linie('M25 34Q32 18 39 34', G, 3), text(25, 42, '10', 11)],
  hundert: () => [gitter(4, 4, 8, 8, 5, (i, j) => (i === 4 && j === 3 ? G : i === 4 || j === 3 ? H : W))],
  bis100: () => [stange(5, 40, 5, B), stange(12, 40, 5, B), text(24, 26, '+', 18), stange(32, 40, 5, G), eck(40, 34, 6, 6, G)],
  uebertrag: () => [stange(10, 42, 4, B), stange(10, 18, 2, G), eck(8.5, 4.5, 9, 39, 'none', { stroke: T, 'stroke-width': 2, rx: 2 }), linie('M23 24H40M34 18L40 24L34 30', N, 3)],
  muster: () => [2, 4, 6].map((n, i) => stange(6 + i * 9, 42, n, B)).concat(eck(33, 1, 8, 41, 'none', { stroke: R, 'stroke-width': 2, 'stroke-dasharray': '3 3' })),
  mal: () => [reihe(3, (j) => eck(4, 6 + j * 13, 40, 10, H, { rx: 5 })), ...reihe(3, (j) => punkte(10, 11 + j * 13, 4, 1, 9.3, 3.2, () => B))],
  teilen: () => [[13, 15], [35, 15], [24, 35]].map(([x, y]) => [kreis(x, y, 9.5, W, RAND), kreis(x - 3.5, y, 2.6, B), kreis(x + 3.5, y, 2.6, B)]),
  einmaleins: () => [eck(3, 3, 42, 26, 'none', { stroke: B, 'stroke-width': 2, rx: 3 }), ...reihe(3, (j) => punkte(9, 9 + j * 7, 6, 1, 6, 2.2, () => B)),
    eck(3, 32, 42, 13, 'none', { stroke: G, 'stroke-width': 2, rx: 3 }), punkte(9, 38.5, 6, 1, 6, 2.2, () => G)],
  muenzen: () => [kreis(18, 19, 14, G, RAND), text(18, 20, '10', 13), kreis(34, 34, 10, '#d08a55', RAND), text(34, 35, '2', 12)],
  tausch: () => [punkte(6, 14, 2, 4, 7, 2.7, () => B), punkte(26, 28, 4, 2, 6, 2.7, () => G), linie('M19 10Q34 6 36 19M31 15L36 20L41 15', N, 2.5)],
  uhr: () => [kreis(24, 24, 20, W, { stroke: T, 'stroke-width': 3 }), linie('M24 24V10', B, 3), linie('M24 24L33 29', T, 4), kreis(24, 24, 2.5, T)],
  hunderter: () => [gitter(3, 8, 6, 6, 4.5, () => B, W), stange(33, 35, 6, G, 4.5), eck(40, 30.5, 4.5, 4.5, R)],
  laengen: () => [eck(6, 10, 26, 8, B, { rx: 2 }), eck(2, 23, 44, 16, '#f3dfa2', RAND), linie(reihe(9, (i) => `M${6 + i * 4.5} 23V${i % 4 === 0 ? 33 : 29}`).join(''), T, 1.5)],
  tausender: () => [eck(6, 16, 26, 26, B), svg('path', { d: 'M6 16L15 6H41L32 16Z', fill: H }), svg('path', { d: 'M32 16L41 6V32L32 42Z', fill: '#1f4f9c' }),
    linie('M12.5 16V42M19 16V42M25.5 16V42M6 22.5H32M6 29H32M6 35.5H32', W, 1)],
  bruch: () => [kreis(24, 24, 19, W, { stroke: T, 'stroke-width': 2 }), svg('path', { d: tortenstueck(19, 0, 90), fill: B }), linie('M24 5V43M5 24H43', T, 2)],
  schriftlich: () => untereinander('+'),
  schriftminus: () => untereinander('−'),
  schriftmal: () => [eck(12, 16, 22, 24, B), eck(34, 16, 10, 24, G), eck(12, 16, 32, 24, 'none', RAND), text(6, 28, '×', 16), linie('M12 10H34M34 10H44', T, 2), linie('M12 7V13M34 7V13M44 7V13', T, 2)],
  symmetrie: () => [svg('path', { d: 'M21 12C6 0 2 20 14 24C4 30 12 42 21 34Z', fill: B }), svg('path', { d: 'M27 12C42 0 46 20 34 24C44 30 36 42 27 34Z', fill: G }), linie('M24 4V44', N, 2, STRICHEL)],
  flaeche: () => gitter(4, 8, 5, 4, 8, () => B, W),
  umfang: () => [eck(9, 12, 30, 24, H), linie('M9 12H39V36H9Z', B, 4, { 'stroke-dasharray': '7 5' })],
  runden: () => [svg('path', { d: 'M2 40Q14 38 24 14Q34 38 46 40Z', fill: '#8fd08a' }), kreis(33, 21, 5.5, G, RAND), linie('M39 26L44 33M44 27V33H38', T, 2)],
  schriftgeteilt: () => [eck(12, 16, 22, 24, B), eck(34, 16, 10, 24, G), eck(12, 16, 32, 24, 'none', RAND), text(6, 28, '÷', 16), linie('M23 10V4M39 10V4M20 7L23 11L26 7M36 7L39 11L42 7', N, 2)],
  grosszahl: () => [eck(2, 14, 21, 22, H, RAND), eck(25, 14, 21, 22, W, RAND), punkte(6.5, 25, 3, 1, 6, 2.4, () => B), punkte(29.5, 25, 3, 1, 6, 2.4, () => G)],
  bruchvgl: () => [eck(4, 10, 40, 11, W, RAND), eck(4, 10, 20, 11, B), eck(4, 27, 40, 11, W, RAND), eck(4, 27, 30, 11, G), linie('M24 10V21M14 27V38M24 27V38M34 27V38', T, 1.5)],
  erweitern: () => [eck(4, 10, 40, 12, W, RAND), eck(4, 10, 20, 12, B), eck(4, 26, 40, 12, W, RAND), eck(4, 26, 20, 12, G), linie('M24 10V22', T, 1.5), linie(reihe(7, (i) => `M${9 + i * 5} 26V38`).join(''), T, 1.2), linie('M24 4V44', R, 2, STRICHEL)],
  dezimal: () => [eck(4, 8, 40, 12, B, RAND), eck(4, 27, 40, 12, W, RAND), eck(4, 27, 12, 12, B), linie(reihe(9, (i) => `M${8 + i * 4} 8V20M${8 + i * 4} 27V39`).join(''), T, 1)],
  hundertstel: () => [gitter(4, 4, 10, 10, 4, (i, j) => (i < 3 || (i === 3 && j > 5) ? B : W), T, 0.5)],
  negativ: () => [eck(2, 24, 44, 22, '#8fbbe6'), linie('M24 4V44', T, 2), linie('M19 9H29M19 16H29M19 32H29M19 39H29', T, 2), linie('M14 24H34', T, 3.5), text(9, 14, '+', 15), text(39, 36, '−', 18)],
  prozent: () => zeichen('%'),
  volumen: () => [[3, 25], [16, 25], [16, 12], [3, 12]].map(([x, y]) => eck(x, y + 5, 13, 13, y > 20 ? B : '#7fa9ea', { stroke: W, 'stroke-width': 1.2 })).concat(
    svg('path', { d: 'M3 17L15 6H41L29 17Z', fill: H, stroke: W, 'stroke-width': 1.2 }), svg('path', { d: 'M29 17L41 6V32L29 43Z', fill: '#1f4f9c', stroke: W, 'stroke-width': 1.2 }), linie('M16 17L28 6M29 30L41 19', W, 1.2)),
  verhaeltnis: () => [4, 26].map((x) => [eck(x, 6, 18, 36, W, { ...RAND, rx: 4 }), kreis(x + 9, 14, 3.4, B), kreis(x + 5.5, 26, 3, G), kreis(x + 12.5, 26, 3, G), kreis(x + 9, 35, 3, G)]),
  winkel: () => [svg('path', { d: 'M8 38H30A22 22 0 0 0 23.6 22.4Z', fill: H, stroke: B, 'stroke-width': 1.5 }), linie('M8 38H44', T, 3), linie('M8 38L34 12', B, 3)],
  koordinaten: () => [linie('M16 6V40M25 6V40M34 6V40M8 31H43M8 22H43M8 13H43', L, 1.5), linie('M8 40H44', B, 3), linie('M8 40V5', G, 3), kreis(34, 13, 5, R)],
  kette: () => [linie('M2 24H46', L, 2), kreis(8, 24, 5.5, B), svg('path', { d: 'M20 17L26 29H14Z', fill: G }), kreis(32, 24, 5.5, B), svg('path', { d: 'M42 17L47 29H37Z', fill: G })],
  formen: () => [svg('path', { d: 'M13 4L23 21H3Z', fill: G, ...RAND }), eck(28, 5, 16, 16, '#5fa36e', RAND), kreis(13, 35, 9, B, RAND), svg('path', { d: 'M36 26L45 32.5L41.5 43H30.5L27 32.5Z', fill: '#e98b80', ...RAND })],
  wachsen: () => [1, 2, 4, 7].map((n, i) => [stange(4 + i * 11, 44, i ? [0, 1, 2, 4][i] : 1, B), i > 0 && stange(4 + i * 11, 44 - [0, 1, 2, 4][i] * 6, [0, 1, 2, 3][i], G)]),
  balken: () => [linie('M6 5V42H45', T, 2.5), eck(11, 24, 8, 17, B), eck(23, 10, 8, 31, B), eck(35, 30, 8, 11, B)],
  anteil: () => [reihe(3, (i) => eck(3 + i * 14.5, 9, 13, 30, i < 2 ? H : W, { ...RAND, rx: 2 })), ...reihe(3, (i) => punkte(9.5 + i * 14.5, 16, 1, 3, 8, 3, () => (i < 2 ? B : L)))],
  bruchplus: () => [eck(4, 7, 20, 10, B, RAND), eck(24, 7, 10, 10, G, RAND), eck(4, 29, 40, 12, W, RAND), eck(4, 29, 30, 12, H, RAND), linie('M14 29V41M24 29V41M34 29V41', T, 1.5), linie('M34 4V45', R, 2, STRICHEL)],
  dezimalplus: () => [eck(4, 8, 28, 12, B), eck(32, 8, 12, 12, G), eck(4, 27, 8, 12, G), eck(4, 8, 40, 12, 'none', RAND), eck(4, 27, 40, 12, 'none', RAND), linie(reihe(9, (i) => `M${8 + i * 4} 8V20M${8 + i * 4} 27V39`).join(''), T, 1)],
  rest: () => [[4, 5], [26, 5], [4, 26]].flatMap(([x, y]) => [eck(x, y, 18, 17, H, { ...RAND, rx: 4 }), punkte(x + 5, y + 5, 2, 2, 8, 2.8, () => B)]).concat([kreis(31, 35, 4, G, RAND), kreis(41, 35, 4, G, RAND)]),
  vorrang: () => [kreis(8, 13, 3.6, G, RAND), kreis(8, 24, 3.6, G, RAND), ...reihe(3, (j) => j).flatMap((j) => [eck(17, 7 + j * 12, 29, 10, H, { stroke: B, 'stroke-width': 1.5, rx: 5 }), punkte(23, 12 + j * 12, 3, 1, 8.5, 2.8, () => B)])],
  gewicht: () => [eck(6, 22, 16, 20, '#7fa9ea'), linie('M5 8V43H23V8', T, 2.5), linie('M5 15H10M5 22H10M5 29H10M5 36H10', T, 1.5), svg('path', { d: 'M29 24H43L46 43H26Z', fill: '#5b645f', stroke: T, 'stroke-width': 1.5 }), kreis(36, 19, 4.5, 'none', { stroke: '#5b645f', 'stroke-width': 3 }), text(36, 34, '1', 14, W)],
  koerper: () => [svg('path', { d: 'M3 13L10 6H24L17 13Z', fill: '#8cc79a', ...RAND }), eck(3, 13, 14, 14, '#5fa36e', RAND), svg('path', { d: 'M17 13L24 6V20L17 27Z', fill: '#3f7d50', ...RAND }), ...[[17, 34], [26, 34], [35, 34], [26, 25], [26, 43]].map(([x, y]) => eck(x, y - 5, 9, 9, '#5fa36e', RAND))],
  teiler: () => [gitter(4, 5, 6, 2, 6.7, () => G, W), gitter(4, 23, 4, 3, 6.7, () => B, W)].flat(Infinity),
  dreieck: () => [eck(5, 9, 38, 30, W, { ...RAND, ...STRICHEL }), svg('path', { d: 'M5 39H43L17 9Z', fill: B, ...RAND }), linie('M17 11V38', W, 2, STRICHEL)],
  drehen: () => [[4, 26], [4, 35], [13, 35]].map(([x, y]) => eck(x, y, 9, 9, H, RAND)).concat([[26, 6], [35, 6], [26, 15]].map(([x, y]) => eck(x, y, 9, 9, B, RAND)), linie('M7 20A15 15 0 0 1 19 8', R, 3), linie('M14 5L20 8L16 14', R, 3)),
  grossmal: () => [eck(10, 10, 24, 22, B), eck(34, 10, 10, 22, G), eck(10, 32, 24, 12, G), eck(34, 32, 10, 12, '#5fa36e'), eck(10, 10, 34, 34, 'none', RAND), linie('M10 32H44M34 10V44', T, 1.5), linie('M10 5H33M36 5H44M5 10V31M5 34V44', T, 2)],
  chance: () => [svg('path', { d: 'M16 4C16 12 4 16 5 30Q6 45 24 45Q42 45 43 30C44 16 32 12 32 4Z', fill: '#ead9b8', ...RAND }), linie('M15 9H33', T, 2), kreis(16, 33, 5, B, RAND), kreis(28, 35, 5, G, RAND), kreis(22, 23, 5, G, RAND), kreis(34, 25, 5, G, RAND)],
  winkelsumme: () => [svg('path', { d: 'M4 40H44L18 8Z', fill: W, ...RAND }), svg('path', { d: 'M4 40H17A13 13 0 0 0 9 28.5Z', fill: B }), svg('path', { d: 'M44 40H31A13 13 0 0 1 35.8 30Z', fill: G }), svg('path', { d: 'M18 8L13.2 19A12 12 0 0 0 25.5 17.3Z', fill: '#5fa36e' }), linie('M4 40H44L18 8Z', T, 2)],
  vierecke: () => [eck(3, 5, 17, 17, '#5fa36e', RAND), svg('path', { d: 'M28 5H45L41 22H24Z', fill: B, ...RAND }), svg('path', { d: 'M12 26L21 35.5L12 45L3 35.5Z', fill: G, ...RAND }), svg('path', { d: 'M30 27H39L45 44H24Z', fill: '#e98b80', ...RAND })],
  achsen: () => [svg('path', { d: 'M24 14C18 2 3 7 5 20C7 31 18 37 24 43C30 37 41 31 43 20C45 7 30 2 24 14Z', fill: '#c9a0e8', ...RAND }), linie('M24 2V46', R, 3, STRICHEL)],
  kombi: () => [...[12, 36].map((y) => svg('path', { d: `M5 ${y}C5 ${y - 10} 15 ${y - 10} 15 ${y}ZM1 ${y}H19V${y + 3}H1Z`, fill: B, stroke: T, 'stroke-width': 1 })), ...[9, 24, 39].flatMap((y) => [linie(`M20 11L36 ${y}`, N, 1.8), linie(`M20 35L36 ${y}`, L, 1.8), kreis(40, y, 5, G, RAND)])],
  dreieckarten: () => [svg('path', { d: 'M12 4L22 21H2Z', fill: G, ...RAND }), svg('path', { d: 'M27 4V21H46Z', fill: B, ...RAND }), svg('path', { d: 'M2 43H34L46 28Z', fill: '#e98b80', ...RAND }), eck(27, 16, 5, 5, 'none', { stroke: W, 'stroke-width': 1.5 })],
  mittel: () => [eck(6, 23, 10, 21, B), eck(19, 9, 10, 35, B), eck(32, 30, 10, 14, B), linie('M2 22H46', R, 3, STRICHEL)],
  waage: () => [linie('M24 12V40M14 41H34', T, 3), linie('M7 18L41 9', T, 3), linie('M7 18L2 29H13ZM41 9L36 20H47Z', T, 1.5), eck(3, 21, 8, 8, W, { stroke: B, 'stroke-width': 1.5, 'stroke-dasharray': '2 1.5' }), kreis(41.5, 17, 3, G)],
};
// Das Schild eines Ortes als kleines Bild
export const schild = (id, klasse = 'schild') => svg('svg', { viewBox: '0 0 48 48', class: klasse, 'aria-hidden': 'true' }, SCHILDER[id]());
