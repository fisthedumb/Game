// game.js — Lớp hiển thị + điều khiển. Chỉ đọc state và chuỗi sự kiện engine trả về; không tự tính luật.
{
const D = GAME_DATA, E = Engine(D), R = D.rules, W = 480, H = 270;
const $ = q => document.querySelector(q);
const cv = $('#cv'), g = cv.getContext('2d');
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const rnd = (a, b) => a + Math.random() * (b - a); // chỉ cho hạt hiệu ứng, không chạm tới luật

// ───────── Pixel art: bảng màu, sprite 1px, viền tối #181418 ─────────
const PAL = { k: '#181418', w: '#f4f1ea', s: '#f1c19a', z: '#c48663', m: '#dfe4ec', n: '#99a2b3', o: '#5c6272', y: '#f2c14e', Y: '#a87a22', r: '#e0453a', R: '#8f1d24',
  g: '#7cc456', G: '#2f6b3a', l: '#b07a42', L: '#5e3d24', h: '#2d2536', H: '#4b3f5a', F: '#ffe066', c: '#fffbe8', C: '#e6d6a6', t: '#e2c77a', T: '#a07c3a', e: '#6b4a2b', E: '#3b2817' };
const SPR = {
  knight: ['.......rr.......', '......rRrr......', '........r.......', '.....kkkkkk.....', '....kmmmmmnk....', '....kmmmmmnk....', '....kmmkkkkk....', '....kmmmmmnk....',
    '....kmnmmmnk....', '.....kkkkkk.....', '...kkmmmmnnkk...', '..kmmnmmmmnnok..', '..kmnrrrrrrnok..', '..kokrryyrrkok..', '...kkrrrrrrkk...', '....krRrrRrk....',
    '....kRRkkRRk....', '....knnk.knnk...', '....kmnk.kmnk...', '....kmnk.kmnk...', '...kkook.kookk..', '...kkkkk.kkkkk..'],
  crimson: ['................', '.....kkkkk......', '....kLLLLLk.....', '...kLLLLLLLk....', '...kLLsssssk....', '...kLssskskk....', '....kssssszk....', '.....kszzk......',
    '..RRkkmmmkk.....', '.RRkmnrrrnmk....', '.RRknnrrrnnk....', '.RRRkrryyrk.....', '.RRRkrrrrrk.....', '..RRkLyyyLk.....', '..RRkrrrrrk.....', '...RkrRkRrk.....',
    '....knnk.knnk...', '....knnk.knnk...', '....kmnk.kmnk...', '...kkook.kookk..', '...kkkkk.kkkkk..'],
  twinblade: ['................', '......kkkk......', '.....khhhhk.....', '....khhhhhhk....', '....khHssssk....', '....khskkskk....', '....kkhhhhhk....', '..rrrkrrrrk.....',
    '.rrRrrrrrrrk....', '..r.khhHhhhk....', '....khhHhhk.....', '....khhyhhk.....', '....khhhhhk.....', '....khhkhhk.....', '....khk.khk.....', '....khk..khk....', '...kkk...kkk....'],
  ranger: ['................', '......kkkk......', '.....kGGGGk.....', '....kGgggGGk....', '....kGgsssGk....', '....kGsskskk....', '..w.kGsssszk....', '..wlkGkzzkGk....',
    '..llkGggggGk....', '..lLkLlllLLk....', '..lLkGggggGk....', '...LkGgyggGk....', '....kLLLLLLk....', '....kGGkGGk.....', '....kLLkLLk.....', '....kLLkkLLk....', '...kkEEk.kEEk...', '...kkkkk.kkkk...'],
  bloodfire: ['................', '......kkk.......', '.....kRRRk......', '....kRRRRRk.....', '...kRRRRRRRk....', '...kRkkkkkRk....', '...kRkkFkFRk....', '...kRRkkkRRk....',
    '..kRRryyyrRRk...', '..kRrrrrrrrRk...', '.kRRrrryrrrRRk..', '.kRrrrryrrrrRk..', '.kRrrrryrrrrRk..', '..kRrrrrrrrRk...', '...kRrRrRrRk....', '....kRkRkRk.....', '.....k.k.k......'],
  saintess: ['................', '.....kkkkk......', '....kyyyyyk.....', '...kyyyyyyyk....', '...kyysssssk....', '...kyssskskk....', '...kyysssszk....', '...kyykzzkk.....',
    '...kykcccck.....', '..kycccccCCk....', '..kyccyycCCk....', '..kkccyycCCk....', '...kcccccCCk....', '...kcccyccCk....', '..kcccccyccCk...', '..kcccccccCCk...', '.kccccccccCCCk..', '.kkkkkkkkkkkkk..'],
  dummy: ['................', '.....kkkkk......', '....kttttTk.....', '....ktktkTk.....', '....kttttTk.....', '....kTkkkTk.....', '.....kkkkk......', '..kkkkeekkkkk...',
    '..keeeeeeeeek...', '..kkkktttkkkk...', '....kttTtTk.....', '....kTtttTk.....', '....kttTttk.....', '....kTtttTk.....', '.....kTttk......', '......kek.......',
    '......kek.......', '......kek.......', '....kkkekkk.....', '....kEEEEEk.....'],
};
const SHIELD = ['kkkkk', 'kmmnk', 'kRyRk', 'kyyyk', 'kRyRk', 'kRyRk', 'kRRRk', 'kmmnk', '.kkk.'];
const HAND = { knight: [11, 12], crimson: [11, 10], twinblade: [10, 10], ranger: [12, 10], bloodfire: [12, 10], saintess: [12, 10], dummy: [8, 10] };
const CLS_COL = { tanker: '#aab4c6', warrior: '#e0453a', assassin: '#b65ae0', archer: '#7cc456', mage: '#ff9a2e', support: '#f2e08a' };
const SLASH = { tanker: '#bff4ff', warrior: '#ffe066', assassin: '#ffffff' };
function bake(rows, mode) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = 16; c.height = rows.length;
  rows.forEach((r, j) => [...r].forEach((ch, i) => {
    if (ch === '.') return;
    let col = PAL[ch];
    if (mode === 'flash') col = ch === 'k' ? PAL.k : '#ffffff';
    if (mode === 'dark') { const v = parseInt(col.slice(1), 16), l = ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) * 0.5; col = `rgb(${l * 0.9 | 0},${l * 0.8 | 0},${l | 0})`; }
    x.fillStyle = col; x.fillRect(i, j, 1, 1);
  }));
  return c;
}
const ART = {};
for (const k in SPR) ART[k] = { n: bake(SPR[k]), f: bake(SPR[k], 'flash'), d: bake(SPR[k], 'dark'), h: SPR[k].length };
const artOf = u => D.heroes[u.hero].sprite || u.hero;

const px = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
function line(x0, y0, x1, y1, c) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); }
const blit = (rows, x, y) => rows.forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && px(x + i, y + j, PAL[ch])));
const FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111',
  7: '111001001001001', 8: '111101111101111', 9: '111101111001111', '+': '000010111010000', '!': '010010010000010', F: '111100110100100', B: '110101110101110' };
function txt(s, x, y, c, z = 1) { // chữ số bitmap 3×5 có viền tối
  s = String(s);
  const x0 = Math.round(x - (s.length * 4 * z - z) / 2);
  for (const pass of [0, 1]) [...s].forEach((ch, k) => {
    const f = FONT[ch];
    if (f) for (let i = 0; i < 15; i++) if (f[i] === '1') {
      const gx = x0 + k * 4 * z + (i % 3) * z, gy = Math.round(y) + Math.floor(i / 3) * z;
      pass ? px(gx, gy, c, z, z) : px(gx - 1, gy - 1, PAL.k, z + 2, z + 2);
    }
  });
}

