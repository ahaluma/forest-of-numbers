// Service Worker (Entscheidung 3): Das Spiel läuft nach dem ersten Öffnen auch ohne Netz.
// Erst das Netz, dann der Zwischenspeicher: Mit Netz kommt immer die neueste Fassung, ohne Netz oder nach GEDULD_MS
// die zuletzt geladene.
// DATEIEN muss jede Datei enthalten, die das Spiel braucht. test/app.test.mjs prüft das.
// Auf derselben Domain (ahaluma.github.io) liegen noch andere Seiten mit eigenen Vorräten. Dieser Service Worker
// räumt nur Vorräte mit seinem eigenen Vorsatz weg.
const VORSATZ = 'forest-of-numbers-';
const SPEICHER = `${VORSATZ}68`;
// So lange wartet das Spiel auf das Netz, bevor es den Vorrat nimmt. Bei sehr schlechtem Netz hinge es sonst, bis
// der Browser aufgibt.
const GEDULD_MS = 3000;
// Die Module laden in mehreren Runden nacheinander (jede Datei nennt die nächsten). Müsste jede Runde neu warten,
// dauerte der Start ein Vielfaches von GEDULD_MS. Hat das Netz einmal zu lange gebraucht, kommt darum eine halbe
// Minute lang alles sofort aus dem Vorrat; im Hintergrund wird er weiter erneuert.
const LAHM_MS = 30000, LAHM = 'lahm';
let lahmBis = 0;
const DATEIEN = [
  './',
  'index.html',
  'eltern.html',
  'manifest.webmanifest',
  'app/bilder/symbol-180.png',
  'app/bilder/symbol-192.png',
  'app/bilder/symbol-512.png',
  'app/basis.mjs',
  'app/bausteine.mjs',
  'app/ebenen.mjs',
  'app/ebenen/zahlen.mjs',
  'app/ebenen/rechnen.mjs',
  'app/ebenen/brueche.mjs',
  'app/ebenen/formen.mjs',
  'app/ebenen/messen.mjs',
  'app/land.mjs',
  'app/lichtung.mjs',
  'app/schilder.mjs',
  'app/orte/bruch.mjs',
  'app/orte/bruchvgl.mjs',
  'app/orte/dezimal.mjs',
  'app/orte/negativ.mjs',
  'app/orte/waage.mjs',
  'app/orte/doppelt.mjs',
  'app/orte/bis100.mjs',
  'app/orte/einmaleins.mjs',
  'app/orte/flaeche.mjs',
  'app/orte/hundert.mjs',
  'app/orte/hunderter.mjs',
  'app/orte/hundertstel.mjs',
  'app/orte/mal.mjs',
  'app/orte/plus.mjs',
  'app/orte/prozent.mjs',
  'app/orte/stellen.mjs',
  'app/orte/teilen.mjs',
  'app/orte/tausender.mjs',
  'app/orte/uebertrag.mjs',
  'app/orte/uhr.mjs',
  'app/orte/umfang.mjs',
  'app/orte/runden.mjs',
  'app/orte/volumen.mjs',
  'app/orte/erweitern.mjs',
  'app/orte/fuenf.mjs',
  'app/formen.mjs',
  'app/koerper.mjs',
  'app/muster.mjs',
  'app/strahl.mjs',
  'app/orte/muster.mjs',
  'app/orte/kette.mjs',
  'app/orte/formen.mjs',
  'app/orte/wachsen.mjs',
  'app/orte/balken.mjs',
  'app/orte/anteil.mjs',
  'app/orte/bruchplus.mjs',
  'app/orte/dezimalplus.mjs',
  'app/orte/rest.mjs',
  'app/orte/vorrang.mjs',
  'app/orte/gewicht.mjs',
  'app/orte/koerper.mjs',
  'app/orte/teiler.mjs',
  'app/orte/dreieck.mjs',
  'app/orte/drehen.mjs',
  'app/orte/grossmal.mjs',
  'app/orte/chance.mjs',
  'app/orte/winkelsumme.mjs',
  'app/orte/vierecke.mjs',
  'app/orte/achsen.mjs',
  'app/orte/kombi.mjs',
  'app/orte/dreieckarten.mjs',
  'app/figuren.mjs',
  'app/orte/mittel.mjs',
  'app/orte/winkel.mjs',
  'app/orte/koordinaten.mjs',
  'app/orte/verhaeltnis.mjs',
  'app/orte/tausch.mjs',
  'app/orte/schriftlich.mjs',
  'app/orte/schriftminus.mjs',
  'app/orte/schriftmal.mjs',
  'app/orte/schriftgeteilt.mjs',
  'app/orte/muenzen.mjs',
  'app/orte/laengen.mjs',
  'app/orte/symmetrie.mjs',
  'app/orte/grosszahl.mjs',
  'app/orte/vergleich.mjs',
  'app/orte/zehn.mjs',
  'app/orte/zwanzig.mjs',
  'app/profile.mjs',
  'app/raetsel.mjs',
  'app/spiel.mjs',
  'app/stil.css',
  'src/land.mjs',
  'src/lichtung.mjs',
  'src/ort.mjs',
  'src/uebungsstufen.mjs',
  'src/fortschritt.mjs',
  'src/ortsnamen.mjs',
  'src/orte/bruch.mjs',
  'src/orte/bruchvgl.mjs',
  'src/orte/dezimal.mjs',
  'src/orte/negativ.mjs',
  'src/orte/waage.mjs',
  'src/orte/doppelt.mjs',
  'src/orte/bis100.mjs',
  'src/orte/einmaleins.mjs',
  'src/orte/flaeche.mjs',
  'src/orte/hundert.mjs',
  'src/orte/hunderter.mjs',
  'src/orte/hundertstel.mjs',
  'src/orte/mal.mjs',
  'src/orte/plus.mjs',
  'src/orte/prozent.mjs',
  'src/orte/stellen.mjs',
  'src/orte/teilen.mjs',
  'src/orte/tausender.mjs',
  'src/orte/uebertrag.mjs',
  'src/orte/uhr.mjs',
  'src/orte/umfang.mjs',
  'src/orte/runden.mjs',
  'src/orte/volumen.mjs',
  'src/orte/erweitern.mjs',
  'src/orte/fuenf.mjs',
  'src/orte/muster.mjs',
  'src/orte/kette.mjs',
  'src/orte/formen.mjs',
  'src/orte/wachsen.mjs',
  'src/orte/balken.mjs',
  'src/orte/anteil.mjs',
  'src/orte/bruchplus.mjs',
  'src/orte/dezimalplus.mjs',
  'src/orte/rest.mjs',
  'src/orte/vorrang.mjs',
  'src/orte/gewicht.mjs',
  'src/orte/koerper.mjs',
  'src/orte/teiler.mjs',
  'src/orte/dreieck.mjs',
  'src/orte/drehen.mjs',
  'src/orte/grossmal.mjs',
  'src/orte/chance.mjs',
  'src/orte/winkelsumme.mjs',
  'src/orte/vierecke.mjs',
  'src/orte/achsen.mjs',
  'src/orte/kombi.mjs',
  'src/orte/dreieckarten.mjs',
  'src/formen.mjs',
  'src/orte/mittel.mjs',
  'src/orte/winkel.mjs',
  'src/orte/koordinaten.mjs',
  'src/orte/verhaeltnis.mjs',
  'src/orte/tausch.mjs',
  'src/orte/schriftlich.mjs',
  'src/orte/schriftminus.mjs',
  'src/orte/schriftmal.mjs',
  'src/orte/schriftgeteilt.mjs',
  'src/orte/muenzen.mjs',
  'src/orte/laengen.mjs',
  'src/orte/symmetrie.mjs',
  'src/orte/grosszahl.mjs',
  'src/orte/vergleich.mjs',
  'src/orte/zehn.mjs',
  'src/orte/zwanzig.mjs',
  'src/profile.mjs',
  'src/regeln.mjs',
  'src/welt.mjs',
  'src/wiederholen.mjs',
  'src/angebote.mjs', 'src/zufall.mjs',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SPEICHER).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((alle) => Promise.all(alle.filter((k) => k.startsWith(VORSATZ) && k !== SPEICHER).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Der Vorrat zu einer Anfrage, nur aus dem eigenen Speicher. Die Seite selbst gibt es unter jeder Adresse (?seed=1).
async function ausVorrat(anfrage) {
  const c = await caches.open(SPEICHER);
  return (await c.match(anfrage, { ignoreSearch: true })) ?? (anfrage.mode === 'navigate' ? c.match('index.html') : undefined);
}

async function hole(anfrage) {
  const netz = fetch(anfrage).then((antwort) => {
    if (antwort.ok) { const kopie = antwort.clone(); caches.open(SPEICHER).then((c) => c.put(anfrage, kopie)); }
    return antwort;
  });
  const vorrat = await ausVorrat(anfrage);
  if (!vorrat) return netz;                 // noch nichts im Vorrat: Es bleibt nur das Netz
  netz.catch(() => {});                     // läuft weiter und erneuert den Vorrat, wenn es noch klappt
  if (Date.now() < lahmBis) return vorrat;
  const zuSpaet = new Promise((_, nein) => { setTimeout(() => nein(LAHM), GEDULD_MS); });
  return Promise.race([netz, zuSpaet]).then((antwort) => (antwort.ok ? antwort : vorrat), (grund) => {
    if (grund === LAHM) lahmBis = Date.now() + LAHM_MS;
    return vorrat;
  });
}

self.addEventListener('fetch', (e) => {
  const anfrage = e.request;
  if (anfrage.method !== 'GET' || new URL(anfrage.url).origin !== location.origin) return;
  e.respondWith(hole(anfrage));
});
