// Sicherung des Spielstands als Datei (Entscheidung 99).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { FARBEN, PROFILE_MAX, neueAblage, legeAn, mitAlter, mitStand, mitRunde, mitGemischt } from '../src/profile.mjs';
import { neuerStand } from '../src/ort.mjs';
import { ART, FASSUNG, packe, dateiname, liesSicherung, vergleiche, uebernimm } from '../src/sicherung.mjs';

const spiele = (a, id, wieOft) => { for (let i = 0; i < wieOft; i++) a = mitRunde(a, id, { ort: 'zehn', phase: 'entdecken', ergebnis: ['ohne'] }); return a; };
const mira = { name: 'Mira', alter: 7, farbe: FARBEN.at(2) }, tom = { name: 'Tom', alter: 9, farbe: FARBEN.at(1) };

test('Hin und zurück: Auf einem leeren Gerät kommt genau derselbe Stand an', () => {
  let a = legeAn(legeAn(neueAblage(), mira), { ...tom, name: 'आरव' });
  a = mitStand(a, 1, 'zehn', { ...neuerStand(), gewachsen: 3, uebung: 1, ruht: 2, schwer: { 'a+_|7': 2 }, mitten: { uebung: 1, phase: 'anwenden', seed: 5, von: 10, ergebnis: ['ohne', 'mit'] } });
  a = mitGemischt(spiele(a, 1, 5), 1, { folge: [['zehn', 'a+_|7'], ['plus', 'x']], ergebnis: ['ohne'] });
  const neu = uebernimm(neueAblage(), vergleiche(neueAblage(), liesSicherung(packe(a))));
  assert.deepEqual(neu.profile, a.profile);
  assert.equal(neu.aktiv, null, 'das Spiel fragt, wer spielt');
});

test('Fremde und kaputte Dateien werden abgelehnt, ein kaputtes Kind fällt heraus', () => {
  const gut = JSON.parse(packe(legeAn(neueAblage(), mira)));
  for (const text of ['', '{', 'null', '[]', '"x"', '{}', JSON.stringify({ profile: gut.profile }), JSON.stringify({ ...gut, art: 'x' }), JSON.stringify({ ...gut, fassung: FASSUNG + 1 }),
    JSON.stringify({ ...gut, profile: [] }), JSON.stringify({ ...gut, profile: 'x' }), JSON.stringify({ ...gut, profile: [{ id: 1, name: '', alter: 7 }] })]) assert.equal(liesSicherung(text), null, text);
  assert.equal(liesSicherung(JSON.stringify({ ...gut, profile: [...gut.profile, { id: 2 }] })).length, 1);
  assert.equal(liesSicherung(`\uFEFF${JSON.stringify(gut)}`).length, 1, 'manche Programme setzen ein unsichtbares Zeichen davor');
  assert.equal(gut.art, ART);
});

test('Dasselbe Kind wird ersetzt, ein neues kommt dazu, alle anderen bleiben', () => {
  // In der Datei haben die Kinder andere Nummern als am Gerät
  const datei = spiele(legeAn(legeAn(neueAblage(), tom), mira), 2, 6);
  const geraet = spiele(legeAn(legeAn(neueAblage(), mira), { ...mira, alter: 8 }), 1, 2);
  const zeilen = vergleiche(geraet, liesSicherung(packe(datei)));
  assert.deepEqual(zeilen.map((z) => [z.kind.name, z.hier?.id ?? null, z.vor]), [['Tom', null, true], ['Mira', 1, true]]);
  const neu = uebernimm(geraet, zeilen);
  assert.deepEqual(neu.profile.map((p) => [p.id, p.name, p.alter, p.runden]), [[1, 'Mira', 7, 6], [2, 'Mira', 8, 0], [3, 'Tom', 9, 0]]);
  assert.equal(neu.aktiv, geraet.aktiv);
  assert.deepEqual(uebernimm(geraet, []), geraet, 'nichts gewählt, nichts geändert');
});

test('Wer am Gerät schon weiter ist, wird nicht von selbst überschrieben', () => {
  const alt = legeAn(neueAblage(), mira);
  assert.equal(vergleiche(spiele(alt, 1, 3), liesSicherung(packe(alt))).at(0).vor, false);
});

test('Ein geändertes Alter macht kein zweites Kind, und bei zwei passenden zählt das gleiche Alter zuerst', () => {
  const datei = liesSicherung(packe(legeAn(neueAblage(), mira)));
  const aelter = mitAlter(legeAn(neueAblage(), mira), 1, 8);
  assert.equal(vergleiche(aelter, datei).at(0).hier.id, 1);
  assert.deepEqual(uebernimm(aelter, vergleiche(aelter, datei)).profile.map((p) => p.alter), [7]);
  const beide = legeAn(aelter, mira);
  assert.equal(vergleiche(beide, datei).at(0).hier.id, 2);
  // In der Datei steht das Kind ohne genaues Gegenstück vorn: Es darf dem anderen seinen Platz nicht nehmen
  const zwei = liesSicherung(packe(legeAn(legeAn(neueAblage(), { ...mira, alter: 9 }), mira)));
  assert.deepEqual(vergleiche(beide, zwei).map((z) => z.hier.id), [1, 2]);
});

test('Mehr als acht Kinder passen nicht: Dann ändert sich nichts', () => {
  let voll = neueAblage();
  for (let i = 0; i < PROFILE_MAX; i++) voll = legeAn(voll, { name: `K${i}`, alter: 8 });
  const [t, k] = [legeAn(neueAblage(), tom), { ...voll, profile: voll.profile.slice(0, 1) }].map((a) => vergleiche(voll, liesSicherung(packe(a))));
  assert.equal(uebernimm(voll, t), null);
  assert.equal(uebernimm(voll, k).profile.length, PROFILE_MAX, 'ersetzen geht auch, wenn alles voll ist');
});

test('Der Dateiname trägt das Datum des Geräts', () => assert.equal(dateiname(new Date(2027, 0, 5, 0, 30)), 'forest-of-numbers-2027-01-05.json'));

test('Elternseite: alle Knöpfe und Meldungen in jeder Sprache, und nichts verlässt das Gerät', async () => {
  const html = await readFile(new URL('../eltern.html', import.meta.url), 'utf8');
  const teile = [...html.matchAll(/<section lang="[a-z]+"[^>]*>([\s\S]*?)<\/section>/g)].map((m) => m[1]);
  const marken = (t) => [...t.matchAll(/data-(tu|meldung|text)="([a-z]+)"/g)].map((m) => `${m[1]}:${m[2]}`);
  assert.equal(teile.length, 3);
  assert(marken(teile[0]).length >= 10);
  for (const t of teile) assert.deepEqual(marken(t), marken(teile[0]));
  for (const [, name] of html.matchAll(/melde\('([a-z]+)'\)/g)) assert(marken(teile[0]).includes(`meldung:${name}`), name);
  assert.doesNotMatch(html, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
});
