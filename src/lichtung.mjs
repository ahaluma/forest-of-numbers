// „Meine Lichtung“ (Entscheidung 101, docs/konzept.md): der Grund wiederzukommen. Jeder Ort hat ein eigenes Wesen. Es
// wächst mit dem Baum: Ei, Ei mit Riss, geschlüpft, groß. Dazu kommen Fundstücke. Das Kind stellt alles auf seine
// Lichtung, wohin es will. Nichts davon geht verloren, nichts läuft ab, und keine Aufgabe hängt davon ab.
// Hier steht nur die Logik. Gezeichnet wird in app/lichtung.mjs.
// Die Lichtung eines Kindes (im Profil, src/profile.mjs): { plaetze: { Ding: [x, y] }, funde, wartet, runde, gesehen }
//   plaetze  wo ein Ding steht, in Prozent der Lichtung. Was hier fehlt, liegt im Regal. ich: der Begleiter.
//   funde    wie viele Fundstücke ausgepackt sind. Sie heißen f0, f1, …
//   wartet   wie viele Päckchen noch zu öffnen sind
//   runde    wie viele Runden das Kind gespielt hatte, als zuletzt ein Päckchen für einen neuen Tag kam
//   gesehen  wie weit alle Wesen zusammen waren, als das Kind zuletzt auf der Lichtung war

// Das Aussehen je Ort, vier Ziffern: Form, Kopf, Muster (0 bis 2), Farbe. Fest eingetragen und nicht aus der Reihenfolge
// der Karte berechnet: Kommt ein Ort dazu, behält jedes Kind seine Wesen. Ein neuer Ort braucht einen eigenen Eintrag.
export const AUSSEHEN = {
  zehn: '0000', plus: '1102', kette: '2204', doppelt: '3306', vergleich: '4401', formen: '5503',
  fuenf: '6605', stellen: '0113', zwanzig: '1215', hundert: '2310', bis100: '3412', uebertrag: '4514',
  muster: '5616', mal: '6011', teilen: '0226', einmaleins: '1321', muenzen: '2423', tausch: '3525',
  uhr: '4620', balken: '5022', hunderter: '6124', laengen: '0302', tausender: '1404', gewicht: '2506',
  rest: '3601', bruch: '4003', anteil: '5105', schriftlich: '6200', schriftminus: '0415', schriftmal: '1510',
  symmetrie: '2612', wachsen: '3014', flaeche: '4116', umfang: '5211', koerper: '6313', drehen: '0521',
  runden: '1623', schriftgeteilt: '2025', grossmal: '3120', vorrang: '4222', teiler: '5324', grosszahl: '6426',
  bruchvgl: '0604', erweitern: '1006', bruchplus: '2101', dezimal: '3203', dezimalplus: '4305', hundertstel: '5400',
  vierecke: '6502', achsen: '0010', kombi: '1112', negativ: '2214', prozent: '3316', dreieck: '4411',
  volumen: '5513', verhaeltnis: '6615', mittel: '0123', chance: '1225', winkel: '2320', winkelsumme: '3422',
  dreieckarten: '4524', koordinaten: '5626', waage: '6021',
};
export const FUND_ARTEN = 12, FUNDE_MAX = 48;
// So viele Dinge stehen höchstens zugleich auf der Lichtung, sonst ist auf einem Handy nichts mehr zu greifen.
export const PLAETZE_MAX = 30;
const RAND = { links: 8, rechts: 92, oben: 34, unten: 94 };

export const neueLichtung = () => ({ plaetze: {}, funde: 0, wartet: 0, runde: 0, gesehen: 0 });
export const lichtungVon = (profil) => profil.lichtung ?? neueLichtung();
const zahl = (n, max = Infinity) => (Number.isInteger(n) && n >= 0 ? Math.min(n, max) : 0);
const klemme = (n, von, bis) => Math.round(Math.min(bis, Math.max(von, n)) * 10) / 10;
export const fundNr = (ding) => (/^f\d+$/.test(ding) ? Number(ding.slice(1)) : -1);
const gibtEs = (ding, funde) => ding === 'ich' || Object.hasOwn(AUSSEHEN, ding) || (fundNr(ding) >= 0 && fundNr(ding) < funde);

