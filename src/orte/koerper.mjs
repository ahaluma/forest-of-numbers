// Forest of Numbers, Ort „Körper und Netze“ (Entscheidung 78, docs/aufgaben.md).
// Die Idee: Ein Körper besteht aus Flächen. Aufgeklappt liegen sie nebeneinander: Das ist sein Netz.
// Die vier Phasen, nur als Logik:
//   spielen    Körper ansehen und aufklappen
//   entdecken  zum Körper das Netz finden, zum Netz den Körper, dann Flächen zählen
//   verbinden  noch einmal, mit ähnlichen Körpern, dann die Flächen ohne Netz
//   anwenden   10 Aufgaben: Flächen zählen, Netze und Körper zuordnen
// Was für jeden Ort gleich ist (Wertung, Stand), steht in src/ort.mjs. Gezeichnet wird in app/orte/koerper.mjs.
import { zufall } from '../zufall.mjs';
import { dreiAngebote } from '../angebote.mjs';

// Jeder Körper heißt nach seinen Flächen, so braucht er kein Wort: Würfel, Quader, Pyramide, Prisma, Zylinder,
// Tetraeder, Sechseckprisma und Kegel. ◗ ist der Mantel des Kegels. TEILE: [wie viele, welche Form].
export const KOERPER = ['6■', '4▬2■', '4▲1■', '3▬2▲', '1▬2●', '4▲', '6▬2⬢', '1◗1●'];
export const TEILE = Object.fromEntries(KOERPER.map((k) => [k, [...k.matchAll(/(\d)(.)/gu)].map(([, n, form]) => [Number(n), form])]));
// Leicht zu verwechseln, das Ähnlichste zuerst
export const AEHNLICH = {
  '6■': ['4▬2■', '4▲1■', '3▬2▲'], '4▬2■': ['6■', '3▬2▲', '6▬2⬢'], '4▲1■': ['4▲', '3▬2▲', '1◗1●'], '3▬2▲': ['4▲1■', '4▬2■', '6▬2⬢'],
  '1▬2●': ['1◗1●', '6▬2⬢', '4▬2■'], '4▲': ['4▲1■', '3▬2▲', '1◗1●'], '6▬2⬢': ['3▬2▲', '1▬2●', '4▬2■'], '1◗1●': ['1▬2●', '4▲1■', '4▲'],
};
// Welche Flächen gefragt werden: nur, was man zählen muss
export const ZAEHLBAR = KOERPER.flatMap((k) => TEILE[k].map(([n], i) => ({ k, i, n }))).filter((x) => x.n >= 2);

// ---------- Freies Spiel ----------
export const ANFANG = { nr: 0, auf: false };
export const WERTE_FUER_WEITER = 5;
// was: 'nr' (der vorige oder nächste Körper, zugeklappt) oder 'auf' (auf- oder zuklappen)
export const aendere = (lage, was, schritt) => (was === 'auf' ? { ...lage, auf: !lage.auf } : { nr: (lage.nr + schritt + KOERPER.length) % KOERPER.length, auf: false });
export const zaehlt = (lage) => lage.auf;

// ---------- Rätsel ----------
// Ein Rätsel: { bild, offen, eingabe, frage, k, i, wahl }
//   bild    'koerper' (der Körper mit seinen verdeckten Kanten) oder 'netz'
//   frage   'netz' (Körper → welches Netz?), 'koerper' (Netz → welcher Körper?) oder 'teile' (Prisma → ☐ ▬ 2 ▲).
//           i: welche der Flächen gefragt ist. Bei 'netz' und 'koerper' ist die Antwort ein Körper.
export const loesung = (r) => (r.frage === 'teile' ? TEILE[r.k][r.i][0] : r.k);

// Drei Angebote. Beim Zählen: nur die sichtbaren Flächen, eine zu viel oder zu wenig, alle Flächen zusammen.
function angebote(z, r) {
  if (r.frage !== 'teile') return z.mische([r.k, AEHNLICH[r.k][0], AEHNLICH[r.k][z.zahl(1, 2)]]);
  const q = loesung(r), alle = TEILE[r.k].reduce((s, [n]) => s + n, 0);
  return dreiAngebote(z, q, [q - 1, alle, q + 1, q - 2, q + 2]);
}

// Das Beispiel, das die Hand stumm vormacht: Der Würfel und sein Netz.
export const beispiel = () => ({ bild: 'koerper', offen: true, eingabe: 'bild', frage: 'netz', k: '6■', i: 0, wahl: ['1▬2●', '6■', '4▲1■'] });

