/* Scramble Cup: an original rough-and-tumble arcade soccer game for Arcade Attic.
   Every player, pitch, flag drawing and sound here is made in code for this shelf. */
(function () {
'use strict';

const W = 256, H = 192, FW = 640;
const RS = 4;                                              // canvas pixels per game pixel, for smooth sub-pixel movement
// menu soundtrack lives next to this script: games/audio/scramble-cup-menu.mp3
const MENU_TRACK = ((document.currentScript && document.currentScript.src) || 'games/scramble-cup.js').replace(/[^/]*$/, '') + 'audio/scramble-cup-menu.mp3';
const FX0 = 28, FX1 = 612, FY0 = 54, FY1 = 184, CX = 320, CY = 119;
const GY0 = CY - 24, GY1 = CY + 24, GH = 21, GD = 17;      // goal mouth, crossbar height, net depth
const MIN_FR = 80;                                         // frames per match minute: 90 minutes is 2 minutes of play
const INK = '#0b0a16';

/* ---------- language: Vietnamese by default, English on request (remembered per browser) ---------- */
const STR = {
  vi: {
    rounds: ['Tứ kết', 'Bán kết', 'Chung kết'],
    sup: { rocket: 'Sao Chổi', zigzag: 'Sấm Sét', hop: 'Thỏ Nhảy', curve: 'Chuối Xoáy' },
    pitch: 'Sân Scramble Cup', kickoffH: 'Giao bóng', superH: 'Siêu cú sút', cupsH: 'Cúp đã giành', guideH: 'Hướng dẫn',
    guide: [
      ['Người chơi 1', [[['W', 'A', 'S', 'D'], 'Di chuyển'], [['J'], 'Chuyền / xoạc bóng'], [['K'], 'Sút'], [['L', 'Space'], 'Nhảy']]],
      ['Người chơi 2', [[['←', '↑', '↓', '→'], 'Di chuyển'], [['.'], 'Chuyền / xoạc bóng'], [['/'], 'Sút'], [['Shift'], 'Nhảy']]],
      ['Khác', [[['P'], 'Tạm dừng'], [['M'], 'Bật / tắt nhạc']]]
    ],
    guideTips: ['Đứng sát người giữ bóng rồi bấm sút: túm áo và tát!', 'Thanh siêu nhấp nháy: cú sút tiếp theo là siêu cú sút.'],
    pause: 'Dừng', soundOn: 'Âm: bật', soundOff: 'Âm: tắt', musicOn: 'Nhạc: bật', musicOff: 'Nhạc: tắt',
    move: 'Di chuyển', passA: 'Chuyền hoặc xoạc', shootA: 'Sút', jumpA: 'Nhảy', pass: 'CHUYỀN', shoot: 'SÚT', jump: 'NHẢY',
    keys: `<kbd>WASD</kbd> di chuyển · <kbd>J</kbd> chuyền hoặc xoạc bóng · <kbd>K</kbd> sút (sát người giữ bóng: túm áo và tát!) · <kbd>L</kbd>/<kbd>Space</kbd> nhảy<br>
    Người chơi 2: <kbd>Mũi tên</kbd> · <kbd>.</kbd> chuyền/xoạc · <kbd>/</kbd> sút · <kbd>Shift</kbd> nhảy<br>Khi thanh siêu nhấp nháy, cú sút tiếp theo là siêu cú sút · <kbd>P</kbd> tạm dừng · <kbd>M</kbd> bật/tắt nhạc`,
    blurb: 'Chọn một đội VCS, rồi xô đẩy, xoạc bóng và tung siêu cú sút để giành cúp. Không trọng tài, không phạm lỗi.',
    friendlyB: '1P Giao hữu', cupB: '1P Tranh cúp', versusB: '2P Đối đầu',
    pickOpp: 'CHỌN ĐỐI THỦ', pickYours: 'CHỌN ĐỘI CỦA BẠN', playerN: n => `NGƯỜI CHƠI ${n}`, pickA: 'CHỌN ĐỘI', teams: 'Các đội', you: 'BẠN',
    superOf: s => `Siêu cú sút: ${s}`, gk: 'TM', speed: 'Tốc độ', power: 'Lực sút', skill: 'Kỹ thuật', keeper: 'Thủ môn',
    keysP2: '<kbd>Mũi tên</kbd> di chuyển · <kbd>.</kbd> hoặc <kbd>Enter</kbd> để chọn',
    keysP1: '<kbd>WASD</kbd> hoặc mũi tên để di chuyển · <kbd>J</kbd> hoặc <kbd>Enter</kbd> để chọn', back: '<kbd>Esc</kbd> quay lại',
    friendlyH: 'GIAO HỮU', toughQ: (a, b) => `${a} gặp ${b}. Máy chơi khó đến mức nào?`,
    easy: 'Dễ', normal: 'Thường', hard: 'Khó', title: 'Về menu',
    against: (a, b) => `${a} gặp ${b}.`, winCup: 'Thắng trận này là cúp thuộc về bạn.', winThrough: 'Thắng để đi tiếp.', kickoffB: 'Bắt đầu',
    paused: 'TẠM DỪNG', resume: 'Tiếp tục', quit: 'Về menu',
    fullTime: 'HẾT GIỜ', wins: (w, gold) => `${w} thắng${gold ? ' nhờ bàn thắng vàng' : ''}!`, rematch: 'Đá lại', newTeams: 'Đổi đội',
    out: 'BỊ LOẠI', beatYou: (b, r) => `${b} đã loại bạn ở ${r}. Đừng nản, làm lại nào!`, replay: 'Đá lại trận', newCup: 'Giải mới',
    youWin: 'CHIẾN THẮNG!', through: (a, r) => `${a} vào ${r}.`, next: 'Trận tiếp',
    champs: 'VÔ ĐỊCH!', lift: (a, n) => `${a} nâng cao Scramble Cup! Bạn đã có ${n} chiếc cúp trên kệ.`,
    scoresFor: (p, t) => `${p} ghi bàn cho ${t}!`, ownGoalMsg: t => `Phản lưới nhà! ${t} được hưởng bàn thắng.`,
    versusH: 'Đối đầu', friendlyLv: ['Giao hữu · Dễ', 'Giao hữu · Thường', 'Giao hữu · Khó'], pickTeam: 'Chọn một đội',
    golden: 'Bàn thắng vàng', clockOf: m => `${m}' / 90`, ready: s => `${s} sẵn sàng!`,
    // drawn on the pitch with the pixel font (accents are drawn too)
    cKick: 'GIAO BÓNG', cGolden: 'BÀN THẮNG VÀNG', cSuper: 'SIÊU CÚ SÚT!', cSteal: 'CƯỚP!', cHeader: 'ĐÁNH ĐẦU!', cVolley: 'VÔ LÊ!',
    cSaved: 'CỨU THUA!', cParry: 'ĐẤM BÓNG', cPost: 'CỘT DỌC!', cWham: 'BỤP!', cBlock: 'CHẶN', cGoal: 'VÀO!', cScores: n => `${n} GHI BÀN`,
    cOwn: 'PHẢN LƯỚI', cNext: 'AI GHI BÀN SẼ THẮNG', cFull: 'HẾT GIỜ',
    cGrab: 'TÚM!', cSlap: 'BẠT TAI!', cPunch: 'BỐP!', cKO: 'HẠ GỤC!', cCry: 'HU HU!',
    cMob: 'HỘI ĐỒNG!', cMobSub: 'TÁT QUÁ 3 LẦN', cZombie: 'XÁC SỐNG!'
  },
  en: {
    rounds: ['Quarter-final', 'Semi-final', 'Final'],
    sup: { rocket: 'Comet Drive', zigzag: 'Thunder Zig', hop: 'Bunny Hop', curve: 'Banana Swirl' },
    pitch: 'Scramble Cup pitch', kickoffH: 'Kick off', superH: 'Super shot', cupsH: 'Cups won', guideH: 'How to play',
    guide: [
      ['Player 1', [[['W', 'A', 'S', 'D'], 'Move'], [['J'], 'Pass / slide tackle'], [['K'], 'Shoot'], [['L', 'Space'], 'Jump']]],
      ['Player 2', [[['←', '↑', '↓', '→'], 'Move'], [['.'], 'Pass / slide tackle'], [['/'], 'Shoot'], [['Shift'], 'Jump']]],
      ['Other', [[['P'], 'Pause'], [['M'], 'Music on / off']]]
    ],
    guideTips: ['Shoot next to a ball carrier: grab and slap!', 'Super bar flashing: your next shot is a super shot.'],
    pause: 'Pause', soundOn: 'Sound on', soundOff: 'Sound off', musicOn: 'Music on', musicOff: 'Music off',
    move: 'Move', passA: 'Pass or tackle', shootA: 'Shoot', jumpA: 'Jump', pass: 'PASS', shoot: 'SHOOT', jump: 'JUMP',
    keys: `<kbd>WASD</kbd> move · <kbd>J</kbd> pass or slide tackle · <kbd>K</kbd> shoot (next to a ball carrier: grab and slap!) · <kbd>L</kbd>/<kbd>Space</kbd> jump<br>
    Player two: <kbd>Arrows</kbd> · <kbd>.</kbd> pass/tackle · <kbd>/</kbd> shoot · <kbd>Shift</kbd> jump<br>When the super bar flashes, your next shot is a super shot · <kbd>P</kbd> pause · <kbd>M</kbd> music on/off`,
    blurb: 'Pick a VCS team, then shove, slide and super-shoot your way to the trophy. No referee, no fouls.',
    friendlyB: '1P Friendly', cupB: '1P Cup run', versusB: '2P Versus',
    pickOpp: 'PICK YOUR OPPONENT', pickYours: 'PICK YOUR TEAM', playerN: n => `PLAYER ${n}`, pickA: 'PICK A TEAM', teams: 'Teams', you: 'YOU',
    superOf: s => `Super shot: ${s}`, gk: 'GK', speed: 'Speed', power: 'Shot', skill: 'Skill', keeper: 'Keeper',
    keysP2: '<kbd>Arrows</kbd> move · <kbd>.</kbd> or <kbd>Enter</kbd> to pick',
    keysP1: '<kbd>WASD</kbd> or arrows to move · <kbd>J</kbd> or <kbd>Enter</kbd> to pick', back: '<kbd>Esc</kbd> back',
    friendlyH: 'FRIENDLY', toughQ: (a, b) => `${a} against ${b}. How tough should the CPU be?`,
    easy: 'Easy', normal: 'Normal', hard: 'Hard', title: 'Title',
    against: (a, b) => `${a} against ${b}.`, winCup: 'Win this and the cup is yours.', winThrough: 'Win to go through.', kickoffB: 'Kick off',
    paused: 'PAUSED', resume: 'Resume', quit: 'Quit to title',
    fullTime: 'FULL TIME', wins: (w, gold) => `${w} win${gold ? ' with a golden goal' : ''}!`, rematch: 'Rematch', newTeams: 'New teams',
    out: 'KNOCKED OUT', beatYou: (b, r) => `${b} beat you in the ${r}. Shake it off and go again.`, replay: 'Replay match', newCup: 'New cup',
    youWin: 'YOU WIN!', through: (a, r) => `${a} go through to the ${r}.`, next: 'Next match',
    champs: 'CHAMPIONS!', lift: (a, n) => `${a} lift the Scramble Cup! That makes ${n} ${n === 1 ? 'cup' : 'cups'} on your shelf.`,
    scoresFor: (p, t) => `${p} scores for ${t}!`, ownGoalMsg: t => `Own goal! ${t} take it.`,
    versusH: 'Versus', friendlyLv: ['Friendly · Easy', 'Friendly · Normal', 'Friendly · Hard'], pickTeam: 'Pick a team',
    golden: 'Golden goal', clockOf: m => `${m}' of 90`, ready: s => `${s} ready!`,
    cKick: 'KICK OFF', cGolden: 'GOLDEN GOAL', cSuper: 'SUPER SHOT!', cSteal: 'STEAL!', cHeader: 'HEADER!', cVolley: 'VOLLEY!',
    cSaved: 'SAVED!', cParry: 'PARRY', cPost: 'POST!', cWham: 'WHAM!', cBlock: 'BLOCK', cGoal: 'GOAL!', cScores: n => `${n} SCORES`,
    cOwn: 'OWN GOAL', cNext: 'NEXT GOAL WINS', cFull: 'FULL TIME',
    cGrab: 'GOTCHA!', cSlap: 'SLAP!', cPunch: 'POW!', cKO: 'K.O.!', cCry: 'WAAH!',
    cMob: 'BEATDOWN!', cMobSub: 'SLAPPED ONE TOO MANY', cZombie: 'ZOMBIE!'
  }
};
let LANG = 'vi';
try { const l = localStorage.getItem('scrambleCupLang'); if (l === 'vi' || l === 'en') LANG = l; } catch (e) {}
const tr = (k, ...a) => { const v = STR[LANG][k]; return typeof v === 'function' ? v(...a) : v; };

/* ---------- the 16 VCS-inspired teams: kit colours, badge, strengths and super shot ----------
   Team names nod to Vietnam's League of Legends scene; every badge is an original pixel emblem drawn here, not a club logo. */
const K = (s, sd, sh, so, tr, stripes) => ({ s, sd, sh, so, tr, stripes: !!stripes });
const WHITE = K('#f4efe6', '#c9c1dc', '#f4efe6', '#f4efe6', '#1b1734');
const BLACK = K('#2a2a34', '#16161c', '#2a2a34', '#2a2a34', '#f4efe6');
const VN = { skin: [0, 1, 1, 2], hair: [0, 0, 1, 0] };
const T_ = (k, name, kit, away, gk, spd, pow, tec, gkS, sup, badge) => Object.assign({ k, name, kit, away, gk, spd, pow, tec, gkS, sup, badge }, VN);
// squads: four outfield players, then the keeper
const ROSTERS = {"GAM": "Ren Levi Optimus Slay Archie", "SBTC": "Baroibeo Violet Clear Celebrity Petland", "TF": "Bolt Spark Thunder Volt Static", "TS": "Shade Whisper Cipher Ghost Vault", "SGB": "Zeros Meliodas Naul BigKoro Palette", "CES": "Fang Howl Ember Brimstone Gate", "MVK": "Kati Seany Puddin Elio SiuLoong", "EVS": "YiJin Nova Comet Halo Orbit", "BOX": "Crate Parcel Ribbon Tape Lid", "TW": "Tide Krill Splash Coral Reef", "LX": "Killerqueen Velvet Gold Jewel Crown", "FCU": "Glitter Sparkle Bloom Charm Petal", "SGD": "Rex Raptor Tricera Bronto Fossil", "SGW": "Blade Shield Spear Valor Fortress", "CBC": "Byte Pixel Circuit Laser Firewall", "ZEN": "Lotus Koi Bamboo Monk Calm"};
const TEAMS = [
  T_('GAM', 'GAM Esports',      K('#f6c21b', '#c4920a', '#1b1734', '#f6c21b', '#1b1734'), BLACK, '#3fbf6a', 4, 5, 4, 4, 'rocket', ['#1b1734', '#f6c21b', 'diag', 'crown', '#f6c21b', '#1b1734']),
  T_('SBTC', 'SBTC Esports',    K('#ec1c8e', '#a80f62', '#f4efe6', '#ec1c8e', '#f4efe6'), WHITE, '#2a4fb8', 5, 4, 4, 3, 'zigzag', ['#ec1c8e', '#ec1c8e', 'diag', 'rooster', '#f4efe6', '#ec1c8e']),
  T_('TF', 'Team Flash',        K('#d8262e', '#931419', '#1b1734', '#d8262e', '#f6c21b'), WHITE, '#f2a516', 5, 4, 3, 3, 'zigzag', ['#1b1734', '#d8262e', 'horz', 'bolt', '#d8262e', '#f6c21b']),
  T_('TS', 'Team Secret',       K('#2a2a34', '#16161c', '#2a2a34', '#2a2a34', '#f4efe6'), WHITE, '#e0559e', 4, 4, 5, 3, 'curve', ['#16161c', '#f4efe6', 'diag', 'eye', '#f4efe6', '#16161c']),
  T_('SGB', 'Saigon Buffalo',   K('#c81e2e', '#86101c', '#f6c21b', '#c81e2e', '#f6c21b'), WHITE, '#3fbf6a', 3, 5, 3, 4, 'rocket', ['#c81e2e', '#f6c21b', 'horz', 'horns', '#f4efe6', '#86101c']),
  T_('CES', 'CERBERUS Esports', K('#3a3440', '#221e28', '#1b1734', '#3a3440', '#e0302c'), WHITE, '#f2a516', 4, 4, 4, 3, 'hop', ['#3a3440', '#e0302c', 'vert', 'paw', '#e0302c', '#f4efe6']),
  T_('MVK', 'MVK Esports',      K('#2a4fb8', '#18307a', '#f4efe6', '#2a4fb8', '#f4efe6'), WHITE, '#f2a516', 4, 4, 4, 5, 'rocket', ['#2a4fb8', '#f4efe6', 'diag', 'axe', '#c9c1dc', '#18307a']),
  T_('EVS', 'EVOS Esports',     K('#22306e', '#141c46', '#22306e', '#5ae0ff', '#5ae0ff'), WHITE, '#3fbf6a', 5, 3, 4, 3, 'curve', ['#22306e', '#5ae0ff', 'horz', 'wing', '#5ae0ff', '#22306e']),
  T_('BOX', 'Box Gaming',       K('#f27a16', '#b04f06', '#1b1734', '#f27a16', '#1b1734'), BLACK, '#2a4fb8', 4, 4, 3, 4, 'hop', ['#f27a16', '#1b1734', 'vert', 'box', '#1b1734', '#f27a16']),
  T_('TW', 'Team Whales',       K('#2d8fe0', '#1a5ea0', '#f4efe6', '#2d8fe0', '#f4efe6'), WHITE, '#f2a516', 3, 4, 5, 4, 'curve', ['#1a5ea0', '#8cc8f0', 'horz', 'whale', '#f4efe6', '#1a5ea0']),
  T_('LX', 'Luxury Esports',    K('#6a3ab8', '#43207a', '#1b1734', '#6a3ab8', '#f6c21b'), WHITE, '#3fbf6a', 4, 3, 5, 3, 'zigzag', ['#43207a', '#f6c21b', 'diag', 'gem', '#f6c21b', '#43207a']),
  T_('FCU', 'Fancy United',     K('#e0559e', '#9e2a66', '#f4efe6', '#e0559e', '#f4efe6'), WHITE, '#2a4fb8', 5, 3, 4, 3, 'hop', ['#e0559e', '#f4efe6', 'vert', 'heart', '#f4efe6', '#e0559e']),
  T_('SGD', 'Saigon Dino',      K('#2a9d4a', '#176630', '#1b1734', '#2a9d4a', '#f6c21b'), WHITE, '#f2a516', 3, 5, 3, 4, 'rocket', ['#176630', '#b8ff4a', 'horz', 'dino', '#b8ff4a', '#176630']),
  T_('SGW', 'Saigon Warriors',  K('#8a1a2a', '#5a0e1a', '#8a1a2a', '#f6c21b', '#f6c21b'), WHITE, '#3fbf6a', 4, 5, 4, 3, 'zigzag', ['#8a1a2a', '#f6c21b', 'diag', 'sword', '#f6c21b', '#5a0e1a']),
  T_('CBC', 'Cybercore Esports', K('#1fa8a0', '#10706a', '#1b1734', '#1fa8a0', '#b8ff4a'), BLACK, '#e0559e', 4, 4, 5, 3, 'curve', ['#1b1734', '#1fa8a0', 'vert', 'gear', '#b8ff4a', '#1b1734']),
  T_('ZEN', 'Zen Esport',       K('#f4efe6', '#c9c1dc', '#1fa8a0', '#f4efe6', '#1fa8a0'), K('#1fa8a0', '#10706a', '#1fa8a0', '#1fa8a0', '#f4efe6'), '#f2a516', 4, 3, 5, 4, 'hop', ['#f4efe6', '#1fa8a0', 'horz', 'lotus', '#1fa8a0', '#f4efe6'])
];
TEAMS.forEach(t => { t.squad = ROSTERS[t.k].split(' '); });
const SUPERS = {
  // names live in STR (per language)
  rocket: { col: '#ff7a2a', glow: '#f2d23a' },
  zigzag: { col: '#5ae0ff', glow: '#f4efe6' },
  hop:    { col: '#ff6ac8', glow: '#f4efe6' },
  curve:  { col: '#f2d23a', glow: '#3fbf6a' }
};
/* ---------- club mascots for the super-shot cut-in: original 16x16 pixel portraits ----------
   a/b/c are the club's main, dark and accent colours; the other letters are fixed (see MPAL). */
const MASCOTS = {
  lion: [
    '....cc.cc.cc....',
    '..cccccccccccc..',
    '.cccaaaaaaaaccc.',
    '.ccaaaaaaaaaacc.',
    'ccakkaaaaaakkacc',
    'ccawkaaaaaakwacc',
    'ccaaaaaaaaaaaacc',
    'ccaaaaabbaaaaacc',
    '.ccaaabkkbaaacc.',
    '.ccaaaabbaaaacc.',
    '..ccaawrrwaacc..',
    '..cccaawwaaccc..',
    '...cccaaaaccc...',
    '....cccccccc....',
    '.....cccccc.....'],
  rooster: [
    '......r.r.r.....',
    '.....rrrrrrr....',
    '......rrrrr.....',
    '.....aaaaaaa....',
    '....aaaaaaaaa...',
    '...aaaakwaaaa...',
    '..yyyaakkaaaaa..',
    '.yyyyyaaaaaaaa..',
    '..yyyraaaaaaaaa.',
    '....rraaaaaaaacc',
    '....rraaaaaaaccc',
    '.....aaaaaaaccc.',
    '.....baaaaaaccc.',
    '......bbaaaacc..',
    '.......bbbbb....'],
  wolf: [
    '.a............a.',
    '.aa..........aa.',
    '.aba........aba.',
    '.abaaaaaaaaaaba.',
    '.aaaaaaaaaaaaaa.',
    'aakkaaaaaaaakkaa',
    'aaawkaaaaaakwaaa',
    'aaaaaaaaaaaaaaaa',
    '.aaaawwwwwwaaaa.',
    '..aaawwkkwwaaa..',
    '..aaawwwwwwaaa..',
    '...aawrrrrwaa...',
    '...aaawwwwaaa...',
    '....aaaaaaaa....',
    '.....cccccc.....',
    '....cccccccc....'],
  ninja: [
    '.....aaaaaa.....',
    '...aaaaaaaaaa...',
    '..aaaaaaaaaaaa..',
    '..aaaaaaaaaaaacc',
    '.aaaaaaaaaaaaacc',
    '.acccccccccccac.',
    '.awkkwwwwwwkkwa.',
    '.awwkwwwwwwkwwa.',
    '.aaaaaaaaaaaaaa.',
    '.abaaaaaaaaaaba.',
    '..abaaaaaaaaba..',
    '...aaaaaaaaaa...',
    '....bbbbbbbb....',
    '...cccccccccc...'],
  bull: [
    'w..............w',
    'ww............ww',
    '.ww..........ww.',
    '..wwaaaaaaaaww..',
    '...aaaaaaaaaa...',
    '..aaaaaaaaaaaa..',
    '..akkaaaaaakka..',
    '..aawkaaaakwaa..',
    '...aaaaaaaaaa...',
    '...abbbbbbbba...',
    '...bbkbbbbkbb...',
    '...bbbbyybbbb...',
    '....bbyyyybb....',
    '.....cccccc.....',
    '....cccccccc....'],
  viking: [
    'w..............w',
    'ww....gggg....ww',
    '.ww.gggggggg.ww.',
    '..wggggggggggw..',
    '..gggggggggggg..',
    '..aaaaaaaaaaaa..',
    '..ffffffffffff..',
    '..fkkffffffkkf..',
    '..ffwkffffkwff..',
    '..ffffffffffff..',
    '..offffffffffo..',
    '..ooofrrrrfooo..',
    '..oooooooooooo..',
    '...oooooooooo...',
    '....oooooooo....',
    '.....oooooo.....'],
  eagle: [
    '....a......a....',
    '...aaa....aaa...',
    '..aaaaaaaaaaaa..',
    '..aaaaaaaaaaaa..',
    '.aakkaaaaaakkaa.',
    '.aawwkaaaakwwaa.',
    '.aawkkaaaakkwaa.',
    '.aaaaayyyyaaaaa.',
    '..aaaayyyyaaaa..',
    '..baaaayyaaaab..',
    '..bbaaayyaaabb..',
    '...bbbaaaabbb...',
    '....bbbbbbbb....',
    '.....cccccc.....',
    '....cccccccc....'],
  robot: [
    '.......c........',
    '.......k........',
    '..aaaaaaaaaaaa..',
    '.aaaaaaaaaaaaaa.',
    '.akkkkkkkkkkkka.',
    '.akcckkkkkkccka.',
    '.akcckkkkkkccka.',
    '.akkkkkkkkkkkka.',
    'gaaaaaaaaaaaaaag',
    'gaaabkbkbkbkaaag',
    '.aaaaaaaaaaaaaa.',
    '..bbbbbbbbbbbb..',
    '....gggggggg....',
    '...cccccccccc...'],
  whale: [
    '...........w.w..',
    '............w...',
    '.....aaaaaa.w...',
    '...aaaaaaaaaa...',
    '..aaaaaaaaaaaa..',
    '.aakkaaaaaaaaab.',
    '.aawkaaaaaaaaabb',
    'aaaaaaaaaaaaaab.',
    'awwwwwwwwwwwabb.',
    '.wwrrrrwwwwwab..',
    '..wwwwwwwwwab...',
    '...wwwwwwwab....',
    '.....cccc.......'],
  cat: [
    '.a............a.',
    '.aa..........aa.',
    '.apa........apa.',
    '.aaaaaaaaaaaaaa.',
    'aaaaaaaaaaaaaaaa',
    'aayykaaaaaakyyaa',
    'aayykaaaaaakyyaa',
    'aaaaaaaaaaaaaaaa',
    '.aaaaaaappaaaaa.',
    '.kaaaaakkaaaaak.',
    '..aaaakaakaaaa..',
    '...aaaaaaaaaa...',
    '....aaaaaaaa....',
    '.....cccccc.....',
    '....cccyyccc....'],
  dino: [
    '.....aaaaaaa....',
    '....aaaaaaaaaa..',
    '...caaakkaaaaaa.',
    '..ccaaawkaaaaaaa',
    '.ccaaaaaaaaaaaaa',
    '.caaaaaaaaaaakaa',
    'ccaaaaaaawwwwwww',
    '.caaaaaaarrrrrr.',
    '.caaaaaaawwwwww.',
    '..aaaaaaaaaaaaa.',
    '..aaaaaaaaaaaa..',
    '...aaaaaaaa.....',
    '...bbbbbbbb.....',
    '..cccccccccc....'],
  knight: [
    '.......aa.......',
    '......aaaa......',
    '.......aa.......',
    '....gggggggg....',
    '...gggggggggg...',
    '..gggggggggggg..',
    '..gkkkkkkkkkkg..',
    '..gkyykkkkyykg..',
    '..gkkkkkkkkkkg..',
    '..gggggggggggg..',
    '..ggkgkggkgkgg..',
    '...gggggggggg...',
    '....aaaaaaaa....',
    '...aaccaaccaa...',
    '..aaaaaaaaaaaa..'],
  panda: [
    '.kk..........kk.',
    'kkkk........kkkk',
    'kkkwwwwwwwwwwkkk',
    '.kwwwwwwwwwwwwk.',
    '.wwwwwwwwwwwwww.',
    'wwkkkwwwwwwkkkww',
    'wkkwkkwwwwkkwkkw',
    'wkkkkkwwwwkkkkkw',
    'wwkkkwwwwwwkkkww',
    'wwwwwwwkkwwwwwww',
    '.wwwwwwkkwwwwww.',
    '.wwwwwkwwkwwwww.',
    '..wwwwwwwwwwww..',
    '...wwwwwwwwww...',
    '....cccccccc....',
    '...cccccccccc...']
};
const MASCOT_OF = {
  GAM: ['lion', '#f6c21b', '#c4920a', '#c8561e'], SBTC: ['rooster', '#f4efe6', '#c9c1dc', '#ec1c8e'],
  TF: ['wolf', '#d8262e', '#931419', '#f6c21b'], TS: ['ninja', '#2a2a34', '#16161c', '#e0302c'],
  SGB: ['bull', '#c81e2e', '#86101c', '#f6c21b'], CES: ['wolf', '#3a3440', '#221e28', '#e0302c'],
  MVK: ['viking', '#2a4fb8', '#18307a', '#f4efe6'], EVS: ['eagle', '#22306e', '#141c46', '#5ae0ff'],
  BOX: ['robot', '#f27a16', '#b04f06', '#5ae0ff'], TW: ['whale', '#2d8fe0', '#1a5ea0', '#f4efe6'],
  LX: ['cat', '#6a3ab8', '#43207a', '#f6c21b'], FCU: ['cat', '#e0559e', '#9e2a66', '#f4efe6'],
  SGD: ['dino', '#2a9d4a', '#176630', '#f6c21b'], SGW: ['knight', '#8a1a2a', '#5a0e1a', '#f6c21b'],
  CBC: ['robot', '#1fa8a0', '#10706a', '#b8ff4a'], ZEN: ['panda', '#f4efe6', '#c9c1dc', '#1fa8a0']
};
const MPAL = { w: '#f4efe6', k: '#0b0a16', r: '#e0302c', y: '#f6c21b', f: '#eebb88', g: '#9a94b8', p: '#ff9ab8', o: '#c8561e' };
const MASC = {};
function mascot(k) {
  if (MASC[k]) return MASC[k];
  const [tpl, a, b, c] = MASCOT_OF[k], rows = MASCOTS[tpl], m = cv(18, rows.length + 2), [, r] = pen(m);
  rows.forEach((row, y) => [...row].forEach((ch, x) => { const col = ch === 'a' ? a : ch === 'b' ? b : ch === 'c' ? c : MPAL[ch]; if (col) r(x + 1, y + 1, 1, 1, col); }));
  outline(m);
  return (MASC[k] = m);
}
const CUT_T = 84;                                // frames the action freezes for the super-shot cut-in
// the Tsubasa-style cut-in: the world freezes, a slanted band slams across with the club mascot and the shot's name
function drawCutin(g, st) {
  const c = st.cutin, T = c.T, t = c.t, S = SUPERS[T.c.sup], kit = T.kit, d = T.dir;
  const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const ease = v => 1 - Math.pow(1 - clamp(v, 0, 1), 3);
  const inK = ease(t / 10), outK = t > CUT_T - 10 ? ease((t - (CUT_T - 10)) / 10) : 0;
  const slide = (1 - inK) * -d * W + outK * d * W;
  g.fillStyle = `rgba(11,10,22,${.6 * (1 - outK)})`; g.fillRect(0, 18, W, H - 18);
  if (t < 5) { g.globalAlpha = 1 - t / 5; r(0, 0, W, H, '#ffffff'); g.globalAlpha = 1; }
  const y0 = 44, y1 = 150, sk = 18;
  g.save(); g.translate(Math.round(slide), 0);
  // the band: a slanted parallelogram in the club colours
  const band = () => { g.beginPath(); g.moveTo(-40, y0 + sk); g.lineTo(W + 40, y0 - sk); g.lineTo(W + 40, y1 - sk); g.lineTo(-40, y1 + sk); g.closePath(); };
  g.fillStyle = INK; g.save(); g.translate(0, -4); band(); g.fill(); g.translate(0, 8); band(); g.fill(); g.restore();
  band(); g.fillStyle = shade(kit.s, .55); g.fill();
  g.save(); band(); g.clip();
  // burst of rays behind the mascot
  const mx = d > 0 ? 62 : W - 62, my = (y0 + y1) / 2 + (d > 0 ? 6 : -6);
  for (let i = 0; i < 16; i++) {
    const a0 = i / 16 * Math.PI * 2 + t * .05, a1 = a0 + Math.PI / 20;
    g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a0) * 220, my + Math.sin(a0) * 220); g.lineTo(mx + Math.cos(a1) * 220, my + Math.sin(a1) * 220); g.closePath();
    g.fillStyle = i % 2 ? S.col : shade(kit.s, .8); g.globalAlpha = i % 2 ? .55 : .35; g.fill();
  }
  g.globalAlpha = 1;
  // speed lines racing the way the club attacks
  for (let i = 0; i < 14; i++) {
    const ly = y0 - sk + 6 + ((i * 37) % (y1 - y0 + sk * 2 - 12)), len = 20 + (i * 13) % 40, sp = 9 + i % 4 * 3;
    let lx = ((i * 71 + t * sp) % (W + 80)) - 40; if (d < 0) lx = W - lx;
    g.globalAlpha = .7; r(Math.round(lx - (d > 0 ? len : 0)), ly, len, 1 + (i % 3 === 0), '#ffffff');
  }
  g.globalAlpha = 1;
  g.restore();
  // the mascot punches in big, then settles and bobs
  const m = mascot(T.c.k), punch = t < 16 ? 1 + (1 - t / 16) * .6 : 1, k = Math.round(5 * punch);
  const mw = m.width * k, mh = m.height * k, bob = t >= 16 ? Math.round(Math.sin(t * .35) * 2) : 0;
  const jx = t >= 10 && t < 22 ? (t % 2 ? 2 : -2) : 0;
  g.imageSmoothingEnabled = false;
  g.drawImage(d > 0 ? m : (MASC[T.c.k + '<'] = MASC[T.c.k + '<'] || flipped(m)),Math.round(mx - mw / 2) + jx, Math.round(my - mh / 2) + bob, mw, mh);
  // shot name, shooter and club
  if (t >= 12) {
    const tk = ease((t - 12) / 8), off = Math.round((1 - tk) * d * 60);
    const nm = tr('sup')[T.c.sup].toUpperCase(), nk = textW(nm, 3) <= 140 ? 3 : 2;
    const pn = c.p.name.toUpperCase(), cn = T.c.name.toUpperCase();
    const cx = d > 0 ? 182 : 74, ty = my - 22;
    textO(g, pn, Math.round(cx - textW(pn, 2) / 2) + off, ty, '#ffffff', 2);
    textO(g, nm, Math.round(cx - textW(nm, nk) / 2) + off, ty + 16, (st.frame >> 2) % 2 ? '#ffffff' : S.col, nk);
    textO(g, cn, Math.round(cx - textW(cn) / 2) + off, ty + 16 + nk * 6 + 6, S.glow);
  }
  g.restore();
  // cinema bars
  const bh = Math.round(16 * inK * (1 - outK));
  r(0, 18, W, bh, INK); r(0, H - bh, W, bh, INK);
}
const SKINS = [['#f8d6ae', '#dcaa7e'], ['#eebb88', '#c98d5a'], ['#c98c5c', '#9c6236'], ['#9a6440', '#6e4426'], ['#6e4630', '#4a2c1c']];
const HAIRS = ['#1a1410', '#4a2a16', '#8a4a22', '#e0b040', '#c8561e'];
const STYLES = ['short', 'spiky', 'bowl', 'pony', 'buzz', 'curly', 'band'];
// formation for a team attacking to the right: keeper, two defenders, two forwards
const SLOTS = [[FX0 + 9, CY], [170, CY - 36], [170, CY + 36], [272, CY - 26], [272, CY + 26]];

