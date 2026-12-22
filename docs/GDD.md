# Lời Thề Tiền Tuyến — Game Design Document v0.1

> Bản nháp Phase 0 · 2026-12-10. Mọi con số dưới đây chỉ là điểm xuất phát. Chúng sẽ được chỉnh ở Phase 11 bằng mô phỏng (cho máy tự đánh hàng trăm trận).
> Đọc kèm: [TECH.md](TECH.md) (công cụ), [ARCHITECTURE.md](ARCHITECTURE.md) (kiến trúc), [ROADMAP.md](ROADMAP.md) (các giai đoạn).

## 0. Tóm tắt một câu

Lời Thề Tiền Tuyến là RPG chiến thuật theo lượt, pixel art 2D. Người chơi thu thập anh hùng thuộc 6 class, xếp đội 6 người theo luật **Tiền Tuyến**, rồi vượt các chương màn chơi kết thúc bằng Boss nhiều giai đoạn.

**Điểm riêng của game** — giữ lại từ prototype vì đã chơi thử và thấy hay:

1. **Tiền tuyến theo class.** Đội hình tự xếp theo class.
   - Tanker và Warrior đứng đầu và che hàng sau: hàng sau chỉ nhận 70% sát thương. Riêng Assassin đánh hàng sau với 90% sát thương.
   - Mất hết người che thì hàng sau bị hở.
2. **Mana co giãn.** Chi phí chiêu được tung ngẫu nhiên trong khoảng `[min, max]` ở đầu mỗi lượt. Người chơi phải canh lúc chiêu "rẻ" để dùng.
3. **Trang bị đột biến.** Trang bị có thể đổi luật chơi, ví dụ:
   - khóa chi phí MP ở mức thấp nhất;
   - độc lây sang cả hàng;
   - chiêu đơn thể đánh trúng cả hàng.

## 1. Vòng lặp gameplay chính (Core Gameplay Loop)

| Tầng | Thời lượng | Vòng lặp |
|---|---|---|
| **Trận** | 2–5 phút | Xem thanh thứ tự lượt → chọn hành động và mục tiêu (nút có xem trước sát thương) → xem kết quả → điều chỉnh chiến thuật |
| **Phiên chơi** | 15–30 phút | Chọn màn → xếp đội → đánh 1–3 đợt địch (wave) → nhận thưởng → nâng cấp (lên cấp, trang bị) → màn kế tiếp |
| **Dài hạn** | nhiều ngày | Mở chương mới, chiêu mộ anh hùng, hạ Boss, làm nhiệm vụ, lấy 3 sao mọi màn |

Nguyên tắc giữ người chơi: mỗi trận phải cho ít nhất một thứ đáng giá (EXP, đồ, mảnh hồn, mở khóa). Nhờ vậy luôn có việc nâng cấp nào đó để làm trước màn sau.

## 2. Luồng màn hình (Game Flow)

```mermaid
flowchart LR
  Boot --> Title
  Title -->|Chơi tiếp / Mới| Home
  Title --> Settings
  Home --> Heroes[Bộ sưu tập] --> Detail[Chi tiết hero<br/>trang bị · chiêu] --> Heroes
  Home --> Party[Đội hình]
  Home --> Bag[Túi đồ]
  Home --> Quests[Nhiệm vụ]
  Home --> Stages[Chọn màn] --> Prep[Xem màn + chỉnh đội] --> Battle
  Battle -->|thắng| Victory --> Home
  Battle -->|thua / rút lui| Defeat --> Home
  Victory -->|Màn tiếp| Prep
  Defeat -->|Đánh lại| Prep
```

- **Trong trận** có menu tạm dừng: Tiếp tục / Cài đặt / Rút lui.
- **Cài đặt** mở được từ mọi màn hình (phím Esc).
- **Lưu tự động** sau mỗi trận và mỗi lần đổi đội hình hoặc trang bị.

## 3. Điều kiện thắng / thua

- **Thắng trận:** hạ toàn bộ địch của đợt cuối.
- **Chuyển đợt (wave):**
  - Giữ nguyên HP và MP.
  - Xóa buff, debuff và hiệu ứng mất máu theo lượt (gọi tắt DoT — Độc, Chảy máu).
  - Cộng 20 MP. Hero đã gục vẫn gục.
