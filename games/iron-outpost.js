/* Iron Outpost: an original top-down tank defence game for Arcade Attic.
   All sprites are drawn in code, all levels and sounds are original. */
(function () {
'use strict';

const N = 52, F = 208;            // 52x52 grid of 4px cells = 13x13 tiles of 16px
const EMPTY = 0, BRICK = 1, STEEL = 2, WATER = 3, FOREST = 4, BASE = 6;
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const SPAWNS = [[0, 0], [96, 0], [192, 0]];
const PSPAWN = [[64, 192], [128, 192]];

const TYPES = [
  { key: 'grunt',  name: 'Grunt',  speed: .5,  bspd: 3,   hp: 1, pts: 100 },
  { key: 'scout',  name: 'Scout',  speed: 1.1, bspd: 3,   hp: 1, pts: 200 },
  { key: 'gunner', name: 'Gunner', speed: .65, bspd: 5,   hp: 1, pts: 300 },
  { key: 'heavy',  name: 'Heavy',  speed: .5,  bspd: 3.5, hp: 4, pts: 400 }
];

// 13x13 tiles: B brick, S steel, W water, F forest. Row 0 cols 0/6/12 and row 12 cols 4/8 stay open.
const STAGES = [
  { name: 'Quarry Road', roster: [16, 4, 0, 0], map: [
    '.....B.B.....', '.BB.......BB.', '.BB..SSS..BB.', '....B...B....', 'FF..B.F.B..FF',
    'FF.........FF', '..BBB...BBB..', '..B.......B..', '......S......', '.B..BB.BB..B.',
    '.B.........B.', '.B..B...B..B.', '...B.....B...'] },
  { name: 'Canal Line', roster: [12, 4, 2, 2], map: [
    '..B..F.F..B..', '..B.......B..', 'SS..BB.BB..SS', '....B...B....', '.FF.......FF.',
    'WWW.WWWWW.WWW', '...B.....B...', '.B...SSS...B.', '.B.........B.', '...BB...BB...',
    'F.....B.....F', 'F.B.......B.F', '..B.......B..'] },
  { name: 'The Thicket', roster: [8, 6, 4, 2], map: [
    '...FFF.FFF...', '.B.FFF.FFF.B.', '.B.........B.', '...SS...SS...', 'FF.........FF',
    'FFBB.....BBFF', 'FF...BBB...FF', '....FFFFF....', '.BB.FFFFF.BB.', '.............',
    '..S.BB.BB.S..', 'FF.........FF', 'FFB.......BFF'] },
  { name: 'Steelworks', roster: [6, 4, 6, 4], map: [
    '..S.......S..', '..S..B.B..S..', 'BBS..B.B..SBB', '.....B.B.....', '.SSS.....SSS.',
    '......B......', 'BB..B.S.B..BB', '......B......', '.WW..BBB..WW.', '.WW.......WW.',
    '...S.B.B.S...', '.B.S.....S.B.', '.B.........B.'] },
  { name: 'Lagoon', roster: [4, 6, 5, 5], map: [
    '....W...W....', '.B..W.B.W..B.', '.B..W.B.W..B.', '......B......', 'WWW.FFFFF.WWW',
    '..B.FFFFF.B..', '..B.......B..', 'SS..BB.BB..SS', '....B...B....', '.WWW.....WWW.',
    '......B......', '.BB.B...B.BB.', '.BB.......BB.'] },
  { name: 'Gauntlet', roster: [2, 6, 6, 6], map: [
    '.B.B.....B.B.', '.B.B.SSS.B.B.', '.B.B.....B.B.', '.B.BBB.BBB.B.', '......F......',
    'SBBB.FFF.BBBS', '......F......', '.WW.B...B.WW.', '.WW.B.S.B.WW.', '....B...B....',
    '.SS.......SS.', '...B.....B...', 'F..B.....B..F'] }
];

const PAL = {
  p1:     { main: '#f2a516', light: '#ffd976', dark: '#9c5a08', turret: '#de860c', gun: '#4a2e0e', gunL: '#8a5a20', tread: '#2e2218', treadL: '#6b5434' },
  p2:     { main: '#3fbf6a', light: '#a8f4b4', dark: '#1d6e3a', turret: '#2c9a52', gun: '#123a22', gunL: '#2c6e44', tread: '#16281c', treadL: '#3c5e46' },
  grunt:  { main: '#9aa6b8', light: '#e6ecf4', dark: '#56606e', turret: '#7c8798', gun: '#2a303a', gunL: '#5a6474', tread: '#22262c', treadL: '#4a525c' },
  scout:  { main: '#3fc8d8', light: '#b4f5fb', dark: '#1a7480', turret: '#2aa6b6', gun: '#0e3a42', gunL: '#2a6e78', tread: '#12262a', treadL: '#3a5a60' },
  gunner: { main: '#e0559e', light: '#ffb8dc', dark: '#8a2a5c', turret: '#c23e84', gun: '#3a0e26', gunL: '#7a2a54', tread: '#2a1420', treadL: '#5a3448' },
  heavy4: { main: '#6a4cf0', light: '#b8a8ff', dark: '#36238f', turret: '#5636d6', gun: '#1c1240', gunL: '#3e2e86', tread: '#1a1430', treadL: '#3e3462' },
  heavy3: { main: '#8f72ff', light: '#d2c6ff', dark: '#4b35b0', turret: '#7658f0', gun: '#22184a', gunL: '#4a3a96', tread: '#1c1634', treadL: '#443a6a' },
  heavy2: { main: '#b49dff', light: '#ebe4ff', dark: '#6650c0', turret: '#9c84f6', gun: '#2a2050', gunL: '#5646a0', tread: '#201a38', treadL: '#4a4070' },
  flash:  { main: '#ff5a4a', light: '#ffc4b4', dark: '#9a1e14', turret: '#e03a2c', gun: '#3a0a06', gunL: '#7a2a20', tread: '#2a1210', treadL: '#5a2a26' }
};
PAL.heavy1 = PAL.grunt;

const POWERS = ['shield', 'freeze', 'fort', 'star', 'bomb', 'life'];
const POWER_NAMES = { shield: 'Shield', freeze: 'Freeze', fort: 'Fortify', star: 'Upgrade', bomb: 'Bomb', life: 'Extra tank' };
const GLYPHS = {
  star:   ['...##...', '..####..', '.##..##.', '##....##', '...##...', '..####..', '.##..##.', '##....##'],
  bomb:   ['.....#..', '....#...', '..####..', '.######.', '.##.###.', '.######.', '..####..', '........'],
  freeze: ['...#....', '.#.#.#..', '..###...', '#######.', '..###...', '.#.#.#..', '...#....', '........'],
  shield: ['.######.', '#......#', '#.####.#', '#.####.#', '.#.##.#.', '.#....#.', '..#..#..', '...##...'],
  fort:   ['########', '#..#...#', '########', '#...#..#', '########', '#..#...#', '########', '........'],
  life:   ['.##..##.', '########', '########', '########', '.######.', '..####..', '...##...', '........']
};
const POWER_COL = { shield: '#5ae0ff', freeze: '#bfe9ff', fort: '#c8d2de', star: '#ffd23a', bomb: '#ff6a4a', life: '#ff7ab0' };
const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001',
  '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function pen(c) {
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  return [g, r];
}
function disc(r, cx, cy, rad, col) {
  for (let dy = -rad; dy <= rad; dy++) { const w = Math.floor(Math.sqrt(rad * rad - dy * dy) + .35); r(cx - w, cy + dy, 2 * w + 1, 1, col); }
}
function ring(r, cx, cy, rad, col, phase) {
  const n = 24;
  for (let i = 0; i < n; i++) { if ((i + phase) % 3 === 0) continue; const a = i / n * Math.PI * 2; r(Math.round(cx + Math.cos(a) * rad), Math.round(cy + Math.sin(a) * rad), 1, 1, col); }
}

/* ---------- sprites ---------- */
function baseTank(p, kind, frame) {
  const c = cv(16, 16), [, r] = pen(c);
  r(1, 2, 4, 13, p.tread); r(11, 2, 4, 13, p.tread);
  for (let y = 2 + frame; y < 15; y += 2) { r(1, y, 4, 1, p.treadL); r(11, y, 4, 1, p.treadL); }
  r(0, 4, 1, 9, p.tread); r(15, 4, 1, 9, p.tread);
  r(4, 4, 8, 10, p.main); r(4, 4, 8, 1, p.light); r(4, 4, 1, 10, p.light); r(11, 5, 1, 9, p.dark); r(5, 13, 7, 1, p.dark);
  if (kind === 'heavy') { r(4, 6, 8, 1, p.dark); r(4, 12, 8, 1, p.dark); r(2, 5, 2, 7, p.main); r(12, 5, 2, 7, p.dark); }
  if (kind === 'scout') { r(3, 12, 1, 3, p.light); r(12, 12, 1, 3, p.light); }
  if (kind === 'player') { r(6, 12, 4, 1, p.light); r(7, 13, 2, 1, p.light); }
  r(6, 6, 4, 6, p.turret); r(5, 7, 6, 4, p.turret); r(6, 7, 2, 2, p.light); r(9, 10, 1, 1, p.dark); r(6, 11, 4, 1, p.dark);
  if (kind === 'heavy') { r(5, 1, 2, 6, p.gun); r(9, 1, 2, 6, p.gun); r(5, 1, 1, 5, p.gunL); r(9, 1, 1, 5, p.gunL); }
  else if (kind === 'gunner') { r(6, 0, 4, 7, p.gun); r(7, 1, 1, 5, p.gunL); r(6, 0, 4, 1, p.gunL); }
  else if (kind === 'scout') { r(7, 2, 2, 5, p.gun); r(7, 2, 1, 4, p.gunL); r(12, 2, 1, 3, p.light); }
  else { r(7, 0, 2, 7, p.gun); r(7, 1, 1, 5, p.gunL); r(6, 0, 4, 1, p.gun); }
  return c;
}
function rot(src, dir) {
  const c = cv(16, 16), [g] = pen(c);
  g.translate(8, 8); g.rotate(dir * Math.PI / 2); g.drawImage(src, -8, -8);
  return c;
}
const SPR = {};
function tankSprite(palKey, kind, dir, frame) {
  const k = palKey + kind + dir + frame;
  if (!SPR[k]) { const up = baseTank(PAL[palKey], kind, frame); SPR[k] = dir ? rot(up, dir) : up; }
  return SPR[k];
}

let TILES = null;
function tiles() {
  if (TILES) return TILES;
  const brick = cv(16, 16); { const [, r] = pen(brick);
    r(0, 0, 16, 16, '#b04c2a');
    for (let row = 0; row < 4; row++) {
      const y = row * 4; r(0, y, 16, 1, '#d8784c'); r(0, y + 3, 16, 1, '#5c2212');
      const off = row % 2 ? 3 : 7; r(off, y, 1, 4, '#5c2212'); r(off + 8, y, 1, 4, '#5c2212');
      r(off + 1, y + 1, 1, 1, '#e08a5c');
    } }
  const steel = cv(16, 16); { const [, r] = pen(steel);
    for (let py = 0; py < 2; py++) for (let px = 0; px < 2; px++) {
      const x = px * 8, y = py * 8;
      r(x, y, 8, 8, '#8c98a8'); r(x, y, 8, 1, '#eef3f8'); r(x, y, 1, 8, '#eef3f8'); r(x, y + 7, 8, 1, '#3e4654'); r(x + 7, y, 1, 8, '#3e4654');
      r(x + 3, y + 3, 2, 2, '#c8d2de'); r(x + 4, y + 4, 1, 1, '#56606e');
    } }
  const water = [0, 1].map(f => { const c = cv(16, 16), [, r] = pen(c);
    r(0, 0, 16, 16, '#1d4ea6');
    for (let y = 1; y < 16; y += 4) for (let x = 0; x < 16; x += 8) { const ox = (x + (y >> 2) * 3 + f * 3) % 16; r(ox, y, 3, 1, '#5aa0f2'); r((ox + 3) % 16, y + 1, 2, 1, '#173c86'); }
    return c; });
  const forest = cv(16, 16); { const [, r] = pen(forest);
    [[4, 4, 4], [12, 4, 4], [4, 12, 4], [12, 12, 4], [8, 8, 3]].forEach(([x, y, s]) => disc(r, x, y, s, '#1d5c28'));
    [[4, 4, 3], [12, 4, 3], [4, 12, 3], [12, 12, 3], [8, 8, 2]].forEach(([x, y, s]) => disc(r, x - 1, y - 1, s - 1, '#2f8c3a'));
    [[3, 2], [11, 2], [3, 10], [11, 10], [7, 6]].forEach(([x, y]) => r(x, y, 2, 1, '#7ad36a')); }
  const ground = cv(F, F); { const [, r] = pen(ground);
    r(0, 0, F, F, '#121419'); let s = 7;
    for (let i = 0; i < 900; i++) { s = s * 16807 % 2147483647; const x = s % F; s = s * 16807 % 2147483647; const y = s % F; r(x, y, 1, 1, i % 3 ? '#191c22' : '#0b0c10'); } }
  const core = alive => { const c = cv(16, 16), [, r] = pen(c);
    r(1, 12, 14, 4, '#3a3f4a'); r(1, 12, 14, 1, '#6a7280'); r(2, 15, 12, 1, '#24272e');
    if (alive) {
      r(3, 7, 2, 5, '#5a6270'); r(11, 7, 2, 5, '#5a6270'); r(3, 7, 1, 5, '#8a94a2');
      const w = [2, 4, 6, 8, 8, 8, 6, 4, 2, 2];
      w.forEach((ww, i) => { const x = 8 - ww / 2, y = 1 + i; r(x, y, ww, 1, '#5ae0ff'); r(x, y, 1, 1, '#e0fbff'); r(x + ww - 1, y, 1, 1, '#1e86ae'); });
      r(6, 3, 2, 3, '#e0fbff');
    } else {
      [[3, 9, 3, 3], [7, 10, 3, 2], [10, 8, 3, 4], [5, 7, 2, 2], [9, 6, 2, 2]].forEach(([x, y, ww, h], i) => r(x, y, ww, h, i % 2 ? '#6a6f78' : '#9aa0aa'));
      r(6, 11, 4, 1, '#24272e');
    }
    return c; };
  const power = {};
  POWERS.forEach(k => { const c = cv(16, 16), [, r] = pen(c);
    r(1, 0, 14, 16, '#1b1734'); r(0, 1, 16, 14, '#1b1734'); r(1, 1, 14, 14, '#f4efe6'); r(2, 2, 12, 12, '#2a2450');
    GLYPHS[k].forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') r(4 + x, 4 + y, 1, 1, POWER_COL[k]); }));
    power[k] = c; });
  TILES = { brick, steel, water, forest, ground, core: core(true), coreDead: core(false), power };
  return TILES;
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
  api.fire = () => tone(720, .07, 'square', .045, -380);
  api.brick = () => noise(.09, .16, 2200, 300);
  api.steel = () => tone(1500, .05, 'square', .035, -400);
  api.dent = () => tone(300, .08, 'triangle', .1, 200);
  api.boom = () => noise(.42, .32, 1400, 70);
  api.bigboom = () => { noise(.9, .4, 900, 40); tone(110, .5, 'sawtooth', .06, -70); };
  api.powerUp = () => seq([660, 880, 1175], .06, 'triangle', .07);
  api.pickup = () => seq([523, 659, 784, 1047, 1319], .05, 'square', .05);
  api.stage = () => seq([392, 0, 523, 587, 659, 0, 587, 784, 0, 988], .1, 'square', .05);
  api.over = () => seq([523, 466, 392, 349, 294, 262], .18, 'triangle', .09);
  api.clear = () => seq([523, 659, 784, 659, 784, 1047], .09, 'square', .05);
  api.close = () => { try { ac && ac.close(); } catch (e) {} ac = null; };
  return api;
}

/* ---------- world state ---------- */
const idx = (x, y) => y * N + x;
function newState() {
  return { grid: new Uint8Array(N * N), base: true, tanks: [], bullets: [], fx: [], pops: [], sparks: [], power: null,
    frame: 0, freezeT: 0, fortT: 0, stage: 0, loop: 0, roster: [], spawned: 0, killed: 0, spawnT: 0, spawnPt: 0,
    players: [], twoP: false, kills: [[0, 0, 0, 0], [0, 0, 0, 0]], dirty: true, water: [], forestLayer: null, terrain: cv(F, F), lostT: 0, clearT: 0 };
}
function cellAt(st, x, y) { return (x < 0 || y < 0 || x >= N || y >= N) ? -1 : st.grid[idx(x, y)]; }
function setRing(st, type) {
  for (let y = 46; y < 52; y++) for (let x = 22; x < 30; x++) {
    if (x >= 24 && x < 28 && y >= 48) continue;
    st.grid[idx(x, y)] = type;
  }
  st.dirty = true;
}
function loadMap(st, n) {
  const map = STAGES[n % STAGES.length].map, K = { B: BRICK, S: STEEL, W: WATER, F: FOREST };
  st.grid.fill(0);
  for (let ty = 0; ty < 13; ty++) for (let tx = 0; tx < 13; tx++) {
    const t = K[map[ty][tx]] || EMPTY;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) st.grid[idx(tx * 4 + x, ty * 4 + y)] = t;
  }
  setRing(st, BRICK);
  for (let y = 48; y < 52; y++) for (let x = 24; x < 28; x++) st.grid[idx(x, y)] = BASE;
  const T = tiles();
  st.water = []; st.forestLayer = cv(F, F); const [fg] = pen(st.forestLayer);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const t = st.grid[idx(x, y)];
    if (t === WATER) st.water.push([x, y]);
    if (t === FOREST) fg.drawImage(T.forest, (x * 4) % 16, (y * 4) % 16, 4, 4, x * 4, y * 4, 4, 4);
  }
  st.base = true; st.dirty = true;
}
function makeTank(x, y, dir, opt) {
  return Object.assign({ x, y, dir, speed: .9, anim: 0, cool: 0, shield: 0, stun: 0, hp: 1, type: -1, pi: -1, carrier: false, aiT: 60, maxB: 1, bspd: 3, power: false, dead: false, hitT: 0 }, opt);
}
function terrainBlocked(st, x, y, w, h, test) {
  const x0 = Math.floor(x / 4), y0 = Math.floor(y / 4), x1 = Math.floor((x + w - .01) / 4), y1 = Math.floor((y + h - .01) / 4);
  for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) if (test(cellAt(st, cx, cy))) return true;
  return false;
}
const tankSolid = t => t === BRICK || t === STEEL || t === WATER || t === BASE || t === -1;
const bulletSolid = t => t === BRICK || t === STEEL || t === BASE;
const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
function canBe(st, t, x, y) {
  if (x < 0 || y < 0 || x > F - 16 || y > F - 16) return false;
  if (terrainBlocked(st, x, y, 16, 16, tankSolid)) return false;
  for (const o of st.tanks) {
    if (o === t || o.dead) continue;
    if (overlap(x, y, 16, 16, o.x, o.y, 16, 16) && !overlap(t.x, t.y, 16, 16, o.x, o.y, 16, 16)) return false;
  }
  return true;
}
function turn(st, t, dir) {
  if (t.dir === dir) return;
  if ((t.dir & 1) !== (dir & 1)) {
    const vertical = !(dir & 1), v = vertical ? t.x : t.y, opts = [Math.round(v / 8) * 8, Math.floor(v / 8) * 8, Math.ceil(v / 8) * 8];
    for (const s of opts) { const nx = vertical ? s : t.x, ny = vertical ? t.y : s; if (canBe(st, t, nx, ny)) { t.x = nx; t.y = ny; break; } }
  }
  t.dir = dir;
}
function moveTank(st, t, dir, mult) {
  turn(st, t, dir);
  let rem = t.speed * (mult || 1), moved = false;
  while (rem > 0.001) {
    const s = Math.min(1, rem), nx = t.x + DX[dir] * s, ny = t.y + DY[dir] * s;
    if (canBe(st, t, nx, ny)) { t.x = nx; t.y = ny; moved = true; rem -= s; } else break;
  }
  if (moved) t.anim++;
  return moved;
}
function fire(st, t, snd) {
  let n = 0; for (const b of st.bullets) if (b.owner === t && !b.dead) n++;
  if (n >= t.maxB || t.cool > 0) return false;
  st.bullets.push({ x: t.x + 8 + DX[t.dir] * 7, y: t.y + 8 + DY[t.dir] * 7, dir: t.dir, spd: t.bspd, owner: t, pi: t.pi, power: t.power, dead: false });
  t.cool = t.pi >= 0 ? 14 : 28;
  if (t.pi >= 0 && snd) snd.fire();
  return true;
}
function applyLevel(t, lvl) { t.bspd = lvl >= 1 ? 5 : 3; t.maxB = lvl >= 2 ? 2 : 1; t.power = lvl >= 3; }
function spawnPlayer(st, i) {
  const pl = st.players[i], [x, y] = PSPAWN[i];
  const t = makeTank(x, y, 0, { pi: i, speed: .9, shield: 180 }); applyLevel(t, pl.level);
  pl.tank = t; st.tanks.push(t);
}
function buildRoster(n, rng) {
  const counts = STAGES[n % STAGES.length].roster, list = [];
  counts.forEach((c, k) => { for (let i = 0; i < c; i++) list.push(k); });
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}

