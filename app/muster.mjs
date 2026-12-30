// Forest of Numbers: Muster aus Kästchen und die Zeichen fürs Drehen und Schieben (Entscheidung 81).
import { svg } from './basis.mjs';

// Ein Muster (■ und □, Reihe für Reihe) als Quadrat mit der linken oberen Ecke x, y und der Seite s.
export function muster(m, x, y, s, klasse = 'da', { feld = true, rund = false } = {}) {
  const zellen = [...m], n = Math.sqrt(zellen.length), k = s / n;
  return [feld && zellen.map((_, i) => svg('rect', { class: 'quadrat zart', x: x + (i % n) * k, y: y + Math.floor(i / n) * k, width: k, height: k })),
    zellen.map((c, i) => c === '■' && (rund ? svg('circle', { class: `quadrat ${klasse}`, cx: x + (i % n + 0.5) * k, cy: y + (Math.floor(i / n) + 0.5) * k, r: k * 0.4 })
      : svg('rect', { class: `quadrat ${klasse}`, x: x + (i % n) * k + k * 0.04, y: y + Math.floor(i / n) * k + k * 0.04, width: k * 0.92, height: k * 0.92, rx: k * 0.1 })))].flat().filter(Boolean);
}
export const musterBild = (m) => svg('svg', { viewBox: '0 0 48 48', class: 'sinnbild musterbild', 'aria-hidden': 'true' }, muster(m, 2, 2, 44));

// Ein Pfeil um einen Punkt: viertel 1 ist eine Vierteldrehung mit der Uhr, 2 eine halbe, 3 eine gegen die Uhr
export function drehPfeil(viertel, cx, cy, r, klasse = '') {
  const grad = viertel === 3 ? -90 : viertel * 90, w = ((grad - 90) * Math.PI) / 180, ende = [cx + r * Math.cos(w), cy + r * Math.sin(w)], s = Math.sign(grad), t = w + (s * Math.PI) / 2;
  const spitze = [0, 2.5, -2.5].map((d) => { const l = d ? r * 0.5 : r * 0.55, a = d ? t + Math.PI - d * 0.42 + Math.sign(d) * 0.1 : t; return [ende[0] + l * Math.cos(a), ende[1] + l * Math.sin(a)].map((v) => v.toFixed(1)).join(','); });
  return [svg('circle', { class: 'drehkreis', cx, cy, r }), svg('circle', { class: 'drehmitte', cx, cy, r: r * 0.13 }),
    svg('path', { class: `drehpfeil ${klasse}`, d: `M${cx} ${cy - r}A${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${ende.map((v) => v.toFixed(1)).join(' ')}` }), svg('polygon', { class: `drehspitze ${klasse}`, points: spitze.join(' ') })];
}
export const drehBild = (viertel) => svg('svg', { viewBox: '0 0 48 48', class: 'sinnbild', 'aria-hidden': 'true' }, drehPfeil(viertel, 24, 24, 17));
