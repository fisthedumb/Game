extends Node
## Kho dữ liệu chỉ đọc: quét content/ khi game khởi động, tra cứu theo id.
## Thêm hero/chiêu = thả file .tres vào đúng thư mục, không phải sửa danh sách nào.
## Dùng ResourceLoader.list_directory (không dùng DirAccess): trong bản .pck, DirAccess thấy "*.tres.remap".

var rules: RulesData
var classes: Dictionary[StringName, ClassData] = {}
var skills: Dictionary[StringName, SkillData] = {}
var heroes: Dictionary[StringName, HeroData] = {}
var errors := PackedStringArray()   ## lỗi dữ liệu của lần nạp gần nhất; rỗng = dữ liệu sạch


# Nạp ngay trong _init: chạy test bằng `-s` thì _ready của autoload chưa chạy (đã thử trên 4.8).
func _init() -> void:
	load_all()


func load_all() -> void:
	errors.clear()
	rules = load("res://content/rules.tres") as RulesData
	classes.assign(_scan("res://content/classes"))
	skills.assign(_scan("res://content/skills"))
	heroes.assign(_scan("res://content/heroes"))
	errors.append_array(validate())
	for e in errors:
		push_error("DB: " + e)


## Kiểm tra dữ liệu đang nạp. Trả về danh sách lỗi (test gọi trực tiếp).
func validate() -> PackedStringArray:
	var out := PackedStringArray()
	if rules == null:
		out.append("thiếu content/rules.tres")
	elif rules.start_heroes.is_empty() or rules.start_heroes.size() > rules.party_size:
		out.append("rules.start_heroes phải có 1–%d hero" % rules.party_size)
	for s: SkillData in skills.values():
		if s.effects.is_empty() or s.effects.has(null):
			out.append("chiêu '%s' không có effect hoặc có ô effect trống" % s.id)
		if s.mp_cost.x < 0 or s.mp_cost.x > s.mp_cost.y:
			out.append("chiêu '%s': mp_cost phải là 0 ≤ x ≤ y" % s.id)
	for h: HeroData in heroes.values():
		if h.hero_class == null or h.base == null:
			out.append("hero '%s' thiếu class hoặc chỉ số gốc" % h.id)
		elif h.base.hp <= 0:
			out.append("hero '%s': hp phải > 0" % h.id)
		for s in h.skills:
			if s == null or skills.get(s.id) != s:
				out.append("hero '%s' có chiêu không nằm trong content/skills" % h.id)
		if not h.skills.any(func(s: SkillData) -> bool: return s != null and s.kind == SkillData.Kind.BASIC):
			out.append("hero '%s' không có đòn đánh thường" % h.id)
	return out


func _scan(dir: String) -> Dictionary:
	var table := {}
	for file in ResourceLoader.list_directory(dir):
		if not file.ends_with(".tres"):
			continue
		var r: Resource = load(dir.path_join(file))
		var id: StringName = r.get("id") if r else &""
		if id == &"":
			errors.append("%s/%s: không nạp được hoặc thiếu id" % [dir, file])
		elif table.has(id):
			errors.append("%s: trùng id '%s'" % [dir, id])
		else:
			table[id] = r
	return table
