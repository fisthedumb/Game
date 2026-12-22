class_name SkillData extends Resource
## Một chiêu. Chiêu làm gì nằm hết trong `effects`; lõi chiến đấu không viết riêng cho chiêu nào.

enum Kind { BASIC, SKILL, ULT }
enum Target { ENEMY, ALLY, ALLY_ANY, SELF, ALL_ENEMIES, RANDOM }   ## ALLY_ANY: cả đồng minh đã gục (hồi sinh)

@export var id: StringName
@export var display_name: String
@export_multiline var description: String
@export var kind: Kind = Kind.BASIC
@export var targeting: Target = Target.ENEMY
@export var mp_cost := Vector2i.ZERO   ## chi phí MP tung ngẫu nhiên trong [x, y]
@export var cooldown := 0
@export var start_cooldown := 0         ## hồi chiêu lúc vào trận
@export var unlock_level := 1
@export var effects: Array[Effect] = []
