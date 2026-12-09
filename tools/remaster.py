#!/usr/bin/env python3
"""Remaster sprite pixel art: phóng ×2 giữ nét (EPX), mài viền về 1px, thêm khối sáng tối, làm lại vệt chém.

    python3 tools/remaster.py <thư mục ra> <a.aseprite> [b.aseprite ...]

Mỗi nhân vật ra <tên>.aseprite (lớp shadow/body/fx, tag, slice điểm neo) để sửa tay tiếp,
cộng một chars.js nhúng sẵn tấm sprite (thân, vệt chém, bóng) cho studio.html (chạy được cả qua file://).
Nguồn là .aseprite 32-bit có các lớp tên shadow, body, fx (như gói Tiny RPG Character Asset Pack).
"""
import sys, os, struct, zlib, json, base64, io
import numpy as np
from PIL import Image

S = 2  # hệ số phóng

# ── đọc / ghi .aseprite (chỉ phần cần: lớp thường, cel ảnh/liên kết, tag) ──
def read_ase(path):
    d = open(path, 'rb').read()
    nf, W, H, depth = struct.unpack_from('<HHHH', d, 6)
    assert depth == 32, 'cần file RGBA 32-bit'
    pos, layers, tags, raw = 128, [], [], []
    for _ in range(nf):
        size, _, old, ms = struct.unpack_from('<IHHH', d, pos)
        n, p, cels = struct.unpack_from('<I', d, pos + 12)[0] or old, pos + 16, {}
        for _ in range(n):
            csz, ct = struct.unpack_from('<IH', d, p); b = p + 6
            if ct == 0x2004:
                ln = struct.unpack_from('<H', d, b + 16)[0]; layers.append(d[b + 18:b + 18 + ln].decode())
            elif ct == 0x2005:
                li, x, y, _, kind = struct.unpack_from('<HhhBH', d, b)
                if kind == 1: cels[li] = ('link', struct.unpack_from('<H', d, b + 16)[0])
                elif kind in (0, 2):
                    w, h = struct.unpack_from('<HH', d, b + 16); px = d[b + 20:p + csz]
                    cels[li] = (x, y, np.frombuffer(zlib.decompress(px) if kind == 2 else px, np.uint8).reshape(h, w, 4))
            elif ct == 0x2018:
                q = b + 10
                for _ in range(struct.unpack_from('<H', d, b)[0]):
                    a, z = struct.unpack_from('<HH', d, q); q += 17
                    ln = struct.unpack_from('<H', d, q)[0]; tags.append((d[q + 2:q + 2 + ln].decode(), a, z)); q += 2 + ln
            p += csz
        raw.append((ms, cels)); pos += size
    frames = []
    for ms, cels in raw:
        img = {}
        for li, name in enumerate(layers):
            c, a = cels.get(li), np.zeros((H, W, 4), np.uint8)
            while c and c[0] == 'link': c = raw[c[1]][1].get(li)
            if c:
                x, y, px = c; h, w = px.shape[:2]
                ys, xs = slice(max(0, y), min(H, y + h)), slice(max(0, x), min(W, x + w))
                a[ys, xs] = px[ys.start - y:ys.stop - y, xs.start - x:xs.stop - x]
            img[name] = a
        frames.append([ms, img])
    return W, H, tags, frames

def write_ase(path, W, H, names, frames, tags, pivot):
    u16, i16, u32, i32 = (lambda v: struct.pack('<H', v)), (lambda v: struct.pack('<h', v)), (lambda v: struct.pack('<I', v)), (lambda v: struct.pack('<i', v))
    st = lambda s: u16(len(s.encode())) + s.encode()
    chunk = lambda t, b: u32(len(b) + 6) + u16(t) + b
    out = []
    for fi, (ms, img) in enumerate(frames):
        ch = []
        if fi == 0:
            ch += [chunk(0x2004, u16(3) + u16(0) * 5 + b'\xff' + bytes(3) + st(n)) for n in names]
            ch.append(chunk(0x2018, u16(len(tags)) + bytes(8) + b''.join(u16(a) + u16(z) + bytes(1) + u16(0) + bytes(10) + st(n) for n, a, z in tags)))
            ch.append(chunk(0x2022, u32(1) + u32(2) + u32(0) + st('goc') + u32(0) + i32(0) + i32(0) + u32(W) + u32(H) + i32(pivot[0]) + i32(pivot[1])))
        for li, n in enumerate(names):
            a = img[n]; ys, xs = np.nonzero(a[..., 3])
            if not len(ys): continue
            y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            ch.append(chunk(0x2005, u16(li) + i16(x0) + i16(y0) + b'\xff' + u16(2) + i16(0) + bytes(5) + u16(x1 - x0) + u16(y1 - y0) + zlib.compress(np.ascontiguousarray(a[y0:y1, x0:x1]).tobytes())))
        body = b''.join(ch)
        out.append(u32(len(body) + 16) + u16(0xF1FA) + u16(min(len(ch), 0xFFFF)) + u16(ms) + bytes(2) + u32(len(ch)) + body)
    body = b''.join(out)
    head = u32(len(body) + 128) + u16(0xA5E0) + u16(len(frames)) + u16(W) + u16(H) + u16(32) + u32(1) + u16(100) + u32(0) * 2 + bytes(4) + u16(0) + b'\x01\x01' + i16(0) * 2 + u16(16) * 2 + bytes(84)
    open(path, 'wb').write(head + body)

