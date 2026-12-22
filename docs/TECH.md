# Bộ công nghệ (Tech Stack) — chốt ở Phase 0

> Đã kiểm tra ngày 2026-12-10.
> - Godot 4.7.2 là bản ổn định mới nhất; 4.8 còn ở bản thử nghiệm (beta). Ngày 2026-12-15 đã chạy thật Godot 4.7.2 không giao diện trong môi trường làm việc: bộ chạy test, đọc JSON, Resource có kiểu, đóng gói `.pck`.
> - Unity Personal miễn phí khi doanh thu cộng vốn huy động dưới 200 000 USD/năm.
> - Gặp con số nào lệch với trang chính thức thì tin trang chính thức và sửa lại file này.

## Tóm tắt

| Việc | Công cụ | Dùng từ phase | Chi phí |
|---|---|---|---|
| Engine | **Godot 4.7.x, bản Standard** (không phải bản .NET), renderer **Compatibility** | 1 | Miễn phí, giấy phép MIT |
| Ngôn ngữ | **GDScript, luôn ghi kiểu dữ liệu** | 1 | — |
| Dữ liệu game | **Resource `.tres`** — tương đương ScriptableObject của Unity | 2 | — |
| File lưu | JSON trong `user://` | 5 (cơ bản), 10 (hoàn thiện) | — |
| Soạn code | Trình soạn thảo có sẵn của Godot; thêm VS Code + extension *godot-tools* khi đã quen | 1 | Miễn phí |
| Gỡ lỗi / đo hiệu năng | Bảng Debugger của Godot: breakpoint, Profiler, Monitors, Visual Profiler | 3 | Có sẵn |
| Kiểm thử | Bộ chạy test tự viết (~40 dòng), chạy không cần giao diện | 1 | — |
| Vẽ pixel và hoạt ảnh | **Aseprite** + plugin **Aseprite Wizard** để nhập thẳng file `.aseprite` vào Godot | 1 (cài), 8 (sản xuất) | Aseprite ~20 USD, mua một lần; thay thế miễn phí: LibreSprite, Pixelorama |
| Bản đồ | TileMapLayer có sẵn trong Godot (hầu như chỉ cần cho nền) | 8 | Có sẵn |
| Giao diện | Các node Control của Godot + một Theme dùng chung | 2 → 9 | Có sẵn |
| Hiệu ứng hình ảnh | Tấm sprite hiệu ứng (gói PVFX, CC0) + GPUParticles2D + shader nháy trắng | 8 | Miễn phí |
| Hiệu ứng âm thanh | jsfxr (tạo tiếng kiểu retro) + Audacity (cắt, chuẩn hóa) | 8 | Miễn phí |
| Nhạc | BeepBox / LMMS, hoặc nhạc CC0/CC-BY có giấy phép rõ | 8 | Miễn phí |
| Quản lý phiên bản | Git + GitHub; GitHub Desktop nếu bạn thích bấm nút | 0 | Miễn phí |
| Quản lý công việc | GitHub Issues + Projects (bảng Kanban), milestone theo Phase | 1 | Miễn phí |
| Tài liệu thiết kế | Markdown trong `docs/`, lưu chung với code | 0 | — |
| Phát hành | Tính năng Export của Godot (Windows) → itch.io (đẩy file bằng công cụ dòng lệnh `butler`) | 12 | Miễn phí |

Không cần Blender. Game thuần 2D. Chỉ thêm Blender khi thật sự cần dựng sẵn hình 3D để chuyển thành sprite.

---

## 1. Engine

### So sánh