- **Thua trận:** cả đội gục, hoặc quá **30 vòng** (để trận không kéo dài vô hạn), hoặc người chơi bấm Rút lui.
- **Phạt khi thua:** không có, chỉ mất thời gian. Bản 1 không có thể lực / năng lượng: đây là game offline, không cần cơ chế giữ chân kiểu game online.
- **Hero gục:** chỉ gục trong trận đó, không chết vĩnh viễn.
- **Sao của màn:**
  - ★: thắng.
  - ★★: thắng và không ai gục.
  - ★★★: thắng trong số vòng tối đa `N` (mỗi màn có `N` riêng).
- **Kết thúc màn:** hiện màn hình kết quả.
  - Nội dung: thưởng, thanh EXP từng hero chạy lên, thông báo lên cấp hoặc mở khóa.
  - Nút: [Màn tiếp] [Đánh lại] [Về nhà].
- **Kết thúc game (bản 1):** hạ Boss chương cuối thì hiện credits. Sau đó vẫn chơi tiếp được để lấy 3 sao và cày.

## 4. Phát triển nhân vật (Progression)

| Nguồn sức mạnh | Cách mở | Tác dụng | Bản |
|---|---|---|---|
| Cấp hero | EXP sau trận, Sách EXP | Chỉ số = gốc × (1 + 0,08 × (cấp − 1)) | MVP (tối đa cấp 20) |
| Mở chiêu theo cấp | Lên cấp | Cấp 1: đánh thường + chiêu; cấp 5: Tuyệt kỹ | MVP |
| Trang bị | Rơi từ màn, mua ở cửa hàng | 3 ô: Vũ khí, Giáp, Phụ kiện (phụ kiện có thể là đồ đột biến) | MVP |
| Cường hóa trang bị +1…+5 | Vàng + Đá cường hóa | +8% chỉ số của món đồ mỗi bậc | Secondary |
| Chiêu mộ hero | Thưởng lần đầu qua màn (MVP); triệu hồi (gacha), cửa hàng hero, gom mảnh hồn (bản 1.0) | Thêm hero vào bộ sưu tập | MVP / Secondary |
| Nâng cấp chiêu | Vàng + sách chiêu | +10% hệ số chiêu mỗi bậc | Secondary |
| Thức tỉnh / sao | Mảnh hồn trùng | Mở nội tại thứ 2 | Advanced |

- **EXP cần để lên cấp:** `exp_to_next(L) = round(20 × L^1.5)`. Cấp 1 cần 20, cấp 5 cần 224, cấp 10 cần 632, cấp 19 cần 1 656.
- **EXP một màn:** `20 + 15 × cấp đề xuất`, mỗi hero xuất trận nhận đủ phần này. Hero dự bị không nhận, muốn lên cấp thì dùng Sách EXP.
- **Mở nội dung:**
  - Màn `n+1` mở khi qua màn `n`; chương mới mở khi hạ Boss chương trước.
  - Tính năng cũng mở dần, đồng thời làm luôn phần hướng dẫn: Túi đồ mở sau màn 1-2, Trang bị sau 1-3, Nhiệm vụ sau 1-5.
- **Triệu hồi (gacha) bằng tiền trong game — bản 1.0** (bạn chọn ngày 2026-12-22). Chỉ dùng tiền kiếm được khi chơi, không dùng tiền thật; chạy offline.
  - Dùng **Ngọc Triệu Hồi**, kiếm từ màn, nhiệm vụ và sao.
  - Hiện rõ tỉ lệ ra từng hero.
  - Có **bảo hiểm**: sau một số lượt quay mà chưa ra hero hiếm thì lượt kế tiếp chắc chắn ra.
  - Trùng hero thì đổi thành mảnh hồn.
  - Bộ sinh số ngẫu nhiên của triệu hồi lưu trong file lưu, nên tải lại game không quay lại được kết quả khác.
  - **Cửa hàng hero** bán mảnh hồn, cho ai muốn chắc chắn có đúng hero mình cần.
  - MVP chưa có triệu hồi: 6 hero mở khi qua màn.

## 5. Đường cong độ khó (Difficulty Curve)

