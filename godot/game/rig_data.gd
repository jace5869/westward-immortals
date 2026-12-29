class_name RigData extends Resource
## One fighter: its shape and every movement, as a table of bone matrices (one row per picture) that the graphics chip reads itself.
@export var id := ""
@export var mesh: ArrayMesh
@export var dark: ArrayMesh ## the coarse twin that only draws the shadow
@export var pose: ImageTexture
@export var clips := {} ## name -> {at, n, d (seconds), loop}
@export var marks: PackedFloat32Array ## per picture: weapon near, weapon tip, right hand, left hand, head, chest (x y z each)
@export var frames := 0
@export var base := 1.2 ## how big it stands
@export var style := ""
@export var trail := []
@export var look: ShaderMaterial ## only when the web game draws this one with a material of its own
@export var parts: Array[ArrayMesh] = [] ## what else hangs on it: flames, glowing eyes. Each knows its material, or has none and wears the body's
const HAND := {"near": 0, "tip": 1, "R": 2, "L": 3, "head": 4, "chest": 5}
func mark(f: float, k: int) -> Vector3: var i := int(f) * 18 + k * 3; return Vector3(marks[i], marks[i + 1], marks[i + 2])
