// Forest of Numbers: die drei Fassungen des Spiels (Entscheidung 56): Deutsch, Englisch, Nepali.
// Das Spiel hat keine Wörter. Trotzdem schreibt man Zahlen und Zeichen nicht überall gleich. Eine Fassung legt fest:
//   ziffern  die zehn Ziffern von 0 bis 9
//   mal      das Malzeichen
//   geteilt  das Geteiltzeichen
//   komma    das Zeichen zwischen Ganzen und Zehnteln
// Jeder Ort schreibt in der Grundform: Ziffern 0 bis 9, ×, ÷ und Komma. Erst die Anzeige übersetzt (app/land.mjs).
// So bleiben Logik, Tests und die Beschriftungen für Bildschirmleser für alle Fassungen gleich.
export const FASSUNGEN = {
  de: { ziffern: '0123456789', mal: '·', geteilt: ':', komma: ',' },
  en: { ziffern: '0123456789', mal: '×', geteilt: '÷', komma: '.' },
  ne: { ziffern: '०१२३४५६७८९', mal: '×', geteilt: '÷', komma: '.' },
};
export const KUERZEL = Object.keys(FASSUNGEN);
// Was auf dem Sprachknopf steht (Entscheidungen 58 und 59): der Name der Sprache in ihrer eigenen Sprache und Schrift.
export const SCHILD = { de: 'Deutsch', en: 'English', ne: 'नेपाली' };
// Der Sprachknopf schaltet reihum weiter: Deutsch, Englisch, Nepali und wieder Deutsch.
export const naechste = (kuerzel) => KUERZEL.at((KUERZEL.indexOf(kuerzel) + 1) % KUERZEL.length);

// Welche Fassung passt zur Sprache des Geräts? Deutsch und Nepali haben ihre eigene, alles andere bekommt Englisch.
export function fassungFuer(sprachen) {
  for (const s of [sprachen].flat()) {
    const kurz = String(s ?? '').toLowerCase().split(/[-_]/).at(0);
    if (KUERZEL.includes(kurz)) return kurz;
  }
  return 'en';
}

// Die gespeicherte Wahl lesen. Was keine Fassung ist, zählt als „noch nicht gewählt“.
export const leseFassung = (text) => (KUERZEL.includes(text) ? text : null);

// Einen Text aus der Grundform in eine Fassung übersetzen.
export function uebersetze(text, kuerzel) {
  const f = FASSUNGEN[kuerzel] ?? FASSUNGEN.en;
  let s = String(text);
  // Ein Komma zählt nur, wenn es an einer Ziffer steht: „0,5“ oder „0,“ vor einem Feld oder „,3“ dahinter.
  // Ein Komma ganz allein steht zwischen zwei Ziffern im Feld.
  if (f.komma !== ',' && s === ',') return f.komma;
  if (f.komma !== ',') s = s.replace(/(\d),/g, `$1${f.komma}`).replace(/,(\d)/g, `${f.komma}$1`);
  if (f.mal !== '×') s = s.replaceAll('×', f.mal);
  if (f.geteilt !== '÷') s = s.replaceAll('÷', f.geteilt);
  if (f.ziffern !== '0123456789') s = s.replace(/[0-9]/g, (z) => [...f.ziffern].at(Number(z)));
  return s;
}
