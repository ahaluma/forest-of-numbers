// Wiederholen: gemischt und verteilt (Entscheidung 28, docs/konzept.md).
// Ein Ort, dessen Baum ausgewachsen ist, ruht. Nach einer Pause kommt er in einer gemischten Runde wieder: wenige
// Aufgaben aus verschiedenen Orten, abwechselnd. Gelingt das, wird die Pause länger. Gelingt es nicht, beginnt sie
// wieder kurz. So übt das Kind wenig auf einmal, aber immer wieder, und muss bei jeder Aufgabe neu überlegen, welche
// Idee gefragt ist. Die Pause zählt in gespielten Runden, nicht in Tagen (Entscheidung 38): Kein Kind spielt
// freiwillig über Wochen, und wer viel spielt, soll früher wiederholen als wer selten spielt.
// Hier steht nur die Logik. Der Stand eines Ortes steht in src/ort.mjs, die Zahl der Runden in src/profile.mjs.
import { PHASEN } from './ort.mjs';

// Die Pausen in gespielten Runden: Stufe 0 ruht drei Runden, Stufe 1 sechs und so weiter. Eine Runde ist eine
// gespielte Phase an einem Ort oder eine gemischte Runde.
export const ABSTAENDE = [3, 6, 12, 24, 48];
export const ORTE_JE_RUNDE = 3;
export const AUFGABEN_JE_ORT = 2;

const fertig = (stand) => stand?.gewachsen === PHASEN.length;
const pause = (stand) => ABSTAENDE.at(Math.min(stand.stufe ?? 0, ABSTAENDE.length - 1));
// Ist der Ort wieder dran? gespielt: wie viele Runden das Kind bisher gespielt hat. Ein ausgewachsener Ort ohne
// gemerkte Runde (aus der Zeit, als hier Tage standen) ist es sofort.
export const faellig = (stand, gespielt) => fertig(stand) && (!Number.isInteger(stand.runde) || gespielt >= stand.runde + pause(stand));
// Wie viele Runden der Ort schon über seine Pause hinaus wartet. Ohne gemerkte Runde: sehr lange.
const wartet = (stand, gespielt) => (Number.isInteger(stand.runde) ? gespielt - stand.runde - pause(stand) : 1e6);

// Die Orte der nächsten gemischten Runde: höchstens drei. Zuerst die fälligen, der am längsten wartende vorn. Ist
// nur einer fällig, kommt ein zweiter ausgewachsener Ort dazu, damit die Runde gemischt ist. Ist keiner fällig, gibt
// es keine Runde. staende: { ort: Stand }. reihenfolge: die Orte in der Reihenfolge der Karte.
export function orteDerRunde(staende, reihenfolge, gespielt) {
  const fertige = reihenfolge.filter((id) => fertig(staende[id])).sort((a, b) => wartet(staende[b], gespielt) - wartet(staende[a], gespielt));
  const dran = fertige.filter((id) => faellig(staende[id], gespielt));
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
// gespielt: wie viele Runden das Kind vor dieser Runde gespielt hat. Diese Runde ist die nächste.
// Alles ohne Hilfe: Die Pause wird länger, aber nur, wenn der Ort wirklich fällig war. Sonst beginnt sie wieder kurz.
export function nachRunde(stand, werte, gespielt) {
  if (!fertig(stand) || werte.length === 0) return stand;
  const gut = werte.every((w) => w === 'ohne'), war = faellig(stand, gespielt), stufe = stand.stufe ?? 0;
  if (!gut) return { ...stand, runde: gespielt + 1, stufe: 0 };
  return war ? { ...stand, runde: gespielt + 1, stufe: Math.min(stufe + 1, ABSTAENDE.length - 1) } : stand;
}
