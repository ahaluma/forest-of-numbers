// Forest of Numbers: Bausteine der Oberfläche, die jeder Ort braucht. Ohne Wörter: nur Bilder, Zahlen und Zeichen.
// Adresse: ?seed=5 bringt immer dieselben Rätsel, ?schnell kürzt die Wartezeiten (für Tests), ?offen öffnet alle Orte.
export const wurzel = document.getElementById('spiel');
export const adresse = new URLSearchParams(location.search);
const TEMPO = adresse.has('schnell') ? 0.05 : 1;
export const warte = (ms) => new Promise((r) => setTimeout(r, ms * TEMPO));

// ---------- Bausteine ----------
function fuelle(e, attr, kinder) {
  for (const [k, v] of Object.entries(attr)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kinder.flat(3)) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : String(k));
  return e;
}
export const el = (tag, attr = {}, ...kinder) => fuelle(document.createElement(tag), attr, kinder);
export const svg = (tag, attr = {}, ...kinder) => fuelle(document.createElementNS('http://www.w3.org/2000/svg', tag), attr, kinder);

// lauf zählt die Bildschirme. Was nach einer Wartezeit weitermachen will, prüft, ob sein Bildschirm noch da ist.
let lauf = 0;
export const laufNr = () => lauf;
export function zeige(...kinder) {
  lauf += 1;
  wurzel.replaceChildren(...kinder.flat().filter(Boolean));
}

