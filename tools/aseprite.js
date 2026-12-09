// node tools/aseprite.js → art/crimson.aseprite (mỗi bộ phận một lớp, tag cho 8 trạng thái, slice "goc" có pivot)
// Định dạng: https://github.com/aseprite/aseprite/blob/main/docs/ase-file-specs.md
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ART = require('../art.js');
const W = 96, H = 80, PIVOT = [40, 72];
const NAMES = { drop: 'Kiếm rơi', cape: 'Áo choàng', swordB: 'Kiếm (sau)', armB: 'Tay sau', legB: 'Chân sau', legF: 'Chân trước',
  torso: 'Thân giáp', head: 'Đầu', smearU: 'Vệt chém (dưới kiếm)', swordF: 'Kiếm (trước)', armF: 'Tay trước', smearT: 'Vệt chém (trên cùng)' };

const w16 = v => { const b = Buffer.alloc(2); b.writeUInt16LE(v); return b; };
const i16 = v => { const b = Buffer.alloc(2); b.writeInt16LE(v); return b; };
const w32 = v => { const b = Buffer.alloc(4); b.writeUInt32LE(v); return b; };
const i32 = v => { const b = Buffer.alloc(4); b.writeInt32LE(v); return b; };
const str = s => { const b = Buffer.from(s, 'utf8'); return Buffer.concat([w16(b.length), b]); };
const zero = n => Buffer.alloc(n);
const chunk = (type, data) => Buffer.concat([w32(data.length + 6), w16(type), data]);

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const pal = [...new Set(Object.values(ART.PAL))];

const frames = [], tags = [], B = ART.build();
for (const s of ART.STATES) {
  const n = B.anims[s].length;
  tags.push([s, frames.length, frames.length + n - 1]);
  for (let i = 0; i < n; i++) frames.push({ ms: B.anims[s][i].ms, cels: ART.cels(s, i) });
}

const out = frames.map((f, fi) => {
  const ch = [];
  if (fi === 0) {
    ch.push(chunk(0x2019, Buffer.concat([w32(pal.length), w32(0), w32(pal.length - 1), zero(8),
      ...pal.map(c => Buffer.concat([w16(0), Buffer.from([...hex(c), 255])]))])));
    for (const id of ART.LAYERS) ch.push(chunk(0x2004, Buffer.concat([w16(3), w16(0), w16(0), w16(0), w16(0), w16(0), Buffer.from([255]), zero(3), str(NAMES[id])])));
    ch.push(chunk(0x2018, Buffer.concat([w16(tags.length), zero(8),
      ...tags.map(([name, from, to]) => Buffer.concat([w16(from), w16(to), Buffer.from([0]), w16(0), zero(6), Buffer.from([0, 0, 0, 0]), str(name)]))])));
    ch.push(chunk(0x2022, Buffer.concat([w32(1), w32(2), w32(0), str('goc'), w32(0), i32(0), i32(0), w32(W), w32(H), i32(PIVOT[0]), i32(PIVOT[1])])));
  }
  for (const [id, px] of f.cels) {
    let x0 = W, y0 = H, x1 = -1, y1 = -1; // cắt sát vùng có điểm ảnh
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) continue;
    const w = x1 - x0 + 1, h = y1 - y0 + 1, raw = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) raw.set(px.subarray(((y0 + y) * W + x0) * 4, ((y0 + y) * W + x1 + 1) * 4), y * w * 4);
    ch.push(chunk(0x2005, Buffer.concat([w16(ART.LAYERS.indexOf(id)), i16(x0), i16(y0), Buffer.from([255]), w16(2), i16(0), zero(5), w16(w), w16(h), zlib.deflateSync(raw)])));
  }
  const body = Buffer.concat(ch);
  return Buffer.concat([w32(body.length + 16), w16(0xF1FA), w16(Math.min(ch.length, 0xFFFF)), w16(f.ms), zero(2), w32(ch.length), body]);
});

const body = Buffer.concat(out);
const head = Buffer.concat([w32(body.length + 128), w16(0xA5E0), w16(frames.length), w16(W), w16(H), w16(32), w32(1), w16(100), w32(0), w32(0),
  Buffer.from([0]), zero(3), w16(pal.length), Buffer.from([1, 1]), i16(0), i16(0), w16(16), w16(16), zero(84)]);
const file = path.join(__dirname, '..', 'art', 'crimson.aseprite');
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, Buffer.concat([head, body]));
console.log(`${file}: ${frames.length} khung, ${ART.LAYERS.length} lớp, ${tags.length} tag, ${head.length + body.length} byte`);
