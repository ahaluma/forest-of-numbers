// Sicherung (Entscheidung 99): der Spielstand aller Kinder als Datei, zum Aufheben und für ein anderes Gerät.
// Hier steht nur die Logik, ohne Oberfläche. Die Knöpfe stehen auf der Elternseite (eltern.html).
// Eine Sicherung ist lesbarer Text: { art, fassung, gesichert, profile }. profile ist dasselbe wie in der Ablage
// (src/profile.mjs) und geht beim Lesen durch dieselbe Prüfung wie der gespeicherte Stand.
import { leseAblage, PROFILE_MAX } from './profile.mjs';

export const ART = 'forest-of-numbers-sicherung';
// Hochzählen, wenn ein älteres Spiel eine neue Datei nicht mehr richtig lesen könnte.
export const FASSUNG = 1;

export const packe = (ablage, jetzt = new Date()) => JSON.stringify({ art: ART, fassung: FASSUNG, gesichert: jetzt.toISOString(), profile: ablage.profile }, null, 1);
// Das Datum im Namen ist das des Geräts, nicht das der Weltzeit.
export function dateiname(jetzt = new Date()) {
  const zwei = (n) => String(n).padStart(2, '0');
  return `forest-of-numbers-${jetzt.getFullYear()}-${zwei(jetzt.getMonth() + 1)}-${zwei(jetzt.getDate())}.json`;
}

// Den Text einer Datei lesen: die Kinder darin, oder null, wenn es keine Sicherung ist oder kein Kind darin steht.
export function liesSicherung(text) {
  let daten;
  try { daten = JSON.parse(String(text).replace(/^\uFEFF/, '')); } catch { return null; }
  if (daten?.art !== ART || !Number.isInteger(daten.fassung) || daten.fassung < 1 || daten.fassung > FASSUNG) return null;
  const { profile } = leseAblage(JSON.stringify({ profile: daten.profile }));
  return profile.length ? profile : null;
}

// Jedes Kind aus der Datei neben dem, was am Gerät liegt: { kind, hier, vor }.
//   hier  dasselbe Kind an diesem Gerät oder null. Dasselbe heißt: gleicher Name und gleiche Farbe. Das Alter kann die
//         Elternseite ändern (Entscheidung 103). Es entscheidet nur, wenn mehrere Kinder passen. Die Nummer hilft nicht,
//         denn jedes Gerät zählt für sich.
//   vor   Der Vorschlag: Neue Kinder kommen dazu. Ein Kind, das hier schon weiter ist, bleibt, wie es ist.
export function vergleiche(ablage, kinder) {
  const paare = new Map(), vergeben = new Set();
  const suche = (passt) => { for (const kind of kinder) if (!paare.has(kind)) {
    const hier = ablage.profile.find((p) => !vergeben.has(p.id) && p.name === kind.name && p.farbe === kind.farbe && passt(p, kind));
    if (hier) { paare.set(kind, hier); vergeben.add(hier.id); }
  } };
  suche((p, kind) => p.alter === kind.alter);
  suche(() => true);
  return kinder.map((kind) => { const hier = paare.get(kind) ?? null; return { kind, hier, vor: !hier || kind.runden >= hier.runden }; });
}

// Die gewählten Zeilen aus vergleiche übernehmen. Ein Kind, das es hier gibt, bekommt den Stand aus der Datei, ein neues
// kommt dazu. Alle anderen Kinder am Gerät bleiben unberührt. null, wenn der Platz nicht für alle reicht.
export function uebernimm(ablage, zeilen) {
  const neu = zeilen.filter((z) => !z.hier);
  if (ablage.profile.length + neu.length > PROFILE_MAX) return null;
  const ersatz = new Map(zeilen.filter((z) => z.hier).map((z) => [z.hier.id, { ...z.kind, id: z.hier.id }]));
  const frei = Math.max(0, ...ablage.profile.map((p) => p.id)) + 1;
  return { ...ablage, profile: [...ablage.profile.map((p) => ersatz.get(p.id) ?? p), ...neu.map((z, i) => ({ ...z.kind, id: frei + i }))] };
}
