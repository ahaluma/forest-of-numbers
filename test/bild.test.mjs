// Bild gegen Lösung (Entscheidung 104): Dieser Test liest die Antwort jedes Rätsels aus seinem gezeichneten Bild ab, so wie
// ein Kind es täte: Punkte zählen, am Zahlenstrahl ablesen, Winkel und Längen messen. Dann vergleicht er sie mit loesung().
// Er benutzt dafür keine Rechnung aus src/orte/. Ein neuer Ort braucht hier eine Zeile in LIES.
import test from 'node:test';
import assert from 'node:assert/strict';
import './dom.mjs';
import { ORTE } from '../src/welt.mjs';
import { zufall } from '../src/zufall.mjs';

// Ohne Wartezeit: Es zählt nur, was am Ende dasteht.
globalThis.setTimeout = (f) => { queueMicrotask(f); return 0; };
const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 120 : 15 }, (_, i) => i * 7 + 1);

// ---------- Ein Bild lesen ----------
const a = (k, name) => Number(k.attr[name]);
const summe = (liste) => liste.reduce((x, y) => x + y, 0);
const glatt = (n) => Math.round(n * 1000) / 1000;
const verschieden = (liste) => [...new Set(liste.map(glatt))].sort((x, y) => x - y);
// Eine Beschriftung als Zahl: 12, −3, 0,5 und 50 000. Alles andere ist keine.
const alsZahl = (t) => (/^[−+]?\s?\d{1,3}(\s\d{3})+$|^−?\d+(,\d+)?$/.test(t) ? Number(t.replace(/[\s+]/g, '').replace('−', '-').replace(',', '.')) : null);
function lesbar(bild) {
  const knoten = bild.alle();
  // Auswahl wie in CSS: 'circle.punkt.da'. Was eine der Klassen in ohne hat, zählt nicht.
  const alle = (wahl, ...ohne) => {
    const [name, ...klassen] = wahl.split('.');
    return knoten.filter((k) => (!name || k.name === name) && klassen.every((c) => k.classList.contains(c)) && !ohne.some((c) => k.classList.contains(c)));
  };
  const z = (...w) => alle(...w).length, texte = alle('text');
  const beschriftet = (...ohne) => texte.filter((k) => alsZahl(k.textContent) !== null && !ohne.some((c) => k.classList.contains(c)));
  return { alle, z, erstes: (...w) => alle(...w)[0], texte: texte.map((k) => k.textContent), beschriftet, zahlen: () => beschriftet().map((k) => alsZahl(k.textContent)) };
}
// Der Maßstab eines Zahlenstrahls aus seinen Beschriftungen. Nebenbei: Jede steht an ihrer Stelle.
function massstab(marken, achse = 'x') {
  const p = marken.map((k) => [a(k, achse), alsZahl(k.textContent)]).sort((x, y) => x[1] - y[1]), [x1, w1] = p[0], [x2, w2] = p.at(-1);
  const wert = (x) => w1 + ((x - x1) * (w2 - w1)) / (x2 - x1);
  for (const [x, w] of p) assert(Math.abs(wert(x) - w) < 0.02 * Math.abs(w2 - w1), `Die Beschriftung ${w} steht an der falschen Stelle`);
  return (x) => glatt(wert(x));
}
// Die Beschriftungen in der Reihe, in der die meisten stehen: der Zahlenstrahl
function reihe(b, achse = 'y') {
  const marken = b.beschriftet(), je = (v) => marken.filter((k) => a(k, achse) === v);
  return verschieden(marken.map((k) => a(k, achse))).map((v) => marken.filter((k) => glatt(a(k, achse)) === v)).sort((x, y) => y.length - x.length)[0] ?? je(0);
}
const amStrahl = (b, x) => massstab(reihe(b))(x);
const pfad = (k) => k.attr.d.match(/-?\d+(\.\d+)?/g).map(Number);
const landet = (b) => pfad(b.alle('path.sprung').at(-1)).at(-2);
const mitte = (k) => a(k, 'x') + a(k, 'width') / 2;
// Ziffern, die untereinander stehen: jede Zeile eine Zahl, von oben nach unten
function zeilen(b) {
  const ziffern = b.alle('text.gross').filter((k) => /^\d$/.test(k.textContent));
  return verschieden(ziffern.map((k) => a(k, 'y'))).map((y) => Number(ziffern.filter((k) => glatt(a(k, 'y')) === y).sort((p, q) => a(p, 'x') - a(q, 'x')).map((k) => k.textContent).join('')));
}
// Die Stellentafel: je Spalte zählen, was darin liegt, die Einer rechts
function tafel(b, liste, wert = () => 1) {
  const linien = b.alle('line.tafelstrich').filter((k) => k.attr.x1 === k.attr.x2).map((k) => a(k, 'x1'));
  return summe(liste.map((k) => wert(k) * 10 ** linien.filter((x) => x > a(k, k.name === 'text' ? 'x' : 'cx')).length));
}
const zeichen = (x, y, genau = 1e-6) => (Math.abs(x - y) <= genau ? '=' : x < y ? '<' : '>');
const teilVon = (n, stelle) => ({ T: Math.floor(n / 1000) * 1000, H: Math.floor((n % 1000) / 100) * 100, Z: Math.floor((n % 100) / 10) * 10, E: n % 10 }[stelle] ?? n);
// Der letzte Satz im Bild, etwa „80 + 4 = 84“, nachgerechnet
function satz(b) {
  const t = b.texte.findLast((x) => /^[\d +×÷=°]+$/.test(x) && x.includes('=')), [l, r] = t.replaceAll('°', '').split('=');
  const wert = Function(`return ${l.replaceAll('×', '*').replaceAll('÷', '/')}`)();
  assert.equal(wert, Number(r), t);
  return { teile: l.split('+').map(Number), wert };
}

