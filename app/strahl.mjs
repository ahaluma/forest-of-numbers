// Forest of Numbers: ein Zahlenstrahl von 0 bis zum nächsten Zehner, mit Bögen und Marken. Für Orte mit Sprüngen
// (Entscheidungen 74 bis 76).
import { svg } from './basis.mjs';

const X0 = 54, BREIT = 212;
// max: die größte Zahl, die zu sehen sein muss. y: die Höhe der Linie. Bis 40 hat jede Zahl einen Strich.
export function achse(max, y) {
  const ende = Math.max(10, Math.ceil(max / 10) * 10), x = (n) => X0 + (n * BREIT) / ende, schritt = ende <= 40 ? 1 : 5;
  return {
    x, ende,
    teile: [svg('line', { class: 'strahl', x1: x(0), x2: x(ende), y1: y, y2: y }),
      Array.from({ length: ende / schritt + 1 }, (_, i) => i * schritt).map((n) => svg('line', { class: n % 10 ? 'strahl fein' : 'strahl', x1: x(n), x2: x(n), y1: y - (n % 10 ? 4 : 9), y2: y + (n % 10 ? 4 : 9) })),
      Array.from({ length: ende / 10 + 1 }, (_, i) => svg('text', { class: 'marke', x: x(i * 10), y: y + 27 }, String(i * 10)))],
    bogen: (von, bis, hoch, klasse = '') => svg('path', { class: `sprung ${klasse}`, d: `M${x(von)} ${y - 9}Q${(x(von) + x(bis)) / 2} ${y - 9 - 2 * hoch} ${x(bis)} ${y - 9}` }),
    // Ein roter Zeiger an der Stelle der Antwort. Was über das Ende hinausgeht, steht gleich dahinter.
    zeiger: (n) => svg('line', { class: 'minutenzeiger schlecht', x1: Math.min(x(n), x(ende) + 9), x2: Math.min(x(n), x(ende) + 9), y1: y - 62, y2: y + 11 }),
  };
}
