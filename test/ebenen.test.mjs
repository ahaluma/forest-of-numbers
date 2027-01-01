// Die weiteren Ebenen im freien Spiel (Entscheidung 97, docs/regeln.md, Regel 42).
import test from 'node:test';
import assert from 'node:assert/strict';
import './dom.mjs';
import { readFileSync } from 'node:fs';
import { ORTE } from '../src/welt.mjs';
import { ebenenVon, nachEbene, neuerStand, pruefeStand } from '../src/ort.mjs';

const { EBENEN, SOLL, zuege, erlaubt, fundVon, ebenenZahl, wort } = await import('../app/ebenen.mjs');
const alle = Object.entries(EBENEN).flatMap(([id, liste]) => liste.map((e, i) => ({ name: `${id}, Ebene ${i + 2}`, e })));

// Alle Zustände, die ein Kind durch Tippen erreicht, höchstens so viele wie nötig
const HOECHSTENS = 400;
function erreichbar(e, mitBild = true) {
  const gesehen = new Map([[JSON.stringify(e.start), e.start]]), offen = [e.start];
  while (offen.length && gesehen.size < HOECHSTENS) {
    // Abwechselnd vom Anfang und vom Ende: erst in die Breite, dann in die Tiefe
    const z = gesehen.size % 2 ? offen.shift() : offen.pop(), neu = zuege(e).map((k) => k.tut(z));
    if (mitBild) e.bild(z, (n) => { neu.push({ ...n }); return {}; });
    for (const n of neu) { const k = JSON.stringify(n); if (erlaubt(e, n) && !gesehen.has(k)) { gesehen.set(k, n); offen.push(n); } }
  }
  return [...gesehen.values()];
}
const ZUSTAENDE = new Map(alle.map(({ name, e }) => [name, erreichbar(e)]));

// ---------- Rechnet einen Satz nach: Zahlen, Brüche, Einheiten, Klammern ----------
const EINHEIT = { cm: 1, m: 100, g: 1, kg: 1000, mℓ: 1, ℓ: 1000, min: 1, '°': 1, '%': 0.01 };
function werte(satz) {
  const seiten = [[]], zeichen = [];
  for (const t of satz) if (['=', '<', '>', '≈'].includes(t)) { zeichen.push(t); seiten.push([]); } else seiten.at(-1).push(t);
  const wert = (teile) => {
    let text = '';
    const zahl = (t) => String(t).replace(/\s/g, '').replace(',', '.').replaceAll('×', '*').replace('−', '-');
    teile.forEach((t, i) => {
      if (t && typeof t === 'object' && 'oben' in t) t = `((${zahl(t.oben)})/(${zahl(t.unten)}))`;
      else if (t && typeof t === 'object') t = `(${zahl(t.n)})`;
      else if (t in EINHEIT) { text += `*${EINHEIT[t]}`; return; }
      else t = { '−': '-', '×': '*', '÷': '/' }[t] ?? (/\d/.test(t) ? `(${zahl(t)})` : t);
      // Zwei Größen nebeneinander gehören zusammen: 1 m 30 cm, 1 ℓ 300 mℓ
      if (i > 0 && teile[i - 1] in EINHEIT && String(t).startsWith('(') && t !== '(') text += '+';
      text += t;
    });
    assert.match(text, /^[-+*/().\d]+$/, `Das lässt sich nicht nachrechnen: ${text}`);
    return Function(`return ${text}`)();
  };
  return { werte: seiten.map(wert), zeichen };
}
const rechenbar = (satz) => satz.some((t) => ['=', '<', '>'].includes(t)) && !satz.some((t) => t instanceof Node || ['→', '☐', '|', ':'].includes(t));

test('Jeder Ort hat mindestens eine weitere Ebene, höchstens drei zusammen', () => {
  for (const { id } of ORTE) assert(ebenenZahl(id) >= 2 && ebenenZahl(id) <= 3, `${id}: ${ebenenZahl(id)}`);
  assert.equal(Object.keys(EBENEN).length, ORTE.length);
});

