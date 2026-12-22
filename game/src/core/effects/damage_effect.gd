class_name DamageEffect extends Effect
## Gây sát thương. Công thức ở GDD §7.5.

@export var power := 1.0   ## hệ số theo ATK (hoặc MAG nếu magic)
@export var magic := false
@export var hits := 1
@export var lifesteal := 0.0
@export var crit_if_back := false   ## chắc chắn chí mạng nếu mục tiêu ở hàng sau
