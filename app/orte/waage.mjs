// Forest of Numbers, Ort „Waage“ (Entscheidung 26): seine Bilder und sein freies Spiel.
// Bild 1 ist die Waage: links Kisten und Steine, rechts Steine. Sie neigt sich zur schwereren Seite. Bild 2 sind zwei
// Streifen: oben Kisten und Steine, unten alle Steine, beide gleich lang. Was ein Rätsel ist, steht in
// src/orte/waage.mjs.
import { el, svg, zeige, laufNr, warte, leer, ZEICHEN, wesen, bewege, handZu, ziele } from '../basis.mjs';
import * as logik from '../../src/orte/waage.mjs';

const { RUNDEN, aendere, neigung, summe, gewicht } = logik;
const SICHT = '40 8 240 236', MITTE = 160;

// ---------- Die Waage ----------
const DREH = 70, ARM = 78, SEIL = 76, GRAD = 3.4;
// Steine: von unten gestapelt, vier in einer Reihe. boden: wie hoch über dem Teller der Stapel beginnt.
const steine = (n, boden = 0) => Array.from({ length: n }, (_, i) => svg('rect', { class: 'stein', x: -26 + (i % 4) * 13.5, y: -boden - 14 - Math.floor(i / 4) * 13.5, width: 12, height: 12, rx: 2.5 }));
// Eine Waage mit k Kisten und b Steinen links. Rechts liegen so viele Steine, wie setzeRechts sagt.
function waage(k, b) {
  const kisten = Array.from({ length: k }, (_, j) => {
    const x = -k * 14 + j * 28 + 1;
    const rahmen = svg('rect', { class: 'kiste', x, y: -29, width: 26, height: 26, rx: 5 });
    const zahl = svg('text', { class: 'kistenzahl', x: x + 13, y: -10 }, '');
    return { rahmen, zahl };
  });
  const teller = (...inhalt) => svg('g', { class: 'schale' },
    svg('line', { class: 'seil', x1: 0, y1: -SEIL, x2: -36, y2: 0 }), svg('line', { class: 'seil', x1: 0, y1: -SEIL, x2: 36, y2: 0 }),
    svg('line', { class: 'teller', x1: -38, y1: 1, x2: 38, y2: 1 }), inhalt);
  const haufen = svg('g');
  const links = teller(kisten.map((x) => [x.rahmen, x.zahl]), steine(b, 30)), rechts = teller(haufen);
  const arm = svg('line', { class: 'waagarm', x1: MITTE - ARM, x2: MITTE + ARM, y1: DREH, y2: DREH });
  const w = wesen(MITTE, 34);
  // stufe: unter 0 ist links leichter und steigt, über 0 ist links schwerer und sinkt
  function neige(stufe) {
    const t = -stufe * GRAD * Math.PI / 180, dx = ARM * Math.cos(t), dy = ARM * Math.sin(t);
    arm.style.transform = `rotate(${-stufe * GRAD}deg)`;
    links.style.transform = `translate(${MITTE - dx}px, ${DREH - dy + SEIL}px)`;
    rechts.style.transform = `translate(${MITTE + dx}px, ${DREH + dy + SEIL}px)`;
  }
  arm.style.transformOrigin = `${MITTE}px ${DREH}px`;
  const teile = [svg('line', { class: 'gestell', x1: MITTE, x2: MITTE, y1: DREH, y2: 206 }), svg('line', { class: 'gestell', x1: MITTE - 34, x2: MITTE + 34, y1: 206, y2: 206 }),
    arm, links, rechts, svg('circle', { class: 'achse', cx: MITTE, cy: DREH, r: 5 }), w];
  // In jede Kiste eine Zahl legen: '' leert sie wieder.
  const fuelle = (text, art = '') => { for (const x of kisten) { x.zahl.textContent = text; x.zahl.setAttribute('class', `kistenzahl ${art}`); x.rahmen.setAttribute('class', `kiste ${art}`); } };
  return { teile, w, neige, fuelle, setzeRechts: (n) => haufen.replaceChildren(...steine(n)) };
}

