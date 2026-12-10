// data.js — Toàn bộ HeroConfig / SkillConfig / MutatedGearConfig. Thêm hero, chiêu, trang bị ở đây; engine không cần sửa.
// Hiệu ứng chiêu (fx): dmg {type phys|magic, p, hits, to, critIfBack, lifesteal} · dot {kind, pct, turns} · heal {p | fromDmg}
//   shield {pctHp} · taunt/stealth {turns} · buff {stat atk|armor, amt (âm = debuff), turns} · mp {amt} · cleanse (giải Độc/Chảy máu + debuff) · revive {pct} · selfHp {pct}
// fx.to: target (mặc định) · self · allies · enemies · row · rowOthers · random
const GAME_DATA = {
  // frontSlots: số chỗ ở tiền tuyến · backGuard: hàng sau chỉ nhận 70% sát thương khi tiền tuyến còn Tanker/Warrior (90% nếu bị Assassin đánh)
  rules: { mpMax: 100, mpStart: 30, mpTurn: 10, mpBasic: 20, frontSlots: 3, backGuard: 0.7, backGuardAssassin: 0.9, shieldTurns: 2 },

  // line: guard = luôn đứng tiền tuyến và che hàng sau (chỉ đánh được tiền tuyến khi địch còn người che)
  //       front = đứng tiền tuyến sau guard, không che · back = hàng sau
  classes: {
    tanker:   { name: 'Tanker',   line: 'guard', melee: true, role: 'Giữ tiền tuyến: máu & giáp cực dày, phản đòn cận chiến, khiêu khích' },
    warrior:  { name: 'Warrior',  line: 'guard', melee: true, role: 'Lai Tanker và Assassin: khá bền, sát thương khá; cũng giữ tiền tuyến' },
    assassin: { name: 'Assassin', line: 'front', melee: true, role: 'Chí mạng cực đại, 0% xuyên giáp; đánh được hàng sau' },
    archer:   { name: 'Archer',   line: 'back', role: 'Xuyên giáp cao + Độc theo % máu, chuyên trị Tanker' },
    mage:     { name: 'Mage',     line: 'back', role: 'Phép bỏ qua giáp vật lý, chuyên gây hiệu ứng xấu: phá giáp, suy yếu' },
    support:  { name: 'Healer',   line: 'back', role: 'Hồi máu, giải hiệu ứng xấu, ban buff, bơm Mana, hồi sinh' },
  },

  heroes: {
    knight: {
      name: 'Hiệp Sĩ Khiên Thép', short: 'Khiên Thép', cls: 'tanker',
      stats: { hp: 1650, atk: 80, mag: 0, armor: 170, res: 15, pen: 0, crit: 0.05, critDmg: 1.5, spd: 80, thorns: 0.6 },
      skills: [
        { id: 'bash', name: 'Chùy Đập', kind: 'basic', target: 'enemy', fx: [{ t: 'dmg', type: 'phys', p: 1 }] },
        { id: 'taunt', name: 'Khiêu Khích', kind: 'skill', mp: [20, 35], cd: 2, target: 'self',
          desc: 'Ép địch đánh đơn thể vào mình 1 vòng, +40% giáp 2 lượt.',
          fx: [{ t: 'taunt', turns: 1 }, { t: 'buff', stat: 'armor', amt: 0.4, turns: 2 }] },
        { id: 'wall', name: 'Tường Thành Thép', kind: 'ult', mp: [45, 60], cd: 4, startCd: 2, target: 'self',
          desc: 'Cả đội nhận khiên 10% máu tối đa của Hiệp Sĩ, khiêu khích 2 vòng.',
          fx: [{ t: 'shield', pctHp: 0.1, to: 'allies' }, { t: 'taunt', turns: 2 }] },
      ],
    },
    crimson: {
      name: 'Chiến Binh Đại Kiếm Đỏ Thẫm', short: 'Đại Kiếm', cls: 'warrior',
      stats: { hp: 1200, atk: 125, mag: 0, armor: 100, res: 30, pen: 0.15, crit: 0.15, critDmg: 1.6, spd: 95 },
      skills: [
        { id: 'cleave', name: 'Chém Ngang', kind: 'basic', target: 'enemy', fx: [{ t: 'dmg', type: 'phys', p: 1 }] },
        { id: 'combo', name: 'Liên Trảm', kind: 'skill', mp: [20, 35], cd: 1, target: 'enemy',
          desc: '3 nhát × 55% công.', fx: [{ t: 'dmg', type: 'phys', p: 0.55, hits: 3 }] },
        { id: 'dive', name: 'Giáng Kiếm', kind: 'ult', mp: [50, 70], cd: 3, startCd: 2, target: 'enemy',
          desc: 'Nhảy giáng 170% + sóng địa chấn 45% cả hàng. Đánh đổi hệ số lấy khiên 10% máu & +30% giáp.',
          fx: [{ t: 'dmg', type: 'phys', p: 1.7 }, { t: 'dmg', type: 'phys', p: 0.45, to: 'rowOthers' },
               { t: 'shield', pctHp: 0.1, to: 'self' }, { t: 'buff', stat: 'armor', amt: 0.3, turns: 2, to: 'self' }] },
      ],
    },
    twinblade: {
      name: 'Sát Thủ Song Đoản Kiếm', short: 'Song Đao', cls: 'assassin',
      stats: { hp: 720, atk: 155, mag: 0, armor: 25, res: 20, pen: 0, crit: 0.35, critDmg: 1.8, spd: 125 },
      skills: [
        { id: 'slash', name: 'Song Đao', kind: 'basic', target: 'enemy', fx: [{ t: 'dmg', type: 'phys', p: 0.55, hits: 2 }] },
        { id: 'backstab', name: 'Đâm Lén', kind: 'skill', mp: [25, 40], cd: 2, target: 'enemy',
          desc: '160% công; chí mạng 100% nếu mục tiêu đang ở Back.', fx: [{ t: 'dmg', type: 'phys', p: 1.6, critIfBack: true }] },
        { id: 'shadow', name: 'Ảnh Phân Thân', kind: 'ult', mp: [50, 70], cd: 4, startCd: 2, target: 'random',
          desc: '5 phân thân chém ngẫu nhiên × 55%, rồi tàng hình 1 vòng.',
          fx: [{ t: 'dmg', type: 'phys', p: 0.55, hits: 5 }, { t: 'stealth', turns: 1, to: 'self' }] },
      ],
    },
    ranger: {
      name: 'Xạ Thủ Kiểm Lâm', short: 'Kiểm Lâm', cls: 'archer',
      stats: { hp: 860, atk: 120, mag: 0, armor: 40, res: 25, pen: 0.6, crit: 0.2, critDmg: 1.6, spd: 105 },
      skills: [
        { id: 'shot', name: 'Tên Xuyên Giáp', kind: 'basic', target: 'enemy', fx: [{ t: 'dmg', type: 'phys', p: 1 }] },
        { id: 'venom', name: 'Tên Độc', kind: 'skill', mp: [20, 35], cd: 1, target: 'enemy',
          desc: '90% công + Độc 8% máu tối đa/lượt trong 3 lượt.',
          fx: [{ t: 'dmg', type: 'phys', p: 0.9 }, { t: 'dot', kind: 'poison', pct: 0.08, turns: 3 }] },
        { id: 'rain', name: 'Mưa Tên', kind: 'ult', mp: [50, 70], cd: 3, startCd: 2, target: 'enemies',
          desc: '65% công lên toàn bộ địch + Chảy máu 4%/lượt trong 2 lượt.',
          fx: [{ t: 'dmg', type: 'phys', p: 0.65 }, { t: 'dot', kind: 'bleed', pct: 0.04, turns: 2 }] },
      ],
    },
    bloodfire: {
      name: 'Huyết Hỏa Pháp Sư', short: 'Huyết Hỏa', cls: 'mage',
      stats: { hp: 820, atk: 40, mag: 140, armor: 35, res: 35, pen: 0, crit: 0.1, critDmg: 1.5, spd: 100 },
      skills: [
        { id: 'ember', name: 'Huyết Cầu', kind: 'basic', target: 'enemy', fx: [{ t: 'dmg', type: 'magic', p: 0.9 }] },
        { id: 'curse', name: 'Huyết Chú Phá Giáp', kind: 'skill', mp: [25, 40], cd: 1, target: 'enemy',
          desc: '125% phép, hút 25% thành máu; Phá Giáp −35% giáp 2 lượt.',
          fx: [{ t: 'dmg', type: 'magic', p: 1.25, lifesteal: 0.25 }, { t: 'buff', stat: 'armor', amt: -0.35, turns: 2 }] },
        { id: 'meteor', name: 'Thiên Thạch Huyết', kind: 'ult', mp: [55, 75], cd: 3, startCd: 2, target: 'enemies',
          desc: 'Hiến 15% máu hiện tại: 100% phép toàn địch, Suy Yếu −25% công 2 lượt.',
          fx: [{ t: 'selfHp', pct: 0.15 }, { t: 'dmg', type: 'magic', p: 1 }, { t: 'buff', stat: 'atk', amt: -0.25, turns: 2 }] },
      ],
    },
    saintess: {
      name: 'Thánh Nữ Quang Minh', short: 'Thánh Nữ', cls: 'support',
      stats: { hp: 820, atk: 50, mag: 95, armor: 35, res: 45, pen: 0, crit: 0.05, critDmg: 1.5, spd: 110 },
      skills: [
        { id: 'ray', name: 'Tia Sáng', kind: 'basic', target: 'enemy', fx: [{ t: 'dmg', type: 'magic', p: 0.7 }] },
        { id: 'grace', name: 'Thánh Ân', kind: 'skill', mp: [20, 35], cd: 1, target: 'ally',
          desc: 'Hồi 150% phép, giải mọi hiệu ứng xấu, bơm 30 MP.',
          fx: [{ t: 'heal', p: 1.5 }, { t: 'cleanse' }, { t: 'mp', amt: 30 }] },
        { id: 'dawn', name: 'Phục Sinh Quang Minh', kind: 'ult', mp: [60, 80], cd: 4, startCd: 2, target: 'allyAny',
          desc: 'Hồi sinh đồng minh (40% máu); cả đội hồi 80% phép, được giải hiệu ứng xấu, +20% công 2 lượt.',
          fx: [{ t: 'revive', pct: 0.4 }, { t: 'heal', p: 0.8, to: 'allies' }, { t: 'cleanse', to: 'allies' }, { t: 'buff', stat: 'atk', amt: 0.2, turns: 2, to: 'allies' }] },
      ],
    },
  },

  // Trang bị đột biến: chỉ là cờ/hệ số mà engine đọc ở đúng điểm (roll MP, tính sát thương, gắn DoT...).
  gear: {
    stable_ring:  { name: 'Nhẫn Ổn Định', desc: 'Chi phí MP luôn khóa ở mức Min.', mods: { costMode: 'min' } },
    chaos_dice:   { name: 'Xúc Xắc Hỗn Mang', desc: 'Biên độ MP nới ×0.5–×1.4; roll trúng 1/3 thấp: +35% sát thương.', mods: { costWiden: [0.5, 1.4], lowRollBonus: 0.35 } },
    venom_quiver: { name: 'Ống Tên Độc Tố', desc: 'Bỏ qua che chắn hàng sau khi đánh mục tiêu đang trúng Độc.', mods: { noPenaltyIfPoisoned: true } },
    rear_bulwark: { name: 'Giáp Hộ Vệ Hậu Tuyến', desc: 'Khi đứng hàng sau: đồng minh hàng sau nhận ít hơn 30% sát thương từ Assassin.', mods: { guardBackVsAssassin: 0.3 } },
    blood_core:   { name: 'Lõi Chuyển Hóa', desc: '30% sát thương gây ra thành Lá chắn; đổi lại −15% sát thương.', mods: { dmgToShield: 0.3, dmgMult: 0.85 } },
    plague_bloom: { name: 'Dịch Hạch Lan', desc: 'Độc/Chảy máu lây 50% sang đồng đội cùng hàng của mục tiêu.', mods: { dotSpread: 0.5 } },
    split_sigil:  { name: 'Ấn Phân Tán', desc: 'Chiêu đơn thể (không phải đánh thường) đánh cả hàng mục tiêu × 60%; +10 MP.', mods: { split: 0.6, splitMp: 10 } },
  },
};

// Hình rơm Sàn Đấu Tập: mang chỉ số phòng thủ của hero cùng class, không hành động, chết là dựng lại.
for (const [id, h] of Object.entries(GAME_DATA.heroes))
  GAME_DATA.heroes['dummy_' + h.cls] = { name: 'Hình Rơm ' + GAME_DATA.classes[h.cls].name, short: 'Rơm ' + GAME_DATA.classes[h.cls].name,
    cls: h.cls, dummy: true, sprite: 'dummy', stats: { ...h.stats, thorns: 0 }, skills: [] };

if (typeof module === 'object') module.exports = GAME_DATA;
