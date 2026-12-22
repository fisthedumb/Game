extends RefCounted
## Phase 2: chỉ số theo cấp, và hồ sơ người chơi sao chép/lưu được mà không dính vào bản gốc.

var runner
const SCALED := ["hp", "atk", "mag", "armor", "res"]
const FIXED := ["pen", "crit", "crit_dmg", "spd", "thorns"]


func test_level_1_equals_base() -> void:
	for h: HeroData in DB.heroes.values():
		var s := StatCalc.final_stats(h, 1, DB.rules)
		for key in SCALED + FIXED:
			runner.check(s.get(key) == h.base.get(key), "%s cấp 1: %s = gốc" % [h.id, key])


func test_level_10_is_base_times_1_72() -> void:
	var k: HeroData = DB.heroes[&"knight"]
	var s := StatCalc.final_stats(k, 10, DB.rules)
	runner.check(s.hp == 2838, "knight cấp 10: hp = round(1650 × 1,72) = 2838 (có %d)" % s.hp)
	for key in SCALED:
		runner.check(s.get(key) == roundi(k.base.get(key) * 1.72), "knight cấp 10: %s = gốc × 1,72" % key)
	for key in FIXED:
		runner.check(s.get(key) == k.base.get(key), "knight cấp 10: %s không đổi theo cấp" % key)
	runner.check(k.base.hp == 1650 and s != k.base, "tính chỉ số không sửa Resource gốc")
	runner.check(StatCalc.final_stats(k, 99, DB.rules).hp == StatCalc.final_stats(k, 20, DB.rules).hp, "cấp bị chặn ở level_max")


func test_new_game_profile() -> void:
	var p := PlayerProfile.new_game(DB.rules)
	runner.check(p.party == [&"knight", &"ranger", &"saintess"], "đội ban đầu: knight, ranger, saintess")
	runner.check(p.heroes.size() == 3 and p.heroes.values().all(func(s: HeroState) -> bool: return s.level == 1 and s.exp == 0),
		"3 hero ban đầu ở cấp 1, 0 EXP")


func test_profile_copy_is_independent() -> void:
	var p := PlayerProfile.new_game(DB.rules)
	var c := p.copy()
	c.heroes[&"knight"].level = 7
	c.party.append(&"crimson")
	runner.check(p.heroes[&"knight"].level == 1 and p.party.size() == 3, "sửa bản sao không làm đổi bản gốc")


func test_profile_survives_json() -> void:
	var p := PlayerProfile.new_game(DB.rules)
	p.heroes[&"ranger"].level = 4
	p.heroes[&"ranger"].exp = 37
	var back := PlayerProfile.from_dict(JSON.parse_string(JSON.stringify(p.to_dict())))
	var r := back.heroes[&"ranger"]
	runner.check(r.level == 4 and r.exp == 37 and typeof(r.level) == TYPE_INT, "hồ sơ qua JSON giữ nguyên cấp/EXP và vẫn là số nguyên")
	runner.check(back.party == p.party, "hồ sơ qua JSON giữ nguyên đội hình")
