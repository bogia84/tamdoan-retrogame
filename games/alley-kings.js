/* Alley Kings: an original side-scrolling street brawler for Arcade Attic.
   Every fighter, street, gang and sound here is drawn and composed in code for this shelf. */
(function () {
'use strict';

const W = 256, H = 192, TOP = 122, BOT = 184, GRAV = .3;

/* ---------- palettes: every fighter is an original design ---------- */
const PALS = {
  juno:    { skin: '#f1c08a', skinD: '#c98d5a', hair: '#2a1a12', top: '#f2a516', topD: '#b06f08', pants: '#2b3a6b', pantsD: '#1c2648', shoe: '#f4efe6', acc: '#e0412c', style: 'cap' },
  rook:    { skin: '#b57a4c', skinD: '#8a5634', hair: '#5ae0ff', top: '#3fbf6a', topD: '#1d6e3a', pants: '#3a3040', pantsD: '#241c2a', shoe: '#1b1734', acc: '#f4efe6', style: 'mohawk' },
  rat:     { skin: '#e8b07a', skinD: '#b8804c', hair: '#8a4a22', top: '#a8462a', topD: '#6e2a16', pants: '#4a4a52', pantsD: '#303038', shoe: '#2a2026', acc: '#d8d0c0', style: 'spiky' },
  gristle: { skin: '#d89a64', skinD: '#a86c3c', hair: '#3a1a0a', top: '#6e2a16', topD: '#401408', pants: '#24242c', pantsD: '#16161c', shoe: '#a8462a', acc: '#f2d23a', style: 'bald' },
  dog:     { skin: '#e0a878', skinD: '#b07848', hair: '#2a2026', top: '#2c4a6e', topD: '#1a2e48', pants: '#3a3430', pantsD: '#26221e', shoe: '#1a1614', acc: '#d8a02a', style: 'beanie' },
  gus:     { skin: '#c88a5a', skinD: '#985e34', hair: '#1a1410', top: '#1a2e48', topD: '#0e1a2c', pants: '#5a4a30', pantsD: '#3a2e1c', shoe: '#1a1614', acc: '#e0412c', style: 'beanie' },
  viper:   { skin: '#f0c49a', skinD: '#c0946a', hair: '#b8ff4a', top: '#e0559e', topD: '#8a2a5c', pants: '#1b1734', pantsD: '#110e22', shoe: '#b8ff4a', acc: '#1b1734', style: 'long' },
  sela:    { skin: '#a8724a', skinD: '#7a4e2c', hair: '#ff6ac8', top: '#1b1734', topD: '#0e0b1e', pants: '#e0559e', pantsD: '#8a2a5c', shoe: '#ff6ac8', acc: '#b8ff4a', style: 'long' },
  crown:   { skin: '#f0c49a', skinD: '#c0946a', hair: '#f2d23a', top: '#c8d2de', topD: '#7c8798', pants: '#2a2450', pantsD: '#1a1634', shoe: '#2a2450', acc: '#f2d23a', style: 'slick' },
  duke:    { skin: '#c88a5a', skinD: '#985e34', hair: '#e6ecf4', top: '#7c8798', topD: '#454c58', pants: '#14121e', pantsD: '#0a0912', shoe: '#c8d2de', acc: '#f2d23a', style: 'slick' },
  marlow:  { skin: '#f1c08a', skinD: '#c98d5a', hair: '#1a1410', top: '#f4efe6', topD: '#b9b2d6', pants: '#f4efe6', pantsD: '#c8c0dc', shoe: '#14121e', acc: '#f2a516', style: 'slick' }
};

const FOES = {
  rat:   { name: 'Rust Rat',     pal: 'rat',   hp: 24, spd: .75, dmg: 4, cd: [40, 90], pts: 200, cash: [3, 7],  scale: 1 },
  dog:   { name: 'Dock Dog',     pal: 'dog',   hp: 44, spd: .5,  dmg: 6, cd: [55, 105], pts: 400, cash: [6, 11], scale: 1.18, heavy: true },
  viper: { name: 'Neon Viper',   pal: 'viper', hp: 20, spd: 1.1, dmg: 4, cd: [30, 70], pts: 300, cash: [4, 8],  scale: 1, jk: true },
  crown: { name: 'Chrome Crown', pal: 'crown', hp: 32, spd: .8,  dmg: 5, cd: [35, 80], pts: 400, cash: [6, 11], scale: 1, pipe: true }
};
const BOSSES = [
  { name: 'Gristle', title: 'Rust Rats boss',     pal: 'gristle', hp: 120, spd: .9,  dmg: 6,  cd: [24, 60], pts: 3000, cash: [40, 40], scale: 1.15 },
  { name: 'Big Gus', title: 'Dock Dogs boss',     pal: 'gus',     hp: 180, spd: .6,  dmg: 9,  cd: [36, 80], pts: 4000, cash: [55, 55], scale: 1.38, heavy: true },
  { name: 'Sela',    title: 'Neon Vipers boss',   pal: 'sela',    hp: 150, spd: 1.25, dmg: 6, cd: [18, 50], pts: 5000, cash: [65, 65], scale: 1.1, jk: true },
  { name: 'Duke',    title: 'Chrome Crowns boss', pal: 'duke',    hp: 190, spd: .9,  dmg: 7,  cd: [22, 55], pts: 6000, cash: [80, 80], scale: 1.2, pipe: true },
  { name: 'Marlow',  title: 'King of Lanternport', pal: 'marlow', hp: 280, spd: 1.0, dmg: 8,  cd: [16, 44], pts: 10000, cash: [0, 0], scale: 1.25, jk: true, heavy: true }
];

// Each stage: camera locks at wave.at until the wave is cleared. The last wave holds the boss.
const STAGES = [
  { name: 'Market Street', gang: 'Rust Rats', theme: 'market', len: 1280,
    waves: [{ at: 0, foes: 'rat rat' }, { at: 320, foes: 'rat rat rat' }, { at: 660, foes: 'rat rat rat rat' }, { at: 1024, foes: 'rat rat', boss: 0 }],
    items: [['pipe', 180, 168], ['crate', 430, 140], ['can', 520, 176], ['brick', 760, 150], ['crate', 900, 172], ['bun', 980, 140]] },
  { name: 'Rail Yard', gang: 'Dock Dogs', theme: 'rail', len: 1408,
    waves: [{ at: 0, foes: 'rat dog rat' }, { at: 360, foes: 'dog rat rat dog' }, { at: 760, foes: 'rat rat dog rat dog' }, { at: 1152, foes: 'dog rat', boss: 1 }],
    items: [['brick', 140, 150], ['pipe', 420, 172], ['can', 600, 140], ['crate', 840, 166], ['brick', 1000, 176], ['bun', 1080, 150]] },
  { name: 'Pier 9', gang: 'Neon Vipers', theme: 'pier', len: 1408,
    waves: [{ at: 0, foes: 'viper viper rat' }, { at: 360, foes: 'viper dog viper' }, { at: 780, foes: 'viper viper dog viper' }, { at: 1152, foes: 'viper viper', boss: 2 }],
    items: [['crate', 200, 140], ['crate', 230, 170], ['pipe', 520, 160], ['can', 700, 176], ['crate', 980, 146], ['bun', 1060, 170]] },
  { name: 'Night Market', gang: 'Chrome Crowns', theme: 'night', len: 1536,
    waves: [{ at: 0, foes: 'crown viper crown' }, { at: 400, foes: 'crown dog viper crown' }, { at: 860, foes: 'crown crown viper dog crown' }, { at: 1280, foes: 'crown viper', boss: 3 }],
    items: [['can', 160, 140], ['brick', 360, 170], ['crate', 620, 150], ['pipe', 760, 176], ['can', 1040, 140], ['bun', 1180, 160]] },
  { name: 'Crown Tower', gang: 'All gangs', theme: 'roof', len: 1536,
    waves: [{ at: 0, foes: 'rat viper dog crown' }, { at: 400, foes: 'crown dog viper viper crown' }, { at: 860, foes: 'dog crown dog viper crown rat' }, { at: 1280, foes: 'crown crown', boss: 4 }],
    items: [['pipe', 200, 150], ['crate', 480, 170], ['can', 640, 140], ['brick', 900, 160], ['crate', 1100, 172], ['bun', 1200, 140]] }
];

const ITEMS = {
  pipe:  { tdmg: 9 },
  crate: { tdmg: 14, heavy: true },
  can:   { tdmg: 11 },
  brick: { tdmg: 8 },
  coin:  {}, bun: {}
};

const SHOP = [
  { k: 'pow',   name: 'Brass Knuckles', desc: 'Punches hit harder', max: 5, cost: lv => 30 + lv * 25 },
  { k: 'kick',  name: 'Steel-toe Boots', desc: 'Kicks hit harder', max: 5, cost: lv => 30 + lv * 25 },
  { k: 'tough', name: 'Gym Pass', desc: '+15 max HP, less damage taken', max: 5, cost: lv => 40 + lv * 30 },
  { k: 'spd',   name: 'Track Shoes', desc: 'Walk and jump farther', max: 3, cost: lv => 35 + lv * 30 },
  { k: 'heal',  name: 'Noodle Bowl', desc: 'Refill your health', cost: () => 15 },
  { k: 'life',  name: 'Lucky Charm', desc: 'One extra life', cost: () => 120 }
];

// attacks: len total frames, on/off active window, reach in px, dmg multiplier, stun frames, kd knockdown
const ATK = {
  jab:   { len: 13, on: 4, off: 7,  reach: 17, dmg: 1,   stun: 14, pose: ['punchA', 'punchB'] },
  jab2:  { len: 13, on: 4, off: 7,  reach: 17, dmg: 1,   stun: 16, pose: ['punchA', 'punchB'] },
  upper: { len: 22, on: 5, off: 10, reach: 16, dmg: 1.7, kd: true, pose: ['punchA', 'upper'] },
  kick:  { len: 20, on: 6, off: 11, reach: 23, dmg: 1.4, stun: 18, push: 1.7, kick: true, legs: true },
  heavy: { len: 30, on: 13, off: 18, reach: 20, dmg: 1.6, kd: true, pose: ['punchA', 'punchB'] },
  swing: { len: 22, on: 8, off: 13, reach: 28, dmg: 1, kd: true, pose: ['swingA', 'swingB'] },
  toss:  { len: 12, on: 99, off: 99, reach: 0, dmg: 0, pose: ['up', 'punchB'] }
};

const FONT = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
  '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111',
  '$': '011110111011110', '+': '000010111010000', 'G': '011100101101011', 'O': '010101101101010', '!': '010010010000010', 'P': '110101110100100'
};

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function pen(c) {
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  return [g, r];
}
function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function text(g, s, x, y, col, k) {
  k = k || 1; g.fillStyle = col;
  [...s].forEach((ch, i) => { const f = FONT[ch]; if (!f) return; for (let p = 0; p < 15; p++) if (f[p] === '1') g.fillRect(x + (i * 4 + p % 3) * k, y + Math.floor(p / 3) * k, k, k); });
}

/* ---------- fighter sprites (drawn in code, cached per pose) ---------- */
const SPR = new Map();
const INK = '#0b0a16';
// adds a 1px dark outline around every opaque pixel, the classic 8-bit cartoon edge
function outline(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), a = d.data, src = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) src[i] = a[i * 4 + 3] > 40 ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (src[i]) continue;
    if ((x > 0 && src[i - 1]) || (x < w - 1 && src[i + 1]) || (y > 0 && src[i - w]) || (y < h - 1 && src[i + w])) { a[i * 4] = 11; a[i * 4 + 1] = 10; a[i * 4 + 2] = 22; a[i * 4 + 3] = 255; }
  }
  g.putImageData(d, 0, 0);
}
function sprite(palKey, pose, pipe, white) {
  const key = palKey + '|' + pose + '|' + (pipe ? 1 : 0) + (white ? 'w' : '');
  let c = SPR.get(key); if (c) return c;
  c = cv(48, 48); const [g, r] = pen(c), P = PALS[palKey], ox = 24, oy = 46;
  const hairCol = P.style === 'cap' || P.style === 'beanie' ? P.acc : P.hair;
  if (pose === 'down') {
    r(ox + 3, oy - 5, 10, 4, P.pants); r(ox + 3, oy - 2, 10, 1, P.pantsD); r(ox + 13, oy - 6, 4, 5, P.shoe);
    r(ox - 6, oy - 7, 10, 7, P.top); r(ox - 6, oy - 2, 10, 2, P.topD); r(ox - 2, oy - 7, 1, 7, P.topD);
    r(ox - 19, oy - 12, 13, 12, P.skin); r(ox - 19, oy - 1, 13, 1, P.skinD); r(ox - 8, oy - 12, 2, 12, P.skinD);
    r(ox - 21, oy - 12, 4, 12, P.style === 'bald' ? P.skinD : hairCol);
    r(ox - 14, oy - 8, 3, 1, INK); r(ox - 11, oy - 8, 1, 1, INK); r(ox - 12, oy - 4, 3, 2, '#7a2a14');
  } else {
    const [legs, arms] = pose.split(':');
    const lean = arms === 'hurt' ? -2 : legs === 'kick' ? -1 : arms === 'punchB' || arms === 'swingB' ? 1 : 0;
    const L = ox + lean, T = oy, hx = L + (arms === 'hurt' ? -1 : 0);
    // back arm
    if (arms === 'up') { r(L - 4, T - 28, 3, 10, P.topD); r(L - 4, T - 30, 3, 2, P.skinD); }
    else if (arms === 'hurt') { r(L - 9, T - 20, 3, 5, P.topD); r(L - 9, T - 22, 3, 2, P.skinD); }
    else { r(L - 1, T - 18, 3, 4, P.topD); r(L + 1, T - 16, 4, 2, P.topD); r(L + 4, T - 17, 3, 3, P.skinD); }
    // legs
    const leg = (x, y, w, h, back) => { r(x, y, w, h, back ? P.pantsD : P.pants); if (!back && h > w) r(x + w - 1, y, 1, h, P.pantsD); };
    const shoe = (x, y, w, h) => { r(x, y, w, h, P.shoe); r(x, y + h - 1, w, 1, INK); };
    if (legs === 'stand') { leg(ox - 5, oy - 9, 4, 7, 1); leg(ox + 1, oy - 9, 4, 7); shoe(ox - 6, oy - 3, 5, 3); shoe(ox + 1, oy - 3, 6, 3); }
    else if (legs === 'walk0') { leg(ox - 7, oy - 9, 4, 7, 1); leg(ox + 3, oy - 9, 4, 7); shoe(ox - 8, oy - 3, 5, 3); shoe(ox + 3, oy - 3, 6, 3); }
    else if (legs === 'walk1') { leg(ox - 3, oy - 10, 4, 7, 1); leg(ox, oy - 10, 4, 7); shoe(ox - 4, oy - 4, 5, 3); shoe(ox, oy - 4, 6, 3); }
    else if (legs === 'kick') { leg(ox - 5, oy - 9, 4, 7, 1); shoe(ox - 6, oy - 3, 5, 3); leg(ox, oy - 12, 11, 4); shoe(ox + 11, oy - 13, 4, 6); }
    else if (legs === 'tuck') { leg(ox - 5, oy - 9, 4, 5, 1); shoe(ox - 6, oy - 5, 5, 3); leg(ox + 1, oy - 11, 6, 4); leg(ox + 4, oy - 9, 4, 5); shoe(ox + 4, oy - 5, 6, 3); }
    else if (legs === 'jk') { leg(ox - 5, oy - 9, 4, 5, 1); shoe(ox - 6, oy - 5, 5, 3); leg(ox + 1, oy - 11, 11, 4); shoe(ox + 11, oy - 12, 4, 6); }
    r(ox - 5, oy - 11, 10, 2, P.pantsD); r(ox, oy - 11, 2, 2, P.acc);
    // torso: short and chunky
    r(L - 6, T - 20, 12, 10, P.top); r(L - 6, T - 20, 3, 10, P.topD); g.clearRect(L - 6, T - 20, 1, 1); g.clearRect(L + 5, T - 20, 1, 1); r(L + 4, T - 19, 1, 7, 'rgba(255,255,255,.25)');
    r(L - 2, T - 20, 5, 2, P.acc); r(L, T - 18, 1, 6, P.topD);
    // big head
    r(hx - 6, T - 33, 13, 13, P.skin); r(hx - 6, T - 21, 13, 1, P.skinD); r(hx - 6, T - 33, 1, 13, P.skinD);
    r(hx - 4, T - 27, 2, 3, P.skinD);                                   // ear
    // round the head's corners so it reads soft and cute
    g.clearRect(hx - 6, T - 33, 1, 2); g.clearRect(hx - 5, T - 33, 1, 1); g.clearRect(hx + 6, T - 33, 1, 2); g.clearRect(hx + 5, T - 33, 1, 1);
    g.clearRect(hx - 6, T - 22, 1, 2); g.clearRect(hx + 6, T - 22, 1, 2);
    const hero = palKey === 'juno' || palKey === 'rook';
    if (arms === 'hurt') { r(hx + 1, T - 28, 2, 1, INK); r(hx + 2, T - 27, 2, 1, INK); r(hx + 1, T - 26, 2, 1, INK); r(hx + 3, T - 24, 3, 2, '#7a2a14'); }
    else {
      r(hx + 2, T - 30, 4, 5, INK); r(hx + 2, T - 30, 2, 2, '#ffffff'); r(hx + 4, T - 27, 1, 1, '#b9b2d6');   // big shiny eye
      if (hero) { r(hx + 3, T - 23, 3, 1, '#7a2a14'); r(hx + 5, T - 24, 1, 1, '#7a2a14'); }                 // grin
      else { r(hx + 1, T - 32, 3, 1, INK); r(hx + 4, T - 31, 2, 1, INK); r(hx + 3, T - 23, 3, 1, '#7a2a14'); } // cross brow
    }
    r(hx, T - 24, 2, 1, '#ff8a9a');                                     // blush
    r(hx + 6, T - 26, 1, 2, P.skinD);                                   // nose tip
    const hr = (x, y, w, h, col) => r(hx + x, T + y, w, h, col || P.hair);
    switch (P.style) {
      case 'cap': hr(-7, -37, 14, 6, P.acc); hr(4, -33, 6, 2, P.acc); hr(-5, -36, 5, 1, 'rgba(255,255,255,.35)'); hr(-7, -31, 3, 7); break;
      case 'mohawk': hr(-2, -40, 5, 8); hr(-1, -41, 3, 1); hr(-7, -32, 3, 7); hr(-6, -33, 12, 1, P.skinD); break;
      case 'spiky': hr(-7, -37, 14, 6); hr(-7, -39, 3, 2); hr(-3, -40, 3, 3); hr(1, -39, 3, 2); hr(5, -38, 3, 2); hr(-7, -31, 3, 8); hr(3, -31, 4, 2); break;
      case 'beanie': hr(-7, -39, 14, 7, P.acc); hr(-7, -33, 14, 2, P.hair); hr(-2, -41, 4, 2, P.acc); hr(-5, -38, 4, 1, 'rgba(255,255,255,.3)'); hr(-7, -31, 2, 4); break;
      case 'long': hr(-7, -37, 14, 6); hr(-10, -33, 5, 17); hr(3, -31, 4, 2); hr(-4, -36, 4, 1, 'rgba(255,255,255,.35)'); break;
      case 'slick': hr(-7, -36, 14, 5); hr(-7, -31, 3, 6); hr(4, -33, 4, 2); hr(-4, -35, 5, 1, 'rgba(255,255,255,.4)'); break;
      case 'bald': hr(-3, -32, 4, 2, '#fff6e0'); hr(-6, -30, 13, 2, P.acc); hr(-8, -30, 2, 4, P.acc); break;
    }
    // front arm
    const sh = (x, y, w, h) => r(L + x, T + y, w, h, P.top), fist = (x, y, w, h) => { r(L + x, T + y, w, h, P.skin); r(L + x, T + y + h - 1, w, 1, P.skinD); };
    switch (arms) {
      case 'guard': sh(3, -19, 3, 4); sh(4, -16, 5, 3); fist(8, -18, 4, 4); break;
      case 'punchA': sh(1, -18, 3, 4); fist(-2, -17, 4, 4); break;
      case 'punchB': sh(3, -18, 9, 3); fist(12, -19, 5, 5); break;
      case 'upper': sh(4, -23, 3, 7); fist(4, -28, 5, 5); break;
      case 'up': sh(2, -28, 3, 10); fist(2, -31, 4, 3); break;
      case 'swingA': sh(0, -26, 3, 8); fist(-1, -29, 4, 3); break;
      case 'swingB': sh(3, -18, 7, 3); fist(9, -19, 4, 4); break;
      case 'hurt': sh(3, -23, 3, 5); fist(3, -26, 3, 3); break;
    }
    if (pipe) {
      const pc = '#c8d2de', pd = '#6a6f78';
      if (arms === 'swingA') { for (let i = 0; i < 8; i++) r(L - 3 - i, T - 32 - i, 2, 2, i % 3 ? pc : pd); }
      else if (arms === 'swingB') { r(L + 13, T - 18, 15, 2, pc); r(L + 13, T - 17, 15, 1, pd); }
      else if (arms === 'guard') { for (let i = 0; i < 7; i++) r(L + 11 + i, T - 19 - i * 2, 2, 2, i % 3 ? pc : pd); }
      else if (arms === 'punchB') { r(L + 16, T - 18, 12, 2, pc); }
    }
  }
  if (white) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(0, 0, 48, 48); g.globalCompositeOperation = 'source-over'; }
  outline(c);
  SPR.set(key, c); return c;
}

