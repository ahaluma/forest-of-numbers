// Meine Lichtung (Entscheidung 101): Wesen, Plätze, Päckchen. Nichts geht verloren, nichts läuft ab.
import './dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ORTE } from '../src/welt.mjs';
import { neueAblage, legeAn, leseAblage, aktives, mitStand, mitRunde, mitLichtung } from '../src/profile.mjs';
import { AUSSEHEN, FUND_ARTEN, FUNDE_MAX, PLAETZE_MAX, neueLichtung, lichtungVon, pruefeLichtung, besitz, imRegal, istVoll, stelle, raeumeWeg, freierPlatz,
  bringePaeckchen, nachNeuemTag, packeAus, wachstum, gibtNeues } from '../src/lichtung.mjs';

const kind = (staende = {}) => legeAn(neueAblage(), { name: 'Mira', alter: 7 }, staende);
const runde = (a, tag) => mitRunde(a, 1, { ort: 'zehn', phase: 'spielen', ergebnis: [], jetzt: tag * 86400000 });

test('Jeder Ort hat ein Wesen, und keine zwei sehen gleich aus', () => {
  assert.deepEqual(Object.keys(AUSSEHEN).sort(), ORTE.map((o) => o.id).sort());
  assert.equal(new Set(Object.values(AUSSEHEN)).size, ORTE.length);
  // Form und Kopf mit Muster unterscheiden schon ohne Farbe (Regel 18)
  assert.equal(new Set(Object.values(AUSSEHEN).map((a) => a.slice(0, 3))).size, ORTE.length);
  for (const a of Object.values(AUSSEHEN)) assert.match(a, /^[0-6][0-6][0-2][0-6]$/);
});

test('Jedes Wesen in jeder Größe und jedes Fundstück lässt sich zeichnen, ohne Text', async () => {
  const { ortswesen, fundbild } = await import('../app/lichtung.mjs');
  const roh = (e) => [e.name, e.attr, e.children.map(roh)];
  for (const ort of Object.keys(AUSSEHEN)) {
    const bilder = [0, 1, 2, 3, 4].map((s) => ortswesen(ort, s));
    for (const b of bilder) { assert.equal(b.textContent, ''); assert.doesNotMatch(JSON.stringify(roh(b)), /undefined|NaN/); }
    assert.equal(new Set(bilder.map((b) => JSON.stringify(roh(b)))).size, 5, `${ort}: Jede Phase sieht anders aus`);
  }
  const funde = Array.from({ length: FUNDE_MAX }, (_, i) => JSON.stringify(roh(fundbild(i))));
  assert.equal(new Set(funde).size, FUNDE_MAX);
  assert.equal(FUNDE_MAX % FUND_ARTEN, 0);
});

test('Was dem Kind gehört, folgt aus seinen Bäumen: auch wer schon lange spielt, findet alles im Regal', () => {
  const k = aktives(kind({ zehn: { gewachsen: 4 }, plus: { gewachsen: 1 }, mal: { gewachsen: 0 } }));
  assert.deepEqual(besitz(k), ['zehn', 'plus']);
  assert.deepEqual(imRegal(k), ['zehn', 'plus']);
  assert.equal(gibtNeues(k), true);
  assert.equal(gibtNeues({ ...k, lichtung: { ...neueLichtung(), gesehen: wachstum(k) } }), false);
});

test('Aufstellen und wegräumen: in Grenzen, höchstens dreißig, der Begleiter bleibt', () => {
  let l = stelle(neueLichtung(), 'zehn', -20, 300);
  assert.deepEqual(l.plaetze.zehn, [8, 94]);
  assert.deepEqual(raeumeWeg(l, 'zehn').plaetze, {});
  l = stelle(l, 'ich', 50, 50);
  assert.equal(raeumeWeg(l, 'ich'), l);
  assert.equal(stelle(l, 'f0', 50, 50), l, 'ein Fundstück, das es noch nicht gibt');
  assert.equal(stelle(l, 'unsinn', 50, 50), l);
  for (const { id } of ORTE) l = stelle(l, id, ...freierPlatz(l));
  assert.equal(Object.keys(l.plaetze).length, PLAETZE_MAX + 1);
  assert(istVoll(l));
  assert.deepEqual(stelle(l, 'zehn', 40, 60).plaetze.zehn, [40, 60], 'umstellen geht immer');
  const orte = Object.values(l.plaetze).map(String);
  assert.equal(new Set(orte).size, orte.length, 'freierPlatz stellt nichts aufeinander');
});

test('Ein neuer Tag bringt genau ein Päckchen, wenn das Kind davor gespielt hat', () => {
  let a = kind();
  const komme = (tag) => { const k = aktives(a), l = nachNeuemTag(k, tag); a = mitLichtung(a, 1, l); return l.wartet; };
  assert.equal(komme(100), 0, 'noch nie gespielt');
  a = runde(a, 100);
  assert.equal(komme(100), 0, 'am selben Tag');
  assert.equal(komme(101), 1);
  assert.equal(komme(101), 1, 'nicht zweimal');
  assert.equal(komme(102), 1, 'ohne zu spielen kein neues');
  a = runde(a, 102);
  assert.equal(komme(130), 2, 'nach vier Wochen dasselbe wie nach einem Tag, und das alte wartet noch');
});

test('Päckchen auspacken, bis alle Fundstücke da sind', () => {
  let l = neueLichtung();
  assert.equal(packeAus(l), l);
  for (let i = 0; i < FUNDE_MAX + 5; i++) l = bringePaeckchen(l);
  assert.equal(l.wartet, FUNDE_MAX);
  for (let i = 0; i < FUNDE_MAX + 5; i++) l = packeAus(l);
  assert.deepEqual([l.funde, l.wartet], [FUNDE_MAX, 0]);
  assert.equal(bringePaeckchen(l), l);
});

test('Die Lichtung überlebt Speichern und Lesen, Kaputtes fällt heraus', () => {
  let a = mitStand(kind(), 1, 'zehn', { gewachsen: 2, zurueck: false, schwer: {} });
  assert.equal('lichtung' in aktives(a), false);
  a = mitLichtung(a, 1, stelle(packeAus(bringePaeckchen(lichtungVon(aktives(a)))), 'f0', 30, 60));
  assert.deepEqual(leseAblage(JSON.stringify(a)), a);
  assert.deepEqual(pruefeLichtung({ plaetze: { zehn: [1], f3: [40, 50], x: [40, 50], mal: ['a', 2], plus: [40, 50] }, funde: 2, wartet: -1, runde: 'x' }),
    { plaetze: { plus: [40, 50] }, funde: 2, wartet: 0, runde: 0, gesehen: 0 });
  for (const kaputt of [null, 5, [], { plaetze: 7 }]) assert.deepEqual(pruefeLichtung(kaputt), neueLichtung());
});
