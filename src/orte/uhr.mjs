// Forest of Numbers, Ort „Uhr“ (Entscheidung 31, docs/aufgaben.md).
// Die Idee: Der große Zeiger zählt die Minuten in Fünferschritten rund um das Zifferblatt, eine ganze Runde sind 60
// Minuten. Der kleine Zeiger zeigt die Stunde und wandert dabei langsam zur nächsten Zahl.
// Die vier Phasen, nur als Logik:
//   spielen    die Uhr vor- und zurückstellen, oben steht die Zeit als 3:15
//   entdecken  volle Stunden lesen (☐:00), dann die Minuten in Fünferschritten (4:☐)
//   verbinden  die Stunde als Band von 0 bis 60, die Stunde lesen, wenn der kleine Zeiger zwischen zwei Zahlen
//              steht, und bis zur vollen Stunde ergänzen (3:40 + ☐ min = 4:00), dann ohne Bild
//   anwenden   10 Rechnungen: 3:15 + 20 min = 3:☐ und 3:40 + ☐ min = 4:00
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/uhr.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Eine Zeit schreiben: Stunde, Doppelpunkt, Minuten mit zwei Ziffern
export const schreibe = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
// Die Stunde nach h auf dem Zifferblatt: nach 12 kommt 1
export const danach = (h) => (h % 12) + 1;
const davor = (h) => ((h + 10) % 12) + 1;

// ---------- Freies Spiel ----------
// t: Minuten seit 12:00, von 0 bis 719. Das freie Spiel beginnt um 2:50.
export const ANFANG = 170;
export const STUNDEN_FUER_WEITER = 2;
export const stelle = (t, schritt) => (((t + schritt) % 720) + 720) % 720;
export const zeit = (t) => ({ h: Math.floor(t / 60) || 12, m: t % 60 });
// Ist der große Zeiger mit diesem Schritt vorwärts über die 12 gegangen? Der Schritt von 60 Minuten zählt nicht.
export const stundeVoll = (t, schritt) => schritt > 0 && schritt < 60 && (t % 60) + schritt >= 60;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, h, m, d, wahl }: Es ist h:m.
//   bild    'uhr' (Zifferblatt) oder 'band' (die Stunde als Strecke von 0 bis 60 mit einem Strich je 5 Minuten)
//   frage   'stunde' (☐:m), 'minuten' (h:☐), 'spaeter' (h:m + d min = h:☐) oder 'voll' (h:m + ☐ min = nächste Stunde)
export function loesung(r) {
  if (r.frage === 'stunde') return r.h;
  if (r.frage === 'minuten') return r.m;
  return r.frage === 'spaeter' ? r.m + r.d : 60 - r.m;
}
// Wohin der große Zeiger mit dieser Antwort zeigt, in Minuten ab der 12
export const zeigt = (r, antwort) => (r.frage === 'voll' ? r.m + antwort : antwort);

// Drei Angebote: das richtige und typische Fehler: die Zahl auf dem Zifferblatt statt der Minuten (4 statt 20), die
// nächste Stunde, weil der kleine Zeiger schon nah an ihr steht, die Zahl, auf die der große Zeiger zeigt.
function angebote(z, r) {
  const q = loesung(r), blatt = (m) => m / 5 || 12;
  const typisch = r.frage === 'stunde' ? [...(r.m ? [danach(r.h)] : []), blatt(r.m), ...z.mische([danach(r.h), davor(r.h)])]
    : r.frage === 'minuten' ? [blatt(r.m), ...z.mische([r.m + 5, r.m - 5])]
      : [r.m, q / 5, ...z.mische([q + 5, q - 5])];
  return dreiAngebote(z, q, typisch, r.frage === 'stunde' ? { max: 12 } : { schritt: 5, max: 60 });
}

// Das Beispiel, das die Hand stumm vormacht: Es ist 3 Uhr.
export const beispiel = () => ({ bild: 'uhr', offen: true, eingabe: 'zahl', frage: 'stunde', h: 3, m: 0, d: 0, wahl: [12, 3, 4] });

