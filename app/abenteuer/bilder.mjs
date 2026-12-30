// Das Abenteuer: seine Zeichnungen (Entscheidung 89). Fuchs, Tiere, Haus und Geschenke stammen aus dem Schwesterspiel
// Fuchsinseln (ahaluma/fuchsinseln, js/art.js). Alles ist SVG im Code, der Fußpunkt jeder Figur liegt bei 0, 0.
import { svg } from '../basis.mjs';

const INK = '#24405a', DARK = '#2b2233';
const g = (x, y, s, c, r = 0) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})">${c}</g>`;
const shade = (rx, ry = rx / 4) => `<ellipse cy="2" rx="${rx}" ry="${ry}" fill="#0b3550" opacity=".18"/>`;
const eyes = (dx, y, r = 6) => [-dx, dx].map(x => `<circle cx="${x}" cy="${y}" r="${r}" fill="${DARK}"/><circle cx="${x + r * .3}" cy="${y - r * .35}" r="${r * .36}" fill="#fff"/>`).join('');
const mouth = (m, y, w = 9) => m === 'joy' ? `<path d="M${-w} ${y - 2} Q0 ${y + w * 1.8} ${w} ${y - 2}Z" fill="#b8323a" stroke="${DARK}" stroke-width="2.5"/>`
  : m === 'oh' ? `<ellipse cy="${y + 4}" rx="${w * .55}" ry="${w * .65}" fill="${DARK}"/>`
  : m === 'sad' ? `<path d="M${-w} ${y + 8} Q0 ${y - 3} ${w} ${y + 8}" fill="none" stroke="${DARK}" stroke-width="3.5" stroke-linecap="round"/>`
  : `<path d="M${-w} ${y} Q0 ${y + w} ${w} ${y}" fill="none" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/>`;
const petals = (c, r = 8, q = 7) => [0, 72, 144, 216, 288].map(a => `<circle cx="${Math.sin(a * Math.PI / 180) * r}" cy="${-Math.cos(a * Math.PI / 180) * r}" r="${q}" fill="${c}"/>`).join('') + `<circle r="${q * .75}" fill="${c === '#ffd23f' ? '#ff914d' : '#ffd23f'}"/>`;
const tree = c => `${shade(34, 8)}<path d="M-8 2 Q-5 -30 -7 -50 L7 -50 Q5 -30 9 2Z" fill="#8a5a3b"/><circle cx="-22" cy="-62" r="28" fill="${c}"/><circle cx="22" cy="-60" r="27" fill="${c}"/><circle cy="-88" r="34" fill="${c}"/><circle cx="-10" cy="-96" r="15" fill="#fff" opacity=".2"/>`;
const fuchs = (m, schal) => `${shade(38, 8)}
<path d="M-18 -18 C-75 -10 -88 -62 -62 -84 C-60 -58 -40 -48 -16 -42Z" fill="#f07f2e"/><path d="M-62 -84 C-82 -68 -80 -46 -68 -34 C-62 -46 -58 -58 -62 -84Z" fill="#fff6e6"/>
<rect x="-19" y="-16" width="13" height="18" rx="6" fill="#6b3a22"/><rect x="7" y="-16" width="13" height="18" rx="6" fill="#6b3a22"/>
<ellipse cy="-36" rx="27" ry="30" fill="#f58a35"/><ellipse cx="4" cy="-31" rx="16" ry="21" fill="#fff6e6"/>
<path d="M-32 -118 L-34 -148 L-10 -130Z M32 -118 L34 -148 L10 -130Z" fill="#f07f2e" stroke="#f07f2e" stroke-width="8" stroke-linejoin="round"/><path d="M-27 -124 L-29 -138 L-17 -130Z M27 -124 L29 -138 L17 -130Z" fill="#6b3a22"/>
<ellipse cy="-94" rx="43" ry="37" fill="#f58a35"/><path d="M-41 -86 C-28 -92 -10 -84 0 -74 C10 -84 28 -92 41 -86 C36 -62 18 -56 0 -56 C-18 -56 -36 -62 -41 -86Z" fill="#fff6e6"/>
${eyes(17, -97, 6.5)}<ellipse cy="-79" rx="6" ry="4.5" fill="${DARK}"/>${mouth(m, -71)}
<path d="M-29 -60 Q0 -46 29 -60 L27 -49 Q0 -36 -27 -49Z" fill="${schal}"/><path d="M-22 -50 L-34 -24 L-20 -28Z" fill="${schal}"/><path d="M-22 -50 L-34 -24 L-20 -28Z" fill="#000" opacity=".15"/>`;

