// Der Fortschritt eines Kindes für die Elternseite (Entscheidung 103): was geschafft ist, woran es gerade spielt und was
// ihm schwerfällt. Alles steht schon im Profil (src/profile.mjs), hier wird es nur zusammengefasst. Reine Logik.
import { PHASEN, neuerStand, ebenenVon } from './ort.mjs';
import { ORTE } from './welt.mjs';

// Mehr hilft Eltern nicht: Sie sollen eine Aufgabe zum Anschauen finden, keine Liste zum Abarbeiten.
export const SCHWERE_ORTE = 3, AUFGABEN_JE_ORT = 3;

// { runden, orte, geschafft: [id], dabei: [{ id, schritte }], schwer: [{ id, schluessel: [ … ] }] }
//   dabei    begonnene Orte, der zuletzt gespielte zuerst. schritte: wie viele der vier Phasen geschafft sind
//   schwer   die Orte mit den meisten schweren Rechnungen, je Ort die schwersten zuerst
export function fortschritt(profil) {
  const stand = (id) => profil.staende[id] ?? neuerStand(), ids = ORTE.map((o) => o.id);
  const zuletzt = (id) => profil.verlauf.map((r) => r.ort).lastIndexOf(id);
  const last = (id) => Object.values(stand(id).schwer).reduce((a, b) => a + b, 0);
  return {
    runden: profil.runden,
    orte: ids.length,
    geschafft: ids.filter((id) => stand(id).gewachsen === PHASEN.length),
    dabei: ids.filter((id) => stand(id).gewachsen < PHASEN.length && (stand(id).gewachsen > 0 || ebenenVon(stand(id)) > 0))
      .sort((a, b) => zuletzt(b) - zuletzt(a)).map((id) => ({ id, schritte: stand(id).gewachsen })),
    schwer: ids.filter((id) => last(id) > 0).sort((a, b) => last(b) - last(a)).slice(0, SCHWERE_ORTE)
      .map((id) => ({ id, schluessel: Object.entries(stand(id).schwer).sort((a, b) => b[1] - a[1]).slice(0, AUFGABEN_JE_ORT).map(([k]) => k) })),
  };
}

// Eine Rechnung als Text in der Grundform, das Gesuchte als ☐: „463 + 471 = ☐“. null, wenn sie ohne ihr Bild nichts sagt
// (etwa Muster und Formen, OHNE_BILD_UNKLAR) oder wenn es die Rechnung nicht mehr gibt.
const OHNE_BILD_UNKLAR = ['kette', 'balken', 'rest', 'symmetrie', 'teiler', 'dreieckarten'];
export function alsText(id, logik, schluessel) {
  if (OHNE_BILD_UNKLAR.includes(id)) return null;
  const r = logik.ausSchluessel(schluessel), teile = r && logik.zeile(r);
  if (!teile) return null;
  const wort = (t) => (t === null ? '☐' : Array.isArray(t) ? `${wort(t[0])}/${wort(t[1])}` : typeof t === 'object' ? undefined : String(t));
  const text = teile.map(wort);
  if (text.length < 3 || text.includes(undefined)) return null;
  // Was in der Rechenzeile dicht beieinander steht, gehört auch hier zusammen: 0,☐ und 8:☐, ☐° und ☐), ☐0 beim Runden
  return text.join(' ').replace(/\s+/g, ' ').replace(/(\d[,:]) ☐/g, '$1☐').replace(/☐ ([,)°%]|0(?!0))/g, '☐$1');
}
