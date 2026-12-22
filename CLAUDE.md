# Ghi chú cho Claude — đọc trước khi làm việc

## Dự án
RPG chiến thuật theo lượt, pixel art 2D, **Godot 4.8 + GDScript**, renderer Compatibility. Project nằm ở `game/`. Bản prototype web nằm ở `prototype/web/`, dùng làm tham chiếu luật chiến đấu.
Thiết kế: `docs/GDD.md`, `docs/TECH.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md` (bảng quyết định D1–D14 và trạng thái từng phase). Cách cài đặt trên máy người dùng: `docs/SETUP.md`.

## Người dùng
- Luôn trả lời bằng **tiếng Việt**.
- Người mới làm game; biết lập trình cơ bản; dùng Windows 10, card Intel Iris Xe, VS Code.
- Muốn **học và hiểu**: giải thích quyết định kỹ thuật, không chỉ đưa code. Làm theo phase, chỉ sang phase sau khi DoD đã được kiểm tra.
- Quy tắc từ bản yêu cầu (phần XI):
  - phân tích trước khi code;
  - không đổi API, tên file hay cấu trúc dữ liệu mà không giải thích;
  - luôn ghi đường dẫn file;
  - không bịa API — kiểm chứng bằng cách chạy thật;
  - sửa lỗi tận gốc.
- Hình vẽ: người dùng đã **chê** kiểu vẽ bằng thuật toán và kiểu "remaster" (EPX, đổ bóng). Muốn giữ nguyên điểm ảnh gốc của Tiny RPG, chỉ phóng ×2. Gói Tiny RPG đã mua (được dùng thương mại) nhưng **không được commit lên repo công khai**. Thư mục `remaster/` bị git bỏ qua.

## Kiểm chứng (bắt buộc trước khi giao code)
- Tải Godot 4.8 vào thư mục scratch (cần người dùng cho phép tải và chạy file):
  `https://github.com/godotengine/godot/releases/download/4.8-stable/Godot_v4.8-stable_linux.x86_64.zip`
- Chạy test:
  - `godot --headless --path game --import` (bắt buộc trước, nếu không Godot không biết các `class_name`)
  - `godot --headless --path game -s res://tests/run_tests.gd` → phải ra `N kiểm tra · OK`
- Chạy có đồ họa: `xvfb-run -a godot --path <bản sao của game> --rendering-driver opengl3 -s res://flow.gd`. Chụp màn hình bằng `root.get_texture().get_image().save_png(...)`.
- Nạp dữ liệu bằng `ResourceLoader.list_directory()`, không dùng `DirAccess.get_files_at`: trong bản `.pck`, hàm sau trả về `*.tres.remap` (đã kiểm chứng).
- Bản prototype: `cd prototype/web && node test.js`.
- `JSON.parse_string` trả mọi số thành float.
- RNG mulberry32 viết bằng GDScript khớp với bản JS (dùng cho test golden ở Phase 3).

## Trạng thái (2026-12-22)
- **Phase 0:** xong. Còn D6 (cơ chế Warrior) phải quyết trước Phase 4, D9 (chuyển repo sang riêng tư) làm trước Phase 8.
- **Phase 1:** phần của Claude đã xong và đã kiểm thử. Người dùng đã xong C, D, E (2026-12-22: F5 chạy, test `12 kiểm tra · OK`, `.exe` chạy; repo trên máy họ ở `D:\Base\Game`, Godot ở `D:\Base\`). **Đang chờ** phần F — bài màn Cài đặt (làm xong thì test ra `15 kiểm tra · OK`). Khi người dùng push, phải `git pull` trước rồi review bài.
- **Tiếp theo — Phase 2:** các file định nghĩa Resource trong `src/defs/`, autoload `DB` quét `content/` bằng `list_directory`, chuyển 6 hero từ `prototype/web/data.js` thành `.tres` (có test so từng con số). Người dùng tự tạo hero thứ 7 trong Inspector.

## Git
- Nhánh duy nhất, cũng là nhánh mặc định: `claude/keen-hopper-2m8i2d`.
- Commit nhỏ, nội dung tiếng Việt dạng `<khu vực>: <việc đã làm>`.
- Test phải xanh trước khi commit.
