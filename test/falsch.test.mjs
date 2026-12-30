// Nach einer falschen Antwort zeigt das Bild, was sie bewirkt, aber nie die Lösung (Entscheidung 63, Regel 10).
// Die Bilder brauchen einen Browser. Hier genügt der kleine Ersatz aus dom.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import './dom.mjs';
import { ORTE } from '../src/welt.mjs';
import { zufall } from '../src/zufall.mjs';

// Ohne Wartezeit: Nur was am Ende dasteht und was unterwegs erscheint, zählt.
globalThis.setTimeout = (f) => { queueMicrotask(f); return 0; };

const istGruen = (k) => k.classList.contains('gut') || ['gutzahl', 'gutring', 'gutpunkt', 'gruen'].some((x) => k.classList.contains(x));
const texte = (bild) => bild.alle().filter((k) => k.name === 'text' && !k.classList.contains('muenzzahl') && !k.classList.contains('schrittzahl')).map((k) => k.textContent);
const zahl = (t) => (/^[−-]?\d+$/.test(t) ? Number(t.replace('−', '-')) : null);

for (const { id } of ORTE) test(`${id}: Eine falsche Antwort verrät die Lösung nicht`, async () => {
  const { ort } = await import(`../app/orte/${id}.mjs`), { raetselFuer, loesung, pruefe, schluessel } = ort.logik;
  let geprueft = 0;
  for (let seed = 1; seed <= 12; seed++) for (const r of [...['entdecken', 'verbinden', 'anwenden'].flatMap((phase) => raetselFuer(phase, seed)), ...(ort.logik.dazu?.(zufall(seed)) ?? [])]) {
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