test('Jede Ebene ist zu schaffen: genug zu entdecken, und jeder Zustand lässt sich zeichnen', () => {
  for (const { name, e } of alle) {
    const funde = new Set(ZUSTAENDE.get(name).filter((z) => z !== e.start).map((z) => fundVon(e, z)).filter((f) => f !== null));
    assert(funde.size >= (e.soll ?? SOLL), `${name}: nur ${funde.size} Funde`);
    for (const z of ZUSTAENDE.get(name)) {
      const teile = [e.bild(z, () => ({}))].flat(Infinity).filter((t) => t instanceof Node);
      assert(teile.length > 0, name);
      for (const k of teile.flatMap((t) => t.alle())) for (const [a, v] of Object.entries(k.attr)) assert.doesNotMatch(v, /NaN|undefined|Infinity/, `${name} ${JSON.stringify(z)}: ${k.name} ${a}="${v}"`);
      for (const satz of e.oben(z)) for (const t of satz) assert.doesNotMatch(wort(t).textContent, /NaN|undefined|null|object/, `${name} ${JSON.stringify(z)}`);
    }
  }
});

test('Hat eine Ebene Knöpfe, ist sie allein mit ihnen zu schaffen', () => {
  for (const { name, e } of alle.filter((x) => zuege(x.e).length)) {
    const funde = new Set(erreichbar(e, false).filter((z) => z !== e.start).map((z) => fundVon(e, z)).filter((f) => f !== null));
    assert(funde.size >= (e.soll ?? SOLL), `${name}: mit den Knöpfen nur ${funde.size} Funde`);
  }
});

test('Jeder Satz über dem Bild stimmt, in jedem Zustand', () => {
  let geprueft = 0;
  for (const { name, e } of alle) for (const z of ZUSTAENDE.get(name)) for (const satz of e.oben(z).filter(rechenbar)) {
    const { werte: w, zeichen } = werte(satz), text = satz.map((t) => wort(t).textContent).join(' ');
    zeichen.forEach((s, i) => { const d = w[i] - w[i + 1]; assert(s === '=' ? Math.abs(d) < 1e-9 : s === '<' ? d < -1e-12 : s === '>' ? d > 1e-12 : true, `${name}: ${text}`); });
    geprueft += 1;
  }
  assert(geprueft > 3000, `${geprueft}`);
});

test('Ohne Wörter: Sätze und Bilder zeigen nur Zahlen, Zeichen und Einheiten', () => {
  for (const { name, e } of alle) for (const z of ZUSTAENDE.get(name)) {
    const texte = [...e.oben(z).flat().map((t) => wort(t).textContent), ...[e.bild(z, () => ({}))].flat(Infinity).filter((t) => t instanceof Node).flatMap((t) => t.alle()).filter((k) => k.name === 'text').map((k) => k.textContent), ...zuege(e).map((k) => k.text ?? '')];
    for (const t of texte) assert.doesNotMatch(t.replace(/(cm|mℓ|ℓ|kg|min|m|g)$/, ''), /\p{L}/u, `${name}: ${t}`);
  }
});

test('Geschaffte Ebenen bleiben geschafft, auch nach dem Speichern, und alte Bäume haben eine', () => {
  const s = nachEbene(nachEbene(neuerStand(), 0), 1);
  assert.equal(ebenenVon(s), 2);
  assert.equal(ebenenVon(nachEbene(s, 0)), 2, 'Noch einmal die erste spielen nimmt nichts weg');
  assert.equal(ebenenVon(pruefeStand(JSON.parse(JSON.stringify(s)))), 2);
  assert.equal(ebenenVon(neuerStand()), 0);
  assert.equal(ebenenVon({ ...neuerStand(), gewachsen: 3 }), 1);
  for (const ebenen of [-1, 1.5, 'x', null]) assert.equal(ebenenVon(pruefeStand({ ...neuerStand(), ebenen })), 0);
});

test('docs/aufgaben.md beschreibt jede Ebene jedes Ortes', () => {
  const text = readFileSync(new URL('../docs/aufgaben.md', import.meta.url), 'utf8');
  for (const { id } of ORTE) {
    const abschnitt = text.split(/\n(?=## )/).find((s) => s.split('\n')[0].includes(`(\`${id}\`)`));
    const liste = abschnitt.match(/### Ebenen im freien Spiel\n\n([\s\S]*?)(?=\n### )/)?.[1] ?? '';
    assert.equal((liste.match(/^\d\. /gm) ?? []).length, ebenenZahl(id), `${id}: Die Ebenen fehlen in docs/aufgaben.md oder stimmen nicht`);
  }
});