/* ---------- tiny pixel font ---------- */
const FONT = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
  G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101',
  S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111',
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
  '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111',
  '!': '010010010000010', "'": '010010000000000', ':': '000010000010000', '-': '000000111000000', '.': '000000000000010', '+': '000010111010000'
};
// Vietnamese accents, drawn as 3x2 marks over (or a dot under) the base letter
const MARKS = { '̂': '010101', '̆': '101010', '̀': '100010', '́': '001010', '̃': '011110', '̉': '110010' };
function text(g, s, x, y, col, k) {
  k = k || 1; g.fillStyle = col;
  const px = (cx, cy) => g.fillRect(x + cx * k, y + cy * k, k, k);
  [...s.normalize('NFC')].forEach((ch, i) => {
    const d = ch === 'Đ' ? 'D' : ch.normalize('NFD'), f = FONT[d[0]], ox = i * 4; if (!f) return;
    for (let p = 0; p < 15; p++) if (f[p] === '1') px(ox + p % 3, Math.floor(p / 3));
    if (ch === 'Đ') px(ox - 1, 2);
    let hat = false;
    for (const m of d.slice(1)) {
      if (m === '̛') { px(ox + 3, -1); px(ox + 3, 0); continue; }          // horn: Ơ Ư
      if (m === '̣') { px(ox + 1, 6); continue; }                         // dot below
      const b = MARKS[m]; if (!b) continue;
      const top = (m === '̂' || m === '̆') ? -3 : hat ? -6 : -3;    // a tone sits above a hat
      if (m === '̂' || m === '̆') hat = true;
      for (let p = 0; p < 6; p++) if (b[p] === '1') px(ox + p % 3, top + (p / 3 | 0));
    }
  });
}
const textW = (s, k) => (s.normalize('NFC').length * 4 - 1) * (k || 1);
function textO(g, s, x, y, col, k) {
  k = k || 1; const o = Math.max(1, k >> 1);
  for (const [a, b] of [[-o, 0], [o, 0], [0, -o], [0, o], [o, o], [-o, o], [o, -o], [-o, -o], [o * 2, o * 2]]) text(g, s, x + a, y + b, INK, k);
  text(g, s, x, y, col, k);
}

/* ---------- helpers ---------- */
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function pen(c) {
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  return [g, r];
}
function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + ((1 << 24) | (f(n >> 16 & 255) << 16) | (f(n >> 8 & 255) << 8) | f(n & 255)).toString(16).slice(1);
}
function colDist(a, b) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  return Math.hypot((x >> 16 & 255) - (y >> 16 & 255), (x >> 8 & 255) - (y >> 8 & 255), (x & 255) - (y & 255));
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sgn = v => v > 0 ? 1 : v < 0 ? -1 : 0;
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
function flipped(c) { const f = cv(c.width, c.height), g = f.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return f; }

/* ---------- team badges, drawn 24 x 16: a two-colour banner with an original pixel emblem ---------- */
const ICONS = {
  crown: ['1001001', '1101011', '1111111', '1111111', '0111110', '0000000', '0000000'],
  rooster: ['000001010', '100001110', '110011011', '111011110', '011101100', '011111100', '001111100', '000111000', '000101000'],
  star:  ['0001000', '0001000', '1111111', '0111110', '0011100', '0110110', '1100011'],
  bolt:  ['0001110', '0011100', '0111000', '1111110', '0001100', '0011000', '0110000'],
  eye:   ['0000000', '0111110', '1100011', '1011101', '1100011', '0111110', '0000000'],
  horns: ['1000001', '1100011', '0111110', '0101010', '0111110', '0011100', '0001000'],
  paw:   ['1010101', '1010101', '0000000', '0111110', '1111111', '0111110', '0000000'],
  axe:   ['0111000', '1111100', '1111111', '1111100', '0111010', '0000001', '0000000'],
  wing:  ['1000000', '1100000', '1110000', '1111110', '0111111', '0011110', '0001100'],
  box:   ['1111111', '1000001', '1111111', '1010101', '1000001', '1000001', '1111111'],
  whale: ['0000010', '0000101', '1110010', '1111110', '1101111', '0111110', '0000000'],
  gem:   ['0011100', '0111110', '1111111', '0111110', '0011100', '0001000', '0000000'],
  heart: ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000', '0000000'],
  dino:  ['0010100', '0111110', '1101111', '1111111', '0111111', '0110110', '0110110'],
  sword: ['0000011', '0000111', '0001110', '1011100', '0111000', '0110000', '1001000'],
  gear:  ['0101010', '1111111', '0110110', '1100011', '0110110', '1111111', '0101010'],
  lotus: ['0001000', '0011100', '1011101', '1111111', '0111110', '0011100', '0000000']
};
const FLAGS = {}, FLAGURL = {};
function flag(k) {
  if (FLAGS[k]) return FLAGS[k];
  const c = cv(24, 16), [g, r] = pen(c), t = TEAMS.find(x => x.k === k), [b1, b2, split, icon, plate, ink] = t.badge;
  r(0, 0, 24, 16, b1);
  if (split === 'vert') r(12, 0, 12, 16, b2);
  else if (split === 'horz') { r(0, 11, 24, 5, b2); r(0, 0, 24, 2, b2); }
  else for (let y = 0; y < 16; y++) r(Math.round(24 - y * 1.5), y, 24, 1, b2);
  r(7, 3, 11, 11, plate); r(6, 4, 13, 9, plate); r(7, 13, 11, 1, shade(plate, .7)); r(18, 4, 1, 9, shade(plate, .7));
  const ic = ICONS[icon], ox = 12 - (ic[0].length >> 1), oy = 8 - (ic.length >> 1);
  ic.forEach((row, y) => [...row].forEach((v, x) => v === '1' && r(ox + x, oy + y, 1, 1, ink)));
  FLAGS[k] = c; return c;
}
function flagURL(k) {
  if (FLAGURL[k]) return FLAGURL[k];
  const c = cv(48, 32), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(flag(k), 0, 0, 48, 32);
  return (FLAGURL[k] = c.toDataURL());
}

