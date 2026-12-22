# Lời Thề Tiền Tuyến

RPG chiến thuật theo lượt, pixel art 2D, làm bằng **Godot 4.8**.

Thiết kế: [GDD](docs/GDD.md) · [Tech Stack](docs/TECH.md) · [Kiến trúc](docs/ARCHITECTURE.md) · [Roadmap](docs/ROADMAP.md) · [Cài đặt trên máy bạn](docs/SETUP.md). Đang ở **Phase 1**.

## Chạy game

1. Cài [Godot 4.8](https://godotengine.org/download), bản **Standard** (không phải .NET).
2. Trong Project Manager chọn **Import**, rồi chọn file `game/project.godot`.
3. Nhấn **F5**.

## Chạy test

Lệnh chạy từ thư mục gốc repo. Trên Windows, thay `godot` bằng đường dẫn tới file `Godot_v4.8-stable_win64_console.exe`.

Lần đầu, hoặc sau khi thêm `class_name` mới, cần import trước:

```bash
godot --headless --path game --import
```

Chạy test:

```bash
godot --headless --path game -s res://tests/run_tests.gd
```

Kết quả `OK` với mã thoát 0 là đạt. Có lỗi thì từng dòng `✗` cho biết chỗ hỏng, và mã thoát là 1.

## Xuất bản Windows

Trong editor:
1. Vào **Editor → Manage Export Templates → Download and Install** (chỉ cần làm một lần).
2. Vào **Project → Export → Windows Desktop → Export Project**.

File xuất ra nằm ở `build/LoiTheTienTuyen.exe`. Thư mục `build/` không được đưa lên repo.

## Thư mục

| Đường dẫn | Nội dung |
|---|---|
| `game/` | Project Godot. Cấu trúc theo [ARCHITECTURE §6](docs/ARCHITECTURE.md#6-cấu-trúc-thư-mục) |
| `docs/` | Thiết kế, kiến trúc, roadmap |
| `prototype/web/` | Bản prototype bằng HTML/JS, dùng làm tham chiếu luật chiến đấu khi chuyển sang Godot |

### Prototype web (`prototype/web/`)

- **Chơi:** mở `index.html` trong trình duyệt.
- **Kiểm tra luật và cân bằng:** chạy `node test.js` trong thư mục đó.

| File | Vai trò |
|---|---|
| `data.js` | Hero, chiêu, trang bị đột biến |
| `engine.js` | Lõi trận đấu, thuần logic, tất định theo seed |
| `game.js` | Phần hiển thị canvas 480×270, phát lại sự kiện từ engine |
| `test.js` | Kiểm tra luật tiền tuyến, chọn mục tiêu, Mana, tính tất định, cân bằng |
| `studio.html` | Xưởng hoạt họa. Cần `remaster/chars.js`, sinh từ gói nhân vật của bạn bằng `tools/remaster.py`; thư mục này không lên repo vì giấy phép gói gốc chưa xác minh |
| `vfx.js` | Hiệu ứng PVFX Foundry 1.3 (CC0, xem `vfx-LICENSE.txt`) |