export const schluessel = (r) => `${r.frage}|${r.h}|${r.m}|${r.d}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['3|0']);
  // Eine Zeit, die in dieser Runde noch nicht vorkam. minuten: die erlaubten Minuten.
  const zeitAus = (minuten) => {
    for (let versuch = 0; ; versuch++) {
      const h = z.zahl(1, 12), m = z.wahl(minuten);
      if (versuch < 500 && (benutzt.has(`${h}|${m}`) || [...benutzt].some((k) => k.startsWith(`${h}|`)))) continue;
      benutzt.add(`${h}|${m}`);
      return { h, m };
    }
  };
  const fuenfer = (von, bis) => Array.from({ length: (bis - von) / 5 + 1 }, (_, i) => von + i * 5);
  const mit = (frage, minuten, rest) => {
    const t = zeitAus(minuten), d = frage === 'spaeter' ? z.wahl(fuenfer(5, 55 - t.m)) : 0;
    const r = { ...t, d, frage, wahl: null, ...rest };
    return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const offen = (bild) => ({ bild, offen: true, eingabe: 'zahl' }), zu = { bild: 'uhr', offen: false, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [mit('stunde', [0], offen('uhr')), mit('stunde', [0], offen('uhr')), mit('minuten', [30], offen('uhr')), mit('minuten', [15, 20, 40, 45], offen('uhr')), mit('minuten', fuenfer(10, 55), offen('uhr'))];
  }
  if (phase === 'verbinden') {
    return [mit('minuten', fuenfer(10, 55), offen('band')), mit('stunde', fuenfer(30, 55), offen('uhr')), mit('voll', fuenfer(30, 50), offen('uhr')),
      mit('voll', fuenfer(10, 50), offen('band')), mit('spaeter', fuenfer(5, 45), zu), mit('voll', fuenfer(10, 50), zu)];
  }
  if (phase === 'anwenden') {
    benutzt.clear();
    const eine = (frage) => {
      // Im Anwenden darf eine Stunde mehrmals vorkommen, aber keine Rechnung doppelt
      for (let versuch = 0; ; versuch++) {
        const h = z.zahl(1, 12), m = z.wahl(frage === 'spaeter' ? fuenfer(5, 45) : fuenfer(10, 50)), d = frage === 'spaeter' ? z.wahl(fuenfer(5, 55 - m)) : 0;
        const r = { h, m, d, frage, wahl: null, ...zu };
        if (versuch < 500 && benutzt.has(schluessel(r))) continue;
        benutzt.add(schluessel(r));
        return r;
      }
    };
    return z.mische(['spaeter', 'spaeter', 'spaeter', 'spaeter', 'spaeter', 'voll', 'voll', 'voll', 'voll', 'voll']).map(eine);
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zählt die Fünferschritte ab und zeigt, wohin die Antwort zeigt.
export function pruefe(raetsel, antwort) {
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile. null ist das Feld. Eine Dauer steht als 20 min da, nicht als 0:20: Das sähe aus
// wie eine Uhrzeit.
export function zeile(r) {
  if (r.frage === 'stunde') return [null, `:${String(r.m).padStart(2, '0')}`];
  if (r.frage === 'minuten') return [`${r.h}:`, null];
  if (r.frage === 'spaeter') return [schreibe(r.h, r.m), '+', r.d, 'min', '=', `${r.h}:`, null];
  return [schreibe(r.h, r.m), '+', null, 'min', '=', schreibe(danach(r.h), 0)];
}

// Eine Rechnung wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, ...zahlen] = String(text).split('|'), [h, m, d] = zahlen.map(Number);
  const fuenf = (x, von, bis) => Number.isInteger(x) && x % 5 === 0 && x >= von && x <= bis;
  if (zahlen.length !== 3 || !Number.isInteger(h) || h < 1 || h > 12) return null;
  if (frage === 'spaeter' ? !(fuenf(m, 5, 45) && fuenf(d, 5, 55 - m)) : !(frage === 'voll' && fuenf(m, 10, 50) && d === 0)) return null;
  return { h, m, d, frage, wahl: null, bild: 'uhr', offen: false, eingabe: 'tasten' };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'voll' ? 0 : r.d <= 15 ? 1 : 2;
