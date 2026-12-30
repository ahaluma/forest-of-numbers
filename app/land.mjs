// Forest of Numbers: die drei Fassungen in der Oberfläche (Entscheidung 56). Was eine Fassung ist, steht in
// src/land.mjs. Hier wird sie gemerkt, gewählt und angewendet.
// Angewendet wird an einer einzigen Stelle: Ein Beobachter sieht jeden Text, der im Spiel erscheint oder sich
// ändert, und übersetzt ihn aus der Grundform. Kein Ort muss etwas davon wissen. Was unter einem Element mit
// data-roh steht, bleibt, wie es ist: der Name eines Kindes und der Sprachknopf selbst.
import { el, wurzel, ZEICHEN } from './basis.mjs';
import { SCHILD, fassungFuer, leseFassung, naechste, uebersetze } from '../src/land.mjs';

const SCHLUESSEL = 'forest-of-numbers-fassung';
const lies = () => { try { return leseFassung(localStorage.getItem(SCHLUESSEL)); } catch { return null; } };
// Ohne gespeicherte Wahl gilt die Sprache des Geräts.
let fassung = lies() ?? fassungFuer(navigator.languages?.length ? navigator.languages : navigator.language);
export const aktuelleFassung = () => fassung;

// ---------- Anwenden ----------
// Zu jedem Text merkt sich das Spiel die Grundform und das, was daraus wurde. So lässt sich die Fassung wechseln,
// während der Bildschirm stehen bleibt.
const gemerkt = new WeakMap();
const roh = (knoten) => (knoten.nodeType === 1 ? knoten : knoten.parentElement)?.closest('[data-roh]');
function uebersetzeText(knoten) {
  if (roh(knoten)) return;
  const alt = gemerkt.get(knoten);
  // Steht noch da, was die Übersetzung geschrieben hat, gilt weiter die gemerkte Grundform. Sonst ist der Text neu.
  const grund = alt && alt.aus === knoten.data ? alt.grund : knoten.data;
  const aus = uebersetze(grund, fassung);
  gemerkt.set(knoten, { grund, aus });
  if (aus !== knoten.data) knoten.data = aus;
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
// Ein einziger Knopf (Entscheidung 58): Er zeigt den Namen der Sprache (Entscheidung 59), ein Tipp schaltet zur nächsten weiter. Alles,
// was gerade auf dem Bildschirm steht, wechselt sofort mit. Die Elternseite liest dieselbe Wahl.
export function sprachknopf() {
  const knopf = el('button', { class: 'rund sprache', 'aria-label': '🌐', 'data-roh': '', onclick: () => {
    fassung = naechste(fassung);
    try { localStorage.setItem(SCHLUESSEL, fassung); } catch { /* gesperrt: gilt bis zum Schließen */ }
    knopf.textContent = SCHILD[fassung];
    uebersetzeBaum(wurzel);
  } }, SCHILD[fassung]);
  return knopf;
}
// Der Weg zur Elternseite (Entscheidung 58): ein großer und ein kleiner Mensch. Dort steht Text, im Spiel nicht.
export const elternknopf = () => el('a', { class: 'rund eltern', href: 'eltern.html', 'aria-label': '?' }, ZEICHEN.eltern());
