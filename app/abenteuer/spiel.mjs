// Das Abenteuer (Entscheidung 89, docs/abenteuer.md): Der Fuchs läuft durch eine Landschaft. Ein Tipp schickt ihn los.
// Vor einem Hindernis oder bei einem Tier löst das Kind eine Aufgabe, und die Welt verändert sich sofort.
// Was wo wartet, entscheidet src/abenteuer.mjs. Die Aufgaben selbst zeigt app/raetsel.mjs, wie auf der Karte.
// Adresse: ?seed=5, ?schnell und ?runde=40 wie in app/spiel.mjs.
import { el, svg, zeige, ZEICHEN, adresse, setzeWesenFarbe, setzeWesenBild, laufNr, warte, handZu, wurzel, setzeTon } from '../basis.mjs';
import { schild } from '../schilder.mjs';
import { zeigeProfile, zeigeNeu } from '../profile.mjs';
import { starteFassung, elternknopf } from '../land.mjs';
import { zeigeRaetsel } from '../raetsel.mjs';
import { OBERFLAECHE } from '../orte.mjs';
import { SCHLUESSEL, speicher } from '../speicher.mjs';
import { figur, gruppe, fuchsText, tierText, geschenkText, hausText, baumText, blumeText, paketText, sternText, STATION, HINDERNIS, GESCHENK_NAMEN } from './bilder.mjs';
import { mitTat } from './taten.mjs';
import * as T from './ton.mjs';
import { neuerStand, nachPhase, angefangen, naechstePhase, urteil, merke, passeAn, PHASEN } from '../../src/ort.mjs';
import { ORTE, offen } from '../../src/welt.mjs';
import { aufgabenAus } from '../../src/wiederholen.mjs';
import { leseAblage, aktives, legeAn, waehle, entferne, mitStand, mitRunde } from '../../src/profile.mjs';
import { zufall } from '../../src/zufall.mjs';
import * as A from '../../src/abenteuer.mjs';

const { BREITE, HOEHE, BEREICHE, HINDERNISSE, STATIONEN, STERNE_JE_GESCHENK } = A;
let seed = Number(adresse.get('seed')) || Date.now() % 1e9;
const SCHNELL = adresse.has('schnell');

// ---------- Speicher ----------
// Die Kinder und ihre Stände teilt sich das Abenteuer mit der Karte. Was nur zum Abenteuer gehört, steht daneben in
// einem eigenen Wert: { id des Kindes: Abenteuer }. So bleibt die Karte, wie sie ist.
const SCHLUESSEL_A = 'forest-of-numbers-abenteuer';
const lege = (k, wert) => { try { speicher.setItem(k, JSON.stringify(wert)); } catch { /* Speicher voll oder gesperrt: Das Spiel läuft weiter */ } };
let ablage = leseAblage(speicher.getItem(SCHLUESSEL));
let alle = (() => { try { const a = JSON.parse(speicher.getItem(SCHLUESSEL_A) ?? '{}'); return a && typeof a === 'object' && !Array.isArray(a) ? a : {}; } catch { return {}; } })();
function sichere(neu) { ablage = neu; lege(SCHLUESSEL, ablage); }
const profil = () => aktives(ablage);
const gespielt = () => Number(adresse.get('runde')) || profil().runden;
const kind = () => ({ staende: profil().staende, alter: profil().alter, runden: gespielt() });
const stand = (id) => profil().staende[id] ?? neuerStand();
const abenteuer = () => A.pruefeAbenteuer(alle[profil().id], profil().staende);
function merkeAbenteuer(ab) { alle = { ...alle, [profil().id]: ab }; lege(SCHLUESSEL_A, alle); }
const setzeStand = (id, s) => sichere(mitStand(ablage, profil().id, id, s));
const zaehleRunde = (ort, phase, ergebnis) => sichere(mitRunde(ablage, profil().id, { ort, phase, ergebnis }));

