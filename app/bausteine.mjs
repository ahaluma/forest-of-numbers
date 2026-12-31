// Forest of Numbers: Bausteine für die Bilder der weiteren Ebenen im freien Spiel (Entscheidung 97, app/ebenen.mjs).
// Alles liegt in einem Bild von 320 × 250. Jede Funktion gibt gezeichnete Teile zurück, nichts merkt sich etwas.
// Farben: 'blau' ist die erste Zahl, 'gelb' die zweite, 'gruen' das Ergebnis oder ein Treffer, 'fehlt' ein leerer Platz.
import { svg } from './basis.mjs';
import { bogenmass } from './figuren.mjs';
import { ding } from './formen.mjs';

export const reihe = (n, f) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i));

// ---------- Zahlen und Zeichen für die Sätze oben ----------
// Ein Satz ist eine Liste: Zahlen, Zeichen, Einheiten, kleine Bilder und Brüche. Farbige Zahlen gehören zu den Teilen
// derselben Farbe im Bild.
export const B = (n) => ({ n, farbe: 'blau' });
export const G = (n) => ({ n, farbe: 'gelb' });
export const Q = (n) => ({ n, farbe: 'gruen' });
export const bruch = (oben, unten, farbe = null) => ({ oben, unten, farbe });
// Zehntel und Hundertstel in der Grundform mit Komma: 13 Zehntel sind 1,3
export const komma = (n, stellen = 1) => { const p = 10 ** stellen; return `${Math.floor(n / p)},${String(n % p).padStart(stellen, '0')}`; };
export const LUECKE = ' ';
export const vergleiche = (a, b) => (a < b ? '<' : a > b ? '>' : '=');
// Große Zahlen in Dreiergruppen: 47 000
export const gross = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');

