// Schriftlich gerechnet wird untereinander, und getippt wird von rechts nach links (Entscheidung 102).
import test from 'node:test';
import assert from 'node:assert/strict';
import './dom.mjs';
import { wurzel } from '../app/basis.mjs';
import { zeigeRaetsel } from '../app/raetsel.mjs';

function starte(id, ort, schluessel) {
  const r = ort.logik.ausSchluessel(schluessel), rd = { phase: 'anwenden', liste: [r], nr: 0, ergebnis: [] };
  zeigeRaetsel(ort, rd, { zurueck() {}, fertig() {} });
  const alle = (klasse) => wurzel.alle().filter((k) => k.classList.contains(klasse));
  const tasten = alle('tasten')[0].alle().filter((k) => k.name === 'button');
  return { rd, alle, felder: () => alle('feld').map((k) => k.textContent), tippe: (t) => tasten.find((k) => (k.attr['aria-label'] ?? k.textContent) === t).hoerer.click() };
}
const lade = async (id) => (await import(`../app/orte/${id}.mjs`)).ort;

test('Schriftlich plus und minus: jede Ziffer steht in ihrer Spalte, zuerst kommen die Einer', async () => {
  for (const [id, schluessel, oben, unten, ziffern] of [['schriftlich', '463|471', '463', '471', ['4', '3', '9']], ['schriftminus', '934|471', '934', '471', ['3', '6', '4']]]) {
    const s = starte(id, await lade(id), schluessel), zeile = s.alle('untereinander')[0];
    assert(zeile, `${id}: Die Rechnung steht nicht untereinander`);
    assert.equal(zeile.children.filter((k) => /^\d$/.test(k.textContent)).map((k) => k.textContent).join(''), oben + unten);
    assert.deepEqual(s.felder(), ['', '', '']);
    s.tippe(ziffern[0]); assert.deepEqual(s.felder(), ['', '', ziffern[0]], `${id}: Die erste Ziffer gehört zu den Einern`);
    s.tippe(ziffern[1]); s.tippe('⌫'); assert.deepEqual(s.felder(), ['', '', ziffern[0]], `${id}: ⌫ nimmt die zuletzt getippte Ziffer weg`);
    s.tippe(ziffern[1]); s.tippe(ziffern[2]); s.tippe('5');
    assert.deepEqual(s.felder(), [...ziffern].reverse(), `${id}: Mehr als drei Ziffern gibt es nicht`);
    s.tippe('✓'); await new Promise((f) => setTimeout(f, 400));
    assert.deepEqual(s.rd.ergebnis, ['ohne'], `${id}: richtig ohne Hilfe`);
  }
});

test('Kürzere Zahlen stehen rechts, nach einem Fehler ist nur die falsche Ziffer rot', async () => {
  const s = starte('schriftlich', await lade('schriftlich'), '25|35');
  assert.deepEqual(s.alle('untereinander')[0].children.map((k) => k.textContent).slice(1, 8), ['', '2', '5', '+', '', '3', '5']);
  s.tippe('0'); s.tippe('5'); s.tippe('✓');
  assert.deepEqual(s.alle('feld').map((k) => k.classList.contains('schlecht')), [false, true, false], '50 statt 60: nur die Zehner sind falsch');
});