// ---------- Ton (Entscheidung 90) ----------
const SCHLUESSEL_T = 'forest-of-numbers-ton';
T.schalte(speicher.getItem(SCHLUESSEL_T) !== 'false');
setzeTon(T.spiele);
// Jede Berührung weckt den Ton. Ein Knopf klingt, eine Ziffer so hoch, wie sie groß ist.
document.addEventListener('pointerdown', (e) => {
  T.wecke();
  const k = e.target.closest?.('button');
  if (!k || k.disabled) return;
  const text = k.textContent.trim();
  if (/^\d$/.test(text)) T.spiele('zahl', Number(text)); else T.spiele('tipp');
}, true);
document.addEventListener('pointerup', () => T.wecke(), true);
document.addEventListener('visibilitychange', () => T.pause(document.hidden));
function tonknopf() {
  const bild = () => svg('svg', { viewBox: '-30 -26 66 52', 'aria-hidden': 'true' }, svg('path', { class: 'lautsprecher', d: 'M-20 -7H-10L3 -19V19L-10 7H-20Z' }),
    svg('path', { class: 'schall', d: T.istAn() ? 'M12 -9Q18 0 12 9M20 -17Q31 0 20 17' : 'M13 -8L27 8M27 -8L13 8' }));
  const k = el('button', { class: 'rund tonknopf', 'aria-label': '♪', onclick: () => { T.schalte(!T.istAn()); lege(SCHLUESSEL_T, T.istAn()); male(); } });
  const male = () => { k.classList.toggle('stumm', !T.istAn()); k.setAttribute('aria-pressed', String(T.istAn())); k.replaceChildren(bild()); };
  male();
  return k;
}

// ---------- Wer spielt? ----------
function zeigeStart() {
  wurzel.className = '';
  setzeWesenBild(null);
  const neu = (zurueck) => zeigeNeu({ zurueck, fertig: (angaben) => { sichere(legeAn(ablage, angaben)); zeigeWelt(); } });
  if (ablage.profile.length === 0) return neu(null);
  return zeigeProfile(ablage, { waehle: (id) => { sichere(waehle(ablage, id)); zeigeWelt(); }, neu: () => neu(zeigeStart),
    loesche: (id) => { alle = Object.fromEntries(Object.entries(alle).filter(([k]) => k !== String(id))); lege(SCHLUESSEL_A, alle); sichere(entferne(ablage, id)); zeigeStart(); } });
}

// ---------- Die Landschaft ----------
const HAUS = { x: 560, y: 1800 };
// Wo die Geschenke auf der Lichtung stehen, in der Reihenfolge, in der sie kommen
const PLAETZE = [[760, 1790], [380, 1800], [900, 1860], [190, 1830], [700, 1960], [400, 1970], [250, 1970], [860, 2010], [980, 1960], [130, 1950], [960, 1740], [180, 1720], [560, 2040], [760, 1690], [330, 2070]];
const BAEUME = [[30, 1500], [40, 1240], [30, 1010], [50, 760], [35, 480], [60, 190], [1070, 1500], [1060, 1250], [1075, 990], [1050, 740], [1065, 460], [1040, 180], [250, 110], [470, 90], [690, 100], [880, 110],
  [40, 1700], [30, 1900], [1070, 1690], [1065, 1890], [550, 1240], [560, 1530], [545, 1160], [545, 720], [560, 800], [540, 880], [555, 960], [548, 1030], [130, 2140], [420, 2150], [700, 2145], [960, 2140], [120, 1230], [980, 1450], [960, 730], [120, 990], [150, 260], [950, 250]];
