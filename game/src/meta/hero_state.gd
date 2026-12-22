class_name HeroState extends RefCounted
## Phần được lưu của một hero người chơi sở hữu. Chỉ lưu cấp và EXP; chỉ số luôn tính lại bằng StatCalc.
## Phase 6 thêm trang bị.

var hero_id: StringName
var level := 1
var exp := 0


func _init(id: StringName = &"") -> void:
	hero_id = id


func to_dict() -> Dictionary:
	return {"level": level, "exp": exp}


## JSON trả mọi số thành float → ép lại int.
static func from_dict(id: StringName, d: Dictionary) -> HeroState:
	var s := HeroState.new(id)
	s.level = int(d.get("level", 1))
	s.exp = int(d.get("exp", 0))
	return s
