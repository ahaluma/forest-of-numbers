// Das Abenteuer (Entscheidungen 89 und 90): Wege, Aufträge, Sterne, Üben in kleinen Stücken und Töne.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A from '../src/abenteuer.mjs';
import { ORTE, offen } from '../src/welt.mjs';
import { neuerStand, naechstePhase } from '../src/ort.mjs';
import { zufall } from '../src/zufall.mjs';

const lies = (d) => readFileSync(new URL(`../${d}`, import.meta.url), 'utf8');
const alleAuf = Object.fromEntries(A.HINDERNISSE.map((h) => [h.id, true]));
const reif = (n = 4) => ({ ...neuerStand(), gewachsen: n });

test('Die Landschaft hängt zusammen, und jedes Hindernis liegt zwischen seinen zwei Bereichen', () => {
  assert.equal(A.erreichbar(alleAuf).size, Object.keys(A.BEREICHE).length);
  for (const h of A.HINDERNISSE) {
    assert.equal(A.bereichBei(h.a.x, h.a.y), h.von, h.id);
    assert.equal(A.bereichBei(h.b.x, h.b.y), h.nach, h.id);
  }
  for (const s of A.STATIONEN) { assert.equal(A.bereichBei(s.steh.x, s.steh.y), s.bereich); assert(ORTE.some((o) => o.id === s.ort)); }
  // Jede Station liegt für ein Kind von 9 Jahren offen
  for (const s of A.STATIONEN) assert(offen(s.ort, {}, 9), s.ort);
});

test('Der Fuchs läuft über offene Hindernisse und bleibt vor dem ersten geschlossenen stehen', () => {
  const garten = A.STATIONEN.find((s) => s.id === 'garten').steh;
  assert.equal(A.weg(A.START, garten, {}).zu, 'h1');
  assert.equal(A.weg(A.START, garten, { h1: true, h3: true }).zu, 'h5');
  const ganz = A.weg(A.START, garten, alleAuf);
  assert.equal(ganz.zu, null);
  assert.deepEqual(ganz.halte.at(-1), garten);
  assert.deepEqual(A.weg(A.START, { x: 100, y: 1900 }, {}).halte, [{ x: 100, y: 1900 }]);
});

test('Von jedem Stand aus wartet immer etwas, für jedes Alter', () => {
  for (const alter of [6, 7, 8, 9, 10, 11, 12]) for (const auf of [{}, { h1: true }, alleAuf]) {
    const { wartet } = A.verteile({ staende: {}, alter, runden: 0 }, { ...A.neuesAbenteuer(), auf }, zufall(alter));
    assert(Object.keys(wartet).length > 0, `${alter} Jahre, ${Object.keys(auf)}`);
  }
});

test('Aufträge bleiben, bis sie gelöst sind, und zwei Aufgaben hintereinander kommen aus verschiedenen Orten', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const kind = { staende: { mal: reif(), einmaleins: reif(), plus: reif() }, alter: 9, runden: 40 };
    let ab = A.neuesAbenteuer(kind.staende);
    ab = { ...ab, auf: { h1: true } };
    let letzter = null;
    for (let i = 0; i < 12; i++) {
      const eins = A.verteile(kind, ab, zufall(seed * 100 + i)), zwei = A.verteile(kind, eins.abenteuer, zufall(seed * 100 + i + 50));
      assert.deepEqual(zwei.wartet, eins.wartet, 'das Bild in der Sprechblase wechselt');
      const [platz, t] = Object.entries(eins.wartet).filter(([p]) => p.startsWith('h'))[0];
      assert.notEqual(t.ort, letzter);
      letzter = t.ort;
      ab = A.nachAufgabe({ ...eins.abenteuer, auf: { h1: true } }, platz, t.ort, 0);
    }
  }
});

test('Eine Station macht Pause, bis anderswo etwas gelöst ist', () => {
  const kind = { staende: { rest: reif(1) }, alter: 9, runden: 1 };
  const ab = A.nachAufgabe({ ...A.neuesAbenteuer(), auf: { h1: true } }, 'teich', 'rest', 1);
  assert(!A.verteile(kind, ab, zufall(1)).wartet.teich);
  assert(A.verteile(kind, A.nachAufgabe(ab, 'h2', 'mal', 1), zufall(1)).wartet.teich);
});

