class_name WearData extends Resource
## How one hero's own shape is repainted (tools/export-wear.js, build_wear.gd). Four numbers a corner: colour as a square root, and shine, roughness, glow, cloth.
@export var dye: Array[PackedByteArray] = [] ## outfit 1 and 2: the colours, then the surface
@export var dye_m: Array[PackedByteArray] = []
@export var forge: Array[PackedByteArray] = [] ## weapon finish 1 to 3. The fourth number says whether this corner is part of the weapon
@export var forge_m: Array[PackedByteArray] = []
@export var hide: PackedByteArray ## what makes room: 1 own headwear, 2 hair under a hood, 4 halo, 8 brow plate
