# Kiến trúc phần mềm

> Mục tiêu: chia thành các khối rời nhau, ít phụ thuộc lẫn nhau, dễ test và dễ mở rộng. Không đặt thêm design pattern khi chưa có vấn đề cụ thể cần giải.
> Tên class và file dưới đây là **bản thiết kế**. Chúng được tạo dần theo Phase ([ROADMAP.md](ROADMAP.md)). Muốn đổi tên sau khi đã tạo thì phải ghi lý do vào commit.

## 1. Ba lớp và luật phụ thuộc

```
┌──────────────── Presentation  (game/scenes/) ────────────────┐
│ Node, scene, UI, hoạt ảnh, VFX, âm thanh.                     │
│ ĐỌC trạng thái, GỬI lệnh, PHÁT LẠI sự kiện.                   │
└───────────────┬──────────────────────────────────────────────┘
                │ gọi hàm / nhận danh sách sự kiện
┌───────────────▼──────── Logic  (game/src/) ───────────────────┐
│ Luật chiến đấu, AI, cấp độ, túi đồ, nhiệm vụ, lưu file.      │
│ Kế thừa RefCounted, KHÔNG dùng Node → chạy được không cần     │
│ giao diện, test được.                                         │
└───────────────┬──────────────────────────────────────────────┘
                │ đọc
┌───────────────▼──────── Data  (game/content/*.tres) ──────────┐
│ Định nghĩa tĩnh: hero, chiêu, quái, vật phẩm, màn.            │
│ Không bao giờ bị sửa khi đang chơi.                           │
└──────────────────────────────────────────────────────────────┘
```

**Luật (có lý do):**

1. **Mũi tên chỉ đi xuống.** Logic không biết tới Node hay UI.
   *Lý do:* đây là điều kiện để chạy 1000 trận mô phỏng, test luật trong vài giây, và đổi giao diện mà không đụng tới luật.
2. **Mỗi trạng thái chỉ có một nơi sở hữu.**
   - Tiến trình người chơi thuộc về `PlayerProfile`; trạng thái trận thuộc về `Battle`.
   - UI chỉ đọc và gọi hàm của nơi sở hữu, không tự sửa số.
   *Lý do:* khi có lỗi "vàng bị âm", chỉ cần tìm ở một chỗ.
3. **Luật chơi nằm trong data, không viết cứng trong code.** Thêm hero, chiêu, quái hay màn chỉ là thêm file `.tres`. Chỉ khi xuất hiện *loại* hiệu ứng mới thì mới phải viết code.
4. **Trận đấu trả về danh sách sự kiện**, ví dụ `[{t:"cast"…}, {t:"dmg"…}, {t:"death"…}]`. Phần hình ảnh phát lại danh sách đó theo thứ tự, với tốc độ tùy ý.
   *Lý do:* hoạt ảnh không bao giờ quyết định luật chơi. Có thể tua nhanh, bỏ qua, hoặc phát lại trận.

## 2. Sơ đồ hệ thống

```mermaid
flowchart TB
  subgraph P[Presentation — scenes/]
    SCR[Screens: Title · Home · Heroes · Party · Bag · Stages · Result · Settings]
    BC[BattleController + BattleView + HUD]
    AUD[Audio autoload]
  end
  subgraph L[Logic — src/]
    GAME[Game autoload<br/>vòng đời · chuyển màn hình]
    BAT[Battle core<br/>TurnOrder · Targeting · Damage · Effects]
    AI[EnemyAI]
    META[Party · Inventory · Progression · Rewards]
    QT[QuestTracker]
    SAVE[SaveSystem]
  end
  subgraph D[Data]
    DB[(DB autoload ← content/**/*.tres)]
    PROF[(PlayerProfile)]
  end
  EV{{Events autoload<br/>signal toàn cục}}

  SCR -->|đọc| PROF
  SCR -->|lệnh| META
  SCR -->|goto / start_battle| GAME
  BC -->|act| BAT
  BAT -->|danh sách sự kiện| BC
  BC -->|choose| AI
  AI --> BAT
  BC --> AUD
  SCR --> AUD
  GAME --> BAT
  GAME --> META
  GAME --> SAVE
  BAT --> DB
  META --> DB
  META --> PROF
  SAVE --> PROF
  QT --> PROF
  GAME -.emit.-> EV
  META -.emit.-> EV
  EV -.-> QT
  EV -.-> SCR
```

