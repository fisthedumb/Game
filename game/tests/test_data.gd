extends RefCounted
## Phase 2: DB nạp đủ, dữ liệu sạch, và mọi con số trong content/ khớp với prototype web (tests/golden/prototype_data.json).
## Cách làm: dịch ngược .tres về đúng dạng của data.js rồi so từng trường. Bộ dịch ngược viết độc lập với tools/import_prototype.gd,
## nên lỗi ở bộ chuyển sẽ lộ ra ở đây. Khi bắt đầu cân bằng lại (Phase 11), test so prototype này sẽ được bỏ.

var runner
var golden: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://tests/golden/prototype_data.json"))


func test_db_loads_clean() -> void:
	runner.check(DB.errors.is_empty(), "DB không có lỗi dữ liệu: %s" % [DB.errors])
	runner.check(DB.heroes.size() == 6 and DB.classes.size() == 6 and DB.skills.size() == 18,
		"DB có 6 hero, 6 class, 18 chiêu (có %d, %d, %d)" % [DB.heroes.size(), DB.classes.size(), DB.skills.size()])
	runner.check(DB.rules.start_heroes.size() == 3, "bắt đầu game với 3 hero")


func test_validate_catches_skill_without_effect() -> void:
	var bad := SkillData.new()
	bad.id = &"_test_empty"
	DB.skills[bad.id] = bad
	var errs := DB.validate()
	DB.skills.erase(bad.id)
	runner.check(Array(errs).any(func(e: String) -> bool: return e.contains("_test_empty")), "validate() bắt được chiêu không có effect")


func test_every_number_matches_prototype() -> void:
	runner.check(_diff(_rules(DB.rules), golden.rules, "rules") == "", _diff(_rules(DB.rules), golden.rules, "rules"))
	for id: String in golden.classes:
		var d := _diff(_class(DB.classes.get(StringName(id))), golden.classes[id], "classes." + id)
		runner.check(d == "", d)
	for id: String in golden.heroes:
		var d := _diff(_hero(DB.heroes.get(StringName(id))), golden.heroes[id], "heroes." + id)
		runner.check(d == "", d)


func test_ult_unlocks_at_level_5() -> void:
	for s: SkillData in DB.skills.values():
		var want := 5 if s.kind == SkillData.Kind.ULT else 1
		runner.check(s.unlock_level == want, "chiêu '%s' mở ở cấp %d" % [s.id, want])


# ---- dịch ngược Resource → dạng data.js (chỉ ghi trường khác mặc định, giống cách data.js viết) ----

func _rules(r: RulesData) -> Dictionary:
	return {"mpMax": r.mp_max, "mpStart": r.mp_start, "mpTurn": r.mp_turn, "mpBasic": r.mp_basic, "frontSlots": r.front_slots,
		"backGuard": r.back_guard, "backGuardAssassin": r.back_guard_assassin, "shieldTurns": r.shield_turns}


func _class(c: ClassData) -> Variant:
	if c == null:
		return null
	var d := {"name": c.display_name, "line": ["guard", "front", "back"][c.line], "role": c.role}
	if c.melee:
		d["melee"] = true
	return d


func _hero(h: HeroData) -> Variant:
	if h == null:
		return null
	var b := h.base
	var stats := {"hp": b.hp, "atk": b.atk, "mag": b.mag, "armor": b.armor, "res": b.res, "pen": b.pen, "crit": b.crit, "critDmg": b.crit_dmg, "spd": b.spd}
	if b.thorns:
		stats["thorns"] = b.thorns
	return {"name": h.display_name, "short": h.short_name, "cls": String(h.hero_class.id), "stats": stats, "skills": h.skills.map(_skill)}


func _skill(s: SkillData) -> Dictionary:
	var d := {"id": String(s.id), "name": s.display_name, "kind": ["basic", "skill", "ult"][s.kind],
		"target": ["enemy", "ally", "allyAny", "self", "enemies", "random"][s.targeting], "fx": s.effects.map(_fx)}
	if s.description:
		d["desc"] = s.description
	if s.mp_cost != Vector2i.ZERO:
		d["mp"] = [s.mp_cost.x, s.mp_cost.y]
	if s.cooldown:
		d["cd"] = s.cooldown
	if s.start_cooldown:
		d["startCd"] = s.start_cooldown
	return d


func _fx(e: Effect) -> Dictionary:
	var d: Dictionary
	if e is DamageEffect:
		d = {"t": "dmg", "type": "magic" if e.magic else "phys", "p": e.power}
		if e.hits != 1: d["hits"] = e.hits
		if e.lifesteal: d["lifesteal"] = e.lifesteal
		if e.crit_if_back: d["critIfBack"] = true
	elif e is DotEffect:
		d = {"t": "dot", "kind": "bleed" if e.kind == DotEffect.Kind.BLEED else "poison", "pct": e.pct, "turns": e.turns}
	elif e is HealEffect:
		d = {"t": "heal", "p": e.power}
	elif e is ShieldEffect:
		d = {"t": "shield", "pctHp": e.pct_hp}
	elif e is TauntEffect:
		d = {"t": "taunt", "turns": e.turns}
	elif e is StealthEffect:
		d = {"t": "stealth", "turns": e.turns}
	elif e is BuffEffect:
		d = {"t": "buff", "stat": "armor" if e.stat == BuffEffect.Stat.ARMOR else "atk", "amt": e.amount, "turns": e.turns}
	elif e is ManaEffect:
		d = {"t": "mp", "amt": e.amount}
	elif e is CleanseEffect:
		d = {"t": "cleanse"}
	elif e is ReviveEffect:
		d = {"t": "revive", "pct": e.pct}
	elif e is SelfHpEffect:
		d = {"t": "selfHp", "pct": e.pct}
	else:
		d = {"t": "?"}
	if e.to != Effect.To.TARGET:
		d["to"] = ["target", "self", "allies", "enemies", "row", "rowOthers"][e.to]
	return d


## "" nếu giống nhau; không thì đường dẫn chỗ khác đầu tiên. Số so gần đúng (JSON trả mọi số thành float).
func _diff(a: Variant, b: Variant, path: String) -> String:
	if a is Dictionary and b is Dictionary:
		for k in a.keys() + b.keys():
			if not (a.has(k) and b.has(k)):
				return "%s.%s: %s" % [path, k, "thừa trong .tres" if a.has(k) else "thiếu trong .tres"]
			var d := _diff(a[k], b[k], "%s.%s" % [path, k])
			if d:
				return d
		return ""
	if a is Array and b is Array:
		if a.size() != b.size():
			return "%s: %d phần tử, prototype có %d" % [path, a.size(), b.size()]
		for i in a.size():
			var d := _diff(a[i], b[i], "%s[%d]" % [path, i])
			if d:
				return d
		return ""
	var same: bool = is_equal_approx(a, b) if (a is int or a is float) and (b is int or b is float) else a == b
	return "" if same else "%s: .tres = %s, prototype = %s" % [path, a, b]
