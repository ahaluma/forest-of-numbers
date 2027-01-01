// Forest of Numbers: die weiteren Ebenen im freien Spiel (Entscheidung 97, docs/regeln.md, Regel 42).
// Die erste Ebene eines Ortes ist sein Hauptbild zum Ausprobieren (app/orte/…). Danach zeigt derselbe Ort dieselbe Idee
// noch einmal anders: in einer Geschichte mit Dingen, in einem anderen Bild, in anders geschriebenen Sätzen. Nichts
// davon ist richtig oder falsch.
// Eine Ebene ist nur eine Beschreibung (app/ebenen/…):
//   start    der Zustand am Anfang, ein einfaches Objekt
//   regler   [feld, von, bis, { um, farbe }]: ein Paar Knöpfe, − und +
//   knoepfe  [{ text oder bild, name, tut(z) }]: ein einzelner Knopf. tut gibt den neuen Zustand zurück. name: für Bildschirmleser
//   passt    welche Zustände erlaubt sind. Ein Knopf, der hinausführt, ist aus
//   oben     (z) => die Sätze über dem Bild, jeder eine Liste aus Zahlen und Zeichen (app/bausteine.mjs)
//   bild     (z, tipp) => die Teile des Bildes, 320 × 250. tipp(neu) macht ein Teil antippbar
//   fund     (z) => was hier entdeckt ist, oder null. Verschiedene Funde füllen die Punkte. Sonst zählt jeder neue Zustand
//   soll     so viele Funde braucht es, bis es weitergeht
import { el, svg, zeige, laufNr, warte, ZEICHEN, wesen, bewege, handZu, ziele } from './basis.mjs';
import { LUECKE } from './bausteine.mjs';
import { EBENEN as zahlen } from './ebenen/zahlen.mjs';
import { EBENEN as rechnen } from './ebenen/rechnen.mjs';
import { EBENEN as brueche } from './ebenen/brueche.mjs';
import { EBENEN as formen } from './ebenen/formen.mjs';
import { EBENEN as messen } from './ebenen/messen.mjs';

export const EBENEN = { ...zahlen, ...rechnen, ...brueche, ...formen, ...messen };
export const SOLL = 4;
// Wie viele Ebenen ein Ort hat, mit der ersten
export const ebenenZahl = (id) => 1 + (EBENEN[id]?.length ?? 0);

// ---------- Was eine Ebene kann, ohne Bildschirm (test/ebenen.test.mjs) ----------
export const erlaubt = (e, z) => (e.regler ?? []).every(([feld, von, bis]) => z[feld] >= von && z[feld] <= bis) && (!e.passt || e.passt(z));
export const zuege = (e) => [
  ...(e.regler ?? []).flatMap(([feld, , , { um = 1, farbe = null } = {}]) => [-1, 1].map((r) => ({ text: um === 1 ? null : `${r < 0 ? '−' : '+'}${um}`, richtung: r, farbe, tut: (z) => ({ ...z, [feld]: z[feld] + r * um }) }))),
  ...(e.knoepfe ?? [])];
export const fundVon = (e, z) => { const f = e.fund ? e.fund(z) : JSON.stringify(z); return f === null || f === undefined || f === false ? null : String(f); };

// ---------- Sätze ----------
const EINHEITEN = ['cm', 'm', 'kg', 'g', 'ℓ', 'mℓ', 'min', '%', '°'];
export function wort(t) {
  if (t instanceof Node) return t;
  // Was gesucht ist, sieht aus wie das Feld in der Rechnung (Regel 14). Eine Lücke trennt Paare, die nicht zusammengehören.
  if (t === '☐') return el('span', { class: 'leerfeld' });
  if (t === LUECKE) return el('span', { class: 'luecke' });
  if (t && typeof t === 'object' && 'oben' in t) return el('span', { class: `bruch ${t.farbe ?? ''}` }, el('b', {}, String(t.oben)), el('i', { class: 'bruchstrich' }), el('b', {}, String(t.unten)));
  const { n, farbe = '' } = t && typeof t === 'object' ? t : { n: t };
  if (typeof n === 'number') return el('b', { class: farbe }, n < 0 ? `−${-n}` : String(n));
  return /\d/.test(n) ? el('b', { class: farbe }, n) : el('span', { class: EINHEITEN.includes(n) ? 'einheit' : 'zeichen' }, n);
}