/* ---------- chibi players (drawn in code, cached per look and pose) ---------- */
function makeLook(T, i) {
  const c = T.c, kit = T.kit, rnd = seeded(hash(c.k) + i * 977);
  const sk = SKINS[c.skin[Math.floor(rnd() * c.skin.length)]];
  const L = { id: c.k + (kit === c.kit ? 'h' : 'a') + i, skin: sk[0], skinD: sk[1], hair: HAIRS[c.hair[Math.floor(rnd() * c.hair.length)]], style: STYLES[Math.floor(rnd() * STYLES.length)] };
  if (i === 0) Object.assign(L, { s: c.gk, sd: shade(c.gk, .65), sh: '#1b1734', so: c.gk, tr: '#f4efe6', stripes: false, gk: true, style: 'cap' });
  else Object.assign(L, kit);
  L.shD = shade(L.sh, .72); L.soD = shade(L.so, .72);
  return L;
}
const SPR = new Map();
const SW = 40, SH = 38, SOX = 19, SOY = 36;      // sprite canvas size and feet anchor
function spr(L, pose, left) {
  const key = L.id + '|' + pose + (left ? '<' : '>');
  let c = SPR.get(key); if (c) return c;
  if (left) { c = flipped(spr(L, pose, false)); SPR.set(key, c); return c; }
  const cry = pose.endsWith('C'); if (cry) pose = pose.slice(0, -1);   // 'standC', 'run0C', 'run1C': the same pose, crying
  if (pose.startsWith('zomb')) L = Object.assign({}, L, { skin: '#9ccf8a', skinD: '#6f9e62' });   // zombies go green
  c = cv(SW, SH); const [g, r] = pen(c), ox = SOX, oy = SOY;
  const BOOT = '#1b1734', HAND = L.gk ? '#f4efe6' : L.skin, HANDD = L.gk ? '#c9c1dc' : L.skinD;
  const leg = (x, y, back) => { r(x, y, 3, 1, back ? L.skinD : L.skin); r(x, y + 1, 3, 3, back ? L.soD : L.so); r(x, y + 4, 4, 2, BOOT); r(x + 3, y + 4, 1, 1, '#4a4380'); };
  const shorts = (x, y) => { r(x, y, 10, 3, L.sh); r(x, y, 2, 3, L.shD); r(x + 4, y + 2, 2, 1, L.shD); };
  const torso = (x, y) => {
    r(x, y, 10, 7, L.s); r(x, y, 2, 7, L.sd); r(x + 3, y, 4, 1, L.tr); r(x, y + 6, 10, 1, L.sd);
    if (L.stripes) { r(x + 3, y + 1, 1, 5, '#f4efe6'); r(x + 6, y + 1, 1, 5, '#f4efe6'); }
    r(x + 8, y + 1, 1, 4, 'rgba(255,255,255,.28)');
    if (L.gk) { r(x + 4, y + 3, 3, 1, '#f4efe6'); }
  };
  const head = (x, y, ex) => {
    r(x, y + 1, 14, 10, L.skin); r(x + 1, y, 12, 12, L.skin); r(x + 1, y + 11, 12, 1, L.skinD); r(x, y + 2, 1, 8, L.skinD);
    r(x + 2, y + 5, 2, 3, L.skinD);                                                     // ear
    const h = (a, b, w, hh, col) => r(x + a, y + b, w, hh, col || L.hair);
    switch (L.style) {
      case 'short': h(1, -2, 12, 2); h(0, -1, 14, 4); h(0, 3, 4, 4); h(9, 3, 4, 1); break;
      case 'spiky': h(1, -2, 12, 2); h(0, -1, 14, 4); h(0, 3, 4, 4); h(1, -4, 2, 2); h(5, -5, 2, 3); h(9, -4, 2, 2); h(12, -2, 3, 2); break;
      case 'bowl': h(0, -2, 14, 2); h(-1, -1, 16, 5); h(-1, 4, 3, 4); break;
      case 'pony': h(1, -2, 12, 2); h(0, -1, 14, 4); h(0, 3, 3, 4); h(-4, 1, 4, 3); h(-5, 3, 3, 4); h(-1, 1, 1, 3, L.tr); break;
      case 'buzz': h(1, -1, 12, 2); h(0, 0, 14, 2); h(0, 2, 3, 3); break;
      case 'curly': h(0, -4, 14, 3); h(-2, -2, 18, 5); h(-2, 3, 4, 5); h(13, 1, 3, 3); h(2, -3, 2, 1, 'rgba(255,255,255,.25)'); h(8, -3, 2, 1, 'rgba(255,255,255,.25)'); break;
      case 'band': h(1, -2, 12, 2); h(0, -1, 14, 4); h(0, 3, 4, 4); h(0, 2, 14, 1, L.tr); break;
      case 'cap': h(0, -2, 14, 5, L.s); h(11, 2, 5, 1, L.sd); h(2, -1, 3, 1, 'rgba(255,255,255,.35)'); h(0, 3, 3, 3); break;
    }
    if (ex !== 'dizzy' && ex !== 'sad') h(3, -1, 3, 1, 'rgba(255,255,255,.3)');
    const e = (a, b, w, hh, col) => r(x + a, y + b, w, hh, col || INK);
    if (ex === 'joy') { e(7, 6, 1, 1); e(8, 5, 1, 1); e(9, 6, 1, 1); e(11, 6, 1, 1); e(12, 5, 1, 1); e(13, 6, 1, 1); e(9, 8, 3, 2, '#7a2a14'); e(10, 9, 1, 1, '#ff8a9a'); }
    else if (ex === 'dizzy') { e(7, 5, 1, 1); e(9, 5, 1, 1); e(8, 6, 1, 1); e(7, 7, 1, 1); e(9, 7, 1, 1); e(11, 5, 1, 1); e(13, 5, 1, 1); e(12, 6, 1, 1); e(11, 7, 1, 1); e(13, 7, 1, 1); e(9, 9, 1, 1, '#7a2a14'); e(10, 10, 1, 1, '#7a2a14'); e(11, 9, 1, 1, '#7a2a14'); }
    else if (ex === 'sad') { e(7, 7, 2, 1); e(11, 7, 2, 1); e(9, 10, 2, 1, '#7a2a14'); e(13, 8, 1, 2, '#5ae0ff'); }
    else if (ex === 'cry') { e(7, 6, 2, 1); e(11, 6, 2, 1); e(7, 7, 1, 4, '#5ae0ff'); e(12, 7, 1, 4, '#5ae0ff'); e(9, 8, 3, 3, '#7a2a14'); e(10, 10, 1, 1, '#ff8a9a'); }
    else if (ex === 'ouch') { e(7, 5, 1, 1); e(8, 6, 1, 1); e(7, 7, 1, 1); e(13, 5, 1, 1); e(12, 6, 1, 1); e(13, 7, 1, 1); e(9, 9, 3, 2, '#7a2a14'); e(12, 8, 2, 2, '#ff5a5a'); e(14, 2, 1, 2, '#5ae0ff'); }
    else if (ex === 'grit') { e(7, 5, 2, 3); e(11, 5, 2, 3); e(7, 4, 2, 1); e(12, 4, 2, 1); e(7, 5, 1, 1, '#fff'); e(11, 5, 1, 1, '#fff'); e(9, 9, 3, 1, '#f4efe6'); e(9, 10, 3, 1, '#7a2a14'); }
    else { e(7, 5, 2, 3); e(11, 5, 2, 3); e(7, 5, 1, 1, '#fff'); e(11, 5, 1, 1, '#fff'); e(10, 9, 2, 1, '#7a2a14'); }
    if (ex !== 'dizzy') { e(6, 9, 2, 1, '#ff8a9a'); e(13, 9, 1, 1, '#ff8a9a'); }
  };
  const arm = (x, y, w, h, back, hx, hy) => { r(x, y, w, h, back ? L.sd : L.s); r(hx, hy, 2, 2, back ? HANDD : HAND); };
  switch (pose) {
    case 'stand': case 'cheer': case 'sad': case 'hold': {
      const sad = pose === 'sad', hy = sad ? 1 : 0;
      if (pose === 'cheer') { arm(ox - 7, oy - 21, 2, 6, 1, ox - 7, oy - 23); }
      else arm(ox - 7, oy - 15, 2, 4, 1, ox - 7, oy - 11);
      leg(ox - 4, oy - 6, 1); leg(ox + 1, oy - 6);
      shorts(ox - 5, oy - 9); torso(ox - 5, oy - 16);
      head(ox - 7, oy - 28 + hy, pose === 'cheer' ? 'joy' : sad ? 'sad' : cry ? 'cry' : null);
      if (pose === 'cheer') arm(ox + 5, oy - 21, 2, 6, 0, ox + 5, oy - 23);
      else if (pose === 'hold') arm(ox + 3, oy - 14, 5, 2, 0, ox + 8, oy - 15);
      else arm(ox + 5, oy - 15, 2, 4, 0, ox + 5, oy - 11);
      break;
    }
    case 'run0': case 'run1': {
      const b = pose === 'run1' ? -1 : 0;
      if (pose === 'run0') { arm(ox - 8, oy - 15, 3, 2, 1, ox - 10, oy - 15); leg(ox - 6, oy - 7, 1); leg(ox + 3, oy - 6); }
      else { arm(ox - 6, oy - 16, 2, 4, 1, ox - 6, oy - 12); leg(ox - 2, oy - 7, 1); leg(ox, oy - 6); }
      shorts(ox - 5, oy - 9 + b); torso(ox - 5, oy - 16 + b); head(ox - 7, oy - 28 + b, cry ? 'cry' : null);
      if (pose === 'run0') arm(ox + 5, oy - 15, 3, 2, 0, ox + 8, oy - 16);
      else arm(ox + 4, oy - 15 + b, 2, 4, 0, ox + 4, oy - 11 + b);
      break;
    }
    case 'kick': {
      arm(ox - 9, oy - 15, 4, 2, 1, ox - 11, oy - 16);
      leg(ox - 5, oy - 6, 1);
      r(ox + 3, oy - 9, 5, 3, L.sh); r(ox + 8, oy - 9, 1, 3, L.skin); r(ox + 9, oy - 9, 3, 3, L.so); r(ox + 12, oy - 10, 3, 4, BOOT);
      shorts(ox - 5, oy - 9); torso(ox - 6, oy - 16); head(ox - 9, oy - 28, 'grit');
      arm(ox + 4, oy - 17, 3, 2, 0, ox + 7, oy - 18);
      break;
    }
    case 'slide': {
      arm(ox - 11, oy - 6, 3, 3, 1, ox - 12, oy - 3);
      r(ox + 3, oy - 3, 6, 2, L.soD); r(ox + 9, oy - 4, 3, 3, BOOT);              // tucked back leg
      r(ox - 7, oy - 10, 10, 6, L.s); r(ox - 7, oy - 10, 10, 1, L.sd); r(ox - 4, oy - 10, 3, 1, L.tr);
      if (L.stripes) { r(ox - 3, oy - 9, 1, 5, '#f4efe6'); r(ox, oy - 9, 1, 5, '#f4efe6'); }
      r(ox + 2, oy - 8, 5, 4, L.sh); r(ox + 7, oy - 6, 1, 3, L.skin); r(ox + 8, oy - 6, 5, 3, L.so); r(ox + 13, oy - 7, 3, 4, BOOT);
      head(ox - 17, oy - 19, 'grit');
      arm(ox - 2, oy - 7, 3, 2, 0, ox - 4, oy - 6);
      break;
    }
    case 'grab': case 'punch': {
      // one hand grips the opponent's shirt; the other is cocked back, or swung into their face
      const pu = pose === 'punch', lean = pu ? 1 : 0;
      if (!pu) arm(ox - 9, oy - 20, 3, 2, 1, ox - 11, oy - 22);
      leg(ox - 6, oy - 6, 1); leg(ox + 2, oy - 6);
      shorts(ox - 5, oy - 9); torso(ox - 5 + lean, oy - 16); head(ox - 7 + lean, oy - 28, 'grit');
      arm(ox + 4, oy - 13, 6, 2, 0, ox + 10, oy - 14);
      if (pu) { r(ox + 2, oy - 19, 8, 2, L.sd); r(ox + 10, oy - 20, 3, 3, HAND); }
      break;
    }
    case 'zomb0': case 'zomb1': {
      // stiff shuffle with both arms stretched out in front
      const b = pose === 'zomb1' ? -1 : 0;
      arm(ox + 2, oy - 17 + b, 9, 2, 1, ox + 11, oy - 18 + b);
      if (b) { leg(ox - 3, oy - 6, 1); leg(ox + 1, oy - 7); } else { leg(ox - 5, oy - 7, 1); leg(ox + 2, oy - 6); }
      shorts(ox - 5, oy - 9); torso(ox - 5, oy - 16 + b); head(ox - 6, oy - 27 + b, 'dizzy');
      arm(ox + 3, oy - 14 + b, 9, 2, 0, ox + 12, oy - 15 + b);
      break;
    }
    case 'hurt': {
      // leaning back with arms flailing, taking a hit to the face
      arm(ox - 9, oy - 21, 2, 5, 1, ox - 10, oy - 23);
      leg(ox - 5, oy - 6, 1); leg(ox + 2, oy - 6);
      shorts(ox - 5, oy - 9); torso(ox - 6, oy - 16); head(ox - 9, oy - 27, 'ouch');
      arm(ox + 3, oy - 14, 4, 2, 0, ox + 7, oy - 13);
      break;
    }
    case 'down': {
      r(ox - 5, oy - 6, 10, 5, L.s); r(ox - 5, oy - 2, 10, 1, L.sd); if (L.stripes) { r(ox - 2, oy - 6, 1, 4, '#f4efe6'); r(ox + 1, oy - 6, 1, 4, '#f4efe6'); }
      r(ox + 5, oy - 6, 4, 5, L.sh); r(ox + 9, oy - 5, 1, 3, L.skin); r(ox + 10, oy - 5, 4, 3, L.so); r(ox + 14, oy - 7, 2, 5, BOOT);
      head(ox - 19, oy - 12, 'dizzy');
      arm(ox - 3, oy - 9, 2, 3, 0, ox - 3, oy - 10); arm(ox + 2, oy - 2, 3, 2, 1, ox + 5, oy - 2);
      break;
    }
    case 'jump': case 'dive': {
      const dv = pose === 'dive';
      if (dv) arm(ox - 6, oy - 26, 2, 8, 1, ox - 6, oy - 28); else arm(ox - 7, oy - 22, 2, 5, 1, ox - 7, oy - 24);
      r(ox - 4, oy - 8, 3, 2, L.skinD); r(ox - 4, oy - 6, 3, 2, L.soD); r(ox - 5, oy - 4, 4, 2, BOOT);
      r(ox + 2, oy - 9, 3, 2, L.skin); r(ox + 3, oy - 7, 3, 2, L.so); r(ox + 3, oy - 5, 4, 2, BOOT);
      shorts(ox - 5, oy - 11); torso(ox - 5, oy - 18); head(ox - 7, oy - 30, dv ? 'grit' : 'joy');
      if (dv) arm(ox + 5, oy - 26, 2, 8, 0, ox + 5, oy - 28); else arm(ox + 5, oy - 22, 2, 5, 0, ox + 5, oy - 24);
      break;
    }
  }
  outline(c);
  SPR.set(key, c); return c;
}

/* ---------- the stadium: pitch, stands in both teams' colours, ad boards, goals ---------- */
const FIELD = new Map();
function stadium(ta, tb, ka, kb) {
  const key = ta.k + ka.s + tb.k + kb.s;
  if (FIELD.has(key)) return FIELD.get(key);
  const frames = [0, 1].map(fr => {
    const c = cv(FW, H), [g, r] = pen(c), rnd = seeded(hash(key));
    // stands
    r(0, 18, FW, 30, '#241f44');
    for (let y = 20; y < 46; y += 6) r(0, y + 5, FW, 1, '#1a1634');
    const fans = [ka.s, ka.tr, kb.s, kb.tr, '#f4efe6', '#f2a516'];
    for (let row = 0; row < 4; row++) for (let x = (row % 2) * 4 - 4; x < FW; x += 8) {
      const y = 21 + row * 6, side = x < FW / 2 ? 0 : 1, roll = rnd();
      const shirt = roll < .6 ? fans[side * 2] : roll < .78 ? fans[side * 2 + 1] : fans[4 + Math.floor(rnd() * 2)];
      const sk = SKINS[Math.floor(rnd() * 5)][0], up = fr && (x / 8 + row) % 2 < 1 ? -1 : 0;
      r(x + 1, y + 2 + up, 5, 3, shirt); r(x + 2, y - 1 + up, 3, 3, sk);
      if (fr && rnd() < .5) { r(x, y - 2 + up, 1, 3, sk); r(x + 6, y - 2 + up, 1, 3, sk); }
      if (rnd() < .05) { r(x + 2, y - 6 + up, 1, 6, '#c9c1dc'); r(x + 3, y - 6 + up, 5, 3, rnd() < .5 ? ka.s : kb.s); }   // little flags in the crowd
    }
    // ad boards
    const ads = [['#e0412c', 'ATTIC'], ['#2a4fb8', 'SCRAMBLE'], ['#f2a516', 'CUP'], ['#3fbf6a', 'GOAL!'], ['#e0559e', 'KICK']];
    for (let x = 0, i = 0; x < FW; x += 52, i++) {
      const [col, word] = ads[i % ads.length];
      r(x, 46, 52, 6, col); r(x, 46, 52, 1, 'rgba(255,255,255,.35)'); r(x + 51, 46, 1, 6, INK);
      text(g, word, x + 26 - (textW(word) >> 1), 46, i % ads.length === 2 ? '#1b1206' : '#ffffff');
    }
    r(0, 52, FW, 1, INK);
    // grass with mowing stripes
    for (let x = 0; x < FW; x += 40) r(x, 53, 40, H - 53, (x / 40) % 2 ? '#3a9a48' : '#43a851');
    for (let i = 0; i < 260; i++) r(Math.floor(rnd() * FW), 54 + Math.floor(rnd() * (H - 54)), 1, 1, rnd() < .5 ? '#2f8a3e' : '#58bd63');
    // lines
    const L = '#e8f6e6';
    r(FX0, FY0, FX1 - FX0, 1, L); r(FX0, FY1, FX1 - FX0 + 1, 1, L); r(FX0, FY0, 1, FY1 - FY0, L); r(FX1, FY0, 1, FY1 - FY0, L);
    r(CX, FY0, 1, FY1 - FY0, L);
    for (let a = 0; a < 360; a += 1.5) { const t = a * Math.PI / 180; r(Math.round(CX + Math.cos(t) * 30), Math.round(CY + Math.sin(t) * 22), 1, 1, L); }
    r(CX - 1, CY - 1, 3, 2, L);
    for (const [x0, d] of [[FX0, 1], [FX1, -1]]) {
      const bx = x0 + d * 58, gx = x0 + d * 22;
      r(Math.min(x0, bx), CY - 40, 58, 1, L); r(Math.min(x0, bx), CY + 40, 58, 1, L); r(bx, CY - 40, 1, 81, L);
      r(Math.min(x0, gx), CY - 31, 22, 1, L); r(Math.min(x0, gx), CY + 31, 22, 1, L); r(gx, CY - 31, 1, 63, L);
      r(x0 + d * 40, CY, 2, 1, L);
      for (let a = -60; a <= 60; a += 4) { const t = a * Math.PI / 180; const px = Math.round(x0 + d * 40 + d * Math.cos(t) * 26), py = Math.round(CY + Math.sin(t) * 22); if ((px - bx) * d > 0) r(px, py, 1, 1, L); }
    }
    for (const [x, y] of [[FX0, FY0], [FX1, FY0], [FX0, FY1], [FX1, FY1]]) { r(x, y - 7, 1, 7, '#c9c1dc'); r(x + 1, y - 7, 4, 3, '#f2a516'); }
    // goals: net behind the line, white frame on it
    for (const [x0, d] of [[FX0, -1], [FX1, 1]]) {
      const back = x0 + d * GD;
      g.fillStyle = 'rgba(244,239,230,.13)'; g.fillRect(Math.min(x0, back), GY0 - GH + 4, GD, GY1 - GY0 + GH - 4);
      for (let y = GY0 - GH + 4; y <= GY1; y += 3) r(Math.min(x0, back), y, GD, 1, 'rgba(244,239,230,.45)');
      for (let i = 0; i <= GD; i += 3) r(x0 + d * i, GY0 - GH + Math.round(i * 4 / GD), 1, GY1 - GY0 + GH - Math.round(i * 4 / GD), 'rgba(244,239,230,.45)');
      r(back, GY0 - GH + 4, 1, GY1 - GY0 + GH - 4, '#c9c1dc');
      r(Math.min(x0, back), GY1, GD + 1, 1, '#c9c1dc');
      for (let i = 0; i <= GD; i++) r(x0 + d * i, GY0 - GH + Math.round(i * 4 / GD), 1, 1, '#c9c1dc');
      r(x0 - 1, GY0 - GH, 3, GY1 - GY0 + GH + 1, '#ffffff'); r(x0 + (d > 0 ? 1 : -1), GY0 - GH, 1, GY1 - GY0 + GH + 1, '#b9b2d6');
      r(x0 - 2, GY0 - 1, 5, 2, '#ffffff'); r(x0 - 2, GY1 - 1, 5, 2, '#ffffff');
    }
    r(0, H - 3, FW, 3, '#2a2450'); r(0, H - 3, FW, 1, INK);
    return c;
  });
  FIELD.set(key, frames); return frames;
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
  function noise(dur, vol, f0, f1, when) {
    if (!ac || api.muted) return; const t = ac.currentTime + (when || 0);
    const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), bq = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf;
    bq.type = 'lowpass'; bq.frequency.setValueAtTime(f0, t); bq.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(bq).connect(g).connect(ac.destination); s.start(t);
  }
  const seq = (notes, step, type, vol) => notes.forEach((f, i) => f && tone(f, step * .95, type, vol, 0, i * step));
  api.pass = () => { noise(.05, .14, 2200, 500); tone(240, .04, 'triangle', .06, -60); };
  api.shot = () => { noise(.12, .3, 2600, 200); tone(170, .08, 'square', .05, -100); };
  api.trap = () => tone(330, .03, 'triangle', .05, -80);
  api.bounce = () => tone(260, .04, 'triangle', .05, -100);
  api.post = () => { tone(1500, .14, 'square', .04, -500); noise(.06, .1, 4000, 900); };
  api.slide = () => noise(.18, .12, 900, 300);
  api.tackle = () => { noise(.16, .28, 900, 80); tone(95, .12, 'sine', .14, -40); };
  api.jump = () => tone(300, .08, 'square', .03, 300);
  api.grab = () => { tone(180, .06, 'triangle', .08, 90); noise(.05, .1, 2000, 600); };
  api.slap = () => { noise(.07, .34, 7000, 1800); tone(1100, .04, 'square', .05, -500); };
  api.mob = () => { noise(1.2, .14, 2200, 400); seq([110, 0, 110, 0, 147, 0, 110, 165], .09, 'square', .06); };
  api.groan = () => tone(150, .5, 'sawtooth', .04, -60);
  api.cry = () => { tone(620, .18, 'triangle', .05, -180); tone(560, .22, 'triangle', .05, -200, .2); };
  api.punch = () => { noise(.11, .32, 1400, 90); tone(130, .12, 'sine', .2, -70); };
  api.head = () => { tone(420, .05, 'square', .05, -120); noise(.05, .12, 1800, 500); };
  api.catch = () => { tone(200, .07, 'triangle', .09, 60); noise(.05, .1, 1200, 400); };
  api.cutin = () => { noise(.35, .2, 7000, 600); tone(70, .7, 'sine', .18, -25); seq([196, 0, 392, 0, 523, 659, 784], .055, 'square', .05); };
  api.super = () => { seq([392, 523, 659, 784, 1047], .045, 'sawtooth', .045); noise(.4, .22, 3000, 200, .2); };
  api.whistle = n => { for (let i = 0; i < (n || 1); i++) { tone(2350, .2, 'square', .03, 0, i * .26); tone(2210, .2, 'square', .02, 0, i * .26); } };
  api.goal = () => { noise(1.6, .16, 1400, 500); seq([523, 659, 784, 1047, 0, 784, 1047, 1319, 1319], .09, 'square', .05); };
  api.move = () => tone(660, .035, 'square', .03);
  api.pick = () => seq([523, 784, 1047], .06, 'square', .05);
  api.win = () => seq([523, 659, 784, 1047, 0, 880, 1047, 1319, 0, 1319, 1568], .1, 'square', .05);
  api.lose = () => seq([523, 466, 392, 349, 294, 262], .18, 'triangle', .09);
  api.ctx = () => (ac && !api.muted ? ac : null);
  // scheduled voices for the music (absolute audio-clock times)
  api.at = (t, f, dur, type, vol, slide) => { if (!ac || api.muted) return; tone(f, dur, type, vol, slide, Math.max(0, t - ac.currentTime)); };
  api.drum = (t, kind, tf) => {
    if (!ac || api.muted) return; const w = Math.max(0, t - ac.currentTime);
    if (kind === 'kick') tone(110, .09, 'sine', .14, -70, w);
    else if (kind === 'snare') noise(.07, .07, 3000, 900, w);
    else if (kind === 'crash') noise(1.1, .06, 9000, 2500, w);
    else if (kind === 'tom') tone(tf || 160, .14, 'sine', .14, -50, w);
    else noise(.025, .025, 7000, 4000, w);
  };
  api.close = () => { try { ac && ac.close(); } catch (e) {} ac = null; };
  return api;
}

