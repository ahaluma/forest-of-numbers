// Raten bringt nicht weiter (Entscheidung 100, Regel 43).
import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAGEN, urteil, verstanden, nachPhase, naechstePhase, neuerStand, pruefeStand } from '../src/ort.mjs';
import { ORTE } from '../src/welt.mjs';
import { stufenZahl, uebungsrunde } from '../src/uebungsstufen.mjs';
import { zufall } from '../src/zufall.mjs';

const o = 'ohne', m = 'mit', f = 'falsch';

test('Entdecken und Verbinden: Ein Fehler ist erlaubt, zwei nicht', () => {
  assert.equal(verstanden([o, o, o, o, o]), true);
  assert.equal(verstanden([o, m, o, o, o]), true);
  assert.equal(verstanden([o, o, o, o, o, f]), true);
  assert.equal(verstanden([o, m, o, m, o]), false, 'im zweiten Versuch richtig ist geraten oder unsicher');
  assert.equal(verstanden([f, f, f, f, f]), false);
  assert.equal(verstanden([]), false);
});

test('Eine nicht geschaffte Phase kommt noch einmal, und nichts wird weggenommen', () => {
  for (const [phase, gewachsen] of [['entdecken', 1], ['verbinden', 2]]) {
    const s = { ...neuerStand(), gewachsen, mitten: { phase, seed: 3, von: 5, ergebnis: [f] } }, nach = nachPhase(s, phase, false);
    assert.deepEqual(nach, { ...neuerStand(), gewachsen });
    assert.equal(naechstePhase(nach), phase);
    assert.equal(nachPhase(s, phase, true).gewachsen, gewachsen + 1);
  }
  const zurueck = { ...neuerStand(), gewachsen: 3, zurueck: true };
  assert.equal(naechstePhase(nachPhase(zurueck, 'verbinden', false)), 'verbinden', 'auch der Weg zurück zum Bild verlangt Verstehen');
  assert.equal(naechstePhase(nachPhase(zurueck, 'verbinden', true)), 'anwenden');
});

test('Anwenden: Ausgewählte Antworten brauchen sechs hintereinander, getippte vier', () => {
  const wahl = Array(FRAGEN).fill(true), folge = (n) => Array(n).fill(o);
  assert.equal(urteil(folge(5), wahl), null);
  assert.equal(urteil(folge(6), wahl), 'gekonnt');
  assert.equal(urteil(folge(4), Array(FRAGEN).fill(false)), 'gekonnt');
  assert.equal(urteil(folge(4), [true, false, false, false]), null, 'gemischt: eine gewählte Antwort zählt weniger');
  assert.equal(urteil(folge(5), [true, false, false, false, false]), 'gekonnt');
  assert.equal(urteil([m, m, m, m], wahl), null, 'sechs am Stück gehen noch');
  assert.equal(urteil([m, m, m, m, m], wahl), 'nochmal');
  assert.equal(urteil([o, o, m, o, o, o, m, o, o, o], wahl), 'gekonnt', 'die Regel der Station gilt weiter');
});

test('Weggehen und Wiederkommen: Der Fehler und das offene Auge überleben Speichern und Lesen', () => {
  const lies = (mitten) => pruefeStand(JSON.parse(JSON.stringify({ ...neuerStand(), gewachsen: 1, mitten: { phase: 'entdecken', seed: 7, von: 5, ...mitten } }))).mitten;
  assert.deepEqual(lies({ ergebnis: [], versuche: 1 }), { phase: 'entdecken', seed: 7, von: 5, ergebnis: [], versuche: 1 }, 'schon am ersten Rätsel');
  assert.deepEqual(lies({ ergebnis: [o], hilfe: true }), { phase: 'entdecken', seed: 7, von: 5, ergebnis: [o], hilfe: true });
  assert.equal(lies({ ergebnis: [o], versuche: 99 }).versuche, 2);
  assert.deepEqual(lies({ ergebnis: [o], versuche: 'x', hilfe: 1 }), { phase: 'entdecken', seed: 7, von: 5, ergebnis: [o] });
  assert.equal(lies({ ergebnis: [] }), undefined);
});

// Wer rät, tippt irgendwo hin, immer auf denselben Platz oder immer auf dasselbe Zeichen. Eine getippte Zahl trifft er
// hier großzügig jedes neunte Mal.
test('An keinem Ort kommt weiter, wer nur rät', async () => {
  const RUNDEN = 150;
  for (const { id } of ORTE) {
    const l = await import(`../src/orte/${id}.mjs`);
    const phasen = [['entdecken', (s) => l.raetselFuer('entdecken', s)], ['verbinden', (s) => l.raetselFuer('verbinden', s)],
      ...Array.from({ length: stufenZahl(l) }, (_, k) => [`anwenden ${k + 1}`, (s) => uebungsrunde(l, k, s)])];
    for (const [phase, macht] of phasen) {
      const runden = Array.from({ length: RUNDEN }, (_, i) => macht(i * 13 + 1)), z = zufall(5);
      const werte = new Set(runden[0].flatMap((r) => r.wahl ?? []));
      const arten = [['irgendwo', (r) => z.mische([...r.wahl])[0]], ...[0, 1, 2].map((p) => [`Platz ${p + 1}`, (r) => r.wahl[p]]),
        ...(werte.size <= 5 ? [...werte].map((w) => [`immer ${w}`, (r) => (r.wahl.includes(w) ? w : r.wahl[0])]) : [])];
      for (const [art, rate] of arten) {
        const geschafft = runden.filter((liste) => {
          const e = liste.map((r) => ((r.wahl ? l.pruefe(r, rate(r)).richtig : z.mische([1, 2, 3, 4, 5, 6, 7, 8, 9])[0] === 1) ? o : f));
          if (!phase.startsWith('anwenden')) return verstanden(e);
          const auswahl = liste.map((r) => r.eingabe !== 'tasten');
          for (let n = 1; n <= e.length; n++) { const u = urteil(e.slice(0, n), auswahl); if (u) return u === 'gekonnt'; }
          return false;
        }).length;
        assert(geschafft / RUNDEN <= (phase === 'entdecken' ? 0.15 : 0.06), `${id}, ${phase}, ${art}: ${geschafft} von ${RUNDEN} Runden geschafft`);
      }
    }
  }
});