const ISPR = {};
function itemSprite(type) {
  if (ISPR[type]) return ISPR[type];
  let c;
  if (type === 'pipe') { c = cv(16, 4); const [, r] = pen(c); r(0, 1, 16, 2, '#c8d2de'); r(0, 2, 16, 1, '#6a6f78'); r(0, 0, 2, 4, '#7c8798'); r(14, 0, 2, 4, '#7c8798'); }
  if (type === 'crate') { c = cv(14, 12); const [, r] = pen(c); r(0, 0, 14, 12, '#8a5530'); r(1, 1, 12, 10, '#b0743e'); r(1, 4, 12, 1, '#6b3f22'); r(1, 8, 12, 1, '#6b3f22'); r(6, 1, 2, 10, '#6b3f22'); r(1, 1, 12, 1, '#d8a060'); }
  if (type === 'can') { c = cv(10, 13); const [, r] = pen(c); r(0, 0, 10, 3, '#9aa6b8'); r(4, -1, 2, 1, '#9aa6b8'); r(1, 3, 8, 10, '#6a7484'); r(1, 3, 2, 10, '#9aa6b8'); r(4, 4, 1, 8, '#4a525c'); r(7, 4, 1, 8, '#4a525c'); r(0, 2, 10, 1, '#3a404a'); }
  if (type === 'brick') { c = cv(8, 5); const [, r] = pen(c); r(0, 0, 8, 5, '#a8462a'); r(0, 0, 8, 1, '#d8704c'); r(0, 4, 8, 1, '#6e2a16'); r(3, 1, 1, 1, '#6e2a16'); }
  if (type === 'coin') { c = cv(6, 6); const [, r] = pen(c); r(1, 0, 4, 6, '#f2a516'); r(0, 1, 6, 4, '#f2a516'); r(2, 1, 2, 4, '#ffd976'); r(1, 1, 1, 1, '#fff3c0'); }
  if (type === 'bun') { c = cv(10, 7); const [, r] = pen(c); r(1, 4, 8, 3, '#e6ecf4'); r(0, 5, 10, 1, '#b9b2d6'); r(2, 1, 6, 4, '#f4d8a8'); r(3, 0, 4, 1, '#f4d8a8'); r(3, 2, 1, 1, '#c98d5a'); r(6, 2, 1, 1, '#c98d5a'); r(4, 1, 2, 1, '#fff'); }
  const o = cv(c.width + 2, c.height + 2); o.getContext('2d').drawImage(c, 1, 1); outline(o);
  ISPR[type] = o; return o;
}

