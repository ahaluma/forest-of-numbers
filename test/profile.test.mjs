// Profile, Spielstand je Kind und Anpassen (Entscheidungen 8 und 9).
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALTER, NAME_MAX, PROFILE_MAX, FARBEN, VERLAUF_MAX, neueAblage, leseAblage, legeAn, waehle, entferne, aktives, mitStand, mitRunde, putzeName, gueltig } from '../src/profile.mjs';
import { neuerStand, nachPhase, naechstePhase, merke, passeAn, SCHWER_MAX, SCHWER_JE_RUNDE } from '../src/ort.mjs';
import { ORTE, offen, dran } from '../src/welt.mjs';
import { zufall } from '../src/zufall.mjs';
import * as zehn from '../src/orte/zehn.mjs';
import * as stellen from '../src/orte/stellen.mjs';
import * as mal from '../src/orte/mal.mjs';

test('Ein Kind anlegen: Name und Alter müssen stimmen, das neue Kind ist das aktive', () => {
  let a = legeAn(neueAblage(), { name: '  Mira  ', alter: 7, farbe: FARBEN.at(2) });
  assert.deepEqual(a.profile, [{ id: 1, name: 'Mira', alter: 7, farbe: FARBEN.at(2), staende: {}, verlauf: [], runden: 0 }]);
  assert.equal(aktives(a).name, 'Mira');
  assert.equal(legeAn(a, { name: '   ', alter: 7 }), a, 'ohne Namen kein Kind');
  assert.equal(legeAn(a, { name: 'Tom', alter: 5 }), a, 'nur 6 bis 12 Jahre');
  a = legeAn(a, { name: 'आरव', alter: 12, farbe: 'x' });
  assert.equal(a.profile.at(1).name, 'आरव', 'Namen in jeder Schrift');
  assert.equal(a.profile.at(1).farbe, FARBEN.at(0));
  assert.equal(a.aktiv, 2);
  assert.equal(putzeName('x'.repeat(40)).length, NAME_MAX);
  assert.equal(gueltig({ name: 'A', alter: ALTER.at(0) }), true);
});

test('Mehrere Kinder: wählen, entfernen, höchstens acht, jedes mit eigenem Stand', () => {
  let a = neueAblage();
  for (let i = 0; i < PROFILE_MAX + 2; i++) a = legeAn(a, { name: `K${i}`, alter: 8 });
  assert.equal(a.profile.length, PROFILE_MAX);
  a = waehle(a, 3);
  a = mitStand(a, 3, 'zehn', { ...neuerStand(), gewachsen: 2 });
  assert.equal(aktives(a).staende.zehn.gewachsen, 2);
  assert.deepEqual(a.profile.at(0).staende, {}, 'die anderen Kinder bleiben unberührt');
  a = entferne(a, 3);
  assert.equal(a.aktiv, null);
  assert.equal(a.profile.length, PROFILE_MAX - 1);
  assert.equal(legeAn(a, { name: 'Neu', alter: 6 }).aktiv, PROFILE_MAX + 1, 'eine Nummer wird nie zweimal vergeben, solange es höhere gibt');
  assert.equal(waehle(a, 99), a);
});

test('Speichern und lesen: Der Text kommt gleich zurück, Kaputtes fällt heraus', () => {
  let a = legeAn(neueAblage(), { name: 'Mira', alter: 7, farbe: FARBEN.at(1) }, { zehn: { gewachsen: 3 } });
  a = mitRunde(a, 1, { ort: 'zehn', phase: 'anwenden', ergebnis: ['ohne', 'ohne', 'mit', 'falsch'], jetzt: 86400000 * 3 + 5 });
  assert.deepEqual(aktives(a).verlauf, [{ tag: 3, ort: 'zehn', phase: 'anwenden', ohne: 2, mit: 1, falsch: 1 }]);
  assert.deepEqual(leseAblage(JSON.stringify(a)), a);
  assert.deepEqual(leseAblage(null), neueAblage());
  assert.deepEqual(leseAblage('{'), neueAblage());
  const kaputt = { profile: [{ id: 1, name: '', alter: 7 }, { id: 2, name: 'Ok', alter: 9, staende: { zehn: { gewachsen: 99 } } }, { id: 2, name: 'Doppelt', alter: 9 }], aktiv: 1 };
  const gelesen = leseAblage(JSON.stringify(kaputt));
  assert.deepEqual(gelesen.profile.map((p) => p.name), ['Ok']);
  assert.equal(gelesen.aktiv, null);
  assert.deepEqual(gelesen.profile.at(0).staende.zehn, neuerStand());
  for (let i = 0; i < VERLAUF_MAX + 5; i++) a = mitRunde(a, 1, { ort: 'zehn', phase: 'entdecken', ergebnis: [] });
  assert.equal(aktives(a).verlauf.length, VERLAUF_MAX);
});