// Zeichen statt Wörter. Alle im Kästchen 24 × 24.
const zeichen = (farbe, ...formen) => svg('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: farbe, 'stroke-width': 3,
  'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, formen);
// Plus und Minus auf Knöpfen sind dick gezeichnet. Die Klasse lässt sie die Farbe dessen annehmen, was der Knopf
// ändert (Entscheidung 23).
const vorzeichen = (...formen) => { const z = zeichen('#1f2a24', ...formen); z.setAttribute('stroke-width', 4.5); z.setAttribute('class', 'vorzeichen-bild'); return z; };
export const ZEICHEN = {
  // Zur Elternseite: ein großer und ein kleiner Mensch
  eltern: () => zeichen('#1f2a24', svg('circle', { cx: 8.5, cy: 6, r: 2.8 }), svg('path', { d: 'M3 20c0-6.5 11-6.5 11 0' }),
    svg('circle', { cx: 18, cy: 11.5, r: 2 }), svg('path', { d: 'M14.5 20c0-4.4 7-4.4 7 0' })),
  los: () => zeichen('#fff', svg('polygon', { points: '8,4 20,12 8,20', fill: '#fff' })),
  zurueck: () => zeichen('#1f2a24', svg('polyline', { points: '15,4 7,12 15,20' })),
  // Noch einmal: ein Pfeil im Kreis, für die gemischte Runde
  wieder: () => zeichen('#1f2a24', svg('path', { d: 'M19.5 12a7.5 7.5 0 1 1-2.3-5.4' }), svg('polyline', { points: '17.6,2.6 17.6,7 13.2,7' })),
  auge: () => zeichen('#1f2a24', svg('path', { d: 'M2 12Q12 2 22 12Q12 22 2 12Z', 'stroke-width': 2 }), svg('circle', { cx: 12, cy: 12, r: 3, fill: '#1f2a24' })),
  haken: () => zeichen('#fff', svg('polyline', { points: '4,13 10,19 20,6' })),
  weg: () => zeichen('#1f2a24', svg('polyline', { points: '20,12 5,12' }), svg('polyline', { points: '11,6 5,12 11,18' })),
  plus: () => vorzeichen(svg('line', { x1: 12, y1: 4, x2: 12, y2: 20 }), svg('line', { x1: 4, y1: 12, x2: 20, y2: 12 })),
  minus: () => vorzeichen(svg('line', { x1: 4, y1: 12, x2: 20, y2: 12 })),
  schloss: () => zeichen('#1f2a24', svg('rect', { x: 5, y: 11, width: 14, height: 10, rx: 2, fill: '#1f2a24' }), svg('path', { d: 'M8 11V8a4 4 0 0 1 8 0v3', 'stroke-width': 2.5 })),
  eimer: () => zeichen('#1f2a24', svg('path', { d: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', 'stroke-width': 2 })),
  feld: () => zeichen('#1f2a24', svg('rect', { x: 2, y: 7, width: 20, height: 10, rx: 1, 'stroke-width': 2 }),
    [6, 10, 14, 18].map((x) => svg('line', { x1: x, y1: 7, x2: x, y2: 17, 'stroke-width': 1.5 })), svg('line', { x1: 2, y1: 12, x2: 22, y2: 12, 'stroke-width': 1.5 })),
};
export const leer = () => el('span', { class: 'rund leer' });

// Das Wesen, das dabei ist: ein gelber Kreis mit Augen. Es hüpft, wackelt oder läuft über die Brücke.
// Es hat die Farbe, die das Kind für sein Profil gewählt hat (Entscheidung 8).
let wesenFarbe = null;
export const setzeWesenFarbe = (farbe) => { wesenFarbe = farbe; };
// Im Abenteuer ist der Fuchs dabei (Entscheidung 89): bild() liefert seine Teile, gezeichnet um 0, 0 herum.
let wesenBild = null;
export const setzeWesenBild = (bild) => { wesenBild = bild; };
export function wesen(x, y, farbe) {
  if (wesenBild && !farbe) return svg('g', { class: 'wesen sofort' }, svg('g', { class: 'innen' }, svg('g', { transform: `translate(${x} ${y})` }, wesenBild())));
  return wesenKreis(x, y, farbe ?? wesenFarbe);
}
function wesenKreis(x, y, farbe) {
  return svg('g', { class: 'wesen sofort' }, svg('g', { class: 'innen' },
    svg('circle', { class: 'leib', cx: x, cy: y, r: 16, style: farbe ? `fill:${farbe}` : null }),
    svg('circle', { class: 'auge', cx: x - 6, cy: y - 3, r: 2.6 }), svg('circle', { class: 'auge', cx: x + 6, cy: y - 3, r: 2.6 }),
    svg('path', { d: `M${x - 5} ${y + 5}Q${x} ${y + 10} ${x + 5} ${y + 5}`, fill: 'none', stroke: '#1f2a24', 'stroke-width': 2, 'stroke-linecap': 'round' })));
}
// Töne gibt es nur im Abenteuer (Entscheidung 90): Es setzt hier sein ton(name). Auf der Karte bleibt es still.
let ton = null;
export const setzeTon = (f) => { ton = f; };
export const klinge = (name, ...rest) => { ton?.(name, ...rest); };
// Eine Bewegung neu anstoßen, auch wenn dieselbe gerade erst lief
export function bewege(e, klasse) {
  klinge(klasse);
  e.classList.remove('hopp', 'nein');
  void e.getBoundingClientRect();
  e.classList.add(klasse);
}

// ---------- Die Hand, die vormacht ----------
function handBild() {
  return svg('svg', { viewBox: '0 0 56 56', 'aria-hidden': 'true' },
    svg('rect', { x: 14, y: 4, width: 13, height: 34, rx: 6.5, fill: '#fff', stroke: '#1f2a24', 'stroke-width': 2.5 }),
    svg('rect', { x: 10, y: 26, width: 34, height: 26, rx: 10, fill: '#fff', stroke: '#1f2a24', 'stroke-width': 2.5 }),
    svg('rect', { x: 15.5, y: 24, width: 10, height: 10, fill: '#fff' }));
}
// Die Hand kommt von der Mitte, geht zu einem Element und tippt darauf.
export async function handZu(ziel) {
  const meiner = lauf, hand = el('div', { class: 'hand' }, handBild());
  const wo = (r) => { const a = wurzel.getBoundingClientRect(); return `translate(${r.left - a.left + r.width / 2 - 20}px, ${r.top - a.top + r.height / 2 - 6}px)`; };
  const a = wurzel.getBoundingClientRect();
  hand.style.transform = `translate(${a.width / 2 - 28}px, ${a.height / 2}px)`;
  wurzel.append(hand);
  void hand.getBoundingClientRect();
  hand.classList.add('da');
  hand.style.transform = wo(ziel.getBoundingClientRect());
  await warte(1100);
  hand.classList.add('tipp');
  await warte(400);
  setTimeout(() => hand.remove(), 500 * TEMPO);
  return meiner === lauf;
}

// ---------- Der Ort: ein Baum, der mit jeder Phase wächst ----------
// mitWesen: Das Wesen steht am Baum. In der Welt steht es nur an offenen Orten.
export function baumBild(stufe, neu, mitWesen = true) {
  const hoehe = [26, 60, 90, 110, 110].at(stufe), oben = 262 - hoehe;
  const klasse = (ab, name) => (neu && stufe === ab ? `${name} neu` : name);
  const laub = [[1, 160, oben - 18, 38], [2, 126, oben - 6, 30], [2, 194, oben - 6, 30], [3, 138, oben - 52, 32], [3, 184, oben - 52, 32]];
  const frucht = [[132, -62], [152, -78], [176, -74], [196, -56], [116, -18], [142, -34], [166, -40], [190, -28], [206, -8], [160, -8]];
  return svg('svg', { viewBox: '40 40 240 250', class: 'baum', role: 'img', 'aria-label': `${stufe}` },
    svg('ellipse', { class: 'boden', cx: 160, cy: 270, rx: 130, ry: 16 }),
    svg('rect', { class: 'stamm', x: 152, y: oben, width: 16, height: hoehe + 6, rx: 4 }),
    stufe === 0 && [svg('ellipse', { class: 'laub', cx: 148, cy: oben, rx: 13, ry: 7, transform: `rotate(-25 148 ${oben})` }),
      svg('ellipse', { class: 'laub', cx: 172, cy: oben, rx: 13, ry: 7, transform: `rotate(25 172 ${oben})` })],
    laub.filter(([ab]) => stufe >= ab).map(([ab, cx, cy, r]) => svg('circle', { class: klasse(ab, 'laub'), cx, cy, r })),
    stufe >= 4 && frucht.map(([x, dy], k) => svg('circle', { class: klasse(4, 'frucht'), cx: x, cy: oben + dy, r: 7, style: `animation-delay:${0.3 + k * 0.08}s` })),
    mitWesen && wesen(236, 250));
}

// Die Punkte oben in einer Runde: einer je Rätsel. Der zuletzt geschaffte springt kurz auf, damit das Kind sieht,
// dass es vorangeht (Entscheidung 14).
export const schritte = (anzahl, jetzt, ergebnis = [], gross = false) => el('div', { class: gross ? 'schritte breit' : 'schritte' },
  Array.from({ length: anzahl }, (_, i) => el('span', { class: `schritt ${ergebnis.at(i) ?? (i === jetzt ? 'jetzt' : '')}${i === jetzt - 1 ? ' frisch' : ''}` })));

// Das Ziel im freien Spiel: so viele Punkte, wie das Kind etwas entdecken muss, bevor es weitergeht. setze(n) füllt
// die ersten n. Sind alle voll, erscheint der Knopf zum Weitergehen.
export function ziele(anzahl) {
  const punkte = Array.from({ length: anzahl }, () => el('span', { class: 'schritt' }));
  const e = el('div', { class: 'schritte ziele' }, punkte);
  e.setze = (n) => punkte.forEach((p, i) => {
    if (i < n && !p.classList.contains('ohne')) p.classList.add('ohne', 'frisch');
    if (i >= n) p.classList.remove('ohne', 'frisch');
  });
  return e;
}

// Die vier Phasen eines Ortes als Leiste: geschafft, jetzt dran, noch offen.
export const phasenLeiste = (geschafft, anzahl, neu = false) => el('div', { class: 'phasen' },
  Array.from({ length: anzahl }, (_, i) => el('span', { class: `phase${i < geschafft ? ' voll' : i === geschafft ? ' jetzt' : ''}${neu && i === geschafft - 1 ? ' frisch' : ''}` },
    i < geschafft ? ZEICHEN.haken() : null)));

// ---------- Eine falsche Antwort ausspielen (Entscheidung 63) ----------
// Das Bild zeigt nach einem Fehler nur, was die Antwort bewirkt, nie die Lösung: Das Kind soll noch einmal denken
// können. teile: was dafür in die Gruppe neu kommt. w: das Wesen, es schüttelt den Kopf.
export async function zeigeFalsch(neu, w, teile, dauer = 2000) {
  neu.replaceChildren(...teile.flat(Infinity).filter(Boolean));
  bewege(w, 'nein');
  await warte(dauer);
}
// Was zu viel ist: kleine rote, gestrichelte Kästchen ohne Zahl, um x zentriert. Ab dem dreizehnten stehen drei Punkte.
export function zuViel(n, x, y) {
  const da = Math.min(n, 12), je = Math.min(da, 6);
  return [...Array.from({ length: Math.max(0, da) }, (_, i) => svg('rect', { class: 'zuviel', x: x + (i % 6 - je / 2) * 13 + 1, y: y + Math.floor(i / 6) * 13, width: 10, height: 10, rx: 2 })),
    ...(n > da ? [svg('text', { class: 'marke schlecht', x: x + 48, y: y + 20 }, '…')] : [])];
}
// Eine rote Klammer unter einer Strecke, mit der falschen Zahl darunter
export const roteKlammer = (x1, x2, y, text) => [svg('path', { class: 'klammer', d: `M ${x1} ${y} v 7 H ${x2} v -7` }), svg('text', { class: 'marke gross schlecht', x: (x1 + x2) / 2, y: y + 32 }, String(text))];
