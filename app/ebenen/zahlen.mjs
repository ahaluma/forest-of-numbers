// Forest of Numbers: weitere Ebenen im freien Spiel (app/ebenen.mjs) für die Orte mit Zahlen, Plus und Minus.
import { el, svg, ZEICHEN } from '../basis.mjs';
import { form, formBild, ecken, ECKE, STAB } from '../formen.mjs';
import { B, G, Q, T, K, R, L, W, V, reihe, vergleiche, gross, pfeil, klammer, karte, haufen, dinge, korb, ding, stange, zahlbild, zahlbreit, gitter, streifen, strahl, sprung, waage, aufSchale, tafel, amKreis } from '../bausteine.mjs';

const plusminus = (d) => (d < 0 ? '−' : '+');
const PERLEN = ['●', '▲', '■'];
// Eine Zahl aus zwei Ziffern in zwei Kästchen: Zehner blau, Einer gelb
const zweiKaestchen = (n, x, y, neu = null) => [[Math.floor(n / 10), 'blau'], [n % 10, 'gelb']].map(([z, f], i) => [R(x + i * 44, y, 42, 48, f === 'blau' ? 'hell' : 'hellgelb', { class: neu === f ? 'treffer' : '' }), T(x + i * 44 + 21, y + 34, z, 'gross')]);
const schritt = (n) => ({ text: `${n < 0 ? '−' : '+'}${Math.abs(n)}`, tut: (z) => ({ ...z, vor: z.n, d: n, n: z.n + n }) });
// Ein Strichbündel: vier Striche und einer quer
const buendel = (n, x, y) => [reihe(Math.min(n, 4), (i) => L(x + i * 9, y, x + i * 9, y + 42, 'dick blau')), n === 5 && L(x - 7, y + 34, x + 34, y + 8, 'dick blau')];