| Tiêu chí | **Godot 4** | Unity 6 | GameMaker | RPG Maker MZ | Web (JS hiện tại) + vỏ desktop |
|---|---|---|---|---|---|
| 2D và pixel art | Rất tốt: hệ tọa độ 2D thật, chế độ phóng theo bội số nguyên, plugin nhập Aseprite | Tốt: có gói 2D, gói nhập Aseprite chính thức | Rất tốt cho 2D | Tốt nhưng gò vào kiểu JRPG có sẵn | Tự làm hết |
| Dựng màn, hoạt ảnh, giao diện | Có đủ trong editor | Có đủ, mạnh nhất | Có | Có, nhưng chỉ cho kiểu game của nó | Không có |
| Hệ sinh thái, tài liệu | Vừa, đang tăng nhanh; tài liệu chính thức tốt | Lớn nhất; nhiều hướng dẫn nhưng nhiều bài đã cũ | Vừa | Plugin nhiều nhưng chất lượng không đều | Rất lớn, nhưng không dành riêng cho game |
| Hiệu năng (với game theo lượt) | Dư | Dư | Dư | Dư | Dư |
| Độ khó cho người mới | Thấp–vừa: ít khái niệm, GDScript giống Python | Vừa–cao: nhiều hệ thống trùng chức năng (UI cũ/mới, Input cũ/mới…) | Thấp | Thấp, nhưng khó khi muốn làm khác mẫu | Vừa |
| Luật riêng (tiền tuyến, Mana co giãn) | Dễ: code tự do | Dễ | Dễ | **Khó**: phải viết plugin JS đè lên hệ thống chiến đấu có sẵn | Đã có |
| Chi phí, giấy phép | MIT, không thu phí kể cả khi thương mại | Miễn phí dưới 200 000 USD/năm, trên mức đó phải mua Pro | Miễn phí khi không thương mại; trả phí khi bán | Trả phí | Miễn phí |
| Dung lượng editor | Nhỏ (một file chạy) | Vài GB | Vừa | Vừa | — |
| **Mình chạy và kiểm thử được trong môi trường làm việc** | **Có**: chạy không cần giao diện (cần bạn cho phép tải file chạy) | Không: mạng chặn tải .NET, editor cần giao diện và tài khoản | Không | Không | Có |

### Lựa chọn chính thức: Godot 4.7, bản Standard, ngôn ngữ GDScript, renderer Compatibility

Lý do, theo thứ tự quan trọng:

1. **Kiểm chứng được.** Mình chạy được Godot không cần giao diện ngay trong môi trường làm việc. Mỗi đoạn code đưa cho bạn đều đã qua test tự động trước. Quy tắc 14 của bạn ("không bịa API") vì vậy được bảo đảm bằng chạy thật, không chỉ bằng đọc tài liệu.
2. **Hợp với 2D pixel art.**
   - Hai thiết lập quan trọng nhất đều có sẵn trong Project Settings: lọc ảnh Nearest (sprite không bị mờ) và phóng theo bội số nguyên.
   - Aseprite Wizard nhập thẳng file `.aseprite`: mỗi tag trong Aseprite thành một hoạt ảnh, thời gian từng khung được giữ nguyên.
