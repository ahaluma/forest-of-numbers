// Nach einer falschen Antwort zeigt das Bild, was sie bewirkt, aber nie die Lösung (Entscheidung 63, Regel 10).
// Die Bilder brauchen einen Browser. Hier genügt ein kleiner Ersatz, der sich nur merkt, was gezeichnet wird.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ORTE } from '../src/welt.mjs';

class Node {}
class Knoten extends Node {
  constructor(name) {
    super(); this.name = name; this.attr = {}; this.kinder = []; this.style = {}; this.dataset = {}; this.eltern = null;
    const liste = () => (this.attr.class ?? '').split(/\s+/).filter(Boolean), setze = (k) => { this.attr.class = k.join(' '); };
    this.classList = { add: (...k) => setze([...new Set([...liste(), ...k])]), remove: (...k) => setze(liste().filter((x) => !k.includes(x))), contains: (k) => liste().includes(k),
      toggle: (k, an = !liste().includes(k)) => (an ? this.classList.add(k) : this.classList.remove(k)), replace: (a, b) => { if (liste().includes(a)) { this.classList.remove(a); this.classList.add(b); } } };
  }
  setAttribute(k, v) { this.attr[k] = String(v); }
  append(...neu) { for (const k of neu) { if (k instanceof Knoten) { k.remove(); k.eltern = this; } this.kinder.push(k); } }
  remove() { if (this.eltern) this.eltern.kinder = this.eltern.kinder.filter((k) => k !== this); this.eltern = null; }
  replaceChildren(...neu) { this.kinder = []; this.append(...neu); }
  getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0 }; }
  addEventListener() {}
  get textContent() { return this.kinder.map((k) => (k instanceof Knoten ? k.textContent : k)).join(''); }
  set textContent(t) { this.kinder = [String(t)]; }
  get children() { return this.kinder.filter((k) => k instanceof Knoten); }
  get firstChild() { return this.kinder[0] ?? null; }
  alle() { return [this, ...this.kinder.flatMap((k) => (k instanceof Knoten ? k.alle() : []))]; }
}
Object.assign(globalThis, { Node, location: { search: '?schnell' }, document: { createElement: (n) => new Knoten(n), createElementNS: (_, n) => new Knoten(n), getElementById: () => new Knoten('div') } });
// Ohne Wartezeit: Nur was am Ende dasteht und was unterwegs erscheint, zählt.
globalThis.setTimeout = (f) => { queueMicrotask(f); return 0; };

const istGruen = (k) => k.classList.contains('gut') || ['gutzahl', 'gutring', 'gutpunkt', 'gruen'].some((x) => k.classList.contains(x));
const texte = (bild) => bild.alle().filter((k) => k.name === 'text' && !k.classList.contains('muenzzahl') && !k.classList.contains('schrittzahl')).map((k) => k.textContent);
const zahl = (t) => (/^[−-]?\d+$/.test(t) ? Number(t.replace('−', '-')) : null);

for (const { id } of ORTE) test(`${id}: Eine falsche Antwort verrät die Lösung nicht`, async () => {
  const { ort } = await import(`../app/orte/${id}.mjs`), { raetselFuer, loesung, pruefe, schluessel } = ort.logik;
  let geprueft = 0;
  for (let seed = 1; seed <= 12; seed++) for (const phase of ['entdecken', 'verbinden', 'anwenden']) for (const r of raetselFuer(phase, seed)) {
    const L = loesung(r), falsche = r.wahl ? r.wahl.filter((n) => !pruefe(r, n).richtig) : [L + 1, L + 10, L - 1].filter((n) => n >= 0 && !pruefe(r, n).richtig);
    for (const a of falsche) {
      const bild = ort.bild(r), vorher = texte(bild.svg), gruenVorher = bild.svg.alle().filter(istGruen).length, wo = `${id} ${schluessel(r)}, Antwort ${a}`;
      await bild.spiele(pruefe(r, a));
      geprueft += 1;
      assert(bild.svg.alle().filter(istGruen).length <= gruenVorher, `${wo}: Etwas Grünes zeigt die Lösung`);
      if (typeof L !== 'number') continue;
      const neu = texte(bild.svg);
      for (const t of vorher) { const i = neu.indexOf(t); if (i >= 0) neu.splice(i, 1); }
      // „≠ 13“ oder „= 13“
      for (const t of neu) assert(!new RegExp(`[=≠<>] ${L}$`).test(t), `${wo}: „${t}“`);
      // Die Lösung als Zahl. Erlaubt ist sie nur mitten in einer Zählung, die über sie hinausgeht: 1, 2, 3, 4.
      const zahlen = [...new Set(neu.map(zahl).filter((n) => n !== null))].sort((p, q) => p - q), schritt = zahlen[1] - zahlen[0];
      // Bei der Uhr zählt „später“ die vergangenen Minuten. Gefragt ist die Minute auf dem Blatt: Eine gleiche Zahl ist Zufall.
      const andere = id === 'uhr' && r.frage === 'spaeter';
      const zaehlung = zahlen.length > 1 && (andere || zahlen.at(-1) > L) && zahlen.every((n, i) => n === zahlen[0] + i * schritt);
      assert(!zahlen.includes(L) || zaehlung, `${wo}: ${L} steht im Bild (${neu.join(' | ')})`);
    }
  }
  assert(geprueft > 50);
});
