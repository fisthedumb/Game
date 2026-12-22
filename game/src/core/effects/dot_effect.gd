class_name DotEffect extends Effect
## Sát thương theo lượt, tính theo % máu tối đa của mục tiêu.

enum Kind { POISON, BLEED }

@export var kind: Kind = Kind.POISON
@export var pct := 0.0
@export var turns := 1
