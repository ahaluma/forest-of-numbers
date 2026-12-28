// Die Welt: welche Orte es gibt und welcher Weg wohin führt (docs/konzept.md, Entscheidung 4).
// Ein Weg öffnet sich, wenn der Baum am Ort davor weit genug gewachsen ist. Das entspricht einer Kante im Aufgabenwald.
import { neuerStand } from './ort.mjs';

// braucht: { ort, gewachsen }: Dieser Ort öffnet sich, wenn der Baum dort so weit gewachsen ist.
// „Zehner und Einer“ baut auf der vollen 10 auf. Wer sie im Bild und mit Zeichen kennt (drei Phasen), kann bündeln.
export const ORTE = [
  { id: 'zehn', braucht: null },
  { id: 'stellen', braucht: { ort: 'zehn', gewachsen: 3 } },
  // „Malnehmen als Reihen“ hat Ergebnisse bis 50. Dafür braucht das Kind die zweistelligen Zahlen.
  { id: 'mal', braucht: { ort: 'stellen', gewachsen: 3 } },
];

// staende: { zehn: { gewachsen }, … }. Fehlt ein Ort darin, ist sein Baum noch ein Keim.
export function offen(id, staende) {
  const ort = ORTE.find((o) => o.id === id);
  if (!ort) return false;
  return !ort.braucht || (staende[ort.braucht.ort] ?? neuerStand()).gewachsen >= ort.braucht.gewachsen;
}
