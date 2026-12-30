// Die Regeln, die für jeden Ort gelten (docs/regeln.md). Dieser Test läuft über alle Orte, auch über künftige:
// Ein neuer Ort, der eine Regel bricht, fällt hier auf.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ORTE } from '../src/welt.mjs';
import { FRAGEN, REIHE, passeAn } from '../src/ort.mjs';
import { zufall } from '../src/zufall.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 3000 : 300 }, (_, i) => i + 1);
const logik = Object.fromEntries(await Promise.all(ORTE.map(async ({ id }) => [id, await import(`../src/orte/${id}.mjs`)])));
const lies = (pfad) => readFileSync(new URL(`../${pfad}`, import.meta.url), 'utf8');

test('Jeder Ort liefert dieselben Bausteine', () => {
  for (const [id, l] of Object.entries(logik)) {
    for (const name of ['beispiel', 'raetselFuer', 'loesung', 'pruefe', 'zeile', 'schluessel', 'ausSchluessel']) assert.equal(typeof l[name], 'function', `${id}: ${name} fehlt`);
  }
});

test('Jeder Ort: fünf Rätsel zum Entdecken, sechs zum Verbinden, zehn Rechnungen zum Anwenden, gleich für denselben seed', () => {
  for (const [id, l] of Object.entries(logik)) for (const seed of SEEDS) {
    assert.equal(l.raetselFuer('entdecken', seed).length, 5, id);
    assert.equal(l.raetselFuer('verbinden', seed).length, 6, id);
    assert.equal(l.raetselFuer('anwenden', seed).length, FRAGEN, id);
    assert.deepEqual(l.raetselFuer('anwenden', seed), l.raetselFuer('anwenden', seed), `${id}: nicht derselbe Zufall`);
  }
});

test('Jeder Ort: Die Hand macht ein Beispiel vor, das genau eine richtige Antwort anbietet', () => {
  for (const [id, l] of Object.entries(logik)) {
    const b = l.beispiel();
    assert.equal(b.offen, true, `${id}: Das Beispiel zeigt sein Bild`);
    assert.equal(b.wahl.filter((n) => l.pruefe(b, n).richtig).length, 1, id);
    assert.equal(l.pruefe(b, l.loesung(b)).richtig, true, id);
  }
});

test('Jeder Ort: Entdecken zeigt immer das Bild, jede Auswahl hat drei verschiedene Angebote und genau ein richtiges', () => {
  for (const [id, l] of Object.entries(logik)) for (const seed of SEEDS) {
    assert(l.raetselFuer('entdecken', seed).every((r) => r.offen && r.eingabe !== 'tasten'), `${id}: Entdecken ohne Bild oder mit Ziffernblock`);
    for (const phase of ['entdecken', 'verbinden']) for (const r of l.raetselFuer(phase, seed)) {
      assert.equal(l.pruefe(r, l.loesung(r)).richtig, true, `${id} ${l.schluessel(r)}`);
      if (r.eingabe === 'tasten') continue;
      assert.equal(new Set(r.wahl).size, 3, `${id} ${l.schluessel(r)}: ${r.wahl}`);
      assert.equal(r.wahl.filter((n) => l.pruefe(r, n).richtig).length, 1, `${id} ${l.schluessel(r)}: ${r.wahl}`);
    }
  }
});

test('Jeder Ort: Die Lage der richtigen Zahl verrät sie nicht (Entscheidung 61)', () => {
  // Ob die richtige Zahl die kleinste, die mittlere oder die größte ist, muss etwa gleich oft vorkommen.
  for (const [id, l] of Object.entries(logik)) {
    const rang = [0, 0, 0];
    for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) for (const r of l.raetselFuer(phase, seed)) {
      if (!r.wahl?.every((x) => typeof x === 'number')) continue;
      rang[[...r.wahl].sort((a, b) => a - b).findIndex((x) => l.pruefe(r, x).richtig)] += 1;
    }
    const alle = rang[0] + rang[1] + rang[2];
    if (alle) assert(rang.every((n) => n >= alle * 0.18 && n <= alle * 0.5), `${id}: kleinste, mittlere, größte ${rang}`);
  }
});

test('Jeder Ort: Was schwerfällt, kommt unter die ersten vier Rechnungen (Entscheidung 60)', () => {
  for (const [id, l] of Object.entries(logik)) for (const seed of SEEDS.slice(0, 40)) {
    const alt = l.raetselFuer('anwenden', seed + 1000).slice(0, 3).map(l.schluessel), liste = l.raetselFuer('anwenden', seed);
    const neu = passeAn(liste, { [alt[0]]: 1, [alt[1]]: 3, [alt[2]]: 2 }, l, zufall(seed)).map(l.schluessel);
    assert.equal(new Set(neu).size, FRAGEN, id);
    assert(alt.every((k) => neu.slice(0, REIHE).includes(k)), `${id}: ${alt} fehlt in ${neu.slice(0, REIHE)}`);
    assert.equal(passeAn(liste, {}, l, zufall(seed)), liste, id);
  }
});

