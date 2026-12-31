// Forest of Numbers: weitere Ebenen im freien Spiel (app/ebenen.mjs) für die Orte mit Mal, Geteilt und Rechenregeln.
import { B, G, Q, T, K, R, L, W, reihe, pfeil, klammer, haufen, dinge, korb, stange, zahlbild, zahlbreit, gitter, streifen, strahl, sprung, waage, aufSchale, untereinander } from '../bausteine.mjs';

const plusreihe = (n, w) => reihe(n, (i) => (i ? ['+', w] : [w])).flat();
const HEMDEN = ['blau', 'gelb', 'rot', 'gruen'];
// Alle Reihenfolgen von n Dingen
const reihenfolgen = (n) => (n === 0 ? [[]] : reihe(n, (i) => reihenfolgen(n - 1).map((r) => [i, ...r.map((x) => (x >= i ? x + 1 : x))])).flat());
const teilerVon = (n) => reihe(n, (i) => i + 1).filter((t) => n % t === 0);
const nester = (k, n, art = 2) => { const je = k > 6 ? 4 : 3, b = 306 / je, h = 236 / Math.ceil(k / je); return reihe(k, (i) => { const x = 7 + (i % je) * b, y = 6 + Math.floor(i / je) * h, d = Math.min(24, (b - 14) / 4, (h - 34) / Math.ceil(n / 4)); return [korb(x + 4, y + h - 30, b - 8, 24), dinge(n, art, x + b / 2 - Math.min(n, 4) * d / 2, y + h - 30 - Math.ceil(n / 4) * d, d, 4), T(x + b / 2, y + h - 12, n, 'hell')]; }); };