**Chỉ dùng 4 autoload (đối tượng toàn cục).** Mỗi autoload là một biến toàn cục, nên càng ít càng tốt. Mỗi cái được tạo ở phase đầu tiên cần tới nó: `Game` (Phase 1), `DB` (2), `Events` (5), `Audio` (8).

| Autoload | Giữ gì |
|---|---|
| `Game` | Hồ sơ người chơi hiện tại, chuyển màn hình, mở và kết thúc trận, lưu tự động |
| `DB` | Toàn bộ định nghĩa, tra theo id |
| `Events` | Các signal toàn cục |
| `Audio` | Nhạc và SFX |

## 3. Từng hệ thống

Mỗi hệ thống ghi đủ: **Nhiệm vụ · Phụ thuộc · Thành phần · Giao tiếp · Vào/Ra · Tránh**.

### 3.1 Quản lý màn hình (Scene Management)
- **Nhiệm vụ:** chuyển giữa các màn hình, truyền tham số, hiệu ứng mờ dần khi chuyển, khóa thao tác trong lúc chuyển.
- **Phụ thuộc:** `Game`.
- **Thành phần:**
  - `scenes/main/main.tscn` gồm `ScreenHost` (node chứa màn hình hiện tại) và `Fade` (CanvasLayer + ColorRect).
  - Mỗi màn hình là một scene trong `scenes/screens/`, có hàm `setup(params: Dictionary)`.
- **Giao tiếp:** `Game.goto(&"party", {"stage_id": &"1-3"})`. Màn hình cũ bị giải phóng (`queue_free`), màn hình mới được tạo, gọi `setup()`, rồi gắn vào cây node.
- **Vào/Ra:** id màn hình + tham số → màn hình mới đang hiển thị.
- **Tránh:**
  - Truyền tham số qua biến toàn cục.
  - Màn hình này gọi thẳng vào màn hình kia.
  - Quên giải phóng màn hình cũ (gây rò bộ nhớ, xem Monitors → orphan nodes).

### 3.2 Game Manager (`Game` autoload)
- **Nhiệm vụ:**
  - Khởi động: `DB.load()` → kiểm tra dữ liệu → tải file lưu → áp dụng cài đặt.
  - Giữ `profile`.
  - `start_battle(stage_id)`: lấy đội hình từ hồ sơ + màn → tạo `BattleSetup`.
  - `end_battle(result)`: gọi Rewards/Progression → phát `Events.battle_finished` → lưu tự động.
- **Phụ thuộc:** DB, SaveSystem, Battle, các hệ thống meta.
- **Tránh:** biến `Game` thành nơi chứa tất cả mọi thứ (God object). `Game` chỉ **điều phối**. Luật nằm ở các hệ thống nó gọi tới.

### 3.3 Nhân vật (Character System)
- **Nhiệm vụ:** định nghĩa hero, tính chỉ số cuối cùng, giữ trạng thái hero của người chơi và trạng thái trong trận.
- **Thành phần — bốn tầng, mỗi tầng một việc:**

| Thành phần | Tầng | Nội dung |
|---|---|---|
| `HeroData` (Resource) | Định nghĩa | id, tên, `ClassData`, `StatBlock` gốc, chiêu kèm cấp mở khóa, `SpriteFrames`, chân dung |
| `HeroState` | Được lưu | `hero_id`, `level`, `exp`, `equipment: {slot: item_id}` |
| `StatCalc.final_stats(def, level, items)` | Hàm thuần | Trả về `StatBlock` cuối cùng. Dùng chung cho UI (màn chi tiết) và cho trận đấu |
| `BattleUnit` | Trong trận | HP, MP, buff, DoT, hồi chiêu, hàng, ô, đội |

- **Vào/Ra:** định nghĩa + cấp + trang bị → chỉ số cuối cùng.
- **Tránh:**
  - Một class `Character` làm mọi việc.
  - Lưu cả chỉ số đã tính vào file lưu — chỉ lưu cấp và trang bị, chỉ số tính lại khi cần.
  - Sửa trực tiếp `HeroData` khi đang chạy.

