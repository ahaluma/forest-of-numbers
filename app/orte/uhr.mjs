// Forest of Numbers, Ort „Uhr“ (Entscheidung 31): seine Bilder und sein freies Spiel.
// Bild 1 ist das Zifferblatt mit einem kleinen und einem großen Zeiger. Bild 2 ist das Band: die Stunde als gerade
// Strecke von 0 bis 60 mit einem Strich je 5 Minuten. Was ein Rätsel ist, steht in src/orte/uhr.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/uhr.mjs';

const { ANFANG, STUNDEN_FUER_WEITER, schreibe, stelle, zeit, stundeVoll, loesung, zeigt } = logik;
const SICHT = '40 8 240 236', MX = 160, MY = 130, R = 76;

// Ein Punkt auf dem Zifferblatt: minute 0 bis 60 ab der 12, im Uhrzeigersinn, im Abstand r von der Mitte
const punkt = (minute, r) => ({ x: MX + r * Math.sin(minute * Math.PI / 30), y: MY - r * Math.cos(minute * Math.PI / 30) });
const strich = (klasse, minute, von, bis) => { const a = punkt(minute, von), b = punkt(minute, bis); return svg('line', { class: klasse, x1: a.x, y1: a.y, x2: b.x, y2: b.y }); };

// ---------- Das Zifferblatt ----------
function blatt() {
  return [svg('circle', { class: 'zifferblatt', cx: MX, cy: MY, r: R }),
    Array.from({ length: 60 }, (_, m) => strich(m % 5 ? 'minutenstrich' : 'minutenstrich dick', m, m % 5 ? R - 4 : R - 8, R - 1)),
    Array.from({ length: 12 }, (_, i) => { const p = punkt((i + 1) * 5, R - 19); return svg('text', { class: 'ziffer', x: p.x, y: p.y + 5 }, String(i + 1)); })];
}
// Der große Zeiger hört vor der Zahl auf, damit sie lesbar bleibt. Am Rand zeigt ein blauer Strich, worauf er zeigt.
const SPITZE = R - 29;
// Die Zeiger für h:m. Der kleine wandert mit den Minuten zur nächsten Zahl.
const zeiger = (h, m) => [strich('stundenzeiger', (h % 12) * 5 + m / 12, -6, 30), strich('minutenzeiger', m, -8, SPITZE), strich('minutenzeiger zeigt', m, R - 8, R - 1), svg('circle', { class: 'achse', cx: MX, cy: MY, r: 4 })];
// Die Fünferschritte von einer Minute zur anderen: ein Bogen außen am Blatt und an jedem Schritt die gezählte Zahl
function bogen(von, bis, art, zahlen = true) {
  const a = punkt(von, R + 5), b = punkt(bis, R + 5);
  return [bis - von < 60 && svg('path', { class: `bogen ${art}`, d: `M${a.x} ${a.y}A${R + 5} ${R + 5} 0 ${bis - von > 30 ? 1 : 0} 1 ${b.x} ${b.y}` }),
    Array.from({ length: zahlen ? Math.floor((bis - von) / 5) : 0 }, (_, k) => { const p = punkt(von + (k + 1) * 5, R + 16); return svg('text', { class: `marke winzig gross ${art}`, x: p.x, y: p.y + 3 }, String((k + 1) * 5)); })];
}

// Zählt das Bild mit Zahlen? Nicht, wenn eine falsche Antwort knapp neben einem Fünferschritt oder hinter der vollen
// Stunde landet: Dann wäre die letzte Zahl die Lösung.
const mitZahlen = (r, erg) => erg.richtig || (erg.antwort % 5 === 0 && (r.frage !== 'voll' || r.m + erg.antwort <= 60));

function uhrBild(r) {
  const w = wesen(64, 30), neu = svg('g'), q = loesung(r);
  const von = r.frage === 'minuten' ? 0 : r.m, bis = r.frage === 'minuten' ? r.m : r.frage === 'spaeter' ? r.m + r.d : 60;
  const bild = svg('g', { class: 'bild' }, blatt(), neu, zeiger(r.h, r.m));
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img' }, bild, w),
    async spiele(erg) {
      const art = erg.richtig ? 'gut' : 'schlecht';
      if (r.frage === 'stunde') {
        // Ein Kreis um die Zahl der Antwort. Der kleine Zeiger zeigt auf die richtige Stunde oder steht kurz dahinter.
        const p = punkt(((erg.antwort - 1) % 12 + 1) * 5, R - 19);
        neu.replaceChildren(svg('circle', { class: `ziel ${art}`, cx: p.x, cy: p.y, r: 11 }));
      } else {
        // Der Bogen zählt die Fünferschritte ab, bei einer falschen Antwort nur so weit, wie sie reicht. Dort steht der rote Zeiger.
        const hin = erg.richtig ? bis : zeigt(r, erg.antwort);
        neu.replaceChildren(...bogen(von, Math.max(von, Math.min(hin, von + 60)), art, mitZahlen(r, erg)).flat(3).filter(Boolean), strich(`minutenzeiger ${art}`, hin, erg.richtig ? -8 : 0, SPITZE), strich(`minutenzeiger zeigt ${art}`, hin, R - 8, R - 1));
      }
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 2000);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
    q,
  };
}

