// Forest of Numbers: der Speicher des Geräts. Alle Kinder und ihre Stände stehen in einem Wert (Entscheidungen 8 und 9).
// Ohne localStorage (etwa im privaten Modus mancher Browser) spielt das Spiel, merkt sich aber nichts.
export const SCHLUESSEL = 'forest-of-numbers-profile';
export const speicher = (() => {
  try { localStorage.setItem('forest-of-numbers-probe', '1'); localStorage.removeItem('forest-of-numbers-probe'); return localStorage; }
  catch { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }
})();
