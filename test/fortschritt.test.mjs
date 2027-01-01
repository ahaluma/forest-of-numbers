// Der Fortschritt auf der Elternseite und das Alter, das sich dort ändern lässt (Entscheidung 103).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ORTE, offen } from '../src/welt.mjs';
import { neuerStand } from '../src/ort.mjs';
import { ORTSNAMEN } from '../src/ortsnamen.mjs';
import { ALTER, neueAblage, legeAn, mitAlter, mitStand, leseAblage } from '../src/profile.mjs';
import { fortschritt, alsText, SCHWERE_ORTE, AUFGABEN_JE_ORT } from '../src/fortschritt.mjs';

const kind = (staende, rest = {}) => ({ ...legeAn(neueAblage(), { name: 'Mira', alter: 8 }, staende).profile[0], ...rest });
const stand = (gewachsen, schwer = {}) => ({ ...neuerStand(), gewachsen, schwer });

test('Der Fortschritt nennt, was geschafft ist, woran das Kind spielt und was ihm schwerfällt', () => {
  const leer = fortschritt(kind({}));
  assert.deepEqual(leer, { runden: 0, orte: ORTE.length, geschafft: [], dabei: [], schwer: [] });
  const f = fortschritt(kind({ zehn: stand(4), plus: stand(2, { 'plus|4|3': 1 }), mal: stand(1, { '3|4': 3, '4|6': 1 }) }, { runden: 9, verlauf: [{ ort: 'mal', phase: 'spielen' }, { ort: 'zehn', phase: 'anwenden' }, { ort: 'plus', phase: 'verbinden' }] }));
  assert.equal(f.runden, 9);
  assert.deepEqual(f.geschafft, ['zehn']);
  assert.deepEqual(f.dabei, [{ id: 'plus', schritte: 2 }, { id: 'mal', schritte: 1 }], 'zuletzt gespielt zuerst');
  assert.deepEqual(f.schwer, [{ id: 'mal', schluessel: ['3|4', '4|6'] }, { id: 'plus', schluessel: ['plus|4|3'] }], 'das Schwerste zuerst');
});

test('Die Liste des Schweren bleibt kurz', () => {
  const viele = Object.fromEntries(ORTE.slice(0, 6).map((o) => [o.id, stand(3, Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`${i}`, i + 1])))]));
  const { schwer } = fortschritt(kind(viele));
  assert.equal(schwer.length, SCHWERE_ORTE);
  for (const s of schwer) assert.equal(s.schluessel.length, AUFGABEN_JE_ORT);
});

test('Eine schwere Rechnung ist lesbar: mit ☐, ohne Reste aus dem Programm', async () => {
  const logik = Object.fromEntries(await Promise.all(ORTE.map(async ({ id }) => [id, await import(`../src/orte/${id}.mjs`)])));
  assert.equal(alsText('schriftlich', logik.schriftlich, '463|471'), '463 + 471 = ☐');
  assert.equal(alsText('schriftlich', logik.schriftlich, 'kaputt'), null);
  let mitText = 0;
  for (const { id } of ORTE) for (let seed = 1; seed <= 20; seed++) for (const r of logik[id].raetselFuer('anwenden', seed)) {
    const text = alsText(id, logik[id], logik[id].schluessel(r));
    if (text === null) continue;
    mitText += 1;
    assert.match(text, /☐/, id);
    assert.doesNotMatch(text, /undefined|null|object|NaN/, `${id}: ${text}`);
  }
  assert(mitText > 3000, `${mitText}`);
});

test('Jeder Ort hat auf der Elternseite einen Namen in Deutsch, Englisch und Nepali', () => {
  assert.deepEqual(Object.keys(ORTSNAMEN).sort(), ORTE.map((o) => o.id).sort());
  for (const [id, n] of Object.entries(ORTSNAMEN)) {
    assert.deepEqual(Object.keys(n), ['de', 'en', 'ne'], id);
    for (const t of Object.values(n)) assert(t.trim().length > 1, id);
    assert.match(n.ne, /[\u0900-\u097f]/, id);
  }
  for (const s of ['de', 'en', 'ne']) assert.equal(new Set(Object.values(ORTSNAMEN).map((n) => n[s])).size, ORTE.length, `${s}: zwei Orte heißen gleich`);
});

test('Das Alter lässt sich ändern, der Spielstand bleibt', () => {
  let a = legeAn(legeAn(neueAblage(), { name: 'Mira', alter: 9 }), { name: 'Tom', alter: 7 });
  a = mitStand(a, 1, 'mal', stand(2));
  const b = mitAlter(a, 1, 6);
  assert.deepEqual(b.profile.map((p) => p.alter), [6, 7]);
  assert.deepEqual(b.profile[0].staende, a.profile[0].staende);
  assert.equal(b.aktiv, a.aktiv);
  assert.deepEqual(leseAblage(JSON.stringify(b)), leseAblage(JSON.stringify({ ...a, profile: a.profile.map((p) => (p.id === 1 ? { ...p, alter: 6 } : p)) })));
  for (const falsch of [5, 13, '8', null, 7.5]) assert.equal(mitAlter(a, 1, falsch), a);
});

test('Wer das Alter senkt, verschließt keinen begonnenen Ort', () => {
  for (const o of ORTE.filter((x) => x.braucht)) {
    assert.equal(offen(o.id, {}, ALTER[0]), ALTER[0] >= o.ab, o.id);
    assert.equal(offen(o.id, { [o.id]: stand(1) }, ALTER[0]), true, `${o.id}: ein Baum wächst schon`);
    assert.equal(offen(o.id, { [o.id]: { ...neuerStand(), ebenen: 1 } }, ALTER[0]), true, `${o.id}: eine Ebene ist geschafft`);
  }
});

test('Die Elternseite zeigt den Fortschritt in jeder Sprache und schickt nichts ins Netz', async () => {
  const html = await readFile(new URL('../eltern.html', import.meta.url), 'utf8');
  for (const [, sprache, text] of html.matchAll(/<section lang="([a-z]+)"[^>]*>([\s\S]*?)<\/section>/g)) assert.equal(text.split('<div class="fortschritt"></div>').length, 2, sprache);
  assert.match(html, /mitAlter\(/);
  assert.doesNotMatch(html, /fetch\(|XMLHttpRequest|sendBeacon/);
});
