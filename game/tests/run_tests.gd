# Bộ chạy test không giao diện. Từ thư mục gốc repo:
#   godot --headless --path game --import                     (lần đầu, hoặc sau khi thêm class_name mới)
#   godot --headless --path game -s res://tests/run_tests.gd  → in "OK", mã thoát 0; có lỗi thì mã thoát 1
# Mỗi file tests/test_*.gd: extends RefCounted, có biến `runner`, các hàm test_*() gọi runner.check(điều_kiện, "mô tả").
extends SceneTree

var failed := 0
var checks := 0


func _initialize() -> void:
	for f in DirAccess.get_files_at("res://tests"):
		if not (f.begins_with("test_") and f.ends_with(".gd")):
			continue
		var script := load("res://tests/" + f) as Script
		if script == null or not script.can_instantiate():   # lỗi cú pháp: báo hỏng, không treo
			check(false, f + " không biên dịch được")
			continue
		var t: Object = script.new()
		t.set("runner", self)
		for m in t.get_method_list():
			if m["name"].begins_with("test_"):
				t.call(m["name"])
	print("%d kiểm tra · " % checks + ("FAILED: %d" % failed if failed else "OK"))
	quit(1 if failed else 0)


func check(ok: bool, what: String) -> void:
	checks += 1
	if not ok:
		failed += 1
		printerr("✗ ", what)
