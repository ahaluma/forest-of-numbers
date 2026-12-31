// Forest of Numbers: ein Rätsel der Phasen Entdecken, Verbinden und Anwenden, gleich für jeden Ort.
// Der Ort liefert die Logik (src/orte/…) und seine Bilder: ort.logik, ort.bild(raetsel) und ort.knopf(zahl, raetsel).
// Eine Antwort bekommt kein Kreuz: Das Bild spielt aus, was sie bewirkt. Nach zwei falschen Versuchen zeigt die Hand
// die Lösung.
import { el, zeige, laufNr, warte, leer, ZEICHEN, handZu, schritte } from './basis.mjs';
import { VERSUCHE, wertung } from '../src/ort.mjs';

// rd: { phase, liste, nr, ergebnis }. vormachen: Die Hand löst das Beispiel, das Kind schaut zu, danach kommt das
// erste Rätsel der Runde. zurueck(): zum Ort. fertig(rd): Die Runde ist zu Ende.
// rd.beispiel: was die Hand vormacht. Fehlt es, ist es das Beispiel des Ortes.
// rd.schon: { versuche, hilfe }, was am ersten Rätsel nach dem Wiederkommen schon geschehen ist (Entscheidung 99).
// rd.orte: In einer gemischten Runde hat jedes Rätsel seinen eigenen Ort. rd.genug(ergebnis): Die Runde endet früh.
export function zeigeRaetsel(einOrt, rd, { vormachen = false, zurueck, fertig }) {
  const ort = (!vormachen && rd.orte?.at(rd.nr)) || einOrt;
  const { loesung, pruefe, zeile } = ort.logik;
  const r = vormachen ? rd.beispiel ?? ort.logik.beispiel() : rd.liste.at(rd.nr);
  const bild = ort.bild(r);
  // Wer mitten im Rätsel weggegangen ist, hat seine Versuche schon gebraucht
  const schon = vormachen ? {} : rd.schon ?? {};
  let versuche = schon.versuche ?? 0, hilfe = schon.hilfe === true, wert = '', gesperrt = vormachen;
  const buehne = el('div', { class: r.offen || hilfe ? 'buehne' : 'buehne zu' }, bild.svg);
  // Das Auge öffnet die Rechnung als Bild. Das zählt als Hilfe.
  const auge = r.offen || hilfe ? leer() : el('button', { class: 'rund', 'aria-label': '👁', onclick: () => {
    if (gesperrt) return;
    hilfe = true; buehne.classList.remove('zu'); auge.classList.add('leer');
    rd.sichere?.(rd.ergebnis, { versuche, hilfe });
  } }, ZEICHEN.auge());

  // Die Felder der Rechnung. Meist ist es eines. Gibt es zwei (☐ + ☐ = 8), steht in beiden dieselbe Zahl.
  const felder = [];
  const neuesFeld = () => { const f = el('span', { class: 'feld' }); felder.push(f); return f; };
  const teile = zeile(r);
  // Ein Teil ist das Feld (null), eine Zahl, ein Zeichen oder ein Bruch: ein Paar [oben, unten] mit Bruchstrich.
  const stueck = (t) => (t === null ? neuesFeld()
    // Ein Objekt ist ein kleines Bild, das der Ort zeichnet: eine Form, eine Perle, ein Ding (Entscheidungen 67 bis 70)
    : typeof t === 'object' && !Array.isArray(t) ? ort.stueck(t)
    : Array.isArray(t) ? el('span', { class: 'bruch' }, stueck(t[0]), el('i', { class: 'bruchstrich' }), stueck(t[1]))
      // Auch ein Text mit Ziffern ist eine Zahl, etwa „1,3“ oder „0,“ vor dem Feld.
      : el('span', { class: typeof t === 'number' || /\d/.test(t) ? 'zahl' : 'zeichen' }, String(t)));
  // Vierstellige Zahlen brauchen kleinere Schrift, sonst passen Zeile und Angebote nicht auf das Handy.
  const breit = ort.ziffern >= 4 ? ' breit' : '';
  // Ein Ort mit sehr langen Zahlen in der Rechnung (ort.eng) bekommt noch kleinere Schrift, einer mit vielen kurzen
  // Teilen (ort.knapp) weniger Abstand.
  const zeileEl = teile && el('div', { class: `${teile.length > 5 ? 'zeile lang' : 'zeile'}${breit}${ort.eng ? ' eng' : ''}${ort.knapp ? ' knapp' : ''}${ort.zeilenart ? ` ${typeof ort.zeilenart === 'function' ? ort.zeilenart(r) : ort.zeilenart}` : ''}${typeof loesung(r) === 'string' ? ' mitzeichen' : ''}` }, teile.map(stueck));
  // Eine Zahl unter null steht mit dem Minuszeichen da, nicht mit dem Bindestrich.
  const lies = (n) => (typeof n === 'number' && n < 0 ? `−${-n}` : String(n));
  // Hat jede Antwort gleich viele Ziffern (ort.stellen, auch je Rätsel), steht die Null vorn mit da: 07 für 0,7.
  const stellen = (typeof ort.stellen === 'function' ? ort.stellen(r) : ort.stellen) ?? 0;
  const volle = (n) => (stellen ? String(n).padStart(stellen, '0') : lies(n));
  // Ist die Antwort eine Form oder eine Zahl mit Komma, zeichnet der Ort sie ins Feld (ort.feldbild).
  const schreibe = (text, klasse = '') => { for (const f of felder) { const b = (text !== '' || stellen) && ort.feldbild?.(text, r); if (b) f.replaceChildren(b); else f.textContent = text; f.className = `feld ${klasse}`; } };

  // Eingabe: Bündel oder Ziffern zur Auswahl, sonst der Ziffernblock
  const knoepfe = new Map();
  let eingabe, fertigKnopf = null;
  if (r.eingabe === 'tasten') {
    const tippe = (zeichen) => {
      if (gesperrt) return;
      wert = zeichen === 'weg' ? wert.slice(0, -1) : (wert + zeichen).slice(0, ort.ziffern);
      schreibe(wert);
      fertigKnopf.disabled = wert.length < Math.max(1, stellen);
    };
    fertigKnopf = el('button', { class: 'fertig', disabled: true, 'aria-label': '✓', onclick: () => antworte(Number(wert)) }, ZEICHEN.haken());
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]) knoepfe.set(n, el('button', { onclick: () => tippe(String(n)) }, String(n)));
    eingabe = el('div', { class: 'tasten' }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => knoepfe.get(n)),
      el('button', { class: 'weg', 'aria-label': '⌫', onclick: () => tippe('weg') }, ZEICHEN.weg()), knoepfe.get(0), fertigKnopf);
  } else {
    for (const n of r.wahl) knoepfe.set(n, el('button', { 'aria-label': lies(n), onclick: () => antworte(n) }, r.eingabe === 'zahl' ? lies(n) : ort.knopf(n, r)));
    eingabe = el('div', { class: 'wahl' }, [...knoepfe.values()]);
  }
  if (stellen) schreibe('');
  const markiere = (n) => { for (const [k, knopf] of knoepfe) knopf.classList.toggle('gewaehlt', k === n); };

  async function antworte(n) {
    if (gesperrt) return;
    gesperrt = true; versuche += 1;
    const meiner = laufNr(), erg = pruefe(r, n);
    if (r.eingabe !== 'tasten') markiere(n);
    schreibe(volle(n), erg.richtig ? 'gut' : 'schlecht');
    // Ein Fehler ist sofort gesichert: Weggehen und Wiederkommen macht ihn nicht ungeschehen
    if (!erg.richtig) rd.sichere?.(rd.ergebnis, { versuche, hilfe });
    // Das Bild spielt die Antwort aus, auch wenn es bis jetzt zu war
    buehne.classList.remove('zu');
    await bild.spiele(erg);
    if (meiner !== laufNr()) return;
    if (erg.richtig) return weiter(wertung({ versuche, hilfe: hilfe && rd.phase === 'anwenden', gezeigt: false }));
    await warte(300);
    if (meiner !== laufNr()) return;
    bild.leere(); markiere(null); wert = '';
    if (versuche >= VERSUCHE) return zeigeLoesung();
    schreibe('');
    if (fertigKnopf) fertigKnopf.disabled = true;
    gesperrt = false;
  }
  // Nach zwei falschen Versuchen zeigt die Hand die Lösung. Die Frage zählt dann als falsch.
  async function zeigeLoesung() {
    const meiner = laufNr();
    if (!await machVor()) return;
    if (meiner === laufNr()) weiter('falsch');
  }
  // Die Hand löst das Rätsel, das Bild spielt die Lösung aus. false: Das Kind ist inzwischen woanders.
  async function machVor() {
    const meiner = laufNr(), n = loesung(r);
    schreibe('');
    // Bei einer Zahl mit zwei Ziffern tippt die Hand auf die erste und schreibt dann die ganze Zahl
    const erste = knoepfe.get(Number(volle(n).at(0)));
    if (!await handZu(stellen && r.eingabe === 'tasten' ? erste : knoepfe.get(n) ?? erste)) return false;
    if (r.eingabe !== 'tasten') markiere(n);
    schreibe(volle(n), 'gezeigt');
    await bild.spiele(pruefe(r, n));
    return meiner === laufNr();
  }
  function weiter(wert) {
    if (vormachen) return zeigeRaetsel(einOrt, rd, { zurueck, fertig });
    rd.ergebnis.push(wert); rd.nr += 1; rd.schon = null;
    // Nach jedem Rätsel ist die Runde gesichert: Wer jetzt geht, macht später hier weiter (Entscheidung 65)
    if (rd.nr < rd.liste.length && !rd.genug?.(rd.ergebnis)) rd.sichere?.(rd.ergebnis);
    if (rd.nr < rd.liste.length && !rd.genug?.(rd.ergebnis)) return zeigeRaetsel(einOrt, rd, { zurueck, fertig });
    return fertig(rd);
  }

  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: zurueck }, ZEICHEN.zurueck()),
      vormachen ? null : schritte(rd.liste.length, rd.nr, rd.ergebnis), auge),
    buehne, zeileEl, el('div', { class: `eingabe${breit}` }, eingabe));

  // Beide Versuche waren vor dem Weggehen schon falsch: Die Hand zeigt gleich die Lösung
  if (versuche >= VERSUCHE) { gesperrt = true; const meiner = laufNr(); warte(700).then(() => meiner === laufNr() && zeigeLoesung()); }
  if (vormachen) {
    const meiner = laufNr();
    warte(700).then(() => meiner === laufNr() && machVor()).then(async (da) => {
      if (!da) return;
      await warte(500);
      if (meiner === laufNr()) weiter();
    });
  }
}
