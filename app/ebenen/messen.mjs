// Forest of Numbers: weitere Ebenen im freien Spiel (app/ebenen.mjs) für die Orte mit Uhr, Längen, Gewicht und Daten.
import { dingBild } from '../formen.mjs';
import { LUECKE, B, G, Q, T, K, R, L, W, reihe, vergleiche, ding, strahl, sprung, waage, aufSchale, amKreis, stueck } from '../bausteine.mjs';
import { svg } from '../basis.mjs';

const zeit = (m) => `${Math.floor((((m / 60) % 12) + 12) % 12) || 12}:${String(m % 60).padStart(2, '0')}`;
// Eine Uhr mit beiden Zeigern. zahlen: die zwölf Zahlen stehen dabei
const uhr = (cx, cy, r, m) => [K(cx, cy, r, 'weiss'), reihe(12, (i) => { const [x, y] = amKreis(cx, cy, r * 0.82, -60 + i * 30); return T(x, y + 5, i + 1, r < 60 ? 'klein' : ''); }), L(cx, cy, ...amKreis(cx, cy, r * 0.46, -90 + m / 2), 'sehrdick'), L(cx, cy, ...amKreis(cx, cy, r * 0.68, -90 + m * 6), 'dick blau'), K(cx, cy, 5, 'dunkel')];
const LEITER = [1, 2, 5, 10];

