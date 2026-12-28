// Was für jeden Ort gleich ist (docs/konzept.md): Ein Ort ist eine Idee in vier Phasen. Nur Anwenden zählt, mit der
// Regel der Station. Der Stand eines Ortes ist, wie weit sein Baum gewachsen ist.
// Jeder Ort unter src/orte/ liefert dazu: raetselFuer(phase, seed), beispiel(), loesung(raetsel),
// pruefe(raetsel, antwort) und zeile(raetsel).
import { STATION, bewerteStation } from './regeln.mjs';

export const PHASEN = ['spielen', 'entdecken', 'verbinden', 'anwenden'];
// Nach so vielen falschen Versuchen zeigt die Hand die Lösung (wie die dritte Hilfe im Konzept).
export const VERSUCHE = 2;

// ---------- Anwenden: zählen wie eine Station ----------
// Je Frage: 'ohne' (beim ersten Versuch, ohne das Bild zu öffnen), 'mit' (selbst gelöst, aber mit Bild oder im
// zweiten Versuch), 'falsch' (die Hand hat die Lösung gezeigt).
export function wertung({ versuche, hilfe, gezeigt }) {
  if (gezeigt) return 'falsch';
  return versuche === 1 && !hilfe ? 'ohne' : 'mit';
}
export const FRAGEN = STATION.fragen;
export const bestanden = (antworten) => bewerteStation(antworten) === 'gekonnt';

// ---------- Stand des Ortes ----------
// gewachsen: wie viele Phasen geschafft sind (0 bis 4). So groß ist der Baum, und dort geht es weiter.
export const neuerStand = () => ({ gewachsen: 0 });
export function leseStand(text) {
  try {
    const s = JSON.parse(text ?? 'null');
    return Number.isInteger(s?.gewachsen) && s.gewachsen >= 0 && s.gewachsen <= PHASEN.length ? { gewachsen: s.gewachsen } : neuerStand();
  } catch { return neuerStand(); }
}
// Eine Phase ist geschafft. Der Baum wächst nur, wenn es die nächste offene war: Wiederholen lässt ihn nicht schrumpfen.
export function nachPhase(stand, phase, geschafft = true) {
  const i = PHASEN.indexOf(phase);
  return geschafft && i === stand.gewachsen ? { gewachsen: stand.gewachsen + 1 } : stand;
}
// Was als Nächstes dran ist: die erste offene Phase, danach immer wieder Anwenden.
export const naechstePhase = (stand) => PHASEN.at(Math.min(stand.gewachsen, PHASEN.length - 1));
