extends Node
## Gốc của game. Giữ ScreenHost (màn hình hiện tại) và Fade (lớp đen khi chuyển màn hình).
## Fade bắt đầu ở màu đen, nên lần goto đầu tiên tạo hiệu ứng hiện dần khi mở game.

func _ready() -> void:
	Game.register_main($ScreenHost, $Fade/Rect)
	Game.goto(&"title")