- **Cấp đề xuất:** màn `i` của chương `c` có cấp đề xuất = `1 + 12 × (c − 1) + 1,1 × (i − 1)`. Quái có cấp bằng cấp đề xuất và dùng chung công thức chỉ số với hero.
- **Hình răng cưa.**
  - Độ khó tăng dần trong chương, vọt lên ở màn Boss, rồi hạ xuống ở màn đầu chương sau.
  - Mục đích: người chơi có cảm giác mạnh lên trước khi bị thử thách lại.

```
độ khó ▲            Boss              Boss
       │           ╱│               ╱│
       │        ╱╱  │            ╱╱  │
       │     ╱╱     │         ╱╱     │
       │  ╱╱        │╲     ╱╱        │
       │╱╱          │ ╲ ╱╱           │
       └──────────────────────────────────▶ màn
         Chương 1        Chương 2
```

- **Mỗi 1–2 màn dạy thêm một cơ chế (chương 1):**
  - 1-1: đánh thường
  - 1-2: chiêu và MP
  - 1-3: tiền tuyến che hàng sau
  - 1-4: Độc / DoT
  - 1-5: mini-boss có Khiêu khích
  - 1-6: sát thủ địch đánh hàng sau
  - 1-7: healer địch giải hiệu ứng
  - 1-8: nhiều đợt địch
  - 1-9: pháp sư địch gây debuff
  - 1-10: Boss 2 giai đoạn
- **Đo độ khó bằng mô phỏng.** Lõi chiến đấu chạy không cần giao diện, nên có thể cho máy tự đánh 200 trận mỗi màn, với một đội chuẩn ở cấp đề xuất. Tỉ lệ thắng nhắm tới:

| Loại màn | Tỉ lệ thắng mục tiêu |
|---|---|
| Màn thường | 85–95% |
| Mini-boss | 70–80% |
| Boss | 55–70% |

  AI đánh kém hơn người, nên người chơi sẽ thấy dễ hơn các con số này một chút.

## 6. Kinh tế (Economy)

| Tài nguyên | Nguồn (vào) | Chỗ tiêu (ra) | Bản |
|---|---|---|---|
| **Vàng** | Thưởng màn, bán đồ | Mua vật phẩm, cường hóa, nâng chiêu | MVP (mua/bán) |
| **EXP** | Thưởng màn | Lên cấp (tự động) | MVP |
| **Sách EXP** (nhỏ/vừa/lớn) | Rơi từ màn, nhiệm vụ | Cho EXP hero dự bị | MVP |
| **Vật phẩm tiêu hao** (bình máu, bình mana, thuốc giải) | Rơi đồ, cửa hàng | Dùng trong trận, tối đa 3 lần mỗi trận | MVP |
| **Trang bị** | Rơi đồ, thưởng lần đầu, cửa hàng | Mặc, bán | MVP |
| **Đá cường hóa** | Rơi đồ | Cường hóa | Secondary |
| **Mảnh hồn** (riêng từng hero) | Màn chỉ định, nhiệm vụ, triệu hồi trùng, cửa hàng hero | Đủ 30 mảnh thì chiêu mộ | Secondary |
| **Ngọc Triệu Hồi** | Thưởng màn, nhiệm vụ, phần thưởng theo sao | Triệu hồi (gacha) | Secondary |

- Bản đầu không có tiền nạp, không mua bằng tiền thật, không có năng lượng. Muốn thêm tiền thật thì làm sau bản 1.0 (xem ROADMAP §5).
- Giá bán = 40% giá mua, để người chơi không mua đi bán lại kiếm lời.
- Nhịp mục tiêu: cứ khoảng 2 màn, người chơi đủ tiền cho một nâng cấp đáng kể. Sẽ kiểm bằng bảng tính ở Phase 7.
- Túi đồ:
  - MVP không giới hạn: vật phẩm cộng dồn tối đa 99, trang bị đếm theo số lượng.
  - Chỉ thêm giới hạn nếu thấy cần để buộc người chơi phải chọn lọc.

## 7. Thiết kế chiến đấu (Combat Design)

### 7.1 Nguyên tắc

1. **Dễ đọc.**
   - Nút chiêu hiện trước sát thương dự kiến.
   - Nút bị mờ phải nói rõ lý do: thiếu MP, đang hồi chiêu, hoặc không có mục tiêu.
   - Nhật ký trận ghi cả công thức đã tính.