export const schluessel = (r) => (r.frage === 'teile' ? `teile|${r.k}|${r.i}` : `${r.frage}|${r.k}|${r.wahl.join('|')}`);

// Die Rätsel einer Phase, immer dieselben für denselben seed.
export function raetselFuer(phase, seed) {
  const z = zufall(seed), benutzt = new Set(['netz|6■']);
  const ordne = (frage, erlaubt, offen) => {
    const k = z.wahl(KOERPER.filter((x) => erlaubt(x) && ![...benutzt].some((s) => s.endsWith(`|${x}`))));
    benutzt.add(`${frage}|${k}`);
    const r = { bild: frage === 'netz' ? 'koerper' : 'netz', offen, eingabe: 'bild', frage, k, i: 0, wahl: null };
    return { ...r, wahl: angebote(z, r) };
  };
  const zaehle = (bild, eingabe, erlaubt = () => true) => {
    const x = z.wahl(ZAEHLBAR.filter((y) => erlaubt(y) && !benutzt.has(`teile${y.i}|${y.k}|`)));
    benutzt.add(`teile${x.i}|${x.k}|`);
    const r = { bild, offen: eingabe !== 'tasten', eingabe, frage: 'teile', k: x.k, i: x.i, wahl: null };
    return eingabe === 'tasten' ? r : { ...r, wahl: angebote(z, r) };
  };
  const jede = () => true, einfach = (k) => ['4▬2■', '4▲1■', '1▬2●', '3▬2▲'].includes(k);
  if (phase === 'entdecken') return [ordne('netz', einfach, true), ordne('koerper', einfach, true), ordne('netz', jede, true), zaehle('netz', 'zahl'), zaehle('netz', 'zahl')];
  if (phase === 'verbinden') return [ordne('koerper', jede, true), ordne('netz', jede, true), zaehle('koerper', 'zahl'), zaehle('koerper', 'zahl'), zaehle('netz', 'tasten'), zaehle('netz', 'tasten')];
  if (phase === 'anwenden') {
    benutzt.clear();
    const liste = [ordne('netz', jede, false), ordne('netz', jede, false), ordne('koerper', jede, false), ordne('koerper', jede, false)];
    return z.mische([...liste, ...Array.from({ length: 6 }, () => zaehle('netz', 'tasten'))]);
  }
  throw new Error(`Keine Rätsel für die Phase ${phase}`);
}

// Die Antwort prüfen. Das Bild zeigt, was aus dem gewählten Netz wird, oder legt so viele Flächen hin.
export function pruefe(raetsel, antwort) {
  if (raetsel.frage !== 'teile') return { richtig: antwort === raetsel.k, antwort: KOERPER.includes(antwort) ? antwort : null };
  const a = Number(antwort), gueltig = Number.isInteger(a) && a >= 0 && antwort !== '' && antwort !== null;
  return { richtig: gueltig && a === loesung(raetsel), antwort: gueltig ? a : 0 };
}

// Die Rechnung als Teile für die Zeile, null ist das Feld. Ein Objekt zeichnet der Ort: { koerper }, { netz } oder { form }.
export function zeile(r) {
  if (r.frage === 'netz') return [{ koerper: r.k }, '→', null];
  if (r.frage === 'koerper') return [{ netz: r.k }, '→', null];
  // Die Flächen stehen nebeneinander, ohne Plus: Verschiedene Formen zählt man nicht zusammen (Regel 40).
  return [{ koerper: r.k }, '→', ...TEILE[r.k].flatMap(([n, form], i) => [i === r.i ? null : n, { form }])];
}

// Eine Aufgabe wiedererkennen, damit das Spiel sich merkt, was schwerfällt (src/ort.mjs).
export function ausSchluessel(text) {
  const [frage, k, ...rest] = String(text).split('|');
  if (!KOERPER.includes(k)) return null;
  if (frage === 'teile') {
    const i = Number(rest[0]);
    return rest.length === 1 && ZAEHLBAR.some((x) => x.k === k && x.i === i) ? { bild: 'netz', offen: false, eingabe: 'tasten', frage, k, i, wahl: null } : null;
  }
  if (!['netz', 'koerper'].includes(frage) || rest.length !== 3 || new Set(rest).size !== 3 || !rest.includes(k) || !rest.every((x) => KOERPER.includes(x))) return null;
  return { bild: frage === 'netz' ? 'koerper' : 'netz', offen: false, eingabe: 'bild', frage, k, i: 0, wahl: rest };
}

// Zu welcher Stufe des Anwendens eine Rechnung gehört, ab 0 (src/uebungsstufen.mjs, docs/aufgaben.md)
export const uebungsstufe = (r) => r.frage === 'teile' ? 0 : 1;
