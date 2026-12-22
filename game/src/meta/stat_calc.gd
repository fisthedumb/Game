class_name StatCalc
## Chỉ số cuối cùng của hero. Hàm thuần: dùng chung cho màn chi tiết hero và cho trận đấu.

## Chỉ số tăng theo cấp: hp, atk, mag, armor, res. Các tỉ lệ (pen, crit, crit_dmg, thorns) và spd giữ nguyên,
## nếu không SPD tăng theo cấp sẽ làm đảo thứ tự lượt giữa hero cấp cao và thấp quá mạnh.
## Phase 6 thêm trang bị.
static func final_stats(hero: HeroData, level: int, rules: RulesData) -> StatBlock:
	var mult := 1.0 + rules.level_growth * (clampi(level, 1, rules.level_max) - 1)
	var out: StatBlock = hero.base.duplicate()   # bản sao: không bao giờ sửa Resource dùng chung
	for key in ["hp", "atk", "mag", "armor", "res"]:
		out.set(key, roundi(hero.base.get(key) * mult))
	return out