/* ---------- street backgrounds (procedural, seeded per stage) ---------- */
const BG = {};
function skyFor(theme) {
  const sets = {
    market: ['#2a2050', '#3a2a6e', '#5a3a88', '#8a4a98', '#c0608a', '#f08a7a'],
    rail:   ['#1d1936', '#3a2050', '#6a2a5c', '#a8462a', '#d8704c', '#f2a516'],
    pier:   ['#1d3a6e', '#2a5090', '#3a6aa8', '#5a8ac0', '#7aa8d0', '#a8c8e0'],
    night:  ['#0b0a16', '#15122a', '#1d1936', '#2a1a3a', '#3a1a3a', '#4a1e3a'],
    roof:   ['#0b0a16', '#110e22', '#15122a', '#1d1936', '#241f44', '#2a2450']
  }[theme];
  const c = cv(W, H), [, r] = pen(c);
  sets.forEach((col, i) => r(0, i * 16, W, 16, col));
  for (let i = 0; i < 5; i++) for (let x = (i % 2) * 2; x < W; x += 4) r(x, (i + 1) * 16 - 1, 2, 1, sets[i + 1]);
  r(0, 96, W, H - 96, sets[5]);
  const rnd = seeded(theme.length * 77);
  if (theme !== 'rail') for (let i = 0; i < 40; i++) r(Math.floor(rnd() * W), Math.floor(rnd() * 60), 1, 1, rnd() > .7 ? '#ffd976' : '#b9b2d6');
  if (theme === 'market' || theme === 'roof') { r(200, 14, 12, 12, '#f4efe6'); r(198, 16, 16, 8, '#f4efe6'); r(204, 16, 4, 3, '#d8cfbf'); r(201, 21, 3, 2, '#d8cfbf'); }
  if (theme === 'rail') { r(40, 70, 26, 4, '#ffd976'); r(36, 74, 34, 8, '#f2a516'); r(44, 66, 18, 4, '#ffe9a0'); }
  return c;
}
function farFor(theme) {
  const c = cv(512, H), [, r] = pen(c), rnd = seeded(theme.length * 31 + 5);
  const col = { market: '#241f44', rail: '#3a2050', pier: '#15243e', night: '#1d1936', roof: '#15122a' }[theme];
  const lit = { market: '#f2a516', rail: '#ffd976', pier: '#5ae0ff', night: '#ff6a4a', roof: '#ffd976' }[theme];
  if (theme === 'pier') {
    r(0, 70, 512, 6, '#1a2e48'); for (let x = 0; x < 512; x += 3) r(x, 66 + Math.floor(rnd() * 4), 3, 6, '#1a2e48');
    r(0, 76, 512, 40, '#1d3a5a'); for (let i = 0; i < 70; i++) r(Math.floor(rnd() * 512), 78 + Math.floor(rnd() * 34), 4 + Math.floor(rnd() * 6), 1, '#3a6a8a');
    for (let x = 30; x < 512; x += 140) { r(x, 30, 3, 42, '#0e1a2c'); r(x - 20, 30, 50, 3, '#0e1a2c'); r(x + 26, 33, 1, 18, '#0e1a2c'); r(x + 24, 50, 5, 4, '#0e1a2c'); }
    return c;
  }
  const base = theme === 'roof' ? 120 : 110;
  let x = 0;
  while (x < 512) {
    const w = 18 + Math.floor(rnd() * 30), h = (theme === 'roof' ? 20 : 30) + Math.floor(rnd() * 50);
    r(x, base - h, w, h + 80, col);
    for (let wy = base - h + 4; wy < base - 4; wy += 6) for (let wx = x + 3; wx < x + w - 3; wx += 5) if (rnd() > .62) r(wx, wy, 2, 2, lit);
    if (rnd() > .7) r(x + Math.floor(w / 2), base - h - 8, 1, 8, col);
    x += w + Math.floor(rnd() * 4);
  }
  if (theme === 'roof') for (let i = 0; i < 160; i++) r(Math.floor(rnd() * 512), 120 + Math.floor(rnd() * 20), 1, 1, rnd() > .5 ? '#ffd976' : '#ff6a4a');
  return c;
}
function stageBG(n) {
  if (BG[n]) return BG[n];
  const S = STAGES[n], len = S.len, c = cv(len, H), [g, r] = pen(c), rnd = seeded(n * 1009 + 7);
  const floorY = 108;
  if (S.theme === 'market') {
    let x = 0;
    const faces = ['#6b3f22', '#8a5530', '#5a3a6e', '#3a4a6e', '#7a2a14'];
    while (x < len) {
      const w = 80 + Math.floor(rnd() * 50), f = faces[Math.floor(rnd() * faces.length)], top = 6 + Math.floor(rnd() * 16);
      r(x, top, w, floorY - top, f);
      for (let by = top + 5; by < 70; by += 4) { r(x, by, w, 1, 'rgba(11,10,22,.22)'); for (let bx = x + ((by >> 2) % 2) * 4; bx < x + w; bx += 8) r(bx, by - 3, 1, 3, 'rgba(11,10,22,.16)'); }
      r(x, top, w, 3, '#d8cfbf'); r(x, top + 3, w, 1, '#0b0a16'); for (let dx = x + 2; dx < x + w - 2; dx += 4) r(dx, top + 4, 2, 2, '#d8cfbf');
      r(x, top, 1, floorY - top, '#0b0a16'); r(x + w - 1, top, 1, floorY - top, '#0b0a16');
      for (let wy = top + 10; wy < 64; wy += 16) for (let wx = x + 8; wx < x + w - 10; wx += 16) { const on = rnd() > .45; r(wx, wy, 8, 10, '#0b0a16'); r(wx + 1, wy + 1, 6, 8, on ? '#f2a516' : '#2a2450'); if (on) r(wx + 1, wy + 1, 6, 2, '#ffd976'); r(wx + 4, wy + 1, 1, 8, '#0b0a16'); r(wx - 1, wy + 10, 10, 2, '#d8cfbf'); r(wx - 1, wy + 12, 10, 1, '#0b0a16');
        if (rnd() > .8) { r(wx, wy + 7, 8, 3, '#1d6e3a'); r(wx + 1, wy + 6, 2, 2, '#e0559e'); r(wx + 5, wy + 6, 2, 2, '#ffd976'); } }
      const aw = ['#e0412c', '#3fbf6a', '#5ae0ff', '#f2a516'][Math.floor(rnd() * 4)];
      for (let ax = x + 4; ax < x + w - 4; ax += 6) { r(ax, 72, 3, 8, aw); r(ax + 3, 72, 3, 8, '#f4efe6'); }
      r(x + 4, 80, w - 8, 2, '#0b0a16');
      r(x + 8, 84, w - 34, 22, '#ffd976'); r(x + 9, 85, w - 36, 20, '#f2a516');
      for (let gx = x + 12; gx < x + w - 30; gx += 7) r(gx, 98 - Math.floor(rnd() * 8), 5, 8 + Math.floor(rnd() * 6), ['#e0412c', '#3fbf6a', '#6b3f22', '#f4efe6'][Math.floor(rnd() * 4)]);
      r(x + w - 22, 84, 14, 24, '#2a1a12'); r(x + w - 20, 86, 10, 20, '#4a2e1c'); r(x + w - 12, 96, 2, 2, '#ffd976');
      r(x + 10, 60, 30, 9, '#0b0a16'); r(x + 11, 61, 28, 7, aw);
      for (let i = 0; i < 5; i++) r(x + 14 + i * 5, 63, 3, 3, '#f4efe6');
      x += w;
      const gap = 10 + Math.floor(rnd() * 12); r(x, top + 20, gap, floorY - top - 20, '#0b0a16'); r(x + 2, 40, gap - 4, 1, '#3a3466'); r(x + 2, 60, gap - 4, 1, '#3a3466'); x += gap;
    }
  } else if (S.theme === 'rail') {
    for (let x = 0; x < len; x += 4) { r(x, 46, 1, 62, '#3a3466'); }
    for (let x = 0; x < len; x += 90 + Math.floor(rnd() * 30)) {
      const col = ['#7a2a14', '#1d6e3a', '#2c4a6e', '#8a5530'][Math.floor(rnd() * 4)];
      r(x, 52, 80, 44, col); r(x, 52, 80, 2, '#d8cfbf'); r(x + 30, 58, 20, 36, '#0b0a16'); r(x + 31, 59, 18, 34, col);
      for (let rx = x + 4; rx < x + 80; rx += 8) { r(rx, 56, 1, 1, '#0b0a16'); r(rx, 92, 1, 1, '#0b0a16'); }
      r(x + 6, 96, 10, 6, '#0b0a16'); r(x + 62, 96, 10, 6, '#0b0a16');
      r(x + 6, 62, 18, 6, '#f4efe6'); r(x + 7, 63, 16, 4, col);
    }
    for (let x = 0; x < len; x++) { if ((x % 6) < 1) r(x, 40, 1, 68, '#5a5270'); if (((x + 40) % 12) === 0) for (let y = 40; y < 108; y += 12) { r(x, y, 6, 1, '#5a5270'); } }
    r(0, 40, len, 2, '#7c8798'); for (let x = 0; x < len; x += 64) { r(x, 36, 3, 72, '#454c58'); }
    r(0, 102, len, 6, '#2a1a12'); for (let x = 0; x < len; x += 8) r(x, 102, 5, 6, '#4a2e1c'); r(0, 103, len, 1, '#9aa6b8');
  } else if (S.theme === 'pier') {
    let x = 0;
    while (x < len) {
      if (rnd() > .45) {
        const w = 120, col = ['#2c4a6e', '#7a2a14', '#3fbf6a', '#f2a516'][Math.floor(rnd() * 4)];
        r(x, 40, w, 34, col); for (let rx = x; rx < x + w; rx += 4) r(rx, 40, 1, 34, 'rgba(0,0,0,.25)'); r(x, 40, w, 2, 'rgba(255,255,255,.25)');
        const col2 = ['#2c4a6e', '#8a5530', '#5a3a6e'][Math.floor(rnd() * 3)];
        r(x + 10, 74, w - 20, 34, col2); for (let rx = x + 10; rx < x + w - 10; rx += 4) r(rx, 74, 1, 34, 'rgba(0,0,0,.25)');
        r(x + 20, 82, 26, 10, '#f4efe6'); r(x + 22, 84, 22, 6, col2);
        x += w + 10;
      } else {
        for (let px = x; px < x + 80; px += 20) { r(px, 92, 3, 16, '#4a2e1c'); }
        r(x, 92, 80, 2, '#8a5530'); r(x, 99, 80, 2, '#8a5530');
        r(x + 30, 60, 2, 32, '#7c8798'); r(x + 26, 56, 10, 6, '#ffd976'); r(x + 28, 57, 6, 4, '#fff3c0');
        x += 80;
      }
    }
  } else if (S.theme === 'night') {
    for (let x = 0; x < len; x += 160) {
      for (let i = 0; i <= 160; i += 2) { const y = 12 + Math.round(Math.sin(i / 160 * Math.PI) * 14); r(x + i, y, 2, 1, '#454c58'); if (i % 16 === 8) { const lc = i % 32 === 8 ? '#e0412c' : '#f2a516'; r(x + i - 2, y + 1, 6, 7, lc); r(x + i - 1, y + 2, 4, 5, '#ffd976'); r(x + i, y + 8, 2, 2, '#0b0a16'); } }
    }
    let x = 0;
    while (x < len) {
      const w = 70 + Math.floor(rnd() * 30), c1 = ['#e0412c', '#5a3a6e', '#2c4a6e', '#1d6e3a'][Math.floor(rnd() * 4)];
      r(x + 4, 38, w - 8, 70, '#1b1734');
      for (let sx = x; sx < x + w; sx += 8) { r(sx, 50, 4, 12, c1); r(sx + 4, 50, 4, 12, '#f4efe6'); r(sx + 1, 62, 6, 2, c1); }
      r(x + 6, 64, 2, 40, '#6b3f22'); r(x + w - 8, 64, 2, 40, '#6b3f22');
      r(x + 8, 82, w - 16, 4, '#8a5530'); r(x + 8, 86, w - 16, 22, '#4a2e1c');
      for (let gx = x + 12; gx < x + w - 14; gx += 8) { const fc = ['#f2a516', '#e0412c', '#3fbf6a', '#ffd976', '#f4efe6'][Math.floor(rnd() * 5)]; r(gx, 76, 6, 6, fc); r(gx + 1, 75, 4, 1, fc); }
      r(x + 12, 66, w - 24, 8, 'rgba(255,217,118,.18)');
      r(x + 10, 40, 24, 8, '#0b0a16'); r(x + 11, 41, 22, 6, '#ff6ac8'); for (let i = 0; i < 4; i++) r(x + 13 + i * 5, 43, 3, 2, '#fff');
      x += w + 6;
    }
  } else if (S.theme === 'roof') {
    for (let x = 0; x < len; x += 260) {
      r(x + 30, 30, 34, 40, '#2a2450'); r(x + 28, 26, 38, 6, '#3a3466'); r(x + 34, 70, 3, 26, '#3a3466'); r(x + 58, 70, 3, 26, '#3a3466');
      for (let y = 34; y < 68; y += 6) r(x + 30, y, 34, 1, '#1d1936');
      r(x + 120, 20, 70, 36, '#0b0a16'); r(x + 122, 22, 66, 32, '#241f44');
      // neon crown sign: an original five-point crown outline
      const cx = x + 155, cy = 30, cc = (st => st)('#f2d23a');
      r(cx - 20, cy + 14, 40, 4, cc); r(cx - 20, cy, 3, 14, cc); r(cx + 17, cy, 3, 14, cc); r(cx - 1, cy - 2, 3, 16, cc);
      r(cx - 11, cy + 6, 3, 8, cc); r(cx + 9, cy + 6, 3, 8, cc); r(cx - 21, cy - 2, 5, 3, '#ff6ac8'); r(cx + 16, cy - 2, 5, 3, '#ff6ac8'); r(cx - 2, cy - 5, 5, 3, '#ff6ac8');
      r(x + 220, 80, 26, 18, '#7c8798'); r(x + 222, 82, 22, 14, '#454c58'); for (let i = 0; i < 4; i++) r(x + 224 + i * 5, 84, 3, 10, '#2a303a');
    }
    r(0, 96, len, 12, '#454c58'); r(0, 96, len, 2, '#9aa6b8'); for (let x = 0; x < len; x += 16) r(x, 98, 1, 10, '#2a303a');
  }
  // ground band
  const fl = {
    market: ['#9aa6b8', '#7c8798', '#2a2830', '#36343e'], rail: ['#6a6070', '#5a5260', '#3a3440', '#4a4450'],
    pier: ['#8a5530', '#6b3f22', '#5a3a22', '#6b4a30'], night: ['#5a3a6e', '#4a3060', '#2a1e3a', '#352648'], roof: ['#7c8798', '#6a7484', '#4a525c', '#565e6a']
  }[S.theme];
  r(0, floorY, len, H - floorY, fl[3]);
  if (S.theme === 'market') {
    r(0, floorY, len, 20, fl[0]); for (let x = 0; x < len; x += 16) r(x, floorY, 1, 20, fl[1]); r(0, floorY + 10, len, 1, fl[1]);
    r(0, floorY + 20, len, 3, '#d8cfbf'); r(0, floorY + 23, len, 2, '#4a525c');
    r(0, floorY + 25, len, H, fl[2]); for (let x = 0; x < len; x += 40) r(x, 158, 20, 2, '#d8cfbf');
    for (let i = 0; i < len / 3; i++) r(Math.floor(rnd() * len), floorY + 26 + Math.floor(rnd() * 58), 1, 1, fl[3]);
  } else if (S.theme === 'rail') {
    for (let i = 0; i < len * 0.8; i++) r(Math.floor(rnd() * len), floorY + Math.floor(rnd() * 84), 1, 1, rnd() > .5 ? fl[0] : fl[2]);
    for (let x = 0; x < len; x += 10) r(x, 140, 6, 22, '#4a2e1c');
    r(0, 143, len, 2, '#c8d2de'); r(0, 145, len, 1, '#454c58'); r(0, 156, len, 2, '#c8d2de'); r(0, 158, len, 1, '#454c58');
  } else if (S.theme === 'pier') {
    for (let y = floorY; y < H; y += 6) { r(0, y, len, 1, fl[2]); }
    for (let y = floorY; y < H; y += 6) for (let x = (y % 12 ? 0 : 20); x < len; x += 40) { r(x, y, 1, 6, fl[2]); r(x + 3, y + 3, 1, 1, '#2a1a12'); }
    r(0, floorY, len, 2, fl[0]);
  } else if (S.theme === 'night') {
    for (let y = floorY; y < H; y += 12) for (let x = ((y / 12) % 2) * 12; x < len; x += 24) r(x, y, 12, 12, fl[1]);
    for (let i = 0; i < len / 2; i++) r(Math.floor(rnd() * len), floorY + Math.floor(rnd() * 84), 1, 1, '#ff6a4a33');
  } else if (S.theme === 'roof') {
    for (let x = 0; x < len; x += 48) r(x, floorY, 1, 84, fl[2]);
    for (let y = floorY + 20; y < H; y += 28) r(0, y, len, 1, fl[2]);
    for (let x = 60; x < len; x += 210) { r(x, floorY + 2, 16, 6, '#454c58'); r(x + 2, floorY, 12, 2, '#6a7484'); }
  }
  r(0, floorY, len, 1, '#0b0a16');
  if (S.theme !== 'pier') for (let lx = 120; lx < len; lx += 240) {
    const pole = S.theme === 'roof' ? '#454c58' : '#2a2450';
    r(lx - 1, 50, 4, 60, '#0b0a16'); r(lx, 50, 2, 60, pole); r(lx - 4, 108, 10, 3, '#0b0a16');
    r(lx - 6, 44, 14, 8, '#0b0a16'); r(lx - 5, 45, 12, 6, '#ffd976'); r(lx - 4, 46, 4, 2, '#fff3c0');
    g.fillStyle = 'rgba(255,217,118,.10)'; g.beginPath(); g.moveTo(lx - 5, 51); g.lineTo(lx + 7, 51); g.lineTo(lx + 22, 108); g.lineTo(lx - 20, 108); g.fill();
    if (S.theme === 'market' || S.theme === 'night') { const px = lx + 60; r(px, 98, 16, 10, '#0b0a16'); r(px + 1, 99, 14, 8, '#8a5530'); r(px + 1, 99, 14, 2, '#b0743e'); for (let i = 0; i < 4; i++) { r(px + 1 + i * 4, 92 - (i % 2) * 3, 3, 7 + (i % 2) * 3, '#3fbf6a'); r(px + 2 + i * 4, 91 - (i % 2) * 3, 2, 2, ['#ff6ac8', '#ffd976', '#e0412c', '#f4efe6'][i]); } }
  }
  BG[n] = { near: c, sky: skyFor(S.theme), far: farFor(S.theme) };
  return BG[n];
}