// ───────── Phông nền hoàng hôn: vẽ 1 lần ─────────
const BG = document.createElement('canvas');
BG.width = W; BG.height = H;
{
  const b = BG.getContext('2d');
  let sd = 9;
  const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const P = (x, y, c, w = 1, h = 1) => { b.fillStyle = c; b.fillRect(x, y, w, h); };
  const sky = ['#251a3a', '#352049', '#4c2752', '#6b2f55', '#8f3b53', '#b8524c', '#dc7650', '#f09a58'];
  for (let y = 0; y < 100; y++) {
    const i = Math.min(7, Math.floor(y / 12.5)), f = (y % 12.5) / 12.5;
    P(0, y, sky[i], W, 1);
    if (f > 0.6 && i < 7) for (let x = (y % 2); x < W; x += 2) P(x, y, sky[i + 1]);
  }
  for (let i = 0; i < 40; i++) P(r() * W | 0, r() * 34 | 0, r() < 0.5 ? '#e8dcff' : '#9d8fc0');
  for (let y = -18; y <= 18; y++) for (let x = -18; x <= 18; x++) {
    const d = Math.hypot(x, y), yy = 86 + y;
    if (d <= 18 && yy < 100 && !(yy > 80 && yy % 4 === 0)) P(330 + x, yy, d < 15 ? '#ffe2a6' : '#ffc27c');
  }
  for (const [y0, cy] of [[46, '#7a3e5c'], [58, '#9c4a5a'], [38, '#5c3358']]) for (let x = r() * 300 | 0, n = 0; n < 90; n++, x++) if ((x + n) % 3) P(x, y0 + (n > 60 ? 1 : 0), cy);
  const ridge = (lo, hi, col, step) => { let h = (lo + hi) / 2; for (let x = 0; x < W; x++) { if (x % step === 0) h = clamp(h + (r() - 0.5) * 6, lo, hi); P(x, h | 0, col, 1, 101 - (h | 0)); } };
  ridge(64, 88, '#4d2a4a', 3);
  b.fillStyle = '#2e1a36'; // lâu đài xa
  for (const [x, y, w] of [[34, 66, 10], [48, 56, 18], [70, 62, 10], [84, 74, 14]]) {
    P(x, y, '#2e1a36', w, 100 - y);
    for (let i = 0; i < w; i += 3) P(x + i, y - 2, '#2e1a36', 2, 2);
  }
  for (const [x, y] of [[39, 52], [57, 42], [75, 50]]) for (let i = 0; i < 12; i++) P(x - (i >> 1), y + i, '#2a1730', i + 1, 1);
  for (const [x, y] of [[38, 72], [55, 62], [61, 62], [74, 70], [58, 80]]) P(x, y, '#f2c14e', 1, 2);
  P(57, 36, '#5e3d24', 1, 7); P(58, 36, '#e0453a', 4, 3);
  ridge(84, 97, '#3a2140', 2);
  const grass = [[100, '#3f4a2e'], [110, '#48542f'], [126, '#515e34'], [156, '#5a6739'], [200, '#5f6c3c']];
  grass.forEach(([y0, c], i) => { const y1 = grass[i + 1] ? grass[i + 1][0] : H; P(0, y0, c, W, y1 - y0); if (grass[i + 1]) for (let x = 0; x < W; x += 2) P(x + ((y1 / 2) & 1), y1 - 1, grass[i + 1][1]); });
  P(0, 100, '#2c2230', W, 1);
  for (let y = 150; y < H; y++) for (let x = 0; x < W; x++) {
    const d = ((x - 240) / 150) ** 2 + ((y - 214) / 52) ** 2;
    if (d < 1 && (d < 0.85 || (x + y) % 2)) P(x, y, r() < 0.05 ? '#5a4a32' : r() < 0.04 ? '#7d6a48' : '#6b5a3e');
  }
  for (let i = 0; i < 170; i++) {
    const x = r() * W | 0, y = 104 + r() * 164 | 0;
    if (((x - 240) / 150) ** 2 + ((y - 214) / 52) ** 2 < 1.1) continue;
    const tall = y > 160 ? 2 : 1;
    P(x, y, '#2f4a25'); P(x - 1, y - tall, '#7c9a4a'); P(x + 1, y - tall, '#7c9a4a'); P(x, y - tall - 1, '#9cb85a');
  }
  for (let i = 0; i < 26; i++) { const x = r() * W | 0, y = 110 + r() * 158 | 0; P(x, y, '#8a8796', 2, 1); P(x, y + 1, '#4c4a56', 3, 1); }
}

// ───────── Trạng thái hiển thị ─────────
let st = null, setup = null, views = {}, queue = [], clock = 0, busyUntil = 0, castEnd = 0, aiAt = null, focusId = null, curDt = 0;
let speed = 1, paused = false, stepReq = false, showHit = false, auto = false, pending = null, pendingLegal = null, hover = null;
const parts = [], fxs = [], floats = [];
let shake = 0;
const U = id => st.units.find(u => u.id === id);
const dirOf = u => (u.team === 'A' ? 1 : -1);
const short = u => `${D.heroes[u.hero].short} ${u.id}`;
const nm = id => short(U(id));
const isAI = u => auto || (setup.mode === 'pve' && u.team === 'B');
const isBusy = () => queue.length > 0 || clock < busyUntil;
const COLX = { A: { front: 182, back: 106 }, B: { front: 298, back: 374 } };
// Vị trí theo hàng đang hiển thị (v.row đổi khi phát tới sự kiện 'move', không nhảy trước hoạt cảnh)
function home(u) {
  const row = views[u.id].row, mates = st.units.filter(x => x.team === u.team && views[x.id].row === row), i = mates.indexOf(u), n = mates.length;
  return { x: COLX[u.team][row] - (i % 2) * 14 * dirOf(u), y: Math.round(132 + (i + 0.5) * (116 / n)) };
}
function mkViews() {
  views = {};
  for (const u of st.units) views[u.id] = { row: u.row, hp: u.hp, sh: u.shield, mp: u.mp, dead: u.dead, anim: null, ph: Math.random() * 6 };
  for (const u of st.units) Object.assign(views[u.id], home(u));
}
const anim = (v, name, dur, o = {}) => { v.anim = { name, t0: clock, dur, ...o }; };
const at = (t, fn) => { queue.push({ t, fn }); queue.sort((a, b) => a.t - b.t); };
const fx = o => fxs.push({ t0: clock, dur: 0.4, ...o });
const float = (s, id, col, z = 1) => { const v = views[id]; floats.push({ s, x: v.x + rnd(-4, 4), y: v.y - ART[artOf(U(id))].h - 4, col, z, t0: clock }); };
const part = (x, y, vx, vy, life, col, grav = 0, sz = 1) => parts.push({ x, y, vx, vy, life, max: life, col, grav, sz });
const sparks = (x, y, n, col) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), s = rnd(30, 90); part(x, y, Math.cos(a) * s, Math.sin(a) * s - 20, rnd(0.2, 0.45), col, 160); } };
const dust = (x, y, n) => { for (let i = 0; i < n; i++) part(x + rnd(-6, 6), y, rnd(-30, 30), rnd(-25, -5), rnd(0.3, 0.6), '#b8a27a', 60, 2); };
const puff = (x, y) => { for (let i = 0; i < 14; i++) part(x + rnd(-6, 6), y + rnd(-8, 8), rnd(-20, 20), rnd(-20, 5), rnd(0.3, 0.7), i % 2 ? '#6b6075' : '#3d3449', -10, 2); };
const bubbles = (id, col) => { const v = views[id]; for (let i = 0; i < 6; i++) part(v.x + rnd(-6, 6), v.y - rnd(2, 16), rnd(-5, 5), rnd(-30, -12), rnd(0.4, 0.8), col, 0); };
const hand = (u, v) => ({ x: v.x + dirOf(u) * 5, y: v.y - 12 });