/* ---------- rendering ---------- */
function digits(r, num, x, y, col) {
  const s = String(num); let cx = x - s.length * 2;
  for (const ch of s) { const d = DIGITS[+ch]; for (let i = 0; i < 15; i++) if (d[i] === '1') r(cx + i % 3, y + Math.floor(i / 3), 1, 1, col); cx += 4; }
}
function render(g, st) {
  const T = tiles(), r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  g.imageSmoothingEnabled = false;
  g.drawImage(T.ground, 0, 0);
  if (st.dirty) {
    const tg = st.terrain.getContext('2d'); tg.clearRect(0, 0, F, F);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const t = st.grid[idx(x, y)], src = t === BRICK ? T.brick : t === STEEL ? T.steel : null;
      if (src) tg.drawImage(src, (x * 4) % 16, (y * 4) % 16, 4, 4, x * 4, y * 4, 4, 4);
    }
    st.dirty = false;
  }
  const wf = T.water[(st.frame >> 5) & 1];
  for (const [x, y] of st.water) g.drawImage(wf, (x * 4) % 16, (y * 4) % 16, 4, 4, x * 4, y * 4, 4, 4);
  g.drawImage(st.terrain, 0, 0);
  g.drawImage(st.base ? T.core : T.coreDead, 96, 192);
  if (st.base && (st.frame >> 4) % 2) r(103, 194, 2, 1, '#ffffff');
  for (const t of st.tanks) {
    if (t.dead) continue;
    if (t.stun > 0 && (st.frame >> 2) % 2) continue;
    let pal, kind;
    if (t.pi >= 0) { pal = t.pi ? 'p2' : 'p1'; kind = 'player'; }
    else { const ty = TYPES[t.type]; kind = ty.key; pal = ty.key === 'heavy' ? 'heavy' + t.hp : ty.key; if (t.carrier && (st.frame >> 3) % 2) pal = 'flash'; if (t.hitT > 0) pal = 'flash'; }
    g.drawImage(tankSprite(pal, kind, t.dir, (t.anim >> 2) & 1), Math.round(t.x), Math.round(t.y));
    if (st.freezeT > 0 && t.pi < 0) { r(Math.round(t.x) + 2, Math.round(t.y) - 2, 12, 1, '#bfe9ff'); }
  }
  for (const b of st.bullets) {
    if (b.dead) continue; const x = Math.round(b.x), y = Math.round(b.y);
    r(x - 2, y - 2, 4, 4, b.pi >= 0 ? '#ffe9a0' : '#ff9a8a'); r(x - 1, y - 1, 2, 2, '#ffffff');
  }
  g.drawImage(st.forestLayer, 0, 0);
  for (const t of st.tanks) if (!t.dead && t.shield > 0) ring(r, Math.round(t.x) + 8, Math.round(t.y) + 8, 11, (st.frame >> 2) % 2 ? '#9ee8ff' : '#ffffff', st.frame >> 1);
  for (const s of st.sparks) {
    const L = 1 + Math.abs(((s.t >> 1) % 10) - 5), cx = s.x + 8, cy = s.y + 8, col = (s.t >> 2) % 2 ? '#ffffff' : '#5ae0ff';
    r(cx - L, cy, 2 * L + 1, 1, col); r(cx, cy - L, 1, 2 * L + 1, col);
    const d = Math.max(1, L - 2); r(cx - d, cy - d, 1, 1, col); r(cx + d, cy - d, 1, 1, col); r(cx - d, cy + d, 1, 1, col); r(cx + d, cy + d, 1, 1, col);
  }
  for (const e of st.fx) {
    const p = e.t / e.life, cx = Math.round(e.x), cy = Math.round(e.y);
    if (e.big) {
      const rad = Math.round(4 + 10 * Math.sin(Math.min(1, p * 1.4) * Math.PI / 2));
      disc(r, cx, cy, rad, p > .7 ? '#7a2a14' : '#ff6a2a'); disc(r, cx, cy, Math.max(1, rad - 3), '#ffc23a'); disc(r, cx, cy, Math.max(0, rad - 7), '#fff6c8');
      if (p < .6) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + e.x; r(Math.round(cx + Math.cos(a) * (rad + 2)), Math.round(cy + Math.sin(a) * (rad + 2)), 2, 2, '#ffd23a'); }
    } else {
      const rad = 1 + Math.round(4 * Math.sin(p * Math.PI)); disc(r, cx, cy, rad, '#ffb43a'); disc(r, cx, cy, Math.max(0, rad - 2), '#fff6c8');
    }
  }
  if (st.power && (st.power.t > 180 || (st.frame >> 3) % 2)) g.drawImage(T.power[st.power.type], st.power.x, st.power.y);
  for (const p of st.pops) digits(r, p.v, Math.round(p.x), Math.round(p.y - (40 - p.t) / 6), '#ffffff');
  if (st.freezeT > 0) { g.fillStyle = 'rgba(150,210,255,.08)'; g.fillRect(0, 0, F, F); }
}