// Gespeichertes prüfen. Was nicht stimmt, fällt heraus.
export function pruefeLichtung(l) {
  const funde = zahl(l?.funde, FUNDE_MAX), alt = l?.plaetze && typeof l.plaetze === 'object' ? l.plaetze : {};
  const gut = Object.entries(alt).filter(([ding, p]) => gibtEs(ding, funde) && Array.isArray(p) && p.length === 2 && p.every(Number.isFinite));
  const plaetze = Object.fromEntries([...gut.filter(([d]) => d === 'ich'), ...gut.filter(([d]) => d !== 'ich').slice(0, PLAETZE_MAX)]
    .map(([ding, [x, y]]) => [ding, [klemme(x, RAND.links, RAND.rechts), klemme(y, RAND.oben, RAND.unten)]]));
  return { plaetze, funde, wartet: zahl(l?.wartet, FUNDE_MAX - funde), runde: zahl(l?.runde), gesehen: zahl(l?.gesehen) };
}

// Alles, was dem Kind gehört: die Wesen der Orte, die schon wachsen, und die ausgepackten Fundstücke
export const besitz = (profil) => [
  ...Object.keys(AUSSEHEN).filter((ort) => (profil.staende[ort]?.gewachsen ?? 0) > 0),
  ...Array.from({ length: lichtungVon(profil).funde }, (_, i) => `f${i}`)];
export const imRegal = (profil) => besitz(profil).filter((ding) => !Object.hasOwn(lichtungVon(profil).plaetze, ding));

export const istVoll = (l) => Object.keys(l.plaetze).filter((d) => d !== 'ich').length >= PLAETZE_MAX;
export function stelle(l, ding, x, y) {
  if (!gibtEs(ding, l.funde) || (ding !== 'ich' && !Object.hasOwn(l.plaetze, ding) && istVoll(l))) return l;
  return { ...l, plaetze: { ...l.plaetze, [ding]: [klemme(x, RAND.links, RAND.rechts), klemme(y, RAND.oben, RAND.unten)] } };
}
// Zurück ins Regal. Der Begleiter bleibt immer da.
export function raeumeWeg(l, ding) {
  if (ding === 'ich') return l;
  const { [ding]: weg, ...plaetze } = l.plaetze;
  return { ...l, plaetze };
}
// Wo ist am meisten Platz? Dorthin kommt, was das Kind im Regal antippt.
export const ICH_PLATZ = [50, 58];
export function freierPlatz(l) {
  const belegt = Object.values({ ich: ICH_PLATZ, ...l.plaetze });
  let bester = null, weit = -1;
  for (let y = 46; y <= 88; y += 7) for (let x = 14; x <= 86; x += 9) {
    const abstand = Math.min(...belegt.map(([a, b]) => Math.hypot(a - x, (b - y) * 1.3)));
    if (abstand > weit) { weit = abstand; bester = [x, y]; }
  }
  return bester;
}

// ---------- Fundstücke ----------
// Ein Päckchen kommt nach jeder gemischten Runde, und eines, wenn das Kind an einem neuen Tag wiederkommt und seit dem
// letzten gespielt hat. Wie viele Tage dazwischen liegen, ist gleich: Wer eine Woche fehlt, verliert nichts.
export const bringePaeckchen = (l) => (l.funde + l.wartet < FUNDE_MAX ? { ...l, wartet: l.wartet + 1 } : l);
export function nachNeuemTag(profil, heute) {
  const l = lichtungVon(profil), zuletzt = profil.verlauf.at(-1)?.tag;
  return Number.isInteger(zuletzt) && zuletzt < heute && profil.runden > l.runde ? { ...bringePaeckchen(l), runde: profil.runden } : l;
}
export const packeAus = (l) => (l.wartet > 0 ? { ...l, wartet: l.wartet - 1, funde: l.funde + 1 } : l);

// ---------- Gibt es etwas Neues zu sehen? ----------
export const wachstum = (profil) => Object.keys(AUSSEHEN).reduce((n, ort) => n + (profil.staende[ort]?.gewachsen ?? 0), 0);
export const gibtNeues = (profil) => lichtungVon(profil).wartet > 0 || wachstum(profil) > lichtungVon(profil).gesehen;