### 3.4 Chiến đấu (Battle System) — lõi
- **Nhiệm vụ:** toàn bộ luật trận đấu, chuyển từ `engine.js`.
- **Thành phần (`src/core/battle/`):**

| File | Việc |
|---|---|
| `battle.gd` | Mặt tiền: `start()`, `act()`, `check()`, `legal_targets()`, `is_over()`, `result()` |
| `battle_state.gd` | Dữ liệu: các unit, vòng, hàng đợi lượt, trạng thái RNG, đợt địch, lịch sử hành động |
| `battle_unit.gd` | Một đơn vị trong trận |
| `turn_order.gd` | Xếp lượt theo SPD, xem trước N lượt |
| `formation.gd` | Luật tiền tuyến: `form()`, `regroup()`, `guarded()`, `cover()` |
| `targeting.gd` | Mục tiêu hợp lệ: tàng hình → luật tiền tuyến → khiêu khích |
| `damage.gd` | Công thức ở [GDD §7.5](GDD.md#75-công-thức-sát-thương-giữ-từ-prototype) |
| `rng.gd` | mulberry32 — cùng thuật toán với prototype nên đối chiếu được kết quả (đã thử: seed 12345 cho 5 số đầu khớp từng chữ số với bản JS) |

- **Giao tiếp:** không có signal. Gọi hàm và nhận lại `Array[Dictionary]` sự kiện.
- **Vào/Ra:** `BattleSetup` (đội, các đợt địch, seed, luật) + chuỗi `BattleAction` → sự kiện + `BattleResult` (thắng/thua, số vòng, ai đã gục, sao).
- **Tránh:**
  - Đặt luật trong hàm callback của hoạt ảnh.
  - Dùng `Timer` hay `await` trong lõi.
  - Gọi `randf()` toàn cục — phá tính tất định.
  - Để float trôi vào HP (luôn `roundi`).
  - Trận không có giới hạn vòng.

### 3.5 Quản lý lượt (Turn Manager)
- **Nhiệm vụ:**
  - Đầu mỗi vòng, xếp các đơn vị còn sống theo SPD giảm dần, bằng nhau thì xét id.
  - Xử lý đầu lượt theo [GDD §7.2](GDD.md#72-lượt-và-vòng): MP, hồi chiêu, hiệu ứng, DoT, Choáng.
  - Bỏ qua đơn vị đã gục hoặc đang Choáng.
- **Ra:** id đơn vị tới lượt, cùng `preview(n)` cho thanh thứ tự trên HUD.
- **Tránh:** thứ tự phụ thuộc thứ tự node trong scene; đổi SPD giữa vòng mà quên tính lại phần xem trước.

### 3.6 Kỹ năng (Skill System)
- **Thành phần:**

| Thành phần | Nội dung |
|---|---|
| `SkillData` (Resource) | `kind` (BASIC/SKILL/ULT), `mp_cost: Vector2i`, `cooldown`, `start_cooldown`, `unlock_level`, `targeting` (ENEMY/ALLY/ALLY_ANY/SELF/ALL_ENEMIES/RANDOM), `effects: Array[Effect]`, `anim`, `vfx`, `sfx` |
| `Effect` (Resource gốc) | Có `to` (TARGET/SELF/ALLIES/ENEMIES/ROW/ROW_OTHERS) và hàm `apply(ctx, targets)` |
| Các lớp con của `Effect` | Mỗi loại một file: `DamageEffect`, `HealEffect`, `ShieldEffect`, `DotEffect`, `BuffEffect`, `CleanseEffect`, `ReviveEffect`, `TauntEffect`, `StealthEffect`, `StunEffect`, `ManaEffect`, `SelfHpEffect` |
| `EffectContext` | Battle, người dùng chiêu, chiêu, mục tiêu chính, danh sách sự kiện, tổng sát thương đã gây |
| Nội tại (Phase 4) | `PassiveData` = sự kiện kích hoạt (`on_battle_start`, `on_turn_start`, `on_hit_taken`, `on_ally_back_hit`, `on_kill`) + `effects`. Nếu Warrior dùng "Chặn Đòn" thì đó là một nội tại `on_ally_back_hit` (chọn trước Phase 4) |

- **Mở rộng:**
  - Thêm chiêu = tạo `.tres` mới và kéo thả các Effect trong Inspector. Không sửa code.
  - Thêm *loại* hiệu ứng = thêm một file `Effect` con. Lõi chiến đấu không cần sửa.
- **Chiêu không hợp lệ:** `check()` trả về `{ok, why}`: thiếu MP, đang hồi chiêu, không có mục tiêu, bị Choáng, chưa mở. UI hiện `why`. `act()` gặp lệnh sai thì báo lỗi (`push_error`) và bỏ qua lệnh, trạng thái giữ nguyên.
- **Tránh:**
  - `if skill.id == "fireball":` — viết riêng cho từng chiêu.
  - Effect tự đọc UI hoặc tự phát âm thanh. Âm thanh và hình ảnh đi theo sự kiện trả về.

### 3.7 AI địch (Enemy AI)
- **Thành phần:**
  - `EnemyAI.choose(battle) -> BattleAction` (hàm thuần).
  - `AIProfile` (Resource): các trọng số `aggression`, `focus_low_hp`, `support`, `debuff`, `randomness`.
  - `EnemyData.phases: Array[BossPhase]`: ngưỡng HP → bộ chiêu mới, AIProfile mới, câu thoại, effect chạy một lần.
- **Cách chọn — chấm điểm từng lựa chọn (utility AI):** xét mọi cặp (chiêu dùng được × mục tiêu hợp lệ). Điểm của mỗi cặp:
  - sát thương dự kiến / HP còn lại của mục tiêu;
  - thưởng lớn nếu hạ được mục tiêu;
  - nhu cầu hồi máu, giải hiệu ứng;
  - giá trị của debuff;
  - nhân với các trọng số của profile;
  - cộng nhiễu từ RNG của trận (vẫn tất định).

  Chọn cặp điểm cao nhất. Báo trước đòn lớn của Boss là một chiêu 2 bước: `charge` rồi `release`.
- **Dùng lại:** cùng hàm này lo việc tự đánh cho người chơi và mô phỏng cân bằng.
- **Tránh:** AI đọc thông tin người chơi không thấy (ví dụ biết trước kết quả RNG); AI nằm trong Node; Boss hai giai đoạn nhảy giai đoạn hai lần trong một đòn (phải đánh dấu giai đoạn đã kích hoạt).

### 3.8 Túi đồ và trang bị (Inventory)
- **Thành phần:**
  - `ItemData`: id, tên, loại (WEAPON/ARMOR/ACCESSORY/CONSUMABLE/MATERIAL), độ hiếm, `stat_mods`, `gear_mods` (đồ đột biến), `effects` (khi dùng), `price`, `max_stack`, `usable_in_battle`.
  - `Inventory` trong hồ sơ: `{item_id: count}`.
  - `Equipment` = `HeroState.equipment`.
  - Hàm: `add`, `remove`, `count`, `equip(hero, item)`, `unequip`, `sell`, `use(item, target)`.
- **Quy tắc:** mặc đồ thì trừ 1 khỏi túi; món cũ đang mặc quay lại túi. Mọi hàm kiểm tra điều kiện trước rồi mới thay đổi dữ liệu, sau đó phát `Events.profile_changed`.
- **Tránh:**
  - Số lượng âm.
  - Một món vừa ở trong túi vừa được mặc — đếm trùng.
  - UI tự sửa Dictionary túi đồ.

### 3.9 Cấp độ và kinh tế (Progression & Economy)
- **Thành phần:**
  - `Progression`: `exp_to_next(level)`, `add_exp(hero_state, n) -> levels_gained`, kiểm tra mở chiêu, kiểm tra mở màn.
  - `Rewards.roll(stage, stars, rng) -> RewardBundle` gồm vàng, EXP, vật phẩm rơi, thưởng lần đầu, hero được mở.
  - `Rewards.apply(profile, bundle)`.
  - Bản 1.0: `Summon.pull(profile, banner_id) -> Array[StringName]`. `BannerData` gồm danh sách hero, tỉ lệ và mốc bảo hiểm. RNG lưu trong `profile`, nên tải lại game không đổi được kết quả.
- **Vào/Ra:** `BattleResult` + `StageData` → `RewardBundle` → hồ sơ được cập nhật, sự kiện lên cấp.
- **Tránh:** công thức nằm rải rác (đặt mọi hằng số kinh tế trong `content/rules.tres`); lên cấp chạy trong UI; vật phẩm rơi dùng RNG không có seed (không test được).

### 3.10 Nhiệm vụ (Quest System)
- **Thành phần:**
  - `QuestData`: loại (CLEAR_STAGE / DEFEAT_ENEMY / WIN_BATTLES / REACH_LEVEL / COLLECT_ITEM), mục tiêu, số lượng, phần thưởng, điều kiện mở.
  - `QuestTracker`: nghe các signal trong `Events`, cộng tiến độ vào `profile.quests[id]`; có hàm `claim(id)`.
- **Tránh:** kiểm tra nhiệm vụ mỗi khung hình; code nhiệm vụ nằm trong trận đấu. Trận đấu không biết nhiệm vụ tồn tại.

### 3.11 Giao diện (UI System)
- **Thành phần:**
  - Các màn hình trong `scenes/screens/`.
  - Thành phần dùng lại trong `scenes/widgets/`: `HpBar`, `HeroCard`, `ItemSlot`, `ConfirmDialog`, `Tooltip`.
  - Một `themes/main_theme.tres` dùng chung.
- **Giao tiếp:**
  - Nút bấm → gọi hàm của hệ thống logic → logic phát `Events.profile_changed` → màn hình tự vẽ lại (`refresh()`).
  - HUD trận đấu nghe signal của `BattleController`.
- **Quy tắc "không nút chết":** mỗi nút phải có hàm xử lý và một test giao diện tối thiểu ở Phase 9. Nút chưa làm thì ẩn đi.
- **Tránh:**
  - Luật chơi trong hàm xử lý nút.
  - UI giữ bản sao dữ liệu rồi quên cập nhật.
  - Đặt vị trí bằng tọa độ cứng — dùng Container.

### 3.12 Âm thanh (Audio System)
- **Thành phần:** autoload `Audio`.
  - `play_music(id, fade := 0.5)`, `play_sfx(id, pitch_jitter := 0.05)`, `set_bus_volume(bus, linear)`.
  - 8 player dùng chung cho SFX.
  - Giới hạn: cùng một SFX không phát quá 3 lần trong 50 ms.
- **Vào:** id âm thanh, ánh xạ qua `content/audio_catalog.tres`. Code không ghi đường dẫn file âm thanh.
- **Tránh:** mỗi node tự tạo `AudioStreamPlayer`; âm lượng tuyến tính đặt thẳng vào dB (phải đổi bằng `linear_to_db()`).

### 3.13 Lưu và tải (Save/Load)
- **Thành phần:**
  - `SaveSystem`: `save(profile)`, `load() -> profile`.
  - `Migrations`: các bước nâng cấp file lưu qua từng phiên bản.
  - `PlayerProfile.to_dict()` / `from_dict()`.
  - Cài đặt lưu riêng bằng `ConfigFile` (`user://settings.cfg`).
- **Định dạng:** `{"version": 3, "saved_at": "...", "profile": {...}}` trong `user://save_1.json`.
- **An toàn:**
  1. Ghi vào `save_1.tmp`.
  2. Đọc lại để kiểm tra.
  3. Đổi tên file cũ thành `save_1.bak`.
  4. Đổi tên `.tmp` thành `.json`.
- **Khi tải:**
  - Đọc hỏng → thử bản `.bak` → vẫn hỏng thì tạo hồ sơ mới và báo cho người chơi. Không bao giờ ghi đè lên file hỏng.
  - Áp các migration lần lượt từ `version` của file lên phiên bản hiện tại.
  - id không còn trong DB (nội dung đã bị xóa) thì bỏ qua và ghi cảnh báo.
  - Trường bị thiếu thì dùng giá trị mặc định.
- **Lưu ý của Godot:** `JSON.parse_string` trả **mọi số thành float**, nên khi đọc phải ép lại `int()`.
- **Tránh:** lưu thẳng Node hoặc Resource (`var_to_str`, `store_var` có object) — lỗ hổng bảo mật và dính chặt vào phiên bản Godot; lưu dữ liệu định nghĩa vào file lưu.

### 3.14 Hệ thống sự kiện (Event System)
- **Ba kênh, mỗi kênh một mục đích:**
  1. **Signal cục bộ:** node con báo lên node cha, ví dụ `SkillButton.pressed_skill(id)`.
  2. **`Events` autoload**, chỉ cho thông báo xuyên hệ thống: `battle_finished(result)`, `stage_cleared(stage_id, stars)`, `enemy_defeated(enemy_id)`, `hero_leveled(hero_id, level)`, `item_gained(item_id, n)`, `profile_changed()`, `settings_changed()`.
  3. **Danh sách sự kiện của trận:** để phát lại theo thứ tự và theo nhịp hoạt ảnh. Không dùng signal cho việc này.
- **Tránh:**
  - Mọi thứ đi qua bus toàn cục (khó lần theo ai gọi ai).
  - Signal không ghi kiểu tham số.
  - Nối signal toàn cục vào lambda. Hãy nối vào **method** của node: Godot tự gỡ kết nối khi node bị giải phóng, và cũng dễ lần theo hơn.

### 3.15 Quản lý dữ liệu và tài nguyên (Resource/Data Management)
- **Thành phần:**
  - `DB` autoload quét từng thư mục `content/heroes/`, `content/skills/`… bằng **`ResourceLoader.list_directory()`**, nạp từng file và dựng các bảng tra `{id: def}`.
  - Thêm nội dung chỉ cần thả file `.tres` vào đúng thư mục. Không có file danh sách nào phải cập nhật tay.
- **Vì sao `list_directory` mà không phải `DirAccess.get_files_at`:** đã chạy thử trên Godot 4.7.2 và 4.8 với bản đóng gói `.pck` (giống bản phát hành).
  - `DirAccess.get_files_at` trả về `knight.tres.remap`.
  - `ResourceLoader.list_directory` trả về đúng `knight.tres` và nạp được.
- **Kiểm tra lúc khởi động (và trong test):** id không trùng; mọi tham chiếu tồn tại; chiêu nào cũng có ít nhất một effect; màn nào cũng có ít nhất một đợt địch; hệ số không âm.
- **Tránh:** **sửa Resource dùng chung lúc chạy.** `BattleUnit` copy chỉ số ra biến riêng; cần sửa Resource thì `duplicate()` trước. Đường dẫn file viết cứng trong code — chỉ dùng id.

## 4. Máy trạng thái của trận đấu

Phía **logic** (`Battle`) — mọi luật nằm ở đây:

```mermaid
stateDiagram-v2
  [*] --> Setup
  Setup --> RoundStart: xếp đội hình, tiền tuyến
  RoundStart --> TurnStart: TurnOrder lấy đơn vị kế tiếp
  TurnStart --> TurnStart: gục / Choáng → bỏ lượt
  TurnStart --> AwaitAction: chờ lệnh (người hoặc AI)
  AwaitAction --> Resolve: act(action) hợp lệ
  AwaitAction --> AwaitAction: lệnh sai → báo lỗi, không đổi gì
  Resolve --> CheckEnd: chạy effects, đôn hàng
  CheckEnd --> TurnStart: còn đơn vị trong vòng
  CheckEnd --> RoundStart: hết vòng (vòng > 30 → Defeat)
  CheckEnd --> NextWave: hết địch, còn đợt
  NextWave --> RoundStart
  CheckEnd --> Victory
  CheckEnd --> Defeat
  Victory --> [*]
  Defeat --> [*]
```

`start()` và `act()` chạy tới trạng thái `AwaitAction` kế tiếp hoặc tới kết thúc, rồi trả về các sự kiện phát sinh trên đường đi.

Phía **hình ảnh** (`BattleController`, một Node) chỉ là một vòng lặp `await`, không chứa luật:

```gdscript
# scenes/screens/battle/battle_controller.gd — mã giả
func run() -> void:
    await view.play(battle.start())                  # khóa thao tác trong lúc phát
    while not battle.is_over():
        var action: BattleAction
        if battle.current_unit().is_player and not auto_mode:
            hud.show_actions(battle)                 # nút có why và sát thương dự kiến
            action = await hud.action_chosen         # signal mang theo BattleAction
        else:
            action = EnemyAI.choose(battle)
        await view.play(battle.act(action))
    Game.end_battle(battle.result())
```

## 5. Mô hình dữ liệu (rút gọn)

```gdscript
# src/defs/hero_data.gd
class_name HeroData extends Resource
@export var id: StringName
@export var display_name: String
@export var hero_class: ClassData
@export var base: StatBlock
@export var skills: Array[SkillData]
@export var passives: Array[PassiveData]
@export var frames: SpriteFrames
@export var portrait: Texture2D

# src/core/effects/damage_effect.gd
class_name DamageEffect extends Effect
@export var power := 1.0          # hệ số chiêu
@export var magic := false
@export var hits := 1
@export var lifesteal := 0.0
@export var crit_if_back := false
func apply(ctx: EffectContext, targets: Array[BattleUnit]) -> void:
    for t in targets:
        for i in hits:
            ctx.battle.hit(ctx, t, self)   # công thức nằm ở damage.gd, dùng chung
```

```jsonc
// user://save_1.json
{ "version": 1, "saved_at": "2026-12-10T20:00:00",
  "profile": { "gold": 1200,
    "heroes": { "knight": { "level": 7, "exp": 140, "equipment": { "weapon": "iron_mace" } } },
    "party": ["knight", "crimson", "twinblade", "ranger", "bloodfire", "saintess"],
    "inventory": { "potion_s": 4, "iron_mace": 0 },
    "stages": { "1-1": { "stars": 3 }, "1-2": { "stars": 1 } },
    "quests": { "q_clear_1_5": { "progress": 0, "claimed": false } } } }
```

## 6. Cấu trúc thư mục

```
Game/                              ← repo
├─ docs/                           GDD · TECH · ARCHITECTURE · ROADMAP
├─ prototype/web/                  bản web hiện tại (chuyển vào ở Phase 1) — dùng làm tham chiếu luật
├─ tools/                          script phụ trợ ngoài engine (chuyển dữ liệu, xuất golden test)
├─ CREDITS.md                      mọi tài nguyên bên ngoài + giấy phép
└─ game/                           ← PROJECT GODOT: mở game/project.godot
   ├─ project.godot
   ├─ src/
   │  ├─ autoload/   game.gd · db.gd · events.gd · audio.gd
   │  ├─ defs/       hero_data.gd · class_data.gd · stat_block.gd · skill_data.gd · passive_data.gd
   │  │              enemy_data.gd · boss_phase.gd · ai_profile.gd · item_data.gd · stage_data.gd
   │  │              wave_data.gd · quest_data.gd · rules_data.gd
   │  ├─ core/
   │  │  ├─ battle/  battle.gd · battle_state.gd · battle_unit.gd · turn_order.gd · formation.gd
   │  │  │           targeting.gd · damage.gd · rng.gd · battle_action.gd
   │  │  ├─ effects/ effect.gd · effect_context.gd · damage_effect.gd · heal_effect.gd · … (mỗi loại một file)
   │  │  └─ ai/      enemy_ai.gd
   │  ├─ meta/       player_profile.gd · hero_state.gd · stat_calc.gd · inventory.gd · party.gd
   │  │              progression.gd · rewards.gd · quest_tracker.gd
   │  └─ save/       save_system.gd · migrations.gd
   ├─ content/       rules.tres · audio_catalog.tres
   │                 classes/ · heroes/ · skills/ · enemies/ · items/ · stages/ · quests/
   ├─ scenes/
   │  ├─ main/       main.tscn (ScreenHost + Fade)
   │  ├─ screens/    title/ · home/ · heroes/ · hero_detail/ · party/ · bag/ · stages/
   │  │              battle/ · result/ · quests/ · settings/      (mỗi thư mục: .tscn + .gd cùng tên)
   │  ├─ battle/     unit_view · damage_number · turn_bar · skill_button · target_marker
   │  └─ widgets/    hp_bar · hero_card · item_slot · confirm_dialog · tooltip
   ├─ assets/
   │  ├─ sprites/    heroes/<id>/<id>.aseprite · enemies/ · vfx/ · ui/ · backgrounds/
   │  ├─ audio/      music/ · sfx/
   │  ├─ fonts/
   │  └─ third_party/<gói>/   (kèm LICENSE của gói)
   ├─ shaders/       hit_flash.gdshader
   ├─ themes/        main_theme.tres
   ├─ addons/        AsepriteWizard
   └─ tests/         run_tests.gd · test_damage.gd · test_formation.gd · test_save.gd · golden/*.json
```

## 7. Ranh giới: ai được gọi ai

| Từ \ Tới | defs / content | core | meta | save | autoload | scenes |
|---|---|---|---|---|---|---|
| **core** | đọc | ✓ | ✗ | ✗ | ✗ | ✗ |
| **meta** | đọc | tạo `BattleSetup` | ✓ | ✗ | chỉ `Events.emit` | ✗ |
| **save** | đọc (kiểm id) | ✗ | `to_dict` / `from_dict` | ✓ | ✗ | ✗ |
| **autoload** | ✓ | ✓ | ✓ | ✓ | ✓ | `ScreenHost` |
| **scenes** | đọc | gọi API công khai | gọi API công khai | ✗ (qua `Game`) | ✓ | widgets |

Ô ✗ nghĩa là test kiến trúc ở Phase 10 sẽ quét `src/core` và báo lỗi nếu thấy `Node`, `get_tree`, `Events` hay `Input`.

## 8. Quy chuẩn

### Code (theo GDScript style guide chính thức)
- **File, thư mục:** `snake_case` (`battle_unit.gd`, `hero_card.tscn`). Script đặt cùng tên và cùng chỗ với scene của nó.
- **Tên:**

| Loại | Kiểu viết | Ví dụ |
|---|---|---|
| `class_name`, node trong cây | `PascalCase` | `BattleUnit` |
| Hàm, biến | `snake_case` | `final_stats` |
| Thành phần riêng tư | gạch dưới đầu | `_queue` |
| Hằng số | `CONSTANT_CASE` | `MAX_ROUNDS` |
| Enum | tên `PascalCase`, giá trị `CONSTANT_CASE` | |
| Signal | thì quá khứ | `hp_changed`, `battle_finished` |

- **Luôn ghi kiểu** cho biến, tham số, giá trị trả về và mảng (`Array[BattleUnit]`).
- **Thứ tự trong file:** `class_name` / `extends` → signal → enum → hằng → `@export` → biến → `_ready` → hàm công khai → hàm riêng tư.
- **Một file một trách nhiệm.** Quá ~300 dòng thì cân nhắc tách. Không có class chỉ để "phòng khi sau này".
- **Comment giải thích *vì sao*,** không giải thích *làm gì*. Hàm công khai có `##` (doc comment, hiện trong editor).
- **Không số ma thuật:** hệ số luật nằm trong `rules.tres` hoặc trong data.
- **Lỗi:**
  - Lỗi dữ liệu thì `push_error` kèm id cụ thể.
  - Lệnh sai từ UI thì trả `{ok: false, why}`.
  - Không bao giờ `assert` cho dữ liệu đến từ người chơi hoặc từ file lưu — bản phát hành bỏ qua mọi `assert`.
- **Commit:** `<khu vực>: <việc đã làm>`, ví dụ `battle: thêm Choáng và miễn Choáng 1 lượt`. Test phải xanh trước khi commit.

### Tài nguyên
- **id** (`knight`, `iron_mace`, `1-3`) là `snake_case` và **không bao giờ đổi** sau khi đã xuất hiện trong file lưu. Đổi tên hiển thị thì sửa `display_name`.
- **Tên file:** `<loại>_<tên>[_<biến thể>][_<số>]`. Ví dụ:
  - `hero_knight.aseprite`
  - `enemy_slime_red.aseprite`
  - `vfx_hit_spark.png`
  - `ui_button_primary.png`
  - `bg_ch1_forest_l0.png`
  - `sfx_hit_blade_01.wav`
  - `music_battle_boss.ogg`
- **Kích thước:**
  - Nền: 480×270.
  - Hero: khung 64×64 (100×100 nếu dùng gói Tiny RPG).
  - Boss: tối đa 128×128.
  - Icon: 16×16.
  - Chân dung: 48×48.
  - Kích thước khung lấy theo bội số 8.
- **Phiên bản:**
  - Không đặt tên kiểu `final_v2`. Lịch sử đã có Git lo.
  - File gốc (`.aseprite`, file dự án nhạc) được commit cạnh file xuất.
- **Giấy phép:** mọi thứ trong `third_party/` phải có `LICENSE` đi kèm và một dòng trong `CREDITS.md`. Chưa rõ giấy phép thì không được commit lên repo công khai.