/* ---------- match state ---------- */
function mkTeam(side, ci, kit, human, lvl) {
  return { side, ci, c: TEAMS[ci], kit, dir: side ? -1 : 1, score: 0, meter: 0, human, lvl: human >= 0 ? 1 : lvl, ctrl: null, chaser: null, second: null, rageT: 0 };
}
function mkPlayer(T, i) {
  const p = { T, i, name: T.c.squad[i ? i - 1 : 4], role: i ? 'f' : 'gk', x: 0, y: CY, z: 0, vx: 0, vy: 0, vz: 0, face: T.dir, state: 'run', t: 0, cool: 0, inv: 0, mv: 0, walk: 0,
    tackleCd: 0, holdT: 0, aimY: 0, airShot: 0, turnT: 0, foe: null, punch: 0, hitT: 0, slowT: 0, cryT: 0, bully: null, slaps: 0, zombieT: 0, beatK: false, ma: 0 };
  p.L = makeLook(T, i);
  return p;
}
function newMatch(a, b, humans, lvl) {
  const ta = TEAMS[a], tb = TEAMS[b];
  let kb = tb.kit; if (colDist(ta.kit.s, kb.s) < 130) kb = tb.away;
  const st = { frame: 0, camX: CX - W / 2, cam: CX - W / 2, clock: 0, sub: 'ready', subT: 60, golden: false, fx: [], trail: [], pops: [], banner: null, shake: 0, scorer: null, cutin: null, slow: 0, mob: null };
  st.teams = [mkTeam(0, a, ta.kit, humans[0], lvl), mkTeam(1, b, kb, humans[1], lvl)];
  st.players = [];
  st.teams.forEach(T => { for (let i = 0; i < 5; i++) st.players.push(mkPlayer(T, i)); });
  st.ball = { x: CX, y: CY, z: 0, vx: 0, vy: 0, vz: 0, owner: null, sup: null, spin: 0, last: null, passTo: null, wasPass: false };
  st.field = stadium(ta, tb, ta.kit, kb);
  return st;
}
function placeKickoff(st, kt) {
  st.players.forEach(p => {
    const s = SLOTS[p.i], T = p.T;
    p.x = T.dir > 0 ? s[0] : FW - s[0]; p.y = s[1]; p.z = p.vz = p.vx = p.vy = 0; p.state = 'run'; p.t = 0; p.cool = 0; p.inv = 0; p.mv = 0; p.face = T.dir; p.turnT = 0; p.holdT = 0;
    p.foe = p.bully = null; p.punch = p.hitT = p.slowT = p.cryT = 0;
    if (p.role === 'f') p.x = T.dir > 0 ? Math.min(p.x, CX - 34) : Math.max(p.x, CX + 34);
  });
  const T = st.teams[kt], taker = st.players.find(p => p.T === T && p.i === 3), mate = st.players.find(p => p.T === T && p.i === 4);
  taker.x = CX - T.dir * 7; taker.y = CY; mate.x = CX - T.dir * 22; mate.y = CY + 26;
  const b = st.ball; Object.assign(b, { x: CX, y: CY, z: 0, vx: 0, vy: 0, vz: 0, owner: taker, sup: null, last: taker, passTo: null, wasPass: false });
  st.trail = []; st.teams.forEach(t => { t.ctrl = null; });
  // everyone teleports to kickoff spots: forget the old positions so the frame doesn't blend across the pitch
  for (const o of [...st.players, b]) o.ox = o.oy = o.oz = undefined;
}
// a still scene for the title screen and the shelf cartridge
function posedState() {
  const st = newMatch(0, 1, [-1, -1], 1);
  placeKickoff(st, 0);
  st.sub = 'pose'; st.clock = 63 * MIN_FR;
  st.teams[0].score = 2; st.teams[1].score = 1; st.teams[0].meter = 100; st.teams[1].meter = 40;
  const P = (t, i) => st.players[t * 5 + i];
  const set = (p, o) => Object.assign(p, o);
  set(P(0, 3), { x: 470, y: 128, state: 'kick', t: 6, face: 1 });
  set(P(0, 4), { x: 430, y: 96, state: 'run', mv: 1, walk: 9, face: 1 });
  set(P(0, 1), { x: 360, y: 150, state: 'run', mv: 1, walk: 3, face: 1 });
  set(P(1, 0), { x: FX1 - 10, y: 108, z: 8, state: 'dive', face: -1 });
  set(P(1, 1), { x: 512, y: 140, state: 'down', face: -1 });
  set(P(1, 2), { x: 506, y: 98, state: 'slide', face: -1 });
  set(P(1, 3), { x: 448, y: 160, state: 'run', mv: 1, walk: 6, face: -1 });
  set(P(1, 4), { x: 400, y: 118, state: 'run', mv: 1, walk: 2, face: -1 });
  set(P(0, 2), { x: 300, y: 84, state: 'cheer', face: 1 });
  set(P(0, 0), { x: 120, y: CY });
  st.ball = { x: 548, y: 122, z: 7, vx: 6, vy: -.3, vz: 0, owner: null, sup: { style: 'curve', t: 10, team: 0 }, spin: 3, last: null };
  for (let i = 1; i <= 8; i++) st.trail.push({ x: 548 - i * 8, y: 122 + i * .5, z: 7, t: 14 - i, col: SUPERS.curve.col });
  st.cam = st.camX = FW - W - 10; st.frame = 12;
  return st;
}

/* ---------- drawing ---------- */
function poseOf(p, st) {
  switch (p.state) {
    case 'down': return 'down';
    case 'getup': return 'stand';
    case 'slide': return 'slide';
    case 'kick': return 'kick';
    case 'jump': return 'jump';
    case 'dive': return 'dive';
    case 'hold': return 'hold';
    case 'cheer': return 'cheer';
    case 'sad': return 'sad';
    case 'grab': return p.punch > 2 ? 'punch' : 'grab';
    case 'grabbed': case 'mobbed': return 'hurt';
    case 'mob': return p.mv ? (Math.floor(p.walk / 6) % 2 ? 'run1' : 'run0') : p.punch > 2 ? (p.beatK ? 'kick' : 'punch') : 'grab';
  }
  if (p.zombieT > 0 && p.state === 'run') return Math.floor(p.walk / 10) % 2 ? 'zomb1' : 'zomb0';
  return (p.mv ? (Math.floor(p.walk / 6) % 2 ? 'run1' : 'run0') : 'stand') + (p.cryT > 0 ? 'C' : '');
}
const POSES = ['stand', 'run0', 'run1', 'down', 'slide', 'kick', 'jump', 'dive', 'hold', 'cheer', 'sad', 'grab', 'punch', 'hurt', 'standC', 'run0C', 'run1C', 'zomb0', 'zomb1'];
// build every sprite a match can show up front, so nothing is drawn (and outlined) mid-play
function warmSprites(st) { for (const p of st.players) for (const pose of POSES) { spr(p.L, pose, false); spr(p.L, pose, true); } }
// remember where everything was before a simulation step, so frames between steps can blend smoothly
function snapPrev(st) {
  for (const p of st.players) { p.ox = p.x; p.oy = p.y; p.oz = p.z; }
  const b = st.ball; b.ox = b.x; b.oy = b.y; b.oz = b.z; st.ocam = st.cam;
}
// interpolated position of a player or the ball for this frame (alpha 0 = previous step, 1 = latest step)
const lerpOf = (o, k, a) => { const v = o[k], p = o['o' + k]; return p === undefined ? v : p + (v - p) * a; };
function drawBall(g, st, cam, q, a) {
  const b = st.ball, r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  for (const t of st.trail) {
    const ta = Math.max(0, t.t / 14), s = Math.max(1, Math.round(7 * ta));
    g.globalAlpha = ta * .8; r(q(t.x - cam - s / 2), q(t.y - t.z - 5 - s / 2), s, s, t.col); g.globalAlpha = 1;
  }
  const x = q(lerpOf(b, 'x', a) - cam), y = q(lerpOf(b, 'y', a) - lerpOf(b, 'z', a));
  if (b.sup) { const S = SUPERS[b.sup.style]; g.globalAlpha = .55 + .3 * Math.sin(st.frame * .8); r(x - 6, y - 11, 13, 12, S.col); r(x - 5, y - 12, 11, 14, S.col); g.globalAlpha = 1; r(x - 4, y - 10, 9, 9, S.glow); }
  // a 9x9 ball: ink outline, white body, soft shade bottom-right, patches that roll with the spin
  r(x - 3, y - 9, 7, 9, INK); r(x - 4, y - 8, 9, 7, INK);
  r(x - 2, y - 8, 5, 7, '#ffffff'); r(x - 3, y - 7, 7, 5, '#ffffff');
  r(x - 2, y - 2, 5, 1, '#c9c1dc'); r(x + 2, y - 4, 1, 2, '#c9c1dc'); r(x + 3, y - 5, 1, 2, '#c9c1dc');
  const f = Math.floor(b.spin) % 3, P = '#4a4380';
  if (f === 0) { r(x - 1, y - 6, 3, 3, INK); r(x - 3, y - 4, 1, 2, P); r(x + 2, y - 8, 1, 1, P); }
  else if (f === 1) { r(x - 2, y - 5, 3, 3, INK); r(x + 2, y - 3, 1, 1, P); r(x + 1, y - 8, 2, 1, P); }
  else { r(x, y - 5, 3, 3, INK); r(x - 3, y - 7, 1, 2, P); r(x - 1, y - 2, 2, 1, P); }
}
// S: canvas pixels per game pixel. Drawing at S > 1 lets things move in fractions of a game pixel,
// so running players and the following camera glide instead of jumping a whole chunky pixel at a time.
// a: how far between the last two simulation steps this frame falls (see snapPrev).
function render(g, st, S, a) {
  S = S || 1; a = a === undefined ? 1 : a;
  g.imageSmoothingEnabled = false;
  g.setTransform(S, 0, 0, S, 0, 0);
  const q = v => Math.round(v * S) / S;
  const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const sh = st.shake > 0 ? (st.frame % 2 ? 2 : -2) : 0, cam = q(st.ocam === undefined ? st.cam : st.ocam + (st.cam - st.ocam) * a);
  const PX = p => lerpOf(p, 'x', a), PY = p => lerpOf(p, 'y', a), PZ = p => lerpOf(p, 'z', a);
  const cheering = st.sub === 'goal' || st.sub === 'pose';
  g.translate(0, sh);
  g.drawImage(st.field[cheering && (st.frame >> 3) % 2 ? 1 : 0], -cam, 0);
  // shadows
  g.fillStyle = 'rgba(11,10,22,.35)';
  for (const p of st.players) { const w = Math.max(6, 12 - Math.round(p.z / 5)); g.fillRect(q(PX(p) - cam - w / 2), q(PY(p) - 1), w, 3); }
  const b = st.ball; { const w = Math.max(4, 9 - Math.round(b.z / 8)); g.fillRect(q(PX(b) - cam - w / 2), q(PY(b) - 1), w, 3); }
  // depth-sorted players and ball
  const list = st.players.slice().sort((m, n) => m.y - n.y);
  let ballDone = false;
  const ballY = b.owner && b.owner.state === 'hold' ? b.owner.y + .5 : b.y;
  for (const p of list) {
    if (!ballDone && ballY < p.y) { drawBall(g, st, cam, q, a); ballDone = true; }
    // a player being slapped recoils away from the hit
    const x = q(PX(p) - cam) + ((p.state === 'grabbed' || p.state === 'mobbed') && p.hitT > 0 ? -p.face * (p.hitT > 3 ? 2 : 1) : 0)
      + (p.zombieT > 0 && p.state === 'run' ? Math.round(Math.sin(st.frame * .12) * 1.5) : 0);   // zombies sway as they shuffle
    if (x < -30 || x > W + 30) continue;
    if (p.inv > 0 && (st.frame >> 2) % 2 && p.state === 'run') continue;
    const left = p.face < 0, c = spr(p.L, poseOf(p, st), left);
    g.drawImage(c, left ? x - (SW - SOX - 1) : x - SOX, q(PY(p) - PZ(p)) - SOY);
    // a crying player sprays tears to both sides
    if (p.cryT > 0 && p.state === 'run') {
      const ey = q(PY(p) - PZ(p)) - 22;
      for (let i = 0; i < 2; i++) {
        const t = ((st.frame + i * 7) % 14) / 14;
        for (const s of [-1, 1]) r(q(x + s * (4 + t * 7)), q(ey - 4 * t + 14 * t * t), 2, 2, '#5ae0ff');
      }
    }
    if (p.state === 'down') for (let i = 0; i < 3; i++) { const t = st.frame * .12 + i * 2.1; r(q(x + (left ? 12 : -12) + Math.cos(t) * 6), q(PY(p) - 16 + Math.sin(t) * 2), 2, 2, i % 2 ? '#f2d23a' : '#ffffff'); }
  }
  if (!ballDone) drawBall(g, st, cam, q, a);
  // slow motion after a super shot: a cool tint over the pitch
  if (st.slow > 0 && !st.cutin) { g.fillStyle = `rgba(40,30,110,${Math.min(.22, st.slow * .012)})`; g.fillRect(0, 0, W, H); }
  // name tags: the ball carrier, and each human's player
  if (st.sub !== 'pose') for (const p of st.players) {
    if (p !== st.ball.owner && !(st.teams[p.T.side].human >= 0 && p === p.T.ctrl)) continue;
    const nm = p.name.toUpperCase(), x = q(PX(p) - cam - textW(nm) / 2);
    textO(g, nm, x, q(PY(p)) + 3, p === st.ball.owner ? '#f2d23a' : '#f4efe6');
  }
  // control markers over the human-controlled players
  st.teams.forEach(T => {
    const p = T.ctrl; if (!p || T.human < 0 || st.sub === 'pose') return;
    const x = q(PX(p) - cam), y = q(PY(p) - PZ(p)) - 45 - ((st.frame >> 3) % 2);
    const col = T.human ? '#3fbf6a' : '#f2a516', lbl = T.human ? '2P' : '1P';
    r(x - 6, y - 1, 13, 8, INK); r(x - 5, y, 11, 6, col); text(g, lbl, x - 4, y + 1, INK);
    r(x - 2, y + 7, 5, 1, INK); r(x - 1, y + 8, 3, 1, INK); r(x - 1, y + 7, 3, 1, col); r(x, y + 8, 1, 1, col);
  });
  // effects
  for (const f of st.fx) {
    const x = q(f.x - cam), y = q(f.y - f.z);
    if (f.kind === 'dust') { g.globalAlpha = Math.max(0, 1 - f.t / 18); r(x - 2 - (f.t >> 2), y - 2 - (f.t >> 3), 3 + (f.t >> 1), 3, '#d8e8c0'); g.globalAlpha = 1; }
    else if (f.kind === 'conf') r(x, y, 2, 2, f.col);
    else if (f.kind === 'spark') { const s = 6 - (f.t >> 1); if (s > 0) { r(x - s, y, s * 2 + 1, 1, '#ffffff'); r(x, y - s, 1, s * 2 + 1, '#ffffff'); r(x - 1, y - 1, 3, 3, '#f2d23a'); } }
  }
  for (const p of st.pops) { const y = Math.round(p.y - (40 - p.t) / 3); textO(g, p.s, q(p.x - cam - textW(p.s) / 2), y, p.col); }
  g.setTransform(S, 0, 0, S, 0, 0);
  // scoreboard
  r(0, 0, W, 18, INK); r(0, 17, W, 1, '#3a3466');
  const [A, B] = st.teams;
  g.drawImage(flag(A.c.k), 3, 1); g.drawImage(flag(B.c.k), W - 27, 1);
  text(g, A.c.k, 31, 2, '#f4efe6'); text(g, B.c.k, W - 31 - textW(B.c.k), 2, '#f4efe6');
  // the title backdrop is a staged scene, not a real match: no score, clock or meters
  if (st.sub === 'pose') { text(g, 'VS', 128 - textW('VS', 2) / 2, 3, '#f2a516', 2); }
  else {
  const meter = (T, x) => { r(x, 10, 40, 4, '#241f44'); const full = T.meter >= 100; r(x, 10, Math.round(T.meter * .4), 4, full ? ((st.frame >> 2) % 2 ? '#ffffff' : SUPERS[T.c.sup].col) : T.rageT > 0 ? '#ff5a3a' : '#5a5290'); };   // red while the rage boost is on
  meter(A, 31); meter(B, W - 71);
  text(g, String(A.score), 100 - textW(String(A.score), 2), 3, '#f2a516', 2);
  text(g, String(B.score), 156, 3, '#f2a516', 2);
  const mins = Math.min(90, Math.floor(st.clock / MIN_FR)), clk = st.golden ? 'GG' : mins + "'";
  text(g, clk, 128 - (textW(clk) >> 1), 2, st.golden ? '#ff6ac8' : '#5ae0ff');
  r(122, 9, 13, 1, '#3a3466'); r(122, 9, Math.round(13 * Math.min(1, st.clock / (90 * MIN_FR))), 1, '#5ae0ff');
  }
  // banner
  if (st.banner && st.banner.t > 0) {
    const bn = st.banner, k = bn.s.length <= 6 ? 4 : bn.s.length <= 9 ? 3 : 2, w = textW(bn.s, k);
    const pop = Math.max(0, bn.t - (bn.max - 10)), y = 70 - pop * 3;
    if (bn.flash && (st.frame >> 2) % 2) textO(g, bn.s, 128 - (w >> 1), y, '#ffffff', k);
    else textO(g, bn.s, 128 - (w >> 1), y, bn.col, k);
    if (bn.sub) textO(g, bn.sub, 128 - (textW(bn.sub) >> 1), y + 6 * k + 4, '#ffffff');
  }
  if (st.cutin) drawCutin(g, st);
  else if (st.slow > 0) { const h = Math.min(16, st.slow); r(0, 18, W, h, INK); r(0, H - h, W, h, INK); }
}