// ---------- Einfache Teile ----------
export const T = (x, y, text, klasse = '') => svg('text', { class: `marke ${klasse}`, x, y }, String(text));
export const K = (x, y, r, farbe = 'blau', attr = {}) => svg('circle', { ...attr, class: `fl ${farbe} ${attr.class ?? ''}`, cx: x, cy: y, r });
export const R = (x, y, b, h, farbe = 'blau', attr = {}) => svg('rect', { rx: Math.min(4, b / 5, h / 5), ...attr, class: `fl ${farbe} ${attr.class ?? ''}`, x, y, width: Math.max(0, b), height: Math.max(0, h) });
export const L = (x1, y1, x2, y2, klasse = '') => svg('line', { class: `li ${klasse}`, x1, y1, x2, y2 });
export const W = (d, klasse = '') => svg('path', { class: `li ${klasse}`, d });
export const V = (punkte, farbe = 'blau', attr = {}) => svg('polygon', { ...attr, class: `fl ${farbe} ${attr.class ?? ''}`, points: punkte.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ') });
// Ein Pfeil von links nach rechts, auf dem steht, was geschieht
export const pfeil = (x1, y, x2, text = null, klasse = '') => [W(`M${x1} ${y}H${x2}M${x2 - 8} ${y - 7}L${x2} ${y}L${x2 - 8} ${y + 7}`, `dick ${klasse}`), text !== null && T((x1 + x2) / 2, y - 10, text, 'gross')];
// Eine Klammer unter (richtung 1) oder über (−1) einer Strecke, mit Text
export const klammer = (x1, x2, y, text, richtung = 1, klasse = '') => [W(`M${x1} ${y}v${7 * richtung}H${x2}v${-7 * richtung}`), text !== null && T((x1 + x2) / 2, richtung > 0 ? y + (klasse.includes('gross') ? 33 : 24) : y - 12, text, klasse)];
// Eine Zahlenkarte
export const karte = (x, y, b, h, text, farbe = 'weiss', klasse = 'gross') => [R(x, y, b, h, farbe), T(x + b / 2, y + h / 2 + 9, text, klasse)];

// Ein Bruch im Bild, mit Bruchstrich. y: die Höhe des Strichs. gross: 0 klein, 1 mittel, 2 groß
export const amBild = (x, y, oben, unten, klasse = '', gross = 1) => { const [auf, ab, b] = [[3, 11, 7], [6, 18, 11], [8, 26, 15]][gross], k = `${klasse} ${['klein', '', 'gross'][gross]}`; return [T(x, y - auf, oben, k), L(x - b, y, x + b, y, gross ? 'dick' : ''), T(x, y + ab, unten, k)]; };

// ---------- Mengen ----------
// n Dinge in Reihen zu je, ab der linken oberen Ecke. d: der Abstand. was(i, x, y): was gezeichnet wird, sonst Punkte
export const haufen = (n, x, y, d, je, farbe = 'blau', was = null) => reihe(n, (i) => {
  const cx = x + (i % je) * d + d / 2, cy = y + Math.floor(i / je) * d + d / 2;
  return was ? was(i, cx, cy) : K(cx, cy, d * 0.4, typeof farbe === 'function' ? farbe(i) : farbe);
});
export const dinge = (n, art, x, y, d, je) => haufen(n, x, y, d, je, '', (_, cx, cy) => ding(art, cx, cy, d * 0.92));
export const korb = (x, y, b, h, klasse = '') => svg('path', { class: `korb ${klasse}`, d: `M${x} ${y}H${x + b}L${x + b - b * 0.1} ${y + h}H${x + b * 0.1}Z` });
// Eine Zehnerstange und einzelne Würfel. k: die Seite eines Würfels
export const stange = (x, y, k, farbe = 'blau') => [R(x, y, k, 10 * k, farbe, { rx: 2 }), reihe(9, (i) => L(x, y + (i + 1) * k, x + k, y + (i + 1) * k, 'zart'))];
export const zahlbild = (n, x, y, k, farbe = 'blau', farbeEiner = farbe) => {
  const z = Math.floor(n / 10), e = n % 10;
  return [reihe(z, (i) => stange(x + i * (k + 4), y, k, farbe)), reihe(e, (i) => R(x + z * (k + 4) + 4 + Math.floor(i / 5) * (k + 2), y + (9 - (i % 5) * 1.25) * k, k, k, farbeEiner, { rx: 2 }))];
};
export const zahlbreit = (n, k) => Math.floor(n / 10) * (k + 4) + (n % 10 ? 4 + Math.ceil((n % 10) / 5) * (k + 2) : 0);
// Ein Gitter aus Kästchen. farbe(spalte, zeile) von oben links. attr(spalte, zeile): zum Antippen
export const gitter = (spalten, zeilen, x, y, k, farbe, attr = () => ({})) => reihe(zeilen, (j) => reihe(spalten, (i) => R(x + i * k, y + j * k, k, k, farbe(i, j), { rx: 1, ...attr(i, j) })));

// ---------- Strecken ----------
// Teile hintereinander, so lang wie ihr Wert: [[wert, farbe, text], …]. mass: wie lang eine 1 ist
export function streifen(x, y, h, mass, teile) {
  let a = x;
  return teile.map(([wert, farbe, text = wert]) => { const b = wert * mass, da = a; a += b; return [R(da, y, b, h, farbe), text !== null && b > 9 && T(da + b / 2, y + h / 2 + 6, text, farbe === 'blau' || farbe === 'gruen' ? 'hell' : '')]; });
}
// Ein Ganzes in n gleichen Teilen, die ersten k gefärbt
export const teile = (x, y, b, h, n, k, farbe = 'blau') => reihe(n, (i) => R(x + (i * b) / n, y, b / n, h, i < k ? farbe : 'weiss', { rx: 1 }));
// Ein Zahlenstrahl. strich: Abstand der kleinen Striche, zahl: Abstand der beschrifteten
export function strahl(x0, x1, y, von, bis, { strich = 1, zahl = 5, text = (n) => n, klasse = '' } = {}) {
  const x = (n) => x0 + ((n - von) * (x1 - x0)) / (bis - von);
  return { x, y, teile: [L(x0, y, x1, y), reihe(Math.round((bis - von) / strich) + 1, (i) => { const n = von + i * strich, g = Math.abs(n / zahl - Math.round(n / zahl)) < 1e-9; return [L(x(n), y - (g ? 9 : 5), x(n), y + (g ? 9 : 5), g ? '' : 'duenn'), g && text(n) !== null && T(x(n), y + 26, text(Math.round(n * 1000) / 1000), klasse)]; })] };
}
// Ein Sprung am Strahl. hoch unter null: der Bogen liegt unter dem Strahl
export const sprung = (s, von, bis, farbe = 'blau', text = null, hoch = null) => {
  const a = s.x(von), b = s.x(bis), h = hoch ?? Math.min(46, 16 + Math.abs(b - a) * 0.3), zu = Math.sign(h);
  return [W(`M${a} ${s.y - 10 * zu}Q${(a + b) / 2} ${s.y - 10 * zu - 2 * h} ${b} ${s.y - 10 * zu}`, `dick ${farbe}`), text !== null && T((a + b) / 2, h > 0 ? s.y - 16 - h : s.y + 28 - h, text, `${farbe}text`)];
};

// ---------- Kreise ----------
export const amKreis = (cx, cy, r, grad) => [cx + r * Math.cos(bogenmass(grad)), cy + r * Math.sin(bogenmass(grad))];
// Ein Stück eines Kreises von grad1 bis grad2, im Uhrzeigersinn, 0 ist rechts
export function stueck(cx, cy, r, grad1, grad2, farbe, attr = {}) {
  if (grad2 - grad1 >= 359.99) return K(cx, cy, r, farbe, attr);
  const p = (g) => amKreis(cx, cy, r, g).map((v) => v.toFixed(1)).join(' ');
  return svg('path', { ...attr, class: `fl ${farbe} ${attr.class ?? ''}`, d: `M${cx} ${cy}L${p(grad1)}A${r} ${r} 0 ${grad2 - grad1 > 180 ? 1 : 0} 1 ${p(grad2)}Z` });
}
// Ein Kreis in n gleichen Teilen, von oben im Uhrzeigersinn. farben(i): die Farbe des Teils
export const kuchen = (cx, cy, r, n, farben) => reihe(n, (i) => stueck(cx, cy, r, -90 + (i * 360) / n, -90 + ((i + 1) * 360) / n, farben(i)));

// ---------- Die Waage ----------
// neigung in Grad, über null ist rechts schwerer. links und rechts: (x, y) => Teile, die auf der Schale stehen
export function waage(neigung, links, rechts) {
  const cx = 160, cy = 96, arm = 98, d = Math.sin(bogenmass(neigung)) * arm;
  const schale = (x, y, was) => [L(x, y, x - 46, y + 74, 'duenn'), L(x, y, x + 46, y + 74, 'duenn'), W(`M${x - 58} ${y + 74}H${x + 58}`, 'dick'), was(x, y + 71)];
  return [V([[cx - 7, 238], [cx + 7, 238], [cx + 4, cy], [cx - 4, cy]], 'holz'), R(cx - 44, 236, 88, 9, 'holz'), L(cx - arm, cy - d, cx + arm, cy + d, 'balken'), K(cx, cy, 7, 'holz'),
    schale(cx - arm, cy - d, links), schale(cx + arm, cy + d, rechts)];
}
// n Klötze auf einer Schale, in Reihen zu je von unten nach oben
export const aufSchale = (n, farbe, k = 15, je = 5) => (x, y) => reihe(n, (i) => R(x - (Math.min(n, je) * k) / 2 + (i % je) * k, y - (Math.floor(i / je) + 1) * k, k - 1, k - 1, farbe));

// ---------- Körper und Tabellen ----------
// Ein Quader aus Würfeln in Schrägansicht: b breit, t tief, h hoch, k die Seite eines Würfels. x, y: vorn links unten
export function quader(b, t, h, k, x, y, farbe = () => 'blau') {
  const s = k * 0.45;
  return [reihe(h, (j) => reihe(b, (i) => R(x + i * k, y - (j + 1) * k, k, k, farbe(j), { rx: 0 }))),
    reihe(t, (m) => reihe(b, (i) => V([[x + i * k + m * s, y - h * k - m * s], [x + (i + 1) * k + m * s, y - h * k - m * s], [x + (i + 1) * k + (m + 1) * s, y - h * k - (m + 1) * s], [x + i * k + (m + 1) * s, y - h * k - (m + 1) * s]], `${farbe(h - 1)} licht`))),
    reihe(h, (j) => reihe(t, (m) => V([[x + b * k + m * s, y - j * k - m * s], [x + b * k + (m + 1) * s, y - j * k - (m + 1) * s], [x + b * k + (m + 1) * s, y - (j + 1) * k - (m + 1) * s], [x + b * k + m * s, y - (j + 1) * k - m * s]], `${farbe(j)} schatten`)))];
}
// Eine Stellentafel. spalten: [[kopf, [[anzahl, farbe], …]], …], in jeder Spalte liegen Plättchen
export function tafel(x, y, b, h, spalten) {
  const sb = b / spalten.length, je = sb > 85 ? 5 : sb > 62 ? 4 : 3, d = Math.min(17, (sb - 8) / je);
  return spalten.map(([kopf, mengen], i) => { let n = 0; return [R(x + i * sb, y, sb, 28, 'hell', { rx: 0 }), T(x + (i + 0.5) * sb, y + 20, kopf), R(x + i * sb, y + 28, sb, h - 28, 'weiss', { rx: 0 }),
    mengen.map(([m, farbe]) => { const ab = n; n += Math.ceil(m / je); return haufen(m, x + (i + 0.5) * sb - (je * d) / 2, y + 34 + ab * d, d, je, farbe); })]; });
}
// Eine Rechnung untereinander. zeilen: [[text, farbe], …], 'strich' ist der Strich. Rechtsbündig an x
export const untereinander = (x, y, zeilen, abstand = 34, breit = 130) => zeilen.map((z, i) => (z === 'strich' ? L(x - breit, y + i * abstand - 18, x + 6, y + i * abstand - 18, 'dick') : svg('text', { class: `marke schrift ${z[1] ?? ''}`, x, y: y + i * abstand }, z[0])));
export { ding };