// ───────── Phát lại chuỗi sự kiện của engine theo dòng thời gian (tôn trọng slow-mo / pause) ─────────
function play(evs) {
  let t = Math.max(clock, busyUntil), cast = null;
  for (const e of evs) {
    const v = views[e.u];
    switch (e.t) {
      case 'round': t = Math.max(t, castEnd); at(t, () => { $('#round').textContent = 'Vòng ' + e.n; banner('Vòng ' + e.n); log('round', `Vòng ${e.n}`); }); t += 0.5; break;
      case 'turn': t = Math.max(t, castEnd); at(t, () => { focusId = e.u; }); t += 0.12; break;
      case 'cast': cast = e; [t, castEnd] = castAnim(e, t); break;
      case 'dmg': { const ce = cast; at(t, () => onDmg(e, ce)); t += e.type === 'thorns' ? 0.05 : 0.11; break; }
      case 'heal': at(t, () => { v.hp = e.hp; float('+' + e.amt, e.u, '#7dff8a'); bubbles(e.u, '#c8ffb8'); log('heal', `${nm(e.src)} hồi ${e.amt} máu cho ${nm(e.u)}`); }); t += 0.08; break;
      case 'shield': at(t, () => { v.sh = e.shield; float('+' + e.amt, e.u, '#e8f6ff'); fx({ k: 'bubble', id: e.u, dur: 0.7 }); log('heal', `${nm(e.u)} nhận khiên ${e.amt}`); }); t += 0.08; break;
      case 'mp': at(t, () => { v.mp = e.mp; if (!e.quiet) { float('+' + e.amt, e.u, '#6ec3ff'); log('sys', `${nm(e.u)} +${e.amt} MP (còn ${e.mp})`); } }); break;
      case 'status': at(t, () => status(e)); t += 0.05; break;
      case 'death': at(t, () => { anim(v, 'death', 0.55); v.dead = true; v.hp = v.sh = 0; dust(v.x, v.y, 10); log('sys', `${nm(e.u)} gục ngã`); }); t += 0.45; break;
      case 'revive': at(t, () => { v.dead = false; v.hp = e.hp; anim(v, 'revive', 0.9); fx({ k: 'pillar', id: e.u, dur: 0.9 }); log('heal', `${nm(e.u)} đứng dậy với ${e.hp} máu`); }); t += 0.5; break;
      case 'move': at(t, () => { v.row = e.row; anim(v, 'run', 0.5); log('sys', e.row === 'front' ? `${nm(e.u)} tiến lên tiền tuyến` : `${nm(e.u)} lùi về hàng sau`); }); t += 0.3; break;
      case 'guard': at(t, () => {
        banner(e.on ? `Đội ${e.team} dựng lại tiền tuyến` : `Tiền tuyến Đội ${e.team} vỡ!`);
        log('sys', e.on ? `Đội ${e.team} lại có Tanker/Warrior đứng trước — hàng sau được che` : `Đội ${e.team} hết Tanker/Warrior ở tiền tuyến — hàng sau mất che chắn`);
      }); t += 0.6; break;
      case 'end': t = Math.max(t, castEnd); at(t, () => { const s = e.winner === 'draw' ? 'Hòa' : `Đội ${e.winner} chiến thắng!`; banner(s, 'win'); log('round', s); }); break;
    }
  }
  busyUntil = Math.max(t, castEnd) + 0.05;
}

function castAnim(e, t, quiet) {
  const u = U(e.u), v = views[e.u], sk = E.skillOf(u, e.skill), ult = e.kind === 'ult';
  const foeT = e.target && U(e.target).team !== u.team, melee = !!(D.classes[u.cls].melee && foeT);
  const dur = ult ? 1.5 : melee ? 1 : 0.8, imp = ult ? 0.62 : melee ? 0.45 : 0.55;
  at(t, () => {
    focusId = e.u;
    anim(v, e.kind, dur, { melee, tgt: e.target, behind: e.skill === 'backstab' });
    if (ult) banner(sk.name, 'ult');
    if (!quiet) log('cast', `${nm(e.u)} dùng ${sk.name}`, e.cost ? `−${e.cost} MP${e.low ? ' (roll rẻ)' : ''}, còn ${e.mp}` : '');
    castFx(e, u, v, dur, imp);
  });
  return [t + dur * imp, t + dur];
}

function castFx(e, u, v, dur, imp) {
  const T = clock, hit = T + dur * imp, tid = e.target, from = () => hand(u, v);
  const foes = st.units.filter(x => x.team !== u.team && !views[x.id].dead).map(x => x.id), mates = st.units.filter(x => x.team === u.team && !views[x.id].dead).map(x => x.id);
  const proj = (k, o) => at(T + dur * 0.4, () => fx({ k, from: from(), to: tid, dur: hit - clock, ...o }));
  switch (u.cls + ':' + e.kind) {
    case 'archer:basic': proj('arrow', { col: '#f4f1ea' }); break;
    case 'archer:skill': proj('arrow', { col: '#9be36a' }); break;
    case 'mage:basic': proj('orb', { col: '#ff9a2e', r: 2 }); break;
    case 'mage:skill': proj('orb', { col: '#ff4a3a', r: 3 }); break;
    case 'support:basic': at(hit - 0.08, () => fx({ k: 'beam', from: from(), to: tid, dur: 0.25 })); break;
    case 'support:skill': proj('orb', { col: '#fff6c8', r: 2 }); at(hit, () => fx({ k: 'pillar', id: tid, dur: 0.7 })); break;
    case 'tanker:skill': at(hit, () => fx({ k: 'ring', id: u.id, col: '#ff5a4a', dur: 0.5, r: 20 })); break;
    case 'tanker:ult': at(hit, () => { shake = 3; fx({ k: 'ring', id: u.id, col: '#8fe6f2', dur: 0.7, r: 44 }); }); break;
    case 'warrior:ult': at(hit, () => { shake = 5; fx({ k: 'ring', id: tid, col: '#f2c14e', dur: 0.6, r: 36 }); const tv = views[tid]; dust(tv.x, tv.y, 16); }); break;
    case 'assassin:ult': at(T + dur * 0.3, () => puff(v.x, v.y - 8)); break;
    case 'archer:ult':
      at(T + dur * 0.3, () => fx({ k: 'arrowUp', from: from(), dur: 0.3 }));
      for (let i = 0; i < 24; i++) at(T + dur * (0.48 + i * 0.006), () => { const f = views[foes[i % foes.length]]; if (f) fx({ k: 'fall', x: f.x + rnd(-12, 12), y1: f.y - rnd(0, 10), dur: 0.18 }); });
      break;
    case 'mage:ult': for (const id of foes) at(T + dur * 0.4, () => fx({ k: 'meteor', to: id, dur: hit - clock })); at(hit, () => { shake = 5; }); break;
    case 'support:ult': at(T + dur * 0.35, () => { for (const id of mates) fx({ k: 'pillar', id, dur: 0.9 }); }); break;
  }
}

function onDmg(e, ce) {
  const v = views[e.u], u = U(e.u);
  v.hp = e.hp; v.sh = e.shield;
  const col = { phys: '#ffffff', magic: '#e6a3ff', poison: '#9be36a', bleed: '#ff6a6a', thorns: '#c9d2e0', cost: '#ff6a6a' }[e.type];
  float(e.crit ? e.amt + '!' : e.amt, e.u, e.crit ? '#ffe066' : col, e.crit ? 2 : 1);
  if (e.type === 'phys' || e.type === 'magic' || e.type === 'thorns') {
    if (!v.dead) anim(v, 'hit', 0.3);
    if (e.type !== 'thorns' && ce) {
      const su = U(e.src);
      if (SLASH[su.cls]) fx({ k: 'slash', id: e.u, col: SLASH[su.cls], dir: dirOf(su), dur: 0.22, flip: Math.random() < 0.5 });
      if (ce.skill === 'shadow') fx({ k: 'ghost', id: e.u, src: e.src, dur: 0.35 });
      fx({ k: 'burst', id: e.u, col: e.crit ? '#ffe066' : '#fff6e0', dur: 0.2, r: e.crit ? 12 : 7 });
    }
    sparks(v.x, v.y - 10, e.crit ? 10 : 5, e.type === 'thorns' ? '#c9d2e0' : '#fff6c8');
    if (e.crit) { shake = Math.max(shake, 2.5); if (u.cls === 'tanker') sparks(v.x, v.y - 20, 6, '#e0453a'); }
  } else if (e.type === 'cost') sparks(v.x, v.y - 10, 10, '#c22a3a');
  else bubbles(e.u, col);
  if (e.type === 'thorns') return log('dmg', `Phản đòn: ${nm(e.src)} → ${nm(e.u)} ${e.amt}`);
  if (e.type === 'poison' || e.type === 'bleed') return log('dmg', `${e.type === 'poison' ? 'Độc' : 'Chảy máu'} → ${nm(e.u)} ${e.amt}`, e.absorbed ? `khiên chặn ${e.absorbed}` : '');
  if (e.type === 'cost') return log('dmg', `${nm(e.u)} hiến ${e.amt} máu`);
  const f = [];
  if (e.crit) f.push('CHÍ MẠNG');
  f.push(e.type === 'magic' ? `phép, kháng ×${e.mit.toFixed(2)}` : `giáp hiệu dụng ${e.armor} → ×${e.mit.toFixed(2)}`);
  if (e.pen < 1) f.push(`hàng sau được che ×${e.pen}`);
  if (e.mult && e.mult !== 1) f.push(`lan hàng ×${e.mult}`);
  if (e.bonus !== 1) f.push(`trang bị ×${e.bonus.toFixed(2)}`);
  if (e.absorbed) f.push(`khiên chặn ${e.absorbed}`);
  log('dmg', `${nm(e.src)} → ${nm(e.u)}: ${e.amt}`, f.join(' · '));
}

