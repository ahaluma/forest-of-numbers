// Die Welt: welche Orte es gibt und welcher Weg wohin führt (docs/konzept.md, Entscheidung 4).
// Ein Weg öffnet sich, wenn der Baum am Ort davor weit genug gewachsen ist. Das entspricht einer Kante im Aufgabenwald.
import { neuerStand, ruhtNoch } from './ort.mjs';

// ab: das Alter, zu dem der Ort passt. Ein Kind in diesem Alter findet ihn von Anfang an offen (Entscheidung 8:
//   Start nach Alter, ohne Einstufungstest). Frühere Orte bleiben offen, niemand muss sie zuerst spielen.
// braucht: { ort, gewachsen }: Für jüngere Kinder öffnet sich der Ort, wenn der Baum dort so weit gewachsen ist.
// „Zehner und Einer“ baut auf der vollen 10 auf. Wer sie im Bild und mit Zeichen kennt (drei Phasen), kann bündeln.
export const ORTE = [
  { id: 'zehn', ab: 6, braucht: null },
  // Plus und Minus bauen auf dem Zehnerfeld auf, Verdoppeln auf dem Plus.
  { id: 'plus', ab: 6, braucht: { ort: 'zehn', gewachsen: 3 } },
  // Muster aus Farben und Formen braucht keine Zahlen und bringt früh Abwechslung (Entscheidung 67).
  { id: 'kette', ab: 6, braucht: { ort: 'zehn', gewachsen: 3 } },
  { id: 'doppelt', ab: 6, braucht: { ort: 'plus', gewachsen: 3 } },
  // Vergleichen braucht nur das Zählen. Es steht hier, weil die Zeichen < und > nach + und − kommen.
  { id: 'vergleich', ab: 6, braucht: { ort: 'doppelt', gewachsen: 3 } },
  // Formen an ihren Ecken erkennen: die erste Geometrie.
  { id: 'formen', ab: 6, braucht: { ort: 'kette', gewachsen: 3 } },
  // Die Fünf auf einen Blick: Zahlen von 6 bis 10 als fünf und etwas. Baut auf dem Zehnerfeld auf.
  { id: 'fuenf', ab: 6, braucht: { ort: 'zehn', gewachsen: 3 } },
  { id: 'stellen', ab: 7, braucht: { ort: 'zehn', gewachsen: 3 } },
  // Über den Zehner rechnet, wer die 10 ergänzen kann und Zahlen bis 20 als Zehner und Einer liest.
  { id: 'zwanzig', ab: 7, braucht: { ort: 'stellen', gewachsen: 3 } },
  // „Malnehmen als Reihen“ hat Ergebnisse bis 50. Dafür braucht das Kind die zweistelligen Zahlen.
  // Im Hunderterfeld: einer mehr, zehn mehr. Baut auf Zehnern und Einern auf.
  { id: 'hundert', ab: 7, braucht: { ort: 'zwanzig', gewachsen: 3 } },
  // Zweistellig rechnen: erst die Zehner, dann die Einer.
  { id: 'bis100', ab: 7, braucht: { ort: 'hundert', gewachsen: 3 } },
  { id: 'uebertrag', ab: 7, braucht: { ort: 'bis100', gewachsen: 3 } },
  // Zahlenfolgen mit festem Schritt. Braucht die Zahlen bis 100.
  { id: 'muster', ab: 7, braucht: { ort: 'hundert', gewachsen: 3 } },
  { id: 'mal', ab: 8, braucht: { ort: 'zwanzig', gewachsen: 3 } },
  // Teilen ist Malnehmen rückwärts und nutzt dasselbe Punktefeld.
  { id: 'teilen', ab: 8, braucht: { ort: 'mal', gewachsen: 3 } },
  // Schwere Malaufgaben aus leichten: fünf Reihen und der Rest.
  { id: 'einmaleins', ab: 8, braucht: { ort: 'teilen', gewachsen: 3 } },
  // Brüche: ein Ganzes in gleiche Teile teilen.
  { id: 'muenzen', ab: 8, braucht: { ort: 'bis100', gewachsen: 3 } },
  { id: 'tausch', ab: 8, braucht: { ort: 'einmaleins', gewachsen: 3 } },
  { id: 'uhr', ab: 8, braucht: { ort: 'mal', gewachsen: 3 } },
  // Säulen ablesen braucht Zahlen bis 60 und Schritte von 2, 5 und 10.
  { id: 'balken', ab: 8, braucht: { ort: 'mal', gewachsen: 3 } },
  { id: 'hunderter', ab: 8, braucht: { ort: 'bis100', gewachsen: 3 } },
  // Längen brauchen die Hunderter (1 m = 100 cm) und stehen deshalb dahinter.
  { id: 'laengen', ab: 8, braucht: { ort: 'hunderter', gewachsen: 3 } },
  { id: 'tausender', ab: 8, braucht: { ort: 'hunderter', gewachsen: 3 } },
  // Tausend kleine sind ein großes: 1000 ml und 1 l, 1000 g und 1 kg
  { id: 'gewicht', ab: 9, braucht: { ort: 'laengen', gewachsen: 3 } },
  // Teilen mit Rest: Nicht alles geht auf. Braucht das Einmaleins.
  { id: 'rest', ab: 9, braucht: { ort: 'einmaleins', gewachsen: 3 } },
  { id: 'bruch', ab: 9, braucht: { ort: 'teilen', gewachsen: 3 } },
  // Ein Bruchteil einer Menge: 3/4 von 12. Braucht Brüche und das Teilen.
  { id: 'anteil', ab: 9, braucht: { ort: 'bruch', gewachsen: 3 } },
  // Fläche: Quadrate zählen, im Rechteck Breite mal Höhe.
  { id: 'schriftlich', ab: 9, braucht: { ort: 'hunderter', gewachsen: 3 } },
  { id: 'schriftminus', ab: 9, braucht: { ort: 'schriftlich', gewachsen: 3 } },
  { id: 'schriftmal', ab: 9, braucht: { ort: 'schriftlich', gewachsen: 3 } },
  { id: 'symmetrie', ab: 9, braucht: { ort: 'bis100', gewachsen: 3 } },
  // Folgen, deren Schritt wächst: Baut auf „Muster“ mit festem Schritt auf.
  { id: 'wachsen', ab: 9, braucht: { ort: 'muster', gewachsen: 3 } },
  { id: 'flaeche', ab: 9, braucht: { ort: 'einmaleins', gewachsen: 3 } },
  // Zehntel: Dezimalzahlen als Ganze und Zehntel.
  { id: 'umfang', ab: 9, braucht: { ort: 'flaeche', gewachsen: 3 } },
  // Körper bestehen aus Flächen. Aufgeklappt sind sie ein Netz.
  { id: 'koerper', ab: 9, braucht: { ort: 'formen', gewachsen: 3 } },
  // Drehen und Schieben ändert nur die Lage einer Figur.
  { id: 'drehen', ab: 9, braucht: { ort: 'symmetrie', gewachsen: 3 } },
  { id: 'runden', ab: 9, braucht: { ort: 'hunderter', gewachsen: 3 } },
  { id: 'schriftgeteilt', ab: 10, braucht: { ort: 'schriftmal', gewachsen: 3 } },
  // Mal 14 ist mal 10 und mal 4.
  { id: 'grossmal', ab: 10, braucht: { ort: 'schriftmal', gewachsen: 3 } },
  // Mal vor Plus und Minus, und was eine Klammer ändert
  { id: 'vorrang', ab: 10, braucht: { ort: 'einmaleins', gewachsen: 3 } },
  // Alle Rechtecke einer Zahl: ihre Teiler, und die Primzahlen
  { id: 'teiler', ab: 10, braucht: { ort: 'einmaleins', gewachsen: 3 } },
  { id: 'grosszahl', ab: 10, braucht: { ort: 'tausender', gewachsen: 3 } },
  { id: 'bruchvgl', ab: 10, braucht: { ort: 'bruch', gewachsen: 3 } },
  { id: 'erweitern', ab: 10, braucht: { ort: 'bruchvgl', gewachsen: 3 } },
  // Brüche mit verschiedenen Nennern addieren: Dafür schneidet man sie in gleich große Teile.
  { id: 'bruchplus', ab: 10, braucht: { ort: 'erweitern', gewachsen: 3 } },
  { id: 'dezimal', ab: 10, braucht: { ort: 'bruch', gewachsen: 3 } },
  // Plus und Minus mit Zehnteln, auch über ein Ganzes
  { id: 'dezimalplus', ab: 10, braucht: { ort: 'dezimal', gewachsen: 3 } },
  { id: 'hundertstel', ab: 10, braucht: { ort: 'dezimal', gewachsen: 3 } },
  // Vierecke nach ihren Eigenschaften: rechte Ecken, parallele Seiten, gleich lange Seiten
  { id: 'vierecke', ab: 10, braucht: { ort: 'formen', gewachsen: 3 } },
  // Wo lässt sich eine Figur falten? Baut auf dem Spiegeln auf.
  { id: 'achsen', ab: 10, braucht: { ort: 'symmetrie', gewachsen: 3 } },
  // Möglichkeiten zählen ist Malnehmen: jeder Hut mit jedem Hemd
  { id: 'kombi', ab: 10, braucht: { ort: 'einmaleins', gewachsen: 3 } },
  { id: 'negativ', ab: 11, braucht: { ort: 'dezimal', gewachsen: 3 } },
  { id: 'prozent', ab: 11, braucht: { ort: 'hundertstel', gewachsen: 3 } },
  // Ein Dreieck ist halb so groß wie sein Rechteck.
  { id: 'dreieck', ab: 11, braucht: { ort: 'flaeche', gewachsen: 3 } },
  { id: 'volumen', ab: 11, braucht: { ort: 'flaeche', gewachsen: 3 } },
  { id: 'verhaeltnis', ab: 11, braucht: { ort: 'erweitern', gewachsen: 3 } },
  // Der Durchschnitt: Türme ausgleichen. Seine Rechnung hat eine Klammer.
  { id: 'mittel', ab: 11, braucht: { ort: 'vorrang', gewachsen: 3 } },
  // Die Chance als Bruch, und wie oft etwas ungefähr kommt
  { id: 'chance', ab: 11, braucht: { ort: 'anteil', gewachsen: 3 } },
  { id: 'winkel', ab: 11, braucht: { ort: 'uhr', gewachsen: 3 } },
  // Die drei Winkel eines Dreiecks sind zusammen 180°.
  { id: 'winkelsumme', ab: 11, braucht: { ort: 'winkel', gewachsen: 3 } },
  // Dreiecke nach Seiten und nach dem größten Winkel. Braucht Winkel in Grad.
  { id: 'dreieckarten', ab: 11, braucht: { ort: 'winkel', gewachsen: 3 } },
  { id: 'koordinaten', ab: 11, braucht: { ort: 'negativ', gewachsen: 3 } },
  { id: 'waage', ab: 11, braucht: { ort: 'negativ', gewachsen: 3 } },
];

