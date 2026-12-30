// Forest of Numbers, Ort „Körper und Netze“ (Entscheidung 78): die Logik der vier Phasen und die gezeichneten Netze.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AEHNLICH, ANFANG, KOERPER, TEILE, aendere, zaehlt, raetselFuer, loesung, pruefe, zeile, schluessel, ausSchluessel } from '../src/orte/koerper.mjs';
import './dom.mjs';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

test('Jeder Körper heißt nach seinen Flächen und hat drei ähnliche', () => {
  assert.deepEqual(TEILE['3▬2▲'], [[3, '▬'], [2, '▲']]);
  for (const k of KOERPER) {
    assert.equal(TEILE[k].map((t) => t.join('')).join(''), k);
    assert.equal(new Set(AEHNLICH[k]).size, 3);
    assert(AEHNLICH[k].every((x) => x !== k && KOERPER.includes(x)));
  }
});

test('Das gezeichnete Netz hat genau die Flächen des Körpers', async () => {
  const { netz } = await import('../app/koerper.mjs');
  for (const k of KOERPER) {
    const gezeichnet = {};
    netz(k, 0, 0, 10, { klasse: (form, nr) => { gezeichnet[form] = nr; return ''; } });
    assert.deepEqual(gezeichnet, Object.fromEntries(TEILE[k].map(([n, form]) => [form, n])), k);
  }
});

test('Lösung und Zeile je Frage', () => {
  assert.equal(loesung({ frage: 'teile', k: '4▲1■', i: 0 }), 4);
  assert.equal(loesung({ frage: 'netz', k: '4▲1■', i: 0 }), '4▲1■');
  assert.deepEqual(zeile({ frage: 'teile', k: '4▲1■', i: 0 }), [{ koerper: '4▲1■' }, '=', null, { form: '▲' }, '+', 1, { form: '■' }]);
  assert.deepEqual(zeile({ frage: 'koerper', k: '6■' }), [{ netz: '6■' }, '→', null]);
});

test('Freies Spiel: reihum, Punkte gibt es fürs Aufklappen', () => {
  assert.equal(aendere(ANFANG, 'nr', -1).nr, KOERPER.length - 1);
  assert.equal(zaehlt(ANFANG), false);
  const auf = aendere(ANFANG, 'auf');
  assert.equal(zaehlt(auf), true);
  assert.equal(aendere(auf, 'nr', 1).auf, false);
});

test('Jede Phase: keine Aufgabe doppelt, im Anwenden vier Zuordnungen und sechsmal zählen', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) {
    const liste = raetselFuer(phase, seed);
    assert.equal(new Set(liste.map((x) => `${x.frage}|${x.k}|${x.i}`)).size, liste.length);
    if (phase === 'anwenden') assert.equal(liste.filter((x) => x.frage === 'teile').length, 6);
    // Der ähnlichste Körper steht immer unter den Angeboten
    for (const x of liste.filter((y) => y.frage !== 'teile')) assert(x.wahl.includes(AEHNLICH[x.k][0]));
  }
});

test('Schlüssel und Prüfen: Unsinn fällt heraus', () => {
  for (const kaputt of ['', 'teile|6■', 'teile|4▲1■|1', 'teile|4▲1■|2', 'netz|6■|6■|4▲', 'netz|6■|4▲|4▲1■|1▬2●', 'netz|6■|6■|6■|4▲', 'anders|6■|0']) assert.equal(ausSchluessel(kaputt), null, kaputt);
  const x = ausSchluessel('netz|6■|6■|4▲|4▲1■');
  assert.equal(schluessel(x), 'netz|6■|6■|4▲|4▲1■');
  assert.equal(pruefe(x, '6■').richtig, true);
  assert.deepEqual(pruefe(x, 'Unsinn'), { richtig: false, antwort: null });
  assert.equal(pruefe(ausSchluessel('teile|6■|0'), '').richtig, false);
});