2. **Đội hình là quyết định quan trọng nhất.** Xếp ai che tiền tuyến, ai ở hàng sau, ai dự bị lên thay.
3. **Mỗi class có vai trò và có khắc chế.** Không có class nào thắng mọi class khác.
4. **Quyết định có giá.** Đánh thường thì tích MP; chiêu thì tốn MP và có thời gian hồi.
5. **Cơ chế mạnh nào cũng phải có cách chống:**
   - Khiêu khích bị Tàng hình né.
   - Độc bị Healer giải.
   - Tiền tuyến bị Archer xuyên giáp, bị Assassin đánh vòng ra sau.
6. **Ngẫu nhiên có kiểm soát.**
   - Ngẫu nhiên chỉ ở chí mạng, né đòn và chi phí MP, đều có xác suất hiển thị.
   - Bộ sinh số ngẫu nhiên (RNG) dùng seed: cùng seed và cùng chuỗi hành động thì cho đúng cùng kết quả. Nhờ vậy test được và phát lại được.
7. **Không khống chế vĩnh viễn.** Hero vừa hết Choáng được miễn Choáng 1 lượt. Boss có kháng hiệu ứng cao.

### 7.2 Lượt và vòng

- **Thứ tự lượt:** mỗi vòng, xếp mọi đơn vị còn sống theo SPD giảm dần. Bằng SPD thì xét theo id, để thứ tự luôn cố định. Thanh thứ tự lượt hiện ~8 lượt tiếp theo.
- **Đầu lượt của một đơn vị:**
  1. +10 MP.
  2. Giảm 1 lượt hồi chiêu.
  3. Trừ thời gian còn lại của buff/debuff.
  4. DoT gây sát thương.
  5. Tung lại chi phí MP cho các chiêu.
  6. Nếu đang Choáng thì mất lượt.

### 7.3 Hành động

| Hành động | Chi phí | Ghi chú |
|---|---|---|
| Đánh thường | 0 | +20 MP |
| Chiêu (Skill) | MP tung trong `[min,max]`; có hồi chiêu | Lượt nào tung trúng 1/3 thấp của khoảng là "rẻ", có đánh dấu trên nút |
| Tuyệt kỹ (Ult) | MP lớn; hồi chiêu dài; mở ở cấp 5 | Lần dùng đầu tiên phải chờ (`startCd`) |
| **Phòng thủ** *(mới)* | 0 | Nhận ít hơn 50% sát thương cho tới lượt sau của mình, +15 MP |
| **Vật phẩm** *(mới)* | Mất lượt | Túi đồ dùng chung cả đội, tối đa 3 lần mỗi trận |
| Rút lui | — | Thua trận, không mất gì |

### 7.4 Chỉ số

| Chỉ số | Ý nghĩa |
|---|---|
| HP / MP | Máu, năng lượng (MP tối đa 100, mỗi trận bắt đầu với 30) |
| ATK / MAG | Công vật lý / phép |
| ARMOR / RES | Giáp (giảm sát thương vật lý) / kháng phép |
| PEN | Xuyên giáp: bỏ qua bao nhiêu phần trăm giáp — thế mạnh của Archer |
| CRIT / CRIT DMG | Tỉ lệ chí mạng / hệ số sát thương khi chí mạng |
| SPD | Quyết định thứ tự lượt |
| **EVA** *(mới)* | Tỉ lệ né đòn đơn thể, chủ yếu ở Assassin. Đòn đánh cả đội (AoE) và DoT không né được |
| **EFF RES** *(mới)* | Xác suất kháng debuff và khống chế |
| THORNS | Phản lại một phần sát thương cận chiến nhận vào, chủ yếu ở Tanker |

### 7.5 Công thức sát thương (giữ từ prototype)

```
gốc        = (ATK hoặc MAG) × hệ số chiêu × (1 + tổng buff công)
chí mạng   = × CRIT DMG nếu trúng (xác suất CRIT)
giảm vật lý = 100 / (100 + giáp × (1 + buff giáp) × (1 − PEN))
giảm phép   = 100 / (100 + RES)
che chắn   = × 0,7 nếu mục tiêu ở hàng sau và đội nó còn Tanker/Warrior ở tiền tuyến (× 0,9 nếu kẻ đánh là Assassin)
phòng thủ  = × 0,5 nếu mục tiêu đang Phòng thủ
sát thương = max(1, làm tròn(gốc × chí mạng × giảm × che chắn × phòng thủ × hệ số trang bị))
```

