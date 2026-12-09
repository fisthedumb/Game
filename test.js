// node test.js — kiểm tra luật lõi + vòng khắc chế (mô phỏng đấu tay đôi AI vs AI trên nhiều seed)
const assert = require('assert');
const D = require('./data.js'), E = require('./engine.js')(D);

const battle = (A, B, seed = 1, training = false) => { const s = E.create({ seed, A, B, training }); E.start(s); return s; };
const F = (hero, gear) => ({ hero, row: 'front', gear }), Bk = (hero, gear) => ({ hero, row: 'back', gear });

// 1. Chọn mục tiêu theo lớp + đôn hàng
{
  const s = battle([F('crimson')], [F('knight'), Bk('bloodfire')]);
  s.cur = 'A0'; // ép tới lượt Warrior
  assert.deepStrictEqual(E.legal(s, E.skillOf(s.units[0], 'cleave')), ['B0'], 'Warrior chỉ được đánh Frontier');
  s.units[1].hp = 1; s.units[1].armor = 0; s.units[1].thorns = 0;
  E.act(s, { skill: 'cleave', target: 'B0' });
  assert.ok(s.units[1].dead);
  assert.strictEqual(E.effRow(s, s.units[2]), 'front', 'Back bị đôn lên khi Frontier trống');
}
// 2. Phạt xuyên tuyến: Archer −30% vào Back, Assassin 100%
{
  const s = battle([F('ranger'), F('twinblade')], [F('knight'), Bk('bloodfire')]);
  const [ar, as, , mg] = s.units, fx = { type: 'phys', p: 1 };
  assert.strictEqual(E.calc(s, ar, mg, fx).pen, 0.7);
  assert.strictEqual(E.calc(s, as, mg, fx).pen, 1);
  assert.ok(E.legal(s, E.skillOf(as, 'slash'), as).includes('B1'), 'Assassin chọn được Back');
}
// 3. 0 Frontier ngay từ đầu → mọi người đều là Frontier
{
  const s = battle([F('crimson')], [Bk('ranger'), Bk('bloodfire')]);
  assert.deepStrictEqual(E.legal(s, E.skillOf(s.units[0], 'cleave'), s.units[0]).sort(), ['B0', 'B1']);
}
// 4. Khóa kép chiêu cuối + roll MP nằm trong khoảng + trang bị Mana
{
  const s = battle([F('crimson', 'stable_ring')], [F('knight')]);
  const u = s.units.find(x => x.id === s.cur);
  assert.strictEqual(u.cost.combo.v, 20, 'Nhẫn Ổn Định khóa Min');
  assert.ok(!E.check(s, 'dive').ok, 'Ult còn hồi chiêu');
  u.cd.dive = 0; u.mp = 10;
  assert.ok(/Thiếu MP/.test(E.check(s, 'dive').why), 'Hồi xong nhưng thiếu MP vẫn khóa');
  for (let seed = 1; seed < 200; seed++) {
    const t = battle([F('ranger', 'chaos_dice')], [F('knight')], seed), c = t.units[0].cost.venom;
    assert.ok(c.v >= 10 && c.v <= 49 && c.lo === 10 && c.hi === 49, 'Xúc Xắc nới biên độ 20–35 → 10–49');
  }
}
// 5. Tất định: cùng seed + cùng action → cùng state (nền tảng đồng bộ PvP)
{
  const team = [F('knight'), F('crimson'), Bk('ranger'), Bk('bloodfire'), Bk('saintess'), Bk('twinblade')];
  const run = () => { const s = battle(team, team, 42); while (!s.winner && s.round < 60) E.act(s, E.ai(s)); return s; };
  const a = run(), b = run();
  assert.strictEqual(JSON.stringify(a), JSON.stringify(b));
  const c = battle(team, team, 42);
  for (const x of a.actions) E.act(c, x);
  assert.strictEqual(JSON.stringify(c), JSON.stringify(a), 'Phát lại danh sách action ra đúng state');
  assert.throws(() => E.act(battle(team, team, 1), { skill: 'dive', target: 'B0' }), 'Action sai bị từ chối');
}
// 6. Sàn đấu tập: hình rơm không hành động, chết là dựng lại
{
  const s = battle([F('twinblade')], ['tanker', 'warrior', 'assassin', 'archer', 'mage', 'support'].map(c => F('dummy_' + c)), 3, true);
  for (let i = 0; i < 30; i++) E.act(s, E.ai(s));
  assert.ok(!s.winner && s.units.every(u => !u.dead));
}
// 7. Vòng khắc chế thuần chỉ số: Tanker > Warrior > Assassin > Archer/Mage > Tanker
{
  const duel = (a, b, seed) => { const s = battle([F(a)], [F(b)], seed); while (!s.winner && s.round < 80) E.act(s, E.ai(s)); return s.winner; };
  const rate = (a, b) => { let w = 0, n = 0; for (let seed = 1; seed <= 40; seed++) { w += duel(a, b, seed) === 'A'; w += duel(b, a, seed) === 'B'; n += 2; } return w / n; };
  const wheel = [['knight', 'crimson'], ['crimson', 'twinblade'], ['twinblade', 'ranger'], ['twinblade', 'bloodfire'], ['ranger', 'knight'], ['bloodfire', 'knight']];
  for (const [a, b] of wheel) {
    const r = rate(a, b);
    console.log(`${D.heroes[a].short.padEnd(10)} > ${D.heroes[b].short.padEnd(10)} thắng ${(r * 100).toFixed(0)}%`);
    assert.ok(r >= 0.65, `${a} phải khắc ${b}`);
  }
}
// 8. Đội hình lệch "Full Sát Thủ" phải thua đội hình cân bằng
{
  const bal = [F('knight'), F('crimson'), Bk('ranger'), Bk('bloodfire'), Bk('saintess'), Bk('twinblade')], fa = Array(6).fill(F('twinblade'));
  let w = 0;
  for (let seed = 1; seed <= 30; seed++) for (const [A, B, me] of [[bal, fa, 'A'], [fa, bal, 'B']]) {
    const s = battle(A, B, seed);
    while (!s.winner && s.round < 80) E.act(s, E.ai(s));
    w += s.winner === me;
  }
  console.log(`Cân bằng  > Full Sát Thủ thắng ${(w / 60 * 100).toFixed(0)}%`);
  assert.ok(w / 60 >= 0.7);
}
console.log('OK — mọi kiểm tra đều qua');