/* ---------- styles for the game shell ---------- */
const CSS = `
.sc{--sc-ink:#f4efe6;--sc-dim:#b9b2d6;--sc-panel:#1d1936;--sc-edge:#3a3466;display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;align-items:start;color:var(--sc-ink);font:15px/1.5 "Chakra Petch",system-ui,sans-serif}
.sc *{box-sizing:border-box;min-width:0}
.sc{--sc-px:"Press Start 2P",monospace}
.sc.vi{--sc-px:"Tiny5","Press Start 2P",monospace}
.sc.vi :is(.sc-ov .px,.sc-btn,.sc-keys kbd,.sc-head,.sc-flag,.sc-flag i,.sc-info h4,.sc-bracket b,.sc-vs b,.sc-hud h3,.sc-team b,.sc-team .tag,.sc-clock,.sc-meter,.sc-tb button){font-size-adjust:cap-height .8}
.sc-lang{display:flex;gap:6px;justify-content:center;margin-top:.9em}
.sc-lang button{font:600 13px "Chakra Petch",system-ui,sans-serif;min-height:32px;padding:4px 12px;border-radius:8px;border:2px solid #3a3466;background:#1d1936;color:var(--sc-dim);cursor:pointer}
.sc-lang button[aria-pressed="true"]{border-color:#f2a516;color:#fff;background:#3d3168}
.sc-lang button:focus-visible{outline:3px solid #5ae0ff;outline-offset:2px}
.sc-cab{background:linear-gradient(#2a2450,#1d1936);border:2px solid var(--sc-edge);border-radius:18px;padding:14px;box-shadow:inset 0 2px 0 rgba(255,255,255,.08)}
.sc-screen{position:relative;width:100%;max-width:min(860px,calc((100svh - 170px) * 4 / 3));min-width:240px;aspect-ratio:4/3;margin-inline:auto;background:#000;border-radius:6px;outline:4px solid #0b0a16;overflow:hidden}
.sc-screen canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;display:block}
.sc-ov{position:absolute;inset:0;display:grid;place-items:center;padding:3%;text-align:center;background:radial-gradient(circle at 50% 45%,rgba(14,12,30,.6),rgba(14,12,30,.9));overflow:auto}
.sc-ov[hidden]{display:none!important}
.sc-ov > div{width:100%}
.sc-ov .px{font-family:var(--sc-px);line-height:1.4}
.sc-logo{font-size:clamp(20px,5.4vw,40px);color:#3fbf6a;text-shadow:3px 3px 0 #f4efe6,6px 6px 0 #0b0a16;margin:0 0 .4em;letter-spacing:-.02em}
.sc-big{font-size:clamp(13px,3vw,22px);margin:0 0 .5em;color:#fff}
.sc-sub{color:var(--sc-dim);margin:0 0 1em;font-size:15px}
.sc-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.sc-btn{font:12px var(--sc-px);min-height:44px;padding:12px 16px;border-radius:10px;border:2px solid #0b0a16;background:#f2a516;color:#1b1206;cursor:pointer;box-shadow:0 4px 0 #7a4a06}
.sc-btn.alt{background:#3fbf6a;box-shadow:0 4px 0 #1d6e3a;color:#06170c}
.sc-btn.ghost{background:#2a2450;color:#f4efe6;box-shadow:0 4px 0 #0b0a16;border-color:#3a3466}
.sc-btn:hover{filter:brightness(1.08)}.sc-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #0b0a16}
.sc-btn:focus-visible,.sc-flag:focus-visible{outline:3px solid #5ae0ff;outline-offset:2px}
.sc-keys{margin-top:1.1em;font-size:13px;color:var(--sc-dim)}
.sc-keys kbd{font:11px var(--sc-px);background:#2a2450;border:1px solid #4a4380;border-radius:4px;padding:2px 5px;color:#fff}
.sc-guide{border-top:2px solid var(--sc-edge);padding-top:12px}
.sc-guide .sc-keys{margin:0;display:grid;gap:12px}
.sc-guide h4{margin:0 0 -4px;font:10px var(--sc-px);font-weight:400;color:#f2a516}
.sc-guide h4:nth-of-type(2){color:#3fbf6a}.sc-guide h4:nth-of-type(3){color:var(--sc-dim)}
.sc-guide dl{margin:0;display:grid;grid-template-columns:118px 1fr;gap:6px 10px;align-items:center;background:#16132b;border:1px solid var(--sc-edge);border-radius:10px;padding:8px 10px}
.sc-guide dt{display:flex;gap:3px;flex-wrap:wrap}
.sc-guide dd{margin:0;color:var(--sc-ink);font-size:14px;line-height:1.3}
.sc-guide kbd{min-width:22px;text-align:center;padding:4px 5px;box-shadow:0 2px 0 #0b0a16}
.sc-guide ul{margin:0;padding:0;list-style:none;display:grid;gap:6px}
.sc-guide li{position:relative;padding-left:16px;font-size:13px;line-height:1.4}
.sc-guide li::before{content:"";position:absolute;left:0;top:.45em;width:7px;height:7px;background:#5ae0ff}
.sc-head{font:clamp(10px,2.2vw,15px)/1.4 var(--sc-px);margin:0 0 .7em;color:#fff}
.sc-head b{font-weight:400;color:#f2a516}.sc-head b.p2{color:#3fbf6a}
.sc-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(4px,1vw,8px);max-width:540px;margin:0 auto .7em}
.sc-flag{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;background:#2a2450;border:2px solid #3a3466;border-radius:10px;padding:clamp(4px,1vw,8px) 2px;color:#f4efe6;font:clamp(8px,1.5vw,10px) var(--sc-px);cursor:pointer;min-height:44px}
.sc-flag img{width:clamp(28px,6vw,48px);aspect-ratio:3/2;image-rendering:pixelated;border:2px solid #0b0a16;box-shadow:0 2px 0 #0b0a16;display:block}
.sc-flag:hover{border-color:#5a5290}
.sc-flag.cur{border-color:#f2a516;background:#3d3168;box-shadow:0 0 0 2px rgba(242,165,22,.35);transform:translateY(-2px)}
.sc-flag.cur.p2{border-color:#3fbf6a;box-shadow:0 0 0 2px rgba(63,191,106,.35)}
.sc-flag i{position:absolute;top:-6px;right:-4px;font:8px var(--sc-px);font-style:normal;background:#f2a516;color:#1b1206;border:1px solid #0b0a16;border-radius:4px;padding:2px 3px}
.sc-info{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;background:rgba(29,25,54,.92);border:2px solid var(--sc-edge);border-radius:12px;padding:8px 12px;max-width:540px;margin:0 auto .7em;text-align:left}
.sc-info img{width:48px;image-rendering:pixelated;border:2px solid #0b0a16}
.sc-info h4{margin:0;font:12px var(--sc-px)}
.sc-info p{margin:2px 0 0;font-size:13px;color:var(--sc-dim)}
.sc-stats{display:grid;grid-template-columns:auto auto;gap:0 10px;font-size:12px;color:var(--sc-dim)}
.sc-stats span:nth-child(even){color:#f2a516;letter-spacing:1px}
.sc-bracket{display:grid;gap:8px;max-width:440px;margin:0 auto 1em}
.sc-bracket div{display:grid;grid-template-columns:1fr auto auto auto;align-items:center;gap:8px;background:rgba(29,25,54,.92);border:2px solid var(--sc-edge);border-radius:10px;padding:6px 10px;text-align:left;font-size:14px}
.sc-bracket div.now{border-color:#f2a516}.sc-bracket div.won{opacity:.75}.sc-bracket div.later{opacity:.5}
.sc-bracket img{width:30px;image-rendering:pixelated;border:1px solid #0b0a16}
.sc-bracket b{font:10px var(--sc-px);font-weight:400;color:#f2a516}
.sc-vs{display:flex;align-items:center;justify-content:center;gap:clamp(10px,3vw,24px);margin:0 0 .8em}
.sc-vs img{width:clamp(40px,10vw,72px);image-rendering:pixelated;border:2px solid #0b0a16;box-shadow:0 3px 0 #0b0a16}
.sc-vs b{font:clamp(16px,4vw,30px) var(--sc-px);font-weight:400;color:#f2a516}
.sc-hud{background:var(--sc-panel);border:2px solid var(--sc-edge);border-radius:14px;padding:14px;display:grid;gap:14px}
.sc-hud h3{margin:0 0 6px;font:11px var(--sc-px);color:var(--sc-dim);font-weight:400}
.sc-team{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;margin-top:6px}
.sc-team img{width:30px;image-rendering:pixelated;border:1px solid #0b0a16}
.sc-team img[src=""]{visibility:hidden}
.sc-team b{font:16px var(--sc-px);font-weight:400;color:#f2a516}
.sc-team .tag{font:9px var(--sc-px);padding:3px 4px;border-radius:4px;background:#f2a516;color:#140d02;margin-left:4px}
.sc-team .tag.p2{background:#3fbf6a}.sc-team .tag.cpu{background:#4a4380;color:#f4efe6}
.sc-clock{font:13px var(--sc-px);color:#5ae0ff;margin-top:8px}
.sc-meter{display:grid;grid-template-columns:40px 1fr;gap:8px;align-items:center;font:10px var(--sc-px);margin-top:6px}
.sc-bar{height:10px;background:#0b0a16;border:1px solid #4a4380;border-radius:3px;overflow:hidden}
.sc-bar i{display:block;height:100%;width:0;background:#5a5290;transition:width .12s}
.sc-bar.full i{background:#f2a516;animation:scflash .3s steps(2) infinite}
@keyframes scflash{to{background:#fff}}
.sc-status{min-height:1.5em;color:#5ae0ff;font-size:14px}
.sc-row{display:flex;gap:8px;flex-wrap:wrap}
.sc-row .sc-btn{font-size:8px;line-height:1.5;min-height:40px;padding:8px 6px;flex:1 1 0;min-width:0;white-space:normal;text-align:center;overflow-wrap:break-word}
.sc-pad{display:none;grid-column:1/-1;justify-content:space-between;align-items:center;gap:16px;padding:6px 4px;user-select:none;-webkit-user-select:none;touch-action:none}
.sc-stick{position:relative;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle,#2a2450 0 40%,#1d1936 41%);border:2px solid #3a3466;touch-action:none}
.sc-stick i{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:#4a4380;border:2px solid #0b0a16;box-shadow:0 4px 0 #0b0a16}
.sc-tb{display:grid;grid-template-columns:repeat(2,72px);gap:10px;align-items:center}
.sc-tb button{width:72px;height:72px;border-radius:50%;border:2px solid #0b0a16;font:9px var(--sc-px);color:#fff;touch-action:none;background:#2c78d8;box-shadow:0 5px 0 #143e7a}
.sc-tb button[data-b="shoot"]{background:#e0412c;box-shadow:0 5px 0 #7a160c}
.sc-tb button[data-b="jump"]{grid-column:1/-1;justify-self:center;background:#3fbf6a;box-shadow:0 5px 0 #1d6e3a;height:56px;width:110px;border-radius:28px}
.sc-tb button.on{transform:translateY(4px);box-shadow:0 1px 0 #0b0a16}
@media (max-width:760px){.sc{grid-template-columns:minmax(0,1fr);gap:12px}.sc-cab{padding:8px;border-radius:14px}
 .sc-screen{max-width:100%}.sc-ov{padding:2%}.sc-sub{font-size:13px;margin-bottom:.6em}.sc-ov .sc-keys{display:none}.sc-info{display:none}
 .sc-pad{order:2}.sc-hud{order:3;grid-template-columns:repeat(2,minmax(0,1fr));padding:10px;gap:10px}.sc-hud .wide{grid-column:1/-1}}
@media (pointer:coarse),(max-width:760px){.sc-pad{display:flex}}
@media (pointer:coarse){.sc-guide{display:none}}
@media (prefers-reduced-motion:reduce){.sc-bar.full i{animation:none}}
`;

