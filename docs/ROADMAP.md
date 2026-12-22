# Roadmap triển khai

> Ước lượng tính bằng **giờ làm** của bạn (có mình viết code và kiểm thử cùng), vì số giờ mỗi tuần của bạn không cố định. Ví dụ: làm 10 giờ/tuần thì 100 giờ ≈ 2,5 tháng.

## 1. Tính khả thi và phạm vi

**Khả thi.** Lý do:
- Game theo lượt và 2D: không có vật lý, không có mạng, không cần tối ưu từng khung hình.
- Luật chiến đấu đã có bản chạy được và có test (`engine.js`, `test.js`). Phần khó nhất về thiết kế đã được thử.
- Kiến trúc dựa trên data: thêm nội dung không phải sửa code.

**Phần khó thật sự không nằm ở code:**

| # | Rủi ro | Mức | Cách giảm |
|---|---|---|---|
| 1 | **Số lượng art.** Mỗi hero khoảng 8 hoạt ảnh × 6–10 khung; thêm quái, Boss, nền, giao diện | Cao nhất | Giới hạn MVP 6 hero + 8–10 quái. Nguồn: Tiny RPG (đã mua) + gói CC0 + hình AI đã dọn lại thành pixel art + tự vẽ. Quái cùng dáng thì đổi bảng màu thành biến thể |
| 2 | **Phạm vi phình to** | Cao | MVP khóa cứng ([GDD §11](GDD.md#11-phân-tầng-tính-năng-và-mvp)); ý tưởng mới ghi vào Backlog, không chen vào phase đang làm |
| 3 | **Cân bằng** | Vừa | Mô phỏng bằng lõi chạy không giao diện; mọi hằng số nằm trong `rules.tres` |
| 4 | **Bạn mới học Godot** | Vừa | Học theo từng phase (mục 6); mỗi phase có phần "tự tay làm" |

**Ước lượng thời gian:**
- **MVP (Phase 0–10):** khoảng 200–300 giờ làm.
- **Bản 1.0 (Phase 11–12):** thêm khoảng 50–100 giờ, **chưa tính** thời gian vẽ thêm hero và quái cho chương 2–3. Phần đó phụ thuộc tốc độ làm hình.

Đây là game hoàn chỉnh của một người làm vào thời gian rảnh, nên con số này là thực tế. Rút ngắn được bằng cách mua nhiều art hơn.

## 2. MVP và bản 1.0

| | MVP | Bản 1.0 |
|---|---|---|
| Hero | 6 (một hero mỗi class) | 12–18 |
| Màn | 1 chương × 10 màn, 1 Boss | 3 chương × 10–12 màn, 3 Boss + chế độ khó |
| Hệ thống | Mọi tính năng Core trong GDD §11 | + các tính năng Secondary |
| Lưu file | 1 hồ sơ, tự động lưu, có phiên bản | 3 ô lưu |
| Âm thanh | 4 bản nhạc, ~25 SFX | 8–10 bản nhạc, ~60 SFX |
| Ngôn ngữ | Tiếng Việt | Việt + Anh |
| Phát hành | Bản Windows cho người thử | Trang itch.io công khai |

**Các mốc:**
- **M1 — "Đánh được trong Godot"** (hết Phase 3): một trận 6 đấu 6 chơi bằng chuột, hình tạm.
- **M2 — "Đủ vòng lặp, chưa đẹp"** (hết Phase 7): chọn màn → đánh → nhận thưởng → nâng cấp → màn sau.
- **M3 — MVP** (hết Phase 10): có hình, có tiếng, lưu ổn định, bản build cho 3–5 người chơi thử.
- **M4 — 1.0** (hết Phase 12).

## 3. Phụ thuộc giữa các phase

```mermaid
flowchart LR
  P0 --> P1 --> P2 --> P3 --> P4 --> P5 --> P6 --> P7 --> P9 --> P10 --> P11 --> P12
  P1 -.song song.-> P8[P8 Art/Audio]
  P8 -.-> P9
  P4 -.nhập dữ liệu song song.-> P11
```

- **Bắt buộc xong trước:**
  - Phase 1: quy chuẩn, project, bộ chạy test.
  - Phase 2: lớp data.
  - Phase 3: lõi chiến đấu.

  Mọi phần khác đều dựa trên ba phần này.
- **Làm song song được:**
  - Art và âm thanh (Phase 8) bắt đầu ngay từ Phase 1. Bạn vẽ hoặc chọn gói trong lúc mình viết logic; logic dùng hình tạm.
  - Nhập dữ liệu hero, quái, màn làm được ngay khi Phase 4 xong.
- **Ba chỗ mình chỉnh thứ tự so với bản yêu cầu (có lý do):**
  1. Mỗi phase **có sẵn giao diện tạm** để chơi thử ngay. Phase 9 là làm đẹp và nối lại toàn bộ, không phải lần đầu tiên làm giao diện.
  2. **Lưu file bản cơ bản có từ Phase 5**, vì từ lúc đó tiến trình đáng giữ lại. Phase 10 mới thêm migration, bản sao dự phòng và xử lý file hỏng.
  3. **Xuất thử bản Windows từ Phase 1.** Lỗi export phát hiện càng sớm càng rẻ.

## 4. Chi tiết từng phase

Mỗi phase có đủ 10 mục:

| # | Mục | # | Mục |
|---|---|---|---|
| ① | Mục tiêu | ⑥ | Phụ thuộc |
| ② | Kiến thức cần học | ⑦ | Code mẫu |
| ③ | Công việc theo thứ tự | ⑧ | Lỗi thường gặp |
| ④ | File tạo ra | ⑨ | Test |
| ⑤ | Dữ liệu | ⑩ | Điều kiện hoàn thành (DoD) |

Phase nào bắt đầu thì mình viết chi tiết hơn cho phase đó.

---

### Phase 0 — Phân tích yêu cầu, chốt định hướng và công nghệ
*~10 giờ*

① **Mục tiêu:** mọi quyết định lớn được ghi lại và bạn đồng ý; biết rõ MVP gồm gì và không gồm gì.

② **Học:**
- Khái niệm: vòng lặp gameplay, MVP, lát cắt dọc (vertical slice), thiết kế dựa trên data, tách logic khỏi hình ảnh.
- Lướt [Godot: Introduction](https://docs.godotengine.org/en/stable/getting_started/introduction/index.html).

③ **Việc:**
1. Đọc [GDD](GDD.md), [TECH](TECH.md), [ARCHITECTURE](ARCHITECTURE.md) và tài liệu này; ghi câu hỏi.
2. Duyệt **bảng quyết định** bên dưới.
3. Kiểm tra giấy phép gói Tiny RPG trên trang bạn đã tải về: có cho dùng thương mại không, có cấm đăng file gốc công khai không.
4. Chọn repo công khai hay riêng tư.
5. Ghi lại cấu hình máy bạn: Windows mấy, card đồ họa gì. Renderer Compatibility cần OpenGL 3.3 — gần như mọi máy từ 2012 trở đi đều có.
6. ✅ Cho phép mình tải và chạy Godot không giao diện trong môi trường làm việc (đã cho phép 2026-12-15; dùng Godot 4.8 từ 2026-12-22).

④ **File:** `docs/*.md` (đã có). Quyết định được ghi thẳng vào bảng dưới.

⑤ **Dữ liệu:** không có.

⑥ **Phụ thuộc:** không có.

⑦ **Code:** không viết code.

⑧ **Lỗi thường gặp:**
- Nhảy vào viết code ngay.
- MVP quá lớn.
- Chọn engine theo trào lưu thay vì theo điều kiện thật của dự án.

⑨ **Test — tự kiểm tra hiểu bài.** Bạn giải thích lại bằng lời của mình được:
- (a) vòng lặp 3 tầng;
- (b) vì sao lõi chiến đấu không được dùng Node;
- (c) MVP gồm những gì.

⑩ **DoD:**
- Mọi dòng trong bảng có trạng thái "Đã chốt".
- Biết rõ tình trạng giấy phép art.
- Môi trường kiểm thử đã được cho phép, hoặc đã thống nhất cách khác.

**Trạng thái (2026-12-22): ✅ Phase 0 xong.** Còn 2 việc đã có hạn: D6 (cơ chế Warrior) quyết trước Phase 4; D9 (chuyển repo sang riêng tư) làm trước Phase 8.

**Bảng quyết định Phase 0** (giá trị mặc định là đề xuất của mình — bạn đổi được):

| # | Quyết định | Mặc định | Trạng thái |
|---|---|---|---|
| D1 | Engine | Godot 4.8, bản Standard, GDScript, renderer Compatibility | ✅ Đã chốt 2026-12-22 (bạn dùng 4.8) |
| D2 | Tên game tạm | Lời Thề Tiền Tuyến | ✅ Tên tạm — đổi lúc nào cũng được (sửa `project.godot`, `export_presets.cfg`, màn Title) |
| D3 | Số người trong đội | 6 (tiền tuyến tối đa 3, hàng sau 3 — như prototype); địch 1–6 mỗi đợt | ✅ Đã chốt 2026-12-22 |
| D4 | Cách mở hero | MVP: thưởng khi qua màn. Bản 1.0: triệu hồi (gacha) + cửa hàng hero, chỉ bằng tiền kiếm trong game, offline | ✅ Đã chốt 2026-12-22 |
| D5 | Hành động mới | Thêm Phòng thủ, Vật phẩm (tối đa 3 lần/trận), Choáng, Né, Kháng hiệu ứng | ✅ Đồng ý, thêm theo lịch: Phòng thủ (Phase 3), Choáng/Né/Kháng (Phase 4), Vật phẩm (Phase 6) |
| D6 | Cơ chế riêng của Warrior | Chưa chọn; ứng viên: "Chặn Đòn" (đỡ 60% đòn Assassin vào hàng sau, phản công 50%, 1 lần/vòng) | ⏳ Để sau — quyết trước Phase 4 |
| D7 | Phạm vi MVP | 6 hero, 10 màn, 1 Boss, 1 hồ sơ lưu, bản Windows | ✅ Đã chốt cho hiện tại |
| D8 | Nguồn art | Tiny RPG (đã mua) + PVFX (CC0) + hình AI dọn lại + tự vẽ | ✅ Theo bạn: Tiny RPG cho phép thương mại (đã mua). Nên lưu lại trang giấy phép / hóa đơn |
| D9 | Repo | Gói đã mua thường cho dùng trong game nhưng **không** cho đăng file gốc công khai → muốn đưa Tiny RPG vào repo thì chuyển repo sang riêng tư | ⏳ Chờ bạn chuyển repo sang riêng tư (trước Phase 8) |
| D10 | Bản prototype web | Chuyển vào `prototype/web/` làm tham chiếu luật; chế độ PvP 2 người giữ làm công cụ thử cân bằng | ✅ Đã chốt 2026-12-22 |
| D11 | Thời gian mỗi tuần | Không cố định → ước lượng tính bằng giờ làm | ✅ Đã chốt 2026-12-22 |
| D12 | Ai làm art, ngân sách | Có sẵn model tham khảo; dùng đồ miễn phí, tự vẽ, cho AI vẽ và nghĩ thiết kế | ✅ Đã chốt 2026-12-22 (quy trình dọn hình AI: TECH §4) |
| D13 | Phát hành miễn phí hay bán | Chưa quyết; mục tiêu là kiếm tiền dễ nhất → mọi tài nguyên phải cho phép dùng thương mại để giữ lựa chọn bán | ✅ Đã chốt quy tắc; chọn kênh bán ở Phase 11–12 |
| D14 | Cấu hình máy của bạn | Windows 10, Intel Iris Xe (hỗ trợ OpenGL 4.6, đủ cho renderer Compatibility) | ✅ Đã chốt 2026-12-22 |

Ngày 2026-12-15 bạn trả lời "ok hết" nhưng chưa đọc tài liệu. Ngày 2026-12-22 bạn đã trả lời D3, D5, D6, D8, D11–D14. Các dòng còn ghi ⏸ vẫn chỉ là **tạm chốt**. Code Phase 1 chỉ phụ thuộc D1 (engine), D2 (tên game) và D10 (chỗ để bản web). Đổi những dòng khác không làm hỏng gì đã làm.

---

### Phase 1 — Môi trường, project và khung kiến trúc
*~10–20 giờ*

① **Mục tiêu:**
- Project Godot mở lên thấy một màn hình tiêu đề, hiển thị đúng điểm ảnh.
- Bộ chạy test chạy được không cần giao diện.
- Có cây thư mục chuẩn.
- Xuất được file `.exe` trống.

② **Học:**
- Làm quen editor; khái niệm Node / Scene / Script ([Step by step](https://docs.godotengine.org/en/stable/getting_started/step_by_step/index.html)).
- GDScript cơ bản và [ghi kiểu dữ liệu (static typing)](https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/static_typing.html).
- [Autoload](https://docs.godotengine.org/en/stable/tutorials/scripting/singletons_autoload.html).
- Git: commit, push, branch.

③ **Việc:**
1. Cài Godot 4.8 bản Standard, Git hoặc GitHub Desktop, Aseprite (tùy chọn: VS Code + godot-tools).
2. Chuyển bản web hiện tại vào `prototype/web/`.
3. Tạo project trong `game/`: renderer Compatibility, bật tùy chọn Version Control = Git.
4. Project Settings:
   - viewport 480×270, cửa sổ 1440×810;
   - Stretch Mode = `viewport`, Scale Mode = `integer`;
   - Default Texture Filter = `Nearest`;
   - bật cảnh báo cho code không ghi kiểu.
5. Tạo thư mục theo ARCHITECTURE §6. Thư mục nào có file đầu tiên thì mới tạo (Git không lưu thư mục rỗng).
6. Autoload `Game` (chuyển màn hình). `DB`, `Events`, `Audio` tạo ở phase đầu tiên dùng tới chúng (2, 5, 8): tạo rỗng bây giờ thì sau này cũng phải sửa lại chữ ký hàm.
7. `main.tscn` gồm ScreenHost + Fade; màn Title tạm với nút "Bắt đầu" dẫn sang màn Home tạm.
8. `tests/run_tests.gd` + `tests/test_smoke.gd`.
9. Cài Aseprite Wizard từ AssetLib; nhập thử một sprite. *Cần Aseprite (trả phí ~20 USD). Chưa có thì dời bước này sang Phase 8, lúc quyết định công cụ vẽ.*
10. Tải export template; xuất bản Windows; chạy thử trên máy bạn.

④ **File:**
- `game/project.godot`, `.gitattributes`, `.gitignore`
- `src/autoload/game.gd`, `export_presets.cfg` (Windows, xuất ra `build/`)
- `scenes/main/main.tscn` + `.gd`
- `scenes/screens/title/*`, `scenes/screens/home/*`
- `tests/run_tests.gd`, `tests/test_smoke.gd`

⑤ **Dữ liệu:** không có.

⑥ **Phụ thuộc:** Phase 0.

⑦ **Code mẫu:**
```gdscript
# tests/run_tests.gd — đã chạy thử trên Godot 4.7.2 và 4.8
# Lần đầu, hoặc sau khi thêm class_name mới:  godot --headless --path game --import
# Chạy test:                                   godot --headless --path game -s res://tests/run_tests.gd
extends SceneTree
var failed := 0
func _initialize() -> void:
    for f in DirAccess.get_files_at("res://tests"):
        if not (f.begins_with("test_") and f.ends_with(".gd")):
            continue
        var script := load("res://tests/" + f) as Script
        if script == null or not script.can_instantiate():   # lỗi cú pháp: báo hỏng, không treo
            check(false, f + " không biên dịch được")
            continue
        var t: Object = script.new()
        t.set("runner", self)
        for m in t.get_method_list():
            if m["name"].begins_with("test_"):
                t.call(m["name"])
    print("FAILED: %d" % failed if failed else "OK")
    quit(1 if failed else 0)
func check(ok: bool, what: String) -> void:
    if not ok:
        failed += 1
        printerr("✗ ", what)
```

⑧ **Lỗi thường gặp:**
- Sprite bị mờ vì quên bộ lọc Nearest.
- Commit thư mục `.godot/`.
- Mở nhầm thư mục gốc repo thay vì `game/`.
- Quên tải export template.
- Đường dẫn có dấu tiếng Việt hoặc khoảng trắng gây lỗi công cụ dòng lệnh.
- Chạy test khi chưa `--import`: Godot chưa biết các `class_name`, file test không biên dịch được. Bản cũ của bộ chạy test còn treo luôn ở chỗ này — đã sửa ở bản trên.

⑨ **Test:**
- Chạy game: màn Title phóng đúng bội số nguyên, chữ sắc nét.
- Bấm "Bắt đầu" thì sang Home có hiệu ứng mờ dần.
- Bộ chạy test in "OK", mã thoát 0.
- File `.exe` chạy trên máy bạn.

⑩ **DoD:** cả bốn mục test qua; commit lên GitHub; bạn tự tạo được một scene có một nút và một script.

**Trạng thái (2026-12-22): ✅ Phase 1 xong.**
- ✅ Phần của Claude, đã kiểm thử trên Godot 4.7.2, chạy lại trên 4.8 (2026-12-22):
  - Bước 2–8: project, màn Title/Home, bộ chạy test (12 kiểm tra; đã cố ý làm hỏng để thấy test bắt được lỗi).
  - Chạy thật có đồ họa: hiện dần khi mở; bấm hai lần chỉ chuyển một lần; lớp phủ chặn chuột trong lúc chuyển.
  - Preset Windows hợp lệ: đóng gói `.pck` và chạy được.
- ✅ Phần của bạn (2026-12-22): cài Godot 4.8, F5 chạy, test `12 kiểm tra · OK` trên Windows, xuất và chạy được `.exe`.
- ✅ Màn Cài đặt: bạn chọn để Claude làm thay (từ 2026-12-22 Claude làm toàn bộ; bạn chơi thử và ra quyết định). Test: 15 kiểm tra.
- ⏭ Aseprite Wizard (bước 9) dời sang Phase 8.

---

### Phase 2 — Nền tảng gameplay và dữ liệu
*~20 giờ*

① **Mục tiêu:**
- Có đủ lớp Data: các Resource định nghĩa, `DB` quét thư mục `content/` để nạp và kiểm tra dữ liệu.
- Có `StatBlock`, `StatCalc`, `PlayerProfile`, `HeroState`.
- 6 hero của prototype đã thành file `.tres`.

② **Học:**
- [Resources](https://docs.godotengine.org/en/stable/tutorials/scripting/resources.html), `@export`, mảng có kiểu, `class_name`.
- Tham chiếu và bản sao (`duplicate()`).
- Inspector.

③ **Việc:**
1. Viết các file trong `src/defs/` cho class, chỉ số, chiêu, hero, luật. `Effect` lúc này chỉ có khung.
2. `DB.load()` cùng các bước kiểm tra.
3. Script `tools/` chuyển `data.js` thành `.tres`, kèm test so sánh từng con số.
4. ~~Bạn tự tay tạo hero thứ 7 trong Inspector~~ — bỏ, Claude làm toàn bộ (2026-12-22).
5. `StatCalc`, `HeroState`, `PlayerProfile.new_game()`.

④ **File:**
- `src/defs/*.gd`
- `src/meta/{hero_state,player_profile,stat_calc}.gd`
- `content/**/*.tres`
- `tests/test_data.gd`, `tests/test_stats.gd`

⑤ **Dữ liệu:** `HeroData`, `ClassData`, `StatBlock`, `SkillData`, `RulesData`, `PlayerProfile`.

⑥ **Phụ thuộc:** Phase 1.

⑦ **Code:** xem ARCHITECTURE §5.

⑧ **Lỗi thường gặp:**
- Sửa Resource dùng chung khi đang chạy.
- Quên `@export` nên dữ liệu không được lưu vào `.tres`.
- Hai hero trùng id.
- Mảng không ghi kiểu nên Inspector không cho chọn loại.

⑨ **Test:**
- `DB` nạp đủ hero; id không trùng; chiêu nào cũng có effect.
- Chỉ số ở cấp 1 = chỉ số gốc; ở cấp 10 = gốc × 1,72.
- Sửa bản sao của hồ sơ không làm thay đổi bản gốc.

⑩ **DoD:** test xanh; mở `.tres` trong Inspector thấy đủ dữ liệu; bạn tự thêm được một hero.

**Trạng thái (2026-12-22): ✅ Phase 2 xong** — 128 kiểm tra xanh trên Godot 4.8.
- `src/defs/` (StatBlock, ClassData, SkillData, HeroData, RulesData), `src/core/effects/` (Effect + 11 loại, mới có dữ liệu — `apply()` ở Phase 3), `src/meta/` (StatCalc, HeroState, PlayerProfile), autoload `DB`.
- `content/`: 6 class, 6 hero, 18 chiêu, `rules.tres` — sinh bằng `tools/import_prototype.gd` từ `tests/golden/prototype_data.json` (chụp từ `data.js`).
- Đã thử làm hỏng dữ liệu (đổi máu, đổi % độc, trùng id, xóa effect): test bắt cả 4, chỉ đúng chỗ sai.
- Bản đóng gói `.pck`: DB nạp đủ, không lỗi.
- Quyết định nhỏ (đổi được trong `rules.tres` / `stat_calc.gd`): bắt đầu game với Khiên Thép + Kiểm Lâm + Thánh Nữ; chỉ hp/atk/mag/armor/res tăng theo cấp, còn tỉ lệ (xuyên giáp, chí mạng...) và SPD giữ nguyên.

---

### Phase 3 — Hoàn thiện hệ thống chiến đấu
*~30 giờ · mốc M1*

① **Mục tiêu:**
- Chuyển toàn bộ `engine.js` sang `src/core/battle` và `effects`.
- Có `BattleController`, `BattleView` dùng hình tạm.
- Đánh trọn một trận 6 đấu 6 bằng chuột.

② **Học:**
- Máy trạng thái; `await` và signal; Tween.
- [Container trong giao diện](https://docs.godotengine.org/en/stable/tutorials/ui/gui_containers.html).
- Tính tất định.

③ **Việc:**
1. `rng.gd` (mulberry32).
2. `BattleUnit`, `BattleState`, `TurnOrder`, `Formation` (luật tiền tuyến), `Targeting`, `Damage`.
3. Các Effect hiện có: sát thương, DoT, hồi máu, khiên, khiêu khích, tàng hình, buff, MP, giải hiệu ứng, hồi sinh, hiến máu.
4. Mặt tiền `Battle`: `start`, `check`, `act`.
5. Hành động mới: Phòng thủ, Rút lui, nhiều đợt địch, giới hạn 30 vòng.
6. Test golden: script `tools/` chạy `engine.js` với 20 seed và lưu log sự kiện ra JSON; bản GDScript phải ra đúng như vậy.
7. `BattleView`: ô vuông màu kèm tên, thanh máu, số sát thương.
8. HUD: nút hành động có `why` và sát thương dự kiến; chọn mục tiêu; thanh thứ tự lượt.
9. `BattleController` chạy vòng lặp `await`.

④ **File:**
- `src/core/battle/*`, `src/core/effects/*`
- `scenes/screens/battle/*`, `scenes/battle/*`
- `tests/test_battle.gd`, `tests/test_formation.gd`, `tests/test_damage.gd`, `tests/golden/*.json`
- `tools/export_golden.js`

⑤ **Dữ liệu:** `BattleSetup`, `BattleAction`, `BattleResult`, sự kiện dạng `Dictionary`.

⑥ **Phụ thuộc:** Phase 2.

⑦ **Code:** vòng lặp controller ở ARCHITECTURE §4.

⑧ **Lỗi thường gặp:**
- Luật nằm trong hoạt ảnh.
- Hai lệnh gửi cùng lúc vì quên khóa thao tác khi đang phát sự kiện.
- `int` và `float` lẫn lộn.
- Trận không bao giờ kết thúc.
- Dùng `randf()` toàn cục.

⑨ **Test:**
- Các test luật cũ của `test.js` (tiền tuyến, che 0,7/0,9, dự bị lên thay, Mage gây debuff, Healer giải).
- 20 trận golden khớp từng sự kiện.
- 1000 trận AI đấu AI: không lỗi, không treo, đều kết thúc trong 30 vòng.

⑩ **DoD:** test xanh; bạn đánh thắng một trận bằng chuột; tua 2× không làm sai kết quả.

---

### Phase 4 — Nhân vật, kỹ năng và AI địch
*~20–30 giờ*

① **Mục tiêu:**
- Thêm nội tại, Choáng, Né, Kháng hiệu ứng, cơ chế Chặn Đòn của Warrior.
- `EnemyData` + `AIProfile` + Boss nhiều giai đoạn, có báo trước đòn lớn.
- Có chế độ tự đánh.

② **Học:** AI chấm điểm từng lựa chọn (utility AI); kế thừa class trong GDScript; cách thiết kế để mở rộng mà không sửa code cũ.

③ **Việc:**
1. `PassiveData` và các điểm kích hoạt trong lõi.
2. Choáng kèm miễn 1 lượt; Né; Kháng hiệu ứng.
3. Chặn Đòn.
4. `EnemyAI.choose` thay cho AI cũ.
5. `BossPhase` cùng sự kiện `phase` và `charge`.
6. 8 loại quái và 1 Boss (dữ liệu dùng tạm).
7. Nút tự đánh.

④ **File:**
- `src/core/ai/enemy_ai.gd`
- `src/defs/{passive_data,enemy_data,boss_phase,ai_profile}.gd`
- các Effect mới
- `content/enemies/*`
- `tests/test_ai.gd`, `tests/test_status.gd`

⑤ **Dữ liệu:** `EnemyData`, `AIProfile`, `BossPhase`, `PassiveData`.

⑥ **Phụ thuộc:** Phase 3.

⑦ **Code:** chấm điểm = `dmg/hp_còn × w.aggression + kill_bonus + heal_need × w.support + nhiễu`.

⑧ **Lỗi thường gặp:**
- Khống chế liên tục, địch không bao giờ được đánh.
- Boss nhảy hai giai đoạn trong một đòn.
- AI chọn mục tiêu không hợp lệ.
- Nội tại tự kích hoạt lẫn nhau thành vòng lặp vô hạn (cần giới hạn độ sâu).

⑨ **Test:**
- Mỗi loại Effect và nội tại có ít nhất một test.
- Boss đổi giai đoạn đúng một lần, đúng ngưỡng.
- AI không bao giờ chọn hành động mà `check()` báo không hợp lệ.
- Mô phỏng: đội chuẩn đấu Boss có tỉ lệ thắng trong khoảng mục tiêu.

⑩ **DoD:** test xanh; chơi một trận với Boss thấy được báo trước và cảnh đổi giai đoạn.

---

### Phase 5 — Bộ sưu tập nhân vật và đội hình
*~10–20 giờ*

① **Mục tiêu:**
- Hồ sơ biết hero nào đã có, hero nào chưa.
- Có màn Bộ sưu tập, màn Chi tiết hero, màn Đội hình 6 ô (xem trước hàng tiền tuyến bằng chính `Formation`).
- Có **lưu file bản cơ bản**.

② **Học:** GridContainer, kéo-thả trong Control (`_get_drag_data` / `_drop_data`), [Saving games](https://docs.godotengine.org/en/stable/tutorials/io/saving_games.html).

③ **Việc:**
1. Các hàm của `Party`: đặt hero vào ô, đổi chỗ, kiểm tra hợp lệ (1–6 người, không trùng, phải là hero đã có).
2. Màn Bộ sưu tập: hero chưa có hiện bóng đen.
3. Màn Chi tiết: chỉ số cuối cùng, chiêu, cấp.
4. Màn Đội hình: kéo-thả; nhìn thấy ngay ai lên tiền tuyến.
5. `SaveSystem` bản 1: JSON, trường `version`, ghi qua file tạm rồi đổi tên.
6. Nối với `Game.start_battle`.

④ **File:**
- `src/meta/party.gd`
- `src/save/save_system.gd`
- `scenes/screens/{heroes,hero_detail,party}/*`
- `scenes/widgets/hero_card.*`
- `tests/test_party.gd`, `tests/test_save.gd`

⑤ **Dữ liệu:** `profile.party`, `profile.heroes`.

⑥ **Phụ thuộc:** Phase 2–4.

⑦ **Code:** `Party.set_slot(profile, i, hero_id) -> {ok, why}`.

⑧ **Lỗi thường gặp:**
- Đội hình rỗng mà vẫn vào trận được.
- Hero bị xóa khỏi dữ liệu nhưng vẫn còn trong đội.
- Giao diện không vẽ lại sau khi đổi.

⑨ **Test:**
- Đội 0 người hoặc 7 người bị từ chối.
- Lưu → tải → đội hình y nguyên.
- Xem trước hàng ở màn Đội hình khớp với hàng trong trận.

⑩ **DoD:** chọn đội → vào trận → thoát game → mở lại thì đội hình vẫn còn.

---

### Phase 6 — Túi đồ, trang bị và lên cấp
*~20 giờ*

① **Mục tiêu:**
- Có `ItemData` và túi đồ.
- Mặc/tháo trang bị 3 ô (kể cả đồ đột biến hiện có).
- Có hành động Vật phẩm trong trận.
- Lên cấp bằng EXP, mở chiêu theo cấp.

② **Học:** ItemList / Tree; Tooltip; [Signals](https://docs.godotengine.org/en/stable/getting_started/step_by_step/signals.html); dùng bảng tính để chỉnh đường cong lên cấp.

③ **Việc:**
1. `ItemData`, `Inventory`.
2. Hàm mặc/tháo, có xem trước chỉ số tăng/giảm.
3. Vật phẩm tiêu hao; hành động Vật phẩm trong lõi, tối đa 3 lần mỗi trận.
4. `Progression`: EXP và cấp.
5. Màn Túi đồ; tab Trang bị trong màn Chi tiết hero.
6. Chuyển 7 trang bị đột biến từ prototype sang.

④ **File:**
- `src/defs/item_data.gd`
- `src/meta/{inventory,progression}.gd`
- `content/items/*`
- `scenes/screens/bag/*`, `scenes/widgets/item_slot.*`
- `tests/test_inventory.gd`, `tests/test_progression.gd`

⑤ **Dữ liệu:** `profile.inventory`, `HeroState.equipment`, `HeroState.exp`.

⑥ **Phụ thuộc:** Phase 5.

⑦ **Code:** `Inventory.equip(profile, hero_id, item_id)`: kiểm tra → trừ 1 khỏi túi → trả món cũ về túi → `Events.profile_changed.emit()`.

⑧ **Lỗi thường gặp:**
- Nhân đôi đồ khi mặc rồi tháo.
- Số lượng âm.
- Lên nhiều cấp cùng lúc nhưng chỉ tính một cấp.
- Chiêu đã mở không hiện ra.

⑨ **Test:**
- Mặc → tháo → tổng số đồ không đổi.
- Nhận 10 000 EXP thì lên đúng số cấp và không vượt cấp tối đa.
- Bình máu dùng trong trận trừ đúng 1 món và không vượt 3 lần.

⑩ **DoD:** cả vòng "nhặt đồ → mặc → chỉ số tăng → đánh mạnh hơn" hoạt động và được lưu lại.

---

### Phase 7 — Màn chơi, nhiệm vụ và kinh tế
*~20 giờ · mốc M2*

① **Mục tiêu:**
- 10 màn của chương 1 (đủ dữ liệu, hình tạm).
- Mở khóa màn nối tiếp; nhiều đợt địch; sao; phần thưởng và vật phẩm rơi; màn hình Kết quả.
- 5–8 nhiệm vụ.

② **Học:** chỉnh nhịp phát triển bằng bảng tính (nguồn vào / chỗ tiêu); thiết kế đường cong độ khó.

③ **Việc:**
1. `StageData` và `WaveData`.
2. Màn Chọn màn.
3. `Rewards.roll` / `Rewards.apply`.
4. Màn Kết quả: thanh EXP chạy, lên cấp, đồ nhận được.
5. Chấm sao.
6. `QuestTracker` và màn Nhiệm vụ.
7. Bảng tính kinh tế; chỉnh các hằng số trong `rules.tres`.
8. Mô phỏng tỉ lệ thắng của từng màn.

④ **File:**
- `src/defs/{stage_data,wave_data,quest_data}.gd`
- `src/meta/{rewards,quest_tracker}.gd`
- `content/stages/*`, `content/quests/*`
- `scenes/screens/{stages,result,quests}/*`
- `tools/` (script mô phỏng)

⑤ **Dữ liệu:** `profile.stages`, `profile.quests`, `profile.gold`.

⑥ **Phụ thuộc:** Phase 6.

⑦ **Code:** `QuestTracker._on_stage_cleared(stage_id, stars)` cộng tiến độ cho các nhiệm vụ cùng loại.

⑧ **Lỗi thường gặp:**
- Thưởng lần đầu nhận được hai lần.
- Đánh lại màn làm sao bị giảm.
- Nhiệm vụ tự đếm khi chưa được mở.
- Vật phẩm rơi không có seed nên không test được.

⑨ **Test:**
- Qua màn n thì màn n+1 mở.
- Thưởng lần đầu chỉ nhận một lần.
- Số sao chỉ tăng, không giảm.
- Tỉ lệ thắng mô phỏng của từng màn nằm trong khoảng mục tiêu ở GDD §5.

⑩ **DoD:** chơi từ 1-1 tới 1-10 bằng hình tạm, không phải dùng mẹo gian lận nào.

---

### Phase 8 — Art, hoạt ảnh, VFX và âm thanh
*~30–60 giờ, làm song song từ Phase 1*

① **Mục tiêu:** thay toàn bộ hình tạm bằng art thật; có cảm giác đòn đánh; có nhạc và SFX.

② **Học:**
- Pixel art: bảng màu, viền, các nguyên tắc hoạt ảnh (lấy đà, khung trúng đòn, dư âm sau đòn).
- AnimatedSprite2D và AnimationPlayer.
- Shader `canvas_item`; hạt (particles); bus âm thanh.
- Bài nói "Juice it or lose it" và "The Art of Screenshake".

③ **Việc:**
1. Chốt bảng màu và kích thước.
2. Nhập hero bằng Aseprite Wizard.
3. `UnitView` phát hoạt ảnh theo sự kiện: `cast` → `attack`, `dmg` → `hit`, `death` → `death`.
4. Shader nháy trắng; hình ngưng khi trúng đòn; rung màn hình; số sát thương.
5. Thư viện VFX theo id.
6. Nền chương 1.
7. `Audio` autoload, các bus, danh mục âm thanh; nhạc và SFX.
8. Font có đủ dấu tiếng Việt.

④ **File:**
- `assets/**`
- `shaders/hit_flash.gdshader`
- `scenes/battle/{unit_view,damage_number}.*`
- `content/audio_catalog.tres`
- `CREDITS.md`

⑤ **Dữ liệu:** `SkillData.anim`, `.vfx`, `.sfx`; `HeroData.frames`.

⑥ **Phụ thuộc:** Phase 3 (danh sách sự kiện). Phần vẽ thì không phụ thuộc gì.

⑦ **Code:** shader nháy trắng: `COLOR.rgb = mix(COLOR.rgb, vec3(1.0), flash);`.

⑧ **Lỗi thường gặp:**
- Sprite lệch gốc tọa độ giữa các hoạt ảnh nên nhân vật bị giật.
- Bị mờ khi phóng to.
- Font thiếu dấu.
- SFX quá to so với nhạc.
- Tài nguyên không rõ giấy phép.

⑨ **Test:**
- Xem từng hero ở mọi hoạt ảnh trong một scene xem thử.
- Không còn hình tạm nào.
- Âm lượng các nhóm âm thanh đều nhau.
- Mọi file trong `third_party` có giấy phép đi kèm.

⑩ **DoD:** một người chưa từng chơi xem 30 giây trận đấu là phân biệt được 6 class.

---

### Phase 9 — Hoàn thiện UI/UX và ghép toàn bộ hệ thống
*~20–30 giờ*

① **Mục tiêu:** đủ 15 màn hình theo [GDD §2](GDD.md#2-luồng-màn-hình-game-flow) với Theme thống nhất, phím tắt, tooltip, hiệu ứng chuyển màn hình, Cài đặt hoạt động thật, gợi ý hướng dẫn.

② **Học:** [Theme](https://docs.godotengine.org/en/stable/tutorials/ui/gui_skinning.html); điều hướng bằng bàn phím trong Control (focus); khóa thao tác trong lúc chuyển màn hình.

③ **Việc:**
1. Làm Theme.
2. Làm đẹp từng màn hình.
3. Màn Cài đặt: âm lượng, tốc độ trận, toàn màn hình, tắt rung màn hình, cỡ chữ — lưu bằng `ConfigFile`.
4. Phím tắt.
5. Rà soát "không nút chết".
6. Hướng dẫn theo ngữ cảnh cho màn 1-1 tới 1-3.

④ **File:**
- `themes/main_theme.tres`
- `scenes/screens/settings/*`
- `scenes/widgets/*`
- `tests/test_ui_buttons.gd`

⑤ **Dữ liệu:** `settings.cfg`.

⑥ **Phụ thuộc:** Phase 5–8.

⑦ **Code:** test duyệt mọi `BaseButton` trong mỗi màn hình và kiểm tra nút nào cũng đã được nối signal `pressed`.

⑧ **Lỗi thường gặp:**
- Bấm hai lần lúc đang chuyển màn hình.
- Giao diện vỡ ở tỉ lệ phóng ×3.
- Esc không hoạt động ở một số màn hình.
- Tooltip bị tràn khỏi màn hình.

⑨ **Test:**
- Test nút tự động.
- Chơi trọn MVP chỉ bằng bàn phím, rồi chỉ bằng chuột.
- Đổi tỉ lệ phóng ×2, ×3, ×4 không vỡ giao diện.

⑩ **DoD:** không còn nút chết; cài đặt vẫn giữ sau khi khởi động lại game.

---

### Phase 10 — Lưu/tải hoàn chỉnh, kiểm thử và tối ưu
*~20 giờ · mốc M3 (MVP)*

① **Mục tiêu:**
- File lưu có migration, bản sao dự phòng, xử lý được file hỏng.
- Bộ test đầy đủ; test kiến trúc.
- Đo hiệu năng.
- Có công cụ debug.

② **Học:** Profiler, Monitors; [Exporting projects](https://docs.godotengine.org/en/stable/tutorials/export/exporting_projects.html); kiểm thử trường hợp biên.

③ **Việc:**
1. Thêm `Migrations`; tự làm thử một bước nâng phiên bản file lưu từ v1 lên v2.
2. Tạo file lưu hỏng, cụt, thiếu trường, chứa id lạ — game phải xử lý được.
3. Test kiến trúc: quét `src/core` không được chứa `Node`, `get_tree`, `Input`, `Events`.
4. Bảng debug F1 (chỉ có ở bản debug): thêm vàng, mở mọi hero, thắng trận ngay, đặt seed, xem nhật ký sự kiện.
5. Đo hiệu năng một trận đông nhất; theo dõi orphan nodes sau 20 lần chuyển màn hình.
6. Xuất bản build để người khác chơi thử.

④ **File:**
- `src/save/migrations.gd`
- `scenes/debug/debug_panel.*`
- `tests/test_save_corrupt.gd`, `tests/test_architecture.gd`

⑤ **Dữ liệu:** các phiên bản file lưu v1 → v2.

⑥ **Phụ thuộc:** Phase 9.

⑦ **Code:**
```gdscript
const CURRENT := 2
const STEPS := { 1: "_v1_to_v2" }
func migrate(d: Dictionary) -> Dictionary:
    var v := int(d.get("version", 1))
    while v < CURRENT:
        d = call(STEPS[v], d)
        v += 1
    d["version"] = CURRENT
    return d
```

⑧ **Lỗi thường gặp:**
- Ghi đè file lưu tốt bằng dữ liệu hỏng.
- Đọc số ra float.
- Bảng debug lọt vào bản phát hành.
- Node không được giải phóng sau khi chuyển màn hình.

⑨ **Test:**
- 10 kiểu file lưu hỏng đều được xử lý mà không mất bản dự phòng.
- Không có orphan node tăng dần.
- Khung hình ổn định ở 60 fps trên máy yếu nhất của bạn.
- Chơi trọn MVP từ hồ sơ mới.

⑩ **DoD:** 3–5 người chơi thử MVP mà không gặp lỗi làm mất tiến trình; mọi test xanh.

---

### Phase 11 — Sản xuất nội dung, cân bằng và đánh bóng
*~40–80 giờ*

① **Mục tiêu:** hoàn thiện nội dung bản 1.0 và các tính năng Secondary; game cân bằng; cảm giác chơi trau chuốt.

② **Học:** đọc số liệu chơi thử; phân tích điểm người chơi bỏ cuộc; cân bằng bằng mô phỏng.

③ **Việc:**
1. Thêm hero, quái, chương 2–3.
2. Cửa hàng, cường hóa, triệu hồi (gacha) và cửa hàng hero, mảnh hồn, nâng chiêu, phần thưởng theo sao.
3. Chạy mô phỏng mỗi khi đổi số.
4. Thêm hiệu ứng cảm giác cho từng chiêu.
5. Dịch sang tiếng Anh: CSV và `TranslationServer`.
6. Chơi thử theo vòng: mỗi tuần một bản.

④ **File:** chủ yếu là `content/**` và `assets/**`, cộng các hệ thống Secondary.

⑤ **Dữ liệu:** bảng cân bằng.

⑥ **Phụ thuộc:** M3.

⑦ **Code:** mô phỏng `tools/sim` → in tỉ lệ thắng của từng màn kèm khoảng tin cậy.

⑧ **Lỗi thường gặp:**
- Thêm tính năng mới thay vì đánh bóng cái đã có.
- Chỉnh số theo cảm tính mà không chạy mô phỏng.
- Phá vỡ file lưu cũ — phải có migration.

⑨ **Test:** hồi quy (chạy lại) toàn bộ bộ test; người chơi thử chơi qua chương 3.

⑩ **DoD:** nội dung đạt bảng mục tiêu bản 1.0; không còn lỗi nghiêm trọng đang mở.

---

### Phase 12 — Build, phát hành và bảo trì
*~10–20 giờ, sau đó duy trì liên tục*

① **Mục tiêu:** bản Windows phát hành được, có trang itch.io, có quy trình vá lỗi.

② **Học:** đánh số phiên bản theo SemVer; cấu hình xuất bản (export preset); `butler` của itch.io.

③ **Việc:**
1. Thông tin trong Project Settings: tên, phiên bản, icon `.ico`, ảnh khởi động.
2. Export preset Release; loại tài nguyên không dùng khỏi bản build.
3. Thử trên 2–3 máy khác, đường dẫn có dấu tiếng Việt, tài khoản Windows không có quyền admin.
4. Viết README, CREDITS, giấy phép phát hành, CHANGELOG.
5. Trang itch.io: ảnh chụp màn hình, ảnh động (GIF), mô tả.
6. Gắn tag phiên bản `v1.0.0` và tạo GitHub Release.
7. Quy trình vá lỗi: tạo nhánh `hotfix/` → sửa → test → `v1.0.1`.

④ **File:**
- `export_presets.cfg`
- `CHANGELOG.md`, `README.md`
- `assets/icon.*`

⑤ **Dữ liệu:** không có.

⑥ **Phụ thuộc:** Phase 11.

⑦ **Code:** `godot --headless --path game --export-release "Windows Desktop" ../build/LoiTheTienTuyen.exe`.

⑧ **Lỗi thường gặp:**
- Bản build thiếu file vì bộ lọc khi export.
- Thiếu file `.pck` khi gửi cho người khác.
- Cập nhật game làm hỏng file lưu cũ.
- Windows SmartScreen cảnh báo vì file chưa ký số — ghi chú trên trang tải.

⑨ **Test:** cài sạch trên máy khác → chơi → thoát → cập nhật lên bản mới → file lưu vẫn còn.

⑩ **DoD:** có link tải công khai; người lạ tải về chơi được.

## 5. Tính năng dễ làm dự án quá phức tạp — để sau bản 1.0

| Tính năng | Vì sao dễ làm dự án phình to | Khi nào xem lại |
|---|---|---|
| Mua bằng tiền thật (tiền nạp, gacha trả tiền) | Cần cửa hàng như Steam và máy chủ xác thực, vì file lưu offline sửa được; gacha trả tiền bị cấm hoặc bị ràng buộc ở một số nước | Sau 1.0, nếu muốn. Gacha bằng tiền trong game đã có ở 1.0 |
| Online, PvP qua mạng | Cần máy chủ, chống gian lận, đồng bộ | Sau 1.0 (lõi đã tất định, nên có làm thì đồng bộ được) |
| Bản đồ thế giới đi lại tự do | Cần thêm cả một chế độ chơi | v2 |
| Trang bị có chỉ số ngẫu nhiên | Bùng nổ việc cân bằng và giao diện | v2 |
| Cốt truyện rẽ nhánh, đối thoại dài | Tốn rất nhiều công viết | Chỉ làm đoạn giới thiệu ngắn ở mỗi chương |
| Tạo màn tự động (procedural) | Khó cân bằng | Tháp vô tận ở v2 |
| Hiệu ứng trạng thái thứ 15 trở đi | Tương tác chéo khó lường | Chỉ thêm khi có lý do thiết kế rõ ràng |
| Mac, Linux, Steam, tay cầm | Thêm việc kiểm thử | Sau khi bản Windows ổn định |

## 6. Kiến thức học song song

| Phase | Godot / lập trình | Thiết kế / art / âm thanh |
|---|---|---|
| 0–1 | Introduction, Step by step, *Your first 2D game* (tài liệu chính thức), GDScript cơ bản, static typing, Git | Vòng lặp gameplay, MVP |
| 2 | Resources, `@export`, `class_name`, Inspector | Thiết kế dựa trên data |
| 3 | Signal, `await`, Tween, Control + Container, máy trạng thái | Nhịp lượt, đọc trận |
| 4 | Kế thừa class, utility AI | Thiết kế Boss: báo trước đòn, giai đoạn |
| 5–6 | Kéo-thả trong UI, *Saving games*, ConfigFile | Kinh tế: nguồn vào và chỗ tiêu |
| 7 | Script công cụ, mô phỏng | Đường cong độ khó, chơi thử |
| 8 | AnimatedSprite2D, AnimationPlayer, shader `canvas_item`, particles, bus âm thanh | Pixel art (hướng dẫn của Saint11 / Pedro Medeiros, bảng màu Lospec), "Juice it or lose it", "The Art of Screenshake", chuẩn hóa âm lượng |
| 9 | Theme, điều hướng bằng focus, bản địa hóa | UX: phản hồi, khả năng tiếp cận |
| 10 | Debugger, Profiler, Monitors, Exporting | Kiểm thử trường hợp biên |
| 11–12 | Export preset, CLI, butler | Ảnh quảng bá, trang cửa hàng |

**Cách học hiệu quả với dự án này:**
- Mỗi phase mình giao một bài **"tự tay làm"** nhỏ, ví dụ: thêm một hero trong Inspector, viết một Effect mới, làm một widget.
- Mình review bài của bạn trước khi gộp vào nhánh chính.
- Bạn sẽ đọc code của dự án nhiều hơn là xem video.
