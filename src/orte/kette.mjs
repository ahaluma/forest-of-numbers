// Forest of Numbers, Ort „Muster aus Farben und Formen“ (Entscheidung 67, docs/aufgaben.md).
// Die Idee: Ein Muster ist eine Gruppe, die sich immer gleich wiederholt: ● ▲ ● ▲ ● ▲. Wer die Gruppe findet, weiß,
// was kommt. Dasselbe geht mit Zahlen: 1 1 2 1 1 2.
// Die vier Phasen, nur als Logik:
//   spielen    eine Gruppe aus bis zu vier Perlen bauen, die Kette wiederholt sie von selbst
//   entdecken  die Kette: Welche Perle kommt als Nächstes, welche fehlt?
//   verbinden  dieselbe Kette in Reihen, eine Gruppe je Reihe, dann Muster aus Zahlen, dann ohne Bild
//   anwenden   10 Muster: sechs aus Formen, vier aus Zahlen
// Gezeichnet wird in app/orte/kette.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Jede Perle hat ihre eigene Form und ihre eigene Farbe: Farbe ist nie das einzige Merkmal.
export const PERLEN = ['●', '▲', '■'];
export const FRAGEN_ARTEN = ['weiter', 'luecke'];
// So viele Perlen passen nebeneinander auf ein schmales Handy
export const PLATZ = 9;
// Wie eine Gruppe gebaut ist. A, B und C stehen für verschiedene Perlen oder Zahlen.
const ZWEI = ['AB'], DREI = ['AAB', 'ABB', 'ABC'], VIER = ['AABB'];

export const element = (r, i) => r.gruppe[i % r.gruppe.length];
export const loesung = (r) => element(r, r.f);
export const istZahl = (r) => typeof r.gruppe[0] === 'number';

// ---------- Freies Spiel ----------
export const GRUPPE_MAX = 4, WERTE_FUER_WEITER = 4;
// was: eine Perle oder 'weg' (die letzte Perle der Gruppe)
export function aendere(gruppe, was) {
  if (was === 'weg') return gruppe.slice(0, -1);
  return gruppe.length < GRUPPE_MAX && PERLEN.includes(was) ? [...gruppe, was] : gruppe;
}
// Ein Muster ist es erst mit zwei verschiedenen Perlen.
export const zaehlt = (gruppe) => new Set(gruppe).size > 1;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, gruppe, n, f, wahl }
//   bild    'kette' (alle Perlen auf einer Schnur) oder 'reihen' (jede Gruppe in einer eigenen Reihe)
//   frage   'weiter' (die letzte Stelle fehlt) oder 'luecke' (eine Stelle mittendrin)
//   gruppe  die Gruppe, die sich wiederholt: Perlen oder Zahlen von 1 bis 9
//   n, f    so viele Stellen sieht das Kind, und die Stelle f fehlt (ab 0 gezählt)
// Die erste Gruppe ist immer ganz zu sehen, und vor „weiter“ stehen mindestens zwei ganze Gruppen.
export function passt(r) {
  const l = r.gruppe.length, zahlen = r.gruppe.every((x) => Number.isInteger(x) && x >= 1 && x <= 9);
  if (l < 2 || l > GRUPPE_MAX || !zaehlt(r.gruppe) || !(zahlen || r.gruppe.every((x) => PERLEN.includes(x)))) return false;
  if (!Number.isInteger(r.n) || !Number.isInteger(r.f) || r.n > PLATZ) return false;
  if (r.frage === 'weiter') return r.f === r.n - 1 && r.f >= 2 * l;
  return r.frage === 'luecke' && r.n >= 2 * l && r.f >= l && r.f < r.n - 1;
}

// Bei Perlen stehen immer alle drei zur Wahl, bei Zahlen drei Zahlen: typisch ist, die letzte zu wiederholen.
function angebote(z, r) {
  if (!istZahl(r)) return PERLEN;
  const L = loesung(r);
  return dreiAngebote(z, L, [element(r, r.f - 1), ...r.gruppe, L + 1, L - 1], { max: 9 });
}

