# Lời Thề Tiền Tuyến — prototype chiến thuật theo lượt (pixel art)

**Thiết kế game hoàn chỉnh (Godot 4):** [GDD](docs/GDD.md) · [Tech Stack](docs/TECH.md) · [Kiến trúc](docs/ARCHITECTURE.md) · [Roadmap](docs/ROADMAP.md). Bản web dưới đây là prototype dùng làm tham chiếu luật.

Mở `index.html` trong trình duyệt là chơi được (không cần build, không thư viện). Kiểm tra luật & cân bằng: `node test.js`.

| File | Vai trò |
|---|---|
| `data.js` | `HeroConfig` / `SkillConfig` (`mp:[min,max]`, `cd`, `target`, `fx`) / `MutatedGearConfig`. Thêm hero, chiêu, trang bị ở đây. |
| `engine.js` | Lõi trận đấu thuần logic, tất định theo seed: state JSON + danh sách action là đủ để đồng bộ PvP. |
| `game.js` | Renderer canvas 480×270 + giao diện; chỉ phát lại sự kiện engine trả về. |
| `test.js` | Luật chọn mục tiêu, đôn hàng, khóa kép chiêu cuối, roll Mana, tất định, vòng khắc chế (mô phỏng đấu tay đôi). |
| `studio.html` | Xưởng hoạt họa: đấu trường thử đòn (khựng khung, rung màn, thanh máu, gục/hồi sinh), bàn xem từng khung, tấm sprite. Đọc `remaster/chars.js`. |
| `tools/remaster.py` | Phóng ×2 sprite từ file `.aseprite` (lớp shadow/body/fx), giữ nguyên từng điểm ảnh gốc; chỉnh nhịp đòn (lấy đà lâu, ra đòn nhanh). `python3 tools/remaster.py remaster A.aseprite B.aseprite …` → `remaster/<tên>.aseprite` + `remaster/chars.js`. Thư mục `remaster/` không lên repo (giấy phép gói gốc). |
| `vfx.js` | Hiệu ứng PVFX Foundry 1.3 (CC0, xem `vfx-LICENSE.txt`). Sinh lại: `node tools/vfx.js <thư mục gói>`. |

Chế độ: PvE, PvP 2 người cùng máy, Sàn Đấu Tập (hình rơm 6 class). Công cụ: tốc độ 1/0.5/0.25×, tạm dừng / bước 1 khung (Space / `.`), hitbox, máy tự đánh, xem 8 trạng thái hoạt họa, nhật ký sát thương có công thức.
