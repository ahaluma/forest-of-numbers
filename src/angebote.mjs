// Drei Antworten zur Auswahl, gleich für jeden Ort (Entscheidung 61): die richtige und zwei falsche.
// Welche der drei Zahlen die richtige ist, die kleinste, die mittlere oder die größte, entscheidet der Zufall. Sonst
// lernt ein Kind „immer die mittlere“ statt zu rechnen.
//   richtig    die Lösung
//   typisch    typische Fehler, die wichtigsten zuerst. Unpassende und doppelte fallen von selbst weg.
//   schritt    Reichen die typischen Fehler auf einer Seite nicht, kommen Zahlen in diesem Abstand dazu.
//   min, max   Grenzen für die falschen Antworten
//   passt      weitere Bedingung an eine falsche Antwort
export function dreiAngebote(z, richtig, typisch, { schritt = 1, min = 1, max = Infinity, passt = () => true } = {}) {
  const gut = (x) => Number.isInteger(x) && x >= min && x <= max && x !== richtig && passt(x);
  const liste = [...new Set(typisch.filter(gut))];
  const kleiner = liste.filter((x) => x < richtig), groesser = liste.filter((x) => x > richtig);
  for (let k = 1; k <= 12; k++) for (const [seite, x] of [[kleiner, richtig - k * schritt], [groesser, richtig + k * schritt]]) {
    if (seite.length < 2 && gut(x) && !seite.includes(x)) seite.push(x);
  }
  // Wie viele falsche Antworten kleiner sind als die richtige: 0, 1 oder 2. Fehlen sie dort, kommen größere dazu.
  const wunsch = Math.min(z.zahl(0, 2), kleiner.length), oben = Math.min(2 - wunsch, groesser.length);
  return z.mische([richtig, ...kleiner.slice(0, 2 - oben), ...groesser.slice(0, oben)]);
}
