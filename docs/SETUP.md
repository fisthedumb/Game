# Cài đặt trên máy bạn (Windows 10) — các bước của Phase 1

Làm lần lượt từ A tới F. Mỗi phần có một dòng **Kết quả đúng**: kiểm tra xong mới sang phần sau. Nếu kẹt ở bước nào, chụp màn hình hoặc dán nguyên dòng lỗi cho Claude.

## A. Cài Git (một lần duy nhất)

VS Code cần Git để tải code từ GitHub về và đẩy code lên.

1. Vào **git-scm.com/download/win**, tải bản cài 64-bit.
2. Chạy file cài, cứ nhấn **Next** với các lựa chọn mặc định cho tới khi xong.
3. Nếu VS Code đang mở, tắt hẳn rồi mở lại để nó nhận Git.
4. Trong VS Code, mở cửa sổ dòng lệnh bằng **Ctrl + `** (phím ` nằm dưới Esc). Gõ hai lệnh sau, thay phần trong ngoặc kép bằng tên và email GitHub của bạn:

```bash
git config --global user.name "Tên của bạn"
```

```bash
git config --global user.email "email-github-cua-ban@example.com"
```

**Kết quả đúng:** gõ `git --version` thì thấy `git version 2.xx...`.

## B. Tải code về máy bằng VS Code

1. Tạo một thư mục **không dấu, không khoảng trắng**, ví dụ `C:\Projects`. Đường dẫn có dấu tiếng Việt dễ làm hỏng công cụ dòng lệnh.
2. Trong VS Code, nhấn **Ctrl + Shift + P**, gõ `Git: Clone`, nhấn Enter.
3. Dán `https://github.com/fisthedumb/Game.git`, nhấn Enter.
4. Chọn `C:\Projects`. Code được tải về `C:\Projects\Game`.
5. VS Code hỏi có mở thư mục vừa tải không: chọn **Open**. Nếu hỏi có tin tưởng tác giả không: chọn **Yes, I trust the authors**.

**Kết quả đúng:** khung Explorer bên trái có `docs`, `game`, `prototype`, `README.md`. Góc dưới bên trái ghi nhánh `claude/keen-hopper-2m8i2d`.

## C. Mở và chạy game bằng Godot 4.8

1. Vào **godotengine.org/download/windows**, tải **Godot Engine — Standard** (không lấy bản .NET).
2. Giải nén vào thư mục không dấu, ví dụ `C:\Tools\Godot`. Godot không cần cài. Có hai file:
   - `Godot_v4.8-stable_win64.exe`: mở editor.
   - `Godot_v4.8-stable_win64_console.exe`: chạy test ở phần D.
3. Mở `Godot_v4.8-stable_win64.exe`. Nếu Windows hiện cảnh báo SmartScreen: **More info → Run anyway**.
4. Trong Project Manager chọn **Import**, tìm tới `C:\Projects\Game\game\project.godot`, nhấn Import (hoặc Import & Edit).
   - Chọn file trong thư mục con `game`, không phải thư mục gốc `Game`.
   - Không thấy thư mục `game` (chỉ thấy `art`, `tools`, các file zip Tiny RPG…) nghĩa là bạn đang mở thư mục tài nguyên của bạn, không phải repo. Làm phần B trước, rồi gõ thẳng đường dẫn repo vào ô **Path**, ví dụ `C:/Projects/Game/game`, nhấn Enter. Đừng chọn file `.zip`: Godot sẽ tưởng đó là một project nén.
   - Lần đầu, Godot chạy thanh tiến trình import vài giây.
5. Nhấn **F5** (hoặc nút ▶ góc trên bên phải).

**Kết quả đúng:**
- Màn hình hiện dần từ đen sang màn "Lời Thề Tiền Tuyến", chữ đủ dấu.
- **Bắt đầu** → màn "Doanh Trại". **Về màn tiêu đề** → quay lại. **Thoát** → game tắt.

## D. Chạy test