function waageBild(r) {
  const s = waage(r.k, r.b);
  s.setzeRechts(summe(r)); s.neige(0);
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img' }, svg('g', { class: 'bild' }, s.teile.slice(0, -1)), s.w),
    async spiele(erg) {
      // Die Antwort liegt in jeder Kiste. Stimmt sie nicht, neigt sich die Waage zur schwereren Seite.
      s.fuelle(String(erg.antwort), erg.richtig ? 'gut' : 'schlecht');
      s.neige(neigung(gewicht(r, erg.antwort), summe(r)));
      bewege(s.w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 1900);
    },
    leere() { s.fuelle(''); s.neige(0); s.w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Zwei gleich lange Streifen ----------
function balkenBild(r) {
  const c = summe(r), U = 14, X0 = MITTE - c * U / 2, OBEN = 84, UNTEN = 138, HOCH = 34, w = wesen(MITTE, 34), oben = svg('g');
  const zelle = (i, y, x0 = X0) => svg('rect', { class: 'stein', x: x0 + i * U + 1, y: y + 1, width: U - 2, height: HOCH - 2, rx: 3 });
  // Oben: k Kisten, jede so breit wie ihre Zahl, dann die b Steine. Mit einer Antwort wird jede Kiste so breit wie sie.
  function male(a = r.x, art = '', text = '') {
    const breit = Math.min(a, ((276 - X0) / U - r.b) / r.k) * U; // nie über den Rand hinaus
    oben.replaceChildren(
      ...Array.from({ length: r.k }, (_, j) => [svg('rect', { class: `kiste ${art}`, x: X0 + j * breit + 1.5, y: OBEN + 1.5, width: Math.max(breit - 3, 6), height: HOCH - 3, rx: 5 }),
        svg('text', { class: `kistenzahl ${art}`, x: X0 + (j + 0.5) * breit, y: OBEN + HOCH / 2 + 6 }, text)]).flat(),
      ...Array.from({ length: r.b }, (_, i) => zelle(i, OBEN, X0 + r.k * breit)));
  }
  male();
  const bild = svg('g', { class: 'bild' }, oben, Array.from({ length: c }, (_, i) => zelle(i, UNTEN)),
    svg('text', { class: 'marke', x: MITTE, y: UNTEN + HOCH + 22 }, String(c)));
  return {
    svg: svg('svg', { viewBox: SICHT, role: 'img' }, bild, w),
    async spiele(erg) {
      // Stimmt die Antwort nicht, ist der obere Streifen kürzer oder länger als der untere.
      male(erg.antwort, erg.richtig ? 'gut' : 'schlecht', String(erg.antwort));
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(erg.richtig ? 1300 : 1900);
    },
    leere() { male(); w.classList.remove('hopp', 'nein'); },
  };
}

// ---------- Freies Spiel: rechts Steine auflegen, bis die Waage gerade steht ----------
function zeigeSpielen({ erstesMal, zurueck, fertig }) {
  let runde = 0, rechts = 1, getippt = false, pause = false, s;
  const buehne = svg('svg', { viewBox: SICHT });
  const kiste = el('b', { class: 'kistenfeld' }, ''), daneben = el('b', {}, ''), zeichen = el('span', {}, ''), zahl = el('b', {}, '');
  const ziel = ziele(RUNDEN.length);
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: fertig }, ZEICHEN.los());
  const regler = [-1, 1].map((schritt) => ({ schritt, knopf: el('button', { class: 'neben schritt-knopf', 'aria-label': schritt > 0 ? '+1' : '−1', onclick: () => tipp(schritt) }, schritt > 0 ? '+1' : '−1') }));
  const lockt = regler.at(1).knopf;
  const links = () => RUNDEN[runde].x + RUNDEN[runde].b;
  function male() {
    const stufe = neigung(links(), rechts);
    s.setzeRechts(rechts); s.neige(stufe);
    daneben.textContent = String(RUNDEN[runde].b); zahl.textContent = String(rechts);
    zeichen.textContent = stufe > 0 ? '>' : stufe < 0 ? '<' : '=';
    for (const x of regler) x.knopf.disabled = pause || aendere(rechts, x.schritt) === rechts;
  }
  function neueWaage() {
    s = waage(1, RUNDEN[runde].b);
    buehne.replaceChildren(...s.teile.flat(3));
    kiste.textContent = ''; kiste.classList.remove('gut');
    male();
  }
  async function tipp(schritt) {
    if (pause) return;
    if (!getippt) { getippt = true; lockt.classList.remove('puls'); }
    rechts = aendere(rechts, schritt);
    male();
    if (rechts !== links()) return;
    // Die Waage steht gerade: Die Kiste geht auf.
    const meiner = laufNr();
    pause = true; male();
    s.fuelle(String(RUNDEN[runde].x), 'gut'); kiste.textContent = String(RUNDEN[runde].x); kiste.classList.add('gut');
    bewege(s.w, 'hopp');
    ziel.setze(runde + 1);
    await warte(1700);
    if (meiner !== laufNr()) return;
    if (runde + 1 >= RUNDEN.length) { weiter.classList.replace('versteckt', 'puls'); return; }
    runde += 1; rechts = 1; pause = false;
    neueWaage();
  }
  lockt.classList.add('puls');
  neueWaage();
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), ziel, leer()),
    el('div', { class: 'zaehler rechnung' }, kiste, el('span', {}, '+'), daneben, zeichen, zahl),
    el('div', { class: 'buehne' }, buehne),
    el('div', { class: 'regler' }, regler.map((x) => x.knopf)),
    el('div', { class: 'weiter' }, weiter));
  if (erstesMal) {
    const meiner = laufNr();
    warte(500).then(() => meiner === laufNr() && !getippt && handZu(lockt)).then((da) => da && meiner === laufNr() && !getippt && tipp(1));
  }
}

export const ort = { id: 'waage', logik, ziffern: 1, zeilenart: (r) => (r.k === 3 ? 'knapp' : ''), zeigeSpielen, bild: (r) => (r.bild === 'balken' ? balkenBild(r) : waageBild(r)), knopf: () => null };
