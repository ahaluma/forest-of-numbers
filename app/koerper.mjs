// Forest of Numbers: Körper in Schrägansicht und ihre Netze, gezeichnet (Entscheidung 78). Ein Körper heißt nach seinen
// Flächen, wie in src/orte/koerper.mjs: 6■ ist der Würfel, 1▬2● der Zylinder.
import { svg } from './basis.mjs';
import { FARBE, punktText } from './formen.mjs';

const farbe = (form) => (form === '◗' ? 'gelb' : FARBE[form]);
const eck = (x, y, b, h) => [[x, y], [x + b, y], [x + b, y + h], [x, y + h]];

// ---------- Netze ----------
// Ein Netz ist eine Liste von Flächen: { form, p: Ecken }, { form: '●', m: Mitte, r } oder der Mantel des Kegels.
const W3 = Math.sqrt(3), S = 0.72, KEGEL = (0.5 / 1.4) * Math.PI;
const NETZE = {
  '6■': [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]].map(([x, y]) => ({ form: '■', p: eck(x, y, 1, 1) })),
  '4▬2■': [...[0, 1, 2, 3].map((x) => ({ form: '▬', p: eck(x, 1, 1, 1.8) })), { form: '■', p: eck(1, 0, 1, 1) }, { form: '■', p: eck(1, 2.8, 1, 1) }],
  '4▲1■': [[[0, 0], [1, 0], [0.5, -1]], [[1, 0], [1, 1], [2, 0.5]], [[1, 1], [0, 1], [0.5, 2]], [[0, 1], [0, 0], [-1, 0.5]]].map((p) => ({ form: '▲', p })).concat({ form: '■', p: eck(0, 0, 1, 1) }),
  '3▬2▲': [...[0, 1, 2].map((x) => ({ form: '▬', p: eck(x, 0, 1, 1.8) })), { form: '▲', p: [[1, 0], [2, 0], [1.5, -W3 / 2]] }, { form: '▲', p: [[1, 1.8], [2, 1.8], [1.5, 1.8 + W3 / 2]] }],
  '1▬2●': [{ form: '▬', p: eck(0, 0, Math.PI, 1.5) }, { form: '●', m: [Math.PI / 2, -0.5], r: 0.5 }, { form: '●', m: [Math.PI / 2, 2], r: 0.5 }],
  '4▲': [[[1, 0], [0.5, W3 / 2], [1.5, W3 / 2]], [[0.5, W3 / 2], [0, W3], [1, W3]], [[1.5, W3 / 2], [1, W3], [2, W3]], [[0.5, W3 / 2], [1.5, W3 / 2], [1, W3]]].map((p) => ({ form: '▲', p })),
  '6▬2⬢': [...[0, 1, 2, 3, 4, 5].map((i) => ({ form: '▬', p: eck(i * S, 0, S, 1.5) })), ...[-S * W3 / 2, 1.5 + S * W3 / 2].map((y) => ({ form: '⬢', p: Array.from({ length: 6 }, (_, i) => [2.5 * S + S * Math.cos((i * Math.PI) / 3), y + S * Math.sin((i * Math.PI) / 3)]) }))],
  '1◗1●': [{ form: '◗', m: [0, 0], r: 1.4 }, { form: '●', m: [0, 1.9], r: 0.5 }],
};
const rand = (f) => f.p ?? (f.form === '◗' ? [[-1.4 * Math.sin(KEGEL), 0], [1.4 * Math.sin(KEGEL), 1.4]] : [[f.m[0] - f.r, f.m[1] - f.r], [f.m[0] + f.r, f.m[1] + f.r]]);
const mitteVon = (f) => (f.p ? [0, 1].map((i) => f.p.reduce((s, q) => s + q[i], 0) / f.p.length) : f.form === '◗' ? [0, 0.8] : f.m);

// Das Netz in ein Quadrat mit der Mitte cx, cy und der halben Seite r gezeichnet.
// klasse(form, nr): die Klasse einer Fläche, nr zählt je Form ab 1. text(form, nr): was in der Fläche steht.
export function netz(k, cx, cy, r, { klasse = (f) => `form ${farbe(f)}`, text = () => null } = {}) {
  const teile = NETZE[k], xs = teile.flatMap((f) => rand(f).map((p) => p[0])), ys = teile.flatMap((f) => rand(f).map((p) => p[1]));
  const breit = Math.max(...xs) - Math.min(...xs), hoch = Math.max(...ys) - Math.min(...ys), z = (2 * r) / Math.max(breit, hoch);
  const ort = ([x, y]) => [cx + (x - Math.min(...xs) - breit / 2) * z, cy + (y - Math.min(...ys) - hoch / 2) * z], nr = {};
  return teile.flatMap((f) => {
    const n = (nr[f.form] = (nr[f.form] ?? 0) + 1), kl = klasse(f.form, n), t = text(f.form, n), [mx, my] = ort(mitteVon(f));
    const flaeche = f.p ? svg('polygon', { class: kl, points: punktText(f.p.map(ort)) })
      : f.form === '●' ? svg('circle', { class: kl, cx: mx, cy: my, r: f.r * z })
        : svg('path', { class: kl, d: `M${ort([0, 0]).join(' ')}L${ort([1.4 * Math.sin(KEGEL), 1.4 * Math.cos(KEGEL)]).join(' ')}A${1.4 * z} ${1.4 * z} 0 0 1 ${ort([-1.4 * Math.sin(KEGEL), 1.4 * Math.cos(KEGEL)]).join(' ')}Z` });
    return t === null ? [flaeche] : [flaeche, svg('text', { class: 'marke flaechennr', x: mx, y: my + 5 }, String(t))];
  });
}