/* ---------- a posed scene for covers and the title screen ---------- */
function posedState() {
  const st = newState(); loadMap(st, 0);
  st.tanks.push(makeTank(64, 144, 0, { pi: 0, shield: 60 }));
  st.tanks.push(makeTank(144, 160, 3, { pi: 1 }));
  st.tanks.push(makeTank(64, 64, 2, { type: 1 }));
  st.tanks.push(makeTank(176, 96, 3, { type: 3, hp: 4 }));
  st.tanks.push(makeTank(112, 32, 2, { type: 2, carrier: true }));
  st.bullets.push({ x: 72, y: 118, dir: 0, pi: 0, dead: false });
  st.bullets.push({ x: 160, y: 104, dir: 3, pi: -1, dead: false });
  st.fx.push({ x: 72, y: 88, t: 8, life: 30, big: true });
  st.power = { type: 'star', x: 24, y: 120, t: 600 };
  st.pops.push({ x: 120, y: 60, v: 300, t: 30 });
  st.sparks.push({ x: 0, y: 0, t: 10 });
  st.frame = 8;
  return st;
}

/* ---------- styles for the game shell ---------- */
const CSS = `
.io{--io-ink:#f4efe6;--io-dim:#b9b2d6;--io-panel:#1d1936;--io-edge:#3a3466;display:grid;grid-template-columns:minmax(0,1fr) 210px;gap:20px;align-items:start;color:var(--io-ink);font:15px/1.5 "Chakra Petch",system-ui,sans-serif}
.io *{box-sizing:border-box;min-width:0}
.io-cab{background:linear-gradient(#2a2450,#1d1936);border:2px solid var(--io-edge);border-radius:18px;padding:14px;box-shadow:inset 0 2px 0 rgba(255,255,255,.08)}
.io-screen{position:relative;width:100%;max-width:min(640px,calc(100svh - 170px));min-width:240px;aspect-ratio:1;margin-inline:auto;background:#000;border-radius:6px;outline:4px solid #0b0a16;overflow:hidden}
.io-screen canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;display:block}
.io-ov{position:absolute;inset:0;display:grid;place-items:center;padding:6%;text-align:center;background:radial-gradient(circle at 50% 45%,rgba(14,12,30,.72),rgba(14,12,30,.9))}
.io-ov[hidden]{display:none!important}
.io-ov .px{font-family:"Press Start 2P",monospace;line-height:1.4}
.io-logo{font-size:clamp(18px,5.2vw,34px);color:#f2a516;text-shadow:3px 3px 0 #7a2a14,6px 6px 0 #0b0a16;margin:0 0 .4em}
.io-big{font-size:clamp(15px,3.6vw,22px);margin:0 0 .6em;color:#fff}
.io-sub{color:var(--io-dim);margin:0 0 1.1em;font-size:15px}
.io-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.io-btn{font:13px "Press Start 2P",monospace;min-height:44px;padding:12px 16px;border-radius:10px;border:2px solid #0b0a16;background:#f2a516;color:#1b1206;cursor:pointer;box-shadow:0 4px 0 #7a4a06}
.io-btn.alt{background:#3fbf6a;box-shadow:0 4px 0 #1d6e3a;color:#06170c}
.io-btn.ghost{background:#2a2450;color:#f4efe6;box-shadow:0 4px 0 #0b0a16;border-color:#3a3466}
.io-btn:hover{filter:brightness(1.08)}.io-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #0b0a16}
.io-btn:focus-visible{outline:3px solid #5ae0ff;outline-offset:2px}
.io-keys{margin-top:1.2em;font-size:13px;color:var(--io-dim)}
.io-keys kbd{font:12px "Press Start 2P",monospace;background:#2a2450;border:1px solid #4a4380;border-radius:4px;padding:2px 5px;color:#fff}
.io-tally{border-collapse:collapse;margin:0 auto 1em;font-size:14px}
.io-tally td,.io-tally th{padding:4px 10px;text-align:right}.io-tally th{color:var(--io-dim);font-weight:500}.io-tally td:first-child{text-align:left}
.io-hud{background:var(--io-panel);border:2px solid var(--io-edge);border-radius:14px;padding:14px;display:grid;gap:14px}
.io-hud h3{margin:0;font:12px "Press Start 2P",monospace;color:var(--io-dim);font-weight:400}
.io-stage b{display:block;font:20px "Press Start 2P",monospace;color:#f2a516;margin-top:6px}
.io-stage span{color:var(--io-dim);font-size:14px}
.io-foes{display:grid;grid-template-columns:repeat(10,14px);gap:3px;margin-top:8px}
.io-foes i{width:14px;height:14px;background:var(--io-foe) center/100% no-repeat;image-rendering:pixelated}
.io-foes i.gone{opacity:.15}
.io-pl{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;align-items:center}
.io-pl .tag{font:12px "Press Start 2P",monospace;padding:5px 6px;border-radius:5px;color:#140d02;background:#f2a516}
.io-pl.p2 .tag{background:#3fbf6a}
.io-pl .sc{font:14px "Press Start 2P",monospace;text-align:right;font-variant-numeric:tabular-nums}
.io-pl .meta{grid-column:1/-1;color:var(--io-dim);font-size:14px;display:flex;justify-content:space-between;gap:8px}
.io-pl.off{opacity:.4}
.io-row{display:flex;gap:8px;flex-wrap:wrap}
.io-row .io-btn{font-size:11px;min-height:40px;padding:10px 12px;flex:1}
.io-status{min-height:1.5em;color:#5ae0ff;font-size:14px}
.io-pad{display:none;grid-column:1/-1;justify-content:space-between;align-items:center;gap:16px;padding:6px 4px;user-select:none;-webkit-user-select:none;touch-action:none}
.io-dpad{display:grid;grid-template-columns:repeat(3,58px);grid-template-rows:repeat(3,58px);gap:4px}
.io-dpad button,.io-fire{border:2px solid #0b0a16;background:#2a2450;color:#f4efe6;border-radius:12px;font:16px "Press Start 2P",monospace;touch-action:none}
.io-dpad button:active,.io-dpad button.on{background:#4a4380}
.io-fire{width:96px;height:96px;border-radius:50%;background:#e0412c;box-shadow:0 5px 0 #7a160c;color:#fff;font-size:12px}
.io-fire.on{transform:translateY(4px);box-shadow:0 1px 0 #7a160c}
@media (max-width:760px){.io{grid-template-columns:minmax(0,1fr);gap:12px}.io-cab{padding:8px;border-radius:14px}
 .io-screen{max-width:min(100%,max(240px,calc(100svh - 360px)))}
 .io-pad{order:2}.io-hud{order:3;grid-template-columns:repeat(2,minmax(0,1fr));padding:10px;gap:10px}.io-hud .wide{grid-column:1/-1}
 .io-foes{grid-template-columns:repeat(20,minmax(0,12px));gap:2px}.io-foes i{width:12px;height:12px}}
@media (pointer:coarse),(max-width:760px){.io-pad{display:flex}}
`;

