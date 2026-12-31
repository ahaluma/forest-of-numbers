// Forest of Numbers: weitere Ebenen im freien Spiel (app/ebenen.mjs) für die Orte mit Formen, Flächen, Winkeln und
// Folgen aus Figuren.
import { svg } from '../basis.mjs';
import { ECKE, STAB } from '../formen.mjs';
import { drehPfeil } from '../muster.mjs';
import { kleinBild, eigenschaftsZeichen, staebe, winkelZeichen, eckquadrat, striche, dreieckAusSeiten, dreieckAusWinkeln, passeEin } from '../figuren.mjs';
import { LUECKE, B, G, Q, T, K, R, L, W, V, reihe, gitter, streifen, amKreis, stueck, quader } from '../bausteine.mjs';

const QUADRAT = () => kleinBild(svg('rect', { class: 'fl blau', x: 8, y: 8, width: 32, height: 32 }));
const ACHSE = () => kleinBild(V([[21, 10], [21, 38], [6, 24]], 'blau'), V([[27, 10], [27, 38], [42, 24]], 'gelb'), L(24, 2, 24, 46, 'gestrichelt'));
// Ein Kästchen an- oder ausschalten. feld: die belegten Nummern, aufsteigend
const schalte = (feld, i) => (feld.includes(i) ? feld.filter((x) => x !== i) : [...feld, i].sort((a, b) => a - b));
const malflaeche = (feld, spalten, zeilen, x, y, k, tipp, farbe = 'blau') => gitter(spalten, zeilen, x, y, k, (i, j) => (feld.includes(j * spalten + i) ? farbe : 'weiss'), (i, j) => tipp({ f: schalte(feld, j * spalten + i) }));
const grad = (n) => [n, '°'];

// Körper aus Kugeln und Stäben: Ecken im Bild, Kanten als Paare
const ring = (n, ab) => reihe(n, (i) => [ab + i, ab + ((i + 1) % n)]);
const prisma = (n, unten, oben) => ({ p: [...unten, ...oben], k: [...ring(n, 0), ...ring(n, n), ...reihe(n, (i) => [i, n + i])] });
const sechseck = (y) => reihe(6, (i) => { const [x, h] = amKreis(0, 0, 90, i * 60); return [160 + x, y + h * 0.36]; });
const KOERPER = [
  prisma(4, [[70, 210], [190, 210], [250, 160], [130, 160]], [[70, 90], [190, 90], [250, 40], [130, 40]]),
  { p: [[60, 200], [200, 210], [266, 150], [126, 140], [165, 26]], k: [...ring(4, 0), ...reihe(4, (i) => [i, 4])] },
  prisma(3, [[70, 200], [220, 214], [250, 150]], [[70, 70], [220, 84], [250, 20]]),
  { p: [[60, 180], [190, 220], [262, 160], [160, 28]], k: [...ring(3, 0), ...reihe(3, (i) => [i, 3])] },
  prisma(6, sechseck(198), sechseck(58)),
];
// Welche der vier Linien Achsen eines Musters aus 5 × 5 Kästchen sind: senkrecht, waagerecht, zwei schräge
const SPIEGEL = [([i, j]) => [4 - i, j], ([i, j]) => [i, 4 - j], ([i, j]) => [j, i], ([i, j]) => [4 - j, 4 - i]];
const achsenVon = (f) => SPIEGEL.map((s) => f.every((n) => { const [i, j] = s([n % 5, Math.floor(n / 5)]); return f.includes(j * 5 + i); }));
const TEILUNG = [2, 3, 4, 5, 6, 8, 9, 10];
const QUADER = [[[4, 3, 2], [3, 2, 4], [4, 2, 3]], [[5, 2, 2], [2, 2, 5], [5, 2, 2]], [[4, 2, 1], [1, 2, 4], [4, 1, 2]]];