function status(e) {
  const v = views[e.u];
  const pct = e.amt > 0 ? `+${Math.round(e.amt * 100)}%` : `${Math.round(e.amt * 100)}%`;
  const L = { taunt: 'Khiêu khích', stealth: 'Tàng hình', poison: 'Trúng Độc', bleed: 'Chảy máu', cleanse: 'được giải hiệu ứng xấu', atk: `${pct} công${e.amt < 0 ? ' (Suy Yếu)' : ''}`, armor: `${pct} giáp${e.amt < 0 ? ' (Phá Giáp)' : ''}` }[e.what];
  if (e.what === 'taunt') float('!', e.u, '#ff5a4a', 2);
  if (e.what === 'stealth') puff(v.x, v.y - 8);
  if (e.what === 'atk' || e.what === 'armor') for (let i = 0; i < 6; i++) part(v.x + rnd(-7, 7), v.y - rnd(0, 14), 0, e.amt < 0 ? 30 : -30, 0.5, e.amt < 0 ? '#b65ae0' : e.what === 'atk' ? '#ff9a2e' : '#c9d2e0');
  if (e.what === 'cleanse') bubbles(e.u, '#fffbe8');
  log('sys', `${nm(e.u)}: ${L}${e.turns ? ` (${e.turns} lượt)` : ''}`);
}

// ───────── Vẽ ─────────
const sweep = (q, a0, a1, a2) => (q <= 0 || q >= 1 ? a0 : q < 0.45 ? lerp(a0, a1, q / 0.45) : q < 0.6 ? lerp(a1, a2, (q - 0.45) / 0.15) : lerp(a2, a0, (q - 0.6) / 0.4));
function strikeQ(a, p) {
  if (!a || !['basic', 'skill', 'ult'].includes(a.name)) return 0;
  const [s0, s1] = a.melee ? (a.name === 'ult' ? [0.4, 0.85] : [0.2, 0.7]) : [0, 0.75];
  return clamp((p - s0) / (s1 - s0));
}

function drawUnit(u) {
  const v = views[u.id], key = artOf(u), A = ART[key], dir = dirOf(u), a = v.anim, p = a ? clamp((clock - a.t0) / a.dur) : 0;
  let x = v.x, y = v.y, air = 0, run = a && a.name === 'run';
  if (a && a.melee && a.tgt) { // RUN / DASH tới mục tiêu rồi quay về
    const tv = views[a.tgt], ax = tv.x + (a.behind ? dir * 12 : -dir * 14), ay = tv.y + 1;
    const [s0, s1] = a.name === 'ult' ? [0.3, 0.75] : [0.22, 0.7];
    let q = p < s0 ? p / s0 : p < s1 ? 1 : 1 - (p - s1) / (1 - s1);
    if (a.behind) { q = p > 0.18 && p < 0.8 ? 1 : 0; if (!a.pf && p > 0.18) { a.pf = 1; puff(v.x, v.y - 8); } } // tốc biến ra sau lưng
    run = q > 0 && q < 1;
    q = q * q * (3 - 2 * q);
    x = lerp(v.x, ax, q); y = lerp(v.y, ay, q);
    if (a.name === 'ult' && u.cls === 'warrior') air = Math.sin(clamp((p - 0.12) / 0.5) * Math.PI) * 42;
  }
  if (run && curDt && Math.random() < 0.35) dust(x, y, 1);
  // bóng
  const sw = air > 0 ? 3 : 6;
  g.globalAlpha = 0.35; px(x - sw, y - 1, '#000', sw * 2 + 1, 2); px(x - sw + 2, y + 1, '#000', sw * 2 - 3, 1); g.globalAlpha = 1;
  // DEATH FALL / REVIVE: xoay quanh bàn chân
  let rot = v.dead ? 1 : 0;
  if (a && a.name === 'death') rot = p;
  if (a && a.name === 'revive') rot = p < 0.5 ? 1 - p : Math.max(0, 1 - p * 1.6);
  if (rot > 0) {
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(dir, 1); g.rotate(-rot * Math.PI / 2);
    g.drawImage(v.dead && !(a && a.name === 'revive') ? A.d : A.n, -8, -A.h); g.restore();
    if (key !== 'dummy') { if (a && a.name === 'revive') line(x + dir * 7, y, x + dir * 7, y - 14, '#99a2b3'); else line(x - dir * 4, y - 1, x - dir * 14, y - 2, '#5c6272'); }
    return;
  }
  let bob = 0;
  if (u.cls === 'mage' && key !== 'dummy') bob = -4 + Math.round(Math.sin(clock * 2 + v.ph) * 1.5);
  else if (run) bob = Math.floor(clock * 14) % 2 ? -1 : 0;
  else if (!a) bob = Math.sin(clock * 2.4 + v.ph) > 0.4 ? 1 : 0; // IDLE thở
  if (a && a.name === 'hit') x -= dir * 3 * (1 - p); // TAKE HIT giật lùi
  const flash = a && a.name === 'hit' && p < 0.45;
  const ghost = (u.stealth && !v.dead) || (a && a.name === 'ult' && u.cls === 'assassin' && p > 0.3 && p < 0.9);
  g.save(); g.globalAlpha = ghost ? 0.4 : 1; g.translate(Math.round(x), Math.round(y - air)); g.scale(dir, 1);
  const ox = -8, oy = -A.h + bob, q = strikeQ(a, p), [hx, hy] = [ox + HAND[key][0], oy + HAND[key][1]];
  const W2 = (lx, ly) => [x + dir * lx, y - air + ly]; // toạ độ cục bộ → thế giới (cho hạt)
  // lớp sau
  if (key === 'knight' && !q) mace(ox + 6, oy + 11, -2.1);
  if (key === 'twinblade') for (let i = 0; i < 5; i++) px(ox + 2 - i, oy + 8 + Math.round(Math.sin(clock * 9 + i * 0.9) * 1.2), i % 2 ? PAL.R : PAL.r);
  if (key === 'crimson') for (let j = 0; j < 7; j++) px(ox + Math.round(Math.sin(clock * 4 + j * 0.7) * 0.8), oy + 9 + j, PAL.R);
  g.drawImage(flash ? A.f : A.n, ox, oy);
  // lớp trước: vũ khí
  if (key === 'knight') {
    if (q) mace(ox + 6, oy + 11, sweep(q, -2.1, -2.7, 0.7));
    blit(SHIELD, ox + 10, oy + 9 + (a && ['hit', 'skill', 'ult'].includes(a.name) ? -3 : 0));
  } else if (key === 'crimson') {
    const qq = a && a.name === 'skill' ? (q * 3) % 1 : q, ang = sweep(qq, -2.0, -2.6, 0.6), c = Math.cos(ang), s = Math.sin(ang);
    line(hx - c * 2, hy - s * 2, hx, hy, PAL.L);
    px(hx - s * 2, hy + c * 2, PAL.y); px(hx + s * 2, hy - c * 2, PAL.y);
    line(hx, hy, hx + c * 14, hy + s * 14, PAL.m); line(hx - s, hy + c, hx + c * 13 - s, hy + s * 13 + c, PAL.n);
  } else if (key === 'twinblade') {
    for (const [hx2, a0, a1, a2] of [[hx, 0.9, -1.3, 1.2], [ox + 5, 2.1, -2.2, 0.3]]) {
      const ang = sweep(q, a0, a1, a2), c = Math.cos(ang), s = Math.sin(ang);
      line(hx2, hy, hx2 + c * 2, hy + s * 2, PAL.L); line(hx2 + c * 2, hy + s * 2, hx2 + c * 6, hy + s * 6, PAL.m);
    }
  } else if (key === 'ranger') { // cung uốn theo lực kéo dây
    const dr = q && q < 0.5 ? q / 0.5 : 0;
    for (let dy = -7; dy <= 7; dy++) { const k2 = (dy / 7) ** 2; px(hx + Math.round(2.5 * (1 - k2) - dr * 2 * k2), hy + dy, Math.abs(dy) > 5 ? PAL.l : PAL.e); }
    const sx = hx - 1 - dr * 6;
    line(hx - dr * 2, hy - 7, sx, hy, '#e8e2d0'); line(sx, hy, hx - dr * 2, hy + 7, '#e8e2d0');
    if (dr) { line(sx, hy, hx + 4, hy, PAL.l); px(hx + 5, hy, PAL.m); }
  } else if (key === 'bloodfire') {
    const lift = Math.round(Math.sin(q * Math.PI) * 4), r0 = 1 + (q > 0.2 && q < 0.6 ? 1 : 0);
    line(hx, hy + 8 - lift, hx, hy - 8 - lift, PAL.L);
    for (let yy = -r0; yy <= r0; yy++) for (let xx = -r0; xx <= r0; xx++) if (xx * xx + yy * yy <= r0 * r0 + 1) px(hx + xx, hy - 11 - lift + yy, xx || yy ? '#ff9a2e' : PAL.F);
    if (curDt && Math.random() < 0.25) { const [wx, wy] = W2(HAND[key][0] - 8, oy + HAND[key][1] - 12 - lift); part(wx, wy, rnd(-6, 6), rnd(-25, -10), 0.5, Math.random() < 0.5 ? '#ff9a2e' : '#e0453a', 0); }
  } else if (key === 'saintess') {
    const lift = Math.round(Math.sin(q * Math.PI) * 4);
    line(hx, hy + 8 - lift, hx, hy - 8 - lift, PAL.y);
    for (const [dx, dy] of [[-2, -9], [-3, -10], [-4, -10], [2, -9], [3, -10], [4, -10]]) px(hx + dx, hy + dy - lift, PAL.w);
    px(hx, hy - 10 - lift, PAL.c);
    const hc = Math.sin(clock * 3) > 0 ? PAL.F : PAL.y;
    for (let i = -2; i <= 2; i++) { px(ox + 8 + i, oy - 3, hc); px(ox + 8 + i, oy - 1, hc); }
    px(ox + 5, oy - 2, hc); px(ox + 11, oy - 2, hc);
  } else if (key === 'dummy') px(ox + 5, oy + 10, CLS_COL[u.cls], 5, 2);
  g.restore();
}
function mace(x, y, ang) {
  const c = Math.cos(ang), s = Math.sin(ang), ex = x + c * 7, ey = y + s * 7;
  line(x, y, ex, ey, PAL.L); px(ex - 1, ey - 1, PAL.n, 3, 3); px(ex, ey - 1, PAL.m); px(ex - 2, ey, PAL.o); px(ex + 2, ey, PAL.o);
}

