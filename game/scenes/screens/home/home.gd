extends Control
## Doanh Trại — màn hình chính giữa các trận (tạm). Các nút chức năng thêm dần từ Phase 5.

func _ready() -> void:
	$Center/Menu/Back.grab_focus()


func _on_back_pressed() -> void:
	Game.goto(&"title")
