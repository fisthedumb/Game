extends RefCounted
## Phase 1: thiết lập pixel art không bị đổi nhầm; mọi màn hình theo đúng quy ước và không có nút chết.

var runner


func test_pixel_art_settings() -> void:
	var expect := {
		"display/window/size/viewport_width": 480,
		"display/window/size/viewport_height": 270,
		"display/window/stretch/mode": "viewport",
		"display/window/stretch/scale_mode": "integer",
		"rendering/textures/canvas_textures/default_texture_filter": 0,   # Nearest
		"rendering/renderer/rendering_method": "gl_compatibility",
	}
	for key: String in expect:
		var got: Variant = ProjectSettings.get_setting(key)
		runner.check(got == expect[key], "%s = %s (cần %s)" % [key, got, expect[key]])


func test_screens_follow_convention_and_have_no_dead_buttons() -> void:
	var ids := DirAccess.get_directories_at("res://scenes/screens")
	runner.check(ids.size() >= 2, "có ít nhất 2 màn hình")
	for id in ids:
		var path := "res://scenes/screens/%s/%s.tscn" % [id, id]   # quy ước mà Game.goto dựa vào
		runner.check(ResourceLoader.exists(path), "màn hình '%s' có %s" % [id, path])
		if not ResourceLoader.exists(path):
			continue
		var screen := (load(path) as PackedScene).instantiate()
		for b: BaseButton in screen.find_children("*", "BaseButton", true, false):
			runner.check(b.pressed.get_connections().size() > 0, "%s: nút '%s' chưa nối signal pressed" % [id, b.name])
		screen.free()