function bars(u) {
  const v = views[u.id];
  if (v.dead) return;
  const x = Math.round(v.x) - 8, y = Math.round(v.y) - ART[artOf(u)].h - 7 - (u.cls === 'mage' && !u.dummy ? 4 : 0), r = v.hp / u.maxHp;
  px(x - 1, y - 1, u.team === 'A' ? '#3d8794' : '#8f1d24', 18, 5); px(x, y, PAL.k, 16, 3);
  px(x, y, r > 0.5 ? '#62d26f' : r > 0.25 ? '#f2c14e' : '#ff5a4a', Math.ceil(16 * r), 2);
  if (v.sh) px(x, y, '#e8f6ff', Math.min(16, Math.ceil(16 * v.sh / u.maxHp)), 1);
  px(x, y + 2, '#5aa9e6', Math.round(16 * v.mp / R.mpMax), 1);
  let sx = x + 18;
  for (const [on, c] of [[u.taunt, '#ff5a4a'], [u.dots.some(d => d.kind === 'poison'), '#9be36a'], [u.dots.some(d => d.kind === 'bleed'), '#ff6a6a'], [u.buffs.some(b => b.stat === 'atk'), '#ff9a2e'], [u.buffs.some(b => b.stat === 'armor'), '#c9d2e0']])
    if (on) { px(sx, y, c, 2, 2); sx += 3; }
}

function star(cx, cy, Rr, col) {
  Rr = Math.round(Rr);
  for (let y = -Rr; y <= Rr; y++) for (let x = -Rr; x <= Rr; x++) {
    const d = Math.hypot(x, y), s = Rr * (0.28 + 0.72 * Math.abs(Math.cos(Math.atan2(y, x) * 4)) ** 4);
    if (d <= s) px(cx + x, cy + y, d < s * 0.45 ? '#ffffff' : col);
  }
}
const ring = (cx, cy, Rr, col, sy = 0.35) => { const n = Math.max(16, Rr * 6); for (let i = 0; i < n; i++) { const a = i / n * 6.283; px(cx + Math.cos(a) * Rr, cy + Math.sin(a) * Rr * sy, col); } };

function drawFx(f, p) {
  const v = f.id && views[f.id], dither = (x, y) => p > 0.6 && (Math.round(x) + Math.round(y)) % 2;
  const tp = () => { const t = views[f.to]; return { x: t.x, y: t.y - 10 }; };
  switch (f.k) {
    case 'slash': { // vệt chém trăng khuyết
      const cx = v.x - f.dir * 3, cy = v.y - 11, a0 = lerp(-1.5, 1.5, clamp(p * 1.7 - 0.7)), a1 = lerp(-1.5, 1.5, clamp(p * 1.7));
      for (let a = a0; a <= a1; a += 0.07) for (let k = 0; k < 3; k++) {
        const rr = 10 - k * (1 - Math.abs(a) / 1.6) * 1.5, xx = cx + f.dir * Math.cos(a) * rr * 0.8, yy = cy + Math.sin(a) * rr * (f.flip ? -1 : 1);
        if (!dither(xx, yy)) px(xx, yy, k === 2 ? '#ffffff' : f.col);
      }
      break;
    }
    case 'burst': star(v.x, v.y - 11, f.r * (p < 0.3 ? p / 0.3 : 1 - (p - 0.3) * 0.7), f.col); break; // vụ nổ sao nhọn
    case 'ring': { const rr = f.r * (1 - (1 - p) ** 2); ring(v.x, v.y, rr, f.col); if (p < 0.6) ring(v.x, v.y, rr * 0.8, '#ffffff'); break; } // sóng địa chấn
    case 'bubble': if (Math.floor(clock * 20) % 2 || p < 0.5) ring(v.x, v.y - 11, 13, '#8fe6f2', 1.15); break;
    case 'pillar': {
      const w = Math.round(lerp(10, 2, p));
      for (let yy = v.y - 80; yy < v.y; yy++) for (let xx = -w; xx <= w; xx++) if (!((xx + yy) % 2 && Math.abs(xx) > w / 2)) px(v.x + xx, yy, Math.abs(xx) < w / 3 ? '#fffbe8' : '#ffe066');
      break;
    }
    case 'arrow': case 'orb': {
      const to = tp(), q = clamp(p), x = lerp(f.from.x, to.x, q), y = lerp(f.from.y, to.y, q) - Math.sin(q * Math.PI) * (f.k === 'arrow' ? 6 : 2);
      if (f.k === 'arrow') { const d = Math.sign(to.x - f.from.x) || 1; line(x - d * 6, y, x, y, PAL.l); px(x + d, y, PAL.m); px(x - d * 6, y - 1, f.col); px(x - d * 6, y + 1, f.col); }
      else { for (let yy = -f.r; yy <= f.r; yy++) for (let xx = -f.r; xx <= f.r; xx++) if (xx * xx + yy * yy <= f.r * f.r) px(x + xx, y + yy, xx * xx + yy * yy < 2 ? '#fff6c8' : f.col); if (curDt) part(x, y, rnd(-8, 8), rnd(-8, 8), 0.3, f.col, 0); }
      break;
    }
    case 'meteor': { // thiên thạch rơi chéo kèm đuôi lửa
      const to = tp(), q = clamp(p), x = lerp(to.x - 70, to.x, q), y = lerp(-20, to.y, q);
      for (let yy = -4; yy <= 4; yy++) for (let xx = -4; xx <= 4; xx++) if (xx * xx + yy * yy <= 16) px(x + xx, y + yy, xx * xx + yy * yy < 5 ? '#ffe066' : '#ff6a2e');
      if (curDt) for (let i = 0; i < 3; i++) part(x + rnd(-3, 3), y + rnd(-3, 3), rnd(-20, -5), rnd(-20, -5), 0.4, i ? '#ff9a2e' : '#8f1d24', 0, 2);
      break;
    }
    case 'beam': { const to = tp(); line(f.from.x, f.from.y, to.x, to.y, p < 0.5 ? '#fffbe8' : '#ffe066'); line(f.from.x, f.from.y + 1, to.x, to.y + 1, '#ffe066'); break; }
    case 'arrowUp': { const y = f.from.y - p * 60; line(f.from.x, y, f.from.x, y - 6, PAL.l); px(f.from.x, y - 7, PAL.m); break; }
    case 'fall': { const y = lerp(-10, f.y1, p); line(f.x - 2, y - 7, f.x, y, PAL.l); px(f.x, y + 1, PAL.m); break; }
    case 'ghost': { // phân thân
      const su = U(f.src), A = ART[artOf(su)], d = dirOf(su);
      g.save(); g.globalAlpha = 0.55 * (1 - p); g.translate(Math.round(v.x - d * 12), Math.round(v.y)); g.scale(d, 1); g.drawImage(A.f, -8, -A.h); g.restore();
      break;
    }
  }
}

