// Forest of Numbers: die Kinder an diesem Gerät (Entscheidung 8). Auswahl, neues Kind, Kind entfernen.
// Auch hier stehen keine Wörter: Ein Kind ist sein Wesen in seiner Farbe, darunter der Name, den es selbst getippt
// hat, und sein Alter als Zahl. Was ein Profil ist, steht in src/profile.mjs.
import { el, svg, zeige, leer, ZEICHEN, wesen } from './basis.mjs';
import { ALTER, NAME_MAX, FARBEN, gueltig, istVoll } from '../src/profile.mjs';

const gesicht = (farbe) => svg('svg', { viewBox: '0 0 44 44', 'aria-hidden': 'true' }, wesen(22, 22, farbe));

// Wer spielt? Jedes Kind ist ein Knopf. waehle(id), neu(), loesche(id).
export function zeigeProfile(ablage, { waehle, neu, loesche, einstellen }) {
  let weg = false;
  const kacheln = ablage.profile.map((p) => el('button', { class: 'kind', onclick: () => (weg ? zeigeLoeschen(p, { ja: () => loesche(p.id), nein: () => zeigeProfile(ablage, { waehle, neu, loesche, einstellen }) }) : waehle(p.id)) },
    gesicht(p.farbe), el('b', { 'data-roh': '' }, p.name), el('span', {}, String(p.alter))));
  const dazu = !istVoll(ablage) && el('button', { class: 'kind dazu', 'aria-label': '+', onclick: neu }, ZEICHEN.plus());
  const liste = el('div', { class: 'kinder' }, kacheln, dazu);
  // Der Eimer schaltet um: Danach wählt ein Tipp das Kind zum Entfernen aus. Erst die nächste Seite entfernt es.
  const eimer = el('button', { class: 'rund', 'aria-label': '🗑', onclick: () => { weg = !weg; liste.classList.toggle('weg', weg); eimer.classList.toggle('an', weg); } }, ZEICHEN.eimer());
  zeige(el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '⚙', onclick: einstellen }, ZEICHEN.rad()), null, eimer), liste, el('div', { class: 'weiter' }));
}

// Wirklich entfernen? Das Wesen, ein Eimer, und zwei Knöpfe: zurück (groß) und entfernen (klein, rot).
function zeigeLoeschen(profil, { ja, nein }) {
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: nein }, ZEICHEN.zurueck()), null, leer()),
    el('div', { class: 'kinder' }, el('div', { class: 'kind fest' }, gesicht(profil.farbe), el('b', { 'data-roh': '' }, profil.name), el('span', {}, String(profil.alter)))),
    el('div', { class: 'weiter' }, el('button', { class: 'neben rot', 'aria-label': '🗑✓', onclick: ja }, ZEICHEN.eimer())));
}

// Ein neues Kind: Wesen wählen, Namen tippen, Alter wählen. fertig({ name, alter, farbe }), zurueck oder null.
export function zeigeNeu({ fertig, zurueck, einstellen }) {
  let farbe = FARBEN.at(0), alter = null;
  const name = el('input', { class: 'name', type: 'text', maxlength: NAME_MAX, autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false',
    enterkeyhint: 'done', 'aria-label': '✎', oninput: pruefe, onkeydown: (e) => { if (e.key === 'Enter') name.blur(); } });
  const ok = el('button', { class: 'gross', disabled: true, 'aria-label': '✓', onclick: () => fertig({ name: name.value, alter, farbe }) }, ZEICHEN.haken());
  const farben = FARBEN.map((f) => el('button', { class: 'farbe', 'aria-label': String(FARBEN.indexOf(f) + 1), onclick: () => { farbe = f; male(); } }, gesicht(f)));
  const jahre = ALTER.map((a) => el('button', { class: 'jahr', onclick: () => { alter = a; male(); } }, String(a)));
  function pruefe() { ok.disabled = !gueltig({ name: name.value, alter }); ok.classList.toggle('puls', !ok.disabled); }
  function male() {
    farben.forEach((k, i) => k.classList.toggle('gewaehlt', FARBEN.at(i) === farbe));
    jahre.forEach((k, i) => k.classList.toggle('gewaehlt', ALTER.at(i) === alter));
    pruefe();
  }
  male();
  zeige(
    el('div', { class: 'kopf' }, zurueck ? el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()) : leer(), null,
      el('button', { class: 'rund', 'aria-label': '⚙', onclick: einstellen }, ZEICHEN.rad())),
    el('div', { class: 'neu' }, el('div', { class: 'farben' }, farben), name, el('div', { class: 'jahre' }, jahre)),
    el('div', { class: 'weiter' }, ok));
}
