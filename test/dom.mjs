// Ein kleiner Ersatz für den Browser: Er merkt sich nur, was gezeichnet wird. Vor app/ laden, denn app/basis.mjs
// greift beim Laden auf document zu.
class Node {}
class Knoten extends Node {
  constructor(name) {
    super(); this.name = name; this.attr = {}; this.kinder = []; this.style = {}; this.dataset = {}; this.eltern = null;
    const liste = () => (this.attr.class ?? '').split(/\s+/).filter(Boolean), setze = (k) => { this.attr.class = k.join(' '); };
    this.classList = { add: (...k) => setze([...new Set([...liste(), ...k])]), remove: (...k) => setze(liste().filter((x) => !k.includes(x))), contains: (k) => liste().includes(k),
      toggle: (k, an = !liste().includes(k)) => (an ? this.classList.add(k) : this.classList.remove(k)), replace: (a, b) => { if (liste().includes(a)) { this.classList.remove(a); this.classList.add(b); } } };
  }
  setAttribute(k, v) { this.attr[k] = String(v); }
  get className() { return this.attr.class ?? ''; }
  set className(k) { this.attr.class = k; }
  append(...neu) { for (const k of neu) { if (k instanceof Knoten) { k.remove(); k.eltern = this; } this.kinder.push(k); } }
  remove() { if (this.eltern) this.eltern.kinder = this.eltern.kinder.filter((k) => k !== this); this.eltern = null; }
  replaceChildren(...neu) { this.kinder = []; this.append(...neu); }
  getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0 }; }
  addEventListener(was, wie) { (this.hoerer ??= {})[was] = wie; }
  get textContent() { return this.kinder.map((k) => (k instanceof Knoten ? k.textContent : k)).join(''); }
  set textContent(t) { this.kinder = [String(t)]; }
  get children() { return this.kinder.filter((k) => k instanceof Knoten); }
  get firstChild() { return this.kinder[0] ?? null; }
  alle() { return [this, ...this.kinder.flatMap((k) => (k instanceof Knoten ? k.alle() : []))]; }
}
Object.assign(globalThis, { Node, location: { search: '?schnell' }, document: { createElement: (n) => new Knoten(n), createElementNS: (_, n) => new Knoten(n), getElementById: () => new Knoten('div') } });