const FELL = { bear: '#8fb8f0', frog: '#a7d58a', owl: '#c08f63' }, OHREN = {
  bear: `<circle cx="-38" cy="-92" r="15" fill="${FELL.bear}"/><circle cx="38" cy="-92" r="15" fill="${FELL.bear}"/>`,
  frog: `<circle cx="-24" cy="-94" r="17" fill="${FELL.frog}"/><circle cx="24" cy="-94" r="17" fill="${FELL.frog}"/>`,
  owl: `<path d="M-46 -74L-42 -114L-12 -92ZM46 -74L42 -114L12 -92Z" fill="${FELL.owl}" stroke="${FELL.owl}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="-54" cy="-42" rx="13" ry="28" fill="#94683f"/><ellipse cx="54" cy="-42" rx="13" ry="28" fill="#94683f"/>`,
};
const tier = (k, m) => `${shade(56, 11)}${OHREN[k]}<ellipse cy="-46" rx="56" ry="50" fill="${FELL[k]}"/><ellipse cy="-28" rx="34" ry="26" fill="#fff" opacity=".55"/>${k === 'owl' ? '<circle cx="-18" cy="-60" r="18" fill="#fff1d6"/><circle cx="18" cy="-60" r="18" fill="#fff1d6"/>' : ''}${k === 'frog' ? eyes(24, -95, 8) : eyes(17, -60)}${k === 'owl' ? '<path d="M-9 -50L0 -38L9 -50Z" fill="#ff914d"/>' : ''}${mouth(m, k === 'owl' ? -34 : -45, 10)}`;

