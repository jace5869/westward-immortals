class_name WearData extends Resource
## How one hero's shape is repainted, for one fineness (tools/export-wear.js, build_wear.gd). Four numbers a corner: colour as a square root with the
## weight of the armour's own light in the fourth (0 = full), and shine, roughness, glow, cloth.
@export var n := 0
@export var dye: Array[PackedByteArray] = [] ## one for each look; empty where the look repaints nothing
@export var dye_m: Array[PackedByteArray] = []
@export var forge_i: Array[PackedInt32Array] = [] ## weapon finish 1 to 3: which corners,
@export var forge: Array[PackedByteArray] = [] ## their colours
@export var forge_m: Array[PackedByteArray] = [] ## and surface
@export var hide: PackedByteArray ## what makes room: 1 own headwear, 2 hair under a hood, 4 halo, 8 brow plate
