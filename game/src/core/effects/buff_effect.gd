class_name BuffEffect extends Effect
## Tăng (amount > 0) hoặc giảm (amount < 0) một chỉ số theo %.

enum Stat { ATK, ARMOR }

@export var stat: Stat = Stat.ATK
@export var amount := 0.0
@export var turns := 1
