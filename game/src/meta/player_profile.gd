class_name PlayerProfile extends RefCounted
## Toàn bộ tiến trình của người chơi — thứ duy nhất được ghi vào file lưu (Phase 10).
## Vàng, túi đồ, màn đã qua, nhiệm vụ được thêm ở phase của chúng.

var heroes: Dictionary[StringName, HeroState] = {}
var party: Array[StringName] = []


static func new_game(rules: RulesData) -> PlayerProfile:
	var p := PlayerProfile.new()
	for h in rules.start_heroes:
		p.heroes[h.id] = HeroState.new(h.id)
		p.party.append(h.id)
	return p


func to_dict() -> Dictionary:
	var hs := {}
	for id in heroes:
		hs[String(id)] = heroes[id].to_dict()
	return {"heroes": hs, "party": party.map(func(id: StringName) -> String: return String(id))}


static func from_dict(d: Dictionary) -> PlayerProfile:
	var p := PlayerProfile.new()
	var hs: Dictionary = d.get("heroes", {})
	for id: String in hs:
		p.heroes[StringName(id)] = HeroState.from_dict(StringName(id), hs[id])
	for id: String in d.get("party", []):
		p.party.append(StringName(id))
	return p


## Bản sao độc lập (sửa bản sao không đụng bản gốc). Đi qua to_dict nên cũng là phép thử cho việc lưu.
func copy() -> PlayerProfile:
	return from_dict(to_dict())