const tupfer = Array.from({ length: 46 }, (_, i) => ({ x: 60 + (i * 367) % 980, y: 150 + (i * 811) % 1960, i })).filter((t) => Object.values(BEREICHE).some((b) => t.x > b.x + 10 && t.x < b.x + b.w - 10 && t.y > b.y + 20 && t.y < b.y + b.h - 10));
const bach = (y, i) => { const d = `M-60 ${y}C200 ${y - 46 + i * 14} 330 ${y + 34} 560 ${y}S900 ${y - 34} 1160 ${y + 16}`; return [svg('path', { d, class: 'bachufer' }), svg('path', { d, class: 'bach' }), svg('path', { d, class: 'bachwelle' })]; };
function boden() {
  return svg('svg', { class: 'grund', viewBox: `0 0 ${BREITE} ${HOEHE}`, width: BREITE, height: HOEHE, 'aria-hidden': 'true' },
    svg('rect', { class: 'waldrand', width: BREITE, height: HOEHE }),
    Object.values(BEREICHE).map((b) => svg('rect', { class: 'gras', x: b.x - 44, y: b.y - 60, width: b.w + 88, height: b.h + 110, rx: 70 })),
    svg('rect', { class: 'gras hell', x: BEREICHE.garten.x - 20, y: BEREICHE.garten.y - 30, width: BEREICHE.garten.w + 40, height: BEREICHE.garten.h + 50, rx: 60 }),
    [1580, 1100, 620].map(bach), svg('path', { class: 'hecke', d: 'M550 1185V1330M550 1450V1500M550 705V1010' }),
    svg('path', { class: 'trampelpfad', d: 'M560 1860C540 1720 330 1760 330 1660M330 1500C330 1420 400 1390 470 1390M330 1500C330 1400 210 1330 210 1180M630 1390C760 1390 880 1340 880 1180M210 1020C200 900 330 850 330 700M880 1020C880 940 800 860 800 700M330 540C330 470 420 470 520 470M800 540C800 490 700 470 600 470' }));
}
const mitte = (h) => ({ x: (h.a.x + h.b.x) / 2, y: (h.a.y + h.b.y) / 2 });
const vier = (n) => el('span', { class: 'punkte' }, PHASEN.map((_, i) => el('i', { class: n > i ? 'voll' : '' })));