Ví dụ: Hiệp Sĩ có 170 giáp. Một đòn hệ số 100% đánh vào Hiệp Sĩ:

| Người đánh | ATK | PEN | Giáp còn lại | Tính | Sát thương |
|---|---|---|---|---|---|
| Kiểm Lâm (Archer) | 120 | 60% | 68 | 120 × 100/168 | **≈ 71** |
| Song Đao (Assassin) | 155 | 0% | 170 | 155 × 100/270 | **≈ 57** |

Archer khắc Tanker, dù ATK thấp hơn.

### 7.6 Hiệu ứng trạng thái

| Hiệu ứng | Loại | Quy tắc |
|---|---|---|
| Độc / Chảy máu | DoT | Mất % HP tối đa mỗi lượt. Bị dính lại cùng loại thì làm mới thời gian, không cộng dồn |
| Choáng *(mới)* | Khống chế | Mất lượt. Hết Choáng thì miễn Choáng 1 lượt |
| Khiêu khích | Khống chế | Địch đánh đơn thể buộc phải nhắm vào kẻ khiêu khích |
| Tàng hình | Buff | Không bị chọn làm mục tiêu đơn thể; khiêu khích của địch không ép được |
| Khiên | Buff | Hấp thụ sát thương, hết sau 2 lượt |
| Tăng/giảm công, giáp, tốc | Buff / Debuff | Phần trăm cộng dồn, có thời hạn. Giải hiệu ứng xấu thì xóa mọi debuff và DoT |
| Phòng thủ *(mới)* | Trạng thái | ×0,5 sát thương nhận vào tới lượt sau của mình |

Debuff và khống chế phải qua bước kiểm tra kháng: xác suất trúng = `1 − EFF RES` của mục tiêu.

### 7.7 Class

| Class | Hàng | Vai trò | Mạnh khi | Yếu trước |
|---|---|---|---|---|
| Tanker | Tiền tuyến, che hàng sau | Giữ tuyến, khiêu khích, khiên, phản đòn | Đội địch nhiều cận chiến | Archer (xuyên giáp), Mage (phép bỏ qua giáp) |
| Warrior | Tiền tuyến, che hàng sau | Lai Tanker và Assassin: khá bền, sát thương khá | Cần cả bền lẫn đánh | — (cần cơ chế riêng, xem dưới) |
| Assassin | Tiền tuyến, **không** che | Chí mạng cao, đánh hàng sau với 90% | Hàng sau địch mỏng máu | Tanker khiêu khích, sát thương phản đòn |
| Archer | Hàng sau | Xuyên giáp, Độc theo % máu | Địch giáp dày | Bị Assassin đánh tới |
| Mage | Hàng sau | Phép, debuff (phá giáp, suy yếu), đòn đánh cả đội | Địch đông | Healer giải hiệu ứng; máu mỏng |
| Healer | Hàng sau | Hồi máu, giải hiệu ứng xấu, buff, bơm MP, hồi sinh | Trận dài | Bị dồn sát thương nhanh |

**Cơ chế riêng cho Warrior — chưa chọn, quyết trước Phase 4** (lúc làm hệ thống nội tại). Một ứng viên là "Chặn Đòn": khi một Assassin địch đánh vào hàng sau, Warrior đang ở tiền tuyến:
- lao ra đỡ đòn và nhận 60% sát thương thay cho đồng đội;
- phản công 50% ATK;
- mỗi vòng dùng được 1 lần.

Cơ chế này khiến Warrior là lựa chọn hàng đầu khi gặp đội sát thủ, trong khi Tanker mạnh trước đội đánh trực diện.

### 7.8 Kẻ địch và Boss

- **Quái thường** dùng cùng hệ class và hiệu ứng với hero, cộng thêm chiêu chỉ quái mới có. Khác nhau ở bộ chỉ số và cách hành xử của AI:
  - hung hăng: nhắm kẻ ít máu nhất;
  - bảo vệ: khiêu khích, dựng khiên;
  - phá rối: gây debuff;
  - hỗ trợ: hồi máu, giải hiệu ứng.
