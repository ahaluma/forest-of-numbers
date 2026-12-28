// Wiederholen: gemischt und verteilt (Entscheidung 28, docs/konzept.md).
// Ein Ort, dessen Baum ausgewachsen ist, ruht. Nach einer Pause kommt er in einer gemischten Runde wieder: wenige
// Aufgaben aus verschiedenen Orten, abwechselnd. Gelingt das, wird die Pause länger. Gelingt es nicht, beginnt sie
// wieder kurz. So übt das Kind wenig auf einmal, aber über viele Tage, und muss bei jeder Aufgabe neu überlegen,
// welche Idee gefragt ist. Hier steht nur die Logik. Der Stand eines Ortes steht in src/ort.mjs.
import { PHASEN } from './ort.mjs';

// Die Pausen in Tagen: Stufe 0 ruht einen Tag, Stufe 1 drei Tage und so weiter.
export const ABSTAENDE = [1, 3, 7, 21, 60];
export const ORTE_JE_RUNDE = 3;
export const AUFGABEN_JE_ORT = 2;

const fertig = (stand) => stand?.gewachsen === PHASEN.length;
const pause = (stand) => ABSTAENDE.at(Math.min(stand.stufe ?? 0, ABSTAENDE.length - 1));
// Ist der Ort heute wieder dran? Ein ausgewachsener Ort ohne Tag (aus der Zeit vor dieser Regel) ist es sofort.
export const faellig = (stand, tag) => fertig(stand) && (!Number.isInteger(stand.geuebt) || tag >= stand.geuebt + pause(stand));
// Wie viele Tage der Ort schon über seine Pause hinaus wartet. Ohne Tag: sehr lange.
const wartet = (stand, tag) => (Number.isInteger(stand.geuebt) ? tag - stand.geuebt - pause(stand) : 1e6);

// Die Orte der nächsten gemischten Runde: höchstens drei. Zuerst die fälligen, der am längsten wartende vorn. Ist
// nur einer fällig, kommt ein zweiter ausgewachsener Ort dazu, damit die Runde gemischt ist. Ist keiner fällig, gibt
// es keine Runde. staende: { ort: Stand }. reihenfolge: die Orte in der Reihenfolge der Karte.
export function orteDerRunde(staende, reihenfolge, tag) {
  const fertige = reihenfolge.filter((id) => fertig(staende[id])).sort((a, b) => wartet(staende[b], tag) - wartet(staende[a], tag));
  const dran = fertige.filter((id) => faellig(staende[id], tag));
  if (dran.length === 0) return [];
  const dazu = dran.length === 1 ? fertige.filter((id) => !dran.includes(id)).slice(0, 1) : [];
  return [...dran, ...dazu].slice(0, ORTE_JE_RUNDE);
}

// Die Aufgaben abwechselnd: A B C A B C. gruppen: je Ort eine Liste.
export function abwechselnd(gruppen) {
  const laenge = Math.max(0, ...gruppen.map((g) => g.length)), liste = [];
  for (let i = 0; i < laenge; i++) for (const g of gruppen) if (i < g.length) liste.push(g.at(i));
  return liste;
}

// Die Aufgaben eines Ortes für die Runde: zuerst, was dem Kind schwerfällt, dann andere aus dem Anwenden.
// liste: die Rechnungen einer Runde Anwenden, schon angepasst (src/ort.mjs, passeAn).
export function aufgabenAus(liste, schwer, logik) {
  const zuerst = liste.filter((r) => logik.schluessel(r) in schwer), rest = liste.filter((r) => !(logik.schluessel(r) in schwer));
  return [...zuerst, ...rest].slice(0, AUFGABEN_JE_ORT);
}

// Der Stand eines Ortes nach der Runde. werte: die Wertungen seiner Aufgaben ('ohne', 'mit', 'falsch').
// Alles ohne Hilfe: Die Pause wird länger, aber nur, wenn der Ort wirklich fällig war. Sonst beginnt sie wieder kurz.
export function nachRunde(stand, werte, tag) {
  if (!fertig(stand) || werte.length === 0) return stand;
  const gut = werte.every((w) => w === 'ohne'), war = faellig(stand, tag), stufe = stand.stufe ?? 0;
  if (!gut) return { ...stand, geuebt: tag, stufe: 0 };
  return war ? { ...stand, geuebt: tag, stufe: Math.min(stufe + 1, ABSTAENDE.length - 1) } : stand;
}