// staende: { zehn: { gewachsen }, … }. Fehlt ein Ort darin, ist sein Baum noch ein Keim. alter: das Alter des Kindes.
export function offen(id, staende, alter = 0) {
  const ort = ORTE.find((o) => o.id === id);
  if (!ort) return false;
  // Wo das Kind schon etwas geschafft hat, bleibt offen, auch wenn sein Alter später kleiner eingestellt wird.
  const eigener = staende[id], begonnen = eigener?.gewachsen > 0 || eigener?.ebenen > 0;
  return !ort.braucht || begonnen || alter >= ort.ab || (staende[ort.braucht.ort] ?? neuerStand()).gewachsen >= ort.braucht.gewachsen;
}

// Wo es für dieses Kind weitergeht: der erste offene Ort, der zum Alter passt und dessen Baum noch wächst. So beginnt
// ein Kind von 8 Jahren nicht beim Ergänzen zur 10. Wer älter ist als alle Orte, beginnt beim ersten der ältesten
// Stufe (Entscheidung 60). Ist ab dem eigenen Alter alles ausgewachsen, geht es mit dem ersten Ort der nächstjüngeren
// Stufe weiter: Auch dort läuft der Weg vorwärts über die Karte.
const AELTESTE = Math.max(...ORTE.map((o) => o.ab));
// gespielt: wie viele Runden das Kind gespielt hat. Wo gerade eine Stufe des Anwendens geschafft ist, lockt die Karte erst
// nach einer kurzen Pause wieder (Entscheidung 92): So übt das Kind nicht dreimal dasselbe hintereinander.
export function dran(staende, alter = 0, gespielt = Infinity) {
  const alle = ORTE.filter((o) => offen(o.id, staende, alter) && (staende[o.id] ?? neuerStand()).gewachsen < 4);
  const wach = alle.filter((o) => !ruhtNoch(staende[o.id] ?? neuerStand(), gespielt)), waechst = wach.length ? wach : alle;
  const passend = waechst.filter((o) => o.ab >= Math.min(alter, AELTESTE));
  return (passend.at(0) ?? waechst.find((o) => o.ab === waechst.at(-1).ab))?.id ?? null;
}