export const EBENEN = {
  mal: [
    // Gleich volle Körbe: Mal zählt die Körbe, nicht die Dinge.
    { start: { k: 2, n: 3 }, regler: [['k', 1, 6, { farbe: 'a' }], ['n', 1, 8, { farbe: 'b' }]], fund: ({ k, n }) => k > 1 && `${k}|${n}`,
      oben: ({ k, n }) => [[...plusreihe(k, G(n)), '=', k * n], [B(k), '×', G(n), '=', k * n]], bild: ({ k, n }) => nester(k, n) },
    // Gleiche Sprünge
    { start: { k: 2, n: 4 }, regler: [['k', 1, 6, { farbe: 'a' }], ['n', 2, 5, { farbe: 'b' }]],
      oben: ({ k, n }) => [[B(k), '×', G(n), '=', k * n]],
      bild: ({ k, n }) => { const s = strahl(12, 308, 160, 0, 30); return [s.teile, reihe(k, (i) => [sprung(s, i * n, (i + 1) * n, 'gelb', n, 26), T((s.x(i * n) + s.x((i + 1) * n)) / 2, 58, i + 1, 'blautext gross')]), K(s.x(k * n), 160, 7, 'gruen'), T(s.x(k * n), 222, k * n, 'gross gruentext')]; } },
  ],
  teilen: [
    // Immer gleich viele wegnehmen: Wie oft geht das?
    { start: { n: 12, k: 3, i: 0 }, regler: [['i', 0, 10, { farbe: 'b' }]], knoepfe: [{ tut: ({ n }) => { const [a, b] = { 12: [15, 5], 15: [18, 3], 18: [20, 4], 20: [12, 3] }[n]; return { n: a, k: b, i: 0 }; } }],
      passt: ({ n, k, i }) => i * k <= n, soll: 3, fund: ({ n, k, i }) => i * k === n && n,
      oben: ({ n, k, i }) => [[n, ...reihe(i, () => ['−', G(k)]).flat(), '=', n - i * k], ...(i * k === n ? [[n, '÷', G(k), '=', B(i)]] : [])],
      bild: ({ n, k, i }) => { const s = strahl(12, 308, 160, 0, 20); return [s.teile, reihe(i, (j) => [sprung(s, n - j * k, n - (j + 1) * k, 'gelb', `−${k}`, 26), T((s.x(n - j * k) + s.x(n - (j + 1) * k)) / 2, 58, j + 1, 'gross blautext')]), K(s.x(n), 160, 6, 'blau'), K(s.x(n - i * k), 160, 8, 'gruen'), T(s.x(n - i * k), 222, n - i * k, 'gross gruentext')]; } },
    // Ein Feld, drei Sätze: Teilen ist Malnehmen rückwärts.
    { start: { k: 3, n: 4 }, regler: [['k', 2, 5, { farbe: 'a' }], ['n', 2, 8, { farbe: 'b' }]],
      oben: ({ k, n }) => [[B(k), '×', G(n), '=', k * n], [k * n, '÷', B(k), '=', G(n)], [k * n, '÷', G(n), '=', B(k)]],
      bild: ({ k, n }) => { const d = 34, x = 180 - (n * d) / 2, y = 60; return [reihe(k, (j) => R(x - 2, y + j * d + 2, n * d + 4, d - 4, 'hell')), haufen(k * n, x, y, d, n, 'gruen'), klammer(x, x + n * d, y - 10, n, -1, 'gross gelbtext'), W(`M${x - 10} ${y}h-7V${y + k * d}h7`), T(x - 34, y + (k * d) / 2 + 9, k, 'gross blautext')]; } },
  ],
  einmaleins: [
    // Zehn Reihen sind leicht. Neun sind zehn weniger eine.
    { start: { k: 9, n: 4 }, regler: [['k', 7, 10, { farbe: 'a' }], ['n', 3, 9, { farbe: 'b' }]], fund: ({ k, n }) => k < 10 && `${k}|${n}`,
      oben: ({ k, n }) => [[B(k), '×', G(n), '=', k * n], ...(k < 10 ? [[10 * n, '−', (10 - k) * n, '=', k * n]] : [])],
      bild: ({ k, n }) => { const d = 23.5, x = 160 - (n * d) / 2; return [reihe(10, (j) => [reihe(n, (i) => K(x + (i + 0.5) * d, 10 + (j + 0.5) * d, 9.5, j < k ? 'blau' : 'fehlt')), j >= k && L(x - 6, 10 + (j + 0.5) * d, x + n * d + 6, 10 + (j + 0.5) * d, 'rot dick')]), T(x - 34, 134, 10, 'gross'), W(`M${x - 6} 12h-7V243h7`)]; } },
    // Die Tafel mit allen Ergebnissen: Ein Feld antippen zeigt sein Rechteck.
    { start: { a: 6, b: 4 },
      oben: ({ a, b }) => [[B(a), '×', G(b), '=', Q(a * b)]],
      bild: ({ a, b }, tipp) => [gitter(10, 10, 52, 28, 22, (i, j) => (i + 1 === b && j + 1 === a ? 'gruen' : i < b && j < a ? 'hell' : 'weiss'), (i, j) => tipp({ a: j + 1, b: i + 1 })), reihe(100, (n) => { const i = n % 10, j = Math.floor(n / 10), hier = i + 1 === b && j + 1 === a; return T(63 + i * 22, 43 + j * 22, (i + 1) * (j + 1), `durchlaessig klein ${hier ? 'hell' : ''}`); }), R(52, 28, b * 22, a * 22, 'rahmen durchlaessig'), T(32, 37 + a * 11, a, 'gross blautext'), T(52 + b * 11, 20, b, 'gross gelbtext')] },
  ],
  tausch: [
    // Ein und dasselbe Feld, nur gedreht: Kein Punkt kommt dazu. Die gelbe Reihe steht danach senkrecht.
    { start: { a: 2, b: 5, d: 0 }, regler: [['a', 1, 6, { farbe: 'a' }]], knoepfe: [{ tut: (z) => ({ ...z, d: 1 - z.d }) }], fund: ({ a, b, d }) => a !== b && `${a}|${d}`,
      oben: ({ a, b, d }) => [d ? [G(b), '×', B(a), '=', a * b] : [B(a), '×', G(b), '=', a * b]],
      bild: ({ a, b, d }) => { const s = 33, [z, r, fz, fs] = d ? [b, a, 'gelbtext', 'blautext'] : [a, b, 'blautext', 'gelbtext'], x = 166 - (r * s) / 2, y = 136 - (z * s) / 2; return [R(x - 4, y - 4, r * s + 8, z * s + 8, 'hell'), haufen(a * b, x, y, s, r, (i) => ((d ? i % r : Math.floor(i / r)) === 0 ? 'gelb' : 'blau')), T(x - 24, 145, z, `gross ${fz}`), T(166, y - 12, r, `gross ${fs}`)]; } },
    // Auch bei Plus: Die Teile tauschen den Platz, die Länge bleibt.
    { start: { a: 3, b: 6 }, regler: [['a', 1, 9, { farbe: 'a' }], ['b', 1, 9, { farbe: 'b' }]], passt: ({ a, b }) => a + b <= 12, fund: ({ a, b }) => a !== b && `${a}|${b}`,
      oben: ({ a, b }) => [[B(a), '+', G(b), '=', a + b], [G(b), '+', B(a), '=', a + b]],
      bild: ({ a, b }) => [streifen(16, 50, 52, 24, [[a, 'blau'], [b, 'gelb']]), streifen(16, 142, 52, 24, [[b, 'gelb'], [a, 'blau']]), L(16 + (a + b) * 24, 34, 16 + (a + b) * 24, 210, 'gestrichelt gruen dick'), W(`M${16 + a * 12} 104L${16 + (b + a / 2) * 24} 140`, 'blau'), W(`M${16 + (a + b / 2) * 24} 104L${16 + b * 12} 140`, 'gelb'), T(16 + (a + b) * 24, 236, a + b, 'gross gruentext')] },
  ],
  rest: [
    // Sprünge: Was nach dem letzten ganzen Sprung bleibt, ist der Rest.
    { start: { n: 13, k: 4 }, regler: [['n', 6, 24], ['k', 3, 6, { farbe: 'a' }]], fund: ({ n, k }) => n % k !== 0 && `${n}|${k}`,
      oben: ({ n, k }) => [[n, '=', Math.floor(n / k), '×', B(k), ...(n % k ? ['+', G(n % k)] : [])]],
      bild: ({ n, k }) => { const q = Math.floor(n / k), s = strahl(12, 308, 160, 0, 25); return [s.teile, reihe(q, (i) => sprung(s, i * k, (i + 1) * k, 'blau', k, 26)), n % k > 0 && [L(s.x(q * k), 160, s.x(n), 160, 'sehrdick gelb'), T((s.x(q * k) + s.x(n)) / 2, 136, n % k, 'gross gelbtext')], K(s.x(n), 160, 7, 'gruen'), T(s.x(n), 222, n, 'gross gruentext')]; } },
    // Boote für die Wesen: In jedes passen gleich viele. Fährt eines nicht voll, braucht es trotzdem ein Boot.
    { start: { n: 9, k: 4 }, regler: [['n', 4, 18], ['k', 3, 6, { farbe: 'a' }]], fund: ({ n, k }) => n % k !== 0 && `${n}|${k}`,
      oben: ({ n, k }) => [[n, '=', Math.floor(n / k), '×', B(k), ...(n % k ? ['+', G(n % k)] : [])]],
      bild: ({ n, k }) => { const m = Math.ceil(n / k), je = k > 4 ? 1 : 2, zeilen = Math.ceil(m / je), h = Math.min(82, 240 / zeilen), d = Math.min(27, h - 22); return [R(0, 0, 320, 250, 'wasser', { rx: 10 }), reihe(m, (i) => { const voll = (i + 1) * k <= n, x = je === 1 ? 50 : 10 + (i % 2) * 156, b = je === 1 ? 220 : 144, y = 4 + Math.floor(i / je) * h + d + 4, s = (b - 20) / k; return [reihe(k, (j) => { const cx = x + 10 + (j + 0.5) * s, da = i * k + j < n; return da ? [K(cx, y - d / 2, d / 2, voll ? 'blau' : 'gelb'), K(cx - 4, y - d / 2 - 2, 1.8, 'dunkel'), K(cx + 4, y - d / 2 - 2, 1.8, 'dunkel')] : K(cx, y - d / 2, d / 2, 'fehlt'); }), korb(x, y, b, 14)]; })]; } },
  ],
  schriftmal: [
    // Dieselbe Zahl mehrmals untereinander: Stangen zu Stangen, Würfel zu Würfeln
    { start: { n: 23, k: 2 }, regler: [['k', 2, 5, { farbe: 'a' }]], knoepfe: [{ text: '+1', tut: ({ n, k }) => ({ k, n: n % 10 === 9 ? n - 8 : n + 1 }) }, { text: '+10', tut: ({ n, k }) => ({ k, n: n >= 40 ? n - 30 : n + 10 }) }],
      oben: ({ n, k }) => { const z = Math.floor(n / 10) * 10, e = n % 10; return [[k, '×', n, '=', k * n], [k, '×', B(z), '=', B(k * z)], [k, '×', G(e), '=', G(k * e)]]; },
      bild: ({ n, k }) => { const h = 236 / k, z = Math.floor(n / 10), e = n % 10, d = Math.min(10.5, h / 6); return [R(4, 4, 176, 240, 'hell'), R(186, 4, 130, 240, 'hellgelb'), reihe(k, (j) => [reihe(z, (i) => reihe(10, (m) => R(12 + (i % 2) * 82 + (m % 10) * 7.8, 12 + j * h + Math.floor(i / 2) * (d * 2), 7.8, d * 1.6, 'blau', { rx: 1 }))), haufen(e, 194, 10 + j * h, Math.min(22, h / 2.2), 5, 'gelb'), j > 0 && L(4, 5 + j * h, 316, 5 + j * h, 'gestrichelt')])]; } },
    // Untereinander, jeder Teil in seiner Zeile
    { start: { n: 24, k: 3 }, regler: [['k', 2, 9, { farbe: 'a' }]], knoepfe: [{ text: '+1', tut: ({ n, k }) => ({ k, n: n % 10 === 9 ? n - 8 : n + 1 }) }, { text: '+10', tut: ({ n, k }) => ({ k, n: n >= 90 ? n - 80 : n + 10 }) }],
      oben: ({ n, k }) => [[n, '×', k, '=', B(Math.floor(n / 10) * 10 * k), '+', G((n % 10) * k), '=', n * k]],
      bild: ({ n, k }) => [untereinander(150, 40, [[n], [`× ${k}`], 'strich', [(n % 10) * k, 'gelbtext'], [Math.floor(n / 10) * 10 * k, 'blautext'], 'strich', [n * k, 'gruentext']], 34), T(236, 142, `${n % 10} × ${k}`, 'gross gelbtext'), T(236, 176, `${Math.floor(n / 10) * 10} × ${k}`, 'gross blautext')] },
  ],
  schriftgeteilt: [
    // Gerecht verteilen: erst Zehnerstangen, was übrig bleibt, wird zu Einern
    { start: { i: 0, s: 0 }, regler: [['s', 0, 2]], knoepfe: [{ tut: ({ i }) => ({ i: (i + 1) % 4, s: 0 }) }], soll: 3, fund: ({ i, s }) => s === 2 && i,
      oben: ({ i, s }) => { const [n, k] = GERECHT[i], z = Math.floor(n / 10 / k) * 10; return [[n, '÷', k, ...(s === 2 ? ['=', B(z), '+', G(n / k - z), '=', n / k] : [])], ...(s > 0 ? [[B(z * k), '÷', k, '=', B(z)]] : []), ...(s > 1 ? [[G(n - z * k), '÷', k, '=', G(n / k - z)]] : [])]; },
      bild: ({ i, s }) => { const [n, k] = GERECHT[i], z = Math.floor(n / 10 / k), r = n - z * 10 * k, rz = Math.floor(r / 10), b = 304 / k; const oben = s === 0 ? zahlbild(n, 160 - zahlbreit(n, 9) / 2, 6, 9) : s === 1 ? [zahlbild(r, 90 - zahlbreit(r, 9) / 2, 6, 9, 'gelb'), rz > 0 && [pfeil(130, 56, 166), haufen(r, 180, 20, 13, 10, 'gelb')]] : [];
        return [oben, reihe(k, (j) => [R(8 + j * b + 3, 116, b - 6, 126, 'weiss'), s > 0 && reihe(z, (m) => stange(8 + j * b + 12 + m * 14, 126, 10)), s > 1 && haufen(r / k, 8 + j * b + 16 + z * 14, 126, 15, 2, 'gelb')])]; } },
    // Die Probe: Malnehmen führt zurück.
    { start: { q: 24, k: 3 }, regler: [['q', 11, 32, { farbe: 'a' }], ['k', 2, 5]],
      oben: ({ q, k }) => [[q * k, '÷', k, '=', B(q)], [k, '×', B(q), '=', q * k]],
      bild: ({ q, k }) => [streifen(14, 50, 50, 292 / (q * k), [[q * k, 'gruen']]), reihe(k, (i) => [R(14 + (i * 292) / k, 142, 292 / k, 50, i % 2 ? 'blau licht' : 'blau'), T(14 + ((i + 0.5) * 292) / k, 173, q, i % 2 ? '' : 'hell')]), W('M70 104V136M63 128L70 136L77 128', 'dick'), T(104, 126, `÷ ${k}`, 'gross'), W('M216 136V104M209 112L216 104L223 112', 'dick'), T(252, 126, `× ${k}`, 'gross')] },
  ],
  grossmal: [
    // Im richtigen Maßstab: vier Felder, jedes Kästchen ist wirklich da
    { start: { a: 13, b: 12 }, regler: [['a', 11, 25, { farbe: 'a' }], ['b', 11, 19, { farbe: 'b' }]],
      oben: ({ a, b }) => [[a, '×', b, '=', a * b], [B(100 * Math.floor(a / 10)), '+', G((a % 10) * 10), '+', Q(Math.floor(a / 10) * 10 * (b % 10)), '+', (a % 10) * (b % 10), '=', a * b]],
      bild: ({ a, b }) => { const k = 10.8, z = Math.floor(a / 10) * 10, x = 172 - (a * k) / 2, y = 30; return [gitter(a, b, x, y, k, (i, j) => (j < 10 ? (i < z ? 'blau' : 'gelb') : i < z ? 'gruen' : 'grau')), R(x, y, a * k, b * k, 'rahmen'), L(x + z * k, y - 6, x + z * k, y + b * k, 'dick'), L(x - 6, y + 10 * k, x + a * k, y + 10 * k, 'dick'), T(x + (z * k) / 2, 22, z), a % 10 > 0 && T(x + (z + (a % 10) / 2) * k, 22, a % 10), T(x - 17, y + 5 * k + 5, 10), b % 10 > 0 && T(x - 17, y + (10 + (b % 10) / 2) * k + 5, b % 10)]; } },
    // Untereinander: zwei Zeilen, dann zusammen
    { start: { a: 23, b: 12 }, regler: [['b', 11, 19, { farbe: 'b' }]], knoepfe: [{ text: '+1', tut: ({ a, b }) => ({ b, a: a % 10 === 9 ? a - 8 : a + 1 }) }, { text: '+10', tut: ({ a, b }) => ({ b, a: a >= 40 ? a - 30 : a + 10 }) }],
      oben: ({ a, b }) => [[a, '×', b, '=', B(a * 10), '+', G(a * (b % 10)), '=', a * b]],
      bild: ({ a, b }) => [untereinander(150, 40, [[a], [`× ${b}`], 'strich', [a * (b % 10), 'gelbtext'], [a * 10, 'blautext'], 'strich', [a * b, 'gruentext']], 34), T(238, 142, `${a} × ${b % 10}`, 'gross gelbtext'), T(238, 176, `${a} × 10`, 'gross blautext')] },
  ],
  vorrang: [
    // Eine Tüte bleibt zusammen: Die Münzen in den Tüten kann man nicht einzeln zählen, bevor man sie malnimmt.
    { start: { a: 3, k: 2 }, regler: [['a', 1, 8, { farbe: 'b' }], ['k', 1, 5, { farbe: 'a' }]], fund: ({ a, k }) => k > 1 && `${a}|${k}`,
      oben: ({ a, k }) => [[G(a), '+', B(k), '×', 4, '=', a + 4 * k], [G(a), '+', B(4 * k), '=', a + 4 * k]],
      bild: ({ a, k }) => [haufen(a, 12, 42, 40, 2, 'gelb', (_, x, y) => [K(x, y, 17, 'gold'), T(x, y + 6, 1)]), L(102, 20, 102, 230, 'gestrichelt'), reihe(k, (i) => { const x = 116 + (i % 3) * 68, y = 12 + Math.floor(i / 3) * 122; return [W(`M${x + 18} ${y + 20}Q${x + 31} ${y - 14} ${x + 44} ${y + 20}`, 'dick'), R(x, y + 18, 62, 80, 'hell', { rx: 10 }), haufen(4, x + 3, y + 30, 28, 2, '', (_, cx, cy) => [K(cx, cy, 12, 'gold'), T(cx, cy + 5, 1, 'klein')])]; })] },
    // Mit und ohne Klammer: dieselben Zahlen, zwei verschiedene Bilder
    { start: { a: 2, b: 2 }, regler: [['a', 1, 4, { farbe: 'b' }], ['b', 1, 4, { farbe: 'a' }]],
      oben: ({ a, b }) => [[G(a), '+', B(b), '×', 4, '=', a + b * 4], ['(', G(a), '+', B(b), ')', '×', 4, '=', (a + b) * 4]],
      bild: ({ a, b }) => { const d = 27; return [[0, a + b * 4], [1, (a + b) * 4]].map(([j, n]) => { const x = 24 + j * 160; return [R(x - 12, 6, 136, 238, 'weiss'), haufen(j ? a * 4 : a, x, 14, d, 4, 'gelb'), haufen(b * 4, x, 14 + (j ? a : 1) * d, d, 4, 'blau'), T(x + 56, 238 - 2, n, 'gross gruentext umrandet')]; }); } },
  ],
  teiler: [
    // Reihen legen: Geht es auf, ist die Zahl ein Teiler. Sonst fehlt etwas in der letzten Reihe.
    { start: { n: 12, k: 5 }, regler: [['n', 6, 24], ['k', 2, 9, { farbe: 'a' }]], soll: 5, fund: ({ n, k }) => n % k === 0 && k < n && `${n}|${k}`,
      oben: ({ n, k }) => [n % k ? [n, '=', Math.floor(n / k), '×', B(k), '+', G(n % k)] : [n, '=', n / k, '×', B(k)]],
      bild: ({ n, k }) => { const z = Math.ceil(n / k), d = Math.min(34, 230 / z), x = 160 - (k * d) / 2, voll = Math.floor(n / k) * k; return [haufen(z * k, x, 8, d, k, '', (i, cx, cy) => R(cx - d / 2 + 1, cy - d / 2 + 1, d - 2, d - 2, i >= n ? 'fehlt' : i >= voll ? 'gelb' : n % k ? 'blau' : 'gruen'))]; } },
    // Alle Teiler paarweise: Mit jedem Teiler findet man gleich den Partner.
    { start: { n: 12 }, regler: [['n', 6, 36]], soll: 5,
      oben: ({ n }) => [[Q(n), '=', ...teilerVon(n).filter((t) => t * t <= n).flatMap((t, i) => [...(i ? ['='] : []), t, '×', n / t])]],
      bild: ({ n }) => { const p = teilerVon(n).filter((t) => t * t <= n), h = 236 / p.length; return p.map((t, i) => { const k = Math.min(228 / (n / t), (h - 8) / t, 26), y = 6 + i * h, x = 58; return [T(28, y + (t * k) / 2 + 6, `${t} ×`, ''), gitter(n / t, t, x, y, k, () => (p.length === 1 ? 'gruen' : 'blau')), T(Math.min(304, x + (n / t) * k + 18), y + (t * k) / 2 + 6, n / t)]; }); } },
  ],
  kombi: [
    // Ein Baum: Jeder Hut verzweigt sich zu jedem Hemd. Am Ende zählt man die Spitzen.
    { start: { a: 2, b: 2 }, regler: [['a', 1, 4, { farbe: 'a' }], ['b', 1, 4, { farbe: 'b' }]],
      oben: ({ a, b }) => [[B(a), '×', G(b), '=', a * b], [...plusreihe(a, G(b)), '=', a * b]],
      bild: ({ a, b }) => { const n = a * b, sx = 312 / n; return [K(160, 18, 8, 'dunkel'), reihe(a, (i) => { const x = 4 + (i + 0.5) * b * sx; return [L(160, 18, x, 92, 'dick'), reihe(b, (j) => { const x2 = 4 + (i * b + j + 0.5) * sx, r = Math.min(13, sx * 0.42); return [L(x, 92, x2, 182, 'dick'), hemd(x2, 194, r, HEMDEN[j]), T(x2, 240, i * b + j + 1, n > 9 ? 'klein' : '')]; }), hut(x, 98, 20)]; })]; } },
    // Der Reihe nach hinstellen: Für den ersten Platz gibt es alle, für den nächsten einen weniger.
    { start: { n: 1 }, regler: [['n', 1, 4]], soll: 3,
      oben: ({ n }) => [[...reihe(n, (i) => (i ? ['×', n - i] : [B(n)])).flat(), '=', reihenfolgen(n).length]],
      bild: ({ n }) => { const alle = reihenfolgen(n), je = [1, 1, 2, 3, 4][n], b = 312 / je, h = 240 / Math.ceil(alle.length / je), d = Math.min((b - 14) / n, h - 10, 50); return alle.map((r, i) => { const x = 4 + (i % je) * b, y = 5 + Math.floor(i / je) * h; return [R(x + 2, y + 2, b - 4, h - 4, 'weiss'), r.map((f, j) => K(x + b / 2 + (j - (n - 1) / 2) * d, y + h / 2, d * 0.4, HEMDEN[f]))]; }); } },
  ],
  mittel: [
    // Alles in einen Korb und gerecht verteilen
    { start: { a: 2, b: 7, auf: 0 }, regler: [['a', 0, 9, { farbe: 'a' }], ['b', 0, 9, { farbe: 'b' }]], knoepfe: [{ text: '÷ 3', tut: (z) => ({ ...z, auf: 1 - z.auf }) }], passt: ({ a, b }) => a + b > 0, soll: 3, fund: ({ a, b, auf }) => auf === 1 && (a + b + 3) % 3 === 0 && `${a}|${b}`,
      oben: ({ a, b }) => { const s = a + b + 3; return [[B(a), '+', G(b), '+', 3, '=', s], s % 3 ? [s, '=', 3, '×', Math.floor(s / 3), '+', s % 3] : [s, '÷', 3, '=', Q(s / 3)]]; },
      bild: ({ a, b, auf }) => { const s = a + b + 3, q = Math.floor(s / 3), wert = auf ? [q, q, q] : [a, b, 3]; return wert.map((n, i) => { const x = 8 + i * 104; return [R(x, 6, 96, 176, 'weiss'), haufen(n, x + 6, 10 + (6 - Math.ceil(n / 3)) * 28, 28, 3, auf ? 'gruen' : ['blau', 'gelb', 'grau'][i]), T(x + 48, 210, n, 'gross')]; }).concat(auf && s % 3 ? haufen(s % 3, 160 - (s % 3) * 13, 220, 26, 3, 'rot') : []); } },
    // Der Durchschnitt ist die Stelle, an der es im Gleichgewicht ist: Links und rechts sind die Abstände zusammen gleich lang.
    { start: { a: 2, b: 6 }, regler: [['a', 0, 10, { farbe: 'a' }], ['b', 0, 10, { farbe: 'b' }]], fund: ({ a, b }) => a !== b && (a + b) % 2 === 0 && `${a}|${b}`,
      oben: ({ a, b }) => [['(', B(a), '+', G(b), ')', '÷', 2, '=', Q((a + b) % 2 ? `${Math.floor((a + b) / 2)},5` : (a + b) / 2)]],
      bild: ({ a, b }) => { const s = strahl(16, 304, 130, 0, 10), m = (a + b) / 2, w = Math.abs(a - b) / 2, text = Number.isInteger(w) ? w : `${Math.floor(w)},5`; return [s.teile, K(s.x(a), 116, 13, 'blau'), K(s.x(b), a === b ? 90 : 116, 13, 'gelb'), T(s.x(a), 122, a, 'hell'), T(s.x(b), a === b ? 96 : 122, b), a !== b && [klammer(s.x(Math.min(a, b)), s.x(m), 84, text, -1), klammer(s.x(m), s.x(Math.max(a, b)), 84, text, -1)], W(`M${s.x(m)} 172L${s.x(m) - 20} 210H${s.x(m) + 20}Z`, 'dick gruen'), T(s.x(m), 240, Number.isInteger(m) ? m : `${Math.floor(m)},5`, 'gross gruentext')]; } },
  ],
  waage: [
    // Auf beiden Seiten dasselbe wegnehmen: Die Waage bleibt gerade, bis die Kiste allein steht.
    { start: { i: 0, k: 0 }, regler: [['k', 0, 5, { farbe: 'b' }]], knoepfe: [{ tut: ({ i }) => ({ i: (i + 1) % KISTEN.length, k: 0 }) }], passt: ({ i, k }) => k <= KISTEN[i][1], soll: 3, fund: ({ i, k }) => k === KISTEN[i][1] && i,
      oben: ({ i, k }) => { const [x, a] = KISTEN[i]; return [a === k ? ['☐', '=', x] : ['☐', '+', G(a - k), '=', x + a - k]]; },
      bild: ({ i, k }) => { const [x, a] = KISTEN[i]; return [waage(0, (cx, y) => [R(cx - 52, y - 46, 44, 46, 'fehlt'), aufSchale(a - k, 'gelb', 16, 3)(cx + 26, y)], aufSchale(x + a - k, 'gelb', 16, 6)), k > 0 && [0, 1].map((j) => haufen(k, 12 + j * 226, 200, 15, 5, 'leer'))]; } },
    // Vorwärts und zurück: Plus macht man mit Minus rückgängig.
    { start: { x: 4, a: 3 }, regler: [['x', 1, 9, { farbe: 'a' }], ['a', 1, 9, { farbe: 'b' }]],
      oben: ({ x, a }) => [[B(x), '+', G(a), '=', x + a], [x + a, '−', G(a), '=', B(x)]],
      bild: ({ x, a }) => [R(18, 88, 72, 72, 'hell'), T(54, 134, x, 'riesig blautext'), R(230, 88, 72, 72, 'hellgruen'), T(266, 134, x + a, 'riesig gruentext'), W('M58 78Q160 4 260 74M251 60L260 74L243 74', 'dick gelb'), T(160, 32, `+ ${a}`, 'gross gelbtext'), W('M262 172Q160 246 60 176M69 190L60 176L77 176', 'dick'), T(160, 238, `− ${a}`, 'gross')] },
  ],
};
const GERECHT = [[42, 3], [52, 4], [54, 3], [34, 2]];
// Kiste und Steine daneben
const KISTEN = [[5, 3], [4, 2], [7, 4], [3, 5]];
const hut = (x, y, r) => [R(x - r * 0.55, y - r * 0.9, r * 1.1, r * 0.9, 'lila'), R(x - r, y - 2, r * 2, r * 0.32, 'lila')];
const hemd = (x, y, r, farbe) => W(`M${x - r} ${y - r * 0.5}L${x - r * 0.4} ${y - r}H${x + r * 0.4}L${x + r} ${y - r * 0.5}L${x + r * 0.7} ${y}L${x + r * 0.5} ${y - r * 0.1}V${y + r}H${x - r * 0.5}V${y - r * 0.1}L${x - r * 0.7} ${y}Z`, `hemd fl ${farbe}`);