// Das Beispiel, das die Hand stumm vormacht: ● ■ ● ■ ● und dann ■.
export const beispiel = () => ({ bild: 'kette', offen: true, eingabe: 'form', frage: 'weiter', gruppe: ['●', '■'], n: 6, f: 5, wahl: PERLEN });

export const schluessel = (r) => `${r.frage}|${r.gruppe.join('')}|${r.n}|${r.f}`;

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['●■']);
  const mit = (frage, plaene, stoff, rest) => {
    for (;;) {
      const plan = z.wahl(plaene), l = plan.length, von = z.mische(stoff === 'zahlen' ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : PERLEN);
      const gruppe = [...plan].map((b) => von['ABC'.indexOf(b)]), k = gruppe.join('');
      const n = frage === 'weiter' ? z.zahl(2 * l + 1, Math.min(3 * l, PLATZ)) : z.zahl(Math.max(2 * l, 6), Math.min(3 * l, PLATZ));
      const r = { ...rest, frage, gruppe, n, f: frage === 'weiter' ? n - 1 : z.zahl(l, n - 2), wahl: null };
      if (benutzt.has(k) || !passt(r)) continue;
      benutzt.add(k);
      return r.eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
    }
  };
  const offen = (bild, eingabe = 'form') => ({ bild, offen: true, eingabe });
  const zu = { bild: 'reihen', offen: false, eingabe: 'form' }, zuZahl = { ...zu, eingabe: 'tasten' };
  if (phase === 'entdecken') {
    return [mit('weiter', ZWEI, 'formen', offen('kette')), mit('weiter', ['AAB', 'ABB'], 'formen', offen('kette')), mit('luecke', ZWEI, 'formen', offen('kette')),
      mit('weiter', ['ABC'], 'formen', offen('kette')), mit('luecke', DREI, 'formen', offen('kette'))];
  }
  benutzt.clear();
  if (phase === 'verbinden') {
    return [mit('weiter', DREI, 'formen', offen('reihen')), mit('luecke', VIER, 'formen', offen('reihen')), mit('weiter', ZWEI, 'zahlen', offen('kette', 'zahl')),
      mit('luecke', DREI, 'zahlen', offen('reihen', 'zahl')), mit('weiter', DREI, 'formen', zu), mit('weiter', DREI, 'zahlen', zuZahl)];
  }
  if (phase === 'anwenden') {
    return z.mische([['weiter', ZWEI], ['weiter', DREI], ['weiter', DREI], ['weiter', VIER], ['luecke', DREI], ['luecke', VIER]].map(([f, p]) => mit(f, p, 'formen', zu))
      .concat([['weiter', ZWEI], ['weiter', DREI], ['luecke', DREI], ['luecke', VIER]].map(([f, p]) => mit(f, p, 'zahlen', zuZahl))));
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen: eine Perle oder eine Zahl.
export function pruefe(r, antwort) {
  if (istZahl(r)) {
    const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 1 && antwort !== '' && antwort !== null;
    return { richtig: gueltig && a === loesung(r), antwort: gueltig ? a : 0 };
  }
  return { richtig: antwort === loesung(r), antwort: PERLEN.includes(antwort) ? antwort : '' };
}

// Die Zeile zeigt die ganze Kette. null ist das Feld, { form } eine Perle.
export const zeile = (r) => Array.from({ length: r.n }, (_, i) => (i === r.f ? null : istZahl(r) ? element(r, i) : { form: element(r, i) }));

export function ausSchluessel(text) {
  const [frage, g = '', n, f, ...rest] = String(text).split('|'), zahlen = /^\d+$/.test(g);
  const r = { bild: 'reihen', offen: false, eingabe: zahlen ? 'tasten' : 'form', frage, gruppe: zahlen ? [...g].map(Number) : [...g], n: Number(n), f: Number(f), wahl: zahlen ? null : PERLEN };
  return rest.length === 0 && passt(r) ? r : null;
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.gruppe.length - 2;