export const EBENEN = {
  flaeche: [
    // Selbst eine Fläche malen: Sie ist so groß wie die Zahl ihrer Kästchen, egal wie sie aussieht.
    { start: { f: [19] }, soll: 5, fund: ({ f }) => f.length > 1 && f.length,
      oben: ({ f }) => [[QUADRAT(), '→', B(f.length)]], bild: ({ f }, tipp) => malflaeche(f, 8, 6, 8, 5, 38, tipp) },
    // Eine Ecke mehr: zwei Rechtecke zusammen
    { start: { a: 2, b: 2 }, regler: [['a', 1, 4, { farbe: 'b' }], ['b', 1, 5, { farbe: 'b' }]],
      oben: ({ a, b }) => [[B(4), '×', B(5), '+', G(a), '×', G(b), '=', 20 + a * b]],
      bild: ({ a, b }) => { const k = 32; return [gitter(4, 5, 34, 36, k, () => 'blau'), gitter(a, b, 34 + 4 * k, 36 + (5 - b) * k, k, () => 'gelb'), T(34 + 2 * k, 232, 4, 'gross blautext'), T(16, 36 + 2.5 * k + 9, 5, 'gross blautext'), T(34 + (4 + a / 2) * k, 232, a, 'gross gelbtext'), T(34 + (4 + a) * k + 16, 36 + (5 - b / 2) * k + 9, b, 'gross gelbtext')]; } },
  ],
  umfang: [
    // Der Rand als Faden: abgewickelt liegt er gerade da.
    { start: { b: 4, h: 2 }, regler: [['b', 1, 7, { farbe: 'a' }], ['h', 1, 5, { farbe: 'b' }]],
      oben: ({ b, h }) => [[B(b), '+', G(h), '+', B(b), '+', G(h), '=', 2 * (b + h)], [2, '×', '(', B(b), '+', G(h), ')', '=', 2 * (b + h)]],
      bild: ({ b, h }) => { const k = 30, x = 160 - (b * k) / 2, y = 12; return [R(x, y, b * k, h * k, 'grau licht', { rx: 0 }), [[x, y, x + b * k, y], [x, y + h * k, x + b * k, y + h * k]].map((p) => L(...p, 'sehrdick blau')), [[x, y, x, y + h * k], [x + b * k, y, x + b * k, y + h * k]].map((p) => L(...p, 'sehrdick gelb')), streifen(12, 192, 26, 296 / 24, [[b, 'blau'], [h, 'gelb'], [b, 'blau'], [h, 'gelb']]), T(12 + (2 * (b + h) * 296) / 24, 244, 2 * (b + h), 'gross')]; } },
    // Ein Faden, 12 lang: Der Rand bleibt gleich, die Fläche nicht.
    { start: { b: 5 }, regler: [['b', 1, 5, { farbe: 'a' }]],
      oben: ({ b }) => [[2, '×', '(', B(b), '+', G(6 - b), ')', '=', 12], [B(b), '×', G(6 - b), '=', Q(b * (6 - b))]],
      bild: ({ b }) => { const k = 44, h = 6 - b, x = 160 - (b * k) / 2, y = 122 - (h * k) / 2; return [gitter(b, h, x, y, k, () => 'gruen licht'), R(x, y, b * k, h * k, 'faden'), T(160, y - 10 < 20 ? y + 34 : y - 10, b, 'gross blautext umrandet'), T(x - 20, 131, h, 'gross gelbtext')]; } },
  ],
  koerper: [
    // Aus Kugeln und Stäben gebaut: Ecken und Kanten zählen
    { start: { i: 0 }, knoepfe: [{ tut: ({ i }) => ({ i: (i + 1) % KOERPER.length }) }], fund: ({ i }) => i,
      oben: ({ i }) => { const o = KOERPER[i]; return [[o.p.length, ECKE(), LUECKE, o.k.length, STAB()]]; },
      bild: ({ i }) => { const o = KOERPER[i]; return [o.k.map(([a, b]) => svg('line', { class: 'stab duenner', x1: o.p[a][0], y1: o.p[a][1], x2: o.p[b][0], y2: o.p[b][1] })), o.p.map(([x, y], n) => [K(x, y, 12, 'dunkel'), T(x, y + 5, n + 1, 'klein hell')])]; } },
  ],
  drehen: [
    // Selbst ein Muster malen und sehen, wie es nach jeder Vierteldrehung aussieht
    { start: { f: [0, 3] }, fund: ({ f }) => f.length > 1 && f.length < 9 && f.join(),
      oben: () => [[4, '×', ...grad(90), '=', ...grad(360)]],
      bild: ({ f }, tipp) => { const dreh = (m) => m.map((n) => { const x = n % 3, y = Math.floor(n / 3); return x * 3 + 2 - y; }); const d1 = dreh(f), d2 = dreh(d1), d3 = dreh(d2); return [malflaeche(f, 3, 3, 8, 50, 50, tipp), R(8, 50, 150, 150, 'rahmen durchlaessig'), [d1, d2, d3].map((m, i) => [svg('g', {}, drehPfeil(i + 1, 196, 42 + i * 83, 20)), gitter(3, 3, 234, 4 + i * 83, 25, (x, y) => (m.includes(y * 3 + x) ? 'gelb' : 'weiss'))])]; } },
    // Ein Blatt, immer weiter gedreht, bis es wieder am Anfang ist: Eine ganze Runde sind 360°.
    { start: { i: 0 }, regler: [['i', 0, TEILUNG.length - 1]],
      oben: ({ i }) => [[B(TEILUNG[i]), '×', ...grad(360 / TEILUNG[i]), '=', ...grad(360)]],
      bild: ({ i }) => { const n = TEILUNG[i]; return [stueck(160, 125, 40, -90, -90 + 360 / n, 'gelb'), reihe(n, (j) => svg('path', { class: `fl ${j ? 'blau licht' : 'blau'}`, transform: `rotate(${(j * 360) / n} 160 125)`, d: 'M160 84C186 62 178 24 160 8C154 34 150 56 160 84Z' })), K(160, 125, 5, 'dunkel')]; } },
  ],
  symmetrie: [
    // Links tippen, rechts malt der Spiegel mit
    { start: { f: [7] }, fund: ({ f }) => f.length > 1 && f.join(),
      oben: ({ f }) => [[B(f.length), '+', G(f.length), '=', 2 * f.length]],
      bild: ({ f }, tipp) => [malflaeche(f, 4, 6, 6, 6, 38, tipp), gitter(4, 6, 162, 6, 38, (i, j) => (f.includes(j * 4 + 3 - i) ? 'gelb' : 'weiss')), L(160, 0, 160, 244, 'achse')] },
  ],
  achsen: [
    // Selbst ein Muster malen. Die Linien, an denen es sich falten lässt, werden grün.
    { start: { f: [12] }, fund: ({ f }) => f.length > 1 && achsenVon(f).some(Boolean) && f.join(),
      oben: ({ f }) => [[ACHSE(), '→', achsenVon(f).filter(Boolean).length]],
      bild: ({ f }, tipp) => { const da = achsenVon(f), o = 60, s = 200, y = 25, linien = [[160, y - 14, 160, y + s + 14], [o - 14, 125, o + s + 14, 125], [o - 10, y - 10, o + s + 10, y + s + 10], [o + s + 10, y - 10, o - 10, y + s + 10]]; return [malflaeche(f, 5, 5, o, y, 40, tipp), linien.map((l, i) => L(...l, `durchlaessig ${da[i] ? 'achse' : 'gestrichelt blass'}`))]; } },
  ],
  vierecke: [
    // Ein Rahmen aus vier Stäben: schief drücken, länger ziehen
    { start: { w: 90, b: 4 }, regler: [['w', 45, 135, { um: 15 }], ['b', 2, 6, { farbe: 'b' }]],
      oben: ({ w, b }) => [[w === 90 ? 4 : 0, eigenschaftsZeichen('∟'), LUECKE, 2, eigenschaftsZeichen('∥'), LUECKE, b === 4 ? 4 : 2, staebe(b === 4 ? '▮▮▮▮' : '▮▮')]],
      bild: ({ w, b }) => { const k = 34, r = (w * Math.PI) / 180, dx = 4 * k * Math.cos(r), h = 4 * k * Math.sin(r), x = 160 - (b * k + dx) / 2, y = 196, p = [[x, y], [x + b * k, y], [x + b * k + dx, y - h], [x + dx, y - h]]; return [V(p, 'hell'), p.map((q, i) => svg('line', { class: `stab ${i % 2 ? 'blaustab' : 'gelbstab'}`, x1: q[0], y1: q[1], x2: p[(i + 1) % 4][0], y2: p[(i + 1) % 4][1] })), w === 90 && p.map((_, i) => eckquadrat(p, i, 18, 'recht')), p.map(([cx, cy]) => K(cx, cy, 8, 'weiss')), p.map((q, i) => striche([q, p[(i + 1) % 4]], b === 4 || i % 2 ? 1 : 2))]; } },
  ],
  dreieck: [
    // Auf halber Höhe abschneiden und umlegen: Aus dem Dreieck wird ein Rechteck.
    { start: { b: 6, h: 4, auf: 0 }, regler: [['b', 4, 8, { farbe: 'a', um: 2 }], ['h', 2, 6, { um: 2, farbe: 'b' }]], knoepfe: [{ tut: (z) => ({ ...z, auf: 1 - z.auf }) }], fund: ({ b, h, auf }) => auf && `${b}|${h}`, soll: 3,
      oben: ({ b, h }) => [[B(b), '×', G(h), '÷', 2, '=', (b * h) / 2], [B(b), '×', h / 2, '=', (b * h) / 2]],
      bild: ({ b, h, auf }) => { const k = 34, x = 160 - (b * k) / 2, y = 214, p = (i, j) => [x + i * k, y - j * k]; return [gitter(b, h, x, y - h * k, k, () => 'weiss'), V([p(0, 0), p(b, 0), p(b / 2, h / 2), p(0, h / 2)], 'blau licht'), V(auf ? [p(b, h / 2), p(b / 2, h / 2), p(b, 0)] : [p(0, h / 2), p(b / 2, h / 2), p(0, h)], 'gelb'), auf ? [V([p(0, h / 2), p(b / 2, h / 2), p(0, h)], 'fehlt'), R(x, y - (h / 2) * k, b * k, (h / 2) * k, 'rahmen')] : null, T(160, 242, b, 'gross blautext'), T(x - 18, y - (h * k) / 2 + 9, h, 'gross gelbtext'), auf && T(x + b * k + 16, y - (h * k) / 4 + 9, h / 2, 'gross')]; } },
  ],
  dreieckarten: [
    // Drei Stäbe: Manche lassen sich zu einem Dreieck schließen, andere sind zu kurz.
    { start: { l: 4, r: 5 }, regler: [['l', 2, 8, { farbe: 'a' }], ['r', 2, 8, { farbe: 'b' }]], fund: ({ l, r }) => (l + r > 6 ? artVon(l, r).join('') : 'offen'),
      oben: ({ l, r }) => [l + r > 6 ? [staebe(artVon(l, r)[0]), LUECKE, winkelZeichen(artVon(l, r)[1])] : [B(l), '+', G(r), l + r < 6 ? '<' : '=', 6]],
      bild: ({ l, r }) => { const k = 26, x = 160 - 3 * k, y = 226, zu = l + r > 6, s = zu ? dreieckAusSeiten([6, r, l])[2] : null, kipp = 0.12, o = zu ? [x + s[0] * k, y + s[1] * k] : null; const stab = (a, b, c) => svg('line', { class: `stab ${c}`, x1: a[0], y1: a[1], x2: b[0], y2: b[1] }); const lo = zu ? o : [x + l * k * Math.cos(kipp), y - l * k * Math.sin(kipp)], ro = zu ? o : [x + 6 * k - r * k * Math.cos(kipp), y - r * k * Math.sin(kipp)];
        return [zu && V([[x, y], [x + 6 * k, y], o], 'hell'), stab([x, y], [x + 6 * k, y], ''), stab([x, y], lo, 'blaustab'), stab([x + 6 * k, y], ro, 'gelbstab'), [[x, y], [x + 6 * k, y], lo, ro].map(([a, b]) => K(a, b, 7, 'weiss')), [[l, 'blaustab', 14], [r, 'gelbstab', 30]].map(([n, c, h]) => zu ? null : stab([20, h], [20 + n * k, h], c))]; } },
  ],
  winkel: [
    // Die Uhr misst Winkel: Von einer Zahl zur nächsten sind es 30°.
    { start: { h: 1 }, regler: [['h', 1, 12]], soll: 5,
      oben: ({ h }) => [[B(h), '×', ...grad(30), '=', ...grad(h * 30)]],
      bild: ({ h }) => [K(160, 125, 112, 'weiss'), stueck(160, 125, 78, -90, -90 + h * 30, 'hell'), reihe(12, (i) => { const [x, y] = amKreis(160, 125, 94, -60 + i * 30); return T(x, y + 7, i + 1, i + 1 === h ? 'gross blautext' : ''); }), L(160, 125, 160, 50, 'dick'), L(160, 125, ...amKreis(160, 125, 76, -90 + h * 30), 'sehrdick blau'), K(160, 125, 7, 'dunkel')] },
    // Ein Stab auf einer Geraden: Was links kleiner wird, wird rechts größer.
    { start: { a: 60 }, regler: [['a', 10, 170, { um: 10, farbe: 'a' }]],
      oben: ({ a }) => [[B(a), '°', '+', G(180 - a), '°', '=', ...grad(180)]],
      bild: ({ a }) => [stueck(160, 200, 96, -180, -180 + a, 'blau licht'), stueck(160, 200, 96, -180 + a, 0, 'gelb licht'), L(14, 200, 306, 200, 'sehrdick'), L(160, 200, ...amKreis(160, 200, 172, -180 + a), 'sehrdick'), [[a / 2, a, 'blautext'], [a + (180 - a) / 2, 180 - a, 'gelbtext']].map(([w, n, f]) => { const [x, y] = amKreis(160, 200, 124, -180 + w); return T(x, y + 8, `${n}°`, `gross ${f}`); }), a === 90 && R(160, 178, 22, 22, 'rahmen')] },
  ],
  winkelsumme: [
    // Warum es immer 180° sind: Oben liegt eine Gerade, und zwei Winkel wandern dorthin.
    { start: { a: 60, b: 50 }, regler: [['a', 30, 100, { um: 10, farbe: 'a' }], ['b', 30, 100, { um: 10, farbe: 'b' }]], passt: ({ a, b }) => a + b <= 140,
      oben: ({ a, b }) => [[B(a), '°', '+', Q(180 - a - b), '°', '+', G(b), '°', '=', ...grad(180)]],
      bild: ({ a, b }) => { const p = passeEin(dreieckAusWinkeln([a, b]), 160, 125, 270, 168), [l, r, o] = p, c = 34; return [L(6, o[1], 314, o[1], 'dick'), L(6, l[1], 314, l[1], 'dick'), stueck(...l, c, -a, 0, 'blau licht'), stueck(...r, c, 180, 180 + b, 'gelb licht'), stueck(...o, c, 180 - a, 180, 'blau licht'), stueck(...o, c, 0, b, 'gelb licht'), stueck(...o, c, b, 180 - a, 'gruen licht'), V(p, 'nurrand'), T(l[0] + 10, l[1] + 28, `${a}°`, 'blautext'), T(r[0] - 10, r[1] + 28, `${b}°`, 'gelbtext'), T(o[0] - 52, o[1] - 10, `${a}°`, 'blautext'), T(o[0] + 52, o[1] - 10, `${b}°`, 'gelbtext'), T(o[0], o[1] - 10, `${180 - a - b}°`, 'gruentext')]; } },
  ],
  volumen: [
    // Schicht für Schicht nebeneinander, von oben gesehen
    { start: { b: 3, t: 2, h: 2 }, regler: [['h', 1, 4, { farbe: 'a' }], ['b', 2, 5, { farbe: 'b' }]], fund: ({ b, h }) => `${b}|${h}`,
      oben: ({ b, t, h }) => [[B(h), '×', '(', G(b), '×', G(t), ')', '=', b * t * h]],
      bild: ({ b, t, h }) => { const k = 24, je = 2; return reihe(h, (i) => { const x = 14 + (i % je) * 156, y = 14 + Math.floor(i / je) * 122; return [R(x - 6, y - 6, 144, 108, 'hell'), gitter(b, t, x + 6, y + 6, k, () => (i % 2 ? 'blau licht' : 'blau')), T(x + 66, y + 90, (i + 1) * b * t, i === h - 1 ? 'gross gruentext' : 'gross blass')]; }); } },
    // Derselbe Quader, auf eine andere Seite gestellt: gleich viele Würfel
    { start: { j: 0, i: 0 }, knoepfe: [{ tut: ({ j, i }) => ({ j, i: (i + 1) % 3 }) }, { bild: () => kleinBild(quader(2, 1, 2, 14, 6, 41)), tut: ({ j }) => ({ j: (j + 1) % QUADER.length, i: 0 }) }],
      oben: ({ j, i }) => { const [b, t, h] = QUADER[j][i]; return [[b, '×', t, '×', h, '=', Q(b * t * h)]]; },
      bild: ({ j, i }) => { const [b, t, h] = QUADER[j][i], k = Math.min(40, 290 / (b + t * 0.45), 226 / (h + t * 0.45)); return quader(b, t, h, k, 160 - ((b + t * 0.45) * k) / 2, 125 + ((h + t * 0.45) * k) / 2, (s) => (s % 2 ? 'gelb' : 'blau')); } },
  ],
  koordinaten: [
    // Die Reihenfolge zählt: (3|5) und (5|3) sind zwei verschiedene Orte.
    { start: { x: 2, y: 5 }, regler: [['x', 0, 8, { farbe: 'a' }], ['y', 0, 8, { farbe: 'b' }]], fund: ({ x, y }) => x !== y && `${x}|${y}`,
      oben: ({ x, y }) => [['●', '(', B(x), '|', G(y), ')', LUECKE, '○', '(', B(y), '|', G(x), ')']],
      bild: ({ x, y }) => [koordgitter(8, 8), weg(x, y), K(...ort(x, y), 9, 'dunkel'), x !== y && K(...ort(y, x), 9, 'gesucht')] },
    // Eine ganze Figur schieben: Jede Ecke geht denselben Weg.
    { start: { x: 0, y: 0 }, regler: [['x', 0, 5, { farbe: 'a' }], ['y', 0, 5, { farbe: 'b' }]], fund: ({ x, y }) => x + y > 0 && `${x}|${y}`,
      oben: ({ x, y }) => [['(', B(1), '|', G(1), ')', '→', '(', B(1 + x), '|', G(1 + y), ')'], ['(', B(3), '|', G(1), ')', '→', '(', B(3 + x), '|', G(1 + y), ')'], ['(', B(1), '|', G(3), ')', '→', '(', B(1 + x), '|', G(3 + y), ')']],
      bild: ({ x, y }) => { const f = [[1, 1], [3, 1], [1, 3]], da = f.map(([a, b]) => ort(a, b)), hin = f.map(([a, b]) => ort(a + x, b + y)); return [koordgitter(8, 8), V(da, 'fehlt'), da.map((p, i) => [L(...p, hin[i][0], p[1], 'blau'), L(hin[i][0], p[1], ...hin[i], 'gelb')]), V(hin, 'blau licht'), hin.map((p) => K(...p, 6, 'dunkel'))]; } },
  ],
  wachsen: [
    // Figuren aus Punkten: Jede neue Schicht ist größer als die letzte.
    { start: { n: 2, q: 0 }, regler: [['n', 1, 6]], knoepfe: [{ text: '▲ ■', tut: ({ n, q }) => ({ n, q: 1 - q }) }], soll: 5,
      oben: ({ n, q }) => [[...reihe(n, (i) => [...(i ? ['+'] : []), i === n - 1 ? G(q ? 2 * i + 1 : i + 1) : q ? 2 * i + 1 : i + 1]).flat(), '=', q ? n * n : (n * (n + 1)) / 2]],
      bild: ({ n, q }) => { const d = 38; return q ? reihe(n * n, (k) => { const i = k % n, j = Math.floor(k / n), s = Math.max(i, j); return K(160 + (i - (n - 1) / 2) * d, 125 + (j - (n - 1) / 2) * d, 16, s === n - 1 ? 'gelb' : s % 2 ? 'blau' : 'blau licht'); }) : reihe(n, (j) => reihe(j + 1, (i) => K(160 + (i - j / 2) * d, 125 + (j - (n - 1) / 2) * d, 16, j === n - 1 ? 'gelb' : j % 2 ? 'blau' : 'blau licht'))); } },
    // Immer das Doppelte: Zu allem, was da ist, kommt noch einmal so viel.
    { start: { n: 1 }, regler: [['n', 0, 6]],
      oben: ({ n }) => [n ? [2, '×', B(2 ** (n - 1)), '=', 2 ** n] : [1], reihe(n + 1, (i) => (i ? ['→', 2 ** i] : [1])).flat()],
      bild: ({ n }) => { const s = 2 ** Math.ceil(n / 2), z = 2 ** Math.floor(n / 2), k = Math.min(52, 236 / Math.max(s, z)), x = 160 - (s * k) / 2, y = 125 - (z * k) / 2; return reihe(s * z, (m) => { const i = m % s, j = Math.floor(m / s), neu = n > 0 && (n % 2 ? i >= s / 2 : j >= z / 2); return K(x + (i + 0.5) * k, y + (j + 0.5) * k, k * 0.42, neu ? 'gelb' : 'blau'); }); } },
  ],
};
// Welche Art Dreieck die Seiten 6, l und r ergeben: gleiche Seiten und der größte Winkel
function artVon(l, r) {
  const s = [6, l, r].sort((a, b) => a - b), verschieden = new Set(s).size, d = s[0] ** 2 + s[1] ** 2 - s[2] ** 2;
  return [['▮▮▮', '▮▮▯', '▮▯▫'][verschieden - 1], `∠${d > 0 ? '<' : d < 0 ? '>' : '='}`];
}
const ort = (x, y) => [46 + x * 28, 230 - y * 27 - 8];
const koordgitter = (b, h) => [reihe(b + 1, (i) => [L(...ort(i, 0), ...ort(i, h), i ? 'zartgrau' : 'dick'), T(ort(i, 0)[0], 244, i, 'klein blautext')]), reihe(h + 1, (j) => [L(...ort(0, j), ...ort(b, j), j ? 'zartgrau' : 'dick'), T(30, ort(0, j)[1] + 5, j, 'klein gelbtext')])];
const weg = (x, y) => [L(...ort(0, 0), ...ort(x, 0), 'sehrdick blau'), L(...ort(x, 0), ...ort(x, y), 'sehrdick gelb')];