/* ---------- sound (WebAudio, synthesized) ---------- */
function Sound() {
  let ac = null; const api = { muted: false };
  api.wake = () => { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; } };
  function tone(f, dur, type, vol, slide, when) {
    if (!ac || api.muted) return; const t = ac.currentTime + (when || 0);
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'square';
    o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + dur);
    g.gain.setValueAtTime(vol || .06, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, vol, f0, f1) {
    if (!ac || api.muted) return; const t = ac.currentTime;
    const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), bq = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf;
    bq.type = 'lowpass'; bq.frequency.setValueAtTime(f0, t); bq.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(bq).connect(g).connect(ac.destination); s.start(t);
  }
  const seq = (notes, step, type, vol) => notes.forEach((f, i) => f && tone(f, step * .95, type, vol, 0, i * step));
  api.swish = () => noise(.06, .06, 3000, 900);
  api.hit = () => { noise(.08, .22, 1800, 200); tone(180, .06, 'square', .05, -80); };
  api.kick = () => { noise(.1, .26, 1200, 120); tone(130, .08, 'triangle', .12, -60); };
  api.clang = () => { tone(1400, .12, 'square', .04, -600); noise(.08, .14, 4000, 800); };
  api.thud = () => { noise(.2, .3, 600, 60); tone(70, .16, 'sine', .14, -30); };
  api.jump = () => tone(260, .1, 'square', .035, 320);
  api.coin = () => seq([988, 1319], .05, 'square', .045);
  api.eat = () => seq([523, 659, 784, 1047], .06, 'triangle', .07);
  api.lift = () => tone(220, .08, 'triangle', .07, 120);
  api.toss = () => noise(.12, .1, 2600, 600);
  api.smash = () => { noise(.3, .3, 2400, 200); tone(90, .2, 'sawtooth', .05, -40); };
  api.go = () => seq([784, 0, 784, 1047], .07, 'square', .05);
  api.stage = () => seq([392, 523, 659, 0, 587, 0, 784, 0, 659, 784, 1047], .09, 'square', .05);
  api.boss = () => seq([196, 0, 196, 0, 233, 0, 196, 0, 175, 165], .1, 'sawtooth', .05);
  api.clear = () => seq([523, 659, 784, 1047, 0, 784, 1047, 1319], .08, 'square', .05);
  api.buy = () => seq([659, 988], .06, 'square', .05);
  api.over = () => seq([523, 466, 392, 349, 294, 262], .18, 'triangle', .09);
  api.ko = () => { noise(.35, .3, 900, 60); seq([392, 330, 262], .08, 'triangle', .08); };
  api.close = () => { try { ac && ac.close(); } catch (e) {} ac = null; };
  return api;
}

/* ---------- world ---------- */
function makeFighter(o) {
  return Object.assign({ x: 0, y: 150, z: 0, vx: 0, vy: 0, vz: 0, face: 1, state: 'idle', t: 0, hp: 40, maxHp: 40, inv: 0, flash: 0,
    held: null, combo: 0, comboT: 0, atk: null, hits: 0, hitsT: 0, airUsed: false, scale: 1, walkT: 0, gone: false, lastBy: -1 }, o);
}
function heroStats(pl) { return { maxHp: 60 + pl.stats.tough * 15 }; }
function newState() {
  return { stage: 0, cam: 0, lock: 0, wave: -1, waveQ: [], waveLive: false, fighters: [], items: [], fx: [], pops: [], players: [], twoP: false,
    frame: 0, hitstop: 0, shake: 0, goT: 0, cleared: false, boss: null, clearT: 0, lostT: 0, lastFoe: null };
}
function posedState() {
  const st = newState();
  st.players = [{ pal: 'juno' }, { pal: 'rook' }];
  const a = makeFighter({ team: 'p', pi: 0, pal: 'juno', x: 92, y: 158, face: 1, state: 'atk', t: 6, atk: { kind: 'jab', hit: new Set() } });
  const b = makeFighter({ team: 'p', pi: 1, pal: 'rook', x: 54, y: 136, face: 1, state: 'jump', z: 14 });
  b.atk = { kind: 'jkick', hit: new Set() };
  const e1 = makeFighter({ team: 'e', pal: 'rat', x: 110, y: 160, face: -1, state: 'hurt', t: 4 });
  const e2 = makeFighter({ team: 'e', pal: 'dog', x: 178, y: 146, face: -1, scale: 1.18, state: 'walk', walkT: 7 });
  const e3 = makeFighter({ team: 'e', pal: 'rat', x: 150, y: 128, face: -1, state: 'down' });
  e2.held = { type: 'crate' };
  st.fighters.push(e3, b, e2, a, e1);
  st.items.push({ type: 'pipe', x: 214, y: 172, z: 0, vx: 0, vz: 0, fly: false }, { type: 'coin', x: 140, y: 140, z: 0, vx: 0, vz: 0, fly: false });
  st.fx.push({ kind: 'spark', x: 108, y: 136, t: 2 });
  st.frame = 10;
  return st;
}

function poseOf(f, frame) {
  const s = f.state, lift = f.held && f.held.type !== 'pipe';
  const walkLegs = ['walk0', 'stand', 'walk1', 'stand'][Math.floor(f.walkT / 7) % 4];
  if (s === 'down' || s === 'dead' || (s === 'fall' && f.vz < 0)) return 'down';
  if (s === 'fall') return 'tuck:hurt';
  if (s === 'hurt') return 'stand:hurt';
  if (s === 'rise' || s === 'pick') return 'tuck:guard';
  if (s === 'jump') { if (f.atk && f.atk.kind === 'jkick') return 'jk:guard'; return lift ? 'tuck:up' : 'tuck:guard'; }
  if (s === 'land') return 'tuck:guard';
  if (s === 'atk' && f.atk) {
    const A = ATK[f.atk.kind];
    if (A.legs) return f.t >= A.on - 2 && f.t < A.off + 3 ? 'kick:guard' : 'stand:guard';
    return 'stand:' + (f.t < A.on ? A.pose[0] : f.t < A.off + 4 ? A.pose[1] : 'guard');
  }
  if (s === 'walk') return (lift ? walkLegs + ':up' : walkLegs + ':guard');
  return lift ? 'stand:up' : 'stand:guard';
}

