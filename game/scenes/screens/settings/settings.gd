extends Control
## Màn Cài đặt (tạm). Phase 9 thêm âm lượng, toàn màn hình, tốc độ chiến đấu — lưu bằng ConfigFile.

func _ready() -> void:
	$Center/Menu/Back.grab_focus()


func _on_back_pressed() -> void:
	Game.goto(&"title")