// ---------- Die Anzeige, auf welcher Ebene das Kind ist ----------
// Übereinander liegende Blätter: blau ist hier, grün geschafft, gestrichelt noch zu. Ist mehr als eine Ebene offen,
// ist es ein Knopf und führt reihum zur nächsten offenen.
export function ebenenKnopf({ nr, von, offen, wechsle }) {
  const blaetter = Array.from({ length: von }, (_, i) => { const y = 37 - i * 10 - (3 - von) * 5; return svg('polygon', { class: `blatt ${i === nr ? 'hier' : i < offen ? 'auf' : 'zu'}`, points: `24,${y - 11} 43,${y} 24,${y + 11} 5,${y}` }); });
  return el('button', { class: `rund ebenenknopf${offen > 1 ? '' : ' aus'}`, 'aria-label': `${nr + 1}/${von}`, disabled: offen <= 1, onclick: () => wechsle((nr + 1) % offen) }, svg('svg', { viewBox: '0 0 48 48', 'aria-hidden': 'true' }, blaetter));
}

// ---------- Eine Ebene spielen ----------
// anzeige: der Knopf mit den Blättern. erstesMal: Die Hand zeigt einmal, was man tippen kann.
export function zeigeEbene(e, { anzeige, erstesMal, zurueck, fertig }) {
  let z = { ...e.start }, getippt = false;
  const gesehen = new Set(), soll = e.soll ?? SOLL, ziel = ziele(soll), w = wesen(28, 28), saetze = el('div', { class: 'zaehler saetze' }), bild = svg('g');
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const knoepfe = zuege(e).map((k) => ({ ...k, knopf: el('button', { class: `neben${k.text ? ` schritt-knopf${k.text.length > 6 ? ' schmal' : k.text.length > 4 ? ' lang' : ''}` : ''}${k.farbe ? ` farbe-${k.farbe}` : ''}`, 'aria-label': k.text ?? k.name ?? (k.richtung ? (k.richtung < 0 ? '−' : '+') : '↻'), onclick: () => gehe(k.tut(z)) },
    k.text ?? (k.richtung ? (k.richtung < 0 ? ZEICHEN.minus() : ZEICHEN.plus()) : k.bild?.() ?? ZEICHEN.wieder())) }));
  // Lange Sätze werden kleiner, bis sie passen, und bleiben dann so, damit nichts springt.
  let schrift = 1;
  const passeEin = () => { const platz = saetze.clientWidth, braucht = Math.max(0, ...[...saetze.children].map((s) => s.scrollWidth)); if (platz && braucht > platz) { schrift *= (platz / braucht) * 0.98; saetze.style.setProperty('--schrift', schrift); } };
  function male() {
    saetze.replaceChildren(...e.oben(z).map((s) => el('div', { class: 'satz' }, s.map(wort))));
    bild.replaceChildren(...[e.bild(z, (neu) => ({ class: 'tippbar', onclick: () => gehe(neu) }))].flat(Infinity).filter((t) => t instanceof Node));
    for (const k of knoepfe) k.knopf.disabled = !erlaubt(e, k.tut(z));
    passeEin();
  }
  function gehe(neu) {
    if (!erlaubt(e, neu)) return;
    getippt = true; z = neu;
    for (const k of knoepfe) k.knopf.classList.remove('puls');
    male();
    const f = fundVon(e, z);
    if (f === null || gesehen.has(f)) return;
    gesehen.add(f);
    bewege(w, 'hopp');
    ziel.setze(Math.min(gesehen.size, soll));
    if (gesehen.size >= soll) weiter.classList.replace('versteckt', 'puls');
  }
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, anzeige),
    saetze,
    el('div', { class: 'buehne ebene' }, svg('svg', { viewBox: '0 0 320 250' }, bild)),
    knoepfe.length ? el('div', { class: 'regler' }, knoepfe.map((k) => k.knopf)) : null,
    el('div', { class: 'weiter' }, el('span', { class: 'neben ohnerand' }, svg('svg', { viewBox: '8 4 40 44', 'aria-hidden': 'true' }, w)), weiter, el('span', { class: 'neben versteckt' })));
  passeEin();
  const erster = knoepfe.find((k) => k.richtung === 1 && !k.knopf.disabled)?.knopf ?? knoepfe.find((k) => !k.knopf.disabled)?.knopf;
  if (!erstesMal) return;
  erster?.classList.add('puls');
  const meiner = laufNr(), ziel1 = erster ?? bild.querySelector('.tippbar');
  warte(700).then(() => meiner === laufNr() && !getippt && handZu(ziel1)).then((da) => da && meiner === laufNr() && !getippt && ziel1.dispatchEvent(new Event('click')));
}