/* ---------- the game ---------- */
function mount(host, opts) {
  opts = opts || {};
  if (!document.getElementById('sc-style')) { const s = document.createElement('style'); s.id = 'sc-style'; s.textContent = CSS; document.head.appendChild(s); }
  host.innerHTML = `
  <div class="sc">
    <div class="sc-cab"><div class="sc-screen">
      <canvas width="${W * RS}" height="${H * RS}" data-la="pitch"></canvas>
      <div class="sc-ov"></div>
    </div></div>
    <aside class="sc-hud" aria-live="polite">
      <div class="wide"><h3 data-k="round"></h3>
        <div class="sc-team"><img data-k="fa" src="" alt=""><span><span data-k="na">–</span><span class="tag" data-k="ta">1P</span></span><b data-k="sa">0</b></div>
        <div class="sc-team"><img data-k="fb" src="" alt=""><span><span data-k="nb">–</span><span class="tag cpu" data-k="tb">CPU</span></span><b data-k="sb">0</b></div>
        <div class="sc-clock" data-k="clock">0'</div></div>
      <div><h3 data-l="superH"></h3>
        <div class="sc-meter"><span data-k="ka">–</span><div class="sc-bar" data-k="ba"><i data-k="ma"></i></div></div>
        <div class="sc-meter"><span data-k="kb">–</span><div class="sc-bar" data-k="bb"><i data-k="mb"></i></div></div>
        <div class="sc-status" data-k="msg"></div></div>
      <div><h3 data-l="cupsH"></h3><div class="sc-status" data-k="cups">0</div></div>
      <div class="sc-row wide"><button class="sc-btn ghost" data-a="pause" data-l="pause"></button><button class="sc-btn ghost" data-a="mute"></button><button class="sc-btn ghost" data-a="music"></button></div>
      <div class="sc-guide wide"><h3 data-l="guideH"></h3><div class="sc-keys" data-k="guide"></div></div>
    </aside>
    <div class="sc-pad">
      <div class="sc-stick" data-la="move"><i></i></div>
      <div class="sc-tb"><button data-b="pass" data-la="passA" data-l="pass"></button><button data-b="shoot" data-la="shootA" data-l="shoot"></button><button data-b="jump" data-la="jumpA" data-l="jump"></button></div>
    </div>
  </div>`;
  const cvs = host.querySelector('canvas'), g = cvs.getContext('2d'), ov = host.querySelector('.sc-ov');
  const KK = {}; host.querySelectorAll('[data-k]').forEach(el => KK[el.dataset.k] = el);
  const snd = Sound();
  let st = posedState(), mode = 'title', modeT = 0, paused = false, raf = 0, last = 0, acc = 0, hudKey = '';
  let pick = null, cup = null, match = null;     // match: { a, b, two, round }
  let cups = 0; try { cups = +localStorage.getItem('scrambleCupWins') || 0; } catch (e) {}
  let lastTeam = 0; try { const k = TEAMS.findIndex(t => t.k === localStorage.getItem('scrambleCupTeam')); if (k >= 0) lastTeam = k; } catch (e) {}
  const rng = Math.random;

  /* input */
  const mkHeld = () => ({ l: 0, r: 0, u: 0, d: 0, tl: 0, tr: 0, tu: 0, td: 0, pass: 0, shoot: 0, jump: 0 });
  const held = [mkHeld(), mkHeld()];
  const KEYS = {
    KeyW: [0, 'u'], KeyA: [0, 'l'], KeyS: [0, 'd'], KeyD: [0, 'r'],
    KeyJ: [0, 'pass'], KeyZ: [0, 'pass'], KeyK: [0, 'shoot'], KeyX: [0, 'shoot'], KeyL: [0, 'jump'], Space: [0, 'jump'], KeyC: [0, 'jump'],
    ArrowUp: [1, 'u'], ArrowLeft: [1, 'l'], ArrowDown: [1, 'd'], ArrowRight: [1, 'r'],
    Period: [1, 'pass'], Numpad1: [1, 'pass'], Slash: [1, 'shoot'], Numpad2: [1, 'shoot'], ShiftRight: [1, 'jump'], Numpad3: [1, 'jump'], Quote: [1, 'jump']
  };
  const twoP = () => !!(match && match.two);
  function press(p, a, down) {
    const h = held[p];
    if (a === 'pass' || a === 'shoot' || a === 'jump') { if (down) h[a] = 1; return; }
    h[a] = down ? 1 : 0;
  }
  function onKey(e) {
    if (!host.isConnected || host.offsetParent === null) return;
    const down = e.type === 'keydown';
    if (down && (e.code === 'KeyP' || e.code === 'Escape')) {
      if (mode === 'play') { togglePause(); e.preventDefault(); }
      else if (mode === 'select' && e.code === 'Escape') { e.preventDefault(); if (pick.who) { pick.who = 0; pick.chosen[0] = -1; drawSelect(); } else toTitle(); }
      return;
    }
    if (down && e.code === 'KeyM' && !e.repeat) { e.preventDefault(); snd.wake(); setMusic(!mOn); return; }
    if (mode === 'select' && down) { selectKey(e); return; }
    if (down && !e.repeat && mode === 'title') {
      if (e.code === 'Digit1' || e.code === 'Enter') { e.preventDefault(); beginSelect(false); return; }
      if (e.code === 'Digit2') { e.preventDefault(); beginSelect(true); return; }
      if (e.code === 'Digit3' || e.code === 'KeyF') { e.preventDefault(); beginSelect('friendly'); return; }
    }
    if (down && !e.repeat && (mode === 'bracket' || mode === 'result') && modeT > 12 && (e.code === 'Enter' || e.code === 'Space')) {
      const b = ov.querySelector('[data-default]') || ov.querySelector('[data-go]'); if (b) { e.preventDefault(); b.click(); } return;
    }
    const m = KEYS[e.code]; if (!m) return;
    if (mode !== 'play') return;
    e.preventDefault();
    if (e.repeat) return;
    let p = m[0]; if (p === 1 && !twoP()) p = 0;
    press(p, m[1], down);
  }
  window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
  // touch: analog stick for movement, buttons for actions (player one)
  const stick = host.querySelector('.sc-stick'), knob = stick.querySelector('i');
  let stickId = null;
  function stickAt(e) {
    const bx = stick.getBoundingClientRect(), dx = e.clientX - (bx.left + bx.width / 2), dy = e.clientY - (bx.top + bx.height / 2), m = Math.hypot(dx, dy), lim = bx.width * .32;
    const k = m > lim ? lim / m : 1; knob.style.transform = `translate(${dx * k}px,${dy * k}px)`;
    const h = held[0], dead = bx.width * .12;
    h.tl = dx < -dead ? 1 : 0; h.tr = dx > dead ? 1 : 0; h.tu = dy < -dead ? 1 : 0; h.td = dy > dead ? 1 : 0;
  }
  function stickOff() { stickId = null; knob.style.transform = ''; const h = held[0]; h.tl = h.tr = h.tu = h.td = 0; }
  stick.addEventListener('pointerdown', e => { e.preventDefault(); snd.wake(); stickId = e.pointerId; try { stick.setPointerCapture(e.pointerId); } catch (_) {} stickAt(e); });
  stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) stickAt(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => stick.addEventListener(ev, e => { if (e.pointerId === stickId) stickOff(); }));
  host.querySelectorAll('.sc-tb button').forEach(b => {
    b.addEventListener('pointerdown', e => { e.preventDefault(); snd.wake(); b.classList.add('on'); if (mode === 'play') press(0, b.dataset.b, true); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, () => b.classList.remove('on')));
  });
  host.querySelector('[data-a="pause"]').addEventListener('click', () => { if (mode === 'play') togglePause(); });
  const muteBtn = host.querySelector('[data-a="mute"]');
  host.addEventListener('pointerdown', () => { menuTry = 0; }, true);
  const setMuteLabel = () => { muteBtn.textContent = tr(snd.muted ? 'soundOff' : 'soundOn'); };
  muteBtn.addEventListener('click', () => { snd.muted = !snd.muted; setMuteLabel(); });

  /* background music: a goofy oom-pah march for the menus, generated note by note */
  const NOTE = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return 440 * Math.pow(2, ({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12) / 12); };
  const tune = str => str.trim().split(/\s+/);
  const MEL = tune(`
    G4 . C5 . E5 . C5 . G4 . C5 E5 G5 - . .   A5 . G5 . F5 . E5 . D5 . . . G4 . . .
    G4 . B4 . D5 . B4 . G4 . B4 D5 F5 - . .   E5 . D5 . C5 . B4 . C5 - - - . . . .
    E5 E5 . E5 . C5 E5 . G5 - . . G4 - . .    C5 . . G4 . . E4 . . A4 . B4 . A#4 A4 .
    G4 E5 G5 A5 . F5 G5 . E5 . C5 D5 B4 . . . C5 . G4 . E4 . G4 . C5 . . . C6 . . .`);
  const CHORDS = ['C', 'F', 'G', 'C', 'C', 'F', 'G', 'C'];
  const ROOT = { C: ['C3', 'G2'], F: ['F2', 'C3'], G: ['G2', 'D3'] };
  const STAB = { C: ['E4', 'G4'], F: ['F4', 'A4'], G: ['D4', 'B4'] };
  // the match theme: a driving, heroic stadium anthem in A minor
  const EPIC = tune(`
    A4 - - - E5 - - - A5 - G5 - E5 - - -   F5 - - - E5 - D5 - C5 - - - A4 - - -
    G4 - C5 - E5 - G5 - - - E5 - G5 - C6 -  B5 - - - A5 - G5 - D5 - - - - - - -
    A5 - - - - - E5 - A5 - B5 - C6 - - -    A5 - - - G5 - F5 - E5 - - - C5 - - -
    D5 - - - G5 - - - B5 - - - D6 - - -     G#5 - - - - - - - B5 - - - E5 - . .`);
  const EPIC_CH = ['A', 'F', 'C', 'G', 'A', 'F', 'G', 'E'];
  const EPIC_ROOT = { A: 'A2', F: 'F2', C: 'C3', G: 'G2', E: 'E2' };
  const FIFTH = f => f * 1.4983;
  function epicStep(t, i, sp, pass) {
    const bar = i >> 4, s16 = i & 15, ch = EPIC_CH[bar], root = NOTE(EPIC_ROOT[ch]);
    const n = EPIC[i];
    if (pass && n !== '.' && n !== '-') {                                                  // the heroic lead comes in on the second pass
      let len = 1; while (EPIC[(i + len) % 128] === '-') len++;
      const f = NOTE(n), d = sp * len * .92;
      snd.at(t, f, d, 'square', .032, 0); snd.at(t, f / 2, d, 'sawtooth', .018, 0);       // brass: square lead doubled an octave down
      if (len >= 4) snd.at(t + sp * 2, f * 1.006, d - sp * 2, 'square', .012, 0);           // a little chorus on long notes
    }
    if (!pass && (s16 === 0 || s16 === 6 || s16 === 8 || s16 === 14)) [root * 4, FIFTH(root * 4)].forEach(f => snd.at(t, f, sp * 1.6, 'sawtooth', .016, 0));  // build-up stabs
    snd.at(t, s16 % 2 ? root * 2 : root, sp * .8, 'sawtooth', .03, 0);                    // driving 16th bass
    if (s16 === 0) { [root * 2, FIFTH(root * 2), root * 4].forEach(f => snd.at(t, f, sp * 15, 'sawtooth', .012, 0)); }       // power-chord pad
    if (s16 === 0 || s16 === 6 || s16 === 8 || s16 === 11) snd.drum(t, 'kick');
    if (s16 === 4 || s16 === 12) snd.drum(t, 'snare');
    else if (s16 % 2 === 0) snd.drum(t, 'hat');
    if (i === 0) snd.drum(t, 'crash');
    if (bar === 7 && s16 >= 12) snd.drum(t, 'tom', [220, 180, 150, 120][s16 - 12]);            // tom fill into the loop
  }
  let mSong = 'march';
  let mOn = true, mTempo = 0, mStep = 0, mNext = 0, mHold = 0, mTimer = 0;
  try { mOn = localStorage.getItem('scrambleCupMusic') !== 'off'; } catch (e) {}
  snd.musicTick = () => {
    const ac = snd.ctx(); if (!ac || !mTempo || !mOn || snd.muted) { if (ac) mNext = ac.currentTime + .05; return; }
    const sp = 60 / mTempo / 4;
    if (mNext < ac.currentTime) mNext = Math.max(ac.currentTime + .05, mHold);
    while (mNext < ac.currentTime + .15) {
      const i = mStep % 128, bar = i >> 4, s16 = i & 15, pass = Math.floor(mStep / 128) % 2, t = mNext, ch = CHORDS[bar];
      if (mSong === 'epic') { epicStep(t, i, sp, mStep >= 128); mStep++; mNext += sp; continue; }
      const n = MEL[i];
      if (n !== '.' && n !== '-') {
        let len = 1; while (MEL[(i + len) % 128] === '-') len++;
        const f = NOTE(n);
        snd.at(t, f * 1.04, sp * len * .8, pass ? 'triangle' : 'square', pass ? .05 : .028, -f * .04);   // little scoop up into each note, kazoo style
      }
      if (s16 % 8 === 0) snd.at(t, NOTE(ROOT[ch][s16 ? 1 : 0]), sp * 1.6, 'triangle', .11, 0);          // oom
      if (s16 % 8 === 4) STAB[ch].forEach(x => snd.at(t, NOTE(x), sp * .5, 'square', .014, 0));        // pah
      if (s16 % 8 === 0) snd.drum(t, 'kick'); else if (s16 % 8 === 4) snd.drum(t, 'snare'); else if (s16 % 2 === 0) snd.drum(t, 'hat');
      if (i === 124) snd.at(t, 500, sp * 4, 'sine', .05, 900);                                         // slide whistle at the loop end
      mStep++; mNext += sp;
    }
  };
  // menus and team select play the uploaded soundtrack; matches use the generated anthem.
  // If the track can't load, the menus fall back to the generated march.
  const menuAudio = new Audio(); menuAudio.loop = true; menuAudio.volume = .55; menuAudio.preload = 'auto';
  let menuWanted = false, menuAt = 0, menuFailed = false, menuTry = 0;
  menuAudio.addEventListener('error', () => { if (!menuFailed) { menuFailed = true; if (menuWanted) { menuWanted = false; music(118); } } });
  menuAudio.src = MENU_TRACK;
  function syncMenu() {
    const want = menuWanted && mOn && !snd.muted && performance.now() >= menuAt;
    if (want && menuAudio.paused && performance.now() - menuTry > 800) { menuTry = performance.now(); const pr = menuAudio.play(); if (pr && pr.catch) pr.catch(() => {}); }
    else if (!want && !menuAudio.paused) menuAudio.pause();
  }
  function music(tempo, delay, song) {
    const ac = snd.ctx(); song = song || 'march';
    if (song === 'march' && !menuFailed) { menuWanted = true; menuAt = performance.now() + (delay || 0) * 1000; mTempo = 0; return; }
    if (song === 'epic') menuWanted = false;
    if (tempo !== mTempo || song !== mSong) { mTempo = tempo; mSong = song; mStep = song === 'epic' && mTempo > 150 ? 128 : 0; }
    mHold = ac ? ac.currentTime + (delay || 0) : 0; mNext = mHold;
  }
  function musicHold(sec) { const ac = snd.ctx(); if (ac) { mHold = ac.currentTime + sec; mNext = mHold; } }
  mTimer = setInterval(snd.musicTick, 30);
  const musicBtn = host.querySelector('[data-a="music"]');
  function setMusic(on) { mOn = on; musicBtn.textContent = tr(on ? 'musicOn' : 'musicOff'); musicBtn.setAttribute('aria-pressed', String(on)); try { localStorage.setItem('scrambleCupMusic', on ? 'on' : 'off'); } catch (e) {} }
  // relabel the fixed parts of the shell (sidebar, touch pad) in the current language
  const root = host.querySelector('.sc');
  function applyLang() {
    root.classList.toggle('vi', LANG === 'vi'); root.lang = LANG;
    root.querySelectorAll('[data-l]').forEach(el => { el.textContent = tr(el.dataset.l); });
    root.querySelectorAll('[data-la]').forEach(el => { el.setAttribute('aria-label', tr(el.dataset.la)); });
    KK.guide.innerHTML = tr('guide').map(([who, rows]) => `<h4>${who}</h4><dl>${rows.map(([ks, what]) =>
      `<dt>${ks.map(k => `<kbd>${k}</kbd>`).join('')}</dt><dd>${what}</dd>`).join('')}</dl>`).join('') +
      `<ul>${tr('guideTips').map(t => `<li>${t}</li>`).join('')}</ul>`;
    setMuteLabel(); setMusic(mOn); hudKey = '';
  }
  function setLang(l) { LANG = l; try { localStorage.setItem('scrambleCupLang', l); } catch (e) {} applyLang(); }
  applyLang();
  musicBtn.addEventListener('click', () => { snd.wake(); setMusic(!mOn); });
  ov.addEventListener('click', e => {
    const b = e.target.closest('[data-go]'); if (!b || b.disabled) return; snd.wake();
    const go = b.dataset.go;
    if (go === '1' || go === '2') beginSelect(go === '2');
    else if (go === 'friendly') beginSelect('friendly');
    else if (go.startsWith('lang:')) { setLang(go.slice(5)); toTitle(); const lb = ov.querySelector(`[data-go="${go}"]`); if (lb) lb.focus(); }
    else if (go.startsWith('lvl:')) { match.lvl = +go.slice(4); startMatch(); }
    else if (go.startsWith('pick:')) { const i = +go.slice(5); pick.cur[pick.who] = i; confirmPick(); }
    else if (go === 'kickoff') startMatch();
    else if (go === 'resume') togglePause();
    else if (go === 'title') toTitle();
    else if (go === 'next') { cup.round++; showBracket(); }
    else if (go === 'retry') startMatch();
    else if (go === 'newcup') beginSelect(false);
    else if (go === 'rematch') startMatch();
    else if (go === 'teams') beginSelect(match && !match.two ? 'friendly' : true);
  });
  ov.addEventListener('mouseover', e => {
    const b = e.target.closest('[data-go^="pick:"]'); if (!b || mode !== 'select') return;
    const i = +b.dataset.go.slice(5); if (pick.cur[pick.who] !== i) { pick.cur[pick.who] = i; drawSelect(); }
  });
  function onVis() { if (document.hidden && mode === 'play' && !paused) togglePause(); }
  document.addEventListener('visibilitychange', onVis);

  /* overlays and flow */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function show(html) { ov.innerHTML = html; ov.hidden = !html; }
  function toTitle() {
    mode = 'title'; modeT = 0; st = posedState(); paused = false; match = null; music(118);
    const lb = (l, name) => `<button data-go="lang:${l}" lang="${l}" aria-pressed="${LANG === l}">${name}</button>`;
    show(`<div><h2 class="px sc-logo">SCRAMBLE<br>CUP</h2>
      <p class="sc-sub">${tr('blurb')}</p>
      <div class="sc-btns"><button class="sc-btn" data-go="friendly">${tr('friendlyB')}</button><button class="sc-btn" data-go="1" data-default>${tr('cupB')}</button><button class="sc-btn alt" data-go="2">${tr('versusB')}</button></div>
      <div class="sc-lang" role="group" aria-label="Ngôn ngữ / Language">${lb('vi', 'Tiếng Việt')}${lb('en', 'English')}</div></div>`);
  }
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  function beginSelect(kind) {
    const friendly = kind === 'friendly', two = !!kind;      // two pickers: 2P versus, or 1P picking a CPU opponent
    mode = 'select'; modeT = 0; st = posedState(); match = null;
    pick = { two, friendly, who: 0, cur: [lastTeam, two ? (lastTeam + 1) % TEAMS.length : lastTeam], chosen: [-1, -1] };
    drawSelect();
  }
  function drawSelect() {
    const who = pick.who, cur = pick.cur[who], c = TEAMS[cur];
    const head = pick.friendly ? (who ? `<b class="p2">${tr('pickOpp')}</b>` : `<b>${tr('pickYours')}</b>`) : pick.two ? `<b class="${who ? 'p2' : ''}">${tr('playerN', who + 1)}</b> ${tr('pickA')}` : `<b>${tr('pickYours')}</b>`;
    show(`<div><h2 class="px sc-head">${head}</h2>
      <div class="sc-grid" role="listbox" aria-label="${tr('teams')}">${TEAMS.map((t, i) => `<button class="sc-flag${i === cur ? ' cur' + (who ? ' p2' : '') : ''}" role="option" aria-selected="${i === cur}" data-go="pick:${i}" aria-label="${esc(t.name)}"><img src="${flagURL(t.k)}" alt="">${t.k}${pick.chosen[0] === i && who ? '<i>' + (pick.friendly ? tr('you') : '1P') + '</i>' : ''}</button>`).join('')}</div>
      <div class="sc-info"><img src="${flagURL(c.k)}" alt=""><div><h4>${esc(c.name)}</h4><p>${tr('superOf', tr('sup')[c.sup])}</p><p>${c.squad.slice(0, 4).map(esc).join(', ')} · ${tr('gk')} ${esc(c.squad[4])}</p></div>
        <div class="sc-stats"><span>${tr('speed')}</span><span>${stars(c.spd)}</span><span>${tr('power')}</span><span>${stars(c.pow)}</span><span>${tr('skill')}</span><span>${stars(c.tec)}</span><span>${tr('keeper')}</span><span>${stars(c.gkS)}</span></div></div>
      <p class="sc-sub sc-keys" style="margin:0">${tr(who && !pick.friendly ? 'keysP2' : 'keysP1')} · ${tr('back')}</p></div>`);
    const btn = ov.querySelector('.sc-flag.cur'); if (btn && btn.scrollIntoView && modeT > 0) btn.scrollIntoView({ block: 'nearest' });
  }
  function selectKey(e) {
    const who = pick.friendly ? 0 : pick.who, at = pick.who;
    const p1 = { KeyW: -4, KeyS: 4, KeyA: -1, KeyD: 1 }, p2 = { ArrowUp: -4, ArrowDown: 4, ArrowLeft: -1, ArrowRight: 1 };
    let mv = who === 0 ? p1[e.code] : undefined; if (mv === undefined) mv = p2[e.code];
    if (mv !== undefined) {
      e.preventDefault();
      const n = pick.cur[at] + mv; if (n >= 0 && n < TEAMS.length) { pick.cur[at] = n; snd.wake(); snd.move(); drawSelect(); }
      return;
    }
    const ok = e.code === 'Enter' || e.code === 'Space' || (who === 0 ? ['KeyJ', 'KeyK', 'KeyZ', 'KeyX'] : ['Period', 'Slash', 'Numpad1', 'Numpad2']).includes(e.code);
    if (ok && !e.repeat) { e.preventDefault(); snd.wake(); confirmPick(); }
  }
  function confirmPick() {
    snd.pick();
    pick.chosen[pick.who] = pick.cur[pick.who];
    if (pick.who === 0) { lastTeam = pick.chosen[0]; try { localStorage.setItem('scrambleCupTeam', TEAMS[lastTeam].k); } catch (e) {} }
    if (pick.two && pick.who === 0) { pick.who = 1; drawSelect(); return; }
    if (pick.friendly) { match = { a: pick.chosen[0], b: pick.chosen[1], two: false, round: -1, lvl: 1 }; showLevel(); return; }
    if (pick.two) { match = { a: pick.chosen[0], b: pick.chosen[1], two: true, round: -1 }; startMatch(); return; }
    const others = TEAMS.map((_, i) => i).filter(i => i !== pick.chosen[0]);
    for (let i = others.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [others[i], others[j]] = [others[j], others[i]]; }
    cup = { team: pick.chosen[0], opps: others.slice(0, 3), round: 0 };
    showBracket();
  }
  function showLevel() {
    mode = 'bracket'; modeT = 0;
    const a = TEAMS[match.a], b = TEAMS[match.b];
    show(`<div><h2 class="px sc-head"><b>${tr('friendlyH')}</b></h2>
      <div class="sc-vs"><img src="${flagURL(a.k)}" alt="${esc(a.name)}"><b>VS</b><img src="${flagURL(b.k)}" alt="${esc(b.name)}"></div>
      <p class="sc-sub">${tr('toughQ', esc(a.name), esc(b.name))}</p>
      <div class="sc-btns"><button class="sc-btn alt" data-go="lvl:0">${tr('easy')}</button><button class="sc-btn" data-go="lvl:1" data-default>${tr('normal')}</button><button class="sc-btn" style="background:#e0412c;color:#fff;box-shadow:0 4px 0 #7a160c" data-go="lvl:2">${tr('hard')}</button><button class="sc-btn ghost" data-go="title">${tr('title')}</button></div></div>`);
    const nb = ov.querySelector('[data-go="lvl:1"]'); if (nb) nb.focus();
  }
  function showBracket() {
    mode = 'bracket'; modeT = 0;
    const me = TEAMS[cup.team];
    match = { a: cup.team, b: cup.opps[cup.round], two: false, round: cup.round };
    const ROUNDS = tr('rounds');
    const rows = ROUNDS.map((nm, i) => { const o = TEAMS[cup.opps[i]], cls = i < cup.round ? 'won' : i === cup.round ? 'now' : 'later';
      return `<div class="${cls}"><span>${nm}</span><img src="${flagURL(me.k)}" alt=""><b>vs</b><span style="display:flex;gap:6px;align-items:center">${i <= cup.round ? `<img src="${flagURL(o.k)}" alt="">${o.k}` : '???'}</span></div>`; }).join('');
    const o = TEAMS[match.b];
    show(`<div><h2 class="px sc-head"><b>${ROUNDS[cup.round].toUpperCase()}</b></h2>
      <div class="sc-vs"><img src="${flagURL(me.k)}" alt="${esc(me.name)}"><b>VS</b><img src="${flagURL(o.k)}" alt="${esc(o.name)}"></div>
      <p class="sc-sub">${tr('against', esc(me.name), esc(o.name))} ${tr(cup.round === 2 ? 'winCup' : 'winThrough')}</p>
      <div class="sc-bracket">${rows}</div>
      <div class="sc-btns"><button class="sc-btn" data-go="kickoff">${tr('kickoffB')}</button><button class="sc-btn ghost" data-go="title">${tr('title')}</button></div></div>`);
  }
  function startMatch() {
    snd.wake(); music(146, .3, 'epic');
    st = newMatch(match.a, match.b, match.two ? [0, 1] : [0, -1], match.lvl !== undefined ? match.lvl : Math.max(0, match.round));
    warmSprites(st);
    held.forEach(h => Object.assign(h, mkHeld()));
    mode = 'play'; modeT = 0; paused = false; show('');
    kickoff(rng() < .5 ? 0 : 1, true);
  }
  function kickoff(kt, first) {
    placeKickoff(st, kt); st.sub = 'ready'; st.subT = first ? 80 : 60;
    banner(first ? tr('cKick') : st.golden ? tr('cGolden') : tr('cKick'), st.golden ? '#ff6ac8' : '#f2a516', first ? `${st.teams[0].c.k} V ${st.teams[1].c.k}` : '', 70);
  }
  function banner(s, col, sub, t, flash) { st.banner = { s, col, sub: sub || '', t: t || 90, max: t || 90, flash }; }
  function togglePause() {
    paused = !paused; if (paused) musicHold(1e6); else musicHold(.1);
    if (paused) show(`<div><h2 class="px sc-big">${tr('paused')}</h2><div class="sc-btns"><button class="sc-btn" data-go="resume">${tr('resume')}</button><button class="sc-btn ghost" data-go="title">${tr('quit')}</button></div></div>`);
    else show('');
  }
  function finish() {
    mode = 'result'; modeT = 0; music(118, 3.2);
    const [A, B] = st.teams, sc = `<div class="sc-vs"><img src="${flagURL(A.c.k)}" alt="${esc(A.c.name)}"><b>${A.score} - ${B.score}</b><img src="${flagURL(B.c.k)}" alt="${esc(B.c.name)}"></div>`;
    const won = A.score > B.score, winner = won ? A.c.name : B.c.name;
    const ROUNDS = tr('rounds'), tb = `<button class="sc-btn ghost" data-go="title">${tr('title')}</button>`;
    if (match.two || match.round < 0) {
      show(`<div><h2 class="px sc-big">${tr('fullTime')}</h2>${sc}<p class="sc-sub">${tr('wins', esc(winner), st.golden)}</p>
        <div class="sc-btns"><button class="sc-btn" data-go="rematch">${tr('rematch')}</button><button class="sc-btn alt" data-go="teams">${tr('newTeams')}</button>${tb}</div></div>`);
      if (match.two || won) snd.win(); else snd.lose(); return;
    }
    if (!won) {
      snd.lose();
      show(`<div><h2 class="px sc-big">${tr('out')}</h2>${sc}<p class="sc-sub">${tr('beatYou', esc(B.c.name), ROUNDS[cup.round].toLowerCase())}</p>
        <div class="sc-btns"><button class="sc-btn" data-go="retry">${tr('replay')}</button><button class="sc-btn alt" data-go="newcup">${tr('newCup')}</button>${tb}</div></div>`);
      return;
    }
    snd.win();
    if (cup.round < 2) {
      show(`<div><h2 class="px sc-big">${tr('youWin')}</h2>${sc}<p class="sc-sub">${tr('through', esc(A.c.name), ROUNDS[cup.round + 1].toLowerCase())}</p>
        <div class="sc-btns"><button class="sc-btn" data-go="next">${tr('next')}</button>${tb}</div></div>`);
      return;
    }
    cups++; try { localStorage.setItem('scrambleCupWins', String(cups)); } catch (e) {}
    show(`<div><h2 class="px sc-logo">${tr('champs')}</h2>${sc}<p class="sc-sub">${tr('lift', esc(A.c.name), cups)}</p>
      <div class="sc-btns"><button class="sc-btn" data-go="newcup">${tr('newCup')}</button>${tb}</div></div>`);
  }

  /* gameplay */
  function pop(x, y, s, col) { st.pops.push({ x, y, s, col: col || '#f2d23a', t: 40 }); }
  function dust(x, y) { st.fx.push({ kind: 'dust', x, y, z: 0, t: 0 }); }
  function spark(x, y, z) { st.fx.push({ kind: 'spark', x, y, z: z || 0, t: 0 }); }
  const opp = T => st.teams[1 - T.side];
  const goalX = T => T.dir > 0 ? FX1 : FX0;          // the goal this team attacks
  const ownGoalX = T => T.dir > 0 ? FX0 : FX1;
  // a team whose player was just slapped fills its super meter 25% faster for a while
  const meterAdd = (T, v) => { T.meter = Math.min(100, T.meter + v * (T.rageT > 0 ? 1.25 : 1)); };
  const RAGE_T = 600, SLAP_SLOW_T = 72, CRY_T = 240;   // frames at 60 per second: 10 s, 1.2 s, 4 s
  const MOB_AT = 3, MOB_T = 190, ZOMBIE_T = 300;       // brawls before the beatdown; beatdown ~3 s; zombie 5 s
  function pspd(p) {
    const T = p.T; let s = 1.12 + T.c.spd * .06;
    if (p.slowT > 0) s *= .75;                       // the slapper is winded after a brawl
    if (p.zombieT > 0) s *= .5;                      // beaten up by the whole team: shuffling like a zombie
    const own = st.ball.owner;
    if (T.human < 0) {
      // CPU opponents keep the original pace
      if (own === p) s *= .88;
      s *= .9 + T.lvl * .05;
    } else if (p.role === 'f') {
      // the player's team: quicker overall, and faster still when attacking
      s *= 1.2;
      if (own === p) s *= 1.08;                                 // striker dribbles faster
      else if (own && own.T === T) s *= 1.15;                   // teammates sprint forward in attack
    } else if (own === p) s *= .88;
    return s;
  }
  // Facing with hysteresis: CPU players must want the new direction for a few
  // frames in a row before flipping, so tiny back-and-forth steps (hovering
  // around the ball, separation nudges) don't make them twitch left/right.
  function turn(p, dir, now) {
    if (!dir || dir === p.face) { p.turnT = 0; return; }
    if (now || ++p.turnT >= 8) { p.face = dir; p.turnT = 0; }
  }
  function go(p, dx, dy, spd, now) {
    const m = Math.hypot(dx, dy);
    if (m < .01) { p.mv = 0; return; }
    p.x += dx / m * spd; p.y += dy / m * spd; p.mv = 1; p.walk++;
    if (Math.abs(dx / m) > .25) turn(p, sgn(dx), now);
  }
  function release(p) { const b = st.ball; if (b.owner === p) { b.owner = null; b.x = p.x + p.face * 5; b.y = p.y + 1; } b.last = p; b.wasPass = false; b.passTo = null; b.sup = null; }
  function nearestOpp(p) {
    let best = null, bd = 1e9;
    for (const q of st.players) if (q.T !== p.T && q.state !== 'down') { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = q; } }
    return [best, bd];
  }
  // a super shot first freezes the match for the mascot cut-in; step() fires it when the cut-in ends
  function startCutin(p, aim) {
    if (st.cutin) return;
    st.cutin = { p, T: p.T, aim, t: 0 };
    if (p.z === 0) { p.state = 'kick'; p.t = 12; } p.mv = 0;
    snd.cutin(); musicHold(1.8);
  }
  function shoot(p, aim, sup, go) {
    if (sup && !go) return startCutin(p, aim);
    const T = p.T, b = st.ball, gx = goalX(T) + T.dir * 6, air = p.z > 2;
    const ty = sup ? CY + aim * 9 + (rng() - .5) * 6 : CY + (aim ? aim * 13 : (rng() - .5) * 26) + (rng() - .5) * 8;
    if (b.owner === p) release(p); else { b.last = p; b.passTo = null; b.wasPass = false; }
    const dx = gx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1;
    let sp = 5.1 + T.c.pow * .32 + (air ? .9 : 0);
    if (sup) sp = 6.4 + T.c.pow * .22;
    b.vx = dx / d * sp; b.vy = dy / d * sp;
    b.vz = air ? -.3 + rng() * .5 : .5 + rng() * 1.3 + (d > 220 ? .7 : 0);
    if (!air) b.z = Math.max(b.z, 1);
    p.cool = 16; if (p.z === 0) { p.state = 'kick'; p.t = 12; }
    if (sup) {
      const style = T.c.sup, n = Math.max(8, Math.abs(dx / b.vx));
      b.sup = { style, t: 0, team: T.side, sy: b.y, acc: 0 }; b.vz = 0; b.z = Math.max(b.z, 5);
      if (style === 'curve') { const c = rng() < .5 ? -1 : 1; b.vy += c * 2.1; b.sup.acc = -c * 4.2 / n; }
      T.meter = 0; st.shake = 12; snd.super();
      banner(tr('sup')[style].toUpperCase(), SUPERS[style].col, tr('cSuper'), 70, true);
    } else snd.shot();
    spark(b.x, b.y, b.z + 3);
  }
  function pass(p, dx, dy) {
    const T = p.T, b = st.ball, hasDir = dx || dy, ax = hasDir ? dx : T.dir, ay = hasDir ? dy : 0, al = Math.hypot(ax, ay) || 1;
    let best = null, bs = -1e9;
    for (const q of st.players) {
      if (q.T !== T || q === p || q.role === 'gk' || q.state === 'down' || q.cryT > 0) continue;
      const vx = q.x - p.x, vy = q.y - p.y, d = Math.hypot(vx, vy) || 1, align = (vx * ax + vy * ay) / (d * al);
      let s = align * 2.2 - Math.abs(d - 90) / 90 + Math.min(40, nearestOpp(q)[1]) / 40;
      if (p.role === 'gk') s += (q.x - p.x) * T.dir / 120;
      if (s > bs) { bs = s; best = q; }
    }
    if (b.owner === p) release(p);
    if (!best) { b.vx = T.dir * 3.5; b.vy = 0; b.vz = .5; }
    else {
      const tx = best.x + T.dir * 10, ty = best.y, vx = tx - b.x, vy = ty - b.y, d = Math.hypot(vx, vy) || 1;
      const err = (rng() - .5) * (.3 - T.c.tec * .05), ang = Math.atan2(vy, vx) + err;
      const lob = d > 120 || p.role === 'gk', sp = lob ? clamp(d / 34 + 1, 2.6, 4.2) : clamp(d / 26 + 1.6, 2.8, 5);
      b.vx = Math.cos(ang) * sp; b.vy = Math.sin(ang) * sp; b.vz = lob ? 2.6 : .3;
      b.passTo = best; b.wasPass = true;
    }
    p.cool = 14; if (p.z === 0 && p.role !== 'gk') { p.state = 'kick'; p.t = 8; }
    snd.pass();
  }
  function slide(p, dx, dy) {
    if (p.z > 0 || p.state !== 'run') return;
    if (dx) p.face = sgn(dx);
    const m = Math.hypot(dx, dy), ux = m ? dx / m : p.face, uy = m ? dy / m : 0;
    p.state = 'slide'; p.t = 22; p.vx = ux * 3.6; p.vy = uy * 3; p.tackleCd = 34; p.mv = 0;
    dust(p.x, p.y); snd.slide();
  }
  function knock(q, dir, t) {
    const b = st.ball;
    if (b.owner === q) { release(q); b.vx = dir * 2 + (rng() - .5); b.vy = (rng() - .5) * 2.4; b.vz = 1.8; }
    q.state = 'down'; q.t = t; q.vx = dir * 1.8; q.vy = 0; q.mv = 0; if (q.z <= 0) { q.z = 0; q.vz = 1.6; }
    spark(q.x, q.y, 12); snd.tackle();
  }
  function slideHits(p) {
    if (p.t < 3 || p.t > 20) return;
    const b = st.ball, fx = p.x + p.face * 6;
    for (const q of st.players) {
      if (q.T === p.T || q.state === 'down' || q.inv > 0 || q.z > 8) continue;
      if (Math.abs(q.x - fx) < 8 && Math.abs(q.y - p.y) < 6) {
        const had = b.owner === q;
        knock(q, p.face, q.role === 'gk' ? 30 : 46);
        if (had) { b.vx = p.vx * .7 + (rng() - .5); b.vy = p.vy * .6 + (rng() - .5) * 2; b.last = p; meterAdd(p.T, 14); pop(q.x, q.y - 30, tr('cSteal')); }
      }
    }
    if (!b.owner && !b.sup && Math.abs(b.x - fx) < 8 && Math.abs(b.y - p.y) < 6 && b.z < 8) { b.vx = p.vx * 1.1 + p.face * .5; b.vy = p.vy * 1.1; b.vz = 1; b.last = p; b.passTo = null; }
  }
  // the brawl: grab the ball carrier by the shirt, slap/punch them a few times, then knock them down
  const BRAWL_T = 56;
  function grabTarget(p) {
    const q = st.ball.owner;
    if (!q || q.T === p.T || q.role !== 'f' || q.state !== 'run' || q.z > 0 || q.inv > 0 || p.tackleCd > 0 || p.zombieT > 0) return null;
    return Math.abs(q.x - p.x) < 15 && Math.abs(q.y - p.y) < 8 ? q : null;
  }
  function startBrawl(p, q) {
    const d = sgn(q.x - p.x) || p.face;
    Object.assign(p, { state: 'grab', foe: q, t: 0, punch: 0, mv: 0, face: d, turnT: 0 });
    Object.assign(q, { state: 'grabbed', foe: p, t: 0, hitT: 0, mv: 0, face: -d, turnT: 0 });
    p.x = q.x - d * 12; p.y = q.y;
    snd.grab(); pop(q.x, q.y - 34, tr('cGrab'), '#ff6ac8');
  }
  function brawlHit(p, q) {
    const slap = rng() < .5, d = p.face;
    p.punch = 6; q.hitT = 6; st.shake = Math.max(st.shake, 3);
    spark(q.x - d * 2, q.y, 20);
    pop(q.x, q.y - 36, tr(slap ? 'cSlap' : 'cPunch'), slap ? '#ff8a9a' : '#f2d23a');
    if (slap) snd.slap(); else snd.punch();
  }
  function brawlEnd(p, q) {
    const b = st.ball, d = p.face, had = b.owner === q;
    q.foe = null; q.hitT = 0;
    knock(q, d, 46);
    if (had) { b.vx = -d * 1.3; b.vy = (rng() - .5) * .8; b.vz = 1.4; b.last = p; }   // the ball spills back toward the winner
    Object.assign(p, { state: 'run', foe: null, punch: 0, cool: 0, tackleCd: SLAP_SLOW_T, slowT: SLAP_SLOW_T });
    q.cryT = CRY_T; q.bully = p;                     // once up, the victim chases the slapper in tears
    q.T.rageT = RAGE_T;
    meterAdd(p.T, 10); st.shake = 6;
    pop(q.x, q.y - 44, tr('cKO'), '#ff5a3a');
    if (++p.slaps >= MOB_AT) { p.slaps = 0; startMob(p); }
  }
  // three brawls is too many: the whole other team gangs up on the slapper
  function startMob(tg) {
    // keepers stay home (they're clamped to their box), every outfielder still standing piles in
    const crew = st.players.filter(q => q.T !== tg.T && q.role === 'f' && !['down', 'getup'].includes(q.state));
    if (!crew.length) return;
    crew.forEach((q, k) => Object.assign(q, { state: 'mob', ma: (k / crew.length) * Math.PI * 2 + rng() * .5, punch: 0, z: 0, vz: 0, mv: 0, cryT: 0, foe: null }));
    Object.assign(tg, { state: 'mobbed', mv: 0, hitT: 0, foe: null, z: 0, vz: 0 });
    st.mob = { p: tg, t: 0 };
    banner(tr('cMob'), '#ff5a3a', tr('cMobSub'), 100, true); snd.mob(); musicHold(3.4);
  }
  // runs instead of the normal match step while the beatdown plays: everyone else waits, the clock stops
  function stepMob() {
    const m = st.mob, tg = m.p; m.t++;
    if (tg.hitT > 0) tg.hitT--;
    if (m.t % 18 === 0) tg.face = -tg.face;          // spun around by the blows
    for (const q of st.players) {
      if (q.state !== 'mob') continue;
      if (q.punch > 0) q.punch--;
      const tx = clamp(tg.x + Math.cos(q.ma) * 15, FX0 + 4, FX1 - 4), ty = clamp(tg.y + Math.sin(q.ma) * 7, FY0 + 3, FY1);
      const dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy);
      if (d > 2) { go(q, dx, dy, Math.min(d, 2.6), true); continue; }
      q.mv = 0; q.face = sgn(tg.x - q.x) || q.face;
      if (m.t < MOB_T - 12 && (m.t + q.i * 5) % 15 === 0) {
        q.beatK = rng() < .5; q.punch = 6; tg.hitT = 5; st.shake = Math.max(st.shake, 2);
        spark(tg.x + (rng() - .5) * 10, tg.y, 8 + rng() * 16); dust(tg.x + (rng() - .5) * 16, tg.y + (rng() - .5) * 4);
        if (rng() < .5) pop(tg.x + (rng() - .5) * 20, tg.y - 34 - rng() * 10, tr(q.beatK ? 'cWham' : 'cPunch'), q.beatK ? '#ff8a3a' : '#f2d23a');
        if (q.beatK) snd.punch(); else snd.slap();
      }
    }
    // the camera drifts over to the fight
    st.camX += (clamp(tg.x - W / 2, 0, FW - W) - st.camX) * .1; st.cam = st.camX;
    if (m.t >= MOB_T) {
      st.mob = null;
      for (const q of st.players) if (q.state === 'mob') Object.assign(q, { state: 'run', mv: 0, punch: 0 });
      tg.state = 'run'; knock(tg, rng() < .5 ? -1 : 1, 50);
      tg.zombieT = ZOMBIE_T; tg.slowT = 0; tg.cryT = 0;
      st.shake = 8; pop(tg.x, tg.y - 44, tr('cZombie'), '#9ccf8a'); snd.groan();
    }
  }
  function cryChase(p) {
    const a = p.bully;
    if (--p.cryT % 60 === 59) { pop(p.x, p.y - 38, tr('cCry'), '#5ae0ff'); snd.cry(); }
    if (p.cryT <= 0 || !a) { p.cryT = 0; p.bully = null; return; }
    const dx = a.x - p.x, dy = a.y - p.y;
    if (Math.hypot(dx, dy) > 9) go(p, dx, dy, pspd(p), true); else { p.mv = 0; turn(p, sgn(dx), true); }
  }
  function jump(p, dx, dy) {
    if (p.z > 0 || p.state !== 'run') return;
    const b = st.ball;
    if (b.owner === p) { release(p); b.vz = 3.4; b.z = 2; b.vx = p.face * .7 + dx * .5; b.vy = dy * .5; }   // flick the ball up for a volley
    p.state = 'jump'; p.vz = 3.5; p.z = .1; p.vx = dx * 1.1; p.vy = dy * 1.1; p.airShot = 0; p.cool = 0;
    snd.jump();
  }
  function airTouch(p, h) {
    const b = st.ball;
    if (b.owner || p.cool > 0 || b.sup) return;
    if (Math.abs(b.x - p.x) < 10 && Math.abs(b.y - p.y) < 7 && b.z > p.z + 2 && b.z < p.z + 28) {
      const T = p.T, dg = Math.abs(goalX(T) - p.x);
      if ((h && p.airShot > 0) || (!h && dg < 180)) { shoot(p, h ? sgn(((h.d || h.td) - (h.u || h.tu))) : 0, false); pop(p.x, p.y - 36, p.z > 10 ? tr('cHeader') : tr('cVolley'), '#5ae0ff'); }
      else { b.vx = p.face * 2.8; b.vy = b.vy * .3 + (rng() - .5); b.vz = 1.6; b.last = p; b.passTo = null; p.cool = 10; }
      snd.head();
    }
  }
  function doHuman(p, h) {
    const dx = (h.r || h.tr) - (h.l || h.tl), dy = (h.d || h.td) - (h.u || h.tu), b = st.ball, own = b.owner === p;
    if (p.state === 'jump') { if (h.shoot) p.airShot = 14; return; }
    if (p.state !== 'run') return;
    if (h.shoot) {
      let q;
      if (own) shoot(p, dy, p.T.meter >= 100);
      else if (!b.owner && Math.abs(b.x - p.x) < 13 && Math.abs(b.y - p.y) < 8 && b.z < 14) shoot(p, dy, p.T.meter >= 100);
      else if ((q = grabTarget(p))) { startBrawl(p, q); return; }
    } else if (h.pass) { if (own) pass(p, dx, dy); else if (p.tackleCd <= 0) { slide(p, dx, dy); return; } }
    else if (h.jump) { jump(p, dx, dy); return; }
    if (p.state === 'run') go(p, dx, dy, pspd(p), true);
  }
  function home(p) {
    const T = p.T, b = st.ball, s = SLOTS[p.i];
    let x = (T.dir > 0 ? s[0] : FW - s[0]) + (b.x - CX) * .55, y = s[1] + (b.y - CY) * .35;
    return [clamp(x, FX0 + 18, FX1 - 18), clamp(y, FY0 + 8, FY1 - 6)];
  }
  function aiCarry(p) {
    const T = p.T, d = T.dir, gx = goalX(T), lvl = T.lvl, sp = pspd(p);
    p.holdT++;
    const dg = Math.abs(gx - p.x) + Math.abs(CY - p.y) * .4, [o, od] = nearestOpp(p), range = 110 + T.c.pow * 10;
    if (T.meter >= 100 && dg < 230 && rng() < .05) return shoot(p, 0, true);
    if (dg < range && (dg < 64 || rng() < .022 + lvl * .012)) return shoot(p, 0, T.meter >= 100);
    if (od < 18 && rng() < .04 + T.c.tec * .01) return pass(p, 0, 0);
    if (p.holdT > 220 && rng() < .04) return pass(p, 0, 0);
    let ty = CY + p.aimY, uy = clamp((ty - p.y) / 30, -1, 1);
    if (o && od < 32 && (o.x - p.x) * d > -4) uy += p.y > o.y ? 1.2 : -1.2;
    if (p.y < FY0 + 10) uy = Math.max(uy, .5); if (p.y > FY1 - 8) uy = Math.min(uy, -.5);
    go(p, d, uy, sp);
  }
  function aiField(p) {
    const T = p.T, b = st.ball, own = b.owner, lvl = T.lvl, sp = pspd(p);
    if (own === p) return aiCarry(p);
    if (p.state === 'jump') return;
    if (!own && b.passTo === p) return go(p, b.x + b.vx * 4 - p.x, b.y + b.vy * 4 - p.y, sp);
    if (p === T.chaser) {
      if (own && own.T !== T) {
        const dx = own.x - p.x, dy = own.y - p.y, dist = Math.hypot(dx, dy);
        if (dist < 18 && Math.abs(dy) < 6 && p.tackleCd <= 0 && rng() < .035 + lvl * .03) { p.face = sgn(dx) || p.face; return slide(p, sgn(dx), dy / 8); }
        return go(p, dx - T.dir * 3, dy, sp);
      }
      if (!own) {
        const dist = Math.hypot(b.x - p.x, b.y - p.y);
        if (b.z > 12 && b.vz < 0 && dist < 16 && rng() < .12 + lvl * .05) return jump(p, sgn(b.x - p.x) * .4, 0);
        const lead = Math.min(14, dist / 4);
        return go(p, b.x + b.vx * lead - p.x, b.y + b.vy * lead - p.y, sp);
      }
    }
    let [hx, hy] = home(p);
    const attacking = own && own.T === T && T.human >= 0;   // only the player's team pushes up
    if (own && own.T === T && !attacking) { hx = clamp(hx + T.dir * 50, FX0 + 18, FX1 - 18); }   // CPU: original support run
    else if (attacking) {
      // the whole team pushes up: defenders step past halfway, forwards run ahead of the ball
      const d = T.dir, fwd = p.i >= 3;
      hx += d * (fwd ? 110 : 80);
      if (fwd) hx = d > 0 ? Math.max(hx, b.x + 46) : Math.min(hx, b.x - 46);
      else hx = d > 0 ? Math.max(hx, b.x - 60) : Math.min(hx, b.x + 60);
      hx = clamp(hx, FX0 + 18, FX1 - 18);
    }
    else if (p === T.second && own) { const gx = ownGoalX(T); hx = b.x + (gx - b.x) * .28; hy = b.y + (CY - b.y) * .3; }
    const dx = hx - p.x, dy = hy - p.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) go(p, dx, dy, attacking ? sp : sp * .85);
    else { p.mv = 0; const bx = b.x - p.x; if (Math.abs(bx) > 6) turn(p, sgn(bx)); }
  }
  function aiKeeper(p) {
    const T = p.T, d = T.dir, b = st.ball, gl = ownGoalX(T), homeX = gl + d * 9, h = T.human >= 0 ? held[T.human] : null;
    if (p.state === 'hold') {
      p.holdT++; p.face = d;
      if (p.holdT > 55 || (h && p.holdT > 12 && h.pass)) { p.state = 'run'; pass(p, h ? ((h.r || h.tr) - (h.l || h.tl)) : 0, h ? ((h.d || h.td) - (h.u || h.tu)) : 0); p.cool = 24; }
      return;
    }
    if (p.state !== 'run') return;
    const dxg = Math.abs(b.x - gl), spd = 1.05 + T.c.gkS * .07;
    if (!b.owner && b.vx * d < -1.5 && dxg < 80 + T.c.gkS * 8) {
      const tt = (p.x - b.x) / b.vx;
      if (tt > 0 && tt < 36) {
        const py = clamp(b.y + b.vy * tt, GY0 - 6, GY1 + 6);
        if (Math.abs(py - p.y) > 7 && rng() < .25 + T.c.gkS * .07) { p.state = 'dive'; p.vy = clamp((py - p.y) / 11, -2.7, 2.7); p.vx = d * .3; p.vz = 2.3; p.z = .1; return; }
      }
    }
    if (!b.owner && !b.sup && dxg < 54 && Math.abs(b.y - CY) < 38 && Math.hypot(b.vx, b.vy) < 3.2) return go(p, b.x - p.x, b.y - p.y, spd * 1.1);
    const ty = dxg < 320 ? clamp(CY + (b.y - CY) * .6, GY0 + 3, GY1 - 3) : CY;
    const tx = homeX + d * (clamp((320 - dxg) / 30, 0, 10) + (T.human >= 0 && b.owner && b.owner.T === T && b.owner !== p ? 22 : 0));   // keeper steps up when we attack
    if (Math.hypot(tx - p.x, ty - p.y) > 2) go(p, tx - p.x, ty - p.y, spd); else p.mv = 0;
    p.face = d;
  }
  function assignControl(T) {
    const b = st.ball;
    if (T.human < 0) {
      // the CPU chases with the outfielder nearest the ball
      let best = null, bd = 1e9, second = null, sd = 1e9;
      for (const q of st.players) if (q.T === T && q.role === 'f' && q.state !== 'down' && !q.cryT) { const d = Math.hypot(q.x - b.x - b.vx * 6, q.y - b.y - b.vy * 6); if (d < bd) { second = best; sd = bd; best = q; bd = d; } else if (d < sd) { second = q; sd = d; } }
      if (b.passTo && b.passTo.T === T && !b.owner) best = b.passTo;
      T.chaser = best; T.second = second === best ? null : second; return;
    }
    const cur = T.ctrl;
    if (b.owner && b.owner.T === T && b.owner.role === 'f') T.ctrl = b.owner;
    else if (b.passTo && b.passTo.T === T && !b.owner) T.ctrl = b.passTo;
    else if (!cur || !['slide', 'jump', 'kick', 'grab'].includes(cur.state)) {
      let best = null, bd = 1e9;
      // a crying player is busy chasing their bully, so control skips them
      const out = q => q.state === 'down' || q.cryT > 0;
      for (const q of st.players) if (q.T === T && q.role === 'f' && !out(q)) { const d = Math.hypot(q.x - b.x, q.y - b.y); if (d < bd) { bd = d; best = q; } }
      const cd = cur && !out(cur) ? Math.hypot(cur.x - b.x, cur.y - b.y) : 1e9;
      if (best && (!cur || out(cur) || bd + 18 < cd)) T.ctrl = best;
    }
    T.chaser = T.ctrl;
    let second = null, sd = 1e9;
    for (const q of st.players) if (q.T === T && q.role === 'f' && q !== T.ctrl && q.state !== 'down') { const d = Math.hypot(q.x - b.x, q.y - b.y); if (d < sd) { sd = d; second = q; } }
    T.second = second;
  }
  function stepPlayer(p, live) {
    const T = p.T;
    if (p.cool > 0) p.cool--; if (p.inv > 0) p.inv--; if (p.tackleCd > 0) p.tackleCd--; if (p.airShot > 0) p.airShot--; if (p.slowT > 0) p.slowT--;
    if (p.zombieT > 0 && p.state !== 'down' && p.state !== 'getup' && --p.zombieT % 90 === 45) snd.groan();
    if (p.z > 0 || p.vz > 0) {
      p.z += p.vz; p.vz -= .24;
      if (p.state === 'jump' || p.state === 'dive') { p.x += p.vx; p.y += p.vy; }
      if (p.z <= 0) { p.z = 0; p.vz = 0; if (p.state === 'jump') { p.state = 'run'; dust(p.x, p.y); } else if (p.state === 'dive') { p.state = 'getup'; p.t = 18; dust(p.x, p.y); } }
    }
    if (!live) {
      if (st.sub === 'goal' && p.state !== 'down') {
        const happy = st.scorer === T; p.mv = 0;
        p.state = happy ? 'cheer' : 'sad';
        if (happy && p.z === 0 && rng() < .03) p.vz = 2.4;
      } else if (st.sub === 'ready' || st.sub === 'end') { p.mv = 0; if (p.state !== 'down') p.state = st.sub === 'end' ? (st.scorer === T ? 'cheer' : 'stand') : 'run'; }
      if (p.state === 'down') { p.t--; p.x += p.vx; p.vx *= .9; if (p.t <= 0) p.state = 'run'; }
      return;
    }
    switch (p.state) {
      case 'down': p.x += p.vx; p.vx *= .9; if (--p.t <= 0) { p.state = 'getup'; p.t = 8; } break;
      case 'getup': if (--p.t <= 0) { p.state = 'run'; p.inv = p.inv || 30; } break;
      case 'slide': p.x += p.vx; p.y += p.vy; p.vx *= .93; p.vy *= .93; if (p.t % 4 === 0) dust(p.x - p.face * 4, p.y); slideHits(p); if (--p.t <= 0) { p.state = 'getup'; p.t = 10; } break;
      case 'kick': if (--p.t <= 0) p.state = 'run'; break;
      case 'grab': {
        const q = p.foe;
        // someone else flattened the victim (or us): let go
        if (!q || q.state !== 'grabbed' || q.foe !== p) { Object.assign(p, { state: 'run', foe: null, punch: 0, tackleCd: 40 }); break; }
        p.mv = 0; p.x = q.x - p.face * 12; p.y = q.y; if (p.punch > 0) p.punch--;
        if (++p.t % 12 === 10 && p.t < BRAWL_T - 4) brawlHit(p, q);
        if (p.t >= BRAWL_T) brawlEnd(p, q);
        break;
      }
      case 'grabbed': {
        const a = p.foe; p.mv = 0; if (p.hitT > 0) p.hitT--;
        if (!a || a.state !== 'grab' || a.foe !== p) Object.assign(p, { state: 'run', foe: null, hitT: 0 });
        break;
      }
      case 'cheer': case 'sad': case 'stand': p.state = 'run'; break;
    }
    if (p.state === 'jump') { const h = T.human >= 0 && p === T.ctrl ? held[T.human] : null; if (h) doHuman(p, h); airTouch(p, h); }
    else if (p.state === 'run' || p.state === 'hold') {
      if (p.role === 'gk') aiKeeper(p);
      else if (p.cryT > 0 && p.state === 'run') cryChase(p);
      else if (T.human >= 0 && (p === T.ctrl || st.ball.owner === p)) doHuman(p, held[T.human]);
      else aiField(p);
    }
    // keep everyone on the pitch
    if (p.role === 'gk') { const gl = ownGoalX(T); p.x = T.dir > 0 ? clamp(p.x, FX0 + 2, FX0 + 70) : clamp(p.x, FX1 - 70, FX1 - 2); p.y = clamp(p.y, GY0 - 24, GY1 + 24); }
    else p.x = clamp(p.x, FX0 + 4, FX1 - 4);
    p.y = clamp(p.y, FY0 + 3, FY1);
  }
  function separate() {
    const P = st.players;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], c = P[j]; if (a.state === 'down' || c.state === 'down') continue;
      const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy);
      if (d < 7 && d > .01) { const k = (7 - d) * .2; a.x -= dx / d * k; a.y -= dy / d * k; c.x += dx / d * k; c.y += dy / d * k; }
    }
  }
  function take(p) {
    const b = st.ball;
    if (b.wasPass && b.last && b.last.T === p.T && b.last !== p) meterAdd(p.T, 5);
    b.owner = p; b.sup = null; b.passTo = null; b.wasPass = false; b.vx = b.vy = b.vz = 0;
    p.holdT = 0; p.aimY = (rng() - .5) * 26;
    snd.trap();
  }
  function keeperTry(p, sp) {
    const b = st.ball, T = p.T, dv = p.state === 'dive';
    if (p.state !== 'run' && !dv) return false;
    const dx = b.x - p.x, dy = b.y - p.y;
    if (Math.abs(dx) > (dv ? 11 : 8) || Math.abs(dy) > (dv ? 13 : 7) || b.z > p.z + (dv ? 24 : 19)) return false;
    const shot = b.last && b.last.T !== T, lvlBonus = T.human >= 0 ? .05 : T.lvl * .05;
    if (b.sup && b.sup.team !== T.side) {
      if (rng() < .1 + T.c.gkS * .05 + lvlBonus) { pop(p.x, p.y - 34, tr('cSaved'), '#5ae0ff'); }
      else { knock(p, sgn(b.vx), 60); p.cool = 40; return false; }
    } else if (shot && sp > 4.5 && rng() > .5 + T.c.gkS * .07 + lvlBonus) {
      b.vx = -b.vx * .4; b.vy = (rng() - .5) * 4; b.vz = 2.2; b.last = p; b.sup = null; p.cool = 22; snd.post(); pop(p.x, p.y - 34, tr('cParry'), '#f4efe6');
      return true;
    }
    take(p); p.state = 'hold'; p.z = 0; p.vz = 0; p.mv = 0; snd.catch();
    return true;
  }
  function stepBall(live) {
    const b = st.ball;
    if (b.owner) {
      const p = b.owner;
      if (p.state === 'hold') { b.x = p.x + p.face * 4; b.y = p.y; b.z = 9; }
      else { b.x = p.x + p.face * 6; b.y = p.y + 1; b.z = p.mv ? Math.abs(Math.sin(st.frame * .3)) * 2 : 0; if (p.mv) b.spin += .3; }
      if (live) meterAdd(p.T, .09);
    } else {
      const s = b.sup;
      if (s) {
        s.t++; b.x += b.vx;
        if (s.style === 'rocket') { s.sy += b.vy; b.y = s.sy; b.z = 7; }
        else if (s.style === 'zigzag') { s.sy += b.vy; b.y = s.sy + Math.sin(s.t * .45) * 12; b.z = 5; }
        else if (s.style === 'hop') { s.sy += b.vy; b.y = s.sy; b.z = 2 + Math.abs(Math.sin(s.t * .2)) * 13; }
        else { b.vy += s.acc; s.sy += b.vy; b.y = s.sy; b.z = 5; }
        b.vz = 0;
        st.trail.push({ x: b.x, y: b.y, z: b.z, t: 14, col: SUPERS[s.style].col });
        if (s.t > 150) b.sup = null;
      } else {
        b.x += b.vx; b.y += b.vy;
        if (b.z > 0 || b.vz > 0) { b.z += b.vz; b.vz -= .17; if (b.z <= 0) { b.z = 0; if (b.vz < -1.2) { b.vz = -b.vz * .45; snd.bounce(); } else b.vz = 0; } }
        const fr = b.z > 0 ? .992 : .965; b.vx *= fr; b.vy *= fr;
        if (Math.hypot(b.vx, b.vy) < .05) b.vx = b.vy = 0;
        if (b.passTo && Math.hypot(b.vx, b.vy) < .6) b.passTo = null;
      }
      b.spin += Math.hypot(b.vx, b.vy) * .25;
    }
    for (const t of st.trail) t.t--; st.trail = st.trail.filter(t => t.t > 0);
    // the touchlines are boards: the ball bounces back in
    if (b.y < FY0 + 2) { b.y = FY0 + 2; b.vy = Math.abs(b.vy) * .6; if (b.sup) { b.sup.sy = b.y; b.sup = null; } snd.bounce(); }
    if (b.y > FY1 - 1) { b.y = FY1 - 1; b.vy = -Math.abs(b.vy) * .6; if (b.sup) b.sup = null; snd.bounce(); }
    if (st.sub === 'goal') {   // the ball settles in the net
      const inL = b.x < FX0; b.x = inL ? Math.max(b.x, FX0 - GD + 3) : Math.min(b.x, FX1 + GD - 3);
      b.y = clamp(b.y, GY0 + 2, GY1 - 1); b.vx *= .7; b.vy *= .7; b.sup = null; return;
    }
    if (b.x < FX0 || b.x > FX1) {
      const right = b.x > FX1;
      if (live && b.y > GY0 + 1 && b.y < GY1 - 1 && b.z < GH) return goal(st.teams.find(T => (T.dir > 0) === right));
      if (b.owner) { b.owner.x -= right ? 2 : -2; b.x = right ? FX1 : FX0; }
      else {
        const nearPost = Math.abs(b.y - GY0) < 3 || Math.abs(b.y - GY1) < 3;
        b.x = right ? FX1 : FX0; b.vx = -b.vx * (nearPost ? .8 : .55); if (nearPost) { b.vy += (rng() - .5) * 2; snd.post(); pop(b.x, b.y - 20, tr('cPost'), '#f4efe6'); } else snd.bounce();
        if (b.sup) b.sup = null;
      }
    }
    if (!live || b.owner) return;
    // touches: trap, block, tackle-through for super shots, keeper saves
    const sp = Math.hypot(b.vx, b.vy), P = st.players, off = Math.floor(rng() * P.length);
    for (let k = 0; k < P.length; k++) {
      const p = P[(k + off) % P.length];
      if (p.cool > 0 || p.cryT > 0 || p.state === 'down' || p.state === 'getup' || p.state === 'slide') continue;
      if (p.role === 'gk') { if (keeperTry(p, sp)) break; continue; }
      if (p.z > 0) continue;
      if (Math.abs(b.x - p.x) > 7 || Math.abs(b.y - p.y) > 5 || b.z > 10) continue;
      if (b.sup) { if (p.T.side !== b.sup.team && p.inv <= 0) { knock(p, sgn(b.vx), 50); p.cool = 30; pop(p.x, p.y - 30, tr('cWham'), SUPERS[b.sup.style].col); } continue; }
      if (sp > 5.2 && b.last && b.last.T !== p.T) {
        b.vx = -b.vx * .3 + (rng() - .5); b.vy = b.vy * .3 + (rng() - .5) * 2; b.vz = 1.5; b.last = p; b.passTo = null; p.cool = 8;
        snd.head(); pop(p.x, p.y - 30, tr('cBlock'), '#f4efe6'); continue;
      }
      take(p); break;
    }
  }
  function goal(T) {
    st.lastScorer = st.ball.last;
    T.score++; st.scorer = T; st.sub = 'goal'; st.subT = 150; st.shake = 10;
    const b = st.ball; if (b.owner) { b.owner = null; b.vx = T.dir * 2; } b.sup = null;
    const by = st.ball.last, mine = by && by.T === T;
    banner(tr('cGoal'), '#f2a516', mine ? tr('cScores', by.name.toUpperCase()) : tr('cOwn'), 130, true);
    goalMsg(mine ? tr('scoresFor', by.name, T.c.name) : tr('ownGoalMsg', T.c.name));
    const kit = T.kit;
    for (let i = 0; i < 40; i++) st.fx.push({ kind: 'conf', x: b.x + (rng() - .5) * 30, y: b.y, z: 10 + rng() * 20, vx: (rng() - .5) * 3 - T.dir * 1.5, vz: 1 + rng() * 3, t: 0, col: [kit.s, kit.tr, '#f4efe6', '#f2d23a'][i % 4] });
    snd.goal(); musicHold(2.4);
  }
  function stepFx() {
    for (const f of st.fx) {
      f.t++;
      if (f.kind === 'conf') { f.x += f.vx; f.z += f.vz; f.vz -= .12; f.vx *= .98; if (f.z < 0) f.t = 999; }
    }
    st.fx = st.fx.filter(f => f.kind === 'conf' ? f.t < 200 : f.t < 20);
    for (const p of st.pops) p.t--; st.pops = st.pops.filter(p => p.t > 0);
    if (st.banner && st.banner.t > 0) st.banner.t--;
    if (st.shake > 0) st.shake--;
  }
  function camera(snap) {
    const b = st.ball, tx = clamp(b.x - W / 2 + (b.owner ? b.owner.face * 26 : b.vx * 8), 0, FW - W);
    st.camX = snap ? tx : st.camX + (tx - st.camX) * .1; st.cam = st.camX;
    if (snap) st.ocam = undefined;
  }
  function step() {
    st.frame++; modeT++;
    if (mode !== 'play' || paused) { if (mode !== 'play') stepFx(); return; }
    snapPrev(st);
    if (st.cutin) {
      const c = st.cutin;
      if (++c.t >= CUT_T) {
        st.cutin = null;
        const o = st.ball.owner;
        // fire unless someone else grabbed the ball in the frame the cut-in started
        if (!o || o === c.p) { shoot(c.p, c.aim, true, true); st.slow = 46; }
      }
      held.forEach(h => { h.pass = h.shoot = h.jump = 0; });   // presses during the freeze don't carry over
      return;
    }
    if (st.mob) { stepFx(); stepMob(); held.forEach(h => { h.pass = h.shoot = h.jump = 0; }); return; }
    if (st.slow > 0) st.slow--;
    stepFx();
    const live = st.sub === 'live';
    if (st.sub === 'ready') { if (--st.subT <= 0) { st.sub = 'live'; snd.whistle(1); } }
    else if (st.sub === 'live') {
      st.clock++;
      for (const T of st.teams) if (T.rageT > 0) T.rageT--;
      if (!st.golden && st.clock >= 90 * MIN_FR) {
        const [A, B] = st.teams;
        if (A.score === B.score) { st.golden = true; snd.whistle(2); music(162, 1, 'epic'); kickoff(rng() < .5 ? 0 : 1); banner(tr('cGolden'), '#ff6ac8', tr('cNext'), 90); }
        else { st.sub = 'end'; st.subT = 110; st.scorer = A.score > B.score ? A : B; snd.whistle(3); banner(tr('cFull'), '#5ae0ff', '', 110); }
      }
    } else if (st.sub === 'goal') {
      if (--st.subT <= 0) { if (st.golden) { st.sub = 'end'; st.subT = 60; snd.whistle(3); banner(tr('cFull'), '#5ae0ff', '', 60); } else { kickoff(1 - st.scorer.side); } }
    } else if (st.sub === 'end') { if (--st.subT <= 0) { finish(); return; } }
    st.teams.forEach(assignControl);
    for (const p of st.players) stepPlayer(p, live);
    if (live) separate();
    stepBall(live);
    held.forEach(h => { h.pass = h.shoot = h.jump = 0; });
    camera(st.sub === 'ready' && st.subT > 55);
  }

  /* hud */
  let msgT = 0;
  function goalMsg(m) { KK.msg.textContent = m; msgT = 240; }
  function hud() {
    if (msgT > 0 && --msgT === 0) KK.msg.textContent = '';
    const [A, B] = st.teams, playing = mode === 'play' || mode === 'result';
    const key = [mode, playing && A.c.k, playing && B.c.k, A.score, B.score, Math.floor(st.clock / MIN_FR), st.golden, Math.floor(A.meter), Math.floor(B.meter), cups, match && match.two].join('|');
    if (key === hudKey) return; hudKey = key;
    KK.round.textContent = !playing ? tr('kickoffH') : match.two ? tr('versusH') : match.round < 0 ? tr('friendlyLv')[match.lvl] : tr('rounds')[match.round];
    KK.fa.src = playing ? flagURL(A.c.k) : ''; KK.fb.src = playing ? flagURL(B.c.k) : '';
    KK.na.textContent = playing ? A.c.name : tr('pickTeam'); KK.nb.textContent = playing ? B.c.name : '–';
    KK.ta.textContent = '1P'; KK.tb.textContent = match && match.two ? '2P' : 'CPU'; KK.tb.className = 'tag ' + (match && match.two ? 'p2' : 'cpu');
    KK.sa.textContent = playing ? A.score : '0'; KK.sb.textContent = playing ? B.score : '0';
    KK.clock.textContent = playing ? (st.golden ? tr('golden') : tr('clockOf', Math.min(90, Math.floor(st.clock / MIN_FR)))) : '–';
    KK.ka.textContent = playing ? A.c.k : '–'; KK.kb.textContent = playing ? B.c.k : '–';
    KK.ma.style.width = (playing ? A.meter : 0) + '%'; KK.mb.style.width = (playing ? B.meter : 0) + '%';
    KK.ba.classList.toggle('full', playing && A.meter >= 100); KK.bb.classList.toggle('full', playing && B.meter >= 100);
    if (playing && A.meter >= 100) { KK.msg.textContent = tr('ready', tr('sup')[A.c.sup]); msgT = 0; } else if (!msgT) KK.msg.textContent = '';
    KK.cups.textContent = String(cups);
  }
  function frameLoop(ts) {
    raf = requestAnimationFrame(frameLoop);
    // slow motion right after a super shot: the simulation runs at ~30% speed, easing back to full
    const rate = mode === 'play' && !st.cutin && st.slow > 0 ? (st.slow > 12 ? .3 : .3 + (12 - st.slow) * .058) : 1;
    if (!last) last = ts; acc += Math.min(100, ts - last) * rate; last = ts;
    let n = 0;
    while (acc >= 1000 / 60 && n < 4) { step(); acc -= 1000 / 60; n++; }
    // blend between the last two steps so motion is smooth on any refresh rate (120/144 Hz screens included)
    const alpha = mode === 'play' && !paused ? Math.min(1, acc / (1000 / 60)) : 1;
    render(g, st, RS, alpha); hud(); syncMenu();
  }
  toTitle();
  raf = requestAnimationFrame(frameLoop);
  const api = {
    destroy() { cancelAnimationFrame(raf); clearInterval(mTimer); menuAudio.pause(); menuAudio.removeAttribute('src'); menuAudio.load(); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); document.removeEventListener('visibilitychange', onVis); snd.close(); host.innerHTML = ''; },
    pause() { if (mode === 'play' && !paused) togglePause(); }
  };
  if (opts.debug) api.debug = {
    get st() { return st; }, get mode() { return mode; }, get cup() { return cup; }, held, step,
    auto(a, b) { cup = { team: a, opps: [b, b, b], round: 1 }; match = { a, b, two: false, round: 1 }; startMatch(); st.teams[0].human = -1; st.teams[0].lvl = 1; }
  };
  return api;
}

