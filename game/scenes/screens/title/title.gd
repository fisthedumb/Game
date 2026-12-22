extends Control
## Màn hình tiêu đề (tạm). Phase 9 làm đẹp; thêm "Chơi tiếp" khi có file lưu (Phase 5).

func _ready() -> void:
	$Center/Menu/Start.grab_focus()   # để Enter/Space bấm được ngay, không cần chuột


func _on_start_pressed() -> void:
	Game.goto(&"home")


func _on_settings_pressed() -> void:
	Game.goto(&"settings")


func _on_quit_pressed() -> void:
	get_tree().quit()
