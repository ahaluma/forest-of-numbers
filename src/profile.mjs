// Profile (Entscheidung 8): Mehrere Kinder spielen an einem Gerät. Jedes hat einen Namen, ein Alter, ein Wesen in
// seiner Farbe und seinen eigenen Spielstand. Alles bleibt auf dem Gerät. Hier steht nur die Logik, ohne Oberfläche.
// Die Ablage ist ein Wert, der als Ganzes gespeichert wird: { profile: [ … ], aktiv: id oder null }.
// Ein Profil: { id, name, alter, farbe, staende: { ort: Stand }, verlauf: [ Runde ], runden }.
// gemischt: eine angefangene gemischte Runde (Entscheidung 65), { folge: [ [Ort, Schlüssel der Rechnung] ], ergebnis }.
// lichtung: was auf der Lichtung des Kindes steht (src/lichtung.mjs). Fehlt, solange es noch nie dort war.
// runden: wie viele Runden das Kind je gespielt hat. Danach richtet sich, wann ein Ort wiederkommt (src/wiederholen.mjs).
import { pruefeStand, istErgebnis } from './ort.mjs';
import { pruefeLichtung } from './lichtung.mjs';

export const ALTER = [6, 7, 8, 9, 10, 11, 12];
export const NAME_MAX = 12;
export const PROFILE_MAX = 8;
// Die Farben der Wesen. Jede hat einen eigenen Helligkeitswert, damit Farbe nicht das einzige Merkmal ist: Auf der
// Auswahl steht immer auch der Name.
export const FARBEN = ['#f2b632', '#6fb3f2', '#f28b6f', '#8fd08a', '#c9a0e8', '#f2a0c0'];
// So viele Runden merkt sich der Verlauf je Kind. Ältere fallen heraus.
export const VERLAUF_MAX = 200;

export const neueAblage = () => ({ profile: [], aktiv: null });

// Ein Name ist das, was jemand getippt hat, ohne Leerzeichen am Rand und höchstens NAME_MAX Zeichen lang.
export const putzeName = (name) => [...String(name ?? '').trim().replace(/\s+/g, ' ')].slice(0, NAME_MAX).join('').trim();
export const gueltig = ({ name, alter }) => putzeName(name) !== '' && ALTER.includes(alter);

function pruefeProfil(p) {
  if (!Number.isInteger(p?.id) || !gueltig(p)) return null;
  const staende = Object.fromEntries(Object.entries(p.staende && typeof p.staende === 'object' ? p.staende : {}).map(([ort, s]) => [ort, pruefeStand(s)]));
  const verlauf = (Array.isArray(p.verlauf) ? p.verlauf : []).filter((r) => r && typeof r.ort === 'string' && typeof r.phase === 'string').slice(-VERLAUF_MAX);
  // Ein Profil aus der Zeit vor dem Zähler bekommt die Länge seines Verlaufs.
  const runden = Number.isInteger(p.runden) && p.runden >= 0 ? p.runden : verlauf.length;
  const folge = p.gemischt?.folge;
  const gut = Array.isArray(folge) && folge.every((x) => Array.isArray(x) && x.length === 2 && x.every((t) => typeof t === 'string')) && istErgebnis(p.gemischt.ergebnis, folge.length);
  const gemischt = gut ? { gemischt: { folge, ergebnis: p.gemischt.ergebnis } } : {};
  return { id: p.id, name: putzeName(p.name), alter: p.alter, farbe: FARBEN.includes(p.farbe) ? p.farbe : FARBEN.at(0), staende, verlauf, runden, ...gemischt, ...(p.lichtung ? { lichtung: pruefeLichtung(p.lichtung) } : {}) };
}

// Gespeicherten Text lesen. Was nicht lesbar ist, fängt leer an. Ein einzelnes kaputtes Profil fällt heraus.
export function leseAblage(text) {
  try {
    const a = JSON.parse(text ?? 'null');
    const profile = (Array.isArray(a?.profile) ? a.profile : []).map(pruefeProfil).filter(Boolean)
      .filter((p, i, alle) => alle.findIndex((q) => q.id === p.id) === i).slice(0, PROFILE_MAX);
    return { profile, aktiv: profile.some((p) => p.id === a?.aktiv) ? a.aktiv : null };
  } catch { return neueAblage(); }
}

export const aktives = (ablage) => ablage.profile.find((p) => p.id === ablage.aktiv) ?? null;
export const istVoll = (ablage) => ablage.profile.length >= PROFILE_MAX;

// Ein neues Kind. Es ist danach das aktive. staende: ein Stand, der mitgebracht wird (aus der Zeit vor den Profilen).
export function legeAn(ablage, { name, alter, farbe }, staende = {}) {
  if (!gueltig({ name, alter }) || istVoll(ablage)) return ablage;
  const id = Math.max(0, ...ablage.profile.map((p) => p.id)) + 1;
  const profil = pruefeProfil({ id, name, alter, farbe, staende, verlauf: [] });
  return { profile: [...ablage.profile, profil], aktiv: id };
}
export const waehle = (ablage, id) => (ablage.profile.some((p) => p.id === id) ? { ...ablage, aktiv: id } : ablage);
export function entferne(ablage, id) {
  const profile = ablage.profile.filter((p) => p.id !== id);
  return { profile, aktiv: ablage.aktiv === id ? null : ablage.aktiv };
}
const aendere = (ablage, id, wie) => ({ ...ablage, profile: ablage.profile.map((p) => (p.id === id ? wie(p) : p)) });

// Das Alter ändern (Entscheidung 103). Es bestimmt, welche Orte offen sind und wo es weitergeht. Der Stand bleibt.
export const mitAlter = (ablage, id, alter) => (ALTER.includes(alter) ? aendere(ablage, id, (p) => ({ ...p, alter })) : ablage);

// Der Stand eines Ortes für ein Kind
export const mitStand = (ablage, id, ort, stand) => aendere(ablage, id, (p) => ({ ...p, staende: { ...p.staende, [ort]: stand } }));

// Eine angefangene gemischte Runde merken, oder mit null vergessen
export const mitGemischt = (ablage, id, gemischt) => aendere(ablage, id, ({ gemischt: alt, ...p }) => (gemischt ? { ...p, gemischt } : p));

// Die Lichtung eines Kindes merken (Entscheidung 101)
export const mitLichtung = (ablage, id, lichtung) => aendere(ablage, id, (p) => ({ ...p, lichtung }));

// Eine gespielte Runde in den Verlauf schreiben: { tag, ort, phase, ohne, mit, falsch }. tag: Tage seit 1970.
// Der Verlauf merkt sich nur die letzten Runden, der Zähler runden zählt alle.
export function mitRunde(ablage, id, { ort, phase, ergebnis, jetzt = Date.now() }) {
  const zaehle = (w) => ergebnis.filter((x) => x === w).length;
  const runde = { tag: Math.floor(jetzt / 86400000), ort, phase, ohne: zaehle('ohne'), mit: zaehle('mit'), falsch: zaehle('falsch') };
  return aendere(ablage, id, (p) => ({ ...p, verlauf: [...p.verlauf, runde].slice(-VERLAUF_MAX), runden: p.runden + 1 }));
}
