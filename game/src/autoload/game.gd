extends Node
## Autoload "Game": vòng đời game và chuyển màn hình.
## Màn hình `id` nằm ở res://scenes/screens/<id>/<id>.tscn — quy ước này thay cho bảng đăng ký.
## Hồ sơ người chơi, mở/kết thúc trận, lưu tự động sẽ thêm ở Phase 2–5.

const FADE_TIME := 0.2

var _host: Node          # ScreenHost trong main.tscn: chứa đúng một màn hình
var _fade: ColorRect     # lớp đen phủ toàn màn hình khi chuyển
var _busy := false


## main.tscn gọi hàm này lúc khởi động để Game biết chỗ đặt màn hình.
func register_main(host: Node, fade: ColorRect) -> void:
	_host = host
	_fade = fade


## Chuyển sang màn hình `id`. Nếu màn hình có hàm setup(params) thì gọi trước khi hiển thị.
## Trong lúc chuyển, mọi cú click bị chặn và lệnh goto khác bị bỏ qua (chống bấm hai lần).
func goto(id: StringName, params: Dictionary = {}) -> void:
	if _busy:
		return
	var path := "res://scenes/screens/%s/%s.tscn" % [id, id]
	if not ResourceLoader.exists(path):
		push_error("Game.goto: không có màn hình '%s' (%s)" % [id, path])
		return
	_busy = true
	_fade.mouse_filter = Control.MOUSE_FILTER_STOP
	await _fade_to(1.0)
	for old in _host.get_children():
		old.queue_free()
	var screen: Node = (load(path) as PackedScene).instantiate()
	if screen.has_method("setup"):
		screen.call("setup", params)
	_host.add_child(screen)
	await _fade_to(0.0)
	_fade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_busy = false


func _fade_to(alpha: float) -> void:
	var tween := create_tween()
	tween.tween_property(_fade, "color:a", alpha, FADE_TIME)
	await tween.finished