test('Sterne kommen nur dazu. Zeigt die Hand die Lösung, gibt es keinen, und das Hindernis bleibt zu', () => {
  const ab = A.neuesAbenteuer({ mal: reif(3), rest: reif(2) });
  assert.equal(ab.sterne, 5);
  const gut = A.nachAufgabe(ab, 'h1', 'mal', 1), nicht = A.nachAufgabe(ab, 'h1', 'mal', 0);
  assert.equal(gut.sterne, 6); assert.equal(gut.auf.h1, true);
  assert.equal(nicht.sterne, 5); assert(!nicht.auf.h1); assert(!nicht.auftraege.h1);
  assert.equal(A.geschenke(4), 0); assert.equal(A.geschenke(5), 1);
});

test('Entdecken kommt Rätsel für Rätsel und wächst erst, wenn alle gelöst sind', () => {
  let s = reif(1), fertig = null;
  assert.equal(naechstePhase(s), 'entdecken');
  for (let i = 0; i < 5; i++) { assert.equal(s.gewachsen, 1); ({ stand: s, fertig } = A.nachRaetsel(s, { phase: 'entdecken', seed: 3, von: 5 }, 'ohne', 2)); }
  assert.equal(s.gewachsen, 2); assert.equal(fertig.length, 5);
});

test('Wiederholen: zwei Aufgaben je Ort, nach sechs Aufgaben ist eine Runde gespielt', () => {
  let ab = A.neuesAbenteuer(), runden = 0;
  for (let i = 0; i < 6; i++) {
    const e = A.nachWieder(ab, reif(), ['mal', 'plus', 'uhr'][Math.floor(i / 2)], '2×3', 'ohne', 10);
    ab = e.abenteuer;
    if (e.runde) runden += 1;
  }
  assert.equal(runden, 1); assert.deepEqual(ab.geuebt, []); assert.deepEqual(ab.wieder, {});
});

test('Ein kaputter oder fremder Stand wird zu einem spielbaren', () => {
  for (const a of [null, 7, 'x', [], { sterne: -1 }, { sterne: 'x' }]) assert.deepEqual(A.pruefeAbenteuer(a), A.neuesAbenteuer());
  const p = A.pruefeAbenteuer({ sterne: 3, auf: { h1: true, h9: true, h2: 1 }, fuchs: { x: 560, y: 300 }, auftraege: { h2: { ort: 'gibtesnicht', art: 'warm' }, h3: { ort: 'mal', art: 'warm' } }, zuletzt: 'x', gesehen: ['mal', 'mal', 5], wieder: { mal: ['ohne', 'mit'] }, geuebt: [1] });
  assert.deepEqual(p.auf, { h1: true });
  assert.deepEqual(p.fuchs, A.START, 'der Fuchs steht nie hinter einem geschlossenen Hindernis');
  assert.deepEqual(p.auftraege, { h3: { ort: 'mal', art: 'warm' } });
  assert.deepEqual([p.zuletzt, p.gesehen, p.wieder, p.geuebt], [[], ['mal'], {}, []]);
  assert.deepEqual(A.pruefeAbenteuer(JSON.parse(JSON.stringify(p))), p);
});

test('Ton gibt es nur im Abenteuer, mit Knopf zum Stummschalten und ohne Tondateien. Die Karte bleibt still', () => {
  const spiel = lies('app/abenteuer/spiel.mjs'), ton = lies('app/abenteuer/ton.mjs');
  assert.match(spiel, /tonknopf\(\)\);/);
  assert.match(spiel, /visibilitychange/);
  assert.doesNotMatch(ton, /new Audio\(|fetch\(|\.mp3|\.ogg/);
  assert.doesNotMatch(lies('app/spiel.mjs'), /setzeTon|ton\.mjs/);
  assert.doesNotMatch(lies('index.html'), /abenteuer/);
});

test('Die Seite des Abenteuers zeigt keinen Text, und die Sterne stehen oben im Kopf', () => {
  const html = lies('abenteuer.html');
  assert.equal(html.slice(html.indexOf('<body>')).replace(/<[^>]*>/g, '').trim(), '');
  assert.match(html, /<html lang="und">/);
  assert.match(lies('app/abenteuer/spiel.mjs'), /class: 'kopf' \}, ich, sternKnopf/);
  assert.match(lies('sw.js'), /'abenteuer\.html'/);
});
