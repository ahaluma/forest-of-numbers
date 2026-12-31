// Forest of Numbers: weitere Ebenen im freien Spiel (app/ebenen.mjs) für die Orte mit Brüchen, Dezimalzahlen, Prozent,
// Verhältnis und Zufall.
import { B, G, Q, T, K, R, L, W, amBild, reihe, bruch, komma, vergleiche, klammer, haufen, gitter, teile, strahl, sprung, kuchen, tafel } from '../bausteine.mjs';
import { svg } from '../basis.mjs';

const kgv = (a, b) => { let n = a; while (n % b) n += a; return n; };
const ggt = (a, b) => (b ? ggt(b, a % b) : a);
const faerbe = (k, farbe = 'blau') => (i) => (i < k ? farbe : 'weiss');

export const EBENEN = {
  bruch: [
    // Ein Kuchen: Ein Bruch ist so viele gleiche Stücke.
    { start: { k: 1, n: 4 }, regler: [['k', 1, 8, { farbe: 'a' }], ['n', 2, 8]], passt: ({ k, n }) => k <= n,
      oben: ({ k, n }) => [[bruch(k, n, 'blau'), '=', ...(k > 5 ? [k, '×', bruch(1, n)] : reihe(k, (i) => (i ? ['+', bruch(1, n)] : [bruch(1, n)])).flat())]],
      bild: ({ k, n }) => [kuchen(160, 125, 112, n, faerbe(k)), reihe(k, (i) => { const w = ((-90 + ((i + 0.5) * 360) / n) * Math.PI) / 180; return T(160 + 68 * Math.cos(w), 131 + 68 * Math.sin(w), i + 1, 'hell gross'); })] },
    // Derselbe Bruch in vier Bildern: Es kommt nicht auf die Form an.
    { start: { k: 1, n: 3 }, regler: [['k', 1, 8, { farbe: 'a' }], ['n', 2, 8]], passt: ({ k, n }) => k <= n,
      oben: ({ k, n }) => [[bruch(k, n, 'blau')]],
      bild: ({ k, n }) => { const s = strahl(20, 300, 206, 0, 1, { strich: 1 / n, zahl: 1 }); return [kuchen(62, 54, 50, n, faerbe(k)), teile(130, 34, 176, 42, n, k), haufen(n, 160 - n * 16, 122, 32, 8, (i) => (i < k ? 'blau' : 'leise')), s.teile, L(20, 206, s.x(k / n), 206, 'sehrdick blau'), K(s.x(k / n), 206, 9, 'blau')]; } },
  ],
  anteil: [
    // Zwei Schritte: erst ein Teil, dann mehrere
    { start: { n: 4, k: 1 }, regler: [['k', 1, 6, { farbe: 'a' }]], knoepfe: [{ tut: ({ n }) => ({ n: { 2: 3, 3: 4, 4: 6, 6: 2 }[n], k: 1 }) }], passt: ({ n, k }) => k <= n,
      oben: ({ n, k }) => [[12, '÷', n, '=', 12 / n], [B(k), '×', 12 / n, '=', B((k * 12) / n)]],
      bild: ({ n, k }) => [klammer(10, 310, 46, 12, -1, 'gross'), reihe(n, (i) => [R(10 + (i * 300) / n, 58, 300 / n, 74, i < k ? 'blau' : 'weiss', { rx: 1 }), T(10 + ((i + 0.5) * 300) / n, 104, 12 / n, `gross ${i < k ? 'hell' : 'blass'}`)]), klammer(10, 10 + (k * 300) / n, 142, null), T(10 + (k * 150) / n, 180, (k * 12) / n, 'gross blautext'), amBild(10 + (k * 150) / n, 214, k, n)] },
    // Zwei Leitern an einem Strahl: oben der Teil, unten die Menge
    { start: { m: 12, k: 1 }, regler: [['k', 0, 4, { farbe: 'a' }], ['m', 8, 40, { um: 4 }]],
      oben: ({ m, k }) => [[bruch(k, 4, 'blau'), '→', B((k * m) / 4)], [bruch(4, 4), '→', m]],
      bild: ({ m, k }) => [L(24, 125, 296, 125, 'dick'), L(24, 125, 24 + k * 68, 125, 'sehrdick blau'), reihe(5, (i) => { const x = 24 + i * 68; return [L(x, 112, x, 138, 'dick'), amBild(x, 74, i, 4, i === k ? 'blautext' : 'blass'), T(x, 172, (i * m) / 4, i === k ? 'gross blautext' : 'gross blass')]; }), K(24 + k * 68, 125, 11, 'blau')] },
  ],
  bruchvgl: [
    // Die Mauer: Je mehr Teile, desto kleiner ist jeder.
    { start: { n: 3 }, regler: [['n', 2, 7]],
      oben: ({ n }) => [[bruch(1, n, 'blau'), '>', bruch(1, n + 1, 'gelb')]],
      bild: ({ n }) => reihe(8, (i) => [reihe(i + 1, (j) => R(12 + (j * 296) / (i + 1), 5 + i * 30, 296 / (i + 1), 28, j === 0 && i + 1 === n ? 'blau' : j === 0 && i === n ? 'gelb' : 'weiss', { rx: 1 })), i === 0 && T(160, 25, 1), i > 0 && amBild(12 + 148 / (i + 1), 19 + i * 30, 1, i + 1, i + 1 === n ? 'hell' : '', 0)]) },
    // Was fehlt bis zum Ganzen? Wo weniger fehlt, ist mehr da.
    { start: { a: 2, b: 3 }, regler: [['a', 2, 9, { farbe: 'a' }], ['b', 2, 9, { farbe: 'b' }]], fund: ({ a, b }) => a !== b && `${a}|${b}`,
      oben: ({ a, b }) => [[bruch(a - 1, a, 'blau'), vergleiche((a - 1) / a, (b - 1) / b), bruch(b - 1, b, 'gelb')], [bruch(1, a), vergleiche(1 / a, 1 / b), bruch(1, b)]],
      bild: ({ a, b }) => [[a, 'blau', 82], [b, 'gelb', 238]].map(([n, f, x]) => [kuchen(x, 86, 72, n, (i) => (i < n - 1 ? f : 'fehlt')), amBild(x, 204, 1, n, '', 2)]) },
  ],
  erweitern: [
    // Der Kuchen bekommt mehr Schnitte. Es ist genauso viel Kuchen.
    { start: { b: 0, f: 1 }, regler: [['f', 1, 4, { farbe: 'b' }]], knoepfe: [{ tut: ({ b }) => ({ b: (b + 1) % 4, f: 1 }) }], fund: ({ b, f }) => f > 1 && `${b}|${f}`,
      oben: ({ b, f }) => { const [o, u] = GRUND[b]; return [[bruch(o, u, 'blau'), '=', bruch(`${o} × ${f}`, `${u} × ${f}`), '=', bruch(o * f, u * f, 'gelb')]]; },
      bild: ({ b, f }) => { const [o, u] = GRUND[b]; return [[82, u, 'blau', 1], [238, u * f, 'gelb', f]].map(([x, n, farbe, m]) => [kuchen(x, 112, 74, n, faerbe(o * m, farbe)), m > 1 && kuchen(x, 112, 74, u, () => 'nurrand'), amBild(x, 218, o * m, n, '', 2)]); } },
    // Alle gleich großen Brüche untereinander: Die Kante liegt immer an derselben Stelle.
    { start: { b: 0, z: 2 }, regler: [['z', 1, 5]], knoepfe: [{ tut: ({ b }) => ({ b: (b + 1) % 4, z: 1 }) }], fund: ({ b, z }) => z > 1 && `${b}|${z}`,
      oben: ({ b, z }) => { const [o, u] = GRUND[b]; return [reihe(z, (i) => [...(i ? ['='] : []), bruch(o * (i + 1), u * (i + 1), i ? 'gelb' : 'blau')]).flat()]; },
      bild: ({ b, z }) => { const [o, u] = GRUND[b]; return [reihe(z, (i) => teile(14, 14 + i * 44, 292, 36, u * (i + 1), o * (i + 1), i ? 'gelb' : 'blau')), L(14 + (292 * o) / u, 4, 14 + (292 * o) / u, 236, 'gestrichelt dick')]; } },
  ],
  dezimal: [
    // Der Zahlenstrahl hat zwischen den Ganzen noch Platz.
    { start: { n: 13 }, knoepfe: [-10, 10, -1, 1].map((d) => ({ text: `${d < 0 ? '−' : '+'}${Math.abs(d) === 10 ? 1 : '0,1'}`, tut: ({ n }) => ({ n: n + d }) })), passt: ({ n }) => n >= 0 && n <= 30,
      oben: ({ n }) => [[komma(n), '=', Math.floor(n / 10), '+', bruch(n % 10, 10)]],
      bild: ({ n }) => { const s = strahl(16, 304, 150, 0, 3, { strich: 0.1, zahl: 1, text: (v) => v }), g = Math.floor(n / 10); return [s.teile, reihe(g, (i) => sprung(s, i, i + 1, 'blau', 1, 30)), n % 10 > 0 && sprung(s, g, n / 10, 'gelb', komma(n % 10), 14), K(s.x(n / 10), 150, 8, 'gruen'), T(Math.min(288, Math.max(30, s.x(n / 10))), 218, komma(n), 'gross gruentext')]; } },
    // Ein Meterstab: Ein Zehntel Meter sind zehn Zentimeter.
    { start: { n: 12 }, knoepfe: [-10, 10, -1, 1].map((d) => ({ text: `${d < 0 ? '−' : '+'}${Math.abs(d) === 10 ? 1 : '0,1'}`, tut: ({ n }) => ({ n: n + d }) })), passt: ({ n }) => n >= 1 && n <= 20,
      oben: ({ n }) => [[komma(n), 'm', '=', n * 10, 'cm']],
      bild: ({ n }) => [reihe(n, (i) => R(20 + i * 14, 70, 14, 34, i % 20 < 10 ? 'blau' : 'gelb', { rx: 0 })), R(20, 112, 280, 46, 'holz licht'), reihe(21, (i) => L(20 + i * 14, 112, 20 + i * 14, i % 10 ? 124 : 134, i % 10 ? 'duenn' : 'dick')), T(28, 152, 0), T(160, 152, '1 m'), T(280, 152, '2 m'), L(20 + n * 14, 60, 20 + n * 14, 178, 'gestrichelt gruen'), T(Math.min(280, Math.max(40, 20 + n * 14)), 204, komma(n), 'gross gruentext')] },
  ],
  hundertstel: [
    // Stellentafel: Hinter dem Komma geht es weiter, jede Stelle ist ein Zehntel der vorigen.
    { start: { n: 124 }, knoepfe: [100, 10, 1].map((d) => ({ text: `+${d === 100 ? 1 : d === 10 ? '0,1' : '0,01'}`, tut: ({ n }) => ({ n: n + d * (Math.floor(n / d) % 10 === 9 ? -9 : 1) }) })),
      oben: ({ n }) => [[komma(n, 2), '=', Math.floor(n / 100), '+', bruch(Math.floor(n / 10) % 10, 10, 'blau'), '+', bruch(n % 10, 100, 'gelb')]],
      bild: ({ n }) => [tafel(16, 70, 288, 170, [[1, [[Math.floor(n / 100), 'grau']]], ['0,1', [[Math.floor(n / 10) % 10, 'blau']]], ['0,01', [[n % 10, 'gelb']]]]), [...String(n).padStart(3, '0')].map((z, i) => T(64 + i * 96, 56, z, 'riesig')), T(112, 56, ',', 'riesig')] },
    // Meter und Zentimeter: 1,25 m sind 1 m und 25 cm.
    { start: { n: 125 }, knoepfe: [-10, 10, -1, 1].map((d) => ({ text: `${d < 0 ? '−' : '+'}${Math.abs(d) === 10 ? '0,1' : '0,01'}`, tut: ({ n }) => ({ n: n + d }) })), passt: ({ n }) => n >= 101 && n <= 199,
      oben: ({ n }) => [[komma(n, 2), 'm', '=', 1, 'm', n - 100, 'cm'], [komma(n, 2), 'm', '=', n, 'cm']],
      bild: ({ n }) => { const u = Math.floor(n / 10) * 10, a = strahl(20, 300, 74, 0, 200, { strich: 10, zahl: 100, text: (v) => (v ? `${v / 100} m` : 0) }), b = strahl(20, 300, 190, u, u + 10, { strich: 1, zahl: 10, text: (v) => komma(v, 2) }); return [L(20, 50, a.x(n), 50, 'sehrdick blau'), W(`M${a.x(u)} 84L20 180M${a.x(u + 10)} 84L300 180`, 'gestrichelt'), a.teile, b.teile, L(20, 170, b.x(n), 170, 'sehrdick gelb'), K(b.x(n), 190, 7, 'gruen'), T(b.x(n), n % 10 < 2 || n % 10 > 8 ? 242 : 216, komma(n, 2), 'gruentext')]; } },
  ],
  bruchplus: [
    // Gleich große Stücke kann man einfach zusammenzählen.
    { start: { a: 1, b: 2 }, regler: [['a', 1, 7, { farbe: 'a' }], ['b', 1, 7, { farbe: 'b' }]], passt: ({ a, b }) => a + b <= 8, fund: ({ a, b }) => `${a}|${b}`,
      oben: ({ a, b }) => [[bruch(a, 8, 'blau'), '+', bruch(b, 8, 'gelb'), '=', bruch(a + b, 8)], [B(a), '+', G(b), '=', a + b]],
      bild: ({ a, b }) => kuchen(160, 125, 112, 8, (i) => (i < a ? 'blau' : i < a + b ? 'gelb' : 'weiss')) },
    // Verschieden große Stücke: erst feiner schneiden, bis beide in dasselbe Raster passen
    { start: { i: 0, s: 0 }, regler: [['s', 0, 1]], knoepfe: [{ tut: ({ i }) => ({ i: (i + 1) % PAARE.length, s: 0 }) }], soll: 3, fund: ({ i, s }) => s === 1 && i,
      oben: ({ i, s }) => { const [[a, m], [b, n]] = PAARE[i], h = kgv(m, n), x = (a * h) / m, y = (b * h) / n; return [[bruch(a, m, 'blau'), '+', bruch(b, n, 'gelb')], ...(s ? [[bruch(x, h, 'blau'), '+', bruch(y, h, 'gelb'), '=', bruch(x + y, h)]] : [])]; },
      bild: ({ i, s }) => { const [[a, m], [b, n]] = PAARE[i], h = kgv(m, n), x = (a * h) / m, y = (b * h) / n; return s ? [kuchen(82, 74, 62, h, faerbe(x)), kuchen(238, 74, 62, h, faerbe(y, 'gelb')), T(160, 86, '+', 'riesig'), teile(16, 164, 288, 50, h, 0), reihe(x + y, (k) => R(16 + (k * 288) / h, 164, 288 / h, 50, k < x ? 'blau' : 'gelb', { rx: 1 }))] : [kuchen(82, 74, 62, m, faerbe(a)), kuchen(238, 74, 62, n, faerbe(b, 'gelb')), T(160, 86, '+', 'riesig'), teile(16, 164, 288, 50, 1, 0), R(16, 164, (288 * a) / m, 50, 'blau', { rx: 1 }), R(16 + (288 * a) / m, 164, (288 * b) / n, 50, 'gelb', { rx: 1 })]; } },
  ],
  dezimalplus: [
    // Am Zahlenstrahl über das Ganze springen
    { start: { a: 7, b: 2 }, regler: [['a', 1, 10, { farbe: 'a' }], ['b', 1, 10, { farbe: 'b' }]], fund: ({ a, b }) => a < 10 && a + b > 10 && `${a}|${b}`,
      oben: ({ a, b }) => [[B(komma(a)), '+', G(komma(b)), '=', komma(a + b)], ...(a < 10 && a + b > 10 ? [[B(komma(a)), '+', G(komma(10 - a)), '+', G(komma(a + b - 10)), '=', komma(a + b)]] : [])],
      bild: ({ a, b }) => { const s = strahl(16, 304, 150, 0, 2, { strich: 0.1, zahl: 1 }), ueber = a < 10 && a + b > 10; return [s.teile, sprung(s, 0, a / 10, 'blau', komma(a), 26), ueber ? [sprung(s, a / 10, 1, 'gelb', komma(10 - a), 10), sprung(s, 1, (a + b) / 10, 'gelb', komma(a + b - 10), 44)] : sprung(s, a / 10, (a + b) / 10, 'gelb', komma(b), 26), K(s.x((a + b) / 10), 150, 7, 'gruen'), T(Math.max(30, s.x((a + b) / 10)), 216, komma(a + b), 'gross gruentext')]; } },
    // In Zehnteln gedacht ist es ein gewöhnliches Plus.
    { start: { a: 7, b: 2 }, regler: [['a', 1, 9, { farbe: 'a' }], ['b', 1, 9, { farbe: 'b' }]], fund: ({ a, b }) => a + b >= 10 && `${a}|${b}`,
      oben: ({ a, b }) => [[bruch(a, 10, 'blau'), '+', bruch(b, 10, 'gelb'), '=', bruch(a + b, 10)], [B(komma(a)), '+', G(komma(b)), '=', komma(a + b)]],
      bild: ({ a, b }) => { const s = a + b; return [R(14, 10, 130, 30, 'hell'), T(79, 31, 1), R(150, 10, 156, 30, 'hell'), T(228, 31, '0,1'), R(14, 40, 130, 200, 'weiss', { rx: 0 }), R(150, 40, 156, 200, 'weiss', { rx: 0 }), haufen(s, 156, 46, 28.6, 5, (i) => (i < a ? 'blau' : 'gelb')), s >= 10 && [R(153, 43, 150, 62, 'rahmen treffer'), W('M150 74H104M114 65L104 74L114 83', 'dick gruen'), K(70, 74, 24, 'gruen'), T(70, 83, 1, 'gross hell')]]; } },
  ],
  prozent: [
    // Von hundert: Prozent, Bruch und Komma sagen dasselbe.
    { start: { p: 20 }, knoepfe: [-10, 10, -5, 5].map((d) => ({ text: `${d < 0 ? '−' : '+'}${Math.abs(d)}`, tut: ({ p }) => ({ p: p + d }) })), passt: ({ p }) => p >= 5 && p <= 100,
      oben: ({ p }) => { const g = ggt(p, 100); return [[B(p), '%', '=', bruch(p, 100, 'blau'), ...(g > 1 && p < 100 ? ['=', bruch(p / g, 100 / g)] : p === 100 ? ['=', 1] : [])]]; },
      bild: ({ p }) => gitter(10, 10, 42, 6, 23.6, (i, j) => (i * 10 + (9 - j) < p ? 'blau' : 'weiss')) },
    // Dieselben Prozent, verschiedene Ganze: 50 % kann viel oder wenig sein.
    { start: { p: 50, m: 20 }, regler: [['p', 10, 100, { um: 10, farbe: 'a' }], ['m', 10, 60, { um: 10 }]],
      oben: ({ p, m }) => [[p, '%', '→', B((p * 60) / 100)], [p, '%', '→', G((p * m) / 100)]],
      bild: ({ p, m }) => [[60, 'blau', 46], [m, 'gelb', 152]].map(([g, f, y]) => { const b = (g / 60) * 280; return [R(20, y, b, 44, 'weiss'), R(20, y, (b * p) / 100, 44, f), reihe(9, (i) => L(20 + ((i + 1) * b) / 10, y, 20 + ((i + 1) * b) / 10, y + 44, 'zart')), T(20 + b - 4, y - 8, g), T(Math.max(30, 20 + (b * p) / 100), y + 66, (p * g) / 100, `gross ${f}text`)]; }) },
  ],
  verhaeltnis: [
    // Farbe mischen: Gleiches Verhältnis, gleicher Farbton, auch wenn es mehr ist
    { start: { a: 1, b: 2 }, regler: [['a', 1, 6, { farbe: 'a' }], ['b', 1, 6, { farbe: 'b' }]], soll: 5,
      oben: ({ a, b }) => { const g = ggt(a, b); return [g > 1 ? [B(a), ':', G(b), '=', B(a / g), ':', G(b / g)] : [B(a), ':', G(b)]]; },
      bild: ({ a, b }) => { const m = a / (a + b), farbe = mische(m), h = (a + b) * 11; return [haufen(a, 10, 10, 34, 3, 'blau'), haufen(b, 208, 10, 34, 3, 'gelb'), W('M96 88L130 108M224 88L190 108', 'dick'), svg('rect', { x: 100, y: 240 - h, width: 120, height: h, style: `fill:${farbe}` }), W('M98 96V242H222V96', 'dick'), reihe(12, (i) => L(98, 240 - (i + 1) * 11, 108, 240 - (i + 1) * 11, 'duenn')), svg('rect', { x: 246, y: 176, width: 56, height: 56, rx: 12, style: `fill:${farbe}` })]; } },
    // Eine Tabelle: Beide Zeilen wachsen mit demselben Faktor.
    { start: { b: 3, k: 2 }, regler: [['b', 1, 5, { farbe: 'b' }], ['k', 1, 5]], fund: ({ b, k }) => k > 1 && `${b}|${k}`,
      oben: ({ b, k }) => [[B(2), ':', G(b), '=', B(2 * k), ':', G(b * k)]],
      bild: ({ b, k }) => [[2, 'hell', 80, 'blautext'], [b, 'hellgelb', 136, 'gelbtext']].map(([n, f, y, t]) => reihe(5, (i) => [R(10 + i * 60, y, 60, 54, i < k ? f : 'weiss', { rx: 0 }), i < k && T(40 + i * 60, y + 37, n * (i + 1), `gross ${t}`)])).concat([R(10 + (k - 1) * 60, 80, 60, 110, 'rahmen treffer'), k > 1 && [W(`M40 72Q${(40 + 10 + (k - 0.5) * 60) / 2} 18 ${10 + (k - 0.5) * 60} 70`, 'dick'), T((50 + (k - 0.5) * 60) / 2, 28, `× ${k}`, 'gross'), W(`M40 198Q${(50 + (k - 0.5) * 60) / 2} 244 ${10 + (k - 0.5) * 60} 200`, 'dick')]]) },
  ],
  chance: [
    // Ein Glücksrad und eine Leiter von nie bis immer
    { start: { a: 1, n: 4 }, regler: [['a', 0, 8, { farbe: 'a' }], ['n', 2, 8]], passt: ({ a, n }) => a <= n,
      oben: ({ a, n }) => [[bruch(a, n, 'blau'), ...(a === 0 ? ['=', 0] : a === n ? ['=', 1] : 2 * a === n ? ['=', bruch(1, 2)] : [])]],
      bild: ({ a, n }) => [kuchen(130, 125, 104, n, (i) => (i < a ? 'blau' : 'gelb')), K(130, 125, 10, 'dunkel'), W('M130 125L176 66M160 70L176 66L176 83', 'dick'), R(268, 21, 22, 208, 'gelb', { rx: 0 }), R(268, 229 - (208 * a) / n, 22, (208 * a) / n, 'blau', { rx: 0 }), [[0, 229], [null, 125], [1, 21]].map(([t, y]) => [L(262, y, 296, y, 'dick'), t === null ? amBild(308, y, 1, 2, '', 0) : T(308, y + 5, t)])] },
  ],
};
// Gelb über Grün zu Blau, m: der Anteil von Blau
const FARBTOENE = [[242, 182, 50], [90, 170, 90], [47, 111, 214]];
const mische = (m) => { const i = m < 0.5 ? 0 : 1, t = m * 2 - i; return `rgb(${FARBTOENE[i].map((v, k) => Math.round(v + (FARBTOENE[i + 1][k] - v) * t)).join(',')})`; };
const GRUND = [[1, 2], [1, 3], [2, 3], [3, 4]];
const PAARE = [[[1, 2], [1, 4]], [[1, 2], [1, 3]], [[1, 3], [1, 4]], [[2, 3], [1, 6]]];