export const EBENEN = {
  zehn: [
    // Zehn Blätter, zwei Körbe: Die Zehn bleibt, nur die Teile ändern sich.
    { start: { a: 9 }, regler: [['a', 0, 10, { farbe: 'a' }]],
      oben: ({ a }) => [[10, '=', B(a), '+', G(10 - a)]],
      bild: ({ a }) => [[0, a, 'blau', 8], [1, 10 - a, 'gelb', 168]].map(([i, n, f, x]) => [korb(x, 176, 144, 62), T(x + 72, 218, n, 'gross hell'), dinge(n, 1, x + 5, 176 - Math.ceil(n / 4) * 34, 34, 4), L(x, 245, x + 144, 245, `dick ${f}`)]) },
    // Alle Zerlegungen als Treppe. Eine Säule antippen: drei Sätze über dasselbe Bild.
    { start: { a: 5 },
      oben: ({ a }) => [[B(a), '+', G(10 - a), '=', 10], [G(10 - a), '+', B(a), '=', 10], [10, '−', B(a), '=', G(10 - a)]],
      bild: ({ a }, tipp) => reihe(11, (i) => [reihe(10, (j) => R(12 + i * 27, 208 - j * 20, 23, 18, j < i ? 'blau' : 'gelb', { rx: 2, opacity: i === a ? 1 : 0.35 })), T(23.5 + i * 27, 244, i, i === a ? '' : 'blass'), i === a && R(9 + i * 27, 24, 29, 206, 'rahmen'), R(9 + i * 27, 20, 27, 230, 'unsichtbar', tipp({ a: i }))]) },
  ],
  plus: [
    // Vorher, was geschieht, nachher
    { start: { a: 4, d: 2 }, regler: [['a', 0, 10, { farbe: 'a' }], ['d', -9, 9, { farbe: 'b' }]], passt: ({ a, d }) => a + d >= 0 && a + d <= 10, fund: ({ a, d }) => d !== 0 && `${a}|${d}`,
      oben: ({ a, d }) => [[B(a), plusminus(d), G(Math.abs(d)), '=', a + d]],
      bild: ({ a, d }) => [korb(6, 178, 112, 54), T(62, 214, a, 'gross hell'), dinge(a, 2, 8, 178 - Math.ceil(a / 4) * 27, 27, 4), pfeil(128, 150, 192, `${plusminus(d)}${Math.abs(d)}`),
        korb(202, 178, 112, 54), T(258, 214, a + d, 'gross hell'), haufen(Math.max(a, a + d), 204, 178 - Math.ceil(Math.max(a, a + d) / 4) * 27, 27, 4, '', (i, x, y) => [i >= a && R(x - 13, y - 13, 26, 26, 'hellgelb'), i < a + d ? ding(2, x, y, 25) : K(x, y, 10, 'fehlt')])] },
    // Das Ganze und seine zwei Teile: Plus und Minus gehören zusammen.
    { start: { a: 5, b: 2 }, regler: [['a', 1, 9, { farbe: 'a' }], ['b', 1, 9, { farbe: 'b' }]], passt: ({ a, b }) => a + b <= 10,
      oben: ({ a, b }) => [[B(a), '+', G(b), '=', a + b], [a + b, '−', G(b), '=', B(a)], [a + b, '−', B(a), '=', G(b)]],
      bild: ({ a, b }) => [streifen(15, 60, 56, 29, [[a + b, 'gruen']]), streifen(15, 126, 56, 29, [[a, 'blau'], [b, 'gelb']]), L(15, 46, 15, 196, 'duenn'), L(15 + (a + b) * 29, 46, 15 + (a + b) * 29, 196, 'duenn'), reihe(11, (i) => T(15 + i * 29, 222, i, i === a + b ? '' : 'klein'))] },
  ],
  kette: [
    // Dieselbe Regel als Formen, als Türme und als Zahlen. Die Knöpfe bauen die Gruppe wie auf der ersten Ebene
    // (Entscheidung 106). Wer eine Perle im Rahmen antippt, tauscht sie aus.
    { start: { m: [0, 1] }, knoepfe: [...PERLEN.map((p, i) => ({ name: p, bild: () => formBild(p), tut: ({ m }) => ({ m: [...m, i] }) })), { name: '⌫', bild: ZEICHEN.weg, tut: ({ m }) => ({ m: m.slice(0, -1) }) }],
      passt: ({ m }) => m.length >= 1 && m.length <= 4, fund: ({ m }) => new Set(m).size > 1 && m.join(''),
      oben: ({ m }) => [reihe(4, (i) => (i < m.length ? formBild(PERLEN[m[i]]) : el('i', { class: 'platz' })))],
      bild: ({ m }, tipp) => [L(8, 46, 312, 46, 'schnur'), reihe(8, (i) => { const w = m[i % m.length], x = 25 + i * 38.5, drin = i < m.length; return [form(PERLEN[w], x, 46, 17), reihe(w + 1, (j) => R(x - 13, 150 - j * 20, 26, 18, ['blau', 'gelb', 'gruen'][w])), K(x, 212, 16, 'weiss'), T(x, 218, w + 1), i % m.length === 0 && i > 0 && L(x - 19, 20, x - 19, 238, 'duenn gestrichelt'), drin && R(x - 18, 22, 36, 212, 'unsichtbar', tipp({ m: m.map((v, k) => (k === i ? (v + 1) % 3 : v)) }))]; }), R(6, 20, m.length * 38.5, 220, 'rahmen')] },
  ],
  doppelt: [
    // Gerecht teilen: Manche Zahlen gehen auf, bei anderen bleibt eins übrig.
    { start: { n: 4 }, regler: [['n', 2, 15]],
      oben: ({ n }) => { const h = Math.floor(n / 2); return [[n, '=', B(h), '+', G(h), ...(n % 2 ? ['+', 1] : [])]]; },
      bild: ({ n }) => { const h = Math.floor(n / 2); return [dinge(n, 2, 160 - Math.min(n, 8) * 17, 4, 34, 8), [0, 1].map((i) => [svg('ellipse', { class: `fl ${i ? 'hellgelb' : 'hell'}`, cx: 78 + i * 164, cy: 190, rx: 72, ry: 50 }), dinge(h, 2, 78 + i * 164 - Math.min(h, 4) * 13, 190 - Math.ceil(h / 4) * 13, 26, 4)]), n % 2 === 1 && [K(160, 112, 18, 'fehlt'), ding(2, 160, 112, 26)], [0, 1].map((i) => W(`M${120 + i * 80} 84L${98 + i * 124} 128`, 'dick'))]; } },
    // Fünf und fünf sind zehn, der Rest verdoppelt sich mit.
    { start: { n: 5 }, regler: [['n', 5, 10]],
      oben: ({ n }) => [[n, '+', n, '=', 2 * n], [B(5), '+', B(5), ...(n > 5 ? ['+', G(n - 5), '+', G(n - 5)] : []), '=', 2 * n]],
      bild: ({ n }) => [R(8, 52, 152, 128, 'hell'), n > 5 && R(163, 52, (n - 5) * 29 + 6, 128, 'hellgelb'), [0, 1].map((j) => haufen(n, 12, 82 + j * 40 - 14, 29.6, 10, (i) => (i < 5 ? 'blau' : 'gelb'))), klammer(8, 160, 186, 10), n > 5 && klammer(164, 164 + (n - 5) * 29 + 5, 186, 2 * (n - 5), 1, 'gelbtext')] },
  ],
  vergleich: [
    // Mehr ist schwerer: Die Waage neigt sich.
    { start: { a: 3, b: 3 }, regler: [['a', 1, 9, { farbe: 'a' }], ['b', 1, 9, { farbe: 'b' }]], fund: ({ a, b }) => `${vergleiche(a, b)}${Math.min(a, 2)}`, soll: 3,
      oben: ({ a, b }) => [[B(a), vergleiche(a, b), G(b)]],
      bild: ({ a, b }) => waage(Math.max(-18, Math.min(18, (b - a) * 5)), aufSchale(a, 'blau', 18), aufSchale(b, 'gelb', 18)) },
    // Zwei Türme: Um wie viel ist einer höher?
    { start: { a: 5, b: 4 }, regler: [['a', 1, 10, { farbe: 'a' }], ['b', 1, 10, { farbe: 'b' }]],
      oben: ({ a, b }) => { const g = Math.max(a, b), k = Math.min(a, b), F = a >= b ? [B, G] : [G, B]; return [[B(a), vergleiche(a, b), G(b)], [F[0](g), '−', F[1](k), '=', Q(g - k)], [F[1](k), '+', Q(g - k), '=', F[0](g)]]; },
      bild: ({ a, b }) => { const s = 23, y = (n) => 240 - n * s, g = Math.max(a, b), k = Math.min(a, b), x = a < b ? 88 : 172; return [reihe(a, (i) => R(88, y(i + 1), 60, s - 2, 'blau')), reihe(b, (i) => R(172, y(i + 1), 60, s - 2, 'gelb')), reihe(g - k, (i) => R(x, y(k + i + 1), 60, s - 2, 'fehlt')), g > k && [L(60, y(k) - 1, 260, y(k) - 1, 'gestrichelt'), T(x + 30, (y(k) + y(g)) / 2 + 8, g - k, 'gross gruentext umrandet')], T(118, 230, a, 'hell'), T(202, 230, b)]; } },
  ],
  formen: [
    // Formen in der Welt: im Bild antippen, was eine Form ist
    { start: { f: null }, soll: 6, fund: ({ f }) => f,
      oben: ({ f }) => [f ? [formBild(f), '→', { '●': 0, '▲': 3, '■': 4, '▬': 4, '⬟': 5, '⬢': 6 }[f], ECKE()] : ['☐', '→', '☐', ECKE()]],
      bild: ({ f }, tipp) => { const teil = (k, p, farbe) => [p(farbe), p(`unsichtbar ${f === k ? 'treffer' : 'lockt'}`, tipp({ f: k }))]; return [svg('rect', { class: 'fl gruen licht', x: 0, y: 208, width: 320, height: 40 }),
        teil('●', (c, a) => K(270, 44, 30, c, a), 'gelb'), teil('■', (c, a) => R(56, 116, 100, 100, c, { rx: 0, ...a }), 'hellgelb'), teil('▲', (c, a) => V([[38, 116], [174, 116], [106, 34]], c, a), 'rot'), teil('▬', (c, a) => R(90, 152, 32, 64, c, { rx: 0, ...a }), 'holz'),
        R(228, 120, 12, 96, 'holz'), teil('⬟', (c, a) => V(ecken('⬟', 234, 128, 38), c, a), 'blau'), K(234, 128, 8, 'dunkel', { 'pointer-events': 'none' }), teil('⬢', (c, a) => V(ecken('⬢', 290, 196, 26), c, a), 'gelb')]; } },
    // Aus Stäben gebaut: so viele Stäbe, so viele Ecken
    { start: { n: 3 }, regler: [['n', 3, 8]],
      oben: ({ n }) => [[n, STAB(), '→', n, ECKE()]],
      bild: ({ n }) => { const p = reihe(n, (i) => amKreis(160, 128 + (n === 3 ? 14 : 0), 104, -90 + (i * 360) / n + (n % 2 ? 0 : 180 / n))); return [p.map((a, i) => svg('line', { class: 'stab', x1: a[0], y1: a[1], x2: p[(i + 1) % n][0], y2: p[(i + 1) % n][1] })), p.map(([x, y], i) => [K(x, y, 13, 'dunkel'), T(x, y + 5, i + 1, 'hell')])]; } },
  ],
  fuenf: [
    // Im Zehnerfeld: eine volle Reihe und etwas. Und wie viele fehlen bis zehn?
    { start: { n: 5 }, regler: [['n', 5, 10]],
      oben: ({ n }) => [[n, '=', B(5), '+', G(n - 5)], [n, '=', 10, '−', 10 - n]],
      bild: ({ n }) => [reihe(10, (i) => { const x = 20 + (i % 5) * 56, y = 62 + Math.floor(i / 5) * 56; return [R(x, y, 56, 56, 'weiss', { rx: 0 }), i < n && K(x + 28, y + 28, 21, i < 5 ? 'blau' : 'gelb')]; }), R(20, 62, 280, 112, 'rahmen')] },
    // Eine Strichliste: Jedes volle Bündel ist fünf.
    { start: { n: 5 }, regler: [['n', 1, 20]], fund: ({ n }) => n > 5 && n,
      oben: ({ n }) => [[n, '=', ...reihe(Math.ceil(n / 5), (i) => [i > 0 && '+', i * 5 + 5 <= n ? B(5) : n % 5]).flat().filter(Boolean)]],
      bild: ({ n }) => reihe(Math.ceil(n / 5), (i) => { const m = Math.min(5, n - i * 5), x = 62 + (i % 2) * 130, y = 46 + Math.floor(i / 2) * 104; return [R(x - 26, y - 14, 108, 88, m === 5 ? 'hell' : 'weiss'), svg('g', { transform: `translate(${x} ${y}) scale(1.45)` }, buendel(m, 5, 0).flat().filter(Boolean))]; }) },
  ],
  stellen: [
    // Zwei Karten schieben sich übereinander: 30 und 4 wird 34.
    { start: { t: 1, e: 4 }, regler: [['t', 1, 9, { farbe: 'a' }], ['e', 0, 9, { farbe: 'b' }]],
      oben: ({ t, e }) => [[B(t * 10), '+', G(e), '=', t * 10 + e]],
      bild: ({ t, e }) => [karte(24, 8, 88, 48, t * 10, 'hell'), karte(128, 8, 44, 48, e, 'hellgelb'), pfeil(182, 32, 214), R(222, 8, 88, 48, 'hell'), R(266, 8, 44, 48, 'hellgelb'), T(244, 41, t, 'gross'), T(288, 41, e, 'gross'), svg('g', { transform: 'translate(24 84)' }, zahlbild(t * 10 + e, 0, 0, 15, 'blau', 'gelb').flat(9).filter(Boolean))] },
    // Am Zahlenstrahl: Zehnersprünge und dann einzelne Schritte
    { start: { t: 1, e: 3 }, regler: [['t', 1, 5, { farbe: 'a' }], ['e', 0, 9, { farbe: 'b' }]],
      oben: ({ t, e }) => [[...reihe(t, (i) => (i ? ['+', B(10)] : [B(10)])).flat(), '+', G(e), '=', t * 10 + e]],
      bild: ({ t, e }) => { const s = strahl(12, 308, 160, 0, 60, { zahl: 10 }); return [s.teile, reihe(t, (i) => sprung(s, i * 10, i * 10 + 10, 'blau', 10)), reihe(e, (i) => sprung(s, t * 10 + i, t * 10 + i + 1, 'gelb', null, 7)), K(s.x(t * 10 + e), 160, 6, 'gruen'), T(s.x(t * 10 + e), 226, t * 10 + e, 'gross gruentext'), L(s.x(t * 10 + e), 168, s.x(t * 10 + e), 202, 'gestrichelt gruen')]; } },
  ],
  zwanzig: [
    // Zwei Sprünge, an der Zehn macht man Halt.
    { start: { a: 8, b: 3 }, regler: [['a', 5, 9, { farbe: 'a' }], ['b', 2, 9, { farbe: 'b' }]], passt: ({ a, b }) => a + b > 10,
      oben: ({ a, b }) => [[B(a), '+', G(b), '=', a + b], [B(a), '+', G(10 - a), '+', G(a + b - 10), '=', a + b]],
      bild: ({ a, b }) => { const s = strahl(12, 308, 160, 0, 20, { zahl: 5 }); return [s.teile, sprung(s, 0, a, 'blau', a), sprung(s, a, 10, 'gelb', 10 - a), sprung(s, 10, a + b, 'gelb', a + b - 10), L(s.x(10), 70, s.x(10), 200, 'gestrichelt'), K(s.x(10), 160, 7, 'dunkel'), K(s.x(a + b), 160, 7, 'gruen'), T(s.x(a + b), 222, a + b, 'gross gruentext')]; } },
    // Eins wandert hinüber: Die Summe bleibt, und mit einer Zehn wird es leicht. Punkte gibt es für die volle Zehn.
    { start: { a: 8, s: 13 }, regler: [['a', 5, 10, { farbe: 'a' }], ['s', 11, 18]], passt: ({ a, s }) => s - a <= 9 && s - a >= 1, soll: 3, fund: ({ a, s }) => a === 10 && s,
      oben: ({ a, s }) => [[B(a), '+', G(s - a), '=', s]],
      bild: ({ a, s }) => [[a, 'blau', 44], [s - a, 'gelb', 178]].map(([n, f, x], i) => [reihe(10, (k) => R(x + (k % 2) * 48, 202 - Math.floor(k / 2) * 46, 46, 44, k < n ? f : 'fehlt')), n === 10 && R(x - 5, 13, 104, 238, 'rahmen treffer'), i === 0 && W('M146 60H172M164 53L172 60L164 67M154 53L146 60L154 67', 'dick')]) },
  ],
  hundert: [
    // Stangen und Würfel: Bei +10 ändert sich nur die Zehnerziffer, bei +1 die Einerziffer.
    { start: { n: 24, vor: null, d: 0 }, knoepfe: [-10, 10, -1, 1].map(schritt), passt: ({ n }) => n >= 0 && n <= 99, fund: ({ n, d }) => (Math.abs(d) === 10 ? `z${n}` : `e${n}`),
      oben: ({ n, vor, d }) => [vor === null ? [n] : [vor, plusminus(d), Math.abs(d), '=', n]],
      bild: ({ n, vor }) => [zweiKaestchen(n, 116, 4, vor === null ? null : Math.floor(n / 10) !== Math.floor(vor / 10) && n % 10 === vor % 10 ? 'blau' : Math.floor(n / 10) === Math.floor(vor / 10) ? 'gelb' : null), zahlbild(n, 160 - zahlbreit(n, 16) / 2, 76, 16, 'blau', 'gelb')] },
    // Derselbe Schritt am Zahlenstrahl: weit oder kurz
    { start: { n: 35, vor: null, d: 0 }, knoepfe: [-10, 10, -1, 1].map(schritt), passt: ({ n }) => n >= 0 && n <= 100,
      fund: ({ n }) => n, oben: ({ n, vor, d }) => [vor === null ? [n] : [vor, plusminus(d), Math.abs(d), '=', n]],
      bild: ({ n, vor, d }) => { const s = strahl(12, 308, 150, 0, 100, { zahl: 10, klasse: 'klein' }); return [s.teile, vor !== null && sprung(s, vor, n, d < 0 ? 'rot' : 'blau', `${plusminus(d)}${Math.abs(d)}`, Math.abs(d) === 10 ? 34 : 14), K(s.x(n), 150, 6, 'gruen'), L(s.x(n), 158, s.x(n), 196, 'gestrichelt gruen'), T(Math.min(294, Math.max(24, s.x(n))), 222, n, 'gross gruentext')]; } },
  ],
  bis100: [
    // Am Zahlenstrahl: erst weit für die Zehner, dann kurz für die Einer
    { start: { z: 2, e: 0 }, regler: [['z', 1, 6, { farbe: 'a' }], ['e', 0, 6, { farbe: 'b' }]],
      oben: ({ z, e }) => [[23, '+', 10 * z + e, '=', 23 + 10 * z + e], [23, '+', B(10 * z), '+', G(e), '=', 23 + 10 * z + e]],
      bild: ({ z, e }) => { const s = strahl(12, 308, 156, 0, 100, { zahl: 10, klasse: 'klein' }), n = 23 + 10 * z + e; return [s.teile, K(s.x(23), 156, 6, 'blau'), T(s.x(23), 220, 23, 'gross blautext'), reihe(z, (i) => sprung(s, 23 + i * 10, 33 + i * 10, 'blau', 10, 28)), e > 0 && sprung(s, 23 + z * 10, n, 'gelb', e, 12), K(s.x(n), 156, 6, 'gruen'), T(s.x(n), 220, n, 'gross gruentext')]; } },
    // Zehner zu Zehnern, Einer zu Einern
    { start: { z: 1, e: 2 }, regler: [['z', 1, 5, { farbe: 'a' }], ['e', 1, 5, { farbe: 'b' }]],
      oben: ({ z, e }) => [[34, '+', 10 * z + e, '=', 34 + 10 * z + e], [B(30), '+', B(10 * z), '=', B(30 + 10 * z)], [G(4), '+', G(e), '=', G(4 + e)]],
      bild: ({ z, e }) => [R(6, 6, 196, 238, 'hell'), R(208, 6, 106, 238, 'hellgelb'), reihe(3, (i) => stange(16 + i * 21, 34, 17)), reihe(z, (i) => stange(88 + i * 21, 34, 17, 'licht blau')), L(82, 20, 82, 216, 'gestrichelt'), T(104, 234, 30 + 10 * z, 'gross blautext'), reihe(4, (i) => R(224, 176 - i * 24, 20, 20, 'gelb')), reihe(e, (i) => R(274, 176 - i * 24, 20, 20, 'gelb licht')), L(260, 20, 260, 216, 'gestrichelt'), T(261, 234, 4 + e, 'gross gelbtext')] },
  ],
  uebertrag: [
    // Bis zum nächsten Zehner, dann weiter
    { start: { b: 6 }, regler: [['b', 5, 34]], knoepfe: [{ text: '+10', tut: ({ b }) => ({ b: b + 10 }) }],
      oben: ({ b }) => [[B(36), '+', G(b), '=', 36 + b], [B(36), '+', G(4), '+', G(b - 4), '=', 36 + b]],
      bild: ({ b }) => { const s = strahl(14, 306, 150, 30, 70, { zahl: 10 }); return [s.teile, sprung(s, 36, 40, 'gelb', 4, 20), sprung(s, 40, 36 + b, 'gelb', b - 4), K(s.x(36), 150, 6, 'blau'), T(s.x(36), 216, 36, 'gross blautext'), K(s.x(40), 150, 7, 'dunkel'), L(s.x(40), 80, s.x(40), 160, 'gestrichelt'), K(s.x(36 + b), 150, 6, 'gruen'), T(s.x(36 + b), b < 9 ? 246 : 216, 36 + b, 'gross gruentext')]; } },
    // Würfel wandern hinüber, bis die erste Zahl ein voller Zehner ist. Punkte gibt es für volle Zehner.
    { start: { i: 0, k: 0 }, regler: [['k', 0, 5]], knoepfe: [{ tut: ({ i }) => ({ i: (i + 1) % 4, k: 0 }) }], soll: 3, fund: ({ i, k }) => ([38, 27, 46, 29][i] + k) % 10 === 0 && i,
      oben: ({ i, k }) => { const [a, b] = [[38, 25], [27, 26], [46, 38], [29, 14]][i]; return [[B(a + k), '+', G(b - k), '=', a + b]]; },
      bild: ({ i, k }) => { const [a, b] = [[38, 25], [27, 26], [46, 38], [29, 14]][i]; return [[a + k, 'blau', 10], [b - k, 'gelb', 180]].map(([n, f, x]) => [zahlbild(n, x, 40, 16, f), T(x + 58, 236, n, `gross ${f}text`), n % 10 === 0 && R(x - 6, 32, zahlbreit(n, 16) + 8, 176, 'rahmen treffer')]); } },
  ],
  muster: [
    // Gleiche Sprünge am Zahlenstrahl
    { start: { a: 0, d: 2 }, regler: [['a', 0, 5, { farbe: 'a' }], ['d', 1, 6, { farbe: 'b' }]],
      oben: ({ a, d }) => [reihe(5, (i) => (i ? ['→', a + i * d] : [B(a)])).flat()],
      bild: ({ a, d }) => { const s = strahl(12, 308, 160, 0, 30); return [s.teile, reihe(4, (i) => sprung(s, a + i * d, a + (i + 1) * d, 'gelb', `+${d}`, 10 + d * 5)), reihe(5, (i) => [K(s.x(a + i * d), 160, 7, i ? 'gruen' : 'blau'), T(s.x(a + i * d), 214, a + i * d, i ? 'gruentext' : 'blautext')])]; } },
    // Im Hunderterfeld wird aus der Regel ein Muster.
    { start: { a: 5, d: 5 }, regler: [['a', 1, 10, { farbe: 'a' }], ['d', 2, 11, { farbe: 'b' }]],
      oben: ({ a, d }) => [[B(a), '→', a + d, '→', a + 2 * d, '→', a + 3 * d, '→', '…'], ['+', G(d)]],
      bild: ({ a, d }) => gitter(10, 10, 40, 4, 24, (i, j) => { const n = j * 10 + i + 1; return n === a ? 'blau' : n > a && (n - a) % d === 0 ? 'gelb' : 'weiss'; }).concat(reihe(100, (k) => T(52 + (k % 10) * 24, 20 + Math.floor(k / 10) * 24, k + 1, k + 1 === a ? 'klein hell' : 'klein'))) },
  ],
  muenzen: [
    // Gleich viel wert, andere Münzen: Ein Tipp wechselt.
    { start: { i: 0 }, knoepfe: [{ tut: ({ i }) => ({ i: (i + 1) % 6 }) }],
      oben: ({ i }) => [[20, '=', ...WECHSEL[i].flatMap((m, k) => (k ? ['+', m] : [m]))]],
      bild: ({ i }) => { const m = WECHSEL[i], r = Math.min(34, 150 / m.length); let x = 10; return [m.map((w, k) => { const cx = 160 + (k - (m.length - 1) / 2) * (r * 2 + 3); return [K(cx, 60, r - (w >= 10 ? 0 : r * 0.14), w >= 10 ? 'gold' : 'kupfer'), T(cx, 66, w, r > 24 ? 'gross' : '')]; }), m.map((w) => { const da = x; x += w * 15; return [R(da, 136, w * 15, 46, w >= 10 ? 'gold' : 'kupfer'), T(da + w * 7.5, 165, w)]; }), klammer(10, 310, 192, 20, 1, 'gross')]; } },
    // Der Betrag mit möglichst wenigen Münzen
    { start: { n: 7 }, regler: [['n', 1, 50]], knoepfe: [{ text: '+10', tut: ({ n }) => ({ n: n + 10 }) }], fund: ({ n }) => wenige(n).length > 1 && n,
      oben: ({ n }) => [[n, '=', ...wenige(n).flatMap((m, k) => (k ? ['+', m] : [m]))]],
      bild: ({ n }) => { let x = 10; return [haufen(wenige(n).length, 160 - Math.min(4, wenige(n).length) * 38, 4, 76, 4, '', (i, cx, cy) => { const w = wenige(n)[i]; return [K(cx, cy, w >= 10 ? 35 : 29, w >= 10 ? 'gold' : 'kupfer'), T(cx, cy + 9, w, 'gross')]; }), wenige(n).map((w) => { const da = x; x += w * 6; return R(da, 176, w * 6, 32, w >= 10 ? 'gold' : 'kupfer'); }), T(10, 236, 0), T(Math.max(24, 10 + n * 6), 236, n)]; } },
  ],
  hunderter: [
    // Zahlenkarten: Jede Stelle hat ihre eigene Karte.
    { start: { n: 214 }, knoepfe: [100, 10, 1].flatMap((d) => [{ text: `+${d}`, tut: ({ n }) => ({ n: n + d * (Math.floor(n / d) % 10 === 9 ? -9 : 1) }) }]),
      oben: ({ n }) => [[B(Math.floor(n / 100) * 100), '+', Q(Math.floor(n / 10) % 10 * 10), '+', G(n % 10), '=', n]],
      bild: ({ n }) => [stellenkarten(n, 3), tafel(16, 92, 288, 152, [[100, [[Math.floor(n / 100), 'blau']]], [10, [[Math.floor(n / 10) % 10, 'gruen']]], [1, [[n % 10, 'gelb']]]])] },
    // Wo liegt die Zahl zwischen 0 und 1000? Oben der ganze Strahl, unten ein Hunderter groß
    { start: { n: 350 }, knoepfe: [-100, 100, -10, 10].map(schritt), passt: ({ n }) => n >= 0 && n < 1000, fund: ({ n }) => n,
      oben: ({ n }) => [[Math.floor(n / 100) * 100, '<', B(n), '<', Math.floor(n / 100) * 100 + 100].slice(n % 100 ? 0 : 2, n % 100 ? 5 : 3)], bild: ({ n }) => lupe(n, 1000, 100) },
  ],
  tausender: [
    { start: { n: 2134 }, knoepfe: [1000, 100, 10, 1].map((d) => ({ text: `+${d}`, tut: ({ n }) => ({ n: n + d * (Math.floor(n / d) % 10 === 9 ? -9 : 1) }) })),
      oben: ({ n }) => [[Math.floor(n / 1000) * 1000, '+', B(Math.floor(n / 100) % 10 * 100), '+', Q(Math.floor(n / 10) % 10 * 10), '+', G(n % 10), '=', n]],
      bild: ({ n }) => [stellenkarten(n, 4), tafel(8, 92, 304, 152, [[1000, [[Math.floor(n / 1000), 'lila']]], [100, [[Math.floor(n / 100) % 10, 'blau']]], [10, [[Math.floor(n / 10) % 10, 'gruen']]], [1, [[n % 10, 'gelb']]]])] },
    { start: { n: 3500 }, knoepfe: [-1000, 1000, -100, 100].map(schritt), passt: ({ n }) => n >= 0 && n < 10000, fund: ({ n }) => n,
      oben: ({ n }) => [[Math.floor(n / 1000) * 1000, '<', B(n), '<', Math.floor(n / 1000) * 1000 + 1000].slice(n % 1000 ? 0 : 2, n % 1000 ? 5 : 3)], bild: ({ n }) => lupe(n, 10000, 1000) },
  ],
  grosszahl: [
    // Immer das Zehnfache: Ein Balken passt zehnmal in den nächsten.
    { start: { p: 1 }, regler: [['p', 1, 6]],
      oben: ({ p }) => [[10, '×', B(gross(10 ** (p - 1))), '=', gross(10 ** p)]],
      bild: ({ p }) => [R(10, 40, 30, 44, 'blau'), T(25, 28, gross(10 ** (p - 1)), p > 3 ? 'start-links' : ''), W('M10 92L10 140M40 92L310 140', 'gestrichelt'), reihe(10, (i) => R(10 + i * 30, 146, 30, 44, 'blau', { rx: 1 })), klammer(10, 310, 198, gross(10 ** p), 1, 'gross')] },
    { start: { n: 350000 }, knoepfe: [-100000, 100000, -10000, 10000].map((d) => ({ text: `${d < 0 ? '−' : '+'}${gross(Math.abs(d))}`, tut: ({ n }) => ({ n: n + d }) })), passt: ({ n }) => n >= 0 && n < 1000000,
      oben: ({ n }) => [[gross(n), '=', n / 1000, '×', gross(1000)]], bild: ({ n }) => lupe(n, 1000000, 100000) },
  ],
  runden: [
    // Der gerade Weg zum nächsten Zehner. Der kürzere gewinnt, in der Mitte geht es nach vorn.
    { start: { n: 43 }, regler: [['n', 40, 50]], fund: ({ n }) => n % 10 !== 0 && n,
      oben: ({ n }) => [[n, '≈', Q(Math.round(n / 10) * 10)]],
      bild: ({ n }) => { const s = strahl(24, 296, 130, 40, 50, { zahl: 10, text: () => null }), vor = Math.round(n / 10) * 10 === 50; return [s.teile, [40, 50].map((z) => T(s.x(z), 176, z, `gross ${(z === 50) === vor ? 'gruentext' : 'blass'}`)), L(s.x(45), 100, s.x(45), 160, 'gestrichelt'), n > 40 && sprung(s, 40, n, vor ? 'blass' : 'gruen', n - 40), n < 50 && sprung(s, n, 50, vor ? 'gruen' : 'blass', 50 - n), K(s.x(n), 130, 9, 'blau'), T(s.x(n), 215, n, 'gross blautext'), L(s.x(n), 142, s.x(n), 192, 'gestrichelt blau')]; } },
    // Dieselbe Zahl, zweimal gerundet: auf den Zehner und auf den Hunderter
    { start: { n: 347 }, knoepfe: [-10, 10, -1, 1].map(schritt), passt: ({ n }) => n >= 300 && n <= 400, fund: ({ n }) => n,
      oben: ({ n }) => [[n, '≈', Q(Math.round(n / 10) * 10)], [n, '≈', B(Math.round(n / 100) * 100)]],
      bild: ({ n }) => { const u = Math.min(390, Math.floor(n / 10) * 10), a = strahl(24, 296, 66, 300, 400, { strich: 10, zahl: 100 }), b = strahl(24, 296, 186, u, u + 10, { zahl: 10 }), z = [Math.round(n / 100) * 100, Math.round(n / 10) * 10]; return [W(`M${a.x(u)} 80L24 172M${a.x(u + 10)} 80L296 172`, 'gestrichelt'), a.teile, b.teile, z[0] !== n && sprung(a, n, z[0], 'blau', null, 20), z[1] !== n && sprung(b, n, z[1], 'gruen', null, 20), K(a.x(z[0]), 66, 9, 'blau'), K(b.x(z[1]), 186, 9, 'gruen'), [a, b].map((s) => K(s.x(n), s.y, 6, 'gelb')), T(b.x(n), 236, n, 'gelbtext gross')]; } },
  ],
  negativ: [
    // Plus- und Minusplättchen: Je zwei heben sich auf.
    { start: { p: 4, m: 2 }, regler: [['p', 0, 8, { farbe: 'a' }], ['m', 0, 8, { farbe: 'b' }]], fund: ({ p, m }) => m > p && `${p}|${m}`,
      oben: ({ p, m }) => [[B(p), '−', G(m), '=', p - m]],
      bild: ({ p, m }) => reihe(Math.max(p, m), (i) => { const x = 27 + i * 38, paar = i < Math.min(p, m); return [paar && R(x - 18, 58, 36, 108, 'rahmen leise'), i < p && [K(x, 82, 15, paar ? 'blau blass' : 'blau'), T(x, 88, '+1', 'klein hell')], i < m && [K(x, 142, 15, paar ? 'gelb blass' : 'gelb'), T(x, 148, '−1', 'klein')]]; }).concat(p === m ? [T(160, 222, 0, 'gross gruentext')] : [klammer(27 + Math.min(p, m) * 38 - 16, 27 + (Math.max(p, m) - 1) * 38 + 16, 182, p > m ? p - m : `−${m - p}`, 1, `gross ${p > m ? 'blautext' : 'gelbtext'}`)]) },
    // Zwei Zahlen vergleichen: Weiter links ist weniger, auch unter null.
    { start: { a: -2, b: 3 }, regler: [['a', -8, 8, { farbe: 'a' }], ['b', -8, 8, { farbe: 'b' }]], fund: ({ a, b }) => (a < 0 || b < 0) && a !== b && `${a}|${b}`,
      oben: ({ a, b }) => [[B(a), vergleiche(a, b), G(b)]],
      bild: ({ a, b }) => { const s = strahl(14, 306, 130, -8, 8, { zahl: 4, text: (n) => (n < 0 ? `−${-n}` : n) }); return [R(0, 84, s.x(0), 92, 'wasser', { rx: 0 }), s.teile, L(s.x(0), 84, s.x(0), 140, 'dick'), K(s.x(a), 130, 9, 'blau'), K(s.x(b), 130, a === b ? 5 : 9, 'gelb'), T(s.x(a), 68, a < 0 ? `−${-a}` : a, 'gross blautext'), L(s.x(a), 76, s.x(a), 120, 'blau'), T(s.x(b), 222, b < 0 ? `−${-b}` : b, 'gross gelbtext'), L(s.x(b), 162, s.x(b), 198, 'gelb')]; } },
  ],
  schriftlich: [
    // In Karten zerlegt: Hunderter, Zehner und Einer einzeln zusammenzählen
    { start: { z: 1, e: 3 }, regler: [['z', 0, 4, { um: 1, farbe: 'a' }], ['e', 0, 9, { farbe: 'b' }]], fund: ({ z, e }) => (e > 1 || z > 3) && `${z}|${e}`,
      oben: ({ z, e }) => [[158, '+', 10 * z + e, '=', 158 + 10 * z + e], [100, '+', B(50 + 10 * z), '+', G(8 + e), '=', 158 + 10 * z + e]],
      bild: ({ z, e }) => [[[100, 'weiss'], [50, 'hell'], [8, 'hellgelb']], [[null], [10 * z, 'hell'], [e, 'hellgelb']]].map((r, j) => r.map(([n, f], i) => f && karte(14 + i * 100, 14 + j * 62, 92, 48, n, f))).concat([L(14, 142, 306, 142, 'dick')], [100, 50 + 10 * z, 8 + e].map((n, i) => karte(14 + i * 100, 158, 92, 48, n, ['weiss', 'hell', 'hellgelb'][i], `gross ${n >= [1000, 100, 10][i] ? 'gruentext' : ''}`)), [[50 + 10 * z >= 100, 114], [8 + e >= 10, 214]].map(([da, x]) => da && W(`M${x + 20} 212Q${x - 8} 252 ${x - 40} 214M${x - 41} 224L${x - 40} 214L${x - 30} 216`, 'dick gruen'))) },
    // Untereinander: Das Plättchen, das wandert, ist die kleine Eins.
    { start: { b: 21 }, knoepfe: [-10, 10, -1, 1].map((d) => ({ text: `${plusminus(d)}${Math.abs(d)}`, tut: ({ b }) => ({ b: b + d }) })), passt: ({ b }) => b >= 10 && b <= 99, fund: ({ b }) => 8 + (b % 10) > 9 && b,
      oben: ({ b }) => [[B(158), '+', G(b), '=', 158 + b]],
      bild: ({ b }) => { const c1 = 8 + (b % 10) > 9, c2 = 5 + Math.floor(b / 10) + c1 > 9, x = [100, 170, 240], s = String(158 + b); return [ziffern(158, x, 78, 'blautext'), ziffern(b, x, 128, 'gelbtext'), T(44, 126, '+', 'riesig'), L(30, 148, 276, 148, 'dick'), ziffern(s, x, 196, ''), c1 && [K(170, 28, 16, 'hellgruen'), T(170, 37, 1, 'gross gruentext')], c2 && [K(100, 28, 16, 'hellgruen'), T(100, 37, 1, 'gross gruentext')]]; } },
  ],
  schriftminus: [
    // Untereinander mit Entbündeln
    { start: { b: 28 }, knoepfe: [-10, 10, -1, 1].map((d) => ({ text: `${plusminus(d)}${Math.abs(d)}`, tut: ({ b }) => ({ b: b + d }) })), passt: ({ b }) => b >= 10 && b <= 99, fund: ({ b }) => b % 10 > 2 && b,
      oben: ({ b }) => [[B(352), '−', G(b), '=', 352 - b]],
      bild: ({ b }) => { const x = [100, 170, 240], e = b % 10 > 2, z = 5 - e, h = z < Math.floor(b / 10), durch = (i) => L(x[i] - 14, 74, x[i] + 14, 52, 'dick gruen'); return [ziffern(352, x, 78, 'blautext'), ziffern(b, x, 128, 'gelbtext'), T(44, 126, '−', 'riesig'), L(30, 148, 276, 148, 'dick'), ziffern(352 - b, x, 196, ''), e && [durch(2), T(240, 36, 12, 'gross gruentext')], (e || h) && [durch(1), T(170, 36, z + (h ? 10 : 0), 'gross gruentext')], h && [durch(0), T(100, 36, 2, 'gross gruentext')]]; } },
    // Minus ist der Abstand: Wie weit ist es von der kleinen zur großen Zahl?
    { start: { b: 268 }, knoepfe: [-10, 10, -1, 1].map((d) => ({ text: `${plusminus(d)}${Math.abs(d)}`, tut: ({ b }) => ({ b: b + d }) })), passt: ({ b }) => b >= 251 && b <= 299 && b % 10 !== 0,
      oben: ({ b }) => { const z = Math.ceil(b / 10) * 10; return [[G(b), '+', z - b, ...(z < 300 ? ['+', 300 - z] : []), '+', 52, '=', B(352)], [B(352), '−', G(b), '=', Q(352 - b)]]; },
      bild: ({ b }) => { const s = strahl(14, 306, 140, 250, 360, { strich: 10, zahl: 50 }), z = Math.ceil(b / 10) * 10; return [s.teile, sprung(s, b, z, 'gruen', z - b, 10), z < 300 && sprung(s, z, 300, 'gruen', 300 - z, 32), sprung(s, 300, 352, 'gruen', 52, 32), K(s.x(b), 140, 7, 'gelb'), T(s.x(b), 206, b, 'gross gelbtext'), K(s.x(352), 140, 7, 'blau'), T(s.x(352) - 8, 206, 352, 'gross blautext')]; } },
  ],
};

