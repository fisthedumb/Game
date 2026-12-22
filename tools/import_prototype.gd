extends SceneTree
## Chuyển dữ liệu prototype web thành các file .tres trong game/content/. Chạy một lần (Phase 2); sau đó .tres là bản gốc.
##
## 1) Chụp dữ liệu từ data.js (bỏ hình rơm và trang bị — trang bị chuyển ở Phase 6):
##    node -e "const d=require('./prototype/web/data.js');for(const k in d.heroes)if(d.heroes[k].dummy)delete d.heroes[k];delete d.gear;process.stdout.write(JSON.stringify(d,null,1)+'\n')" > game/tests/golden/prototype_data.json
## 2) Ghi .tres:
##    godot --headless --path game -s <đường dẫn tuyệt đối>/tools/import_prototype.gd
## tests/test_data.gd đối chiếu từng con số của .tres với chính file JSON này.

const SRC := "res://tests/golden/prototype_data.json"
const LINES := {"guard": ClassData.Line.GUARD, "front": ClassData.Line.FRONT, "back": ClassData.Line.BACK}
const KINDS := {"basic": SkillData.Kind.BASIC, "skill": SkillData.Kind.SKILL, "ult": SkillData.Kind.ULT}
const TARGETS := {"enemy": SkillData.Target.ENEMY, "ally": SkillData.Target.ALLY, "allyAny": SkillData.Target.ALLY_ANY,
	"self": SkillData.Target.SELF, "enemies": SkillData.Target.ALL_ENEMIES, "random": SkillData.Target.RANDOM}
const TO := {"target": Effect.To.TARGET, "self": Effect.To.SELF, "allies": Effect.To.ALLIES,
	"enemies": Effect.To.ENEMIES, "row": Effect.To.ROW, "rowOthers": Effect.To.ROW_OTHERS}
const ULT_UNLOCK := 5   # GDD §4: cấp 1 có đánh thường + chiêu, cấp 5 mở Tuyệt kỹ
const START_HEROES := ["knight", "ranger", "saintess"]   # Tanker + Archer + Healer: đủ dạy tiền tuyến ở màn 1-3


func _initialize() -> void:
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(SRC))
	var classes := {}
	for id: String in data.classes:
		var c: Dictionary = data.classes[id]
		var cd := ClassData.new()
		cd.id = id
		cd.display_name = c.name
		cd.line = LINES[c.line]
		cd.melee = c.get("melee", false)
		cd.role = c.role
		classes[id] = _save(cd, "res://content/classes/%s.tres" % id)

	var heroes := {}
	for id: String in data.heroes:
		var h: Dictionary = data.heroes[id]
		var hd := HeroData.new()
		hd.id = id
		hd.display_name = h.name
		hd.short_name = h.short
		hd.hero_class = classes[h.cls]
		hd.base = StatBlock.new()
		for key: String in h.stats:
			hd.base.set("crit_dmg" if key == "critDmg" else key, h.stats[key])   # set() tự ép float → int cho hp/atk...
		for s: Dictionary in h.skills:
			hd.skills.append(_save(_skill(s), "res://content/skills/%s.tres" % s.id))
		heroes[id] = _save(hd, "res://content/heroes/%s.tres" % id)

	var rules := RulesData.new()
	var r: Dictionary = data.rules
	rules.mp_max = r.mpMax
	rules.mp_start = r.mpStart
	rules.mp_turn = r.mpTurn
	rules.mp_basic = r.mpBasic
	rules.front_slots = r.frontSlots
	rules.back_guard = r.backGuard
	rules.back_guard_assassin = r.backGuardAssassin
	rules.shield_turns = r.shieldTurns
	for id in START_HEROES:
		rules.start_heroes.append(heroes[id])
	_save(rules, "res://content/rules.tres")
	print("Đã ghi %d class, %d hero và rules.tres" % [classes.size(), heroes.size()])
	quit()


func _skill(s: Dictionary) -> SkillData:
	var sd := SkillData.new()
	sd.id = s.id
	sd.display_name = s.name
	sd.description = s.get("desc", "")
	sd.kind = KINDS[s.kind]
	sd.targeting = TARGETS[s.target]
	var mp: Array = s.get("mp", [0, 0])
	sd.mp_cost = Vector2i(int(mp[0]), int(mp[1]))
	sd.cooldown = int(s.get("cd", 0))
	sd.start_cooldown = int(s.get("startCd", 0))
	sd.unlock_level = ULT_UNLOCK if sd.kind == SkillData.Kind.ULT else 1
	for fx: Dictionary in s.fx:
		sd.effects.append(_effect(fx))
	return sd


func _effect(fx: Dictionary) -> Effect:
	var e: Effect
	match fx.t:
		"dmg":
			e = DamageEffect.new()
			e.power = fx.p
			e.magic = fx.type == "magic"
			e.hits = int(fx.get("hits", 1))
			e.lifesteal = fx.get("lifesteal", 0.0)
			e.crit_if_back = fx.get("critIfBack", false)
		"dot":
			e = DotEffect.new()
			e.kind = DotEffect.Kind.BLEED if fx.kind == "bleed" else DotEffect.Kind.POISON
			e.pct = fx.pct
			e.turns = int(fx.turns)
		"heal":
			e = HealEffect.new()
			e.power = fx.p
		"shield":
			e = ShieldEffect.new()
			e.pct_hp = fx.pctHp
		"taunt":
			e = TauntEffect.new()
			e.turns = int(fx.turns)
		"stealth":
			e = StealthEffect.new()
			e.turns = int(fx.turns)
		"buff":
			e = BuffEffect.new()
			e.stat = BuffEffect.Stat.ARMOR if fx.stat == "armor" else BuffEffect.Stat.ATK
			e.amount = fx.amt
			e.turns = int(fx.turns)
		"mp":
			e = ManaEffect.new()
			e.amount = int(fx.amt)
		"cleanse":
			e = CleanseEffect.new()
		"revive":
			e = ReviveEffect.new()
			e.pct = fx.pct
		"selfHp":
			e = SelfHpEffect.new()
			e.pct = fx.pct
		_:
			push_error("Không biết effect '%s'" % fx.t)
			quit(1)
	e.to = TO[fx.get("to", "target")]
	return e


## Lưu và gắn đường dẫn cho Resource, để file khác tham chiếu tới nó (ext_resource) thay vì chép vào.
func _save(res: Resource, path: String) -> Resource:
	DirAccess.make_dir_recursive_absolute(path.get_base_dir())
	res.take_over_path(path)   # gắn đường dẫn trước (đã thử: cờ FLAG_CHANGE_PATH không đủ, file vẫn bị chép vào trong)
	var err := ResourceSaver.save(res, path)
	if err != OK:
		push_error("Không ghi được %s (lỗi %d)" % [path, err])
		quit(1)
	return res