const pane = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7fd0ee" stroke="#fff" stroke-width="4"/>`;
const roof = (x, y, w, h, c = '#ff6b5e') => `<path d="M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}Z" fill="${c}" stroke="${c}" stroke-width="10" stroke-linejoin="round"/>`;
const wallBox = (x, w, h, c = '#fff1d6') => `<path d="M${x} 0V${-h}H${x + w}V0Z" fill="${c}"/>`;
const tuer = `<rect x="-15" y="-40" width="30" height="40" rx="13" fill="#a5673f"/><circle cx="7" cy="-18" r="3" fill="#ffd23f"/>`;
const flowerBox = (x, y) => `<rect x="${x - 15}" y="${y}" width="30" height="8" rx="3" fill="#a5673f"/>${[-9, 0, 9].map((d, i) => g(x + d, y - 3, .45, petals(['#ff8fb1', '#ffd23f', '#c99cff'][i]))).join('')}`;
const fence = (a, b) => { let o = `<path d="M${a} -13H${b}" stroke="#fff" stroke-width="5"/>`; for (let x = a; x <= b; x += 13) o += `<path d="M${x} 0V-22" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`; return o; };
const lamps = (a, y, b, z) => [0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${a + (b - a) * i / 6}" cy="${y + (z - y) * i / 6 + Math.sin(i / 6 * Math.PI) * 9}" r="4" fill="${['#ffd23f', '#ff8fb1', '#6fc8f2', '#7ed957'][i % 4]}"/>`).join('');
const HAUS = `${shade(96, 14)}${fence(-112, -64)}${fence(64, 112)}${wallBox(-56, 112, 62)}${roof(0, -58, 72, 66)}<rect x="30" y="-120" width="16" height="34" fill="#c98a55"/>${tuer}${pane(36, -38)}${pane(-36, -38)}${flowerBox(36, -24)}${flowerBox(-36, -24)}${lamps(-70, -52, 70, -52)}`;

// Geschenke in ihrer Reihenfolge. Jedes bekommt seinen Platz auf der Lichtung (app/abenteuer/spiel.mjs).
const GESCHENKE = {
  lantern: `${shade(18)}<path d="M0 0V-60" stroke="${INK}" stroke-width="6"/><circle cy="-74" r="34" fill="#ffe66b" opacity=".35"/><rect x="-14" y="-92" width="28" height="34" rx="8" fill="#ffd23f" stroke="${INK}" stroke-width="4"/>`,
  mushroom: `${shade(26)}<path d="M-12 0Q-8 -30 -10 -36H10Q8 -30 12 0Z" fill="#fff1d6"/><path d="M-38 -32Q-34 -72 0 -72T38 -32Z" fill="#e8435a"/><circle cx="-16" cy="-48" r="7" fill="#fff"/><circle cx="8" cy="-58" r="8" fill="#fff"/><circle cx="22" cy="-42" r="5" fill="#fff"/>`,
  tent: `${shade(62)}<path d="M-64 0L0 -86L64 0Z" fill="#ff914d"/><path d="M-22 0L0 -86L22 0Z" fill="#fff1d6"/><path d="M-10 0L0 -50L10 0Z" fill="${INK}"/><path d="M0 -86V-104L18 -97L0 -90" fill="#e8435a" stroke="${INK}" stroke-width="3"/>`,
  fountain: `${shade(56)}<ellipse cy="-10" rx="54" ry="20" fill="#93a7b8"/><ellipse cy="-15" rx="44" ry="14" fill="#5cc8e8"/><rect x="-7" y="-52" width="14" height="38" fill="#93a7b8"/><ellipse cy="-54" rx="24" ry="8" fill="#b9c8d4"/><path d="M0 -58Q-6 -96 -28 -56M0 -58Q6 -96 28 -56M0 -58V-86" stroke="#bfeaf5" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  bench: `${shade(50)}<path d="M-38 0V-24M38 0V-24" stroke="${INK}" stroke-width="7"/><rect x="-48" y="-32" width="96" height="11" rx="5" fill="#a5673f"/><rect x="-48" y="-62" width="96" height="10" rx="5" fill="#a5673f"/><rect x="-48" y="-48" width="96" height="10" rx="5" fill="#b9784c"/>`,
  campfire: `${shade(34)}<path d="M-30 -2L30 -14M30 -2L-30 -14" stroke="#7a4e33" stroke-width="11" stroke-linecap="round"/><path d="M-20 -14Q-24 -44 -4 -66Q-2 -46 10 -54Q24 -34 18 -14Z" fill="#ff914d"/><path d="M-10 -14Q-10 -32 2 -42Q12 -28 9 -14Z" fill="#ffe66b"/>`,
  flag: `${shade(14)}<path d="M0 0V-104" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M3 -102Q22 -112 38 -102T70 -102V-66Q54 -58 38 -66T3 -66Z" fill="#3f8efc"/>${g(36, -84, 1, petals('#fff', 7, 5))}`,
  rainbow: `${['#ff6b5e', '#ff914d', '#ffd23f', '#7ed957', '#3f8efc', '#b06be0'].map((c, i) => `<path d="M${-70 + i * 9} 0A${70 - i * 9} ${70 - i * 9} 0 0 1 ${70 - i * 9} 0" fill="none" stroke="${c}" stroke-width="9.5"/>`).join('')}<g fill="#fff"><circle cx="-46" cy="-6" r="17"/><circle cx="-66" cy="-4" r="13"/><circle cx="46" cy="-6" r="17"/><circle cx="66" cy="-4" r="13"/></g>`,
  slide: `${shade(56)}<path d="M-36 0V-72M-14 0V-72M-36 -18H-14M-36 -36H-14M-36 -54H-14" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-26 -74Q0 -70 14 -38T58 -6" stroke="#e8435a" stroke-width="16" fill="none" stroke-linecap="round"/>`,
  ball: `${shade(28)}<circle cy="-30" r="30" fill="#fff"/><path d="M0 -60A30 30 0 0 1 26 -15L0 -30Z" fill="#e8435a"/><path d="M26 -15A30 30 0 0 1 -26 -15L0 -30Z" fill="#3f8efc"/><path d="M-26 -15A30 30 0 0 1 0 -60V-30Z" fill="#ffd23f"/><circle cy="-30" r="7" fill="#fff"/><circle cy="-30" r="30" fill="none" stroke="${INK}" stroke-width="4"/>`,
  trampoline: `${shade(62)}<path d="M-50 0L-44 -30M50 0L44 -30M-18 4V-24M18 4V-24" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><ellipse cy="-34" rx="64" ry="20" fill="#3f8efc"/><ellipse cy="-36" rx="50" ry="13" fill="#24405a"/><path d="M-26 -40Q0 -46 26 -40" stroke="#fff" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/>`,
  train: `${shade(62)}<rect x="-54" y="-40" width="74" height="28" rx="8" fill="#e8435a"/><rect x="8" y="-74" width="44" height="62" rx="8" fill="#3f8efc"/><rect x="18" y="-64" width="24" height="22" rx="5" fill="#fff4dc"/><rect x="2" y="-82" width="56" height="12" rx="6" fill="#ffd23f"/><path d="M-42 -40V-60H-24V-40Z" fill="${INK}"/><circle cx="-24" cy="-76" r="9" fill="#fff"/><circle cx="-10" cy="-88" r="12" fill="#fff"/>${[-38, -8, 32].map(x => `<circle cx="${x}" cy="-9" r="12" fill="#ffd23f" stroke="${INK}" stroke-width="5"/>`).join('')}`,
  swing: `${shade(58)}<path d="M-54 0L-38 -96L-22 0M54 0L38 -96L22 0M-42 -96H42" stroke="#a5673f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-16 -94L-14 -30M16 -94L14 -30" stroke="${INK}" stroke-width="3.5"/><rect x="-22" y="-32" width="44" height="9" rx="4" fill="#e8435a"/>`,
  well: `${shade(46)}<path d="M-32 -30V-80M32 -30V-80" stroke="#8a5a3b" stroke-width="8"/><path d="M-50 -74L0 -110L50 -74Z" fill="#e8435a" stroke="#e8435a" stroke-width="6" stroke-linejoin="round"/><path d="M0 -76V-46" stroke="${INK}" stroke-width="3"/><path d="M-10 -48H10L7 -32H-7Z" fill="#ffd23f"/><path d="M-42 -34H42V-6Q0 10 -42 -6Z" fill="#93a7b8"/><ellipse cy="-34" rx="42" ry="11" fill="#5cc8e8" stroke="#b9c8d4" stroke-width="6"/><path d="M-20 -16H-4M8 -8H24M12 -20H26" stroke="#7b90a2" stroke-width="4" stroke-linecap="round"/>`,
  kite: `${shade(16)}<path d="M0 0Q-26 -20 -6 -40T8 -66" stroke="${INK}" stroke-width="3" fill="none"/><g transform="translate(10,-104) rotate(16)"><path d="M0 -44L30 0L0 42L-30 0Z" fill="#ffd23f"/><path d="M0 -44L30 0H0Z" fill="#e8435a"/><path d="M0 42L-30 0H0Z" fill="#3f8efc"/><path d="M0 -44L30 0L0 42L-30 0Z" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g><path d="M-14 -22L-28 -28L-24 -14ZM-14 -22L-2 -30L-2 -16Z" fill="#ff6b9d"/>`,
};
export const GESCHENK_NAMEN = Object.keys(GESCHENKE);

// Eine Figur als SVG-Gruppe. Der Text kommt nur aus dieser Datei und aus der Farbe des Profils, die geprüft ist.
export function gruppe(text, attr = {}) { const e = svg('g', attr); e.innerHTML = text; return e; }
// Eine Figur in der Landschaft: ein eigenes Bild, das von seinem Fußpunkt aus wächst
export function figur(text, x, y, { s = 1, klasse = '', tiefe = y } = {}) {
  const e = svg('svg', { class: `figur ${klasse}`, viewBox: '-1 -1 2 2', style: `left:${x}px;top:${y}px;z-index:${Math.round(tiefe)}`, 'aria-hidden': 'true' });
  e.append(gruppe(text, { transform: `scale(${s})` }));
  return e;
}
export const fuchsText = (farbe, laune = 'smile') => fuchs(laune, farbe);
export const tierText = (k, laune = 'smile') => tier(k, laune);
export const geschenkText = (k) => GESCHENKE[k];
export const hausText = () => HAUS;
export const baumText = (i) => tree(['#4fae6d', '#3f9d63', '#6cc27a'][i % 3]);
export const blumeText = (i) => `<path d="M0 0V-20" stroke="#2f8a4e" stroke-width="4"/>${g(0, -26, 1, petals(['#ff8fb1', '#ffd23f', '#c99cff', '#fff'][i % 4]))}`;
export const paketText = () => `${shade(40)}<rect x="-36" y="-54" width="72" height="54" rx="8" fill="#e8435a"/><rect x="-42" y="-66" width="84" height="20" rx="7" fill="#ff6b5e"/><rect x="-8" y="-66" width="16" height="66" fill="#ffd23f"/><path d="M0 -66Q-34 -100 -30 -72ZM0 -66Q34 -100 30 -72Z" fill="none" stroke="#ffd23f" stroke-width="9" stroke-linejoin="round"/>`;
export const sternText = () => '<path d="M0 -20L6 -7L20 -6L9 3L13 17L0 9L-13 17L-9 3L-20 -6L-6 -7Z" fill="#ffc93a" stroke="#c98a1c" stroke-width="3" stroke-linejoin="round"/>';

// ---------- Was die Stationen zeigen: je geschaffter Phase ein Stück mehr ----------
// neu: Das letzte Stück ist gerade dazugekommen und wächst.
const teil = (i, stufe, neu, text) => (i < stufe ? `<g class="${neu && i === stufe - 1 ? 'waechst' : ''}">${text}</g>` : '');
const boot = (x, y, farbe) => g(x, y, 1, `<path d="M-30 -14H30L20 4H-20Z" fill="#a5673f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M0 -14V-56" stroke="${INK}" stroke-width="4"/><path d="M3 -54L28 -22H3Z" fill="${farbe}"/>`);
const falter = (x, y, farbe, s = 1) => g(x, y, s, `<g fill="${farbe}" stroke="${INK}" stroke-width="2.5"><ellipse cx="-13" cy="-9" rx="13" ry="11"/><ellipse cx="13" cy="-9" rx="13" ry="11"/><ellipse cx="-10" cy="8" rx="9" ry="8"/><ellipse cx="10" cy="8" rx="9" ry="8"/></g><path d="M0 -14V14" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`);
const beet = (x, y, bunt) => g(x, y, 1, `<rect x="-74" y="-42" width="148" height="84" rx="10" fill="#a9764b" stroke="#7a4e33" stroke-width="5"/>${[-48, -16, 16, 48].flatMap((dx) => [-18, 18].map((dy) => `<circle cx="${dx}" cy="${dy}" r="6" fill="#7a4e33"/>`)).join('')}${bunt}`);
const blumen = (i) => [-48, -16, 16, 48].flatMap((dx) => [-6, 30].map((dy) => g(dx, dy, 0.9, blumeText(i)))).join('');
const FARBEN = ['#ff6b5e', '#ffd23f', '#3f8efc', '#7ed957'];
export const STATION = {
  teich: (n, neu) => `<ellipse cy="0" rx="120" ry="62" fill="#d9c38a"/><ellipse cy="0" rx="106" ry="50" fill="#4fc3de"/>${[[-52, -8], [34, -16], [-6, 24], [66, 18]].map(([x, y], i) => teil(i, n, neu, boot(x, y, FARBEN[i]))).join('')}`,
  muehle: (n, neu) => `${shade(60)}<path d="M-46 0L-28 -130H28L46 0Z" fill="#fff1d6" stroke="${INK}" stroke-width="3"/><path d="M-36 -126L0 -166L36 -126Z" fill="#3f8efc"/><rect x="-14" y="-40" width="28" height="40" rx="12" fill="#8a5a3b"/><circle cy="-124" r="62" fill="#fff" fill-opacity=".35" stroke="${INK}" stroke-width="3" stroke-dasharray="7 7"/><g transform="translate(0 -124)"><g class="${n >= 4 ? 'dreht' : ''}">${[0, 90, 180, 270].map((w, i) => teil(i, n, neu, `<path d="M0 0V-62A62 62 0 0 1 62 0Z" transform="rotate(${w})" fill="${FARBEN[i]}" stroke="${INK}" stroke-width="3"/>`)).join('')}</g></g><circle cy="-124" r="7" fill="${INK}"/>`,
  busch: (n, neu) => `${shade(100, 16)}<path d="M-100 0Q-124 -52 -72 -70Q-54 -122 0 -112Q54 -122 72 -70Q124 -52 100 0Z" fill="#3f9d63"/>${[[-54, -44], [48, -58], [-6, -88], [6, -30]].map(([x, y], i) => teil(i, n, neu, falter(x, y, FARBEN[i], 1.1))).join('')}`,
  garten: (n, neu) => `<rect x="-200" y="-140" width="400" height="250" rx="22" fill="#e9d6a8"/>${[[-96, -76], [96, -76], [-96, 46], [96, 46]].map(([x, y], i) => beet(x, y, teil(i, n, neu, blumen(i)))).join('')}${g(0, -138, 1, fence(-195, 195))}${n >= 4 ? falter(-10, -20, '#ffd23f') + falter(150, -110, '#ff8fb1') : ''}`,
};

// ---------- Hindernisse ----------
// Die Brücke führt von unten nach oben über den Bach: 0, 0 ist die Mitte.
export const HINDERNIS = {
  bruecke: (auf) => `<g stroke-linecap="round" stroke="#6b4226" stroke-width="7"><path d="M-46 -78V78M46 -78V78"/></g>${[0, 1, 2, 3, 4, 5].map((i) => `<rect class="${auf ? 'planke' : 'fehlt'}" style="--i:${5 - i}" x="-46" y="${-70 + i * 24}" width="92" height="19" rx="5"/>`).join('')}`,
  steine: (auf) => [0, 1, 2].map((i) => `<ellipse class="${auf ? 'stein' : 'fehlt'}" style="--i:${2 - i}" cx="${[14, -14, 10][i]}" cy="${-46 + i * 46}" rx="38" ry="18"/>`).join(''),
  tor: (auf) => `<path d="M-46 34V-66M46 34V-66" stroke="#6b4226" stroke-width="13" stroke-linecap="round"/><g class="${auf ? 'torfluegel auf' : 'torfluegel'}"><rect x="-42" y="-54" width="84" height="78" rx="6" fill="#c98a55" stroke="#6b4226" stroke-width="5"/><path d="M-20 -52V22M0 -52V22M20 -52V22M-40 -32H40M-40 4H40" stroke="#6b4226" stroke-width="4"/></g>`,
};