function render(g, st) {
  const S = STAGES[st.stage], B = stageBG(st.stage), cam = Math.round(st.cam);
  g.imageSmoothingEnabled = false;
  g.setTransform(1, 0, 0, 1, 0, 0);
  const sh = st.shake > 0 ? (st.frame % 2 ? 2 : -2) : 0;
  g.drawImage(B.sky, 0, 0);
  const fx = Math.floor(cam * .35) % 512;
  g.drawImage(B.far, -fx, 0); g.drawImage(B.far, 512 - fx, 0);
  g.translate(0, sh);
  g.drawImage(B.near, cam, 0, W, H, 0, 0, W, H);
  const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  // shadows
  g.fillStyle = 'rgba(11,10,22,.45)';
  for (const f of st.fighters) { if (f.gone) continue; const w = Math.round(14 * f.scale - Math.min(6, f.z / 6)); g.fillRect(Math.round(f.x - cam - w / 2), Math.round(f.y - 1), w, 3); }
  for (const it of st.items) if (it.z > 2) g.fillRect(Math.round(it.x - cam - 4), Math.round(it.y - 1), 8, 2);
  // depth-sorted draw list
  const list = [];
  for (const f of st.fighters) if (!f.gone) list.push(f);
  for (const it of st.items) list.push(it);
  list.sort((a, b) => a.y - b.y);
  for (const o of list) {
    if (o.type) {
      const s = itemSprite(o.type);
      if (o.type === 'coin' && (st.frame >> 3) % 2) { r(Math.round(o.x - cam - 1), Math.round(o.y - o.z - 6), 2, 6, '#f2a516'); continue; }
      if (o.t !== undefined && o.t < 90 && (st.frame >> 2) % 2) continue;
      g.drawImage(s, Math.round(o.x - cam - s.width / 2), Math.round(o.y - o.z - s.height));
      continue;
    }
    const f = o;
    if ((f.inv > 0 && f.state !== 'down' && (st.frame >> 2) % 2) || (f.state === 'dead' && (st.frame >> 2) % 2)) continue;
    const pipe = f.held && f.held.type === 'pipe';
    const spr = sprite(f.pal, poseOf(f, st.frame), pipe, f.flash > 0);
    const sx = Math.round(f.x - cam), sy = Math.round(f.y - f.z);
    g.save(); g.translate(sx, sy); g.scale(f.face * f.scale, f.scale); g.drawImage(spr, -24, -46); g.restore();
    if (f.held && !pipe) {
      const is = itemSprite(f.held.type), up = f.state === 'atk' && f.t > 3;
      if (!up) g.drawImage(is, Math.round(sx - is.width / 2 - f.face), Math.round(sy - 40 * f.scale - is.height));
    }
    if (f.team === 'p' && st.twoP && f.state !== 'dead') {
      const col = f.pi ? '#3fbf6a' : '#f2a516', top = Math.round(sy - 46 * f.scale - (f.held && f.held.type !== 'pipe' ? 14 : 0));
      text(g, f.pi ? '2' : '1', sx - 1, top - 7, '#0b0a16'); text(g, f.pi ? '2' : '1', sx - 2, top - 8, col);
      r(sx - 1, top - 2, 3, 1, col); r(sx, top - 1, 1, 1, col);
    }
  }
  // effects
  for (const e of st.fx) {
    const x = Math.round(e.x - cam), y = Math.round(e.y);
    if (e.kind === 'spark') {
      const k = e.t < 3 ? 6 : e.t < 6 ? 9 : 4, col = e.t < 4 ? '#ffffff' : '#ffd976';
      r(x - k, y, k * 2 + 1, 1, col); r(x, y - k, 1, k * 2 + 1, col); r(x - 2, y - 2, 5, 5, e.t < 4 ? '#ffd976' : '#f2a516');
      if (e.t < 6) { r(x - k + 2, y - k + 2, 2, 2, col); r(x + k - 3, y - k + 2, 2, 2, col); r(x - k + 2, y + k - 3, 2, 2, col); r(x + k - 3, y + k - 3, 2, 2, col); }
    } else if (e.kind === 'dust') {
      const k = 2 + e.t / 3; g.fillStyle = 'rgba(216,207,191,' + (1 - e.t / 18).toFixed(2) + ')';
      g.fillRect(x - k * 3, y - k, k * 2, k); g.fillRect(x + k, y - k, k * 2, k);
    } else if (e.kind === 'chip') {
      r(Math.round(e.x - cam), Math.round(e.y - e.z), 2, 2, e.col);
    }
  }
  for (const p of st.pops) { const y = Math.round(p.y - (40 - p.t) / 3); text(g, p.s, Math.round(p.x - cam - p.s.length * 2) + 1, y + 1, '#0b0a16'); text(g, p.s, Math.round(p.x - cam - p.s.length * 2), y, p.col); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (st.goT > 0 && (st.frame >> 4) % 2) {
    text(g, 'GO', 206, 70, '#0b0a16', 3); text(g, 'GO', 204, 68, '#f2a516', 3);
    for (let i = 0; i < 6; i++) r(232 + i, 70 + i, 1, 13 - i * 2, '#f2a516');
  }
}

/* ---------- styles for the game shell ---------- */
const CSS = `
.ak{--ak-ink:#f4efe6;--ak-dim:#b9b2d6;--ak-panel:#1d1936;--ak-edge:#3a3466;display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:20px;align-items:start;color:var(--ak-ink);font:15px/1.5 "Chakra Petch",system-ui,sans-serif}
.ak *{box-sizing:border-box;min-width:0}
.ak-cab{background:linear-gradient(#2a2450,#1d1936);border:2px solid var(--ak-edge);border-radius:18px;padding:14px;box-shadow:inset 0 2px 0 rgba(255,255,255,.08)}
.ak-screen{position:relative;width:100%;max-width:min(860px,calc((100svh - 170px) * 4 / 3));min-width:240px;aspect-ratio:4/3;margin-inline:auto;background:#000;border-radius:6px;outline:4px solid #0b0a16;overflow:hidden}
.ak-screen canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;display:block}
.ak-ov{position:absolute;inset:0;display:grid;place-items:center;padding:4%;text-align:center;background:radial-gradient(circle at 50% 45%,rgba(14,12,30,.66),rgba(14,12,30,.9));overflow:auto}
.ak-ov[hidden],.ak-banner[hidden]{display:none!important}
.ak-ov .px,.ak-banner{font-family:"Press Start 2P",monospace;line-height:1.4}
.ak-banner{position:absolute;left:0;right:0;top:12%;text-align:center;pointer-events:none;font-size:clamp(11px,2.6vw,18px);color:#fff;text-shadow:3px 3px 0 #0b0a16}
.ak-banner small{display:block;margin-top:.6em;font-size:.65em;color:#f2a516}
.ak-logo{font-size:clamp(20px,5.6vw,40px);color:#e0412c;text-shadow:3px 3px 0 #f2a516,6px 6px 0 #0b0a16;margin:0 0 .4em;letter-spacing:-.02em}
.ak-big{font-size:clamp(14px,3.4vw,22px);margin:0 0 .6em;color:#fff}
.ak-sub{color:var(--ak-dim);margin:0 0 1em;font-size:15px}
.ak-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.ak-btn{font:12px "Press Start 2P",monospace;min-height:44px;padding:12px 16px;border-radius:10px;border:2px solid #0b0a16;background:#f2a516;color:#1b1206;cursor:pointer;box-shadow:0 4px 0 #7a4a06}
.ak-btn.alt{background:#3fbf6a;box-shadow:0 4px 0 #1d6e3a;color:#06170c}
.ak-btn.ghost{background:#2a2450;color:#f4efe6;box-shadow:0 4px 0 #0b0a16;border-color:#3a3466}
.ak-btn:hover{filter:brightness(1.08)}.ak-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #0b0a16}
.ak-btn:disabled{opacity:.4;cursor:not-allowed;filter:none}
.ak-btn:focus-visible{outline:3px solid #5ae0ff;outline-offset:2px}
.ak-keys{margin-top:1.1em;font-size:13px;color:var(--ak-dim)}
.ak-keys kbd{font:11px "Press Start 2P",monospace;background:#2a2450;border:1px solid #4a4380;border-radius:4px;padding:2px 5px;color:#fff}
.ak-shop{display:grid;grid-template-columns:repeat(var(--cols,1),minmax(0,1fr));gap:12px;margin:0 auto 1em;max-width:620px;text-align:left}
.ak-shop section{background:rgba(29,25,54,.92);border:2px solid var(--ak-edge);border-radius:12px;padding:10px}
.ak-shop h4{margin:0 0 6px;font:11px "Press Start 2P",monospace;display:flex;justify-content:space-between;gap:8px}
.ak-shop h4 b{color:#ffd976;font-weight:400}
.ak-shop button{display:grid;grid-template-columns:1fr auto;gap:0 8px;width:100%;text-align:left;background:#2a2450;border:1px solid #4a4380;border-radius:8px;color:#f4efe6;padding:6px 8px;margin-top:5px;font:13px/1.3 "Chakra Petch",sans-serif;cursor:pointer;min-height:40px}
.ak-shop button span{color:var(--ak-dim);font-size:12px}
.ak-shop button em{grid-row:1/3;grid-column:2;align-self:center;font:10px "Press Start 2P",monospace;font-style:normal;color:#ffd976}
.ak-shop button:hover:not(:disabled){border-color:#f2a516}
.ak-shop button:disabled{opacity:.42;cursor:not-allowed}
.ak-hud{background:var(--ak-panel);border:2px solid var(--ak-edge);border-radius:14px;padding:14px;display:grid;gap:14px}
.ak-hud h3{margin:0;font:11px "Press Start 2P",monospace;color:var(--ak-dim);font-weight:400}
.ak-stage b{display:block;font:20px "Press Start 2P",monospace;color:#f2a516;margin-top:6px}
.ak-stage span{color:var(--ak-dim);font-size:14px}
.ak-pl{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:center}
.ak-pl .tag{font:11px "Press Start 2P",monospace;padding:5px 6px;border-radius:5px;color:#140d02;background:#f2a516}
.ak-pl.p2 .tag{background:#3fbf6a}
.ak-pl .sc{font:13px "Press Start 2P",monospace;text-align:right;font-variant-numeric:tabular-nums}
.ak-bar{grid-column:1/-1;height:10px;background:#0b0a16;border:1px solid #4a4380;border-radius:3px;overflow:hidden}
.ak-bar i{display:block;height:100%;width:100%;background:#3fbf6a;transition:width .12s}
.ak-bar.low i{background:#e0412c}.ak-bar.foe i{background:#e0559e}
.ak-pl .meta{grid-column:1/-1;color:var(--ak-dim);font-size:14px;display:flex;justify-content:space-between;gap:8px}
.ak-pl .meta b{color:#ffd976;font-weight:500}
.ak-pl .lv{grid-column:1/-1;font-size:12px;color:var(--ak-dim);letter-spacing:.02em}
.ak-pl.off{opacity:.4}
.ak-foe span{display:block;margin:4px 0;color:var(--ak-ink)}
.ak-row{display:flex;gap:8px;flex-wrap:wrap}
.ak-row .ak-btn{font-size:10px;min-height:40px;padding:10px 12px;flex:1}
.ak-status{min-height:1.5em;color:#5ae0ff;font-size:14px}
.ak-pad{display:none;grid-column:1/-1;justify-content:space-between;align-items:center;gap:16px;padding:6px 4px;user-select:none;-webkit-user-select:none;touch-action:none}
.ak-stick{position:relative;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle,#2a2450 0 40%,#1d1936 41%);border:2px solid #3a3466;touch-action:none}
.ak-stick i{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:#4a4380;border:2px solid #0b0a16;box-shadow:0 4px 0 #0b0a16}
.ak-tb{display:grid;grid-template-columns:repeat(2,72px);gap:10px;align-items:center}
.ak-tb button{width:72px;height:72px;border-radius:50%;border:2px solid #0b0a16;font:10px "Press Start 2P",monospace;color:#fff;touch-action:none;background:#e0412c;box-shadow:0 5px 0 #7a160c}
.ak-tb button[data-b="kick"]{background:#2c78d8;box-shadow:0 5px 0 #143e7a}
.ak-tb button[data-b="jump"]{grid-column:1/-1;justify-self:center;background:#3fbf6a;box-shadow:0 5px 0 #1d6e3a;height:56px;width:110px;border-radius:28px}
.ak-tb button.on{transform:translateY(4px);box-shadow:0 1px 0 #0b0a16}
@media (max-width:760px){.ak{grid-template-columns:minmax(0,1fr);gap:12px}.ak-cab{padding:8px;border-radius:14px}
 .ak-screen{max-width:100%}.ak-ov{padding:3%}.ak-sub{font-size:13px;margin-bottom:.6em}.ak-keys{display:none}
 .ak-pad{order:2}.ak-hud{order:3;grid-template-columns:repeat(2,minmax(0,1fr));padding:10px;gap:10px}.ak-hud .wide{grid-column:1/-1}}
@media (pointer:coarse),(max-width:760px){.ak-pad{display:flex}}
`;

/* ---------- the game ---------- */
function mount(host, opts) {
  opts = opts || {};
  if (!document.getElementById('ak-style')) { const s = document.createElement('style'); s.id = 'ak-style'; s.textContent = CSS; document.head.appendChild(s); }
  host.innerHTML = `
  <div class="ak">
    <div class="ak-cab"><div class="ak-screen">
      <canvas width="${W}" height="${H}" aria-label="Alley Kings street"></canvas>
      <div class="ak-banner" hidden></div>
      <div class="ak-ov"></div>
    </div></div>
    <aside class="ak-hud" aria-live="polite">
      <div class="ak-stage"><h3>Block</h3><b data-k="stage">1</b><span data-k="sname"></span></div>
      <div class="ak-pl p1"><span class="tag">P1</span><span class="sc" data-k="s0">0</span><div class="ak-bar"><i data-k="h0"></i></div><div class="meta"><span data-k="l0"></span><b data-k="c0"></b></div><div class="lv" data-k="v0"></div></div>
      <div class="ak-pl p2 off"><span class="tag">P2</span><span class="sc" data-k="s1">0</span><div class="ak-bar"><i data-k="h1"></i></div><div class="meta"><span data-k="l1"></span><b data-k="c1"></b></div><div class="lv" data-k="v1"></div></div>
      <div class="wide ak-foe"><h3>Foe</h3><span data-k="fname">–</span><div class="ak-bar foe"><i data-k="fhp" style="width:0"></i></div></div>
      <div class="wide"><h3>High score</h3><div class="ak-status"><span data-k="hi">0</span></div><div class="ak-status" data-k="msg"></div></div>
      <div class="ak-row wide"><button class="ak-btn ghost" data-a="pause">Pause</button><button class="ak-btn ghost" data-a="mute">Sound on</button></div>
    </aside>
    <div class="ak-pad">
      <div class="ak-stick" aria-label="Move"><i></i></div>
      <div class="ak-tb"><button data-b="punch" aria-label="Punch">PUNCH</button><button data-b="kick" aria-label="Kick">KICK</button><button data-b="jump" aria-label="Jump">JUMP</button></div>
    </div>
  </div>`;
  const cvs = host.querySelector('canvas'), g = cvs.getContext('2d'), ov = host.querySelector('.ak-ov'), banner = host.querySelector('.ak-banner');
  const K = {}; host.querySelectorAll('[data-k]').forEach(el => K[el.dataset.k] = el);
  const snd = Sound();
  let st = posedState(), mode = 'title', modeT = 0, paused = false, raf = 0, last = 0, acc = 0, hudKey = '', bannerT = 0;
  let hi = 0; try { hi = +localStorage.getItem('alleyKingsHi') || 0; } catch (e) {}
  const rng = Math.random, rint = (a, b) => a + Math.floor(rng() * (b - a + 1));

  /* input */
  const mkHeld = () => ({ l: 0, r: 0, u: 0, d: 0, tl: 0, tr: 0, tu: 0, td: 0, punch: 0, kick: 0, jump: 0 });
  const held = [mkHeld(), mkHeld()];
  const KEYS = {
    KeyW: [0, 'u'], KeyA: [0, 'l'], KeyS: [0, 'd'], KeyD: [0, 'r'],
    KeyJ: [0, 'punch'], KeyC: [0, 'punch'], KeyZ: [0, 'punch'], KeyK: [0, 'kick'], KeyV: [0, 'kick'], KeyX: [0, 'kick'], KeyL: [0, 'jump'], Space: [0, 'jump'], KeyB: [0, 'jump'],
    ArrowUp: [1, 'u'], ArrowLeft: [1, 'l'], ArrowDown: [1, 'd'], ArrowRight: [1, 'r'],
    Period: [1, 'punch'], Numpad1: [1, 'punch'], Slash: [1, 'kick'], Numpad2: [1, 'kick'], ShiftRight: [1, 'jump'], Numpad3: [1, 'jump'], Quote: [1, 'jump']
  };
  function press(p, a, down) {
    const h = held[p];
    if (a === 'punch' || a === 'kick' || a === 'jump') { if (down) h[a] = 1; return; }
    h[a] = down ? 1 : 0;
  }
  function onKey(e) {
    if (!host.isConnected || host.offsetParent === null) return;
    const down = e.type === 'keydown';
    if (down && (e.code === 'KeyP' || e.code === 'Escape')) { if (mode === 'play') { togglePause(); e.preventDefault(); } return; }
    if (mode === 'shop') return;
    if (down && mode === 'title' && !e.repeat) {
      if (e.code === 'Digit1' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); start(false); return; }
      if (e.code === 'Digit2') { e.preventDefault(); start(true); return; }
    }
    if (down && (mode === 'over' || mode === 'win') && modeT > 60 && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); if (mode === 'over') cont(); else start(st.twoP); return; }
    const m = KEYS[e.code]; if (!m) return;
    e.preventDefault();
    if (e.repeat) return;
    let p = m[0]; if (p === 1 && !st.twoP) p = 0;
    press(p, m[1], down);
  }
  window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
  // touch: analog stick for movement, buttons for actions (player one)
  const stick = host.querySelector('.ak-stick'), knob = stick.querySelector('i');
  let stickId = null;
  function stickAt(e) {
    const b = stick.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2), m = Math.hypot(dx, dy), lim = b.width * .32;
    const k = m > lim ? lim / m : 1; knob.style.transform = `translate(${dx * k}px,${dy * k}px)`;
    const h = held[0], dead = b.width * .12;
    h.tl = dx < -dead ? 1 : 0; h.tr = dx > dead ? 1 : 0; h.tu = dy < -dead ? 1 : 0; h.td = dy > dead ? 1 : 0;
  }
  function stickOff() { stickId = null; knob.style.transform = ''; const h = held[0]; h.tl = h.tr = h.tu = h.td = 0; }
  stick.addEventListener('pointerdown', e => { e.preventDefault(); snd.wake(); stickId = e.pointerId; try { stick.setPointerCapture(e.pointerId); } catch (_) {} stickAt(e); });
  stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) stickAt(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => stick.addEventListener(ev, e => { if (e.pointerId === stickId) stickOff(); }));
  host.querySelectorAll('.ak-tb button').forEach(b => {
    b.addEventListener('pointerdown', e => { e.preventDefault(); snd.wake(); b.classList.add('on'); if (mode === 'over' && modeT > 60) cont(); else if (mode === 'win' && modeT > 60) start(st.twoP); else press(0, b.dataset.b, true); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, () => b.classList.remove('on')));
  });
  host.querySelector('[data-a="pause"]').addEventListener('click', () => { if (mode === 'play') togglePause(); });
  const muteBtn = host.querySelector('[data-a="mute"]');
  muteBtn.addEventListener('click', () => { snd.muted = !snd.muted; muteBtn.textContent = snd.muted ? 'Sound off' : 'Sound on'; });
  ov.addEventListener('click', e => {
    const b = e.target.closest('[data-go]'); if (!b || b.disabled) return; snd.wake();
    const go = b.dataset.go;
    if (go === '1' || go === '2') start(go === '2');
    else if (go === 'resume') togglePause();
    else if (go === 'title') toTitle();
    else if (go === 'next') leaveShop();
    else if (go === 'cont') cont();
    else if (go === 'again') start(st.twoP);
    else if (go.startsWith('buy:')) { const [, p, k] = go.split(':'); buy(+p, k); }
  });
  function onVis() { if (document.hidden && mode === 'play' && !paused) togglePause(); }
  document.addEventListener('visibilitychange', onVis);

  /* overlays */
  const KEYHELP = `<div class="ak-keys"><kbd>WASD</kbd> move · <kbd>J</kbd> punch · <kbd>K</kbd> kick · <kbd>L</kbd>/<kbd>Space</kbd> jump<br>
    Player two: <kbd>Arrows</kbd> · <kbd>.</kbd> punch · <kbd>/</kbd> kick · <kbd>Shift</kbd> jump<br>Punch near an item to grab it, kick to throw · <kbd>P</kbd> pause</div>`;
  function show(html) { ov.innerHTML = html; ov.hidden = !html; }
  function flashBanner(html, t) { banner.innerHTML = html; banner.hidden = false; bannerT = t || 120; }
  function toTitle() {
    mode = 'title'; st = posedState(); paused = false; banner.hidden = true;
    show(`<div><h2 class="px ak-logo">ALLEY<br>KINGS</h2>
      <p class="ak-sub">Five gangs run Lanternport. Take the streets back, block by block.</p>
      <div class="ak-btns"><button class="ak-btn" data-go="1">1 Player</button><button class="ak-btn alt" data-go="2">2 Players</button></div>${KEYHELP}</div>`);
  }
  function newPlayer(i) {
    return { pal: i ? 'rook' : 'juno', name: i ? 'Rook' : 'Juno', score: 0, lives: 3, cash: 0, stats: { pow: 0, kick: 0, tough: 0, spd: 0 }, f: null, respawn: 0, out: false };
  }
  function start(two) {
    snd.wake();
    st = newState(); st.twoP = two;
    st.players = [0, 1].slice(0, two ? 2 : 1).map(newPlayer);
    held.forEach(h => Object.assign(h, mkHeld()));
    beginStage(0);
  }
  function spawnHero(i, drop) {
    const pl = st.players[i], hs = heroStats(pl);
    const f = makeFighter({ team: 'p', pi: i, pal: pl.pal, x: st.cam + 40 + i * 22, y: 140 + i * 22, hp: hs.maxHp, maxHp: hs.maxHp, inv: drop ? 120 : 0 });
    if (drop) { f.z = 90; f.state = 'jump'; f.airUsed = true; }
    pl.f = f; st.fighters.push(f);
  }
  function beginStage(n) {
    st.stage = n; st.cam = 0; st.lock = 0; st.wave = -1; st.waveQ = []; st.waveLive = false; st.fighters = []; st.items = []; st.fx = []; st.pops = [];
    st.goT = 0; st.cleared = false; st.boss = null; st.clearT = 0; st.lostT = 0; st.lastFoe = null;
    stageBG(n);
    STAGES[n].items.forEach(([type, x, y]) => st.items.push({ type, x, y, z: 0, vx: 0, vz: 0, fly: false }));
    st.players.forEach((pl, i) => { if (!pl.out) { spawnHero(i, false); pl.f.hp = pl.keepHp ? Math.min(pl.f.maxHp, pl.keepHp) : pl.f.maxHp; } });
    mode = 'intro'; modeT = 0; paused = false;
    show(`<div><p class="px ak-big">BLOCK ${n + 1}</p><p class="ak-sub">${STAGES[n].name} · ${STAGES[n].gang} turf</p></div>`);
    snd.stage();
  }
  function togglePause() {
    paused = !paused;
    show(paused ? `<div><p class="px ak-big">PAUSED</p><div class="ak-btns"><button class="ak-btn" data-go="resume">Resume</button><button class="ak-btn ghost" data-go="title">Quit</button></div>${KEYHELP}</div>` : '');
  }
  function shopHTML() {
    const cols = st.players.length;
    const col = (pl, i) => {
      const live = !pl.out || pl.lives > 0;
      const rows = SHOP.map(it => {
        const lv = it.max ? pl.stats[it.k] : 0, maxed = it.max && lv >= it.max, cost = it.cost(lv);
        const full = it.k === 'heal' && pl.f && pl.f.hp >= pl.f.maxHp;
        const dis = maxed || full || pl.cash < cost || !live;
        const lvl = it.max ? ` · ${'■'.repeat(lv)}${'□'.repeat(it.max - lv)}` : '';
        return `<button data-go="buy:${i}:${it.k}" ${dis ? 'disabled' : ''}>${it.name}<span>${it.desc}${lvl}</span><em>${maxed ? 'MAX' : '$' + cost}</em></button>`;
      }).join('');
      return `<section><h4><span style="color:${i ? '#3fbf6a' : '#f2a516'}">${pl.name}</span><b>$${pl.cash}</b></h4>${rows}</section>`;
    };
    return `<div style="width:100%"><p class="px ak-big">CORNER SHOP</p><p class="ak-sub">Spend what you picked up before the next block.</p>
      <div class="ak-shop" style="--cols:${cols}">${st.players.map(col).join('')}</div>
      <div class="ak-btns"><button class="ak-btn" data-go="next">Next block ▶</button></div></div>`;
  }
  function openShop() {
    mode = 'shop'; modeT = 0; banner.hidden = true;
    show(shopHTML());
    const nb = ov.querySelector('[data-go="next"]'); if (nb) try { nb.focus({ preventScroll: true }); } catch (e) {}
  }
  function buy(i, k) {
    const pl = st.players[i], it = SHOP.find(s => s.k === k); if (!pl || !it) return;
    const lv = it.max ? pl.stats[k] : 0, cost = it.cost(lv);
    if (pl.cash < cost || (it.max && lv >= it.max)) return;
    pl.cash -= cost; snd.buy();
    if (it.max) pl.stats[k]++;
    if (k === 'heal' && pl.f) pl.f.hp = pl.f.maxHp;
    if (k === 'tough' && pl.f) { pl.f.maxHp = heroStats(pl).maxHp; pl.f.hp = Math.min(pl.f.maxHp, pl.f.hp + 15); }
    if (k === 'life') pl.lives++;
    const focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.go : null;
    show(shopHTML());
    const again = focus && ov.querySelector(`[data-go="${focus}"]:not(:disabled)`) || ov.querySelector('[data-go="next"]'); if (again) try { again.focus({ preventScroll: true }); } catch (e) {}
  }
  function leaveShop() {
    st.players.forEach(pl => { pl.keepHp = pl.f ? pl.f.hp : 0; pl.respawn = 0; if (pl.out) { pl.out = false; pl.lives = 1; } });
    beginStage(st.stage + 1);
  }
  function stageClear() {
    mode = 'clear'; modeT = 0; snd.clear();
    st.players.forEach(pl => { if (pl.f && pl.f.state !== 'dead') pl.f.hp = Math.min(pl.f.maxHp, pl.f.hp + 20); });
    if (st.stage === STAGES.length - 1) return win();
    flashBanner(`BLOCK CLEAR!<small>${STAGES[st.stage].gang} scattered</small>`, 150);
  }
  function win() {
    mode = 'win'; modeT = 0; banner.hidden = true; saveHi();
    show(`<div><p class="px ak-big" style="color:#ffd976">LANTERNPORT IS FREE</p><p class="ak-sub">Marlow is down and the five gangs have scattered. The alley belongs to the neighbourhood again.</p>
      <p class="ak-sub">${st.players.map(p => `${p.name}: <b>${p.score}</b>`).join(' · ')}</p>
      <div class="ak-btns"><button class="ak-btn" data-go="again">Play again</button><button class="ak-btn ghost" data-go="title">Title</button></div></div>`);
  }
  function saveHi() {
    const best = Math.max(...st.players.map(p => p.score));
    if (best > hi) { hi = best; try { localStorage.setItem('alleyKingsHi', String(hi)); } catch (e) {} }
  }
  function gameOver() {
    mode = 'over'; modeT = 0; snd.over(); saveHi(); banner.hidden = true;
    show(`<div><p class="px ak-big" style="color:#ff6a4a">KNOCKED OUT</p><p class="ak-sub">Fell on block ${st.stage + 1}, ${STAGES[st.stage].name}. Continue to retry this block with your upgrades, but your score resets.</p>
      <div class="ak-btns"><button class="ak-btn" data-go="cont">Continue</button><button class="ak-btn ghost" data-go="title">Title</button></div></div>`);
  }
  function cont() {
    st.players.forEach(pl => { pl.score = 0; pl.lives = 3; pl.out = false; pl.keepHp = 0; pl.cash = Math.floor(pl.cash / 2); });
    beginStage(st.stage);
  }

  /* simulation helpers */
  const inFloor = f => { f.y = Math.max(TOP, Math.min(BOT, f.y)); };
  function pop(x, y, s, col) { st.pops.push({ x, y, s, col: col || '#ffd976', t: 40 }); }
  function spark(x, y) { st.fx.push({ kind: 'spark', x, y, t: 0 }); }
  function dust(x, y) { st.fx.push({ kind: 'dust', x, y, t: 0 }); }
  function chips(x, y, col) { for (let i = 0; i < 8; i++) st.fx.push({ kind: 'chip', x, y, z: 10, vx: (rng() - .5) * 3, vz: rng() * 2.5, col, t: 0 }); }
  function playerDmg(f, base) {
    const pl = st.players[f.pi];
    return Math.round(base * (1 + .25 * (ATK[f.atk.kind].kick ? pl.stats.kick : pl.stats.pow)));
  }
  function attackDamage(f) {
    const A = ATK[f.atk.kind];
    if (f.team === 'p') {
      if (f.atk.kind === 'swing') return 10 + 2 * st.players[f.pi].stats.pow;
      if (f.atk.kind === 'jkick') return playerDmg({ pi: f.pi, atk: { kind: 'kick' } }, 7);
      return playerDmg(f, 4 * A.dmg);
    }
    if (f.atk.kind === 'jkick') return Math.round(f.dmg * 1.3);
    if (f.atk.kind === 'swing') return Math.round(f.dmg * 1.6);
    return Math.round(f.dmg * A.dmg);
  }
  function startAtk(f, kind) {
    f.state = 'atk'; f.t = 0; f.atk = { kind, hit: new Set() }; f.vx = 0; f.vy = 0;
    if (kind !== 'toss') snd.swish();
  }
  function knock(t, dir, power) {
    t.state = 'fall'; t.vz = 2.6 + (power || 0); t.vx = dir * (1.4 + (power || 0) * .4); t.z = Math.max(t.z, 1); t.hits = 0; t.atk = null; t.t = 0;
  }
  function drop(f) {
    if (!f.held) return;
    st.items.push({ type: f.held.type, x: f.x, y: f.y, z: 20 * f.scale, vx: -f.face * .6, vz: 1.2, fly: 'drop', uses: f.held.uses });
    f.held = null;
  }
  function hit(a, t, dmg, kd, push, dir) {
    dir = dir || a.face;
    if (t.team === 'p') dmg = Math.max(1, Math.round(dmg * (1 - .07 * st.players[t.pi].stats.tough)));
    t.hp = Math.max(0, t.hp - dmg); t.flash = 6; t.hits++; t.hitsT = 50;
    if (a.team === 'p') { t.lastBy = a.pi; st.players[a.pi].score += dmg * 10; st.lastFoe = t; }
    drop(t);
    const sturdy = t.boss ? 6 : 4;
    if (kd && t.boss && t.hp > 0 && t.hits < 3 && a.atk && a.atk.kind !== 'swing' && !a.thrown) kd = false;
    if (kd || t.hp <= 0 || t.hits >= sturdy || t.z > 2) knock(t, dir, t.hp <= 0 ? .6 : 0);
    else { t.state = 'hurt'; t.t = 0; t.stunT = (a.atk && ATK[a.atk.kind] && ATK[a.atk.kind].stun) || 14; t.vx = dir * (push || .5); t.atk = null; }
    spark(t.x - dir * 3, t.y - t.z - 22 * t.scale);
    st.hitstop = kd ? 5 : 3;
    if (kd) st.shake = 6;
    if (a.atk && a.atk.kind === 'swing') snd.clang(); else if (a.atk && (ATK[a.atk.kind] || {}).kick || (a.atk && a.atk.kind === 'jkick')) snd.kick(); else snd.hit();
  }
  function canHit(a, t, reach) {
    if (t.team === a.team || t.gone || t.inv > 0) return false;
    if (t.state === 'down' || t.state === 'dead' || t.state === 'rise' || t.state === 'fall') return false;
    const dx = (t.x - a.x) * a.face, depth = 6 + 3 * Math.max(a.scale, t.scale);
    if (Math.abs(t.y - a.y) > depth) return false;
    if (dx < -4 || dx > reach * a.scale + 6 * t.scale) return false;
    return Math.abs(t.z - a.z) < 22;
  }
  function checkHits(f) {
    const kind = f.atk.kind, A = ATK[kind] || { reach: 20, kd: true };
    for (const t of st.fighters) {
      if (f.atk.hit.has(t) || !canHit(f, t, A.reach)) continue;
      f.atk.hit.add(t);
      hit(f, t, attackDamage(f), kind === 'jkick' || A.kd, A.push);
      if (kind === 'swing' && f.held && f.held.type === 'pipe') { f.held.uses = (f.held.uses || 8) - 1; if (f.held.uses <= 0) { chips(f.x + f.face * 18, f.y - 20, '#c8d2de'); f.held = null; } }
    }
  }
  function nearItem(f) {
    let best = null, bd = 1e9;
    for (const it of st.items) {
      if (it.fly || it.type === 'coin' || it.type === 'bun') continue;
      const dx = Math.abs(it.x - (f.x + f.face * 4)), dy = Math.abs(it.y - f.y);
      if (dx < 14 * f.scale && dy < 9 && dx + dy < bd) { best = it; bd = dx + dy; }
    }
    return best;
  }
  function pickUp(f, it) {
    st.items.splice(st.items.indexOf(it), 1);
    f.held = { type: it.type, uses: it.uses || 8 }; f.state = 'pick'; f.t = 0; snd.lift();
  }
  function throwHeld(f) {
    const it = f.held; if (!it) return; f.held = null;
    st.items.push({ type: it.type, x: f.x + f.face * 8, y: f.y, z: f.z + 30 * f.scale, vx: f.face * 4.6, vz: .4, fly: 'throw', team: f.team, owner: f, uses: it.uses, hit: new Set() });
    startAtk(f, 'toss'); snd.toss();
  }
  function spawnFoe(kind, side) {
    const D = FOES[kind], diff = 1 + st.stage * .12;
    const x = side < 0 ? st.cam - 24 : st.cam + W + 24;
    const f = makeFighter({ team: 'e', kind, name: D.name, pal: D.pal, x, y: rint(TOP + 4, BOT - 4), face: side < 0 ? 1 : -1, hp: Math.round(D.hp * diff), maxHp: Math.round(D.hp * diff),
      spd: D.spd, dmg: Math.round(D.dmg * (1 + st.stage * .1)), cdR: D.cd, pts: D.pts, cashR: D.cash, scale: D.scale, heavy: D.heavy, jk: D.jk, cd: rint(30, 70), entering: true, slot: 0 });
    if (D.pipe) f.held = { type: 'pipe', uses: 99 };
    st.fighters.push(f);
  }
  function spawnBoss(n) {
    const D = BOSSES[n], pc = st.players.length;
    const f = makeFighter({ team: 'e', kind: 'boss', boss: true, name: D.name, pal: D.pal, x: st.cam + W + 30, y: (TOP + BOT) / 2, face: -1, hp: Math.round(D.hp * (pc > 1 ? 1.4 : 1)), maxHp: Math.round(D.hp * (pc > 1 ? 1.4 : 1)),
      spd: D.spd, dmg: D.dmg, cdR: D.cd, pts: D.pts, cashR: D.cash, scale: D.scale, heavy: D.heavy, jk: D.jk, cd: 60, entering: true, slot: 0 });
    if (D.pipe) f.held = { type: 'pipe', uses: 99 };
    st.fighters.push(f); st.boss = f; st.lastFoe = f;
    flashBanner(`${D.name.toUpperCase()}<small>${D.title}</small>`, 150); snd.boss();
  }
  function liveFoes() { return st.fighters.filter(f => f.team === 'e' && !f.gone); }
  function liveHeroes() { return st.fighters.filter(f => f.team === 'p' && !f.gone && f.state !== 'dead'); }

  function updateWaves() {
    const S = STAGES[st.stage];
    const nextW = st.wave + 1;
    if (!st.waveLive && nextW < S.waves.length && st.cam >= S.waves[nextW].at - .5) {
      st.wave = nextW; st.waveLive = true; st.goT = 0;
      const w = S.waves[nextW]; st.waveQ = w.foes.split(' ');
      if (st.players.length > 1) st.waveQ.push(st.waveQ[0]);
      st.spawnT = 20; st.bossDue = w.boss !== undefined ? w.boss : -1;
    }
    if (!st.waveLive) return;
    const cap = 3 + st.players.length + (st.stage > 2 ? 1 : 0);
    if (st.waveQ.length && liveFoes().length < cap && --st.spawnT <= 0) {
      const side = st.cam <= 0 ? 1 : (rng() < .5 ? -1 : 1);
      spawnFoe(st.waveQ.shift(), side); st.spawnT = rint(30, 80);
    }
    if (!st.waveQ.length && st.bossDue >= 0 && liveFoes().length <= 1) { spawnBoss(st.bossDue); st.bossDue = -1; }
    if (!st.waveQ.length && st.bossDue < 0 && !liveFoes().length) {
      st.waveLive = false;
      if (st.wave === S.waves.length - 1) { stageClear(); return; }
      st.goT = 240; snd.go();
    }
  }
  function updateCamera() {
    const S = STAGES[st.stage], heroes = liveHeroes();
    let limit = S.len - W;
    const nextW = st.waveLive ? st.wave : st.wave + 1;
    if (nextW < S.waves.length) limit = Math.min(limit, S.waves[nextW].at);
    if (heroes.length) {
      const lead = Math.max(...heroes.map(f => f.x)), tail = Math.min(...heroes.map(f => f.x));
      let target = lead - W * .55;
      target = Math.min(target, tail - 14);        // never scroll a partner off the left edge
      if (target > st.cam) st.cam = Math.min(limit, st.cam + Math.min(2.2, target - st.cam));
    }
    if (st.goT > 0) st.goT--;
  }

  function stepHero(f) {
    const pl = st.players[f.pi], h = held[f.pi];
    const mx = ((h.r || h.tr) ? 1 : 0) - ((h.l || h.tl) ? 1 : 0), my = ((h.d || h.td) ? 1 : 0) - ((h.u || h.tu) ? 1 : 0);
    const spd = (1.15 + .18 * pl.stats.spd) * (f.held && f.held.type === 'crate' ? .75 : 1);
    if (f.state === 'idle' || f.state === 'walk') {
      if (f.comboT > 0) f.comboT--; else f.combo = 0;
      if (h.jump) { f.state = 'jump'; f.vz = 4.2 + .15 * pl.stats.spd; f.vx = mx * spd * 1.15; f.airUsed = false; f.atk = null; snd.jump(); }
      else if (h.punch) {
        if (f.held) { if (f.held.type === 'pipe') startAtk(f, 'swing'); else throwHeld(f); }
        else { const it = nearItem(f); if (it) pickUp(f, it); else { const k = f.combo >= 2 ? 'upper' : f.combo === 1 ? 'jab2' : 'jab'; startAtk(f, k); f.combo = k === 'upper' ? 0 : f.combo + 1; } }
      } else if (h.kick) { if (f.held) throwHeld(f); else startAtk(f, 'kick'); }
      else if (mx || my) {
        f.state = 'walk'; f.x += mx * spd; f.y += my * spd * .62; f.walkT += spd;
        if (mx) f.face = mx;
      } else { f.state = 'idle'; f.walkT = 0; }
    } else if (f.state === 'atk') {
      if (h.punch && f.atk.kind !== 'swing' && f.atk.kind !== 'toss') f.buffer = 'punch';
    } else if (f.state === 'jump') {
      if ((h.kick || h.punch) && !f.airUsed) { f.airUsed = true; f.atk = { kind: 'jkick', hit: new Set() }; snd.swish(); if (f.held && h.kick) { throwHeld(f); f.state = 'jump'; f.atk = null; } }
    }
    h.punch = h.kick = h.jump = 0;
  }

  function stepFoe(e, rank) {
    if (e.state !== 'idle' && e.state !== 'walk') return;
    const heroes = liveHeroes().filter(p => p.state !== 'dead');
    if (!heroes.length) { e.state = 'idle'; return; }
    let tg = heroes[0]; for (const p of heroes) if (Math.abs(p.x - e.x) + Math.abs(p.y - e.y) < Math.abs(tg.x - e.x) + Math.abs(tg.y - e.y)) tg = p;
    const dx = tg.x - e.x, dy = tg.y - e.y, adx = Math.abs(dx), sgn = dx >= 0 ? 1 : -1;
    if (adx > 3) e.face = sgn;
    e.cd--;
    const aggressive = rank < (st.stage > 2 ? 3 : 2) || e.boss;
    const pipe = e.held && e.held.type === 'pipe', reach = pipe ? 26 : e.heavy ? 18 : 15;
    // throw a carried item
    if (e.held && !pipe) {
      if (Math.abs(dy) < 7 && adx > 26 && adx < 150 && e.cd <= 0) { throwHeld(e); e.cd = rint(...e.cdR); return; }
    }
    // go grab a nearby item now and then
    if (!e.held && !e.goItem && !e.boss && rng() < .004) {
      const it = st.items.find(i => !i.fly && i.type !== 'coin' && i.type !== 'bun' && Math.abs(i.x - e.x) < 70 && i.x > st.cam && i.x < st.cam + W);
      if (it) e.goItem = it;
    }
    if (e.goItem && (!st.items.includes(e.goItem) || e.goItem.fly)) e.goItem = null;
    let gx, gy;
    if (e.goItem) {
      gx = e.goItem.x - e.face * 4; gy = e.goItem.y;
      if (Math.abs(e.x - e.goItem.x) < 10 && Math.abs(e.y - e.goItem.y) < 6) { pickUp(e, e.goItem); e.goItem = null; return; }
    } else if (aggressive) { gx = tg.x - sgn * (reach * e.scale + 2); gy = tg.y; }
    else { gx = tg.x - sgn * (62 + e.slot * 12); gy = tg.y + (e.slot % 2 ? -16 : 16); }
    // keep enemies inside the camera window once they have entered
    if (!e.entering) gx = Math.max(st.cam + 10, Math.min(st.cam + W - 10, gx));
    const ddx = gx - e.x, ddy = gy - e.y;
    let moved = false;
    if (Math.abs(ddx) > 2) { e.x += Math.sign(ddx) * Math.min(Math.abs(ddx), e.spd); moved = true; }
    if (Math.abs(ddy) > 2) { e.y += Math.sign(ddy) * Math.min(Math.abs(ddy), e.spd * .6); moved = true; }
    e.state = moved ? 'walk' : 'idle'; if (moved) e.walkT += e.spd; else e.walkT = 0;
    if (adx > 3) e.face = sgn;
    if (!aggressive || e.goItem) return;
    if (e.jk && adx > 34 && adx < 64 && Math.abs(dy) < 6 && e.cd <= 0 && rng() < .04) {
      e.state = 'jump'; e.vz = 3.6; e.vx = sgn * 2.3; e.airUsed = true; e.atk = { kind: 'jkick', hit: new Set() }; e.cd = rint(...e.cdR); snd.jump(); return;
    }
    if (adx <= reach * e.scale + 8 && Math.abs(dy) < 6 && e.cd <= 0) {
      if (pipe) startAtk(e, 'swing');
      else if (e.heavy && rng() < .6) startAtk(e, 'heavy');
      else if (rng() < .3) startAtk(e, 'kick');
      else startAtk(e, rng() < .25 ? 'upper' : 'jab');
      e.cd = rint(...e.cdR);
    }
  }

  function stepFighter(f) {
    if (f.inv > 0) f.inv--; if (f.flash > 0) f.flash--;
    if (f.hitsT > 0 && --f.hitsT === 0) f.hits = 0;
    f.t++;
    switch (f.state) {
      case 'atk': {
        const A = ATK[f.atk.kind];
        if (f.t >= A.on && f.t < A.off) checkHits(f);
        if (f.t >= A.len) {
          f.state = 'idle'; f.atk = null;
          if (f.team === 'p') { f.comboT = 18; if (f.buffer === 'punch') held[f.pi].punch = 1; }
          f.buffer = null;
        }
        break;
      }
      case 'hurt':
        f.x += f.vx; f.vx *= .85;
        if (f.t >= (f.stunT || 14)) { f.state = 'idle'; f.vx = 0; }
        break;
      case 'jump': case 'fall':
        f.x += f.vx; f.z += f.vz; f.vz -= GRAV;
        if (f.atk && f.atk.kind === 'jkick' && f.state === 'jump') checkHits(f);
        if (f.z <= 0) {
          f.z = 0; f.vz = 0; f.atk = null;
          if (f.state === 'fall') {
            dust(f.x, f.y); snd.thud();
            if (f.hp <= 0) { f.state = 'dead'; f.t = 0; onKO(f); }
            else { f.state = 'down'; f.t = 0; }
            f.vx *= .3;
          } else { f.state = 'land'; f.t = 0; f.vx = 0; dust(f.x, f.y); }
        }
        break;
      case 'land': if (f.t >= 5) f.state = 'idle'; break;
      case 'pick': if (f.t >= 8) f.state = 'idle'; break;
      case 'down': f.x += f.vx; f.vx *= .8; if (f.t >= (f.team === 'p' ? 34 : 44)) { f.state = 'rise'; f.t = 0; } break;
      case 'rise': if (f.t >= 12) { f.state = 'idle'; f.inv = f.team === 'p' ? 50 : 8; } break;
      case 'dead':
        if (f.t >= 60) { f.gone = true; if (f.team === 'p') heroGone(f); }
        break;
    }
    inFloor(f);
    if (f.team === 'p' || !f.entering) f.x = Math.max(st.cam + 8, Math.min(st.cam + W - 8, f.x));
    else if (f.x > st.cam + 12 && f.x < st.cam + W - 12) f.entering = false;
  }
  function onKO(f) {
    if (f.team === 'e') {
      snd.ko();
      const pi = f.lastBy >= 0 ? f.lastBy : 0, pl = st.players[pi];
      if (pl) { pl.score += f.pts; pop(f.x, f.y - 40, String(f.pts), '#f4efe6'); }
      const cash = rint(...f.cashR);
      if (cash > 0) {
        const n = f.boss ? 6 : 1, each = Math.max(1, Math.round(cash / n));
        for (let i = 0; i < n; i++) st.items.push({ type: 'coin', x: f.x + (rng() - .5) * 10, y: Math.max(TOP, Math.min(BOT, f.y + (rng() - .5) * 8)), z: 10, vx: (rng() - .5) * 2.4, vz: 2 + rng() * 1.5, fly: 'drop', value: each, t: 600 });
      }
      if (!f.boss && rng() < .08) st.items.push({ type: 'bun', x: f.x, y: f.y, z: 8, vx: 0, vz: 2, fly: 'drop', t: 600 });
      if (f === st.boss) st.boss = null;
    } else {
      snd.over();
    }
  }
  function heroGone(f) {
    const pl = st.players[f.pi]; pl.f = null; pl.lives--;
    if (pl.lives > 0) pl.respawn = 50; else pl.out = true;
  }

  function stepItems() {
    for (const it of st.items) {
      if (it.t !== undefined && --it.t <= 0) { it.dead = true; continue; }
      if (!it.fly) {
        if (it.type === 'coin' || it.type === 'bun') {
          for (const p of liveHeroes()) {
            if (Math.abs(p.x - it.x) < 11 && Math.abs(p.y - it.y) < 8 && p.z < 6 && p.state !== 'down') {
              const pl = st.players[p.pi]; it.dead = true;
              if (it.type === 'coin') { pl.cash += it.value; snd.coin(); pop(it.x, it.y - 12, '$' + it.value); }
              else { p.hp = Math.min(p.maxHp, p.hp + 30); snd.eat(); pop(it.x, it.y - 12, '+30', '#3fbf6a'); }
              break;
            }
          }
        }
        continue;
      }
      it.x += it.vx; it.z += it.vz; it.vz -= it.fly === 'throw' ? .12 : .3;
      if (it.fly === 'throw') {
        for (const t of st.fighters) {
          if (t.team === it.team || t.gone || t.inv > 0 || it.hit.has(t)) continue;
          if (t.state === 'down' || t.state === 'dead' || t.state === 'fall' || t.state === 'rise') continue;
          if (Math.abs(t.y - it.y) > 9 || Math.abs(t.x - it.x) > 10 * t.scale || it.z < t.z - 2 || it.z > t.z + 40 * t.scale) continue;
          it.hit.add(t);
          const base = ITEMS[it.type].tdmg, o = it.owner;
          const dmg = o.team === 'p' ? base + 2 * st.players[o.pi].stats.pow : Math.round(base * .8);
          hit({ team: o.team, pi: o.pi, face: Math.sign(it.vx), thrown: true, atk: null }, t, dmg, true, 0, Math.sign(it.vx));
          if (o.team === 'p') { t.lastBy = o.pi; }
          if (it.type === 'crate') { it.dead = true; chips(it.x, it.y, '#b0743e'); snd.smash(); if (rng() < .35) st.items.push({ type: 'bun', x: it.x, y: it.y, z: 6, vx: 0, vz: 1.5, fly: 'drop', t: 600 }); break; }
          if (it.type === 'brick') { it.dead = true; chips(it.x, it.y, '#a8462a'); break; }
          it.vx = -it.vx * .25; it.vz = 1.6; it.fly = 'drop'; break;
        }
        if (it.x < st.cam - 30 || it.x > st.cam + W + 30) it.dead = true;
      }
      if (it.z <= 0 && !it.dead) {
        it.z = 0;
        if (it.fly === 'throw' && it.type === 'brick') { it.dead = true; chips(it.x, it.y, '#a8462a'); continue; }
        if (it.fly === 'throw' && it.type === 'crate') { it.dead = true; chips(it.x, it.y, '#b0743e'); snd.smash(); continue; }
        if (Math.abs(it.vz) > 1.4 && it.type === 'coin') { it.vz = -it.vz * .45; it.vx *= .6; continue; }
        it.fly = false; it.vx = 0; it.vz = 0; it.team = null;
        it.x = Math.max(st.cam + 6, Math.min(st.cam + W - 6, it.x));
      }
      it.y = Math.max(TOP, Math.min(BOT, it.y));
    }
    st.items = st.items.filter(i => !i.dead);
  }

  function step() {
    modeT++;
    if (bannerT > 0 && --bannerT === 0) banner.hidden = true;
    if (mode === 'title') { st.frame++; return; }
    if (mode === 'intro') { st.frame++; if (modeT > 110) { mode = 'play'; show(''); flashBanner(`GO!<small>${STAGES[st.stage].name}</small>`, 70); } return; }
    if (mode === 'clear') { st.frame++; stepWorld(true); if (modeT > 150) openShop(); return; }
    if (mode !== 'play' || paused) return;
    st.frame++;
    stepWorld(false);
    // respawn and game-over checks
    st.players.forEach((pl, i) => { if (!pl.f && !pl.out && pl.respawn > 0 && --pl.respawn === 0) { pl.keepHp = 0; spawnHero(i, true); } });
    if (st.players.every(p => p.out)) { if (++st.lostT > 60) gameOver(); }
  }
  function stepWorld(calm) {
    if (st.shake > 0) st.shake--;
    st.fx.forEach(e => { e.t++; if (e.kind === 'chip') { e.x += e.vx; e.z += e.vz; e.vz -= .25; if (e.z < 0) e.t = 99; } });
    st.fx = st.fx.filter(e => e.t < (e.kind === 'spark' ? 9 : e.kind === 'dust' ? 18 : 40));
    st.pops.forEach(p => p.t--); st.pops = st.pops.filter(p => p.t > 0);
    if (st.hitstop > 0) { st.hitstop--; return; }
    if (!calm) { for (const f of st.fighters) if (f.team === 'p' && !f.gone && f.state !== 'dead') stepHero(f); }
    held.forEach(h => { h.punch = h.kick = h.jump = 0; });
    // rank enemies by distance so only a few press the attack at once
    const foes = liveFoes().filter(f => f.state === 'idle' || f.state === 'walk'), heroes = liveHeroes();
    if (heroes.length && !calm) {
      foes.sort((a, b) => Math.min(...heroes.map(p => Math.abs(p.x - a.x))) - Math.min(...heroes.map(p => Math.abs(p.x - b.x))));
      foes.forEach((e, i) => { e.slot = i; stepFoe(e, i); });
    }
    for (const f of st.fighters) if (!f.gone) stepFighter(f);
    st.fighters = st.fighters.filter(f => !f.gone);
    stepItems();
    if (!calm) { updateWaves(); updateCamera(); }
  }

  let msgT = 0;
  function hud() {
    if (msgT > 0 && --msgT === 0) K.msg.textContent = '';
    const p = st.players, foe = st.lastFoe && (st.fighters.includes(st.lastFoe) || st.lastFoe.state === 'dead') ? st.lastFoe : null;
    const key = [mode, st.stage, st.twoP, hi, foe ? foe.name + foe.hp : '', ...p.map(x => [x.score, x.lives, x.cash, x.f ? x.f.hp + '/' + x.f.maxHp : '-', x.out, ...Object.values(x.stats || {})])].join('|');
    if (key === hudKey) return; hudKey = key;
    const playing = mode !== 'title';
    K.stage.textContent = playing ? String(st.stage + 1) : '–';
    K.sname.textContent = playing ? `${STAGES[st.stage].name} · ${STAGES[st.stage].gang}` : 'Pick 1 or 2 players';
    [0, 1].forEach(i => {
      const pl = playing ? p[i] : null, box = K['s' + i].parentElement;
      box.classList.toggle('off', !pl);
      K['s' + i].textContent = pl ? String(pl.score) : '0';
      const hpPct = pl && pl.f ? Math.round(pl.f.hp / pl.f.maxHp * 100) : 0;
      K['h' + i].style.width = (pl ? hpPct : 100) + '%'; K['h' + i].parentElement.classList.toggle('low', !!pl && hpPct < 30);
      K['l' + i].textContent = pl ? (pl.out ? 'Out' : `${pl.name} · Lives ${Math.max(0, pl.lives)}`) : (i ? 'Choose 2 players to join' : 'Juno');
      K['c' + i].textContent = pl ? '$' + pl.cash : '';
      K['v' + i].textContent = pl ? `PUN ${pl.stats.pow} · KIK ${pl.stats.kick} · TUF ${pl.stats.tough} · SPD ${pl.stats.spd}` : '';
    });
    K.fname.textContent = foe ? foe.name + (foe.boss ? ' (boss)' : '') : '–';
    K.fhp.style.width = foe ? Math.round(foe.hp / foe.maxHp * 100) + '%' : '0';
    K.hi.textContent = String(Math.max(hi, ...p.map(x => x.score || 0), 0));
  }
  function frameLoop(ts) {
    raf = requestAnimationFrame(frameLoop);
    if (!last) last = ts; acc += Math.min(100, ts - last); last = ts;
    let n = 0;
    while (acc >= 1000 / 60 && n < 4) { step(); acc -= 1000 / 60; n++; }
    render(g, st); hud();
  }
  toTitle();
  raf = requestAnimationFrame(frameLoop);
  const api = {
    destroy() { cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); document.removeEventListener('visibilitychange', onVis); snd.close(); host.innerHTML = ''; },
    pause() { if (mode === 'play' && !paused) togglePause(); }
  };
  if (opts.debug) api.debug = { get st() { return st; }, get mode() { return mode; }, start, beginStage, held, step, openShop };
  return api;
}

function cover(canvas) {
  canvas.width = 208; canvas.height = 208;
  const g = canvas.getContext('2d'), tmp = cv(W, H), tg = tmp.getContext('2d');
  const st = posedState(); render(tg, st);
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#0b0a16'; g.fillRect(0, 0, 208, 208);
  g.drawImage(tmp, 24, 8, 208, 184, 0, 12, 208, 184);
  g.fillStyle = '#0b0a16'; g.fillRect(0, 0, 208, 12); g.fillRect(0, 196, 208, 12);
}

(window.ArcadeAttic = window.ArcadeAttic || { games: [], register(g) { this.games.push(g); } }).register({
  id: 'alley-kings', title: 'Alley Kings', genre: 'Street brawler', players: '1–2 players', stages: STAGES.length,
  blurb: 'Five gangs have carved up Lanternport. Punch, kick and jump-kick your way down five city blocks, grab pipes and crates to hurl at the crowd, and spend the cash they drop on upgrades at the corner shop.',
  features: ['Five scrolling city blocks, each with a gang boss', 'Punch combos, kicks, jump kicks and throws', 'Pipes, crates, bins and bricks to pick up', 'Corner shop upgrades, co-op for two players'],
  cover, mount
});
})();
