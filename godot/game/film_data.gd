class_name FilmData extends Resource
## One ability as it was filmed in the web game (tools/export-fx-films.js): 30 pictures a second, told as seen from the caster.
@export var id := ""
@export var dur := 1.0
@export var wind := 0.0 ## an ultimate: how long he winds up
@export var fire := 0.0 ## and when the blow leaves him
@export var ad := 0.0 ## how far away the spot was that it was aimed at
@export var size := 1.0 ## the radius it was filmed with
@export var things: Array = [] ## what is seen: shape, material, where it is in each picture, how its numbers change
@export var sparks: PackedFloat32Array ## 19 numbers each, in the order they are born
@export var along: PackedFloat32Array ## how much each spark goes along with the caster
@export var mood: PackedFloat32Array ## how it changes the light of the arena: red, dark, dim in each picture
@export var hole: PackedFloat32Array ## from when, until when, x, z, how wide: where the ground opens
@export var ev: Array = [] ## stones, light, shaking, sounds
@export var rig: PackedFloat32Array ## the caster: seen, x, y, z, size, heading; empty when the ability leaves him alone