// Die Welt zeigen. nach: was gerade geschehen ist, damit das Kind es sieht: { platz, sterne, geloest, gewachsen }.
function zeigeWelt(nach = null) {
  const p = profil();
  if (!p) return zeigeStart();
  setzeWesenFarbe(p.farbe);
  setzeWesenBild(() => gruppe(fuchsText(p.farbe), { transform: 'translate(0 19) scale(.27)' }));
  wurzel.className = 'welt';
  let ab = abenteuer();
  seed += 1;
  const verteilt = A.verteile(kind(), ab, zufall(seed)), wartet = verteilt.wartet;
  ab = verteilt.abenteuer;
  merkeAbenteuer(ab);
  const vorher = ab.sterne - (nach?.sterne ?? 0), geschenkeVorher = A.geschenke(vorher), geschenkNeu = A.geschenke(ab.sterne) > geschenkeVorher;

  // ---------- Was in der Landschaft steht ----------
  const land = el('div', { class: 'landschaft', style: `width:${BREITE}px;height:${HOEHE}px` }, boden());
  for (const t of tupfer) land.append(figur(blumeText(t.i), t.x, t.y, { s: 0.42, tiefe: 1 }));
  BAEUME.forEach(([x, y], i) => land.append(figur(baumText(i), x, y, { s: 0.95 + (i % 4) * 0.12 })));
  land.append(figur(hausText(), HAUS.x, HAUS.y, { s: 1.25 }));
  const stelleGeschenk = (i) => {
    const platz = PLAETZE[i];
    // Sind alle Gegenstände da, blüht für jedes weitere Geschenk eine große Blume
    const n = i - PLAETZE.length, [x, y] = platz ?? [110 + (n * 73) % 890, 1660 + (n * 137) % 390], f = figur(platz ? geschenkText(GESCHENK_NAMEN[i]) : blumeText(n), x, y, { s: platz ? 0.9 : 1.1 });
    land.append(f);
    return f;
  };
  for (let i = 0; i < Math.min(geschenkeVorher, 90); i++) stelleGeschenk(i);
  const hindernisse = new Map(HINDERNISSE.map((h) => {
    const m = mitte(h), f = figur(HINDERNIS[h.art](ab.auf[h.id]), m.x, m.y, { klasse: ab.auf[h.id] ? 'auf' : '', tiefe: h.art === 'tor' ? m.y + 20 : 2 });
    land.append(f);
    return [h.id, f];
  }));
  const tiere = new Map();
  for (const s of STATIONEN) {
    const n = stand(s.ort).gewachsen, gebaut = nach?.platz === s.id && nach.gewachsen;
    land.append(figur(STATION[s.id](n, gebaut), s.x, s.y, { klasse: 'station', tiefe: ['teich', 'garten'].includes(s.id) ? 3 : s.y }));
    if (s.tier) { const t = figur(tierText(s.tier, nach?.platz === s.id && nach.geloest ? 'joy' : 'smile'), s.steh.x - 70, s.steh.y - 10, { s: 0.62, klasse: 'tier' }); land.append(t); tiere.set(s.id, t); }
    // Unter der Station: vier Punkte für die vier Phasen. Schläft sie noch, ein Schloss und drei Punkte wie auf der Karte.
    const wach = offen(s.ort, p.staende, p.alter), davor = ORTE.find((o) => o.id === s.ort).braucht;
    const y = s.y + { teich: 74, muehle: 18, busch: 22, garten: 124 }[s.id];
    land.append(el('div', { class: 'stationspunkte', style: `left:${s.x}px;top:${y}px` }, wach ? vier(n)
      : el('span', { class: 'schloss' }, ZEICHEN.schloss(), [1, 2, 3].map((k) => el('i', { class: stand(davor.ort).gewachsen >= k ? 'voll' : '' })))));
  }
  // Sprechblasen: Das Schild des Ortes zeigt, welche Aufgabe hier wirklich wartet
  const blasen = new Map();
  for (const [id, t] of Object.entries(wartet)) {
    const h = HINDERNISSE.find((x) => x.id === id), s = STATIONEN.find((x) => x.id === id);
    const ort = h ? { x: mitte(h).x + (h.art === 'tor' ? 0 : 88), y: mitte(h).y - (h.art === 'tor' ? 66 : -26) } : s.tier ? { x: s.steh.x - 70, y: s.steh.y - 86 } : { x: s.x, y: s.y - 150 };
    const b = el('button', { class: `blase${t.art === 'station' ? ' gross-blase' : ''}`, style: `left:${ort.x}px;top:${ort.y}px`, 'aria-label': `${ORTE.findIndex((o) => o.id === t.ort) + 1}`, onclick: (e) => { e.stopPropagation(); geheZu(id); } }, schild(t.ort));
    land.append(b);
    blasen.set(id, { b, ...ort });
  }
  const fuchsInnen = gruppe(fuchsText(p.farbe, nach?.geloest ? 'joy' : 'smile'), { transform: 'scale(.72)' });
  const fuchs = figur('', 0, 0, { klasse: 'fuchs' });
  fuchs.replaceChildren(fuchsInnen);
  land.append(fuchs);

  // ---------- Kopf: Sterne und der Weg zum nächsten Geschenk stehen oben ----------
  const sternzahl = el('b', {}, String(vorher)), sternPunkte = el('span', { class: 'schritte' });
  const sternKnopf = el('div', { class: 'sterne' }, svg('svg', { viewBox: '-24 -24 48 48', 'aria-hidden': 'true' }, gruppe(sternText())), sternzahl, sternPunkte, svg('svg', { class: 'paket', viewBox: '-46 -104 92 112', 'aria-hidden': 'true' }, gruppe(paketText())));
  const malePunkte = (n, voll = false) => { sternPunkte.replaceChildren(...Array.from({ length: STERNE_JE_GESCHENK }, (_, i) => el('span', { class: `schritt${voll || i < n % STERNE_JE_GESCHENK ? ' stern' : ''}` }))); };
  malePunkte(vorher);
  const ich = el('button', { class: 'rund ich', 'aria-label': '☺', onclick: zeigeStart }, svg('svg', { viewBox: '-50 -152 100 116', 'aria-hidden': 'true' }, gruppe(fuchsText(p.farbe))));
  const pfeile = el('div', { class: 'randzeichen' });
  const fenster = el('div', { class: 'fenster', onclick: tippe }, land, pfeile);
  zeige(fenster, el('div', { class: 'kopf' }, ich, sternKnopf, el('span', { class: 'rechts' }, elternknopf())), tonknopf());

  // ---------- Der Fuchs läuft, die Kamera folgt ----------
  const meiner = laufNr(), da = () => meiner === laufNr();
  const f = { x: ab.fuchs.x, y: ab.fuchs.y, seite: 1 };
  let halte = [], dann = null, gesperrt = nach !== null, zuletztGetippt = 0, kam = null;
  const zoom = () => Math.max(0.55, Math.min(1.15, Math.min(fenster.clientWidth, fenster.clientHeight) / 560));
  function male() {
    fuchs.style.left = `${f.x}px`; fuchs.style.top = `${f.y}px`; fuchs.style.zIndex = Math.round(f.y);
    fuchsInnen.setAttribute('transform', `scale(${0.72 * f.seite} .72)`);
    const z = zoom(), W = fenster.clientWidth, H = fenster.clientHeight, grenze = (v, halb, max) => (2 * halb >= max ? max / 2 : Math.max(halb, Math.min(max - halb, v)));
    const ziel = { x: grenze(f.x, W / 2 / z, BREITE), y: grenze(f.y - 50, H / 2 / z, HOEHE) };
    kam = kam ? { x: kam.x + (ziel.x - kam.x) * 0.14, y: kam.y + (ziel.y - kam.y) * 0.14 } : ziel;
    if (SCHNELL) kam = ziel;
    land.style.transform = `translate(${W / 2 - kam.x * z}px, ${H / 2 - kam.y * z}px) scale(${z})`;
    maleRand(z, W, H);
  }
  // Was wartet, aber nicht im Bild ist, steht am Rand in seiner Richtung: die zwei nächsten Plätze und der Garten
  const randknoepfe = new Map();
  function maleRand(z, W, H) {
    const lage = [...blasen].map(([id, b]) => ({ id, x: W / 2 + (b.x - kam.x) * z, y: H / 2 + (b.y - kam.y) * z, weit: Math.hypot(b.x - f.x, b.y - f.y) }));
    const weg = lage.filter((l) => l.x < 20 || l.x > W - 20 || l.y < 70 || l.y > H - 10).sort((a, b) => a.weit - b.weit).slice(0, 3);
    for (const [id, k] of randknoepfe) if (!weg.some((l) => l.id === id)) { k.remove(); randknoepfe.delete(id); }
    // Frei bleiben der Tonknopf und die Sprechblasen, die schon im Bild sind
    const belegt = [{ x: W - 34, y: 92 }, ...lage.filter((l) => !weg.includes(l)).map((l) => ({ x: l.x, y: l.y - 38 * z }))];
    for (const l of weg) {
      let k = randknoepfe.get(l.id);
      if (!k) { k = el('button', { class: 'rund randknopf', 'aria-label': '→', onclick: (e) => { e.stopPropagation(); geheZu(l.id); } }, schild(wartet[l.id].ort), el('i', {})); randknoepfe.set(l.id, k); pfeile.append(k); }
      const x = Math.max(34, Math.min(W - 34, l.x));
      let y = Math.max(104, Math.min(H - 40, l.y));
      // Ist der Platz belegt, rückt das Zeichen zur Mitte hin weiter. Die Richtung bleibt, sonst spränge es ewig hin und her.
      const rueck = y > H / 2 ? -31 : 31;
      for (let i = 0; i < 12 && belegt.some((q) => Math.hypot(q.x - x, q.y - y) < 58); i++) y += rueck;
      belegt.push({ x, y });
      k.style.transform = `translate(${x - 26}px, ${y - 26}px)`;
      k.style.setProperty('--w', `${Math.atan2(l.y - y, l.x - x)}rad`);
    }
  }
  let zeit = null;
  function bild(jetzt) {
    if (!da()) return;
    const dt = Math.min(0.05, (jetzt - (zeit ?? jetzt)) / 1000);
    zeit = jetzt;
    let rest = 330 * dt * (SCHNELL ? 30 : 1);
    while (rest > 0 && halte.length) {
      const h = halte[0], dx = h.x - f.x, dy = h.y - f.y, weit = Math.hypot(dx, dy);
      if (Math.abs(dx) > 4) f.seite = dx < 0 ? -1 : 1;
      if (weit <= rest) { f.x = h.x; f.y = h.y; rest -= weit; halte.shift(); } else { f.x += (dx / weit) * rest; f.y += (dy / weit) * rest; rest = 0; }
      if (!halte.length) { merkeOrt(); const d = dann; dann = null; if (d) { d(); if (!da()) return; } }
    }
    fuchs.classList.toggle('laeuft', halte.length > 0);
    male();
    requestAnimationFrame(bild);
  }
  function merkeOrt() { ab = { ...ab, fuchs: { x: Math.round(f.x), y: Math.round(f.y) } }; merkeAbenteuer(ab); }
  function laufe(ziel, danach = null) {
    const w = A.weg(f, ziel, ab.auf);
    halte = w.halte;
    dann = w.zu ? () => betritt(w.zu) : danach;
  }
  // Zu einem Hindernis läuft der Fuchs auf der Seite, die er erreicht. Ist es offen, geht er hinüber.
  function geheZu(id) {
    if (gesperrt) return;
    zuletztGetippt = performance.now();
    const h = HINDERNISSE.find((x) => x.id === id);
    if (h) {
      const nah = A.erreichbar(ab.auf).has(h.von), [hier, dort] = nah ? [h.a, h.b] : [h.b, h.a];
      if (!ab.auf[id]) return laufe(hier, () => betritt(id));
      return laufe(Math.hypot(f.x - dort.x, f.y - dort.y) < Math.hypot(f.x - hier.x, f.y - hier.y) ? hier : dort);
    }
    return laufe(STATIONEN.find((x) => x.id === id).steh, () => betritt(id));
  }
  function betritt(id) {
    if (wartet[id]) return starte(id, wartet[id]);
    // Hier wartet gerade nichts: Das Tier freut sich über den Besuch
    const t = tiere.get(id) ?? fuchs;
    t.classList.remove('freut'); void t.getBoundingClientRect(); t.classList.add('freut');
    T.spiele('tier');
    return null;
  }
  function tippe(e) {
    if (gesperrt) return;
    zuletztGetippt = performance.now();
    const r = fenster.getBoundingClientRect(), z = zoom(), x = (e.clientX - r.left - r.width / 2) / z + kam.x, y = (e.clientY - r.top - r.height / 2) / z + kam.y;
    const nah = [...HINDERNISSE.map((h) => ({ id: h.id, ...mitte(h), r: 74 })), ...STATIONEN.flatMap((s) => [{ id: s.id, x: s.x, y: s.y - 20, r: s.tier ? 85 : 150 }, ...(s.tier ? [{ id: s.id, x: s.steh.x - 70, y: s.steh.y - 40, r: 55 }] : [])])]
      .map((s) => ({ ...s, weit: Math.hypot(s.x - x, s.y - y) })).filter((s) => s.weit < s.r).sort((a, b) => a.weit - b.weit)[0];
    if (nah) { T.spiele('tipp'); return geheZu(nah.id); }
    T.spiele('hopp');
    return laufe(A.imBereich(x, y));
  }

  male();
  requestAnimationFrame(bild);
  if (nach) feiere(); else hilf();

  // ---------- Was gerade geschehen ist ----------
  async function feiere() {
    const h = HINDERNISSE.find((x) => x.id === nach.platz);
    if (h && nach.geloest) hindernisse.get(h.id).classList.add('frisch');
    // Jede Planke und jeder Stein klingt einen Ton höher, das Tor geht mit einem dumpfen Schlag auf
    if (h && nach.geloest) { if (h.art === 'tor') T.spiele('tor'); else for (let i = 0; i < 6; i++) T.spiele('zahl', i + 2, 0.25 + i * 0.13); }
    if (!h && nach.geloest) T.spiele('tier');
    if (nach.sterne) {
      const s = el('div', { class: 'flugstern' }, svg('svg', { viewBox: '-24 -24 48 48' }, gruppe(sternText()))), r = fenster.getBoundingClientRect(), z = zoom(), zu = sternzahl.getBoundingClientRect();
      s.style.transform = `translate(${r.width / 2 + (f.x - kam.x) * z - 28}px, ${r.height / 2 + (f.y - 110 - kam.y) * z}px) scale(1.4)`;
      fenster.append(s);
      void s.getBoundingClientRect();
      await warte(h ? 900 : 500);
      if (!da()) return;
      s.style.transform = `translate(${zu.left - r.left - 44}px, ${zu.top - r.top - 12}px) scale(.6)`;
      await warte(750);
      if (!da()) return;
      s.remove();
      sternzahl.textContent = String(ab.sterne);
      T.spiele('stern');
      sternKnopf.classList.add('freut');
      malePunkte(ab.sterne, geschenkNeu);
    }
    if (geschenkNeu) {
      await warte(500);
      if (!da()) return;
      await zeigeGeschenk();
      if (!da()) return;
      for (let i = geschenkeVorher; i < Math.min(A.geschenke(ab.sterne), 90); i++) stelleGeschenk(i);
      malePunkte(ab.sterne);
    }
    gesperrt = false;
    zuletztGetippt = performance.now();
    // Der Fuchs geht gleich über das, was er gebaut hat
    if (h && nach.geloest) laufe(Math.hypot(f.x - h.a.x, f.y - h.a.y) < Math.hypot(f.x - h.b.x, f.y - h.b.y) ? h.b : h.a);
    hilf();
  }
  // Ein Paket geht auf. Ein Tipp oder kurzes Warten schließt es, danach steht das Geschenk zu Hause auf der Lichtung.
  function zeigeGeschenk() {
    const i = A.geschenke(ab.sterne) - 1, text = i < PLAETZE.length ? geschenkText(GESCHENK_NAMEN[i]) : blumeText(i - PLAETZE.length);
    T.spiele('geschenk');
    return new Promise((fertig) => {
      const zu = () => { d.remove(); fertig(); };
      const d = el('div', { class: 'geschenk', onclick: (e) => { e.stopPropagation(); zu(); } }, svg('svg', { viewBox: '-110 -170 220 220' }, svg('circle', { class: 'schein', cy: -56, r: 100 }), gruppe(text, { class: 'inhalt' }), gruppe(paketText(), { class: 'huelle' })));
      fenster.append(d);
      warte(3600).then(() => d.isConnected && zu());
    });
  }
  // Tut das Kind eine Weile nichts, zeigt die Hand auf die nächste Aufgabe, zu der es weitergeht
  async function hilf() {
    const erste = ab.sterne === 0 && Object.keys(ab.auf).length === 0;
    await warte(erste ? 1400 : 9000);
    while (da()) {
      if (!gesperrt && !halte.length && (erste || performance.now() - zuletztGetippt > 8500)) {
        const id = [...blasen.keys()].sort((a, b) => Math.hypot(blasen.get(a).x - f.x, blasen.get(a).y - f.y) - Math.hypot(blasen.get(b).x - f.x, blasen.get(b).y - f.y))[0];
        const ziel = randknoepfe.get(id) ?? blasen.get(id)?.b;
        if (ziel && !await handZu(ziel)) return;
      }
      await warte(9000);
    }
  }
}

