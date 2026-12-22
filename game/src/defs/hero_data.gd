class_name HeroData extends Resource
## Định nghĩa một hero — chỉ đọc khi chạy. Cấp và trang bị của người chơi nằm ở HeroState.
## Hình (SpriteFrames, chân dung) thêm ở Phase 8; nội tại ở Phase 4.

@export var id: StringName
@export var display_name: String
@export var short_name: String
@export var hero_class: ClassData
@export var base: StatBlock
@export var skills: Array[SkillData] = []
