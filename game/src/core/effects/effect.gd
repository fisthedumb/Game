class_name Effect extends Resource
## Gốc của mọi hiệu ứng chiêu. Phase 3 thêm hàm apply(); giờ chỉ là dữ liệu.

enum To { TARGET, SELF, ALLIES, ENEMIES, ROW, ROW_OTHERS }   ## ROW_OTHERS: cả hàng của mục tiêu trừ mục tiêu

@export var to: To = To.TARGET
