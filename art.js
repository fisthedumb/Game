// art.js — Dựng sprite pixel art từ "khung xương + bộ phận vẽ tay + tư thế từng khung".
// Không dùng canvas: mọi khung là mảng RGBA thuần → chạy được trong trình duyệt lẫn Node (xuất PNG chuẩn Aseprite).
// Mỗi lớp (áo choàng, tay, chân, thân, đầu, kiếm...) tự có viền 1px tối, nên chỗ chồng nhau luôn có nét tách như vẽ tay.
const ART = (() => {
  const FW = 96, FH = 80, PX = 40, PY = 72, N = FW * FH; // khung 96×80, điểm neo bàn chân (40,72)
  const OUT = '#1c1520';
  const u32 = h => { const v = parseInt(h.slice(1), 16); return ((255 << 24) | ((v & 255) << 16) | (v & 0xff00) | (v >>> 16)) >>> 0; };
  const PAL = {
    k: OUT, e: OUT, W: '#ffffff', p: '#ee8f86',
    1: '#ffe3c8', s: '#f4bc96', z: '#cf8569',                 // da
    j: '#e9a15c', h: '#b0602f', H: '#673020',                 // tóc nâu hạt dẻ
    w: '#f4f6fa', m: '#bcc6d4', n: '#7d889c', o: '#4e566a',   // thép
    q: '#f2655b', r: '#c92f3c', R: '#86192e', Q: '#55112a',   // vải đỏ
    t: '#c98b52', l: '#93592f', L: '#583520',                 // da thuộc
    u: '#fff2a8', y: '#f5c542', Y: '#b07722',                 // vàng
  };
  const C = Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, u32(v)]));
  const CO = u32(OUT);
  // Nét trong (chỗ bộ phận chồng lên nhau) dùng tông tối của chính bộ phận thay vì đen tuyền → mềm như vẽ tay
  const DARK = new Map(Object.entries({ q: 'R', r: 'Q', R: 'Q', Q: 'k', w: 'n', m: 'n', n: 'o', o: 'k', 1: 'z', s: 'z', z: 'H', p: 'z',
    j: 'h', h: 'H', H: 'k', t: 'l', l: 'L', L: 'k', u: 'Y', y: 'Y', Y: 'L', W: 'n' }).map(([a, b]) => [C[a], C[b]]));

  // ── Bộ phận vẽ tay (hướng mặt sang phải, '.' = trong suốt, viền ngoài tự sinh) ──
  const HEAD = [
    '.....j..j.......',
    '...hhj.hjh.hj...',
    '..hjjhhjjhhjjh..',
    '.hhjjhjjjhjjjhh.',
    '.Hhhhhhhhhhhhhhh',
    'HHHhhhhhhhhhhhhh',
    'HHHhhshhhshhhshh',
    'HHHh1sssssssssss',
    'HHHzsssssssssss.',
    'HHzzssssWessWes.',
    'HHzssssseessees.',
    '.HHzssspsssssps.',
    '..Hzssssssszzs..',
    '...zzsssssssss..',
    '.....zzzzzzz....',
  ];
  const FACES = { // thay các hàng mặt 8–12
    n: null,
    f: { 8: 'HHHzsssskksssks.', 9: 'HHzzsssseksssek.', 10: 'HHzsssssesssess.', 12: '..Hzsssssskkks..' },
    h: { 8: 'HHHzsssskssssks.', 9: 'HHzzssssseessss.', 10: 'HHzssssessssese.', 12: '..Hzssssssskks..' },
    b: { 9: 'HHzzsssssssssss.', 10: 'HHzssssskksskks.' },
    x: { 9: 'HHzzsssesesesss.', 10: 'HHzssssseessess.', 11: '.HHzssseseseses.' },
  };
  const headRows = f => HEAD.map((r, i) => (FACES[f] && FACES[f][i]) || r);
  const TORSO = [
    '...RRrrrr...',
    '..RrqqrrrrR.',
    '..RqmmmmmrR.',
    '..RmwwmmmnR.',
    '..RmwmmmmnR.',
    '..RmmmmmnnR.',
    '..RRnnnnoRR.',
    '..LltlyylLL.',
    '..RrrqrrrrR.',
    '.RRrrqrrrrRR',
    '.RR.rRrrR.RR',
  ];
  const PAULDRON = ['wwmm.', 'wmmmn', 'mmmno', 'yyyYY'];
  const GAUNT = ['wm.', 'mmn', '.nn'];
  const BOOT = ['.lt...', '.llt..', '.lllmw', 'LLLLnn'];

  // ── Bộ dựng pixel ──
  const layer = () => new Uint32Array(N);
  const put = (L, x, y, c) => { if (x >= 0 && y >= 0 && x < FW && y < FH && c) L[y * FW + x] = c; };
  function stamp(L, rows, x, y, shear) {
    rows.forEach((r, j) => { const dx = shear ? Math.round(shear * (1 - j / (rows.length - 1))) : 0; for (let i = 0; i < r.length; i++) if (r[i] !== '.') put(L, x + i + dx, y + j, C[r[i]]); });
  }
  const shade = (ox, oy, rad) => (ox * -0.6 + oy * -0.8) / (rad || 1); // ánh sáng từ trên-trái
  function capsule(L, ax, ay, bx, by, rad, ramp) { // đoạn tròn đầu, tô 3 tông theo hướng sáng
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - rad - 1); y <= Math.max(ay, by) + rad + 1; y++)
      for (let x = Math.floor(Math.min(ax, bx) - rad - 1); x <= Math.max(ax, bx) + rad + 1; x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)), ox = x - ax - dx * t, oy = y - ay - dy * t;
        if (ox * ox + oy * oy <= rad * rad) { const s = shade(ox, oy, rad); put(L, x, y, C[s > 0.35 ? ramp[0] : s < -0.35 ? ramp[2] : ramp[1]]); }
      }
  }
  // Kiếm đại: lấy mẫu ngược theo trục lưỡi (u dọc, v ngang) → nét sạch ở mọi góc
  function sword(L, gx, gy, deg, glow, clipY) {
    const a = deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), side = 0.6 * sa - 0.8 * ca;
    const g = glow ? { w: 'W', m: 'u', o: 'y', n: 'Y' } : { w: 'w', m: 'm', o: 'o', n: 'n' };
    for (let y = Math.floor(gy - 34); y <= gy + 34; y++) for (let x = Math.floor(gx - 34); x <= gx + 34; x++) {
      if (clipY != null && y > clipY) continue;
      const dx = x - gx, dy = y - gy, u = dx * ca + dy * sa, v = -dx * sa + dy * ca, s = v * side, av = Math.abs(v);
      let c = null;
      if (u >= -6.5 && u < -4 && av <= 1.3) c = av < 0.6 && u > -5.8 ? 'r' : s < 0 ? 'Y' : 'y';
      else if (u >= -4 && u < 1 && av <= 0.9) c = (Math.floor(u) & 1) ? 'L' : 'l';
      else if (u >= 1 && u < 3 && av <= 3.6) c = av > 2.8 ? 'u' : s < 0 ? 'Y' : 'y';
      else if (u >= 3 && u <= 31) {
        const hw = u > 25 ? 2.2 * (31 - u) / 6 : 2.2;
        if (av <= hw) c = g[s > 1 ? 'w' : s > 0 ? 'm' : u < 22 && s > -1 ? 'o' : 'n'];
      }
      if (c) put(L, x, y, C[c]);
    }
  }
  // Vệt chém trăng khuyết quanh chuôi kiếm, dày ở đầu lưỡi, mảnh dần về đuôi
  function smear(L, gx, gy, a0, a1, clipY) {
    const lo = Math.min(a0, a1);
    for (let y = gy - 36; y <= gy + 36; y++) for (let x = gx - 36; x <= gx + 36; x++) {
      if (clipY != null && y > clipY) continue;
      const dx = x - gx, dy = y - gy, r = Math.hypot(dx, dy);
      if (r < 8 || r > 34) continue;
      let th = Math.atan2(dy, dx) * 180 / Math.PI;
      while (th < lo) th += 360;
      while (th >= lo + 360) th -= 360;
      const t = (th - a0) / (a1 - a0);
      if (t < 0 || t > 1) continue;
      const inner = 33 - 22 * t ** 0.8;
      if (r < inner) continue;
      const c = r > 31 ? 'W' : r > inner + 3 ? 'u' : (x + y) & 1 ? 'y' : 0;
      if (c && (t > 0.25 || (x + y) % 3)) put(L, x, y, C[c]);
    }
  }
  // Áo choàng: dải rộng dần dọc theo đường cong, gợn sóng theo pha
  function cape(L, ax, ay, deg, phase) {
    const a = deg * Math.PI / 180, dir = [-Math.sin(a), Math.cos(a)], perp = [dir[1], -dir[0]], pts = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14, wv = Math.sin(phase + t * 4) * 1.6 * t; pts.push([ax + dir[0] * 15 * t + perp[0] * wv, ay + dir[1] * 15 * t + perp[1] * wv, 2 + 1.3 * t]); }
    for (let y = ay - 20; y <= ay + 20; y++) for (let x = ax - 22; x <= ax + 22; x++) {
      let best = null;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0, w0] = pts[i], [x1, y1, w1] = pts[i + 1], dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l2)), ox = x - x0 - dx * k, oy = y - y0 - dy * k, d = Math.hypot(ox, oy), w = w0 + (w1 - w0) * k;
        if (d <= w && (!best || d / w < best.f)) best = { f: d / w, t: (i + k) / 14, s: shade(ox, oy, w), v: (ox * perp[0] + oy * perp[1]) / w };
      }
      if (!best) continue;
      const trim = best.t > 0.3 && best.v > 0.72; // viền vàng mảnh chạy dọc một mép áo
      put(L, x, y, C[best.t < 0.15 ? 'Q' : trim ? (best.t > 0.6 ? 'Y' : 'y') : best.t > 0.86 ? 'R' : ['q', 'r', 'R', 'r'][Math.min(3, Math.floor((best.v + 1) * 2))]]);
    }
  }
  function rotate(L, cx, cy, deg) { // xoay lớp quanh (cx,cy), lấy mẫu láng giềng gần nhất
    const a = -deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), out = layer();
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const dx = x - cx, dy = y - cy, sx = Math.round(cx + dx * ca - dy * sa), sy = Math.round(cy + dx * sa + dy * ca);
      if (sx >= 0 && sy >= 0 && sx < FW && sy < FH) out[y * FW + x] = L[sy * FW + sx];
    }
    return out;
  }
  function comp(dst, L, outline, cel = dst) { // viền 1px quanh lớp (đè lên lớp phía sau), rồi tô lớp; cel nhận đúng phần lớp này góp vào
    if (outline) for (let i = 0; i < N; i++) if (!L[i]) {
      const x = i % FW, nb = (x > 0 && L[i - 1]) || (x < FW - 1 && L[i + 1]) || (i >= FW && L[i - FW]) || (i < N - FW && L[i + FW]);
      if (nb) dst[i] = cel[i] = dst[i] ? DARK.get(nb) || CO : CO;
    }
    for (let i = 0; i < N; i++) if (L[i]) dst[i] = cel[i] = L[i];
  }

  // ── Tư thế → khung hình ──
  const BASE = { bx: 0, by: 0, lean: 0, hx: 0, hy: 0, face: 'n', fh: [4, 5], bh: [-4, 9], ff: [3, 0], bf: [-3, 0], fk: null, bk: null,
    sa: -150, sz: 'back', two: false, glow: 0, clip: false, ca: 12, cw: 0, sm: null, rot: 0, drop: null, sword: true };
  function parts(p) {
    const T = [PX + p.bx, PY - 19 + p.by], lean = p.lean;
    const S1 = [T[0] + 3 + lean, T[1] + 4], S2 = [T[0] - 3 + lean, T[1] + 4];
    const H1 = [T[0] + 2, T[1] + 10], H2 = [T[0] - 2, T[1] + 10];
    const FHd = [T[0] + p.fh[0] + lean, T[1] + p.fh[1]], a = p.sa * Math.PI / 180;
    const BHd = p.two ? [Math.round(FHd[0] - Math.cos(a) * 3), Math.round(FHd[1] - Math.sin(a) * 3)] : [T[0] + p.bh[0] + lean, T[1] + p.bh[1]];
    const clip = p.clip ? PY - 1 : null, body = [];
    const L = n => { const l = layer(); body.push([n, l]); return l; };
    const leg = (n, hip, foot, knee, ramp) => {
      const A = [PX + foot[0], PY - 2 + foot[1]], K = knee ? [PX + knee[0], PY + knee[1]] : [Math.round((hip[0] + A[0]) / 2) + 1, Math.round((hip[1] + A[1]) / 2)];
      const l = L(n); capsule(l, hip[0], hip[1], K[0], K[1], 1.5, ramp); capsule(l, K[0], K[1], A[0], A[1], 1.5, ramp); stamp(l, BOOT, A[0] - 2, A[1] - 1);
    };
    cape(L('cape'), S2[0] - 2, S2[1] - 2, p.ca, p.cw);
    if (p.sword && p.sz === 'back') sword(L('swordB'), FHd[0], FHd[1], p.sa, p.glow, clip);
    { const l = L('armB'); capsule(l, S2[0], S2[1], BHd[0], BHd[1], 1.4, ['r', 'R', 'Q']); stamp(l, GAUNT, BHd[0] - 1, BHd[1] - 1); }
    leg('legB', H2, p.bf, p.bk, ['l', 'L', 'L']);
    leg('legF', H1, p.ff, p.fk, ['t', 'l', 'L']);
    stamp(L('torso'), TORSO, T[0] - 6, T[1], lean);
    stamp(L('head'), headRows(p.face), T[0] - 7 + lean + p.hx, T[1] - 13 + p.hy);
    const fx = layer();
    if (p.sm) smear(fx, FHd[0], FHd[1], p.sm[0], p.sm[1], PY);
    if (p.sword && p.sz === 'front') sword(L('swordF'), FHd[0], FHd[1], p.sa, p.glow, clip);
    { const l = L('armF'); capsule(l, S1[0], S1[1], FHd[0], FHd[1], 1.4, ['q', 'r', 'R']); stamp(l, PAULDRON, S1[0] - 2, S1[1] - 2); stamp(l, GAUNT, FHd[0] - 1, FHd[1] - 1); }
    const out = []; // [tên lớp, điểm ảnh, có viền] theo thứ tự từ dưới lên
    if (p.drop != null) { const d = layer(); sword(d, PX + p.drop, PY - 2, 0, 0, null); out.push(['drop', d, true]); }
    for (let [n, l] of body) {
      if (p.rot) l = rotate(l, PX - 7, PY - 1, p.rot);
      if (n === 'swordF' && p.sm) out.push(['smearU', fx, false]);
      out.push([n, l, true]);
    }
    if (p.sm && !(p.sword && p.sz === 'front')) out.push(['smearT', fx, false]);
    return out;
  }
  function render(p) { const dst = layer(); for (const [, l, o] of parts(p)) comp(dst, l, o); return dst; }

  // ── Hoạt họa: mỗi khung = [thời lượng ms, ghi đè tư thế, sự kiện?] ──
  // air/tgt: độ cao nhảy (px) và tỉ lệ tiến tới mục tiêu (0..1) để renderer di chuyển nhân vật
  const K = (ms, o = {}, extra = {}) => ({ ms, pose: { ...BASE, ...o }, ...extra });
  // Khung chuyển tiếp: nội suy tư thế giữa hai khung khóa (góc đi đường ngắn nhất, toạ độ làm tròn về điểm ảnh)
  const FREE = { sa: 1, rot: 1, ca: 1, cw: 1 };
  function tween(a, b, k, ms) {
    const pose = {}, A = a.pose, B = b.pose, mix = (u, v) => (u == null || v == null ? (k < 0.5 ? u : v) : u + (v - u) * k);
    for (const key in A) {
      const x = A[key], y = B[key];
      if (key === 'sm') pose[key] = null;
      else if (key === 'sa' || key === 'rot') pose[key] = x + ((((y - x) % 360) + 540) % 360 - 180) * k;
      else if (typeof x === 'number' && typeof y === 'number' && key !== 'glow') pose[key] = FREE[key] ? x + (y - x) * k : Math.round(x + (y - x) * k);
      else if (Array.isArray(x) && Array.isArray(y)) pose[key] = x.map((v, i) => Math.round(v + (y[i] - v) * k));
      else pose[key] = k < 0.5 ? x : y;
    }
    return { ms, pose, air: mix(a.air || 0, b.air || 0), tgt: mix(a.tgt, b.tgt) };
  }
  // seq(K, [n, ms], K, ...): chèn n khung chuyển tiếp dài ms giữa hai khung khóa kề nhau
  const seq = (...xs) => xs.flatMap((x, i) => Array.isArray(x) ? Array.from({ length: x[0] }, (_, j) => tween(xs[i - 1], xs[i + 1], (j + 1) / (x[0] + 1), x[1])) : [x]);
  const STAND = K(0, {}); // tư thế đứng thủ, đích của các nhịp hồi về
  const ph = i => i / 8 * Math.PI * 2;
  const ANIMS = {
    // thở: hạ người rồi nâng, đầu trễ một nhịp, chớp mắt ở khung 6
    idle: [0, 0, 1, 1, 1, 1, 0, 0].map((b, i, a) => K(130, { by: b, hy: a[(i + 7) % 8] - b, cw: i * 0.8, ca: 11 + Math.round(Math.sin(ph(i)) * 2), face: i === 5 ? 'b' : 'n' })),
    // chạy 8 khung: hai bàn chân lệch pha nửa vòng, nhấc gối khi bàn chân rời đất, thân nhún theo nhịp bước
    run: Array.from({ length: 8 }, (_, i) => {
      const foot = p => [Math.round(7 * Math.cos(p)), Math.min(0, Math.round(Math.sin(p) * 6))], knee = f => (f[1] <= -3 ? [Math.max(f[0], 0) + 3, -7] : null);
      const ff = foot(ph(i)), bf = foot(ph(i) + Math.PI), by = [0, 1, 0, -1][i % 4], c = Math.cos(ph(i));
      return K(70, { ff, bf, fk: knee(ff), bk: knee(bf), by, hy: [0, 1, 0, -1][(i + 3) % 4] - by, lean: 3, sa: 165, fh: [1, 9], bh: [Math.round(-1 + 4.5 * c), Math.round(8 - 2 * Math.abs(c))], clip: true, ca: 68 + Math.round(Math.sin(ph(i) * 2) * 4), cw: i * 1.1 }, { ev: i % 4 === 0 ? 'step' : null });
    }),
    basic: seq(
      K(90, { by: 1, lean: -1, sa: -150, fh: [1, 0], two: true, ff: [4, 0], bf: [-4, 0] }),
      [1, 70],
      K(80, { by: 1, lean: -2, sa: -165, fh: [0, -1], two: true, ff: [4, 0], bf: [-4, 0], face: 'f' }),
      K(40, { lean: 1, sa: -60, fh: [5, 1], two: true, sz: 'front', sm: [-165, -60], ff: [6, 0], bf: [-4, 0], face: 'f', ca: 40 }),
      K(70, { by: 2, lean: 2, sa: 18, fh: [7, 7], two: true, sz: 'front', sm: [-60, 18], ff: [7, 0], bf: [-5, 0], face: 'f', ca: 45 }, { ev: 'hit' }),
      K(90, { by: 2, lean: 2, sa: 28, fh: [6, 9], two: true, sz: 'front', clip: true, ff: [7, 0], bf: [-5, 0], ca: 35 }),
      [1, 70],
      K(80, { by: 1, lean: 1, sa: -20, fh: [6, 5], sz: 'front', ff: [5, 0], bf: [-4, 0], ca: 25 }),
      [1, 70],
      K(90, { sa: -100, fh: [5, 4] }),
      [1, 80], STAND,
    ).slice(0, -1),
    skill: seq(
      K(80, { by: 2, lean: 1, sa: 160, fh: [2, 10], two: true, ff: [5, 0], bf: [-5, 0], face: 'f', clip: true }),
      K(40, { lean: 2, sa: -70, fh: [6, 2], two: true, sz: 'front', sm: [160, -70], ff: [7, 0], bf: [-5, 0], face: 'f', ca: 40 }, { ev: 'hit' }),
      K(60, { lean: 2, sa: -80, fh: [6, 1], two: true, sz: 'front', ff: [7, 0], bf: [-5, 0], face: 'f', ca: 40 }),
      K(40, { by: 2, lean: 2, sa: 32, fh: [8, 6], two: true, sz: 'front', sm: [-80, 32], clip: true, ff: [7, 0], bf: [-5, 0], face: 'f', ca: 50 }, { ev: 'hit' }),
      K(60, { by: 2, lean: 2, sa: 38, fh: [7, 7], two: true, clip: true, sz: 'front', ff: [7, 0], bf: [-5, 0], face: 'f', ca: 40 }),
      K(50, { by: 1, lean: 0, sa: -75, fh: [4, 0], two: true, sz: 'front', ff: [6, 0], bf: [-5, 0], face: 'f', ca: 30 }), // vung kiếm qua đầu ra sau
      K(70, { by: 1, lean: -2, sa: -170, fh: [-2, 3], two: true, ff: [6, 0], bf: [-5, 0], face: 'f', ca: 25 }),
      K(40, { by: 1, lean: 3, sa: 10, fh: [8, 5], two: true, sz: 'front', sm: [-170, 10], ff: [8, 0], bf: [-5, 0], face: 'f', ca: 60 }, { ev: 'hit2' }),
      K(90, { by: 2, lean: 2, sa: 24, fh: [8, 7], two: true, sz: 'front', clip: true, ff: [8, 0], bf: [-5, 0], ca: 45 }),
      [1, 70],
      K(90, { by: 1, lean: 1, sa: -40, fh: [6, 4], sz: 'front', ff: [6, 0], bf: [-4, 0], ca: 30 }),
      [1, 70],
      K(90, { sa: -110, fh: [5, 4] }),
      [1, 80], STAND,
    ).slice(0, -1),
    ult: seq(
      K(90, { by: 1, lean: 0, sa: -120, fh: [3, 3], two: true, face: 'f', ff: [4, 0], bf: [-5, 0] }),
      [1, 70],
      K(110, { by: 3, lean: -1, sa: 165, fh: [0, 9], two: true, face: 'f', ff: [5, 0], bf: [-6, 0], clip: true, glow: 0 }, { ev: 'charge' }),
      K(110, { by: 4, lean: -2, sa: 170, fh: [-1, 9], two: true, face: 'f', ff: [5, 0], bf: [-6, 0], clip: true, glow: 1 }),
      K(80, { bx: 1, by: 4, lean: -2, sa: 170, fh: [-1, 9], two: true, face: 'f', ff: [5, 0], bf: [-6, 0], clip: true, glow: 1 }),
      K(80, { bx: -1, by: 4, lean: -2, sa: 170, fh: [-1, 9], two: true, face: 'f', ff: [5, 0], bf: [-6, 0], clip: true, glow: 1 }),
      K(60, { by: -2, sa: -95, fh: [2, -3], two: true, sz: 'front', face: 'f', ff: [2, 0], bf: [-1, 1], glow: 1, ca: 0 }, { air: 6, tgt: 0.1, ev: 'jump' }),
      [1, 60],
      K(70, { by: -1, sa: -120, fh: [1, -4], two: true, face: 'f', ff: [3, -4], bf: [-2, -3], glow: 1, ca: 10 }, { air: 26, tgt: 0.35 }),
      [1, 70],
      K(90, { lean: -2, sa: -150, fh: [0, -4], two: true, face: 'f', ff: [3, -4], bf: [-3, -3], glow: 1, ca: 20 }, { air: 36, tgt: 0.6 }),
      K(50, { lean: 2, sa: 30, fh: [7, 4], two: true, sz: 'front', sm: [-150, 30], face: 'f', ff: [2, -3], bf: [-3, -2], glow: 1, ca: 150 }, { air: 30, tgt: 0.8 }),
      K(50, { by: -1, lean: 2, sa: 65, fh: [7, -1], two: true, sz: 'front', face: 'f', ff: [2, -4], bf: [-3, -3], glow: 1, ca: 170 }, { air: 12, tgt: 0.95, ev: 'dive' }),
      K(70, { by: 4, lean: 3, sa: 68, fh: [9, 1], two: true, sz: 'front', face: 'f', ff: [6, 0], bf: [-6, 0], clip: true, glow: 1, ca: 60 }, { tgt: 1, ev: 'slam' }),
      K(90, { by: 5, lean: 3, sa: 68, fh: [9, 1], two: true, sz: 'front', face: 'f', ff: [6, 0], bf: [-6, 0], clip: true, glow: 1, ca: 40 }, { tgt: 1 }),
      K(110, { by: 4, lean: 3, sa: 68, fh: [9, 1], two: true, sz: 'front', face: 'f', ff: [6, 0], bf: [-6, 0], clip: true, glow: 1, ca: 25 }, { tgt: 1 }),
      K(100, { by: 2, lean: 1, sa: 60, fh: [8, 2], two: true, sz: 'front', ff: [5, 0], bf: [-5, 0], clip: true, ca: 20 }, { tgt: 1 }),
      [1, 60],
      K(70, { lean: -1, sa: -40, fh: [6, 2], sz: 'front', ff: [2, -2], bf: [-3, -1], ca: 5 }, { air: 8, tgt: 0.7 }),
      K(80, { sa: -90, fh: [5, 3], ff: [2, -2], bf: [-3, -1], ca: 5 }, { air: 6, tgt: 0.3 }),
      K(100, { by: 2, fh: [4, 7], ff: [4, 0], bf: [-4, 0] }, { tgt: 0, ev: 'land' }),
      [1, 90], STAND,
    ).slice(0, -1),
    hit: seq(
      K(60, { bx: -3, lean: -3, hy: -1, face: 'h', sa: -50, fh: [7, 5], sz: 'front', ca: 0 }, { ev: 'hurt' }),
      K(80, { bx: -2, lean: -2, face: 'h', sa: -55, fh: [7, 5], sz: 'front', ca: 5 }),
      K(90, { bx: -1, lean: -1, sa: -80, fh: [5, 4], sz: 'front', ca: 12 }),
      [1, 80],
      K(100, {}),
    ),
    death: seq(
      K(90, { bx: -1, lean: -2, face: 'h', sa: -60, fh: [4, 6], sz: 'front', bf: [-4, 0] }),
      [1, 70],
      K(100, { by: 3, lean: 2, face: 'h', sa: 40, fh: [5, 9], sz: 'front', ff: [4, 0], bf: [-5, 0] }),
      K(110, { by: 5, lean: 3, face: 'h', sa: 80, fh: [5, 10], sz: 'front', fk: [5, -6], bk: [-2, -1], bf: [-7, 0], ff: [6, 0], clip: true }),
      K(80, { by: 3, face: 'x', sword: false, drop: 12, rot: -20, ca: 0 }),
      [2, 60],
      K(110, { by: 2, face: 'x', sword: false, drop: 12, rot: -90, ca: 0 }, { ev: 'thud' }),
      K(70, { by: 1, face: 'x', sword: false, drop: 12, rot: -84, ca: 0 }),
      K(500, { by: 3, face: 'x', sword: false, drop: 12, rot: -90, ca: 0 }),
    ),
    revive: seq(
      K(160, { by: 3, face: 'x', sword: false, drop: 12, rot: -90, ca: 0 }),
      K(120, { by: 3, face: 'h', sword: false, drop: 12, rot: -55, ca: 0 }, { ev: 'rise' }),
      K(100, { by: 3, face: 'h', sword: false, drop: 12, rot: -25, ca: 0 }),
      K(140, { by: 5, lean: 2, face: 'h', sa: 84, fh: [9, -1], two: true, sz: 'front', clip: true, fk: [6, -5], bk: [-2, -1], bf: [-7, 0], ff: [6, 0], ca: 5 }),
      K(140, { by: 4, lean: 1, sa: 84, fh: [9, -1], two: true, sz: 'front', clip: true, fk: [6, -5], bk: [-2, -2], bf: [-6, 0], ff: [6, 0], ca: 8 }),
      K(120, { by: 2, sa: 84, fh: [9, -1], two: true, sz: 'front', clip: true, ff: [5, 0], bf: [-4, 0], ca: 12 }),
      [1, 70],
      K(100, { sa: -45, fh: [6, 3], sz: 'front', ca: 16 }),
      [1, 80],
      K(150, {}, { ev: 'ready' }),
    ),
  };

  const cache = {};
  function build() { // → { w, h, px, py, anims: { tên: [{ img: Uint8ClampedArray RGBA, ms, air, tgt, ev }] } }
    if (cache.crimson) return cache.crimson;
    const anims = {};
    for (const [name, frames] of Object.entries(ANIMS))
      anims[name] = frames.map(f => ({ img: new Uint8ClampedArray(render(f.pose).buffer), ms: f.ms, air: f.air || 0, tgt: f.tgt, ev: f.ev || null }));
    return (cache.crimson = { w: FW, h: FH, px: PX, py: PY, anims });
  }
  // Tách lớp cho Aseprite: mỗi bộ phận một lớp (đã có viền), xếp chồng lại đúng bằng khung gộp
  const LAYERS = ['drop', 'cape', 'swordB', 'armB', 'legB', 'legF', 'torso', 'head', 'smearU', 'swordF', 'armF', 'smearT'];
  const cels = (state, i) => { const dst = layer(); return parts(ANIMS[state][i].pose).map(([n, l, o]) => { const c = layer(); comp(dst, l, o, c); return [n, new Uint8ClampedArray(c.buffer)]; }); };
  return { build, cels, LAYERS, PAL, STATES: Object.keys(ANIMS) };
})();

if (typeof module === 'object') module.exports = ART;
