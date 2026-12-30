// Das Abenteuer: seine Töne (Entscheidung 90). Sie klingen wie im Schwesterspiel Fuchsinseln (ahaluma/fuchsinseln,
// js/audio.js): dieselben Klänge und dieselbe leise Musik. Alles entsteht im Gerät, es gibt keine Tondateien.
// Der Browser erlaubt Ton erst nach der ersten Berührung: wecke() gehört an jede Berührung.
let ac, aus, an = true, uhr;
const hertz = (n) => 440 * 2 ** ((n - 69) / 12);
export function wecke() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC(); aus = ac.createGain(); aus.gain.value = an ? 0.5 : 0; aus.connect(ac.destination);
    musik();
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
export const istAn = () => an;
export function schalte(v) { an = v; if (aus) aus.gain.setTargetAtTime(v ? 0.5 : 0, ac.currentTime, 0.03); }
export function pause(p) { if (ac) (p ? ac.suspend() : ac.resume()).catch(() => {}); }

const still = () => !ac || !an || ac.state !== 'running';
// Ein Klang: n Tonhöhe, t Beginn, d Dauer, v Lautstärke, nach: Tonhöhe, zu der er gleitet
function klang(n, t = 0, d = 0.3, v = 0.3, form = 'triangle', nach = null) {
  if (still()) return;
  const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + t;
  o.type = form; o.frequency.setValueAtTime(hertz(n), s);
  if (nach) o.frequency.exponentialRampToValueAtTime(hertz(nach), s + d);
  a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(v, s + 0.012); a.gain.exponentialRampToValueAtTime(0.001, s + d);
  o.connect(a).connect(aus); o.start(s); o.stop(s + d + 0.02);
}
function rauschen(d = 0.4, f = 900, v = 0.4) {
  if (still()) return;
  const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), c = b.getChannelData(0);
  for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length) ** 2;
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain();
  s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; a.gain.value = v;
  s.connect(q).connect(a).connect(aus); s.start();
}
// Fünftonleiter: Alles, was gleichzeitig klingt, passt zusammen
const LEITER = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84];
export const TOENE = {
  tipp: () => klang(76, 0, 0.12, 0.2),
  // Je mehr, desto höher: die Ziffern auf den Knöpfen und die Planken der Brücke
  zahl: (i, t = 0) => klang(LEITER.at(Math.max(0, Math.min(i, 10))), t, 0.28, 0.28),
  hopp: () => klang(64, 0, 0.13, 0.2, 'sine', 76),
  nein: () => { klang(57, 0, 0.2, 0.2); klang(54, 0.16, 0.3, 0.2); },
  gewonnen: () => [60, 64, 67, 72, 76].forEach((n, i) => klang(n, i * 0.09, 0.5, 0.28)),
  geschenk: () => [72, 76, 79, 84, 88].forEach((n, i) => klang(n, i * 0.07, 0.6, 0.2, 'sine')),
  stern: () => klang(86, 0, 0.35, 0.3, 'sine'),
  tor: () => { klang(45, 0, 0.28, 0.6, 'sine', 33); rauschen(0.09, 260, 0.7); },
  platsch: () => { rauschen(0.6, 700, 0.8); klang(70, 0.05, 0.3, 0.15, 'sine', 50); },
  blatt: () => rauschen(0.2, 2500, 0.25),
  tier: () => { klang(79, 0, 0.1, 0.2, 'sine', 84); klang(84, 0.12, 0.14, 0.2, 'sine', 79); },
};
export const spiele = (name, ...rest) => TOENE[name]?.(...rest);
// Leise, zufällige Melodie, ohne Takt und ohne Ende. Sie sagt nichts über richtig und falsch.
function musik() {
  let i = 3;
  clearTimeout(uhr);
  const schritt = () => {
    if (!still() && !document.hidden && Math.random() < 0.72) {
      i = Math.max(0, Math.min(9, i + Math.floor(Math.random() * 5) - 2));
      klang(LEITER.at(i), 0, 1.6, 0.05, 'sine');
      if (Math.random() < 0.25) klang(LEITER.at(i) - 12, 0, 2.2, 0.06, 'sine');
    }
    uhr = setTimeout(schritt, 520);
  };
  schritt();
}
