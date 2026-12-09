# Lời Thề Tiền Tuyến — prototype chiến thuật theo lượt (pixel art)

Mở `index.html` trong trình duyệt là chơi được (không cần build, không thư viện). Kiểm tra luật & cân bằng: `node test.js`.

| File | Vai trò |
|---|---|
| `data.js` | `HeroConfig` / `SkillConfig` (`mp:[min,max]`, `cd`, `target`, `fx`) / `MutatedGearConfig`. Thêm hero, chiêu, trang bị ở đây. |
| `engine.js` | Lõi trận đấu thuần logic, tất định theo seed: state JSON + danh sách action là đủ để đồng bộ PvP. |
| `game.js` | Renderer canvas 480×270 + giao diện; chỉ phát lại sự kiện engine trả về. |
| `test.js` | Luật chọn mục tiêu, đôn hàng, khóa kép chiêu cuối, roll Mana, tất định, vòng khắc chế (mô phỏng đấu tay đôi). |

Chế độ: PvE, PvP 2 người cùng máy, Sàn Đấu Tập (hình rơm 6 class). Công cụ: tốc độ 1/0.5/0.25×, tạm dừng / bước 1 khung (Space / `.`), hitbox, máy tự đánh, xem 8 trạng thái hoạt họa, nhật ký sát thương có công thức.
