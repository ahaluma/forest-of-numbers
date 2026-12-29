// Die App als Ganzes: installierbar, offline und ohne Wörter in der Ansicht des Kindes (Entscheidungen 1 und 3).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const wurzel = new URL('../', import.meta.url);
const lies = (pfad) => readFile(new URL(pfad, wurzel), 'utf8');

test('Installierbar und offline: Manifest, Symbole und jede Datei im Service Worker', async () => {
  const manifest = JSON.parse(await lies('manifest.webmanifest'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  for (const i of manifest.icons) await readFile(new URL(i.src, wurzel));
  const sw = await lies('sw.js');
  const liste = JSON.parse(sw.match(/const DATEIEN = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));
  for (const d of liste.filter((x) => x !== './')) await readFile(new URL(d, wurzel));
  // Alles unter app/ und src/ muss drin sein, sonst fehlt es offline
  const alle = async (ordner) => (await readdir(new URL(ordner, wurzel), { recursive: true, withFileTypes: true }))
    .filter((e) => e.isFile()).map((e) => `${e.parentPath ?? e.path}/${e.name}`.replace(new URL('.', wurzel).pathname, '').replace(/\/+/g, '/'));
  for (const d of [...await alle('app/'), ...await alle('src/')]) assert(liste.includes(d), `${d} fehlt in sw.js`);
  assert.match(await lies('index.html'), /rel="manifest" href="manifest.webmanifest"/);
  assert.match(await lies('app/spiel.mjs'), /serviceWorker\.register\('sw\.js'\)/);
});

test('Ohne Wörter: Die Seite und alles, was das Spiel beschriftet, kommt ohne Buchstaben aus', async () => {
  const html = await lies('index.html');
  const rumpf = html.slice(html.indexOf('<body>')).replace(/<[^>]*>/g, '').trim();
  assert.equal(rumpf, '', 'index.html zeigt Text');
  assert.match(html, /<html lang="und">/, 'die Seite hat keine Sprache');
  // Beschriftungen für Bildschirmleser sind Zeichen oder Zahlen, keine Wörter
  const dateien = (await readdir(new URL('app/', wurzel), { recursive: true })).filter((d) => d.endsWith('.mjs'));
  const spiel = (await Promise.all(dateien.map((d) => lies(`app/${d}`)))).join('\n');
  for (const [, text] of spiel.matchAll(/'aria-label': '([^']*)'/g)) assert.doesNotMatch(text, /\p{L}/u, `Wort in aria-label: ${text}`);
  // Was als Text auf den Bildschirm kommt, ist eine Zahl oder ein Zeichen: Jedes el(…) endet mit einem Kind, das kein
  // fester Text mit Buchstaben ist
  for (const [, text] of spiel.matchAll(/el\('[a-z]+', \{[^}]*\}, '([^']*)'\)/g)) assert.doesNotMatch(text, /\p{L}/u, `Wort auf dem Bildschirm: ${text}`);
});

test('Elternseite: derselbe Aufbau in Deutsch, Englisch und Nepali, offline und ohne fremde Dateien (Entscheidung 18)', async () => {
  const html = await lies('eltern.html');
  const teile = [...html.matchAll(/<section lang="([a-z]+)"[^>]*>([\s\S]*?)<\/section>/g)].map((m) => ({ sprache: m[1], text: m[2] }));
  assert.deepEqual(teile.map((t) => t.sprache), ['de', 'en', 'ne']);
  const zaehle = (text, marke) => text.split(marke).length - 1;
  for (const t of teile) for (const marke of ['<h1>', '<h2>', '<li>', '<p>', 'class="kern"', 'href="./"']) {
    assert.equal(zaehle(t.text, marke), zaehle(teile[0].text, marke), `${t.sprache}: ${marke}`);
  }
  assert.equal(zaehle(teile[0].text, 'class="kern"'), 1);
  assert.doesNotMatch(html, /https?:\/\//, 'die Seite lädt nichts aus dem Netz');
  assert.match(await lies('sw.js'), /'eltern\.html'/);
  // Das Spiel verlinkt die Seite an genau einer Stelle und ohne Wort: mit dem Elternknopf (Entscheidung 58).
  assert.doesNotMatch(await lies('index.html'), /eltern/);
  const dateien = (await readdir(new URL('app/', wurzel), { recursive: true })).filter((d) => d.endsWith('.mjs'));
  const verweise = (await Promise.all(dateien.map((d) => lies(`app/${d}`)))).join('\n').split("href: 'eltern.html'").length - 1;
  assert.equal(verweise, 1);
});

test('Zahlen stehen oben: Im freien Spiel jedes Ortes kommt der Zähler vor dem Bild, im Rätsel die Rechnung vor der Eingabe (Entscheidung 19)', async () => {
  const orte = (await readdir(new URL('app/orte/', wurzel))).filter((d) => d.endsWith('.mjs'));
  assert(orte.length >= 10);
  for (const d of orte) {
    const code = await lies(`app/orte/${d}`), ab = code.indexOf('function zeigeSpielen');
    const zaehler = code.indexOf("class: 'zaehler", ab), buehne = code.indexOf("class: 'buehne'", ab);
    assert(ab >= 0 && zaehler > ab && buehne > ab, `${d}: freies Spiel ohne Zähler oder Bild`);
    assert(zaehler < buehne, `${d}: Der Zähler steht unter dem Bild`);
    // Knöpfe, die das Kind tippt, stehen unter dem Zähler
    for (const marke of ["class: 'regler'", "class: 'weiter'"]) { const i = code.indexOf(marke, ab); assert(i < 0 || i > zaehler, `${d}: ${marke} über dem Zähler`); }
  }
  const raetsel = await lies('app/raetsel.mjs');
  assert.match(raetsel, /buehne, zeileEl, el\('div', \{ class: `eingabe/);
});

test('Jedes Rätselbild lässt sich zudecken: Die Bilder der Orte liegen in einer Gruppe „bild“', async () => {
  const { readdir, readFile } = await import('node:fs/promises');
  for (const datei of await readdir(new URL('../app/orte/', import.meta.url))) {
    const text = await readFile(new URL(`../app/orte/${datei}`, import.meta.url), 'utf8');
    // Jedes svg mit role img ist ein Rätselbild. In seiner Zeile muss die Gruppe „bild“ stehen oder eine Variable namens bild.
    for (const zeile of text.split('\n').filter((z) => z.includes("role: 'img'"))) {
      assert(/class: 'bild'|\bbild\b/.test(zeile.replace("role: 'img'", '')), `${datei}: ${zeile.trim().slice(0, 90)}`);
    }
  }
});