# ── màu: tối/sáng theo OKLab, bóng ngả tím lạnh, sáng ngả vàng ấm ──
def oklab(c):
    r, g, b = [((v / 255) ** 2.2) for v in c[:3]]
    l, m, s = [(x) ** (1 / 3) for x in (0.4122 * r + 0.5363 * g + 0.0514 * b, 0.2119 * r + 0.6807 * g + 0.1074 * b, 0.0883 * r + 0.2817 * g + 0.6300 * b)]
    return 0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s
def rgb(L, a, b):
    l, m, s = [(x) ** 3 for x in (L + 0.3963 * a + 0.2158 * b, L - 0.1056 * a - 0.0639 * b, L - 0.0895 * a - 1.2915 * b)]
    v = (4.0767 * l - 3.3077 * m + 0.2310 * s, -1.2684 * l + 2.6098 * m - 0.3413 * s, -0.0042 * l - 0.7034 * m + 1.7076 * s)
    return tuple(int(round(255 * min(1, max(0, x)) ** (1 / 2.2))) for x in v)
TONE = {}
def tone(c, k):  # k: +1 sáng, -1 tối
    key = (c, k)
    if key not in TONE:
        L, a, b = oklab(c)
        TONE[key] = rgb(min(0.97, L + 0.075), a * 0.9 + 0.004, b * 0.9 + 0.018) if k > 0 else rgb(max(0.05, L - 0.07), a + 0.008, b - 0.022)
    return TONE[key]

# ── xử lý ảnh trên mảng uint32 (mỗi điểm ảnh một số) ──
u32 = lambda a: np.ascontiguousarray(a).view(np.uint32)[..., 0]
rgba = lambda c: c.view(np.uint8).reshape(c.shape + (4,))
def nb(m, dy, dx, fill=0):  # nb(m,dy,dx)[y,x] = m[y+dy, x+dx]
    p = np.pad(m, 1, constant_values=fill); h, w = m.shape
    return p[1 + dy:1 + dy + h, 1 + dx:1 + dx + w]
D4 = [(-1, 0), (1, 0), (0, -1), (0, 1)]

def epx(c):  # Scale2x: phóng ×2, giữ bảng màu, làm tròn đường chéo
    A, B, C, D = nb(c, -1, 0), nb(c, 0, 1), nb(c, 0, -1), nb(c, 1, 0)
    o = np.empty((c.shape[0] * 2, c.shape[1] * 2), np.uint32)
    o[0::2, 0::2] = np.where((C == A) & (C != D) & (A != B), A, c)
    o[0::2, 1::2] = np.where((A == B) & (A != C) & (B != D), B, c)
    o[1::2, 0::2] = np.where((D == C) & (D != B) & (C != A), C, c)
    o[1::2, 1::2] = np.where((B == D) & (B != A) & (D != C), D, c)
    return o

def is_line(c):  # nét viền: gần đen tuyền
    v = rgba(c); return (v[..., 3] > 0) & (v[..., :3].max(-1) < 24)

def thin(c):  # viền dày 2px sau khi phóng → 1px: viền ngoài giữ mép sát nền trong suốt, nét trong giữ phía dưới/phải
    T, K = rgba(c)[..., 3] == 0, is_line(c)
    inn = ~T & ~K
    outer = K & np.any([nb(T, dy, dx, 1) for dy, dx in D4], 0)
    res, done = c.copy(), np.zeros_like(K)
    for dy, dx in D4:
        m = K & ~outer & ~done & nb(outer, dy, dx) & nb(inn, -dy, -dx)
        res[m] = nb(c, -dy, -dx)[m]; done |= m
    for dy, dx in [(-1, 0), (0, -1)]:
        m = K & ~outer & ~done & nb(inn, dy, dx) & nb(K, -dy, -dx)
        res[m] = nb(c, dy, dx)[m]; done |= m
    return res

