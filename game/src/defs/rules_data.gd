class_name RulesData extends Resource
## Mọi hằng số luật chơi ở một chỗ (content/rules.tres) — cân bằng game không cần sửa code.

@export_group("Mana")
@export var mp_max := 100
@export var mp_start := 30
@export var mp_turn := 10       ## MP hồi đầu mỗi lượt
@export var mp_basic := 20      ## MP nhận khi đánh thường

@export_group("Đội hình")
@export var party_size := 6
@export var front_slots := 3
@export var back_guard := 0.7             ## hàng sau nhận 70% sát thương khi được che
@export var back_guard_assassin := 0.9    ## ...và 90% nếu kẻ đánh là Assassin
@export var shield_turns := 2

@export_group("Phát triển")
@export var level_max := 20
@export var level_growth := 0.08   ## chỉ số = gốc × (1 + level_growth × (cấp − 1))
@export var start_heroes: Array[HeroData] = []