test('Jeder Ort: Anwenden ist ohne Bild, und jede Rechnung lässt sich wiedererkennen', () => {
  // Die gemischte Runde und „was schwerfällt“ bauen Rechnungen aus ihrem Schlüssel wieder auf (Entscheidungen 9 und 28).
  for (const [id, l] of Object.entries(logik)) for (const seed of SEEDS) {
    const liste = l.raetselFuer('anwenden', seed);
    assert(liste.every((r) => !r.offen), `${id}: Anwenden mit offenem Bild`);
    assert.equal(new Set(liste.map(l.schluessel)).size, FRAGEN, `${id}: Eine Rechnung kommt doppelt vor`);
    for (const r of liste) {
      assert.deepEqual(l.ausSchluessel(l.schluessel(r)), r, `${id} ${l.schluessel(r)}`);
      assert.equal(l.pruefe(r, l.loesung(r)).richtig, true, `${id} ${l.schluessel(r)}`);
      // Der Ziffernblock hat nur Ziffern: kein Minus, kein Komma. Wo Zeichen gefragt sind (<, =, >), wählt das Kind aus.
      if (r.eingabe === 'tasten') assert(Number.isInteger(l.loesung(r)) && l.loesung(r) >= 0, `${id} ${l.schluessel(r)}: Die Antwort muss sich tippen lassen`);
      else assert.equal(r.wahl.filter((n) => l.pruefe(r, n).richtig).length, 1, `${id} ${l.schluessel(r)}`);
    }
    assert.equal(l.ausSchluessel('unsinn'), null, id);
  }
});

test('Jeder Ort: Das freie Spiel zeigt den Fortschritt als Punkte, und die Antwort passt in den Ziffernblock', async () => {
  for (const { id } of ORTE) {
    const text = lies(`app/orte/${id}.mjs`);
    assert(/ziele\(/.test(text), `${id}: Im freien Spiel fehlen die Punkte für den Fortschritt (ziele)`);
    assert(/'aria-label': '▶'/.test(text), `${id}: Der Knopf zum Weitergehen fehlt`);
    const ziffern = Number(text.match(/ziffern: (\d)/)?.[1]);
    for (const seed of SEEDS) for (const r of logik[id].raetselFuer('anwenden', seed).filter((x) => x.eingabe === 'tasten')) assert(String(logik[id].loesung(r)).length <= ziffern, `${id}: ${logik[id].loesung(r)} hat mehr als ${ziffern} Ziffern`);
  }
});

test('Jeder Ort: Zwischen Bildern steht nie ein Plus oder Minus (Regel 40)', () => {
  // Nur die Mathematik selbst darf Dinge verbinden. Kisten auf der Waage stehen für eine Zahl.
  const bild = (t) => t !== null && typeof t === 'object' && !Array.isArray(t);
  for (const [id, l] of Object.entries(logik)) for (const seed of SEEDS.slice(0, 40)) for (const phase of ['entdecken', 'verbinden', 'anwenden']) for (const r of l.raetselFuer(phase, seed)) {
    const teile = l.zeile(r) ?? [];
    teile.forEach((t, i) => { if (['+', '−'].includes(t)) assert(!(bild(teile[i - 1]) && bild(teile[i + 1])), `${id}: ${l.schluessel(r)}`); });
  }
});

test('Jeder Ort steht in der Liste der Dateien für offline', () => {
  const sw = lies('sw.js');
  for (const { id } of ORTE) for (const ordner of ['app', 'src']) assert(sw.includes(`'${ordner}/orte/${id}.mjs'`), `${ordner}/orte/${id}.mjs fehlt in sw.js`);
});

test('Die Regeln stehen in docs/regeln.md, und CLAUDE.md verweist darauf', () => {
  const regeln = lies('docs/regeln.md');
  for (const u of ['Ohne Wörter', 'Eine Idee, vier Phasen', 'Das Bild', 'Was das Kind sieht und tippt', 'Fortschritt', 'Üben', 'Dokumentation', 'Tests']) assert(regeln.includes(`## ${u}`), `docs/regeln.md: Abschnitt „${u}“ fehlt`);
  assert(lies('CLAUDE.md').includes('docs/regeln.md'));
});
