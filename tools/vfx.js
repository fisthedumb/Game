// node tools/vfx.js <thư mục gói PVFX Foundry> → vfx.js (sprite-sheet + khung nhúng sẵn, chạy được cả qua file://)
// Chỉ lấy sprite-sheet.png và manifest.json, phần gói PVFX Foundry dành CC0 (xem vfx-LICENSE.txt).
const fs = require('fs'), path = require('path');
const root = process.argv[2];
if (!root) { console.error('Cách dùng: node tools/vfx.js <thư mục pvfx>'); process.exit(1); }
const PICK = ['impacts/hit-spark', 'impacts/crit-hit', 'impacts/ground-slam', 'impacts/metal-clang', 'impacts/punch-hit', 'impacts/shockwave-ring',
  'impacts/death-poof', 'holy/resurrect', 'movement/air-dash-burst@holy', 'movement/footstep-puff', 'smoke/landing-dust', 'smoke/dust-puff',
  'projectiles/arrow-flight', 'projectiles/arrow-impact']; // tên@biến-thể-màu
const out = {};
for (const id of PICK) {
  const [eff, variant] = id.split('@'), dir = path.join(root, 'effects', eff, ...(variant ? ['variants', variant] : []), 'strict', 'grid');
  const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  out[id] = {
    w: m.source_size[0], h: m.source_size[1], px: m.pivot[0], py: m.pivot[1], loop: m.loop_mode !== 'none',
    frames: m.frames.map(f => [f.sheet.x, f.sheet.y, Math.round(f.duration.numerator_ms / f.duration.denominator)]),
    src: 'data:image/png;base64,' + fs.readFileSync(path.join(dir, 'sprite-sheet.png')).toString('base64'),
  };
}
const file = path.join(__dirname, '..', 'vfx.js');
fs.writeFileSync(file, `// Hiệu ứng từ PVFX Foundry 1.3 (CC0 1.0, bậc "strict"), sinh bởi tools/vfx.js — đừng sửa tay\nconst VFX = ${JSON.stringify(out)};\nif (typeof module === 'object') module.exports = VFX;\n`);
fs.copyFileSync(path.join(root, 'LICENSE.txt'), path.join(__dirname, '..', 'vfx-LICENSE.txt'));
console.log(file, Object.keys(out).length, 'hiệu ứng,', fs.statSync(file).size, 'byte');