// ---------- Körper in Schrägansicht ----------
// flaechen: was man sieht, hinten: die verdeckten Kanten. Alles in einem Quadrat von −1 bis 1.
const kasten = (x, y, b, h, dx, dy, vorn, oben) => ({
  flaechen: [[vorn, eck(x, y, b, h)], [oben, [[x, y], [x + dx, y - dy], [x + b + dx, y - dy], [x + b, y]]], [vorn, [[x + b, y], [x + b + dx, y - dy], [x + b + dx, y + h - dy], [x + b, y + h]], 'seite']],
  hinten: [[[x, y + h], [x + dx, y + h - dy]], [[x + dx, y + h - dy], [x + dx, y - dy]], [[x + dx, y + h - dy], [x + b + dx, y + h - dy]]],
});
const sechs = (y) => Array.from({ length: 6 }, (_, i) => [0.85 * Math.cos((i * Math.PI) / 3), y + 0.32 * Math.sin((i * Math.PI) / 3)]);
const [H1, H2] = [sechs(-0.6), sechs(0.62)];
const ANSICHT = {
  '6■': kasten(-0.85, -0.38, 1.22, 1.22, 0.48, 0.46, '■', '■'),
  '4▬2■': kasten(-0.62, -0.55, 0.82, 1.48, 0.38, 0.36, '▬', '■'),
  '4▲1■': { flaechen: [['▲', [[-0.9, 0.8], [0.35, 0.8], [0, -0.95]]], ['▲', [[0.35, 0.8], [0.9, 0.2], [0, -0.95]], 'seite']], hinten: [[[-0.9, 0.8], [-0.35, 0.2]], [[-0.35, 0.2], [0.9, 0.2]], [[-0.35, 0.2], [0, -0.95]]] },
  '3▬2▲': { flaechen: [['▬', [[-0.8, -0.62], [0.15, -0.3], [0.15, 0.95], [-0.8, 0.63]]], ['▬', [[0.15, -0.3], [0.8, -0.75], [0.8, 0.5], [0.15, 0.95]], 'seite'], ['▲', [[-0.8, -0.62], [0.15, -0.3], [0.8, -0.75]]]], hinten: [[[-0.8, 0.63], [0.8, 0.5]]] },
  '4▲': { flaechen: [['▲', [[-0.9, 0.55], [0.15, 0.9], [0, -0.85]]], ['▲', [[0.15, 0.9], [0.85, 0.35], [0, -0.85]], 'seite']], hinten: [[[-0.9, 0.55], [0.85, 0.35]]] },
  '6▬2⬢': { flaechen: [['▬', [H1[2], H1[3], H2[3], H2[2]]], ['▬', [H1[1], H1[2], H2[2], H2[1]]], ['▬', [H1[0], H1[1], H2[1], H2[0]], 'seite'], ['⬢', H1]], hinten: [[H2[3], H2[4]], [H2[4], H2[5]], [H2[5], H2[0]], [H2[4], H1[4]], [H2[5], H1[5]]] },
};
// klasse: statt der eigenen Farben, zum Beispiel 'umriss schlecht'
export function koerper(k, cx, cy, r, klasse = null) {
  const o = ([x, y]) => [cx + x * r, cy + y * r], kl = (form, extra = '') => klasse ?? `form ${farbe(form)} ${extra}`;
  const bogen = (x1, y1, rx, ry, x2, y2, richtung) => `M${o([x1, y1]).join(' ')}A${rx * r} ${ry * r} 0 0 ${richtung} ${o([x2, y2]).join(' ')}`;
  const hinten = (d) => svg('path', { class: 'hinterkante', d });
  if (k === '1▬2●') return [svg('path', { class: kl('▬'), d: `${bogen(-0.7, 0.65, 0.7, 0.25, 0.7, 0.65, 0)}V${o([0, -0.65])[1]}H${o([-0.7, 0])[0]}Z` }), svg('ellipse', { class: kl('●'), cx, cy: cy - 0.65 * r, rx: 0.7 * r, ry: 0.25 * r }), hinten(bogen(-0.7, 0.65, 0.7, 0.25, 0.7, 0.65, 1))];
  if (k === '1◗1●') return [svg('path', { class: kl('◗'), d: `${bogen(-0.75, 0.62, 0.75, 0.27, 0.75, 0.62, 0)}L${o([0, -0.95]).join(' ')}Z` }), hinten(bogen(-0.75, 0.62, 0.75, 0.27, 0.75, 0.62, 1))];
  const a = ANSICHT[k];
  return [...a.flaechen.map(([form, p, extra]) => svg('polygon', { class: kl(form, extra), points: punktText(p.map(o)) })), ...a.hinten.map(([p, q]) => hinten(`M${o(p).join(' ')}L${o(q).join(' ')}`))];
}
const klein = (teile) => svg('svg', { viewBox: '0 0 48 48', class: 'sinnbild koerperbild', 'aria-hidden': 'true' }, teile);
export const koerperKlein = (k) => klein(koerper(k, 24, 24, 22));
export const netzKlein = (k) => klein(netz(k, 24, 24, 22));