/* ---------- the game ---------- */
function mount(host, opts) {
  opts = opts || {};
  if (!document.getElementById('io-style')) { const s = document.createElement('style'); s.id = 'io-style'; s.textContent = CSS; document.head.appendChild(s); }
  const foeIcon = tankSprite('grunt', 'grunt', 0, 0).toDataURL();
  host.innerHTML = `
  <div class="io" style="--io-foe:url(${foeIcon})">
    <div class="io-cab"><div class="io-screen">
      <canvas width="${F}" height="${F}" aria-label="Iron Outpost playfield"></canvas>
      <div class="io-ov"></div>
    </div></div>
    <aside class="io-hud" aria-live="polite">
      <div class="io-stage"><h3>Stage</h3><b data-k="stage">1</b><span data-k="sname"></span></div>
      <div class="wide"><h3>Raiders left</h3><div class="io-foes" data-k="foes"></div></div>
      <div class="io-pl p1"><span class="tag">P1</span><span class="sc" data-k="s0">0</span><div class="meta"><span data-k="l0"></span><span data-k="v0"></span></div></div>
      <div class="io-pl p2 off"><span class="tag">P2</span><span class="sc" data-k="s1">0</span><div class="meta"><span data-k="l1"></span><span data-k="v1"></span></div></div>
      <div class="wide"><h3>High score</h3><div class="io-status"><span data-k="hi">0</span></div><div class="io-status" data-k="msg"></div></div>
      <div class="io-row wide"><button class="io-btn ghost" data-a="pause">Pause</button><button class="io-btn ghost" data-a="mute">Sound on</button></div>
    </aside>
    <div class="io-pad">
      <div class="io-dpad">
        <span></span><button data-d="0" aria-label="Up">▲</button><span></span>
        <button data-d="3" aria-label="Left">◀</button><span></span><button data-d="1" aria-label="Right">▶</button>
        <span></span><button data-d="2" aria-label="Down">▼</button><span></span>
      </div>
      <button class="io-fire" data-fire aria-label="Fire">FIRE</button>
    </div>
  </div>`;
  const cvs = host.querySelector('canvas'), g = cvs.getContext('2d'), ov = host.querySelector('.io-ov');
  const K = {}; host.querySelectorAll('[data-k]').forEach(el => K[el.dataset.k] = el);
  const snd = Sound();
  let st = posedState(), mode = 'title', modeT = 0, paused = false, raf = 0, last = 0, acc = 0, hudKey = '';
  let hi = 0; try { hi = +localStorage.getItem('ironOutpostHi') || 0; } catch (e) {}
  const rng = Math.random;

  /* input */
  const held = [{ dirs: [], fire: false }, { dirs: [], fire: false }];
  const KEYS = { KeyW: [0, 0], KeyD: [0, 1], KeyS: [0, 2], KeyA: [0, 3], Space: [0, 'f'], KeyJ: [0, 'f'],
    ArrowUp: [1, 0], ArrowRight: [1, 1], ArrowDown: [1, 2], ArrowLeft: [1, 3], Enter: [1, 'f'], NumpadEnter: [1, 'f'], Numpad0: [1, 'f'], ShiftRight: [1, 'f'] };
  function press(p, a, down) {
    const h = held[p];
    if (a === 'f') { h.fire = down; return; }
    h.dirs = h.dirs.filter(d => d !== a); if (down) h.dirs.push(a);
  }
  function onKey(e) {
    if (!host.isConnected || host.offsetParent === null) return;
    const down = e.type === 'keydown';
    if (down && (e.code === 'KeyP' || e.code === 'Escape')) { if (mode === 'play') togglePause(); e.preventDefault(); return; }
    if (down && mode === 'title' && !e.repeat) {
      if (e.code === 'Digit1' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); start(false); return; }
      if (e.code === 'Digit2') { e.preventDefault(); start(true); return; }
    }
    const m = KEYS[e.code]; if (!m) return;
    e.preventDefault();
    if (e.repeat) return;
    let p = m[0]; if (p === 1 && !st.twoP) p = 0;
    press(p, m[1], down);
    if (down && m[1] === 'f' && (mode === 'tally' || mode === 'over') && modeT > 60) advance();
  }
  window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
  const touchDirs = new Map();
  host.querySelectorAll('.io-dpad button').forEach(b => {
    const d = +b.dataset.d;
    const on = e => { e.preventDefault(); snd.wake(); b.classList.add('on'); touchDirs.set(e.pointerId, d); press(0, d, true); try { b.setPointerCapture(e.pointerId); } catch (_) {} };
    const off = e => { b.classList.remove('on'); touchDirs.delete(e.pointerId); press(0, d, false); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
  });
  const fb = host.querySelector('[data-fire]');
  fb.addEventListener('pointerdown', e => { e.preventDefault(); snd.wake(); fb.classList.add('on'); press(0, 'f', true); if ((mode === 'tally' || mode === 'over') && modeT > 60) advance(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => fb.addEventListener(ev, () => { fb.classList.remove('on'); press(0, 'f', false); }));
  host.querySelector('[data-a="pause"]').addEventListener('click', () => { if (mode === 'play') togglePause(); });
  const muteBtn = host.querySelector('[data-a="mute"]');
  muteBtn.addEventListener('click', () => { snd.muted = !snd.muted; muteBtn.textContent = snd.muted ? 'Sound off' : 'Sound on'; });
  ov.addEventListener('click', e => {
    const b = e.target.closest('[data-go]'); if (!b) return; snd.wake();
    const go = b.dataset.go;
    if (go === '1' || go === '2') start(go === '2');
    else if (go === 'next' || go === 'retry') advance();
    else if (go === 'resume') togglePause();
    else if (go === 'title') toTitle();
  });
  function onVis() { if (document.hidden && mode === 'play' && !paused) togglePause(); }
  document.addEventListener('visibilitychange', onVis);

  /* overlays */
  const KEYHELP = `<div class="io-keys"><kbd>WASD</kbd> + <kbd>Space</kbd> player one<br><kbd>Arrows</kbd> + <kbd>Enter</kbd> player two · <kbd>P</kbd> pause</div>`;
  function show(html) { ov.innerHTML = html; ov.hidden = !html; }
  function toTitle() {
    mode = 'title'; st = posedState(); paused = false;
    show(`<div><h2 class="px io-logo">IRON<br>OUTPOST</h2>
      <p class="io-sub">Guard the beacon. Twenty raiders roll in every stage.</p>
      <div class="io-btns"><button class="io-btn" data-go="1">1 Player</button><button class="io-btn alt" data-go="2">2 Players</button></div>${KEYHELP}</div>`);
  }
  function start(two) {
    snd.wake();
    st = newState(); st.twoP = two;
    st.players = [0, 1].slice(0, two ? 2 : 1).map(() => ({ score: 0, lives: 3, level: 0, tank: null, respawn: 0 }));
    held.forEach(h => { h.dirs = []; h.fire = false; });
    beginStage(0, 0);
  }
  function beginStage(n, loop) {
    st.stage = n; st.loop = loop; loadMap(st, n);
    st.tanks = []; st.bullets = []; st.fx = []; st.pops = []; st.sparks = []; st.power = null;
    st.freezeT = 0; st.fortT = 0; st.spawned = 0; st.killed = 0; st.spawnT = 40; st.spawnPt = 1; st.lostT = 0; st.clearT = 0;
    st.kills = [[0, 0, 0, 0], [0, 0, 0, 0]];
    st.roster = buildRoster(n, rng);
    st.players.forEach((pl, i) => { pl.tank = null; if (pl.lives > 0) spawnPlayer(st, i); });
    mode = 'intro'; modeT = 0;
    const s = STAGES[n];
    show(`<div><p class="px io-big">STAGE ${n + 1 + loop * STAGES.length}</p><p class="io-sub">${s.name}${loop ? ' · second tour, faster raiders' : ''}</p></div>`);
    snd.stage();
  }
  function togglePause() {
    paused = !paused;
    show(paused ? `<div><p class="px io-big">PAUSED</p><div class="io-btns"><button class="io-btn" data-go="resume">Resume</button><button class="io-btn ghost" data-go="title">Quit</button></div>${KEYHELP}</div>` : '');
  }
  function tally() {
    mode = 'tally'; modeT = 0; snd.clear();
    const rows = TYPES.map((t, k) => `<tr><td>${t.name}</td>${st.players.map((_, i) => `<td>${st.kills[i][k]} × ${t.pts}</td>`).join('')}</tr>`).join('');
    const tot = st.players.map((_, i) => `<td><b>${st.kills[i].reduce((a, v, k) => a + v * TYPES[k].pts, 0)}</b></td>`).join('');
    const last = st.stage === STAGES.length - 1;
    show(`<div><p class="px io-big">${last ? 'ALL OUTPOSTS HELD' : 'STAGE CLEAR'}</p>
      <table class="io-tally"><tr><th></th>${st.players.map((_, i) => `<th>P${i + 1}</th>`).join('')}</tr>${rows}<tr><td>Points</td>${tot}</tr></table>
      <div class="io-btns"><button class="io-btn" data-go="next">${last ? 'Second tour' : 'Next stage'}</button></div></div>`);
  }
  function gameOver() {
    mode = 'over'; modeT = 0; snd.over();
    const best = Math.max(...st.players.map(p => p.score));
    if (best > hi) { hi = best; try { localStorage.setItem('ironOutpostHi', String(hi)); } catch (e) {} }
    show(`<div><p class="px io-big" style="color:#ff6a4a">GAME OVER</p><p class="io-sub">${st.base ? 'Every tank was lost.' : 'The beacon fell.'} Reached stage ${st.stage + 1 + st.loop * STAGES.length}.</p>
      <div class="io-btns"><button class="io-btn" data-go="retry">Play again</button><button class="io-btn ghost" data-go="title">Title</button></div></div>`);
  }
  function advance() {
    if (mode === 'tally') { const n = st.stage + 1; beginStage(n % STAGES.length, st.loop + (n >= STAGES.length ? 1 : 0)); }
    else if (mode === 'over') start(st.twoP);
  }

  /* simulation */
  function addScore(pi, v, x, y) { if (pi < 0 || !st.players[pi]) return; st.players[pi].score += v; st.pops.push({ x, y, v, t: 40 }); }
  function boom(x, y, big) { st.fx.push({ x, y, t: 0, life: big ? 34 : 12, big }); }
  function spawnPower() {
    st.power = { type: POWERS[Math.floor(rng() * POWERS.length)], x: 8 * Math.floor(rng() * 24), y: 8 * (2 + Math.floor(rng() * 19)), t: 900 };
    snd.powerUp();
  }
  function killPlayer(t) {
    t.dead = true; boom(t.x + 8, t.y + 8, true); snd.bigboom();
    const pl = st.players[t.pi]; pl.tank = null; pl.lives--; pl.level = 0; if (pl.lives > 0) pl.respawn = 90;
  }
  function killEnemy(t, pi, silent) {
    t.dead = true; st.killed++; boom(t.x + 8, t.y + 8, true);
    if (!silent) { snd.boom(); addScore(pi, TYPES[t.type].pts, t.x + 8, t.y + 4); }
    if (pi >= 0) st.kills[pi][t.type]++;
  }
  function hitEnemy(t, pi) {
    if (t.carrier) { t.carrier = false; spawnPower(); }
    t.hp--;
    if (t.hp > 0) { t.hitT = 5; snd.dent(); return; }
    killEnemy(t, pi);
  }
  function loseBase() {
    if (!st.base) return; st.base = false; boom(104, 200, true); snd.bigboom(); st.lostT = 1;
  }
  function bulletTerrain(b) {
    const x = b.x, y = b.y; let hit = false, base = false;
    const x0 = Math.floor((x - 2) / 4), x1 = Math.floor((x + 1.99) / 4), y0 = Math.floor((y - 2) / 4), y1 = Math.floor((y + 1.99) / 4);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) { const t = cellAt(st, cx, cy); if (bulletSolid(t)) { hit = true; if (t === BASE) base = true; } }
    if (!hit) return false;
    if (base) { loseBase(); return true; }
    const vertical = !(b.dir & 1), depth = b.power ? 2 : 1;
    let cells = [];
    if (vertical) {
      const row = b.dir === 0 ? y0 : y1, a = Math.floor((x - 8) / 4), z = Math.floor((x + 7.99) / 4);
      for (let k = 0; k < depth; k++) for (let cx = a; cx <= z; cx++) cells.push([cx, row + DY[b.dir] * k]);
    } else {
      const col = b.dir === 3 ? x0 : x1, a = Math.floor((y - 8) / 4), z = Math.floor((y + 7.99) / 4);
      for (let k = 0; k < depth; k++) for (let cy = a; cy <= z; cy++) cells.push([col + DX[b.dir] * k, cy]);
    }
    let broke = false, steel = false;
    for (const [cx, cy] of cells) {
      const t = cellAt(st, cx, cy);
      if (t === BRICK || (t === STEEL && b.power)) { st.grid[idx(cx, cy)] = EMPTY; broke = true; }
      else if (t === STEEL) steel = true;
    }
    if (broke) { st.dirty = true; if (b.pi >= 0) snd.brick(); }
    else if (steel && b.pi >= 0) snd.steel();
    return true;
  }
  function updateBullets() {
    for (const b of st.bullets) {
      if (b.dead) continue;
      const steps = Math.ceil(b.spd / 2), s = b.spd / steps;
      for (let i = 0; i < steps && !b.dead; i++) {
        b.x += DX[b.dir] * s; b.y += DY[b.dir] * s;
        if (b.x < 2 || b.y < 2 || b.x > F - 2 || b.y > F - 2) { b.dead = true; boom(Math.max(2, Math.min(F - 2, b.x)), Math.max(2, Math.min(F - 2, b.y)), false); if (b.pi >= 0) snd.steel(); break; }
        if (bulletTerrain(b)) { b.dead = true; boom(b.x, b.y, false); break; }
        for (const t of st.tanks) {
          if (t.dead || t === b.owner || !overlap(b.x - 2, b.y - 2, 4, 4, t.x + 1, t.y + 1, 14, 14)) continue;
          if (t.pi < 0 && b.pi < 0) continue;            // raiders don't hit each other
          b.dead = true; boom(b.x, b.y, false);
          if (t.pi >= 0) { if (t.shield > 0) break; if (b.pi >= 0) { t.stun = 120; break; } killPlayer(t); }
          else hitEnemy(t, b.pi);
          break;
        }
        if (b.dead) break;
        for (const o of st.bullets) {
          if (o === b || o.dead || o.owner === b.owner) continue;
          if (overlap(b.x - 3, b.y - 3, 6, 6, o.x - 3, o.y - 3, 6, 6)) { b.dead = o.dead = true; boom(b.x, b.y, false); break; }
        }
      }
    }
    st.bullets = st.bullets.filter(b => !b.dead);
  }
  function aiDir(t) {
    const r = rng(); let tx, ty;
    if (r < .45) { tx = 96; ty = 192; }
    else if (r < .65) { const ps = st.tanks.filter(o => o.pi >= 0 && !o.dead); if (!ps.length) return Math.floor(rng() * 4); const p = ps[Math.floor(rng() * ps.length)]; tx = p.x; ty = p.y; }
    else return Math.floor(rng() * 4);
    const dx = tx - t.x, dy = ty - t.y;
    if (Math.abs(dx) > 4 && (rng() < .5 || Math.abs(dy) < 4)) return dx > 0 ? 1 : 3;
    return dy > 0 ? 2 : 0;
  }
  function updateEnemy(t) {
    if (st.freezeT > 0) return;
    const ty = TYPES[t.type], boost = 1 + st.loop * .15;
    t.aiT--;
    const moved = moveTank(st, t, t.dir, boost);
    if (!moved || t.aiT <= 0) {
      if (!moved && rng() < .5) fire(st, t);
      turn(st, t, aiDir(t)); t.aiT = 40 + Math.floor(rng() * 140);
    }
    if (t.cool <= 0 && rng() < (.022 + st.stage * .004 + st.loop * .01)) fire(st, t);
    t.bspd = ty.bspd;
  }
  function step() {
    st.frame++;
    if (mode === 'intro') { modeT++; if (modeT > 100) { mode = 'play'; show(''); } return; }
    if (mode !== 'play' || paused) { modeT++; return; }
    // enemy waves
    const maxOn = st.twoP ? 6 : 4, onField = st.tanks.filter(t => t.pi < 0 && !t.dead).length + st.sparks.length;
    st.spawnT--;
    if (st.spawned < 20 && onField < maxOn && st.spawnT <= 0) {
      const [x, y] = SPAWNS[st.spawnPt % 3]; st.spawnPt++;
      if (!st.tanks.some(o => !o.dead && overlap(x, y, 16, 16, o.x, o.y, 16, 16))) {
        st.sparks.push({ x, y, t: 48, type: st.roster[st.spawned], carrier: [3, 10, 17].includes(st.spawned) });
        st.spawned++; st.spawnT = Math.max(50, 170 - st.stage * 16 - st.loop * 25);
      } else st.spawnT = 8;
    }
    for (const s of st.sparks) {
      if (--s.t > 0) continue;
      if (st.tanks.some(o => !o.dead && overlap(s.x, s.y, 16, 16, o.x, o.y, 16, 16))) { s.t = 6; continue; }
      const ty = TYPES[s.type];
      st.tanks.push(makeTank(s.x, s.y, 2, { type: s.type, speed: ty.speed, bspd: ty.bspd, hp: ty.hp, carrier: s.carrier, aiT: 30 + Math.floor(rng() * 60) }));
      s.done = true;
    }
    st.sparks = st.sparks.filter(s => !s.done);
    // players
    st.players.forEach((pl, i) => {
      const t = pl.tank;
      if (!t) { if (pl.lives > 0 && pl.respawn > 0 && --pl.respawn === 0) { const [x, y] = PSPAWN[i]; if (st.tanks.some(o => !o.dead && overlap(x, y, 16, 16, o.x, o.y, 16, 16))) pl.respawn = 10; else spawnPlayer(st, i); } return; }
      if (t.shield > 0) t.shield--;
      if (t.stun > 0) { t.stun--; return; }
      const h = held[i], d = h.dirs.length ? h.dirs[h.dirs.length - 1] : -1;
      if (d >= 0) moveTank(st, t, d);
      if (h.fire) fire(st, t, snd);
    });
    for (const t of st.tanks) { if (t.cool > 0) t.cool--; if (t.hitT > 0) t.hitT--; if (t.pi < 0 && !t.dead) updateEnemy(t); }
    updateBullets();
    st.tanks = st.tanks.filter(t => !t.dead);
    // power-ups
    if (st.power) {
      const p = st.power;
      if (--p.t <= 0) st.power = null;
      else for (const t of st.tanks) {
        if (t.pi < 0 || !overlap(p.x + 2, p.y + 2, 12, 12, t.x, t.y, 16, 16)) continue;
        const pl = st.players[t.pi]; snd.pickup(); addScore(t.pi, 500, p.x + 8, p.y + 4);
        if (p.type === 'shield') t.shield = 600;
        if (p.type === 'freeze') st.freezeT = 600;
        if (p.type === 'fort') { setRing(st, STEEL); st.fortT = 1080; }
        if (p.type === 'star') { pl.level = Math.min(3, pl.level + 1); applyLevel(t, pl.level); }
        if (p.type === 'bomb') { st.tanks.filter(o => o.pi < 0).forEach(o => killEnemy(o, t.pi, true)); snd.bigboom(); st.tanks = st.tanks.filter(o => !o.dead); }
        if (p.type === 'life') pl.lives++;
        flash(POWER_NAMES[p.type] + '!');
        st.power = null; break;
      }
    }
    if (st.freezeT > 0) st.freezeT--;
    if (st.fortT > 0) { st.fortT--; if (st.fortT < 180 && st.fortT % 20 === 0) setRing(st, (st.fortT / 20) % 2 ? STEEL : BRICK); if (st.fortT === 0) setRing(st, BRICK); }
    st.fx.forEach(e => e.t++); st.fx = st.fx.filter(e => e.t < e.life);
    st.pops.forEach(p => p.t--); st.pops = st.pops.filter(p => p.t > 0);
    // end conditions
    if (st.lostT && ++st.lostT > 110) return gameOver();
    if (!st.lostT && st.players.every(p => p.lives <= 0 && !p.tank)) { st.lostT = 1; }
    if (st.killed >= 20 && !st.lostT && ++st.clearT > 150) tally();
  }
  let msgT = 0;
  function flash(m) { K.msg.textContent = m; msgT = 120; }
  function hud() {
    if (msgT > 0 && --msgT === 0) K.msg.textContent = '';
    const p = st.players, left = mode === 'title' ? 20 : 20 - st.spawned;
    const key = [mode, st.stage, st.loop, left, st.twoP, hi, st.freezeT > 0, ...p.map(x => [x.score, x.lives, x.level])].join('|');
    if (key === hudKey) return; hudKey = key;
    K.stage.textContent = mode === 'title' ? '–' : String(st.stage + 1 + st.loop * STAGES.length);
    K.sname.textContent = mode === 'title' ? 'Pick 1 or 2 players' : STAGES[st.stage].name + (st.freezeT > 0 ? ' · frozen' : '');
    if (K.foes.children.length !== 20) K.foes.innerHTML = '<i></i>'.repeat(20);
    [...K.foes.children].forEach((el, i) => el.classList.toggle('gone', i >= left));
    [0, 1].forEach(i => {
      const pl = p[i], box = K['s' + i].parentElement;
      box.classList.toggle('off', !pl);
      K['s' + i].textContent = pl ? String(pl.score) : '0';
      K['l' + i].textContent = pl ? `Tanks ${Math.max(0, pl.lives)}` : (i ? 'Press 2 to join' : '');
      K['v' + i].textContent = pl ? `Gun ${'★'.repeat(pl.level)}${'☆'.repeat(3 - pl.level)}` : '';
    });
    K.hi.textContent = String(Math.max(hi, ...p.map(x => x.score), 0));
  }
  function frameLoop(ts) {
    raf = requestAnimationFrame(frameLoop);
    if (!last) last = ts; acc += Math.min(100, ts - last); last = ts;
    let n = 0;
    while (acc >= 1000 / 60 && n < 4) { step(); acc -= 1000 / 60; n++; }
    if (mode === 'title') st.frame++;
    render(g, st); hud();
  }
  toTitle();
  raf = requestAnimationFrame(frameLoop);
  if (window.claude && window.claude.hot) { try { window.claude.hot.snapshot(() => ({})); } catch (e) {} }
  return {
    destroy() { cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); document.removeEventListener('visibilitychange', onVis); snd.close(); host.innerHTML = ''; },
    pause() { if (mode === 'play' && !paused) togglePause(); }
  };
}

function cover(canvas) {
  canvas.width = F; canvas.height = F;
  const g = canvas.getContext('2d'); render(g, posedState());
}

(window.ArcadeAttic = window.ArcadeAttic || { games: [], register(g) { this.games.push(g); } }).register({
  id: 'iron-outpost', title: 'Iron Outpost', genre: 'Tank defence', players: '1–2 players', stages: STAGES.length,
  blurb: 'Hold the beacon at the bottom of the map while raider tanks roll in from the north. Blast brick to open lanes, hide in the trees, and grab drops from the flashing tanks.',
  features: ['Six hand-built stages, then a faster second tour', 'Brick, steel, water and forest terrain', 'Six power-ups and four raider classes', 'Two players on one keyboard, or touch controls'],
  cover, mount
});
})();