// ---------- Geometrie ----------
const ecken = (k) => k.attr.points.trim().split(/\s+/).map((p) => p.split(',').map(Number));
const seiten = (p) => p.map(([x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return [u - x, v - y]; });
const laenge = ([x, y]) => Math.hypot(x, y);
const nah = (x, y, g = 0.02) => Math.abs(x - y) <= g * Math.max(Math.abs(x), Math.abs(y), 1);
const innen = (p) => { const s = seiten(p); return p.map((_, i) => { const u = s[(i + p.length - 1) % p.length], v = s[i]; return (Math.acos(-(u[0] * v[0] + u[1] * v[1]) / laenge(u) / laenge(v)) * 180) / Math.PI; }); };
const flaeche = (p) => Math.abs(summe(p.map(([x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return x * v - u * y; }))) / 2;
const rechte = (p) => innen(p).filter((w) => Math.abs(w - 90) < 1).length;
const parallele = (p) => { const s = seiten(p); return [[0, 2], [1, 3]].filter(([i, j]) => Math.abs(s[i][0] * s[j][1] - s[i][1] * s[j][0]) < 0.02 * laenge(s[i]) * laenge(s[j])).length; };
const gleicheSeiten = (p) => { const l = seiten(p).map(laenge); return Math.max(...l.map((x) => l.filter((y) => nah(x, y)).length)); };
const drehwinkel = (dx, dy) => ((Math.atan2(-dy, dx) * 180) / Math.PI + 360) % 360;
const bogen = (k) => { const [cx, cy, x1, y1, , , , , , x2, y2] = pfad(k); return Math.round((drehwinkel(x2 - cx, y2 - cy) - drehwinkel(x1 - cx, y1 - cy) + 360) % 360); };
// Liegt die Figur nach dem Falten an der Achse mit diesem Winkel (durch ihre Mitte) genau auf sich selbst?
function faltet(punkte, grad) {
  const mx = summe(punkte.map((p) => p[0])) / punkte.length, my = summe(punkte.map((p) => p[1])) / punkte.length, w = (2 * grad * Math.PI) / 180;
  const groesse = Math.max(...punkte.map(([x, y]) => Math.hypot(x - mx, y - my)));
  return punkte.every(([x, y]) => { const u = x - mx, v = y - my, p = u * Math.cos(w) + v * Math.sin(w), q = u * Math.sin(w) - v * Math.cos(w); return punkte.some(([s, t]) => Math.hypot(s - mx - p, t - my - q) < groesse * 0.03); });
}
const achsenZahl = (punkte) => Array.from({ length: 180 }, (_, g) => g).filter((g) => faltet(punkte, g)).length;
const quadrate = (b, wahl) => b.alle(wahl).map((k) => (k.name === 'circle' ? [a(k, 'cx'), a(k, 'cy')] : [mitte(k), a(k, 'y') + a(k, 'height') / 2]));

const ECKEN = { '●': 0, '▲': 3, '■': 4, '▬': 4, '⬟': 5, '⬢': 6 };
const seitenArt = (p) => ({ 3: '▮▮▮', 2: '▮▮▯', 1: '▮▯▫' }[gleicheSeiten(p)]);
const winkelArt = (p) => { const w = Math.max(...innen(p)); return w < 89.5 ? '∠<' : w > 90.5 ? '∠>' : '∠='; };
// Stangen und Würfel ohne die durchgestrichenen: Eine Stange hat neun Linien
const steht = (k) => !k.eltern?.classList.contains('weg');
const wuerfelAusStangen = (b) => b.alle('line', 'strich-weg').filter(steht).length + b.alle('rect', 'buendelrahmen').filter(steht).length;
const nachUhr = (frage, min, dazu) => (frage === 'voll' ? 60 - min : frage === 'spaeter' ? min + dazu : min);

// ---------- Je Ort: Was zeigt das Bild? ----------
// v: das Bild vor der Antwort, n: nachdem es die richtige Antwort ausgespielt hat. r: das Rätsel, davon nur, wonach es
// fragt. L: die Lösung, nur wo sie ein Bild ist. Ergebnis: die abgelesene Antwort, mehrere davon, oder true.
const LIES = {
  zehn: ({ v, n, r }) => [r.bild === 'feld' ? v.z('rect.zelle') - v.z('circle.da') : v.z('rect.zelle'), n.z('.dazu')],
  plus: ({ v, r }) => (r.bild === 'feld' ? v.z(r.zeile === 'fehlt' ? 'circle.gesucht' : 'circle.da') : amStrahl(v, landet(v))),
  // Eine Gruppe weiter vorn oder hinten liegt dieselbe Perle wie in der Lücke, in den Reihen darüber oder darunter
  kette: ({ v, r }) => {
    const text = (x, y) => v.alle('text.perlzahl').find((k) => a(k, 'x') === x && Math.abs(a(k, 'y') - y) < 10), ort = (k) => (k.attr.points ? ecken(k).reduce(([x, y], [u, w], i, l) => [x + u / l.length, y + w / l.length], [0, 0]) : k.name === 'circle' ? [a(k, 'cx'), a(k, 'cy')] : [mitte(k), a(k, 'y') + a(k, 'height') / 2]);
    const perlen = [...v.alle('.form').map((k) => [...ort(k), { blau: '●', gelb: '▲', moos: '■' }[['blau', 'gelb', 'moos'].find((f) => k.classList.contains(f))]]), ...v.alle('circle.zahlperle').map((k) => [...ort(k), Number(text(a(k, 'cx'), a(k, 'cy')).textContent)])];
    const luecke = ort(v.erstes('circle.luecke')), xe = verschieden([...perlen.map((q) => q[0]), luecke[0]]), weit = r.bild === 'kette' ? r.gruppe.length * Math.min(...xe.slice(1).map((x, i) => x - xe[i])) : 0;
    return perlen.filter(([x]) => Math.abs(Math.abs(x - luecke[0]) - weit) < 1).map((q) => q[2]);
  },
  doppelt: ({ v, r }) => v.z('.da') / (r.zeile === 'halb' ? 2 : 1),
  vergleich: ({ v, r }) => (r.bild === 'paare' ? zeichen(v.z('.da', 'dazu'), v.z('.da.dazu')) : zeichen(a(v.erstes('circle.da', 'dazu'), 'cx'), a(v.erstes('circle.da.dazu'), 'cx'))),
  formen: ({ v, n, r, L }) => {
    if (r.frage === 'finde') return ECKEN[L] === v.z('circle.eckpunkt');
    const form = v.erstes('.form'), wieviele = r.bild === 'staebe' ? v.z('line.stab') : form.name === 'circle' ? 0 : ecken(form).length;
    if (r.frage === 'ecken') return wieviele;
    if (r.bild !== 'staebe' && wieviele === 4) return L === (gleicheSeiten(ecken(form)) === 4 ? '■' : '▬');
    return ECKEN[L] === wieviele && n.z('.gut') > 0;
  },
  fuenf: ({ v, r }) => {
    const x = v.alle('circle.perle').map((k) => a(k, 'cx')), links = x.findIndex((p, i) => i > 0 && p - x[i - 1] > 25), da = r.bild === 'wuerfel' || links < 0 ? x.length : links;
    return ['anzahl', 'summe'].includes(r.frage) ? da : da - 5;
  },
  stellen: ({ v, r }) => { const alle = v.z('.wuerfel.da'), zehner = 10 * v.z('rect.stange', 'versteckt'); return { 'Z+_': alle - zehner, '_+E': zehner }[r.zeile] ?? alle; },
  zwanzig: ({ v, r }) => (r.bild === 'feld' ? v.z(r.zeile === 'fehlt' ? 'circle.gesucht' : 'circle.da') : amStrahl(v, landet(v))),
  hundert: ({ v, r }) => {
    if (r.bild === 'stangen') return 10 * v.alle('rect', 'wuerfel').filter(steht).length + v.z('rect.wuerfel');
    const ziel = v.erstes('rect.gesucht'), [k, zwei] = v.alle('rect.kaestchen'), breite = a(zwei, 'x') - a(k, 'x');
    return 1 + Math.round((a(ziel, 'x') - a(k, 'x')) / breite) + 10 * Math.round((a(ziel, 'y') - a(k, 'y')) / breite);
  },
  bis100: ({ v, r }) => (r.bild === 'stangen' ? wuerfelAusStangen(v) : amStrahl(v, landet(v))),
  uebertrag: ({ v, r }) => (r.bild === 'stangen' ? wuerfelAusStangen(v) : amStrahl(v, landet(v))),
  muster: ({ v, n, r }) => {
    if (r.bild === 'treppe') { const turm = verschieden(v.alle('rect.blau').map((k) => a(k, 'x'))).map((x) => v.alle('rect.blau').filter((k) => glatt(a(k, 'x')) === x).length); return r.frage === 'schritt' ? turm[1] - turm[0] : n.z('rect.gruen'); }
    return r.frage === 'schritt' ? Math.abs(v.zahlen()[1] - v.zahlen()[0]) : amStrahl(v, a(v.erstes('circle.ziel.offen'), 'cx'));
  },
  mal: ({ v, r }) => (r.bild === 'feld' ? v.z('circle.da') : amStrahl(v, landet(v))),
  teilen: ({ v }) => v.z('circle.da') / (v.z('circle.teller') || v.z('rect.reihe')),
  einmaleins: ({ v, r }) => (r.frage === 'je' ? verschieden(v.alle('circle.punkt').map((k) => a(k, 'cx'))).length : r.bild === 'feld' ? v.z('circle.punkt') : massstab(v.beschriftet())(landet(v))),
  muenzen: ({ v, r }) => {
    if (r.bild === 'muenzen') { const w = v.zahlen(); return r.frage === 'wert' ? summe(w) : w.at(-1) - summe(w.slice(0, -1)); }
    // Schmale Stücke haben keine Zahl: messen, wie oft das beschriftete in den ganzen Streifen passt
    if (r.frage === 'wert') { const t = v.erstes('text.muenzzahl'), stuecke = v.alle('rect.muenzstueck'), breit = (k) => a(k, 'width') + 1, das = stuecke.find((k) => Math.abs(mitte(k) - a(t, 'x')) < 1); return Math.round((summe(stuecke.map(breit)) / breit(das)) * Number(t.textContent)); }
    const strahl = massstab(v.beschriftet('muenzzahl')), platz = v.erstes('rect.bauplatz');
    return Math.round(strahl(a(platz, 'x') + a(platz, 'width') + 1) - strahl(a(platz, 'x') - 1));
  },
  tausch: ({ v, r }) => {
    if (r.bild === 'feld') { const hier = v.alle('circle.gelbpunkt'); return { wert: v.z('circle.da'), hinten: verschieden(hier.map((k) => a(k, 'cx'))).length, vorn: verschieden(hier.map((k) => a(k, 'cy'))).length }[r.frage]; }
    // Unten liegt jeder Teil noch einmal: seine Länge, gemessen am ganzen Streifen oben
    const oben = Math.min(...v.beschriftet().map((k) => a(k, 'y'))), ganz = summe(v.beschriftet().filter((k) => a(k, 'y') === oben).map((k) => alsZahl(k.textContent)));
    const steine = v.alle('rect.baustein'), unten = Math.max(...steine.map((k) => a(k, 'y'))), breit = (l) => summe(l.map((k) => Math.round(a(k, 'width') + (a(k, 'width') < 16 && steine.length > 4 ? 1 : 0)) )), hier = steine.filter((k) => a(k, 'y') === unten);
    const teil = (f) => Math.round((ganz * breit(hier.filter((k) => k.classList.contains(f)))) / breit(hier)), x = teil('blau'), y = teil('gelbstein');
    return { wert: x + y, hinten: x, vorn: y }[r.frage];
  },
  uhr: ({ v, n, r }) => {
    const zeigt = (k) => drehwinkel(a(k, 'y1') - a(k, 'y2'), a(k, 'x1') - a(k, 'x2')), dazu = Math.max(0, ...n.alle('text.winzig').map((k) => Number(k.textContent)));
    if (r.bild === 'band') return nachUhr(r.frage, amStrahl(v, a(v.erstes('circle.landung'), 'cx')), dazu);
    const uhrwinkel = (k) => zeigt(k), min = Math.round(uhrwinkel(v.erstes('line.minutenzeiger')) / 6) % 60;
    return r.frage === 'stunde' ? Math.round(uhrwinkel(v.erstes('line.stundenzeiger')) / 30 - min / 60) % 12 || 12 : nachUhr(r.frage, min, dazu);
  },
  balken: ({ v, n, r, zeile }) => {
    let hoehe;
    if (r.bild === 'saeulen') {
      const linien = verschieden(v.alle('line.gitterlinie').map((k) => a(k, 'y1'))), leiter = v.alle('text.leiterzahl').sort((p, q) => a(p, 'y') - a(q, 'y')).map((k) => Number(k.textContent));
      const y0 = linien.at(-1), je = leiter[0] / (y0 - linien[0]);
      hoehe = v.alle('rect.saeule', 'geist').map((k) => glatt((y0 - a(k, 'y')) * je));
    } else {
      const dinge = new Set(v.alle('').map((k) => k.attr.transform).filter((t) => t?.startsWith('translate(') && !t.includes('-20'))), spalten = {};
      for (const t of dinge) { const x = t.match(/[\d.]+/)[0]; spalten[x] = (spalten[x] ?? 0) + 1; }
      hoehe = Object.keys(spalten).sort((p, q) => p - q).map((x) => spalten[x]);
    }
    if (r.frage === 'finde') return hoehe[r.i] === zeile[0] && n.z('rect.gutrahmen') === 1;
    return r.frage === 'summe' ? hoehe[r.i] + hoehe[r.j] : hoehe[r.i];
  },
  hunderter: ({ v, r }) => teilVon(r.bild === 'tafel' ? tafel(v, v.alle('circle.da')) : 100 * v.z('rect.plattenflaeche') + 10 * v.z('rect.stange') + v.z('rect.da'), r.form),
  tausender: ({ v, r }) => { const t = v.z('polygon.blockdach'); return teilVon(r.bild === 'tafel' ? tafel(v, v.alle('circle.da')) : 1000 * t + 100 * (v.z('rect.plattenflaeche') - t) + 10 * v.z('rect.stange') + v.z('rect.da'), r.form); },
  laengen: ({ v, r }) => {
    const stab = v.erstes('rect.baustein.blau'), lies = (k) => Number(k.textContent.replace(' m', '')) * 100;
    if (r.bild === 'lineal') { const s = massstab(reihe(v)); return glatt(s(a(stab, 'x') + a(stab, 'width')) - s(a(stab, 'x'))); }
    const meter = v.alle('text').filter((k) => /^\d m$/.test(k.textContent)), je = (lies(meter[1]) - lies(meter[0])) / (a(meter[1], 'x') - a(meter[0], 'x')), cm = Math.round(a(stab, 'width') * je);
    return { mcm: cm, voll: 100 - cm, cmm: cm % 100 }[r.frage];
  },
  gewicht: ({ v, r }) => {
    const y = (t) => a(v.alle('text.krugzahl').find((k) => k.textContent === t), 'y'), bloecke = 10 * summe(v.alle('rect.baustein').slice(0, -1).map((k) => a(k, 'height'))), kilo = 1000 * v.z('rect.kilo');
    if (r.bild === 'waage') return { klein: kilo + bloecke, gross: bloecke - kilo, voll: kilo - bloecke }[r.frage];
    const ml = Math.round((summe(v.alle('rect.wasser.da').map((k) => a(k, 'height'))) * 500) / (y('500') - y('1000')));
    return { klein: ml, gross: ml % 1000, voll: 1000 - ml }[r.frage];
  },
  rest: ({ v, r }) => {
    const punkte = r.bild === 'punkte', stueck = v.erstes('line.reststueck'), q = v.z(punkte ? 'rect.teil' : 'path.sprung');
    const rest = punkte ? v.z('circle.gelbpunkt') : stueck ? glatt(amStrahl(v, a(stueck, 'x2')) - amStrahl(v, a(stueck, 'x1'))) : 0;
    return { gruppen: q, rest, beide: 10 * q + rest }[r.frage];
  },
  bruch: ({ v, n, r }) => ({ zaehler: v.z('.teil.voll'), nenner: v.z('.teil'), bild: n.z('.teil.gut'), rest: v.z('.teil.frei'), ganz: v.z('.teil') }[r.frage]),
  anteil: ({ v, n, r }) => {
    if (r.bild === 'punkte') return r.frage === 'teil' ? v.z('circle.da') : n.z('circle.punkt');
    const voll = v.z('.teil.voll'), alle = v.z('.teil');
    return r.frage === 'teil' ? (v.zahlen()[0] * voll) / alle : (v.zahlen()[0] * alle) / voll;
  },
  schriftlich: ({ v, n, r }) => (r.bild === 'tafel' ? [tafel(v, v.alle('circle.punkt')), summe(zeilen(n))] : [zeilen(v)[0] + zeilen(v)[1], zeilen(n)[2]]),
  schriftminus: ({ v, n, r }) => (r.bild === 'tafel' ? [tafel(v, v.alle('circle.da')) - tafel(v, v.alle('text.gelbzahl'), (k) => Number(k.textContent.slice(2))), zeilen(n)[0]] : [zeilen(v)[0] - zeilen(v)[1], zeilen(n)[2]]),
  schriftmal: ({ v, n, r }) => {
    if (r.bild === 'schrift') return [zeilen(v)[0] * zeilen(v)[1], zeilen(n).at(-1)];
    const oben = Math.min(...v.beschriftet().map((k) => a(k, 'y'))), teile = v.beschriftet().filter((k) => a(k, 'y') === oben).map((k) => alsZahl(k.textContent)), mal = v.z('line.reihenlinie') + 1, s = satz(n);
    return r.frage === 'teil' ? [Math.max(...teile) * mal, s.teile[0]] : [summe(teile) * mal, s.wert];
  },
  symmetrie: ({ v, r }) => {
    const wert = (x) => amStrahl(v, x), linie = () => wert(a(v.erstes('line.gleichlinie'), 'x1')), blau = v.erstes('rect.blauring') ? wert(mitte(v.erstes('rect.blauring'))) : wert(a(v.erstes('circle.da'), 'cx'));
    if (r.frage === 'spiegel') return 2 * linie() - blau;
    return (blau + (v.erstes('rect.gelbring') ? wert(mitte(v.erstes('rect.gelbring'))) : wert(a(v.erstes('circle.gelbpunkt'), 'cx')))) / 2;
  },
  wachsen: ({ v, n, r }) => {
    if (r.bild === 'strahl') return massstab(v.beschriftet())(a(v.erstes('circle.ziel.offen'), 'cx'));
    const turm = (b, x) => summe(b.alle('rect.baustein').filter((k) => a(k, 'x') === x).map((k) => a(k, 'height'))), x = a(v.erstes('rect.bauplatz'), 'x'), erster = a(v.erstes('rect.baustein'), 'x');
    return Math.round((turm(n, x) / turm(v, erster)) * v.zahlen()[0]);
  },
  flaeche: ({ v, n, r }) => {
    if (r.bild === 'gitter') return [v.z('rect.da'), n.z('rect.gut')];
    const u = v.erstes('rect.umriss'), breit = Number(v.erstes('text.seitenzahl').textContent), hoch = Math.round((a(u, 'height') * breit) / a(u, 'width'));
    return r.frage === 'seite' ? hoch : [breit * hoch, n.z('rect.gut')];
  },
  umfang: ({ v, r }) => (r.frage === 'seite' ? v.z('line.kante') / 2 - Number(v.erstes('text.seitenzahl').textContent) : v.z('line.kante')),
  koerper: ({ v, n, r, L }) => {
    const flaechen = (id) => summe(id.match(/\d/g).map(Number));
    if (r.frage === 'teile') return n.z('.gutform');
    return flaechen(L) === (r.frage === 'koerper' ? v.z('.form') : n.z('.form') - 2 * v.z('.form'));
  },
  // Die grüne Figur liegt auf der alten und bewegt sich mit einem CSS-transform. Wo landet sie?
  drehen: ({ n, r, L }) => {
    const teil = n.erstes('g.bewegt'), felder = Math.sqrt(L.length), k = (r.frage === 'dreh' ? (r.bild === 'scheibe' ? 118 : 132) : 170) / felder, [z1, z2] = teil.style.transform.match(/-?[\d.]+/g).map(Number), [mx, my] = teil.attr.style.match(/[\d.]+/g).map(Number);
    const bewegt = quadrate(n, '.quadrat.gut').map(([x, y]) => { const u = x - mx, w = y - my, b = (z1 * Math.PI) / 180; return teil.style.transform.startsWith('rotate') ? [u * Math.cos(b) - w * Math.sin(b), u * Math.sin(b) + w * Math.cos(b)] : [u + z1, w + z2]; });
    const stellen = bewegt.map(([x, y]) => Math.round(x / k + (felder - 1) / 2) + felder * Math.round(y / k + (felder - 1) / 2));
    return Array.from(L, (_, i) => (stellen.includes(i) ? '■' : '□')).join('');
  },
  // Die Nullen stehen schon hinter dem Feld: 445 ≈ ☐0
  runden: ({ v, zeile }) => {
    const enden = v.alle('text.gross').map((k) => Number(k.textContent.replace(/\s/g, ''))).sort((x, y) => x - y), n = Number(v.erstes('text.start').textContent.replace(/\s/g, ''));
    const nah = n - enden[0] < enden[1] - n ? enden[0] : enden[1], danach = String(zeile[zeile.indexOf(null) + 1] ?? '');
    return nah / 10 ** (/^0+$/.test(danach.trim()) ? danach.trim().length : 0);
  },
  schriftgeteilt: ({ v, n, r }) => {
    if (r.bild === 'feld') return r.frage === 'zehner' ? satz(n).teile[0] : satz(n).wert;
    const [x, y] = v.alle('text').sort((p, q) => a(p, 'x') - a(q, 'x')).map((k) => k.textContent).join('').split('÷').map(Number);
    return [x / y, Number(n.texte.find((t) => /^= \d+$/.test(t)).slice(2))];
  },
  grossmal: ({ v, n, r }) => {
    if (r.bild === 'feld') return r.frage === 'streifen' ? satz(n).teile[0] : satz(n).wert;
    const [x, y] = zeilen(v);
    return r.frage === 'streifen' ? x * (y - (y % 10)) : [x * y, zeilen(n).at(-1)];
  },
  vorrang: ({ v, r }) => (r.bild === 'punkte' ? v.z('circle.punkt', 'hohl') : amStrahl(v, a(v.erstes('circle.wegpunkt'), 'cx'))),
  teiler: ({ v, n, r, L }) => {
    const gut = quadrate(n, 'rect.quadrat.gut');
    if (r.bild === 'bogen') { satz(n); return n.texte.findLast((t) => t.includes('×')).split(/[×=]/).map(Number).slice(0, 2).includes(L) && !v.zahlen().includes(L) || L * L === r.n; }
    if (r.frage === 'prim') return gut.length;
    return [0, 1].some((i) => verschieden(gut.map((p) => p[i])).length === L) && gut.length === v.zahlen().sort((x, y) => y - x)[0];
  },
  grosszahl: ({ v, r }) => {
    if (r.bild === 'strahl') { const k = v.erstes('circle.ziel.offen') ?? v.erstes('circle.punkt.da'); const striche = v.alle('line.duennstrich').map((l) => a(l, 'x1')), ende = Math.max(...v.zahlen()) / 1000; return glatt(((a(k, 'cx') - striche[0]) / (striche.at(-1) - striche[0])) * ende); }
    const unten = Math.max(...v.beschriftet().map((k) => a(k, 'y'))), ziffern = v.beschriftet().filter((k) => a(k, 'y') === unten).sort((p, q) => a(p, 'x') - a(q, 'x')), ring = v.erstes('rect.blauring');
    return ring ? Number(ziffern.find((k) => Math.abs(a(k, 'x') - mitte(ring)) < 3).textContent) : Number(ziffern.map((k) => k.textContent).join('')) / 1000;
  },
  bruchvgl: ({ v, r }) => {
    if (r.bild === 'strahl') return zeichen(a(v.erstes('circle.da', 'dazu'), 'cx'), a(v.erstes('circle.da.dazu'), 'cx'), 0.5);
    const bis = (liste) => Math.max(...liste.map((k) => a(k, 'x') + a(k, 'width')));
    return zeichen(bis(v.alle('rect.voll', 'gelbvoll')), bis(v.alle('rect.voll.gelbvoll')), 3);
  },
  erweitern: ({ v, r }) => {
    if (r.bild === 'streifen') { const unten = Math.max(...v.alle('rect.teil').map((k) => a(k, 'y'))), hier = v.alle('rect.teil').filter((k) => a(k, 'y') === unten).length; return { zaehler: v.z('rect.gelbvoll'), nenner: hier, kuerzen: v.z('rect.voll', 'gelbvoll') }[r.frage]; }
    const lang = v.z('line.strahl', 'fein') - 2, alle = lang + v.z('line.strahl.fein'), wo = amStrahl(v, a(v.erstes('circle.wegpunkt'), 'cx'));
    return Math.round({ zaehler: wo * alle, nenner: alle, kuerzen: wo * lang }[r.frage]);
  },
  bruchplus: ({ v, n, r, zeile }) => {
    const gezaehlt = Math.max(...n.alle('text.teilnummer').map((k) => Number(k.textContent)));
    if (r.frage === 'nenner' || r.bild === 'streifen') return gezaehlt;
    return [gezaehlt, Math.round(amStrahl(v, a(v.erstes('circle.wegpunkt'), 'cx')) * zeile.at(-1)[1])];
  },
  dezimal: ({ v, r }) => { const zehntel = r.bild === 'streifen' ? v.z('rect.voll') : Math.round(10 * amStrahl(v, a(v.erstes('circle.landung'), 'cx'))); return { zehntel: zehntel % 10, ganze: Math.floor(zehntel / 10), anzahl: zehntel, rest: 10 - zehntel }[r.frage]; },
  dezimalplus: ({ v, r }) => (r.bild === 'streifen' ? v.z('rect.voll') : Math.round(10 * amStrahl(v, a(v.erstes('circle.wegpunkt'), 'cx')))),
  hundertstel: ({ v, r }) => {
    if (r.bild === 'zwei') return zeichen(v.z('rect.voll', 'gelbvoll'), v.z('rect.gelbvoll'));
    const lupe = () => { const unten = Math.max(...v.beschriftet().map((k) => a(k, 'y'))); return Math.round(100 * massstab(v.beschriftet().filter((k) => a(k, 'y') === unten))(a(v.erstes('circle.landung'), 'cx'))); };
    const n = r.bild === 'strahl' ? lupe() : v.z('rect.voll');
    return { hundertstel: n % 10, zehntel: Math.floor(n / 10), anzahl: n, rest: 100 - n }[r.frage];
  },
  vierecke: ({ v, r, L, zeile }) => {
    const figuren = v.alle('polygon.form').map(ecken);
    if (r.frage === 'recht') return rechte(figuren[0]);
    if (r.frage === 'paare') return parallele(figuren[0]);
    const misst = { '∟': rechte, '∥': parallele, '▮': (p) => (gleicheSeiten(p) === 1 ? 0 : gleicheSeiten(p)) };
    const passt = (p) => zeile.every((t, i) => !t?.zeichen || misst[t.zeichen](p) === zeile[i - 1]);
    return figuren.map(passt).findIndex(Boolean) === r.wahl.indexOf(L) && figuren.filter(passt).length === 1;
  },
  achsen: ({ v, r, L, zeile }) => {
    const punkte = r.bild === 'muster' ? quadrate(v, 'rect.da') : ecken(v.erstes('polygon.form'));
    if (r.frage === 'zahl') return achsenZahl(punkte);
    if (r.frage === 'welche') return r.wahl.filter((g) => faltet(punkte, Number(g)));
    return v.alle('polygon.form').map((k) => achsenZahl(ecken(k)) === zeile[0]).indexOf(true) === r.wahl.indexOf(L);
  },
  kombi: ({ v, n, r }) => (r.bild === 'tabelle' ? [v.z('rect.kombikarte', 'aus'), n.z('rect.gut')] : n.z('rect.kombikarte.gut')),
  negativ: ({ v, r, zeile }) => {
    const turm = r.bild === 'turm', ziel = v.erstes('circle.ziel.offen'), ort = ziel ? [a(ziel, 'cx'), a(ziel, 'cy')] : (v.erstes('line.zeiger').eltern.attr.transform ?? v.erstes('line.zeiger').attr.transform).match(/-?[\d.]+/g).map(Number);
    // Steht das Minus schon vor dem Feld, fehlt nur die Zahl dahinter
    const vz = zeile.at(-2) === '−' ? -1 : 1;
    if (!turm) return vz * amStrahl(v, ort[0]);
    // Die Beschriftung sitzt ein wenig unter ihrem Strich
    const marken = reihe(v, 'x'), striche = v.alle('line.strahl').map((k) => a(k, 'y1')), oben = marken.find((k) => k.textContent === '10'), strich = striche.reduce((x, y) => (Math.abs(y - a(oben, 'y')) < Math.abs(x - a(oben, 'y')) ? y : x));
    return vz * Math.round(massstab(marken, 'y')(ort[1] + a(oben, 'y') - strich));
  },
  prozent: ({ v, r }) => (r.bild === 'feld' ? v.z('rect.voll') : r.bild === 'teile' ? v.z('rect.teil') : glatt((a(v.erstes('rect.bandteil'), 'width') / a(v.erstes('rect.band'), 'width')) * v.zahlen().at(-1))),
  dreieck: ({ v, r }) => {
    const p = ecken(v.erstes('polygon.dreieckbild')), je = Math.abs(p[1][0] - p[0][0]) / Number(v.erstes('text.seitenzahl').textContent), y = p.map((q) => q[1]);
    return r.frage === 'hoehe' ? Math.round((Math.max(...y) - Math.min(...y)) / je) : Math.round((2 * flaeche(p)) / je ** 2) / 2;
  },
  volumen: ({ v, r, zeile }) => { const wuerfel = v.z('polygon.vorn'); return r.frage === 'schicht' ? v.z('polygon.vorn.schicht0') : r.frage === 'hoehe' ? wuerfel / zeile[0] / zeile[2] : wuerfel; },
  verhaeltnis: ({ v, n, r, zeile }) => {
    if (r.bild === 'gruppen') return r.frage === 'kurz' ? v.z(zeile[4] === null ? 'circle.da' : 'circle.gelbpunkt') / v.z('rect.mischkasten') : n.z(r.frage === 'gelb' ? 'circle.gelbpunkt' : 'circle.da');
    const frei = v.erstes('rect.frei'), spalten = verschieden(v.alle('rect.tabfeld').map((k) => a(k, 'x'))), nr = (x) => spalten.findLastIndex((s) => s <= x) + 1;
    const nachbar = v.beschriftet().find((k) => a(k, 'y') > a(frei, 'y') && a(k, 'y') < a(frei, 'y') + a(frei, 'height'));
    return (alsZahl(nachbar.textContent) / nr(a(nachbar, 'x'))) * nr(a(frei, 'x'));
  },
  mittel: ({ v, r }) => {
    if (r.bild === 'strahl') { const w = v.alle('circle.da').map((k) => amStrahl(v, a(k, 'cx'))); return summe(w) / w.length; }
    const tuerme = verschieden(v.alle('rect.blau').map((k) => a(k, 'x'))).length, steine = v.z('rect.blau');
    if (r.frage === 'mittel') return steine / v.beschriftet().length;
    const y = verschieden(v.alle('rect.blau').map((k) => a(k, 'y'))), boden = a(v.erstes('line.strahl'), 'y1'), hoch = y.length > 1 ? y.at(-1) - y.at(-2) : a(v.erstes('rect.blau'), 'height') + 1;
    return Math.round((boden - a(v.erstes('line.messlinie'), 'y1')) / hoch) * (tuerme + 1) - steine;
  },
  chance: ({ v, r, zeile }) => {
    const rad = r.bild === 'rad', blau = v.z(rad ? 'path.radfeld.blau' : 'circle.da'), alle = blau + v.z(rad ? 'path.radfeld.gelb' : 'circle.gelbpunkt');
    return { alle, oben: blau, oft: (zeile[0] * blau) / alle }[r.frage];
  },
  winkel: ({ v, r }) => { const k = v.erstes('line.zeigerarm'), w = Math.round(drehwinkel(a(k, 'x2') - a(k, 'x1'), a(k, 'y2') - a(k, 'y1'))) || 360; return { gerade: 180 - w, recht: 90 - w, voll: 360 - w }[r.frage] ?? w; },
  winkelsumme: ({ n }) => n.alle('path.winkel.gruen').map(bogen),
  dreieckarten: ({ v, r, L, zeile }) => {
    const figuren = v.alle('polygon.form').map(ecken), z = zeile[0]?.zeichen;
    if (r.frage === 'finde') return (z.startsWith('∠') ? winkelArt : seitenArt)(figuren[r.wahl.indexOf(L)]) === z;
    return L.startsWith('∠') ? winkelArt(figuren[0]) : seitenArt(figuren[0]);
  },
  koordinaten: ({ v, r, zeile }) => {
    const k = v.erstes('circle.zielring') ?? v.erstes('circle.da'), waagerecht = verschieden(v.alle('line.koordlinie').filter((l) => l.attr.y1 === l.attr.y2).map((l) => a(l, 'y1'))).reverse();
    const nachRechts = r.frage === 'x' || (r.frage !== 'y' && String(zeile[zeile.indexOf(null) - 1]).endsWith('('));
    return nachRechts ? massstab(v.alle('text.achse-x'))(a(k, 'cx')) : waagerecht.indexOf(glatt(a(k, 'cy')));
  },
  waage: ({ v, r }) => {
    const kisten = v.alle('rect.kiste'), daneben = (k) => (r.bild === 'waage' ? k.eltern === kisten[0].eltern : Math.abs(a(k, 'y') - a(kisten[0], 'y')) < 10), links = v.alle('rect.stein').filter(daneben).length;
    return (v.z('rect.stein') - 2 * links) / kisten.length;
  },
};

for (const { id } of ORTE) test(`${id}: Das Bild zeigt dieselbe Antwort wie die Lösung`, async () => {
  assert(LIES[id], `${id}: In test/bild.test.mjs fehlt, wie man sein Bild liest`);
  const { ort } = await import(`../app/orte/${id}.mjs`), { raetselFuer, loesung, pruefe, schluessel, zeile, dazu } = ort.logik;
  let geprueft = 0;
  for (const seed of SEEDS) for (const r of [...['entdecken', 'verbinden', 'anwenden'].flatMap((phase) => raetselFuer(phase, seed)), ...(dazu?.(zufall(seed)) ?? [])]) {
    const L = loesung(r), bild = ort.bild(r), nachher = ort.bild(r), wo = `${id} ${r.bild ?? ''} ${r.frage ?? ''} ${schluessel(r)}`;
    await nachher.spiele(pruefe(r, L));
    let zeigt;
    try { zeigt = LIES[id]({ v: lesbar(bild.svg), n: lesbar(nachher.svg), r, L, zeile: zeile(r) ?? [] }); } catch (e) { e.message = `${wo}: ${e.message}`; throw e; }
    const alle = [zeigt].flat(); assert(alle.length > 0, `${wo}: nichts abgelesen`); for (const x of alle) assert(x === true || x === L, `${wo}: Das Bild zeigt ${x}, die Lösung ist ${L}`);
    geprueft += 1;
  }
  assert(geprueft > 100);
});