function flag(x, y, c1, c2, d) {
  line(x, y, x, y - 38, PAL.L); px(x, y - 39, PAL.y);
  for (let i = 0; i < 12; i++) { const off = Math.round(Math.sin(clock * 4 - i * 0.55) * 1.5 * i / 12); for (let j = 0; j < 8; j++) px(x + d * (i + 1), y - 37 + j + off, j === 0 || j === 7 ? PAL.k : (i + j) % 5 === 0 ? c2 : c1); }
}

function draw() {
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
  px(0, 0, PAL.k, W, H);
  const sx = shake ? Math.round(rnd(-shake, shake)) : 0, sy = shake ? Math.round(rnd(-shake, shake)) : 0;
  g.translate(sx, sy);
  g.drawImage(BG, 0, 0);
  flag(22, 122, '#8fe6f2', '#3d8794', 1); flag(458, 122, '#e0453a', '#8f1d24', -1);
  if (!st) return;
  if (showHit) for (const t of ['A', 'B']) for (const r of ['front', 'back']) {
    const x = COLX[t][r] - (t === 'A' ? 22 : 8);
    g.globalAlpha = 0.18; px(x, 112, t === 'A' ? '#8fe6f2' : '#ff7a7a', 30, 146); g.globalAlpha = 1;
    txt(r === 'front' ? 'F' : 'B', x + 15, 114, '#ffffff');
  }
  const fid = isBusy() ? focusId : st.cur;
  if (fid && views[fid] && !views[fid].dead) { const v = views[fid]; ring(v.x, v.y, 10 + Math.sin(clock * 6), '#8fe6f2'); }
  const order = [...st.units].sort((a, b) => (views[b.id].dead - views[a.id].dead) || views[a.id].y - views[b.id].y);
  for (const u of order) drawUnit(u);
  for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i], p = (clock - f.t0) / f.dur; if (p >= 1) fxs.splice(i, 1); else drawFx(f, Math.max(0, p)); }
  for (const pt of parts) { g.globalAlpha = clamp(pt.life / pt.max * 1.5); px(pt.x, pt.y, pt.col, pt.sz, pt.sz); }
  g.globalAlpha = 1;
  for (const u of st.units) bars(u);
  if (fid && views[fid] && !views[fid].dead && !isBusy()) { const v = views[fid], y = v.y - ART[artOf(U(fid))].h - 14 + Math.round(Math.sin(clock * 5)); for (let i = 0; i < 3; i++) px(v.x - 2 + i, y + i, '#8fe6f2', 5 - i * 2, 1); }
  if (pendingLegal) for (const id of pendingLegal) { // khung chọn mục tiêu
    const v = views[id], h = ART[artOf(U(id))].h, on = hover === id, c = on ? '#ffffff' : U(id).team === U(st.cur).team ? '#8fe6f2' : '#ff5a4a';
    if (!on && Math.floor(clock * 4) % 2) continue;
    const x0 = Math.round(v.x) - 10, y0 = Math.round(v.y) - h - 3, x1 = x0 + 20, y1 = Math.round(v.y) + 3;
    for (const [cx, cy, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { px(Math.min(cx, cx + dx * 3), cy, c, 4, 1); px(cx, Math.min(cy, cy + dy * 3), c, 1, 4); }
  }
  for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i], p = (clock - f.t0) / 0.9; if (p >= 1) { floats.splice(i, 1); continue; } txt(f.s, f.x, f.y - 16 * (1 - (1 - p) ** 2), f.col, f.z); }
  if (showHit) for (const u of st.units) { const v = views[u.id], h = ART[artOf(u)].h; g.strokeStyle = '#7dff8a'; g.lineWidth = 1; g.strokeRect(Math.round(v.x) - 7.5, Math.round(v.y) - h + 0.5, 16, h); }
}

// ───────── Vòng lặp ─────────
let last = performance.now(), wasBusy = true;
function frame(now) {
  const real = Math.min(0.05, (now - last) / 1000);
  last = now;
  curDt = paused ? (stepReq ? 1 / 60 : 0) : real * speed;
  stepReq = false;
  clock += curDt;
  while (queue.length && queue[0].t <= clock) queue.shift().fn();
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= curDt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.vy += p.grav * curDt; p.x += p.vx * curDt; p.y += p.vy * curDt; }
  shake = Math.max(0, shake - curDt * 12);
  if (st) {
    for (const u of st.units) { const v = views[u.id], h = home(u); if (!v.anim || ['hit', 'death', 'revive', 'run'].includes(v.anim.name)) { v.x = lerp(v.x, h.x, Math.min(1, curDt * 6)); v.y = lerp(v.y, h.y, Math.min(1, curDt * 6)); } if (v.anim && v.anim.name !== 'death' && clock - v.anim.t0 > v.anim.dur) v.anim = null; }
    const busy = isBusy();
    if (busy !== wasBusy) { wasBusy = busy; hud(); }
    if (!busy && st.cur && !st.winner && isAI(U(st.cur))) {
      if (aiAt == null) aiAt = clock + 0.35;
      else if (clock >= aiAt) { aiAt = null; doAct(E.ai(st)); }
    }
  }
  draw();
  requestAnimationFrame(frame);
}

// ───────── Giao diện HTML ─────────
function banner(s, c = '') { const b = $('#banner'); b.textContent = s; b.className = 'banner'; void b.offsetWidth; b.className = 'banner ' + (c === 'win' ? 'win' : 'show ' + c); }
function log(c, main, det) {
  const li = document.createElement('li'), ol = $('#log');
  li.className = c; li.textContent = main;
  if (det) { const s = document.createElement('span'); s.className = 'f'; s.textContent = ' · ' + det; li.append(s); }
  ol.prepend(li);
  while (ol.children.length > 300) ol.lastChild.remove();
}

function doAct(a) {
  try { const ev = E.act(st, a); pending = pendingLegal = hover = null; play(ev); save(); }
  catch (err) { $('#hint').textContent = err.message; }
  hud();
}

