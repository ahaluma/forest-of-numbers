// Die drei Fassungen (Entscheidung 56): Deutsch, Englisch, Nepali.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { FASSUNGEN, KUERZEL, fassungFuer, leseFassung, uebersetze } from '../src/land.mjs';
import { ORTE } from '../src/welt.mjs';

test('Es gibt genau drei Fassungen, jede mit zehn Ziffern und drei Zeichen', () => {
  assert.deepEqual(KUERZEL, ['de', 'en', 'ne']);
  for (const f of Object.values(FASSUNGEN)) {
    assert.equal([...f.ziffern].length, 10);
    assert.equal(new Set([...f.ziffern]).size, 10);
    assert(['×', '·'].includes(f.mal) && ['÷', ':'].includes(f.geteilt) && [',', '.'].includes(f.komma));
  }
});

test('Die Sprache des Geräts wählt die Fassung, alles Unbekannte bekommt Englisch', () => {
  assert.equal(fassungFuer('de-DE'), 'de');
  assert.equal(fassungFuer('de_AT'), 'de');
  assert.equal(fassungFuer('ne-NP'), 'ne');
  assert.equal(fassungFuer('NE'), 'ne');
  assert.equal(fassungFuer('en-US'), 'en');
  assert.equal(fassungFuer('fr-FR'), 'en');
  assert.equal(fassungFuer(['fr-FR', 'ne-NP', 'de']), 'ne', 'die erste bekannte Sprache der Liste');
  assert.equal(fassungFuer(undefined), 'en');
  assert.equal(fassungFuer([]), 'en');
});

test('Die gespeicherte Wahl: nur eine der drei Fassungen zählt', () => {
  assert.equal(leseFassung('ne'), 'ne');
  assert.equal(leseFassung('fr'), null);
  assert.equal(leseFassung(null), null);
  assert.equal(leseFassung('constructor'), null);
});

test('Übersetzen: Deutsch mit Malpunkt, Doppelpunkt und Komma', () => {
  assert.equal(uebersetze('34 × 6 = 204', 'de'), '34 · 6 = 204');
  assert.equal(uebersetze('72 ÷ 3', 'de'), '72 : 3');
  assert.equal(uebersetze('0,5', 'de'), '0,5');
  assert.equal(uebersetze('3:15', 'de'), '3:15', 'die Uhrzeit bleibt');
});

test('Übersetzen: Englisch mit ×, ÷ und Punkt', () => {
  assert.equal(uebersetze('34 × 6 = 204', 'en'), '34 × 6 = 204');
  assert.equal(uebersetze('72 ÷ 3', 'en'), '72 ÷ 3');
  assert.equal(uebersetze('0,5 + 0,25', 'en'), '0.5 + 0.25');
  assert.equal(uebersetze('0,', 'en'), '0.', 'das Komma vor einem Feld');
  assert.equal(uebersetze(',3', 'en'), '.3', 'das Komma nach einem Feld');
  assert.equal(uebersetze('(3|2)', 'en'), '(3|2)');
});

test('Übersetzen: Nepali mit Devanagari-Ziffern', () => {
  assert.equal(uebersetze(',', 'en'), '.', 'das Komma allein im Feld');
  assert.equal(uebersetze(',', 'de'), ',');
  assert.equal(uebersetze('0123456789', 'ne'), '०१२३४५६७८९');
  assert.equal(uebersetze('34 × 6 = 204', 'ne'), '३४ × ६ = २०४');
  assert.equal(uebersetze('0,5', 'ne'), '०.५');
  assert.equal(uebersetze('−10', 'ne'), '−१०');
  assert.equal(uebersetze(47, 'ne'), '४७');
  assert.equal(uebersetze('12', 'gibtsnicht'), '12', 'eine unbekannte Fassung zählt als Englisch');
});

test('Zweimal übersetzen ändert nichts mehr', () => {
  for (const k of KUERZEL) for (const t of ['34 × 6 = 204', '72 ÷ 3 = 24', '0,5', '1 000 000', '(3|2)', '3:15']) {
    assert.equal(uebersetze(uebersetze(t, k), k), uebersetze(t, k), `${k}: ${t}`);
  }
});

test('Jeder Ort schreibt in der Grundform: Die Logik kennt keine Fassung', async () => {
  const dateien = (await readdir(new URL('../src/orte/', import.meta.url))).filter((d) => d.endsWith('.mjs'));
  assert.equal(dateien.length, ORTE.length);
  for (const d of dateien) {
    const text = await readFile(new URL(`../src/orte/${d}`, import.meta.url), 'utf8');
    const code = text.split('\n').filter((z) => !z.trim().startsWith('//')).join('\n');
    assert(!/Intl\.|toLocaleString|navigator\./.test(code), `${d} richtet sich nach dem Gerät`);
    assert(!/[०-९·]/.test(code), `${d} schreibt nicht in der Grundform`);
  }
});

test('Der Sprachknopf schaltet reihum und zeigt den Namen der Sprache (Entscheidungen 58 und 59)', async () => {
  const { SCHILD, naechste, KUERZEL } = await import('../src/land.mjs');
  assert.deepEqual(KUERZEL.map(naechste), ['en', 'ne', 'de']);
  assert.deepEqual(Object.keys(SCHILD), KUERZEL);
  assert.equal(new Set(Object.values(SCHILD)).size, 3);
  assert.deepEqual(SCHILD, { de: 'Deutsch', en: 'English', ne: 'नेपाली' });
});

test('Sprachknopf und Elternknopf stehen auf der Karte und auf den Seiten mit den Kindern (Entscheidungen 57 und 58)', async () => {
  const { readFile } = await import('node:fs/promises');
  const lies = (datei) => readFile(new URL(`../${datei}`, import.meta.url), 'utf8');
  const spiel = await lies('app/spiel.mjs'), profile = await lies('app/profile.mjs');
  const welt = spiel.slice(spiel.indexOf('function zeigeWelt'), spiel.indexOf('function zeigeOrt'));
  assert.match(welt, /sprachknopf\(\), elternknopf\(\)/, 'Die Karte braucht beide Knöpfe');
  assert.equal(profile.split('sprachknopf(), elternknopf()').length - 1, 2, 'Wer spielt und neues Kind brauchen beide Knöpfe');
  // Die Elternseite liest dieselbe Wahl wie das Spiel
  const schluessel = /'forest-of-numbers-fassung'/;
  assert.match(await lies('app/land.mjs'), schluessel);
  assert.match(await lies('eltern.html'), schluessel);
});