const WECHSEL = [[20], [10, 10], [10, 5, 5], [5, 5, 5, 5], [10, 5, 2, 2, 1], [5, 5, 5, 2, 2, 1]];
function wenige(n) { const aus = []; for (const m of [50, 20, 10, 5, 2, 1]) while (n >= m) { aus.push(m); n -= m; } return aus; }
const ziffern = (n, x, y, klasse) => { const s = [...String(n)]; return s.map((z, i) => T(x[3 - s.length + i], y, z, `riesig ${klasse}`)); };
// Karten wie 200, 10 und 4, rechtsbündig übereinandergelegt, so dass die Zahl zu lesen ist
function stellenkarten(n, stellen) {
  const farben = ['hellgelb', 'hellgruen', 'hell', 'lila'], b = 46, x = 160 + (stellen * b) / 2;
  return [reihe(stellen, (k) => { const s = stellen - 1 - k; return R(x - (s + 1) * b, 14, (s + 1) * b, 60, farben[s]); }), [...String(n).padStart(stellen, '0')].map((z, i) => T(x - (stellen - i - 0.5) * b, 56, z, 'riesig'))];
}
// Ein Strahl und darunter das Stück, in dem die Zahl liegt, zehnmal so groß
function lupe(n, bis, stueck) {
  const u = Math.floor(n / stueck) * stueck, klein = { klasse: bis > 1000 ? 'klein' : '', text: (v) => gross(v) }, a = strahl(26, 288, 56, 0, bis, { strich: stueck, zahl: bis / 2, ...klein }), b = strahl(26, 288, 176, u, u + stueck, { strich: stueck / 10, zahl: stueck, ...klein });
  return [V([[a.x(u), 56], [a.x(u + stueck), 56], [288, 176], [26, 176]], 'hell'), a.teile, b.teile, K(a.x(n), 56, 6, 'blau'), K(b.x(n), 176, 8, 'blau'), T(Math.min(262, Math.max(54, b.x(n))), 232, gross(n), 'gross blautext'), L(b.x(n), 186, b.x(n), 210, 'gestrichelt blau')];
}