3. **Ít khái niệm hơn Unity.**
   - Mọi thứ là Node. Một Scene vừa là màn hình vừa là "prefab".
   - Signal thay cho event. Resource thay cho ScriptableObject.
   - Kinh nghiệm Unity của bạn vẫn dùng được: xem [bảng đối chiếu ở mục 8](#8-từ-điển-unity--godot).
4. **Miễn phí trọn đời, không lo đổi giá.** Giấy phép MIT: game là của bạn, không phí, không giới hạn doanh thu.
5. **Đã có sẵn luật chơi để chuyển sang.** Lõi chiến đấu hiện tại (`engine.js`) thuần logic và chạy tất định. Viết lại sang GDScript là thẳng tay, và kiểm được bằng cách so kết quả với bản JS cũ (gọi là test "golden").

Hai lựa chọn kỹ thuật đi kèm:

- **Vì sao bản Standard chứ không phải .NET/C#?**
  - GDScript gắn chặt với editor: sửa code khi game đang chạy, tự gợi ý, không phải biên dịch.
  - Với game theo lượt, tốc độ không phải vấn đề.
  - Bản .NET không chạy được trong môi trường kiểm thử của mình.
- **Vì sao renderer Compatibility?** Đây là renderer OpenGL 3.3: chạy trên gần như mọi máy, kể cả laptop cũ, và khởi động nhanh. Game 2D không cần Forward+ (Vulkan). Sau này muốn xuất bản web thì cũng phải dùng Compatibility.

**Khi nào xem lại quyết định này:**
- bạn quyết định học Unity vì công việc;
- cần một tính năng chỉ Unity có, hoặc phát hành lên console. Console khó cho cả hai engine.

Nếu đổi, phần thiết kế ([GDD](GDD.md), [ARCHITECTURE](ARCHITECTURE.md)) vẫn giữ nguyên vì không phụ thuộc engine. Chỉ phần code phải viết lại.

## 2. Ngôn ngữ và cách tổ chức code, dữ liệu

- **GDScript có ghi kiểu dữ liệu:** `var hp: int = 0`, `func calc(u: BattleUnit) -> int`. Bật cảnh báo cho biến không ghi kiểu trong Project Settings → Debug → GDScript. Lỗi lộ ra ngay trong editor thay vì lúc đang chơi.
- **Ba loại dữ liệu, tách bạch:**
  1. **Định nghĩa** (không đổi khi chơi): hero, chiêu, quái, vật phẩm, màn. Là file Resource `.tres`, sửa trong Inspector.
  2. **Tiến trình người chơi** (được lưu): hero đã có, cấp, túi đồ, đội hình, màn đã qua. Là object thường, chuyển thành Dictionary rồi lưu JSON.
  3. **Trạng thái trận** (tạm thời): HP hiện tại, buff, hồi chiêu. Sinh ra đầu trận, bỏ đi khi trận kết thúc.
- **Logic tách khỏi hình ảnh:**
  - Code luật chơi kế thừa `RefCounted`, không phải `Node`, nên chạy được không cần scene. Nhờ vậy test được, dùng được cho AI và cho mô phỏng cân bằng.
  - Phần hình ảnh chỉ đọc trạng thái và phát lại danh sách sự kiện mà logic trả về.
  - Chi tiết: [ARCHITECTURE.md](ARCHITECTURE.md).

## 3. IDE, debugger, profiler, kiểm thử

| Công cụ | Dùng khi | Ghi chú |
|---|---|---|
| Trình soạn script của Godot | Từ ngày đầu | Tự gợi ý, xem tài liệu ngay trong editor (Ctrl+Click), đặt breakpoint |
| VS Code + *godot-tools* | Khi muốn công cụ Git và tìm kiếm mạnh hơn | Kết nối vào editor Godot đang mở để có gợi ý code và debug. Rider cũng hỗ trợ GDScript (miễn phí khi không thương mại) |
| Debugger (bảng dưới editor) | Khi có lỗi | Breakpoint, chạy từng bước, xem biến. Thẻ *Remote* xem cây node đang chạy |
| Profiler | Phase 10, hoặc khi giật | Thời gian chạy từng hàm. *Visual Profiler*: thời gian CPU/GPU mỗi khung hình |
| Monitors | Phase 10 | FPS, RAM, số object, **orphan nodes** — node bị bỏ quên không giải phóng, dấu hiệu rò bộ nhớ |
| Bộ chạy test | Mỗi lần sửa logic | `godot --headless --path game -s res://tests/run_tests.gd` (lần đầu chạy `--import` trước). Trả mã lỗi khác 0 khi có test hỏng, nên dùng được với CI |

**Vì sao không dùng thư viện test GUT hay gdUnit4?** Bộ chạy test tự viết khoảng 40 dòng là đủ: test chỉ là các hàm `test_*` gọi `check(điều_kiện, "mô tả")`. Bớt một thứ phải cài và cập nhật theo phiên bản Godot. Khi nào cần giao diện test hoặc mock thì chuyển sang GUT.

## 4. Đồ họa

| Việc | Công cụ | Quy trình |
|---|---|---|
| Hình do AI tạo | Công cụ vẽ AI → Aseprite | Chỉ dùng làm phác thảo hoặc hình gốc, rồi **dọn lại thành pixel art thật** trong Aseprite: lưới điểm ảnh đều, đúng bảng màu chung, không viền mờ khử răng cưa, các khung hoạt ảnh khớp nhau. Đọc điều khoản thương mại của công cụ AI. Steam yêu cầu khai báo nội dung do AI tạo |
| Vẽ nhân vật, hoạt ảnh | Aseprite | Mỗi nhân vật một file `.aseprite`; mỗi hoạt ảnh một **tag** (`idle`, `attack`…); lớp `body`, `fx`, `shadow`. Thời gian từng khung đặt ngay trong Aseprite |
| Đưa vào Godot | Aseprite Wizard | Lưu file trong `game/assets/sprites/...` → Godot tự nhập thành `SpriteFrames` → gắn vào `AnimatedSprite2D`. Plugin chỉ cần lúc làm game; bỏ plugin thì hoạt ảnh đã nhập vẫn chạy |
| Tấm sprite hiệu ứng | Aseprite, hoặc gói CC0 | Nhập PNG → `AnimatedSprite2D`, hoặc `Sprite2D` có `hframes` |
| Hạt (bụi, tia lửa) | GPUParticles2D / CPUParticles2D | Hạt vuông 1–2 px để hợp phong cách pixel |
| Nháy trắng khi trúng đòn, đổi màu | Shader `canvas_item` (vài dòng) | Một shader dùng chung cho mọi nhân vật |
| Nền, tileset | Aseprite → TileMapLayer | Phần lớn là nền tĩnh nhiều lớp; chỉ dùng tileset khi có bản đồ thế giới |
| Giao diện | Aseprite → `NinePatchRect` / `StyleBoxTexture` trong một Theme | Một Theme chung, các màn hình chỉ dùng Theme |
| Bảng màu | lospec.com | Bảng chung lưu ở `assets/palette.png` |

Quy chuẩn kích thước, tên file và giấy phép: [ARCHITECTURE.md §8](ARCHITECTURE.md#8-quy-chuẩn).

## 5. Âm thanh

| Việc | Công cụ |
|---|---|
| Tạo SFX retro | jsfxr (chạy trên trình duyệt), xuất `.wav` |
| Cắt, ghép, chuẩn hóa âm lượng | Audacity: Effect → Loudness Normalization |
| Sáng tác nhạc | BeepBox (trình duyệt, chiptune) hoặc LMMS (phần mềm soạn nhạc miễn phí) |
| Lấy nhạc/SFX có sẵn | Chỉ lấy nguồn ghi rõ giấy phép (CC0 hoặc CC-BY) và ghi tên tác giả vào `CREDITS.md` |

Trong Godot:

- **Định dạng file:** `.ogg` cho nhạc, phát dạng stream, bật `loop`. `.wav` cho SFX ngắn để phát không trễ.
- **Bus âm thanh:** `Master` → `Music`, `SFX`, `UI`. Thanh âm lượng trong Cài đặt chỉnh từng bus.
- **Autoload `Audio`:**
  - `play_music(track, fade)` chuyển nhạc có hòa trộn mượt.
  - `play_sfx(id)` lấy một trong 8 `AudioStreamPlayer` dùng chung, không tạo node mới mỗi lần phát.
  - Biến thể ngẫu nhiên dùng `AudioStreamRandomizer`.

## 6. Quản lý dự án

- **Git:**
  - Nhánh `main` luôn chạy được; mỗi tính năng một nhánh rồi gộp vào khi test qua.
  - Commit nhỏ, mô tả đúng việc đã làm: `combat: thêm hành động Phòng thủ`.
- **Bỏ khỏi Git:** thư mục `.godot/` (bộ nhớ đệm nhập tài nguyên) và `build/`.
- **Phải commit:**
  - file `.import`;
  - file `.uid` (Godot dùng để giữ liên kết giữa các file khi đổi tên);
  - `.gitattributes` (`* text=auto eol=lf`).
- **Git LFS (lưu file lớn riêng):** chưa cần. Pixel art và SFX rất nhẹ. Xem lại khi thư mục `assets/` vượt ~300 MB.
- **Repo đang công khai** nên không được đẩy tài nguyên mua hoặc chưa rõ giấy phép lên. Hai cách xử lý:
  - chuyển repo sang riêng tư;
  - hoặc giữ những tài nguyên đó ở thư mục bị bỏ qua (như `remaster/` hiện nay).
- **GitHub Projects:** một bảng Kanban gồm Backlog → Làm tiếp → Đang làm → Xong.
  - Mỗi Phase là một *milestone*.
  - Nhãn theo hệ thống: `combat`, `ui`, `data`, `art`, `audio`, `save`, `bug`.
- **Tài liệu:** `docs/` (GDD, kiến trúc, roadmap) được sửa cùng commit với code liên quan, nên tài liệu không bị lỗi thời.

## 7. Các công cụ ghép với nhau thế nào

```mermaid
flowchart LR
  GDD[docs/GDD.md] --> ISS[GitHub Issues<br/>theo Phase]
  ISS --> CODE[GDScript trong game/src]
  DATA[Inspector → content/*.tres] --> CODE
  ASE[Aseprite .aseprite] -->|Aseprite Wizard| SF[SpriteFrames] --> SCN[scenes/*.tscn]
  SFXR[jsfxr / BeepBox] --> AUD[Audacity chuẩn hóa] --> OGG[assets/audio] --> SCN
  CODE --> TEST[test headless] -->|xanh| GIT[git commit / push]
  SCN --> RUN[F5 chơi thử] --> GIT
  GIT --> EXP[Export Windows] --> ITCH[itch.io]
```

Một ngày làm việc điển hình:
1. Chọn issue.
2. Đọc phần thiết kế liên quan.
3. Viết hoặc sửa logic, kèm test.
4. Chạy test.
5. Nối vào scene.
6. Nhấn F5 chơi thử.
7. Commit.

## 8. Từ điển Unity → Godot

| Unity | Godot | Ghi chú |
|---|---|---|
| Scene / Prefab | Scene (`.tscn`) | Một khái niệm cho cả hai; scene lồng scene |
| GameObject + Component | Node (mỗi node một chức năng) | Ghép chức năng bằng node con |
| MonoBehaviour | Script `extends Node` | `_ready()` ≈ `Start()`, `_process(delta)` ≈ `Update()` |
| ScriptableObject | Resource (`class_name X extends Resource`, lưu `.tres`) | Cảnh báo: Resource được **dùng chung** — sửa lúc chạy là sửa cho mọi nơi đang dùng nó |
| `[SerializeField]` | `@export` | |
| C# event / UnityEvent | `signal` + `.connect()` / `.emit()` | |
| Singleton + DontDestroyOnLoad | Autoload (Project Settings → Globals) | |
| Coroutine (`yield`) | `await` (signal, Tween, timer) | |
| Animator + AnimationClip | `AnimatedSprite2D` + `SpriteFrames` (sprite), `AnimationPlayer` (mọi thuộc tính) | `AnimationTree` khi cần máy trạng thái hoạt ảnh — game theo lượt hầu như không cần |
| SpriteRenderer | `Sprite2D` / `AnimatedSprite2D` | |
| Canvas + uGUI | Node `Control` + Container + Theme | |
| PlayerPrefs | `ConfigFile` (cài đặt), `FileAccess` + JSON (file lưu) | |
| `Application.persistentDataPath` | `user://` | Project này: `%APPDATA%\LoiTheTienTuyen` trên Windows (đặt bằng `use_custom_user_dir` để đường dẫn không có dấu tiếng Việt) |
| Package Manager / Asset Store | AssetLib (tab trong editor) / thư mục `addons/` | |