// ---------- Eine Aufgabe ----------
function starte(platz, { ort: id, art }) {
  seed += 1;
  const ort = mitTat(OBERFLAECHE[id]), s = stand(id), phase = naechstePhase(s), zurueck = () => zeigeWelt();
  wurzel.className = 'aufgabe';
  // Zurück in die Welt: Sterne und Hindernis sichern, dann zeigen, was sich verändert hat
  const fertig = (sterne, gewachsen = false, vor = abenteuer()) => { merkeAbenteuer(A.nachAufgabe(vor, platz, id, sterne)); zeigeWelt({ platz, sterne, geloest: sterne > 0, gewachsen }); };
  if (art === 'station') return phase === 'spielen' ? starteSpielen() : starteAnwenden();
  if (art === 'phase') return startePhase();
  return art === 'wieder' ? starteWieder() : starteWarm();

  function starteSpielen() {
    return ort.zeigeSpielen({ erstesMal: true, zurueck, fertig: () => {
      T.spiele('gewonnen');
      setzeStand(id, nachPhase(s, 'spielen')); zaehleRunde(id, 'spielen', []);
      // Nach dem freien Spiel macht die Station keine Pause: Jetzt kommen gleich die ersten Rätsel
      merkeAbenteuer({ ...A.nachAufgabe(abenteuer(), platz, id, 1), platz: null }); zeigeWelt({ platz, sterne: 1, geloest: true, gewachsen: true });
    } });
  }
  // Ein Rätsel aus Entdecken oder Verbinden, das nächste der angefangenen Runde
  function startePhase() {
    const alt = angefangen(s, phase), rundenSeed = alt?.seed ?? seed, liste = ort.logik.raetselFuer(phase, rundenSeed), ergebnis = [...(alt?.ergebnis ?? [])];
    const rd = { phase, liste, nr: ergebnis.length, ergebnis, genug: () => true };
    return zeigeRaetsel(ort, rd, { vormachen: phase === 'entdecken' && rd.nr === 0, zurueck, fertig: () => {
      const wert = rd.ergebnis.at(-1), neu = A.nachRaetsel(s, { phase, seed: rundenSeed, von: liste.length }, wert, gespielt());
      setzeStand(id, neu.stand);
      if (neu.fertig) zaehleRunde(id, phase, neu.fertig);
      fertig(wert === 'falsch' ? 0 : 1, neu.stand.gewachsen > s.gewachsen);
    } });
  }
  // Eine Rechnung eines ausgewachsenen Ortes, ohne Bild wie im Anwenden
  function starteWieder() {
    const { logik } = ort, ab = abenteuer(), wievielte = ab.wieder[id]?.length ?? 0;
    const liste = aufgabenAus(passeAn(logik.raetselFuer('anwenden', seed), s.schwer, logik, zufall(seed + 1)), s.schwer, logik), r = liste.at(wievielte);
    const rd = { phase: 'anwenden', liste: [r], nr: 0, ergebnis: [] };
    return zeigeRaetsel(ort, rd, { zurueck, fertig: () => {
      const wert = rd.ergebnis[0], neu = A.nachWieder(ab, s, id, logik.schluessel(r), wert, gespielt());
      setzeStand(id, neu.stand);
      if (neu.runde) zaehleRunde('gemischt', 'gemischt', neu.runde);
      fertig(wert === 'falsch' ? 0 : 1, false, neu.abenteuer);
    } });
  }
  // Ein Rätsel mit offenem Bild aus einer Idee jüngerer Kinder. Beim ersten Mal macht die Hand ein Beispiel vor.
  function starteWarm() {
    const liste = ort.logik.raetselFuer('verbinden', seed).filter((r) => r.offen), rd = { phase: 'verbinden', liste: [liste.at(seed % liste.length)], nr: 0, ergebnis: [] };
    return zeigeRaetsel(ort, rd, { vormachen: !abenteuer().gesehen.includes(id), zurueck, fertig: () => fertig(rd.ergebnis[0] === 'falsch' ? 0 : 1) });
  }
  // Anwenden: die kurze Runde am Stück, wie auf der Karte (Entscheidung 28)
  function starteAnwenden() {
    const alt = angefangen(s, 'anwenden'), rundenSeed = alt?.seed ?? seed, { logik } = ort, genug = (e) => urteil(e) !== null;
    const liste = passeAn(logik.raetselFuer('anwenden', rundenSeed), s.schwer, logik, zufall(rundenSeed + 1));
    const ergebnis = alt && alt.von === liste.length && !genug(alt.ergebnis) ? [...alt.ergebnis] : [];
    const rd = { phase: 'anwenden', liste, nr: ergebnis.length, ergebnis, genug, sichere: (e) => setzeStand(id, { ...stand(id), mitten: { phase: 'anwenden', seed: rundenSeed, von: liste.length, ergebnis: [...e] } }) };
    return zeigeRaetsel(ort, rd, { zurueck, fertig: () => {
      let neu = stand(id);
      rd.ergebnis.forEach((wert, i) => { neu = merke(neu, logik.schluessel(liste.at(i)), wert); });
      neu = nachPhase(neu, 'anwenden', urteil(rd.ergebnis) === 'gekonnt', gespielt() + 1);
      setzeStand(id, neu); zaehleRunde(id, 'anwenden', rd.ergebnis);
      fertig(rd.ergebnis.filter((w) => w !== 'falsch').length, neu.gewachsen > s.gewachsen);
    } });
  }
}

starteFassung();
if (ablage.profile.length === 1) sichere(waehle(ablage, ablage.profile.at(0).id));
if (ablage.profile.length === 1) zeigeWelt(); else zeigeStart();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
