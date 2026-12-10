// engine.js — Lõi trận đấu thuần logic: không DOM, không thời gian thực, không Math.random.
// State là JSON thuần; trận đấu tái lập chính xác từ (setup, seed, actions) → sẵn để đồng bộ PvP (chỉ gửi action).
// API: E = Engine(GAME_DATA) → create(setup) · start(s) · check(s, skillId) · legal(s, skill) · act(s, {skill, target}) · ai(s) · calc(...) · guarded(s, team)
function Engine(D) {
  const R = D.rules;
  const rand = s => { // mulberry32, trạng thái nằm trong s.rng
    let t = (s.rng = (s.rng + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hero = u => D.heroes[u.hero];
  const skillOf = (u, id) => hero(u).skills.find(k => k.id === id);
  const mods = u => (D.gear[u.gear] || {}).mods || {};
  const cls = u => D.classes[u.cls];
  const U = (s, id) => s.units.find(u => u.id === id);
  const foe = t => (t === 'A' ? 'B' : 'A');
  const alive = (s, team) => s.units.filter(u => !u.dead && (!team || u.team === team));
  // Hàng sau chỉ được che khi tiền tuyến còn Tanker/Warrior đứng (Assassin đứng trước nhưng không che)
  const guarded = (s, team) => alive(s, team).some(u => u.row === 'front' && cls(u).line === 'guard');
  // Xếp hàng theo class, không theo người chơi: Tanker/Warrior lên trước (theo thứ tự ô), rồi Assassin, tối đa frontSlots người.
  // Ai thừa đứng hàng sau làm dự bị và tự tiến lên khi tiền tuyến có người gục.
  function form(s, team, ev) {
    const rank = u => ({ guard: 0, front: 1 })[cls(u).line] ?? 9;
    const front = new Set(alive(s, team).filter(u => rank(u) < 9).sort((a, b) => rank(a) - rank(b) || a.slot - b.slot).slice(0, R.frontSlots));
    for (const u of alive(s, team)) {
      const row = front.has(u) ? 'front' : 'back';
      if (row !== u.row) { u.row = row; ev && ev.push({ t: 'move', u: u.id, row }); }
    }
  }
  function regroup(s, team, ev, was) {
    form(s, team, ev);
    const now = guarded(s, team);
    if (was !== now && alive(s, team).length) ev.push({ t: 'guard', team, on: now });
  }
  const buffMul = (u, stat) => 1 + u.buffs.reduce((a, b) => a + (b.stat === stat ? b.amt : 0), 0);
  const splits = (u, sk) => mods(u).split && sk.kind !== 'basic' && sk.target === 'enemy';

  function create(setup) {
    const s = { seed: setup.seed >>> 0, rng: setup.seed >>> 0, training: !!setup.training, round: 0, order: [], cur: null, winner: null, actions: [], units: [] };
    for (const team of ['A', 'B'])
      (setup[team] || []).slice(0, 6).forEach((m, i) => {
        const h = m && D.heroes[m.hero];
        if (!h) return;
        s.units.push({
          id: team + i, slot: i, team, hero: m.hero, cls: h.cls, dummy: !!h.dummy, row: 'back', gear: D.gear[m.gear] ? m.gear : null,
          ...h.stats, maxHp: h.stats.hp, mp: R.mpStart, shield: 0, shieldT: 0, buffs: [], dots: [], taunt: 0, stealth: 0, dead: false, cost: {},
          cd: Object.fromEntries(h.skills.map(k => [k.id, k.startCd ? k.startCd + 1 : 0])),
        });
      });
    if (!alive(s, 'A').length || !alive(s, 'B').length) throw Error('Mỗi đội cần ít nhất 1 nhân vật');
    form(s, 'A'); form(s, 'B');
    return s;
  }
  const start = s => { const ev = []; if (!s.cur && !s.winner) advance(s, ev); return ev; };

  function rollCost(s, u, k) {
    const g = mods(u);
    let [lo, hi] = k.mp;
    if (g.costWiden) [lo, hi] = [Math.round(lo * g.costWiden[0]), Math.round(hi * g.costWiden[1])];
    const v = g.costMode === 'min' ? lo : lo + Math.floor(rand(s) * (hi - lo + 1));
    const add = splits(u, k) ? g.splitMp : 0;
    return { v: v + add, lo: lo + add, hi: hi + add, low: v <= lo + (hi - lo) / 3 };
  }

  function startTurn(s, u, ev) {
    ev.push({ t: 'turn', u: u.id });
    u.mp = Math.min(R.mpMax, u.mp + R.mpTurn);
    ev.push({ t: 'mp', u: u.id, amt: R.mpTurn, mp: u.mp, quiet: true });
    for (const k in u.cd) if (u.cd[k] > 0) u.cd[k]--;
    if (u.taunt) u.taunt--;
    if (u.stealth) u.stealth--;
    if (u.shieldT && --u.shieldT === 0) u.shield = 0;
    u.buffs = u.buffs.filter(b => --b.turns > 0);
    for (const d of u.dots) if (!u.dead) { damage(s, u, d.dmg, ev, { t: 'dmg', type: d.kind, src: d.src }); d.turns--; }
    u.dots = u.dots.filter(d => d.turns > 0);
    u.cost = {};
    for (const k of hero(u).skills) if (k.mp) u.cost[k.id] = rollCost(s, u, k);
  }

  function advance(s, ev) {
    s.cur = null;
    for (let guard = 0; guard < 500 && !s.winner; guard++) {
      if (!s.order.length) {
        s.round++;
        s.order = alive(s).sort((a, b) => b.spd - a.spd || (a.id < b.id ? -1 : 1)).map(u => u.id);
        ev.push({ t: 'round', n: s.round });
      }
      const u = U(s, s.order.shift());
      if (!u || u.dead) continue;
      startTurn(s, u, ev);
      checkWin(s, ev);
      if (u.dead || s.winner) continue;
      if (u.dummy) { ev.push({ t: 'wait', u: u.id }); continue; }
      s.cur = u.id;
      return;
    }
  }

  function checkWin(s, ev) {
    if (s.winner) return;
    const a = alive(s, 'A').length, b = alive(s, 'B').length;
    if (!a || !b) { s.winner = a ? 'A' : b ? 'B' : 'draw'; ev.push({ t: 'end', winner: s.winner }); }
  }

  function damage(s, u, amt, ev, info) {
    const ab = Math.min(u.shield, amt);
    u.shield -= ab;
    u.hp = Math.max(0, u.hp - (amt - ab));
    ev.push({ ...info, u: u.id, amt, absorbed: ab, hp: u.hp, shield: u.shield });
    if (u.hp <= 0 && !u.dead) kill(s, u, ev);
  }

  function kill(s, u, ev) {
    const was = guarded(s, u.team);
    Object.assign(u, { dead: true, hp: 0, shield: 0, shieldT: 0, dots: [], buffs: [], taunt: 0, stealth: 0 });
    ev.push({ t: 'death', u: u.id });
    if (s.training && u.dummy) { u.dead = false; u.hp = u.maxHp; ev.push({ t: 'revive', u: u.id, hp: u.hp }); }
    regroup(s, u.team, ev, was);
  }

  // Ai được chọn làm mục tiêu: Tàng hình → Tanker/Warrior chỉ với tới tiền tuyến khi địch còn người che → Khiêu khích
  function legal(s, sk, u = U(s, s.cur)) {
    if (sk.target === 'ally') return alive(s, u.team).map(x => x.id);
    if (sk.target === 'allyAny') return s.units.filter(x => x.team === u.team).map(x => x.id);
    if (sk.target !== 'enemy') return null;
    let c = alive(s, foe(u.team));
    const vis = c.filter(x => !x.stealth);
    if (vis.length) c = vis;
    if (cls(u).line === 'guard' && guarded(s, foe(u.team))) c = c.filter(x => x.row === 'front');
    const t = c.filter(x => x.taunt);
    return (t.length ? t : c).map(x => x.id);
  }

  function check(s, id) {
    const u = U(s, s.cur), sk = u && skillOf(u, id);
    if (!sk || s.winner) return { ok: false, why: 'Không khả dụng' };
    if (u.cd[id] > 0) return { ok: false, why: `Hồi chiêu ${u.cd[id]}` };
    const c = u.cost[id];
    if (c && u.mp < c.v) return { ok: false, why: `Thiếu MP (${u.mp}/${c.v})` };
    const l = legal(s, sk, u);
    if (l && !l.length) return { ok: false, why: 'Không có mục tiêu' };
    return { ok: true };
  }

  // Che chắn hàng sau: còn Tanker/Warrior ở tiền tuyến thì hàng sau nhận 70% sát thương, 90% nếu kẻ đánh là Assassin
  const cover = (s, u, t) => {
    if (t.row !== 'back' || !guarded(s, t.team)) return 1;
    if (u.cls === 'assassin') return R.backGuardAssassin;
    return mods(u).noPenaltyIfPoisoned && t.dots.some(d => d.kind === 'poison') ? 1 : R.backGuard;
  };

  // Công thức sát thương thuần chỉ số. roll = undefined → trả kỳ vọng (dùng cho AI & dự đoán trên nút)
  function calc(s, u, t, fx, o = {}) {
    const g = mods(u), magic = fx.type === 'magic';
    let dmg = (magic ? u.mag : u.atk) * buffMul(u, 'atk') * fx.p * (o.mult || 1);
    const critC = fx.critIfBack && t.row === 'back' ? 1 : u.crit;
    const crit = o.roll == null ? null : o.roll < critC;
    dmg *= crit == null ? 1 + critC * (u.critDmg - 1) : crit ? u.critDmg : 1;
    const armor = magic ? 0 : Math.round(t.armor * buffMul(t, 'armor') * (1 - u.pen));
    const mit = magic ? 100 / (100 + t.res) : 100 / (100 + armor);
    const pen = cover(s, u, t);
    let bonus = (g.dmgMult || 1) * (o.low && g.lowRollBonus ? 1 + g.lowRollBonus : 1);
    if (u.cls === 'assassin' && t.row === 'back')
      bonus *= 1 - Math.max(0, ...alive(s, t.team).filter(x => x.row === 'back').map(x => mods(x).guardBackVsAssassin || 0));
    return { amt: Math.max(1, Math.round(dmg * mit * pen * bonus)), crit, armor, mit, pen, bonus };
  }

  function hit(c, t, fx, mult) {
    const { s, u, ev } = c, r = calc(s, u, t, fx, { mult, low: c.low, roll: rand(s) });
    damage(s, t, r.amt, ev, { t: 'dmg', src: u.id, skill: c.sk.id, type: fx.type, crit: r.crit, armor: r.armor, mit: r.mit, pen: r.pen, bonus: r.bonus, mult });
    c.dealt += r.amt;
    if (fx.lifesteal) heal(c, u, Math.round(r.amt * fx.lifesteal));
    if (mods(u).dmgToShield) addShield(c, u, Math.round(r.amt * mods(u).dmgToShield));
    if (t.thorns && cls(u).melee && fx.type === 'phys' && !u.dead) damage(s, u, Math.round(r.amt * t.thorns), ev, { t: 'dmg', src: t.id, type: 'thorns' });
  }
  function heal(c, t, amt) {
    if (t.dead || amt <= 0) return;
    t.hp = Math.min(t.maxHp, t.hp + amt);
    c.ev.push({ t: 'heal', src: c.u.id, u: t.id, amt, hp: t.hp });
  }
  function addShield(c, t, amt) {
    if (t.dead || amt <= 0) return;
    t.shield += amt;
    t.shieldT = R.shieldTurns;
    c.ev.push({ t: 'shield', src: c.u.id, u: t.id, amt, shield: t.shield });
  }
  function addDot(c, t, fx, mult) {
    if (t.dead) return;
    t.dots = t.dots.filter(d => d.kind !== fx.kind).concat({ kind: fx.kind, dmg: Math.round(t.maxHp * fx.pct * mult), turns: fx.turns, src: c.u.id });
    c.ev.push({ t: 'status', u: t.id, what: fx.kind, turns: fx.turns });
  }

  function targets(c, to) {
    const { s, u, tgt } = c;
    if (to === 'self') return [u];
    if (to === 'target') return [tgt];
    if (to === 'allies') return alive(s, u.team);
    if (to === 'enemies') return alive(s, foe(u.team));
    const row = alive(s, tgt.team).filter(x => x.row === tgt.row);
    return to === 'row' ? row : row.filter(x => x !== tgt);
  }
  const DEF_TO = { enemy: 'target', ally: 'target', allyAny: 'target', self: 'self', enemies: 'enemies', random: 'random' };

  function apply(c, fx) {
    const { s, u, sk, ev } = c, g = mods(u);
    let to = fx.to || DEF_TO[sk.target], mult = 1;
    if (to === 'target' && splits(u, sk) && (fx.t === 'dmg' || fx.t === 'dot')) [to, mult] = ['row', g.split];
    const pickRandom = () => { const p = alive(s, foe(u.team)); return p.length ? [p[Math.floor(rand(s) * p.length)]] : []; };
    const list = to === 'random' ? null : targets(c, to);
    switch (fx.t) {
      case 'dmg':
        for (let h = 0; h < (fx.hits || 1); h++) for (const t of list || pickRandom()) if (!t.dead && !u.dead) hit(c, t, fx, mult);
        break;
      case 'dot':
        for (const t of list) {
          addDot(c, t, fx, mult);
          if (g.dotSpread) for (const o of alive(s, t.team).filter(x => x !== t && x.row === t.row)) addDot(c, o, fx, mult * g.dotSpread);
        }
        break;
      case 'heal': {
        const amt = Math.round(fx.fromDmg ? c.dealt * fx.fromDmg : u.mag * fx.p * buffMul(u, 'atk'));
        for (const t of list) heal(c, t, amt);
        break;
      }
      case 'shield': for (const t of list) addShield(c, t, Math.round(u.maxHp * fx.pctHp)); break;
      case 'taunt': case 'stealth':
        for (const t of list) if (!t.dead) { t[fx.t] = Math.max(t[fx.t], fx.turns); ev.push({ t: 'status', u: t.id, what: fx.t, turns: fx.turns }); }
        break;
      case 'buff':
        for (const t of list) if (!t.dead) { t.buffs.push({ stat: fx.stat, amt: fx.amt, turns: fx.turns }); ev.push({ t: 'status', u: t.id, what: fx.stat, amt: fx.amt, turns: fx.turns }); }
        break;
      case 'mp':
        for (const t of list) if (!t.dead) { t.mp = Math.min(R.mpMax, t.mp + fx.amt); ev.push({ t: 'mp', u: t.id, amt: fx.amt, mp: t.mp }); }
        break;
      case 'cleanse':
        for (const t of list) if (t.dots.length || t.buffs.some(b => b.amt < 0)) { t.dots = []; t.buffs = t.buffs.filter(b => b.amt > 0); ev.push({ t: 'status', u: t.id, what: 'cleanse' }); }
        break;
      case 'revive':
        for (const t of list) if (t.dead) {
          const was = guarded(s, t.team);
          t.dead = false; t.hp = Math.round(t.maxHp * fx.pct); ev.push({ t: 'revive', u: t.id, hp: t.hp });
          regroup(s, t.team, ev, was);
        }
        break;
      case 'selfHp': {
        const amt = Math.min(u.hp - 1, Math.round(u.hp * fx.pct));
        u.hp -= amt;
        ev.push({ t: 'dmg', type: 'cost', src: u.id, u: u.id, amt, absorbed: 0, hp: u.hp, shield: u.shield });
        break;
      }
    }
  }

  // Cửa vào duy nhất làm đổi state. Kiểm tra đầy đủ vì action có thể đến từ người chơi khác (PvP).
  function act(s, a) {
    const u = U(s, s.cur);
    if (!u || s.winner) throw Error('Không có nhân vật đang tới lượt');
    const sk = skillOf(u, a.skill), ck = check(s, a.skill);
    if (!ck.ok) throw Error(ck.why);
    const l = legal(s, sk, u);
    if (l && !l.includes(a.target)) throw Error('Mục tiêu không hợp lệ');
    const ev = [], c = u.cost[sk.id], tgt = l ? U(s, a.target) : null;
    s.actions.push({ skill: sk.id, target: tgt ? tgt.id : null });
    if (c) u.mp -= c.v;
    if (sk.cd) u.cd[sk.id] = sk.cd + 1;
    ev.push({ t: 'cast', u: u.id, skill: sk.id, kind: sk.kind, target: tgt && tgt.id, cost: c ? c.v : 0, low: c ? c.low : false, mp: u.mp });
    const ctx = { s, u, sk, tgt, ev, dealt: 0, low: c && c.low };
    for (const fx of sk.fx) apply(ctx, fx);
    if (sk.kind === 'basic' && !u.dead) { u.mp = Math.min(R.mpMax, u.mp + R.mpBasic); ev.push({ t: 'mp', u: u.id, amt: R.mpBasic, mp: u.mp }); }
    checkWin(s, ev);
    advance(s, ev);
    return ev;
  }

  // Ước lượng sát thương của chiêu lên 1 mục tiêu (kỳ vọng, chưa tính chí mạng ngẫu nhiên)
  function estimate(s, u, sk, t) {
    return sk.fx.filter(f => f.t === 'dmg' && !f.to).reduce((a, f) => a + calc(s, u, t, f, { low: u.cost[sk.id]?.low, mult: splits(u, sk) ? mods(u).split : 1 }).amt * (f.hits || 1), 0);
  }

  // AI đơn giản cho PvE / tự động: chiêu cuối khi sẵn, chiêu khi rẻ hoặc dư MP, còn lại đánh thường tích MP
  function ai(s) {
    const u = U(s, s.cur), usable = hero(u).skills.filter(k => check(s, k.id).ok);
    const allies = s.units.filter(x => x.team === u.team), hurt = allies.filter(x => !x.dead && x.hp < x.maxHp * 0.55);
    const pick = sk => {
      const l = legal(s, sk, u);
      if (!l) return { skill: sk.id, target: null };
      const T = l.map(id => U(s, id)), score = sk.target === 'enemy'
        ? t => estimate(s, u, sk, t) / (t.hp + t.shield) + (estimate(s, u, sk, t) >= t.hp + t.shield ? 9 : 0)
        : t => (t.dead ? 99 : 0) + (sk.fx.some(f => f.t === 'heal') ? 1 - t.hp / t.maxHp : 0) + (1 - t.mp / R.mpMax) * 0.3;
      return { skill: sk.id, target: T.reduce((a, b) => (score(b) > score(a) ? b : a)).id };
    };
    const ult = usable.find(k => k.kind === 'ult'), sk = usable.find(k => k.kind === 'skill');
    const support = k => k.fx.some(f => f.t === 'heal' || f.t === 'revive') && !k.fx.some(f => f.t === 'dmg');
    if (ult && (!support(ult) || hurt.length || allies.some(x => x.dead))) return pick(ult);
    if (sk && (support(sk) ? hurt.length || u.cost[sk.id].low : u.cost[sk.id].low || u.mp >= 60)) return pick(sk);
    return pick(usable.find(k => k.kind === 'basic'));
  }

  return { create, start, check, legal, act, ai, calc, estimate, guarded, skillOf, unit: U, rules: R };
}

if (typeof module === 'object') module.exports = Engine;
