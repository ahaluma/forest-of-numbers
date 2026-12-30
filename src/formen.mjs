// Forest of Numbers: Figuren mit genauen Ecken und was für sie gilt: rechte Winkel, parallele Seiten, gleich lange
// Seiten, Symmetrieachsen. Alles ist aus den Ecken gerechnet, nichts ist von Hand eingetragen (Entscheidungen 86, 87).
const minus = ([a, b], [c, d]) => [a - c, b - d], mal = ([a, b], [c, d]) => a * c + b * d, kreuz = ([a, b], [c, d]) => a * d - b * c;
const laenge2 = (v) => mal(v, v), NAH = 1e-6;

// Vierecke auf Kästchenpapier. Die Zeichen sind ihre Namen: Quadrat, schiefes Quadrat, Rechteck, Raute, Parallelogramm,
// Trapez mit Achse, Trapez mit rechten Ecken, Drachen und ein Viereck ohne alles.
export const VIERECKE = {
  '□': [[0, 0], [4, 0], [4, 4], [0, 4]], '◈': [[0, 2], [2, 0], [4, 2], [2, 4]], '▭': [[0, 0], [6, 0], [6, 3], [0, 3]], '◇': [[2, 0], [4, 3], [2, 6], [0, 3]],
  '▱': [[2, 0], [7, 0], [5, 3], [0, 3]], '⏢': [[2, 0], [4, 0], [6, 3], [0, 3]], '◺': [[0, 0], [3, 0], [6, 4], [0, 4]], '⬙': [[3, 0], [6, 1], [3, 5], [0, 1]], '⬟': [[2, 0], [4, 0], [7, 5], [0, 2]],
};
export const seiten = (p) => p.map((q, i) => minus(p[(i + 1) % p.length], q));
// Die Nummern der Ecken mit rechtem Winkel
export const rechteEcken = (p) => p.map((_, i) => i).filter((i) => { const s = seiten(p); return Math.abs(mal(s[i], s[(i + p.length - 1) % p.length])) < NAH; });
// Die Paare paralleler Seiten im Viereck, als Nummern
export const parallelePaare = (p) => [[0, 2], [1, 3]].filter(([i, j]) => Math.abs(kreuz(seiten(p)[i], seiten(p)[j])) < NAH);
// Die größte Gruppe gleich langer Seiten, als Nummern. Ist keine gleich, ist sie leer.
export function gleicheSeiten(p) {
  const l = seiten(p).map(laenge2), gruppen = l.map((x) => l.map((_, i) => i).filter((i) => Math.abs(l[i] - x) < NAH)).sort((a, b) => b.length - a.length);
  return gruppen[0].length > 1 ? gruppen[0] : [];
}
// Wie weit ist jede Ecke von 90° weg, in Grad? Für die Prüfung, dass kein Winkel nur fast recht ist.
export const abstandZuRecht = (p) => { const s = seiten(p); return p.map((_, i) => { const a = s[i], b = s[(i + p.length - 1) % p.length]; return Math.abs((Math.acos(Math.max(-1, Math.min(1, -mal(a, b) / Math.sqrt(laenge2(a) * laenge2(b))))) * 180) / Math.PI - 90); }); };

// ---------- Symmetrieachsen ----------
const vieleck = (n, r = 1, dreh = -90) => Array.from({ length: n }, (_, i) => { const w = ((dreh + (360 * i) / n) * Math.PI) / 180; return [r * Math.cos(w), r * Math.sin(w)]; });
const stern = (n, innen) => vieleck(2 * n).map(([x, y], i) => (i % 2 ? [x * innen, y * innen] : [x, y]));
const herz = Array.from({ length: 40 }, (_, i) => { const t = (i * Math.PI) / 20; return [16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
export const FIGUREN = {
  ...Object.fromEntries(['□', '▭', '◇', '▱', '⏢', '⬙'].map((k) => [k, VIERECKE[k]])),
  '△': vieleck(3), '⟁': [[0, -3], [1.6, 2], [-1.6, 2]], '◿': [[0, 0], [5, 3], [0, 3]], '⬠': vieleck(5), '⬡': vieleck(6), '★': stern(5, 0.42), '✦': stern(4, 0.4), '✚': [[1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3], [1, 2], [0, 2], [0, 1], [1, 1]],
  '♥': herz, '➔': [[0, 1], [3, 1], [3, 0], [5, 2], [3, 4], [3, 3], [0, 3]], 'ϟ': [[2, 0], [4, 0], [3, 2], [5, 2], [1, 6], [2, 3], [0, 3]], '▤': [[1, 0], [3, 0], [3, 1], [2, 1], [2, 2], [0, 2], [0, 1], [1, 1]],
};
export const mitte = (p) => [0, 1].map((i) => p.reduce((s, q) => s + q[i], 0) / p.length);
// Spiegeln an der Geraden durch die Mitte m mit dem Winkel w in Grad
export function spiegele(p, w, m = mitte(p)) {
  const c = Math.cos((2 * w * Math.PI) / 180), s = Math.sin((2 * w * Math.PI) / 180);
  return p.map(([x, y]) => { const [a, b] = [x - m[0], y - m[1]]; return [m[0] + c * a + s * b, m[1] + s * a - c * b]; });
}
const gleich = (p, q) => p.every(([x, y]) => q.some(([a, b]) => Math.hypot(a - x, b - y) < 1e-3));
// Eine Achse geht durch die Mitte und durch eine Ecke oder die Mitte einer Seite. Zurück kommen ihre Winkel von 0 bis
// unter 180 Grad.
export function geraden(p) {
  const m = mitte(p), punkte = p.flatMap((q, i) => { const n = p[(i + 1) % p.length]; return [q, [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]]; });
  const w = punkte.filter((q) => Math.hypot(q[0] - m[0], q[1] - m[1]) > 1e-3).map((q) => ((Math.atan2(q[1] - m[1], q[0] - m[0]) * 180) / Math.PI + 360) % 180).map((x) => Math.round(x * 1000) / 1000 % 180);
  return w.sort((a, b) => a - b).filter((x, i, l) => i === 0 || x - l[i - 1] > 0.01);
}
export const achsen = (p) => geraden(p).filter((w) => gleich(spiegele(p, w), p));
// Geraden durch die Mitte, die keine Achsen sind, aber so aussehen, zum Beispiel die Diagonale im Rechteck. Sie liegen
// mindestens 12 Grad neben jeder echten Achse.
export function falscheAchsen(p) {
  const echt = achsen(p), weit = (w) => echt.every((e) => { const d = Math.abs(w - e) % 180; return Math.min(d, 180 - d) >= 12; });
  // Eine runde Figur wie das Herz hat zu viele Ecken, dort reichen die vier einfachen Richtungen.
  const kandidaten = [...(p.length > 12 ? [] : geraden(p)), 0, 45, 90, 135].filter((w) => !echt.some((e) => Math.abs(e - w) < 0.01) && weit(w));
  return kandidaten.filter((w, i, l) => l.findIndex((x) => Math.min(Math.abs(x - w), 180 - Math.abs(x - w)) < 12) === i);
}