test('Start nach Alter: Was zum Alter passt, ist offen, und dort geht es weiter', () => {
  assert.deepEqual(ORTE.map((o) => o.ab), [...ORTE.map((o) => o.ab)].sort((a, b) => a - b), 'die Orte stehen nach Alter');
  assert.equal(offen('stellen', {}, 6), false);
  assert.equal(offen('stellen', {}, 7), true);
  assert.equal(offen('mal', {}, 7), false);
  assert.equal(offen('mal', {}, 12), true);
  assert.equal(dran({}, 6), 'zehn');
  assert.equal(dran({}, 7), 'stellen');
  assert.equal(dran({}, 8), 'mal');
  assert.equal(dran({}, 11), 'negativ');
  assert.equal(dran({}, 12), 'negativ', 'ältere Kinder beginnen am ersten Ort der ältesten Stufe');
  const fertigAb = (alter) => Object.fromEntries(ORTE.filter((o) => o.ab >= alter).map((o) => [o.id, { gewachsen: 4 }]));
  assert.equal(dran(fertigAb(11), 12), 'schriftgeteilt', 'danach der erste Ort der nächstjüngeren Stufe');
  // Der Weg läuft innerhalb einer Stufe immer vorwärts
  for (const alter of [6, 9, 12]) {
    const staende = {}, folge = [];
    for (let id = dran(staende, alter); id; id = dran(staende, alter)) { folge.push(ORTE.findIndex((o) => o.id === id)); staende[id] = { gewachsen: 4 }; }
    assert.equal(folge.length, ORTE.length, 'jeder Ort kommt einmal dran');
    folge.slice(1).forEach((n, i) => assert(n > folge[i] || ORTE[n].ab < ORTE[folge[i]].ab, `${alter}: ${ORTE[folge[i]].id} → ${ORTE[n].id}`));
  }
  assert.equal(dran({ zehn: { gewachsen: 3 } }, 6), 'zehn', 'der eigene Ort ist noch nicht ausgewachsen');
  assert.equal(dran({ zehn: { gewachsen: 4 } }, 6), 'plus');
  assert.equal(dran(Object.fromEntries(ORTE.map((o) => [o.id, { gewachsen: 4 }])), 6), null);
});

test('Anpassen: Nach einem nicht bestandenen Anwenden geht es zuerst zurück zum Bild', () => {
  let s = { ...neuerStand(), gewachsen: 3 };
  s = nachPhase(s, 'anwenden', false);
  assert.equal(s.gewachsen, 3);
  assert.equal(naechstePhase(s), 'verbinden');
  s = nachPhase(s, 'verbinden');
  assert.equal(naechstePhase(s), 'anwenden');
  assert.equal(s.gewachsen, 3, 'Wiederholen lässt den Baum nicht wachsen');
  s = nachPhase(s, 'anwenden');
  assert.equal(s.gewachsen, 4);
  assert.equal(naechstePhase(nachPhase(s, 'anwenden', false)), 'anwenden', 'ein ausgewachsener Baum schickt nicht mehr zurück');
});

test('Anpassen: Was schwerfällt, wird gemerkt und kommt im nächsten Anwenden wieder', () => {
  let s = neuerStand();
  s = merke(s, 'a+_|7', 'falsch');
  s = merke(s, 'a+_|7', 'mit');
  assert.deepEqual(s.schwer, { 'a+_|7': 2 });
  for (let i = 0; i < 5; i++) s = merke(s, 'a+_|7', 'falsch');
  assert.equal(s.schwer['a+_|7'], SCHWER_MAX);
  for (let i = 0; i < SCHWER_MAX; i++) s = merke(s, 'a+_|7', 'ohne');
  assert.deepEqual(s.schwer, {}, 'dreimal ohne Hilfe, und sie gilt nicht mehr als schwer');
  assert.deepEqual(merke(s, 'x', 'ohne').schwer, {});

  for (const [logik, schwer] of [[zehn, { '10-a|3': 3, '_+a|8': 1, 'a+_|2': 2, 'a+_|5': 1, 'quatsch': 3 }], [stellen, { 'Z+_|47': 2, '_+E|93': 3 }], [mal, { 'mal|4|10': 1, 'mal|9|9': 3 }]]) {
    for (let seed = 1; seed <= 50; seed++) {
      const liste = logik.raetselFuer('anwenden', seed), neu = passeAn(liste, schwer, logik, zufall(seed));
      const schluessel = neu.map(logik.schluessel);
      assert.equal(neu.length, liste.length);
      assert.equal(new Set(schluessel).size, neu.length, 'keine Rechnung doppelt');
      const gueltige = Object.keys(schwer).filter((k) => logik.ausSchluessel(k));
      const drin = gueltige.filter((k) => schluessel.includes(k)).length;
      assert(drin >= Math.min(gueltige.length, SCHWER_JE_RUNDE), `seed ${seed}: nur ${drin} schwere Rechnungen in der Runde`);
      for (const r of neu) assert.equal(logik.pruefe(r, logik.loesung(r)).richtig, true);
    }
    const liste = logik.raetselFuer('anwenden', 1);
    assert.equal(passeAn(liste, {}, logik, zufall(1)), liste, 'ohne Schweres bleibt die Runde, wie sie ist');
  }
});

test('Jede Rechnung aus Anwenden lässt sich an ihrem Schlüssel wiedererkennen', () => {
  for (const logik of [zehn, stellen, mal]) for (const r of logik.raetselFuer('anwenden', 3)) {
    assert.deepEqual(logik.ausSchluessel(logik.schluessel(r)), r);
  }
  assert.equal(zehn.ausSchluessel('a+_|10'), null);
  assert.equal(stellen.ausSchluessel('Z+E|30'), null);
  assert.equal(mal.ausSchluessel('plus|2|3'), null);
});
