// Forest of Numbers: die drei Fassungen in der Oberfläche (Entscheidung 56). Was eine Fassung ist, steht in
// src/land.mjs. Hier wird sie gemerkt, gewählt und angewendet.
// Angewendet wird an einer einzigen Stelle: Ein Beobachter sieht jeden Text, der im Spiel erscheint oder sich
// ändert, und übersetzt ihn aus der Grundform. Kein Ort muss etwas davon wissen. Was unter einem Element mit
// data-roh steht, bleibt, wie es ist: der Name eines Kindes und die Auswahl der Fassung selbst.
import { el, zeige, leer, wurzel, ZEICHEN } from './basis.mjs';
import { KUERZEL, fassungFuer, leseFassung, uebersetze } from '../src/land.mjs';

const SCHLUESSEL = 'forest-of-numbers-fassung';
const lies = () => { try { return leseFassung(localStorage.getItem(SCHLUESSEL)); } catch { return null; } };
// Ohne gespeicherte Wahl gilt die Sprache des Geräts.
let fassung = lies() ?? fassungFuer(navigator.languages?.length ? navigator.languages : navigator.language);
export const aktuelleFassung = () => fassung;
function waehle(kuerzel) {
  fassung = kuerzel;
  try { localStorage.setItem(SCHLUESSEL, kuerzel); } catch { /* gesperrt: gilt bis zum Schließen */ }
}

// ---------- Anwenden ----------
const roh = (knoten) => (knoten.nodeType === 1 ? knoten : knoten.parentElement)?.closest('[data-roh]');
function uebersetzeText(knoten) {
  if (roh(knoten)) return;
  const neu = uebersetze(knoten.data, fassung);
  if (neu !== knoten.data) knoten.data = neu;
}
function uebersetzeBaum(knoten) {
  if (knoten.nodeType === 3) return uebersetzeText(knoten);
  if (knoten.nodeType !== 1 || roh(knoten)) return;
  const lauf = document.createTreeWalker(knoten, NodeFilter.SHOW_TEXT);
  for (let t = lauf.nextNode(); t; t = lauf.nextNode()) uebersetzeText(t);
}
// Der Beobachter läuft, bevor der Bildschirm neu gezeichnet wird: Die Grundform ist nie zu sehen.
export function starteFassung() {
  new MutationObserver((liste) => {
    for (const m of liste) {
      if (m.type === 'characterData') uebersetzeText(m.target);
      else for (const k of m.addedNodes) uebersetzeBaum(k);
    }
  }).observe(wurzel, { childList: true, subtree: true, characterData: true });
}

// ---------- Wählen ----------
// Drei Karten, jede zeigt in ihrer eigenen Schreibweise: die Ziffern, eine Mal-Rechnung, eine Geteilt-Rechnung und
// eine Zahl mit Komma. Ein Tipp wählt die Karte.
const MUSTER = ['1 2 3 4 5', '2 × 3 = 6', '6 ÷ 2 = 3', '0,5'];
export function zeigeFassungen({ zurueck }) {
  const karten = KUERZEL.map((k) => el('button', { class: `fassung${k === fassung ? ' gewaehlt' : ''}`, 'aria-label': String(KUERZEL.indexOf(k) + 1), onclick: () => { waehle(k); zeigeFassungen({ zurueck }); } },
    MUSTER.map((m) => el('span', {}, uebersetze(m, k)))));
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()), null, leer()),
    el('div', { class: 'fassungen', 'data-roh': '' }, karten),
    el('div', { class: 'weiter' }, el('button', { class: 'gross', 'aria-label': '✓', onclick: zurueck }, ZEICHEN.haken())));
}