// ---------- Das Band: eine Stunde als Strecke von 0 bis 60 ----------
function bandBild(r) {
  const X0 = 64, WEIT = 3.2, Y = 140, x = (m) => X0 + m * WEIT, w = wesen(MX, 34), neu = svg('g');
  const von = r.frage === 'minuten' ? 0 : r.m, bis = r.frage === 'minuten' ? r.m : 60;
  const bild = svg('g', { class: 'bild' },
    svg('rect', { class: 'band', x: x(0), y: Y - 9, width: 60 * WEIT, height: 18, rx: 9 }),
    Array.from({ length: 13 }, (_, i) => svg('line', { class: 'minutenstrich dick', x1: x(i * 5), x2: x(i * 5), y1: Y - 9, y2: Y + 9 })),
    [0, 15, 30, 45, 60].map((m) => svg('text', { class: 'marke', x: x(m), y: Y + 30 }, String(m))),
    neu, svg('line', { class: 'minutenzeiger', x1: x(r.m), x2: x(r.m), y1: Y - 30, y2: Y + 9 }), svg('circle', { class: 'landung', cx: x(r.m), cy: Y - 30, r: 5 }));
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img' }, bild, w),
    async spiele(erg) {
      // Falsch: Das Band zählt nur so weit, wie die Antwort reicht.
      const art = erg.richtig ? 'gut' : 'schlecht', hin = erg.richtig ? bis : Math.min(zeigt(r, erg.antwort), 66), lang = Math.max(0, Math.min(hin, 60) - von);
      neu.replaceChildren(svg('rect', { class: `bandstueck ${art}`, x: x(von), y: Y - 9, width: lang * WEIT, height: 18, rx: 4 }),
        ...Array.from({ length: mitZahlen(r, erg) ? Math.floor(lang / 5) : 0 }, (_, k) => svg('text', { class: `marke winzig gross ${art}`, x: x(von + (k + 1) * 5), y: Y - 14 - (k % 2) * 9 }, String((k + 1) * 5))),
        ...(erg.richtig ? [] : [svg('line', { class: 'minutenzeiger schlecht', x1: x(hin), x2: x(hin), y1: Y - 30, y2: Y + 9 })]));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 2000);
    },
    leere() { neu.replaceChildren(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: die Uhr stellen ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let t = ANFANG, voll = 0, getippt = false;
  const w = wesen(64, 30), haende = svg('g');
  const zahl = el('b', { class: 'gesamt' }, '');
  const ziel = ziele(STUNDEN_FUER_WEITER);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const name = (s) => `${s > 0 ? '+' : '−'}${Math.abs(s)}`;
  const regler = [-5, 5, 15, 60].map((schritt) => ({ schritt, knopf: el('button', { class: 'neben schritt-knopf', 'aria-label': name(schritt), onclick: () => tipp(schritt) }, name(schritt)) }));
  const lockt = regler.at(1).knopf;
  function male() {
    const { h, m } = zeit(t);
    haende.replaceChildren(...zeiger(h, m));
    zahl.textContent = schreibe(h, m);
  }
  function tipp(schritt) {
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    const ueber = stundeVoll(t, schritt);
    t = stelle(t, schritt);
    male();
    // Der große Zeiger ist über die 12 gegangen: Eine Stunde ist voll, die Zahl vor dem Doppelpunkt wächst.
    if (ueber) {
      voll += 1;
      bewege(w, 'hopp');
      ziel.setze(Math.min(voll, STUNDEN_FUER_WEITER));
      if (voll >= STUNDEN_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  lockt.classList.add('puls');
  male();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler' }, zahl),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: SICHT }, blatt().flat(3), haende, w)),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(5));
  }
}

export const ort = { id: 'uhr', logik, ziffern: 2, zeilenart: 'zeitzeile', zeigeSpielen, bild: (r) => (r.bild === 'band' ? bandBild(r) : uhrBild(r)), knopf: () => null };