export const EBENEN = {
  uhr: [
    // Der Rand der Uhr, gerade gebogen: Eine Stunde ist eine Strecke von 0 bis 60.
    { start: { m: 200 }, knoepfe: [-15, 15, -5, 5].map((d) => ({ text: `${d < 0 ? '−' : '+'}${Math.abs(d)}`, tut: ({ m }) => ({ m: m + d }) })), passt: ({ m }) => m >= 180 && m < 240,
      oben: ({ m }) => [[zeit(m)], [B(m - 180), 'min', '=', (m - 180) / 5, '×', 5, 'min']],
      bild: ({ m }) => { const s = strahl(14, 306, 196, 0, 60, { strich: 5, zahl: 15 }); return [uhr(160, 80, 76, m), L(14, 196, s.x(m - 180), 196, 'sehrdick blau'), s.teile, reihe((m - 180) / 5, (i) => sprung(s, i * 5, i * 5 + 5, 'blau', null, 8)), K(s.x(m - 180), 196, 7, 'blau'), T(s.x(m - 180), 246, m - 180, 'blautext')]; } },
    // Anfang, Dauer, Ende: Wie lange dauert es über die volle Stunde hinweg?
    { start: { d: 10, a: 170 }, regler: [['d', 5, 55, { um: 5, farbe: 'b' }]], knoepfe: [{ tut: ({ a }) => ({ d: 10, a: a === 170 ? 285 : a === 285 ? 460 : 170 }) }], fund: ({ d, a }) => Math.floor(a / 60) !== Math.floor((a + d) / 60) && `${a}|${d}`,
      oben: ({ d, a }) => [[zeit(a), '→', G(d), 'min', '→', Q(zeit(a + d))]],
      bild: ({ d, a }) => { const voll = Math.ceil(a / 60) * 60, s = strahl(14, 306, 200, 0, 90, { strich: 5, zahl: 90, text: () => null }), x = (m) => m - (Math.ceil(a / 60) * 60 - 30); return [uhr(82, 72, 68, a), uhr(238, 72, 68, a + d), stueck(238, 72, 68, -90 + (a % 60) * 6, -90 + (a % 60) * 6 + d * 6, 'gelb durchscheinend'), s.teile, a + d <= voll ? sprung(s, x(a), x(a + d), 'gelb', d, 14) : [sprung(s, x(a), x(voll), 'gelb', voll - a, 14), sprung(s, x(voll), x(a + d), 'gelb', a + d - voll, 14)], L(s.x(30), 180, s.x(30), 214, 'dick'), T(s.x(30), 238, zeit(voll)), K(s.x(x(a)), 200, 6, 'blau'), K(s.x(x(a + d)), 200, 6, 'gruen')]; } },
  ],
  balken: [
    // Erst Striche machen, dann Säulen: Beide zeigen dieselben Zahlen.
    { start: { a: 2, b: 1, c: 3 }, knoepfe: ['a', 'b', 'c'].map((k, i) => ({ bild: () => dingBild(i + 1), tut: (z) => ({ ...z, [k]: z[k] === 8 ? 0 : z[k] + 1 }) })), soll: 5,
      oben: ({ a, b, c }) => [[a, b, c].flatMap((n, i) => [...(i ? [LUECKE] : []), dingBild(i + 1), n])],
      bild: ({ a, b, c }) => [[a, 1, 'gruen'], [b, 2, 'gelb'], [c, 3, 'lila']].map(([n, art, f], i) => { const y = 10 + i * 42, x = 210 + i * 36; return [ding(art, 20, y + 17, 30), L(4, y + 38, 180, y + 38, 'zartgrau'), reihe(n, (k) => { const gr = Math.floor(k / 5), m = k % 5, sx = 46 + gr * 62; return m === 4 ? L(sx - 6, y + 28, sx + 40, y + 6, 'dick') : L(sx + m * 11, y + 3, sx + m * 11, y + 31, 'dick'); }), reihe(n, (k) => R(x, 206 - (k + 1) * 24, 30, 23, f)), ding(art, x + 15, 228, 28)]; }).concat(L(204, 207, 316, 207, 'dick')) },
    // Dieselbe Säule, eine andere Leiter: Was ein Strich zählt, steht an der Seite.
    { start: { h: 3, i: 0 }, regler: [['h', 1, 6, { farbe: 'a' }], ['i', 0, 3]],
      oben: ({ h, i }) => [[B(h), '×', G(LEITER[i]), '=', h * LEITER[i]]],
      bild: ({ h, i }) => [reihe(7, (k) => [L(64, 226 - k * 34, 300, 226 - k * 34, k ? 'zartgrau' : 'dick'), T(40, 232 - k * 34, k * LEITER[i], k === h ? 'gross blautext' : k === 1 ? 'gelbtext' : '')]), L(64, 14, 64, 226, 'dick'), [[h, 'blau'], [5, 'grau'], [2, 'grau']].map(([n, f], j) => [R(84 + j * 72, 226 - n * 34, 50, n * 34, f), T(109 + j * 72, 226 - n * 34 + 24, n * LEITER[i], f === 'blau' ? 'hell' : '')])] },
  ],
  laengen: [
    // Hundert Zentimeter sind ein Meter.
    { start: { n: 80 }, knoepfe: [-50, 50, -10, 10].map((d) => ({ text: `${d < 0 ? '−' : '+'}${Math.abs(d)}`, tut: ({ n }) => ({ n: n + d }) })), passt: ({ n }) => n >= 10 && n <= 290, fund: ({ n }) => n > 100 && n,
      oben: ({ n }) => { const m = Math.floor(n / 100), c = n % 100; return [[n, 'cm', ...(m ? ['=', B(m), 'm', ...(c ? [G(c), 'cm'] : [])] : [])]]; },
      bild: ({ n }) => reihe(3, (i) => { const y = 14 + i * 78, da = Math.max(0, Math.min(100, n - i * 100)); return [R(24, y, 250, 30, 'weiss', { rx: 1 }), R(24, y, da * 2.5, 30, da === 100 ? 'blau' : 'gelb', { rx: 1 }), reihe(11, (k) => L(24 + k * 25, y + 30, 24 + k * 25, y + (k % 5 ? 37 : 42), k % 5 ? 'duenn' : '')), T(24, y + 60, 0, 'klein'), T(149, y + 60, 50, 'klein'), T(274, y + 60, 100, 'klein'), da === 100 && T(149, y + 21, '1 m', 'hell'), da > 0 && da < 100 && T(24 + da * 1.25, y + 21, da, '')]; }) },
    // Zwei Stäbe: Um wie viel ist einer länger?
    { start: { a: 8, b: 7 }, regler: [['a', 1, 12, { farbe: 'a' }], ['b', 1, 12, { farbe: 'b' }]], fund: ({ a, b }) => a !== b && `${a}|${b}`,
      oben: ({ a, b }) => { const F = a >= b ? [B, G] : [G, B], g = Math.max(a, b), k = Math.min(a, b); return [[B(a), 'cm', vergleiche(a, b), G(b), 'cm'], [F[0](g), 'cm', '−', F[1](k), 'cm', '=', Q(g - k), 'cm']]; },
      bild: ({ a, b }) => { const x = (n) => 18 + n * 23.6, g = Math.max(a, b), k = Math.min(a, b); return [R(18, 36, a * 23.6, 34, 'blau'), R(18, 88, b * 23.6, 34, 'gelb'), g > k && [R(x(k), a < b ? 36 : 88, (g - k) * 23.6, 34, 'fehlt'), T((x(k) + x(g)) / 2, (a < b ? 36 : 88) + 26, g - k, 'gross gruentext')], L(x(k), 28, x(k), 150, 'gestrichelt'), L(x(g), 28, x(g), 150, 'gestrichelt'), R(8, 146, 304, 56, 'holz licht'), reihe(13, (i) => [L(x(i), 146, x(i), 160, 'dick'), T(x(i), 184, i, i === g || i === k ? '' : 'klein')])]; } },
  ],
  gewicht: [
    // Die Waage: Zehn Blöcke zu 100 g sind so schwer wie ein Kilogramm.
    { start: { n: 9, k: 1 }, regler: [['n', 6, 24, { farbe: 'b' }], ['k', 1, 2]], fund: ({ n, k }) => `${vergleiche(n, 10 * k)}${k}`, soll: 3,
      oben: ({ n, k }) => [[G(n * 100), 'g', vergleiche(n, 10 * k), k, 'kg'], [k, 'kg', '=', k * 1000, 'g']],
      bild: ({ n, k }) => waage(Math.max(-16, Math.min(16, (10 * k - n) * 4)), aufSchale(n, 'gelb', 17, 6), (x, y) => reihe(k, (i) => { const cx = x + (i - (k - 1) / 2) * 50; return [W(`M${cx - 20} ${y}L${cx - 14} ${y - 44}H${cx + 14}L${cx + 20} ${y}Z`, 'fl dunkel'), K(cx, y - 50, 7, 'dunkel'), T(cx, y - 14, '1 kg', 'klein hell')]; })) },
    // Eine Leiter, zwei Beschriftungen: links Liter, rechts Milliliter
    { start: { n: 9 }, knoepfe: [-5, 5, -1, 1].map((d) => ({ text: `${d < 0 ? '−' : '+'}${Math.abs(d) * 100}`, tut: ({ n }) => ({ n: n + d }) })), passt: ({ n }) => n >= 1 && n <= 30, fund: ({ n }) => n > 10 && n,
      oben: ({ n }) => { const l = Math.floor(n / 10), m = (n % 10) * 100; return [[n * 100, 'mℓ', ...(l ? ['=', B(l), 'ℓ', ...(m ? [G(m), 'mℓ'] : [])] : [])]]; },
      bild: ({ n }) => { const y = (v) => 236 - v * 7.4; return [svg('rect', { class: 'fl wasserfarbe', x: 110, y: y(n), width: 100, height: n * 7.4 }), W('M108 6V237H212V6', 'dick'), reihe(31, (i) => [L(108, y(i), i % 5 ? 118 : 128, y(i), i % 10 ? 'duenn' : ''), L(212, y(i), i % 5 ? 202 : 192, y(i), i % 10 ? 'duenn' : '')]), reihe(4, (i) => [T(84, y(i * 10) + 5, i ? `${i} ℓ` : 0), T(248, y(i * 10) + 5, i ? `${i * 1000} mℓ` : 0)]), L(108, y(n), 212, y(n), 'dick blau')]; } },
  ],
};