1. Trong VS Code mở cửa sổ dòng lệnh (**Ctrl + `**). Nó dùng PowerShell và đứng sẵn ở `C:\Projects\Game`.
2. Lần đầu (và mỗi khi có `class_name` mới), chạy import:

```bash
& "C:\Tools\Godot\Godot_v4.8-stable_win64_console.exe" --headless --path game --import
```

3. Chạy test:

```bash
& "C:\Tools\Godot\Godot_v4.8-stable_win64_console.exe" --headless --path game -s res://tests/run_tests.gd
```

Dấu `&` là cú pháp PowerShell để chạy file có đường dẫn trong ngoặc kép.

**Kết quả đúng:** dòng cuối là `12 kiểm tra · OK`.

## E. Xuất file .exe

1. Trong Godot: **Editor → Manage Export Templates...** → **Download and Install**. Gói khá nặng, chờ vài phút.
2. **Project → Export...**. Bên trái đã có sẵn mục **Windows Desktop**.
3. Nhấn **Export Project...**:
   - bỏ dấu tích **Export With Debug**;
   - giữ tên `LoiTheTienTuyen.exe` trong thư mục `build`, nhấn **Save**;
   - cảnh báo về icon hoặc rcedit thì bỏ qua (icon làm ở Phase 12).
4. Mở `C:\Projects\Game\build\LoiTheTienTuyen.exe`. SmartScreen cảnh báo thì **More info → Run anyway** (file chưa ký số, bình thường).

**Kết quả đúng:** game chạy giống lúc nhấn F5. Thư mục `build` không được đưa lên GitHub.

## F. Bài tự làm: màn Cài đặt tạm (không bắt buộc — Claude đã làm sẵn)

Mục tiêu: màn Tiêu đề có nút **Cài đặt** dẫn sang màn mới; màn đó có nút **Quay lại**.

**Tạo thư mục:** trong khung **FileSystem** (góc dưới bên trái Godot), chuột phải vào `res://scenes/screens` → **Create New → Folder...** → đặt tên `settings`.

**Tạo scene:**
1. **Scene → New Scene**, chọn **User Interface**: Godot tạo node `Control`. Nhấp đúp để đổi tên thành `Settings`.
2. Trên thanh công cụ phía trên khung hình, nút **Anchor preset** → **Full Rect**.
3. Chọn `Settings`, **Ctrl + A**, thêm `CenterContainer`, đặt **Full Rect**.
4. Chọn `CenterContainer`, **Ctrl + A**, thêm `VBoxContainer`.
5. Trong `VBoxContainer` thêm một `Label`, ô **Text** (khung Inspector bên phải) gõ `Cài đặt`.
6. Trong `VBoxContainer` thêm một `Button`, đổi tên thành `Back`, ô **Text** gõ `Quay lại`.
7. **Ctrl + S**, lưu vào `res://scenes/screens/settings/` với tên **`settings.tscn`**. Tên file phải trùng tên thư mục, vì `Game.goto` tìm màn theo quy ước `<tên>/<tên>.tscn`.

**Gắn script:** chuột phải vào `Settings` → **Attach Script** → đường dẫn `res://scenes/screens/settings/settings.gd` → **Create**.

**Nối nút với code:**
1. Chọn nút `Back`, mở thẻ **Node** (cạnh thẻ Inspector), mục **Signals**.
2. Nhấp đúp `pressed()`, chọn node `Settings`, giữ tên hàm `_on_back_pressed`, nhấn **Connect**.
3. Sửa thân hàm Godot vừa thêm:

```gdscript
func _on_back_pressed() -> void:
	Game.goto(&"title")
```

**Thêm nút trên màn Tiêu đề:**
1. Mở `res://scenes/screens/title/title.tscn`.
2. Chọn node `Menu` (trong `Center`), thêm `Button`, đổi tên `Settings`, **Text** gõ `Cài đặt`. Kéo nó vào giữa Bắt đầu và Thoát nếu muốn.
3. Nối `pressed()` của nút này vào node `Title`, hàm `_on_settings_pressed`:

```gdscript
func _on_settings_pressed() -> void:
	Game.goto(&"settings")
```

4. **Ctrl + S**.

**Kiểm tra:** F5 → Tiêu đề → **Cài đặt** → **Quay lại**. Rồi chạy lại lệnh test ở phần D.

**Kết quả đúng:** `15 kiểm tra · OK`. Quên nối nút thì test báo dạng `✗ settings: nút 'Back' chưa nối signal pressed`.

**Đẩy bài lên GitHub:**
1. VS Code: **Ctrl + Shift + G** mở Source Control. Sẽ thấy thư mục `settings`, `title.tscn`, `title.gd` và vài file `.uid` do Godot tạo — commit cả các file này.
2. Gõ nội dung `ui: màn Cài đặt tạm`, nhấn **Commit** (hỏi stage toàn bộ thì chọn **Yes**).
3. Nhấn **Sync Changes**. Lần đầu, trình duyệt mở ra để bạn đăng nhập GitHub.

**Thói quen:** trước mỗi lần làm việc, nhấn **Sync Changes** một lần để lấy về những gì Claude đã đẩy lên.

## Aseprite Wizard (bước 9 trong ROADMAP)

Cần Aseprite (trả phí ~20 USD). Đã dời sang Phase 8, lúc chọn công cụ vẽ.

---

**Phase 1 xong khi** C, D, E, F đều đạt "Kết quả đúng".