function hud() {
  if (!st) return;
  const u = st.cur && U(st.cur), busy = isBusy(), human = u && !isAI(u);
  $('#order').innerHTML = (st.cur ? [st.cur, ...st.order] : st.order).map(U).filter(x => x && !x.dead).map((x, i) => `<span class="chip ${x.team}${i === 0 && st.cur ? ' now' : ''}">${short(x)}</span>`).join('');
  const who = $('#who'), sk = $('#skills'), hint = $('#hint');
  if (!u) { who.innerHTML = ''; sk.innerHTML = ''; hint.textContent = st.winner ? `${st.winner === 'draw' ? 'Hòa' : 'Đội ' + st.winner + ' thắng'}! Đổi đội hình bên dưới rồi bấm Vào trận.` : ''; return; }
  const h = D.heroes[u.hero], key = artOf(u), sts = [u.taunt && `Khiêu khích ${u.taunt}`, u.stealth && 'Tàng hình', ...u.dots.map(d => `${d.kind === 'poison' ? 'Độc' : 'Chảy máu'} ${d.dmg}×${d.turns}`), ...u.buffs.map(b => `${b.amt > 0 ? '+' : ''}${Math.round(b.amt * 100)}% ${b.stat === 'atk' ? 'công' : 'giáp'} ${b.turns}`)].filter(Boolean);
  who.innerHTML = `<canvas width="16" height="22"></canvas><div><b>${h.name}</b><br><small>${D.classes[u.cls].name} · Đội ${u.team} · ${u.row === 'front' ? 'Tiền tuyến' : E.guarded(st, u.team) ? 'Hàng sau (được che)' : 'Hàng sau (hở)'}${u.gear ? ' · ' + D.gear[u.gear].name : ''}</small>
    <div class="bar" title="HP"><i style="width:${100 * u.hp / u.maxHp}%"></i></div><div class="bar mp" title="MP"><i style="width:${u.mp}%"></i></div></div>
    <div class="st"><span class="num">HP ${u.hp}/${u.maxHp}${u.shield ? ' +' + u.shield : ''} · MP ${u.mp}/${R.mpMax}</span>${sts.length ? ' · ' + sts.join(' · ') : ''}</div>`;
  who.querySelector('canvas').getContext('2d').drawImage(ART[key].n, 0, 22 - ART[key].h);
  sk.innerHTML = h.skills.map((k, i) => {
    const ck = E.check(st, k.id), c = u.cost[k.id], tier = c ? (c.low ? 'low' : c.v >= c.hi - (c.hi - c.lo) / 3 ? 'high' : 'mid') : 'low';
    const cost = c ? `<span class="cost ${tier}">MP ${c.v} <span>(${c.lo}–${c.hi}${c.low ? ', rẻ' : tier === 'high' ? ', đắt' : ''})</span></span>` : `<span class="cost low">+${R.mpBasic} MP</span>`;
    const kind = { basic: 'Đánh thường', skill: 'Chiêu', ult: 'Chiêu cuối' }[k.kind] + (k.cd ? ` · hồi ${k.cd} lượt` : '');
    return `<button class="sk${pending === k.id ? ' on' : ''}" data-k="${k.id}" ${!human || busy || !ck.ok ? 'disabled' : ''}><span class="nm">${i + 1}. ${k.name}</span><span class="kd">${kind}${ck.ok ? '' : ' — ' + ck.why}</span>${cost}<span class="ds">${k.desc || 'Không tốn Mana, hồi Mana.'}</span></button>`;
  }).join('');
  if (busy) hint.textContent = 'Đang diễn hoạt…';
  else if (!human) hint.textContent = `${short(u)} (máy) đang tính nước đi…`;
  else if (pending) {
    const s = E.skillOf(u, pending);
    hint.innerHTML = `<span>Chọn mục tiêu cho <b>${s.name}</b> (bấm trên sân hoặc nút):</span>` + pendingLegal.map(id => {
      const t = U(id), est = s.target === 'enemy' ? E.estimate(st, u, s, t) : 0;
      return `<button class="tg${t.team === u.team ? ' ally' : ''}" data-t="${id}">${short(t)} · ${t.dead ? 'đã gục' : t.hp + '/' + t.maxHp}${est ? ' · ~' + est : ''}</button>`;
    }).join('') + '<button class="tg ally" data-t="">Hủy (Esc)</button>';
  } else hint.textContent = `Lượt của ${short(u)} — chọn chiêu (phím 1–3).${setup.mode === 'pvp' ? ` Người chơi Đội ${u.team}.` : ''}`;
}

$('#skills').addEventListener('click', e => {
  const b = e.target.closest('.sk');
  if (!b || b.disabled) return;
  const u = U(st.cur), s = E.skillOf(u, b.dataset.k), l = E.legal(st, s);
  if (!l) return doAct({ skill: s.id });
  pending = s.id; pendingLegal = l; hud();
});
$('#hint').addEventListener('click', e => {
  const b = e.target.closest('.tg');
  if (!b) return;
  if (!b.dataset.t) { pending = pendingLegal = null; return hud(); }
  doAct({ skill: pending, target: b.dataset.t });
});
const toWorld = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
const unitAt = (x, y) => (pendingLegal || []).map(U).filter(u => { const v = views[u.id]; return Math.abs(x - v.x) <= 10 && y >= v.y - ART[artOf(u)].h - 6 && y <= v.y + 4; })
  .sort((a, b) => Math.hypot(x - views[a.id].x, y - views[a.id].y + 10) - Math.hypot(x - views[b.id].x, y - views[b.id].y + 10))[0];
cv.addEventListener('pointermove', e => { hover = pending ? unitAt(...toWorld(e))?.id : null; });
cv.addEventListener('click', e => { if (!pending) return; const u = unitAt(...toWorld(e)); if (u) doAct({ skill: pending, target: u.id }); });
addEventListener('keydown', e => {
  const tag = document.activeElement && document.activeElement.tagName;
  if (/INPUT|SELECT|TEXTAREA/.test(tag)) return;
  if (e.key >= '1' && e.key <= '3') { const b = document.querySelectorAll('.sk')[e.key - 1]; if (b && !b.disabled) b.click(); }
  else if (e.key === 'Escape') { pending = pendingLegal = null; hud(); }
  else if (e.key === ' ' && tag !== 'BUTTON') { e.preventDefault(); togglePause(); }
  else if (e.key === '.') stepReq = true;
});

// Công cụ gỡ lỗi
const press = (b, on) => b.setAttribute('aria-pressed', on);
document.querySelectorAll('[data-speed]').forEach(b => b.addEventListener('click', () => { speed = +b.dataset.speed; document.querySelectorAll('[data-speed]').forEach(x => press(x, x === b)); }));
function togglePause() { paused = !paused; press($('#pause'), paused); $('#pause').textContent = paused ? 'Tiếp tục' : 'Tạm dừng'; }
$('#pause').addEventListener('click', togglePause);
$('#step').addEventListener('click', () => { if (!paused) togglePause(); stepReq = true; });
$('#hitbox').addEventListener('click', e => { showHit = !showHit; press(e.target, showHit); });
$('#auto').addEventListener('click', e => { auto = !auto; press(e.target, auto); pending = pendingLegal = null; hud(); });
// Xem 8 trạng thái hoạt họa trên nhân vật đang tới lượt (thuần hình ảnh, không đụng engine)
const ANIMS = ['Idle', 'Run', 'Basic', 'Skill', 'Ult', 'Hit', 'Death', 'Revive'];
$('#anims').innerHTML = ANIMS.map(a => `<button data-a="${a}">${a}</button>`).join('');
$('#anims').addEventListener('click', e => {
  const n = e.target.dataset.a;
  if (!n || !st || isBusy()) return;
  const u = U(st.cur) || st.units.find(x => !x.dead), v = views[u.id], foe = st.units.find(x => x.team !== u.team && !x.dead);
  if (n === 'Idle') v.anim = null;
  else if (n === 'Run') { anim(v, 'run', 1.2); busyUntil = clock + 1.2; }
  else if (n === 'Hit') { anim(v, 'hit', 0.3); sparks(v.x, v.y - 10, 6, '#fff6c8'); }
  else if (n === 'Death') { anim(v, 'death', 0.55); v.dead = true; at(clock + 1.6, () => { v.dead = u.dead; anim(v, 'revive', 0.9); }); busyUntil = clock + 2.6; }
  else if (n === 'Revive') { anim(v, 'revive', 0.9); fx({ k: 'pillar', id: u.id, dur: 0.9 }); busyUntil = clock + 0.9; }
  else {
    const kind = n.toLowerCase(), s = D.heroes[u.hero].skills.find(k => k.kind === kind);
    if (!s) return;
    const ev = { u: u.id, skill: s.id, kind, target: s.target === 'enemy' ? foe && foe.id : /ally/.test(s.target) ? u.id : null };
    const [imp, end] = castAnim(ev, clock, true);
    if (ev.target && ev.target !== u.id) at(imp, () => { fx({ k: 'burst', id: ev.target, col: '#fff6e0', dur: 0.2, r: 8 }); if (SLASH[u.cls]) fx({ k: 'slash', id: ev.target, col: SLASH[u.cls], dir: dirOf(u), dur: 0.22 }); });
    busyUntil = end + 0.1;
  }
});