def shade(c):
    """Thêm chi tiết ở độ phân giải mới, giữ nguyên tông gốc của từng mảng:
    - viền sáng 1px ở mép trên-trái mỗi mảng màu (ánh sáng từ trên-trái), tối 1px ở mép dưới-phải;
    - thép (xám, sáng) bắt điểm lấp lánh ở góc trên-trái;
    - nét trong giữa hai bộ phận lấy màu tối của chính bộ phận (selout) thay vì đen tuyền."""
    v = rgba(c); T, K = v[..., 3] == 0, is_line(c); H, W = c.shape
    lab = {int(col): np.array(oklab(tuple(int(t) for t in np.array([col], np.uint32).view(np.uint8)))) for col in np.unique(c[~T & ~K])}
    fill = ~T & ~K
    hard = lambda dy, dx: nb(T | K, dy, dx, 1)                      # láng giềng là viền/nền
    top, left, bot, right = hard(-1, 0), hard(0, -1), hard(1, 0), hard(0, 1)
    out = v.copy()
    for y, x in zip(*np.nonzero(fill)):
        col = int(c[y, x]); L, a, b = lab[col]
        if L < 0.22: continue
        if (top[y, x] or left[y, x]) and not (bot[y, x] or right[y, x]):
            steel = np.hypot(a, b) < 0.05 and L > 0.6
            out[y, x, :3] = (246, 251, 255) if steel and top[y, x] and left[y, x] else rgb(min(0.97, L + 0.11), a * 0.85 + 0.004, b * 0.85 + 0.02)
        elif (bot[y, x] or right[y, x]) and not (top[y, x] or left[y, x]):
            out[y, x, :3] = rgb(max(0.08, L - 0.1), a + 0.01, b - 0.03)
    inner = K & ~np.any([nb(T, dy, dx, 1) for dy, dx in D4], 0)
    for y, x in zip(*np.nonzero(inner)):
        for dy, dx in [(-1, 0), (0, -1), (1, 0), (0, 1)]:
            yy, xx = y + dy, x + dx
            if 0 <= yy < H and 0 <= xx < W and fill[yy, xx] and lab[int(c[yy, xx])][0] > 0.35:
                out[y, x, :3] = rgb(*(lab[int(c[yy, xx])] * [0.45, 1.1, 1.1] + [0, 0.01, -0.03])); break
    return u32(out)

# màu vệt chém theo nhân vật: (mép, giữa, lõi, quầng mờ); mặc định thép xanh băng
FX_TINT = {'default': ((92, 156, 230), (196, 236, 255), (255, 255, 250), (120, 190, 255)),
           'Demon_A': ((206, 70, 30), (255, 190, 90), (255, 248, 214), (255, 130, 50)),
           'Blood Monster_A': ((150, 22, 52), (255, 116, 138), (255, 236, 240), (220, 40, 80))}
def fx_pass(c, tint):  # vệt chém nhiều tông: lõi sáng → giữa → mép đậm, ngoài cùng quầng sáng mờ
    v = rgba(c).copy(); T = v[..., 3] == 0
    ring = lambda m: m & np.any([nb(~m, dy, dx, 1) for dy, dx in D4], 0)
    e0 = ring(~T); e1 = ring(~T & ~e0)
    glow = T & np.any([nb(~T, dy, dx) for dy, dx in D4 + [(-1, -1), (-1, 1), (1, -1), (1, 1)]], 0)
    edge, mid, core, halo = tint
    v[~T] = core + (255,); v[e1] = mid + (255,); v[e0] = edge + (255,); v[glow] = halo + (90,)
    return u32(v)

def remaster(img, tint):
    out = {}
    for n, a in img.items():
        c = epx(u32(np.where(a[..., 3:] > 0, a, 0)))
        out[n] = rgba(fx_pass(c, tint) if n == 'fx' else shade(thin(c)))
    return out

# ── nhịp: lấy đà lâu, khung ra đòn nhanh, dư âm vừa phải ──
def hit_frame(frames, a, z):
    score = [(f[1]['fx'][..., 3] > 0).sum() if 'fx' in f[1] else 0 for f in frames[a:z + 1]]
    if max(score) == 0: score = [np.ptp(np.nonzero(f[1]['body'][..., 3])[1]) for f in frames[a:z + 1]]
    return a + int(np.argmax(score))

