class_name ClassData extends Resource
## Một class (Tanker, Warrior...). `line` quyết định chỗ đứng: xem GDD §7 "tiền tuyến".

enum Line { GUARD, FRONT, BACK }   ## GUARD: đứng tiền tuyến và che hàng sau · FRONT: tiền tuyến, không che · BACK: hàng sau

@export var id: StringName
@export var display_name: String
@export var line: Line = Line.BACK
@export var melee := false
@export_multiline var role: String