// ───────── Xếp đội hình ─────────
// Hàng do class quyết định (engine tự xếp); thứ tự ô = thứ tự ưu tiên lên tiền tuyến
const P = (...a) => a.map(([hero, gear]) => ({ hero, gear }));
const PRESETS = {
  'Cân bằng 3-3': P(['knight'], ['crimson'], ['ranger', 'venom_quiver'], ['bloodfire', 'chaos_dice'], ['saintess', 'stable_ring'], ['twinblade']),
  'Tường thép (2 dự bị)': P(['knight'], ['crimson', 'blood_core'], ['knight'], ['crimson'], ['twinblade'], ['saintess', 'rear_bulwark']),
  'Độc lan': P(['knight'], ['crimson', 'split_sigil'], ['twinblade'], ['ranger', 'plague_bloom'], ['bloodfire', 'venom_quiver'], ['saintess', 'stable_ring']),
  'Full Sát Thủ (không che)': P(...Array(6).fill(['twinblade'])),
  'Không tiền tuyến': P(['ranger'], ['bloodfire'], ['saintess'], ['ranger'], ['bloodfire'], ['saintess']),
  'Hình rơm đủ 6 Class': P(['dummy_tanker'], ['dummy_warrior'], ['dummy_assassin'], ['dummy_archer'], ['dummy_mage'], ['dummy_support']),
};
const DEFAULT = { seed: 7, mode: 'pve', A: PRESETS['Cân bằng 3-3'], B: PRESETS['Tường thép (2 dự bị)'] };
const HE = Object.entries(D.heroes);
const heroOpts = '<option value="">— trống —</option><optgroup label="Hero">' + HE.filter(([, h]) => !h.dummy).map(([id, h]) => `<option value="${id}">${h.short} · ${D.classes[h.cls].name}</option>`).join('') +
  '</optgroup><optgroup label="Sàn Đấu Tập">' + HE.filter(([, h]) => h.dummy).map(([id, h]) => `<option value="${id}">${h.short}</option>`).join('') + '</optgroup>';
const gearOpts = '<option value="">Không trang bị</option>' + Object.entries(D.gear).map(([id, x]) => `<option value="${id}" title="${x.desc}">${x.name}</option>`).join('');
for (const t of ['A', 'B']) {
  $('#t' + t).innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<div class="slot"><select id="h${t}${i}" aria-label="Đội ${t} ô ${i + 1}">${heroOpts}</select><select id="g${t}${i}" aria-label="Trang bị">${gearOpts}</select></div>`).join('');
  $('#p' + t).innerHTML = '<option value="">Đội hình mẫu…</option>' + Object.keys(PRESETS).map(k => `<option>${k}</option>`).join('');
  $('#p' + t).addEventListener('change', e => { if (e.target.value) fill(t, PRESETS[e.target.value]); e.target.value = ''; });
}
function fill(t, arr) { for (let i = 0; i < 6; i++) { const m = arr[i] || {}; $(`#h${t}${i}`).value = D.heroes[m.hero] ? m.hero : ''; $(`#g${t}${i}`).value = D.gear[m.gear] ? m.gear : ''; } }
const readTeam = t => [0, 1, 2, 3, 4, 5].map(i => ({ hero: $(`#h${t}${i}`).value, gear: $(`#g${t}${i}`).value || null })).filter(m => m.hero);
function readSetup() { const mode = document.querySelector('input[name=mode]:checked').value; return { seed: Math.abs(parseInt($('#seed').value, 10)) || 0, mode, training: mode === 'train', A: readTeam('A'), B: readTeam('B') }; }
function writeSetup(s) { document.querySelector(`input[name=mode][value=${['pve', 'pvp', 'train'].includes(s.mode) ? s.mode : 'pve'}]`).checked = true; $('#seed').value = s.seed; fill('A', s.A); fill('B', s.B); }
document.querySelectorAll('input[name=mode]').forEach(r => r.addEventListener('change', () => {
  const dummies = readTeam('B').some(m => D.heroes[m.hero].dummy);
  if (r.value === 'train' && r.checked) fill('B', PRESETS['Hình rơm đủ 6 Class']);
  else if (r.checked && dummies) fill('B', DEFAULT.B);
}));
$('#go').addEventListener('click', () => newBattle(readSetup()));
function save() { try { localStorage.setItem('loithe.setup', JSON.stringify(setup)); } catch {} }
function load() { try { return JSON.parse(localStorage.getItem('loithe.setup')); } catch { return null; } }

function newBattle(su, replay = []) {
  try { st = E.create(su); } catch (err) { $('#msg').textContent = err.message; return; }
  $('#msg').textContent = '';
  setup = su; writeSetup(su);
  queue = []; busyUntil = clock; castEnd = 0; aiAt = null; pending = pendingLegal = hover = null;
  parts.length = fxs.length = floats.length = 0;
  $('#log').textContent = ''; $('#banner').className = 'banner';
  const ev = E.start(st);
  if (replay.length) {
    for (const a of replay) try { E.act(st, a); } catch { break; }
    mkViews(); $('#round').textContent = 'Vòng ' + st.round;
    log('sys', `Khôi phục trận: ${st.actions.length} hành động phát lại từ seed ${st.seed}`);
    if (st.winner) banner(st.winner === 'draw' ? 'Hòa' : `Đội ${st.winner} chiến thắng!`, 'win');
  } else { mkViews(); play(ev); }
  save(); hud();
}

// Bảng luật, sinh từ data
const back = Math.round(R.backGuard * 100), backA = Math.round(R.backGuardAssassin * 100);
const TGT = {
  guard: 'Luôn đứng tiền tuyến và che hàng sau. Khi địch còn người che, chỉ với tới tiền tuyến của địch.',
  front: `Luôn đứng tiền tuyến nhưng không che hàng sau. Đánh được mọi hàng; hàng sau đang được che vẫn nhận ${backA}%.`,
  back: `Đứng hàng sau. Chọn mục tiêu tự do; hàng sau đang được che chỉ nhận ${back}%.`,
};
$('#rules').innerHTML = `<h2>Luật chiến trường</h2><p class="wheel">Vòng khắc chế thuần chỉ số: Tanker › Warrior › Assassin › Archer / Mage › Tanker. Healer giải hiệu ứng xấu, ban buff, điều phối máu và Mana.</p>` +
  Object.entries(D.classes).map(([k, c]) => `<div class="panel" style="border-top:3px solid ${CLS_COL[k]}"><b>${c.name}</b><p>${c.role}. ${TGT[c.line]}</p></div>`).join('') +
  `<div class="panel"><b>Mana riêng & chiêu</b><p>Đầu mỗi lượt +${R.mpTurn} MP, đánh thường +${R.mpBasic} MP. Chi phí chiêu được gieo ngẫu nhiên ngay đầu lượt và hiện trên nút: xanh là rẻ, đỏ là đắt. Chiêu cuối cần đồng thời hồi chiêu = 0 và đủ MP.</p></div>` +
  `<div class="panel"><b>Tiền tuyến & hàng sau</b><p>Hàng do class quyết định: Tanker/Warrior lên trước theo thứ tự ô, rồi Assassin, tối đa ${R.frontSlots} người. Ai thừa đứng sau làm dự bị và tự tiến lên khi tiền tuyến có người gục. Còn ít nhất một Tanker/Warrior đứng trước thì hàng sau chỉ nhận ${back}% sát thương (${backA}% từ Assassin); hết thì hàng sau hở hoàn toàn. Khiên tồn tại ${R.shieldTurns} lượt.</p></div>` +
  `<div class="panel" style="grid-column:1/-1"><b>Trang bị đột biến</b><p>${Object.values(D.gear).map(x => `<strong>${x.name}</strong>: ${x.desc}`).join('<br>')}</p></div>`;

// Khởi động; giữ trận khi trang được nạp lại nóng (chỉ cần setup + danh sách action vì engine tất định)
window.claude?.hot?.snapshot?.(() => ({ setup, actions: st ? st.actions : [] }));
const boot = data => { const d = data || {}; d.setup ? newBattle(d.setup, d.actions || []) : newBattle(load() || DEFAULT); requestAnimationFrame(frame); };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
}