def png_b64(a):
    buf = io.BytesIO(); Image.fromarray(a, 'RGBA').save(buf, 'PNG', optimize=True); return base64.b64encode(buf.getvalue()).decode()

def main(out_dir, paths):
    os.makedirs(out_dir, exist_ok=True); chars = {}
    for path in paths:
        name = os.path.splitext(os.path.basename(path))[0]
        W, H, tags, frames = read_ase(path)
        names = [n for n in ('shadow', 'body', 'fx') if n in frames[0][1]]
        # cắt sát vùng có hình của mọi khung (+ lề 3px) rồi mới phóng
        ys, xs = np.nonzero(np.any([np.any([img[n][..., 3] for n in names], 0) for _, img in frames], 0))
        y0, y1, x0, x1 = max(0, ys.min() - 3), min(H, ys.max() + 4), max(0, xs.min() - 3), min(W, xs.max() + 4)
        idle = frames[0][1]['body'][y0:y1, x0:x1, 3]; iy, ix = np.nonzero(idle)
        pivot = [int((ix.min() + ix.max() + 1) / 2) * S, int(iy.max() + 1) * S]
        hits = {}
        for t, a, z in tags:
            if t.lower().startswith('attack'):
                h = hits[t] = hit_frame(frames, a, z)
                for i in range(a, z + 1): frames[i][0] = 110 if i < h - 1 else 70 if i == h - 1 else 55 if i == h else 85 if i == h + 1 else 100
        tint = FX_TINT.get(name, FX_TINT['default'])
        out = [(ms, remaster({n: img[n][y0:y1, x0:x1] for n in names}, tint)) for ms, img in frames]
        w, h = int(x1 - x0) * S, int(y1 - y0) * S
        write_ase(os.path.join(out_dir, name + '.aseprite'), w, h, names, out, tags, pivot)
        cols = max(z - a + 1 for _, a, z in tags)
        sheets = {n: np.zeros((h * len(tags), w * cols, 4), np.uint8) for n in ('body', 'fx')}
        for r, (t, a, z) in enumerate(tags):
            for i in range(a, z + 1):
                for n in sheets:
                    if n in out[i][1]: sheets[n][r * h:(r + 1) * h, (i - a) * w:(i - a + 1) * w] = out[i][1][n]
        chars[name] = {'w': w, 'h': h, 'px': pivot[0], 'py': pivot[1],
                       'tags': {t: {'row': r, 'ms': [out[i][0] for i in range(a, z + 1)], 'hit': int(hits[t] - a) if t in hits else -1} for r, (t, a, z) in enumerate(tags)},
                       **{n: 'data:image/png;base64,' + png_b64(v) for n, v in sheets.items()},
                       'shadow': 'data:image/png;base64,' + png_b64(out[0][1].get('shadow', np.zeros((h, w, 4), np.uint8)))}  # bóng giống nhau mọi khung
        print(f'{name}: {len(frames)} khung {w}×{h}, neo {pivot}, tag ' + ' '.join(f'{t}[{z - a + 1}]' for t, a, z in tags))
    js = os.path.join(out_dir, 'chars.js')
    open(js, 'w').write('// Sinh bởi tools/remaster.py — đừng sửa tay\nconst CHARS = ' + json.dumps(chars) + ';\nif (typeof module === "object") module.exports = CHARS;\n')
    print(js, os.path.getsize(js), 'byte')

def selftest():  # python3 tools/remaster.py --test : ghi/đọc .aseprite khứ hồi, EPX giữ bảng màu, viền dày 2px mài còn 1px
    import tempfile
    a = np.zeros((6, 6, 4), np.uint8); a[1:5, 1:5] = (0, 0, 0, 255); a[2:4, 2:4] = (200, 60, 60, 255)
    e = epx(u32(a)); assert e.shape == (12, 12) and set(np.unique(e)) <= set(np.unique(u32(a)))
    K0, K = is_line(e), is_line(thin(e)); assert K0[5:7, 3].all() and (K[5:7, 2] & ~K[5:7, 3]).all()  # giữa cạnh trái: 2px → 1px
    f = os.path.join(tempfile.mkdtemp(), 't.aseprite'); write_ase(f, 6, 6, ['body'], [(100, {'body': a})], [('Idle', 0, 0)], [3, 5])
    W, H, tags, fr = read_ase(f); assert (W, H, tags, fr[0][0]) == (6, 6, [('Idle', 0, 0)], 100) and (fr[0][1]['body'] == a).all()
    print('ok')

if __name__ == '__main__':
    if sys.argv[1:] == ['--test']: sys.exit(selftest())
    if len(sys.argv) < 3: sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2:])
