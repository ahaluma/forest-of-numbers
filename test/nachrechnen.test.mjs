// Rechnung gegen Lösung (Entscheidung 104): Dieser Test setzt die Lösung in die Rechenzeile ein und rechnet sie aus wie ein
// Taschenrechner, ohne etwas aus src/orte/ zu benutzen. Orte ohne Rechnung (Muster, Formen …) prüft test/bild.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ORTE } from '../src/welt.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 1000 : 100 }, (_, i) => i + 1);
const EINHEIT = { cm: 1, m: 100, g: 1, kg: 1000, mℓ: 1, ℓ: 1000, '°': 1, '%': 0.01, min: 1 };
// Hier steht in keiner Rechenzeile etwas zum Ausrechnen.
const OHNE = ['kette', 'formen', 'balken', 'koerper', 'drehen', 'runden', 'teiler', 'kombi', 'vierecke', 'achsen', 'dreieckarten', 'koordinaten', 'symmetrie', 'wachsen', 'anteil', 'chance'];

// Eine Seite als Zahl. Uhrzeiten zählen in Minuten.
function wert(teile) {
  let text = '';
  teile.forEach((t, i) => {
    if (t in EINHEIT) { text += `*${EINHEIT[t]}`; return; }
    // Zwei Größen nebeneinander gehören zusammen: 1 m 30 cm
    if (teile[i - 1] in EINHEIT && /^\d/.test(t)) text += '+';
    // Ein Doppelpunkt für sich ist ein Verhältnis, in 11:35 eine Uhrzeit
    text += t === ':' ? '/' : t;
  });
  text = text.replace(/\s/g, '').replace(/(\d+):(\d+)/g, (_, h, m) => `(${Number(h) * 60 + Number(m)})`).replace(/(\d)°/g, '$1').replace(/(\d+)%/g, '$1*0.01')
    .replaceAll(',', '.').replaceAll('−', '-').replaceAll('×', '*').replaceAll('÷', '/');
  assert.match(text, /^[-+*/().\d]+$/, `Das lässt sich nicht nachrechnen: ${text}`);
  // 0:05 und 08 sind keine Rechenfehler, nur eine andere Schreibweise
  return Function(`return ${text.replace(/(?<![\d.])0+(?=\d)/g, '')}`)();
}
function stimmt(teile, loesung) {
  const setze = (t) => (t === null ? String(loesung) : Array.isArray(t) ? `(${t.map(setze).join('/')})` : String(t)), voll = teile.map(setze), seiten = [[]], zeichen = [];
  for (const t of voll) if (['=', '<', '>'].includes(t)) { zeichen.push(t); seiten.push([]); } else seiten.at(-1).push(t);
  const w = seiten.map(wert);
  return zeichen.every((z, i) => { const d = w[i] - w[i + 1]; return z === '=' ? Math.abs(d) < 1e-9 : z === '<' ? d < -1e-9 : d > 1e-9; });
}

test('Der Taschenrechner erkennt richtige und falsche Rechnungen', () => {
  assert(stimmt([1, 'm', 40, 'cm', '=', null, 'cm'], 140) && !stimmt([1, 'm', 40, 'cm', '=', null, 'cm'], 104));
  assert(stimmt([[1, 2], '=', [null, 6]], 3) && !stimmt([[1, 2], '=', [null, 6]], 2));
  assert(stimmt(['11:35', '+', 20, 'min', '=', '11:', null], 55) && !stimmt(['9:40', '+', null, 'min', '=', '10:00'], 40));
  assert(stimmt([[2, 5], null, [3, 5]], '<') && !stimmt([[2, 5], null, [3, 5]], '>'));
  assert(stimmt(['94 000', '=', null, '0 000', '+', '4 000'], 9) && !stimmt([26, '−', 2, '×', 5, '=', null], 120));
});

for (const { id } of ORTE.filter((o) => !OHNE.includes(o.id))) test(`${id}: Mit der Lösung stimmt jede Rechnung`, async () => {
  const { raetselFuer, loesung, zeile } = await import(`../src/orte/${id}.mjs`);
  let geprueft = 0;
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden', 'anwenden']) for (const r of raetselFuer(phase, seed)) {
    // „17 = ☐ × 4 + ☐“ mit beiden Feldern auf einmal: Dort steht die Antwort als zwei Ziffern im Bild.
    if (id === 'rest' && r.frage === 'beide') continue;
    const teile = zeile(r), L = loesung(r);
    if (!teile || !(teile.includes('=') || ['<', '>', '='].includes(L)) || teile.some((t) => t && typeof t === 'object' && !Array.isArray(t))) continue;
    // Nach der Uhr kommt nach 12 wieder 1: 12:40 + 20 min = 1:00
    const nachZwoelf = id === 'uhr' && r.h === 12 && r.frage === 'voll';
    // Bei „Plus und Minus mit Komma“ tippt das Kind die Zehntel, das Komma steht schon im Feld.
    assert(stimmt(nachZwoelf ? teile.map((t) => (t === '1:00' ? '13:00' : t)) : teile, id === 'dezimalplus' ? L / 10 : L), `${id}: ${JSON.stringify(teile)} mit ${JSON.stringify(L)}`);
    geprueft += 1;
  }
  assert(geprueft > 100, `nur ${geprueft} Rechnungen`);
});
