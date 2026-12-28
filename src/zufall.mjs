// Zufall mit Startwert: derselbe seed bringt immer dieselben Rätsel, etwa um einen Fehler nachzustellen.
export function zufall(seed) {
  let s = seed >>> 0;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  return {
    zahl: (a, b) => a + Math.floor(r() * (b - a + 1)),
    wahl: (xs) => xs.at(Math.floor(r() * xs.length)),
    mische: (xs) => xs.map((x) => [r(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]),
  };
}