function cover(canvas) {
  canvas.width = 208; canvas.height = 208;
  const g = canvas.getContext('2d'), tmp = cv(W, H), tg = tmp.getContext('2d');
  render(tg, posedState());
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#0b0a16'; g.fillRect(0, 0, 208, 208);
  g.drawImage(tmp, 0, 0, W, 18, 0, 0, 208, 15);
  g.drawImage(tmp, 40, 20, 208, 172, 0, 22, 208, 172);
  g.fillRect(0, 194, 208, 14);
}

(window.ArcadeAttic = window.ArcadeAttic || { games: [], register(g) { this.games.push(g); } }).register({
  id: 'scramble-cup', title: 'Scramble Cup', genre: 'Arcade soccer', players: '1–2 players', stages: 3, stagesLabel: '16 VCS teams',
  blurb: 'Pick one of sixteen teams from the Vietnam LoL scene (GAM, SBTC, Team Flash and more) and battle through a three-round cup against CPU teams, or face a friend. No referee, no fouls: slide-tackle anyone, flick the ball up for volleys, and charge a super shot that bowls over defenders.',
  features: ['16 VCS-inspired teams with original badges, kits and strengths', 'Slide tackles, headers, volleys and keeper dives', 'Four super shots that knock players flying', 'Three-round cup run or 2-player versus'],
  cover, mount
});
})();