- **Boss** có các giai đoạn đổi ở ngưỡng HP, ví dụ 60% và 30%.
  - Khi sang giai đoạn mới, Boss có thể đổi bộ chiêu, đổi cách hành xử, gọi đệ tử, kèm một câu thoại.
  - **Báo trước đòn lớn:** Boss "tụ lực" 1 lượt trước khi tung đòn mạnh. Người chơi có cơ hội phản ứng: Phòng thủ, Khiêu khích, dựng khiên, hoặc dồn sát thương để kết liễu trước.
  - Boss kháng khống chế 50% và không bị Choáng quá 1 lần mỗi 3 vòng.

## 8. Định hướng hình ảnh (Art Direction)

- **Độ phân giải gốc 480×270 (16:9).** Màn hình chỉ phóng to theo bội số nguyên: ×2 = 960×540, ×3, ×4 = 1920×1080. Nhờ vậy điểm ảnh luôn vuông và sắc.
- **Nhân vật:**
  - Thân cao khoảng 28–40 px. Khung hình đủ chứa vũ khí và đòn đánh: 64×64, hoặc 100×100 nếu dùng gói Tiny RPG.
  - Boss cao 64–128 px.
  - Mọi nhân vật dùng chung một tỉ lệ phóng; không xoay hay co giãn sprite nhân vật.
- **Màu:**
  - Một bảng màu chung (tối đa ~48 màu, chọn trên lospec.com); mỗi nhân vật dùng 12–16 màu.
  - Viền tối nhưng không đen tuyền. Ánh sáng chiếu từ trên-trái.
- **Hình bóng (silhouette) — nhìn bóng đen cũng phải đoán được class:**

| Class | Hình bóng |
|---|---|
| Tanker | Khối rộng, khiên to |
| Warrior | Vũ khí hai tay vượt khỏi đầu |
| Assassin | Mảnh, khom người, hai vũ khí ngắn |
| Archer | Cung dài |
| Mage | Mũ hoặc trượng có quả cầu sáng |
| Healer | Áo choàng dài, vầng sáng |

- **Hoạt ảnh tối thiểu cho mỗi nhân vật:**

| Hoạt ảnh | Số khung |
|---|---|
| Đứng (Idle) | 4–6 |
| Chạy (Run) | 6–8 |
| Đánh (Attack) | 6–10 |
| Chiêu (Skill) | 6–12 |
| Trúng đòn (Hit) | 2–3 |
| Thủ (Defend) | 2 |
| Gục (Death) | 6–8 |
| Thắng (Victory) | 4–6 |

  Nhịp đòn đánh: khung lấy đà giữ lâu (110 ms), khung trúng đòn nhanh (55 ms), sau đó thu về. Prototype đã dùng nhịp này.
- **Cảm giác đòn đánh:**
  - Hình ngưng 50–80 ms khi trúng đòn; nhân vật nháy trắng.
  - Rung màn hình theo độ mạnh của đòn.
  - Số sát thương bật lên; chí mạng thì to hơn và có màu riêng.
  - Hiệu ứng dạng tấm sprite: gói PVFX là CC0 nên dùng thoải mái.
  - Có tùy chọn tắt rung màn hình.
- **Giao diện:**
  - Font pixel **bắt buộc hiển thị đủ dấu tiếng Việt**. Câu thử: "Lời Thề Tiền Tuyến — Ước Hưởng Ỷ Ỡm Ợ".
  - Khung giao diện co giãn bằng kỹ thuật 9-slice; icon 16×16.
  - Màu chuẩn: HP đỏ/xanh lá, MP xanh dương, khiên trắng xám, buff mũi tên xanh, debuff mũi tên đỏ.
  - Icon trạng thái phân biệt bằng cả hình dạng, không chỉ màu, để người mù màu vẫn đọc được.
- **Nền:**
  - Mỗi chương một bộ nền 480×270 gồm 2–3 lớp chuyển động lệch nhau (parallax nhẹ).
  - Mặt đất trận chiến ở một độ cao cố định.

## 9. Định hướng âm thanh (Audio Direction)

- **Nhạc:** fantasy 16-bit kiểu JRPG — chiptune lai nhạc cụ thật (đàn dây, sáo, trống trận). Mỗi bản lặp liền mạch 1–2 phút.

| Bản nhạc | Không khí |
|---|---|
| Menu | Hùng tráng, chậm |
| Nhà (Home) | Ấm, yên bình |
| Trận thường | Nhịp nhanh vừa |
| Boss | Dồn dập; đổi sang đoạn căng hơn khi Boss qua giai đoạn mới |
| Thắng / Thua | Đoạn nhạc ngắn 3–5 giây |

