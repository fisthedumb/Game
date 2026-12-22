class_name StatBlock extends Resource
## Bộ chỉ số của một hero hoặc quái. EVA và EFF RES thêm ở Phase 4.

@export var hp := 0
@export var atk := 0
@export var mag := 0
@export var armor := 0
@export var res := 0
@export_range(0.0, 1.0) var pen := 0.0       ## xuyên giáp: bỏ qua bao nhiêu phần giáp
@export_range(0.0, 1.0) var crit := 0.0
@export var crit_dmg := 1.5
@export var spd := 0
@export_range(0.0, 1.0) var thorns := 0.0    ## phản lại bao nhiêu phần sát thương cận chiến