- **Hiệu ứng âm thanh (SFX):**
  - Giao diện: di chuột qua nút, bấm, xác nhận, hủy, lỗi.
  - Chiến đấu: vung vũ khí, trúng đòn, chí mạng, đỡ đòn, niệm phép, hồi máu, buff, debuff, gục, lên cấp, nhận đồ.
  - Mỗi đòn trúng có 2–3 biến thể và cao độ thay đổi ngẫu nhiên ±5%, để nghe không bị lặp.
- **Âm lượng:**
  - Nhạc chuẩn hóa khoảng −16 LUFS (thước đo độ to cảm nhận); SFX không vượt −1 dBFS.
  - 4 kênh âm lượng riêng chỉnh trong Cài đặt: Tổng / Nhạc / Hiệu ứng / Giao diện.

## 10. Trải nghiệm người chơi (UX)

- **Điều khiển:**
  - Chuột là chính.
  - Bàn phím: phím 1–4 chọn hành động; Tab đổi mục tiêu; Space/Enter xác nhận; Esc quay lại hoặc tạm dừng; F tăng tốc trận.
- **Phản hồi:**
  - Mọi thao tác đều có tiếng và hình đáp lại: rê chuột sáng lên, nhấn lún xuống, lỗi rung nhẹ.
  - Nút bị khóa thì có tooltip giải thích lý do.
- **Trong trận:**
  - Rê chuột vào mục tiêu hiện sát thương dự kiến và mức che chắn (×0,7 / ×0,9).
  - Có thanh thứ tự lượt.
  - Tốc độ 1× / 2×, chế độ tự đánh.
  - Nhật ký trận mở/đóng được.
- **An toàn:**
  - Bán đồ hiếm và rút lui phải xác nhận.
  - Không có thao tác nào làm mất tiến trình mà không cảnh báo.
- **Khả năng tiếp cận:** cỡ chữ ×1 / ×2 (vì giao diện phóng theo bội số nguyên), tắt rung màn hình, tắt nháy sáng.

## 11. Phân tầng tính năng và MVP

| Tầng | Tính năng |
|---|---|
| **Core (MVP)** | Menu chính; Home; chọn màn (1 chương, 10 màn); đội hình 6 ô với tiền tuyến tự xếp; trận đấu đủ hành động, hiệu ứng, nhiều đợt địch, Boss 2 giai đoạn, AI; màn hình kết quả có thưởng; cấp và EXP; túi đồ + trang bị 3 ô + vật phẩm dùng trong trận; bộ sưu tập + chi tiết hero; mở hero khi qua màn; lưu tự động 1 hồ sơ (có phiên bản file); cài đặt (âm lượng, tốc độ trận, toàn màn hình); nhạc + ~25 SFX; nhiệm vụ cơ bản (5–8 nhiệm vụ); bản build Windows |
| **Secondary** | Cửa hàng; cường hóa trang bị; triệu hồi (gacha bằng tiền trong game), cửa hàng hero, mảnh hồn; nâng chiêu; phần thưởng theo sao; tự đánh và tốc độ 2×; hướng dẫn chơi theo ngữ cảnh; 3 ô lưu; tiếng Anh; chương 2–3 |
| **Advanced** | Chế độ khó / tháp vô tận; thức tỉnh hero; cộng hưởng class; trang bị có chỉ số ngẫu nhiên; cốt truyện có đối thoại; thành tựu Steam; tay cầm; bản Mac/Linux |

**MVP** = một lát cắt chơi được trọn vẹn từ đầu tới cuối: 6 hero (6 class hiện có), 8–10 loại quái, 1 Boss, 10 màn, khoảng 1–2 giờ chơi. Đủ để biết game có vui không trước khi đổ công làm nội dung.

Đội có 6 ô mà MVP có 6 hero, nên tới cuối MVP người chơi mang cả 6 ra trận. Chuyện chọn ai ra trận chỉ bắt đầu khi có thêm hero (bản 1.0), hoặc nếu MVP tăng lên 8 hero.

## 12. Câu hỏi mở (xác nhận ở Phase 0)

Xem bảng "Quyết định Phase 0" trong [ROADMAP.md](ROADMAP.md#phase-0--phân-tích-yêu-cầu-chốt-định-hướng-và-công-nghệ).
