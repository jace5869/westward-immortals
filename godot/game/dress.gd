class_name Dress extends RefCounted
## Outfits, weapon finishes, trophies, charms: what a hero wears, put on the drawing. As dressUp() in src/wear.js.
## w = {skin, head, back, charm, weapon}
static var D := {}; static var made := {}; static var shapes := {}; static var skins := {}
static func book() -> Dictionary:
	if D.is_empty(): D = JSON.parse_string(FileAccess.get_file_as_string("res://data/gear.json"))
	return D
class Piece:
	var k := ""; var n: MeshInstance3D; var on: Transform3D
static func pieces(id: String, w: Dictionary) -> Array:
	var B := book(); var L: Array = []
	for s in ["head", "back", "charm"]: if w.get(s): L.append(w[s])
	for a in B.looks[id][int(w.get("skin", 0))].add: if not (w.get("head") and B.pieces[a].bone == "head" and a != "sundisc"): L.append(a)
	return L
## the hero's own shape, repainted, with what is in the way left out. Kept for good: there are few, and a match uses six at most
static func shape(id: String, w: Dictionary, L: Array) -> ArrayMesh:
	var B := book(); var R := Views.rig(id); var skin := int(w.get("skin", 0)); var fin := int(w.get("weapon", 0)); var cut := 0
	for k in L:
		var q: Dictionary = B.pieces[k]
		if q.has("bare"): cut |= 1
		if q.has("hood"): cut |= 2
		if q.has("halo") and id == "tang": cut |= 4
		if q.has("horns") and id == "bull": cut |= 8
	if skin == 0 and fin == 0 and cut == 0: return R.mesh
	var key := "%s %d %d %d" % [id, skin, fin, cut]
	if made.has(key): return made[key]
	var A := R.mesh.surface_get_arrays(0); var W: WearData = load("res://models/wear/%s.res" % id); var n: int = A[Mesh.ARRAY_VERTEX].size()
	if skin or fin:
		var C: PackedColorArray = A[Mesh.ARRAY_COLOR]; var M: PackedByteArray = A[Mesh.ARRAY_CUSTOM0]
		if skin:
			var c := W.dye[skin - 1]; M = W.dye_m[skin - 1].duplicate()
			for i in n: C[i] = Color8(c[i * 4], c[i * 4 + 1], c[i * 4 + 2])
		if fin:
			var c := W.forge[fin - 1]; var m := W.forge_m[fin - 1]
			for i in n:
				if c[i * 4 + 3] == 0: continue
				C[i] = Color8(c[i * 4], c[i * 4 + 1], c[i * 4 + 2]); M[i * 4] = m[i * 4]; M[i * 4 + 1] = m[i * 4 + 1]; M[i * 4 + 2] = m[i * 4 + 2]
		A[Mesh.ARRAY_COLOR] = C; A[Mesh.ARRAY_CUSTOM0] = M
	if cut:
		var I: PackedInt32Array = A[Mesh.ARRAY_INDEX]; var K := PackedInt32Array(); var H := W.hide
		for i in range(0, I.size(), 3): if not (H[I[i]] & cut and H[I[i + 1]] & cut and H[I[i + 2]] & cut): K.append(I[i]); K.append(I[i + 1]); K.append(I[i + 2])
		A[Mesh.ARRAY_INDEX] = K
	var u8 := Mesh.ARRAY_CUSTOM_RGBA8_UNORM; var o := ArrayMesh.new(); o.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A, [], {}, u8 << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT | u8 << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT | u8 << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT); o.custom_aabb = R.mesh.custom_aabb; made[key] = o; return o
## the thread woven through the cloth has its own colour in every outfit
static func skin(id: String, w: Dictionary) -> ShaderMaterial:
	var s := int(w.get("skin", 0)); var key := "%s %d" % [id, s]
	if not skins.has(key):
		var m := ShaderMaterial.new(); m.shader = load("res://shaders/hero.gdshader"); m.set_shader_parameter("pose_t", Views.rig(id).pose); m.set_shader_parameter("damask", load("res://models/damask.png")); m.set_shader_parameter("orm_t", load("res://models/orm.png")); var th: String = book().looks[id][s].th
		if th != "": var c := Color(th).srgb_to_linear(); m.set_shader_parameter("thread", Vector3(c.r, c.g, c.b))
		skins[key] = m
	return skins[key]
static func gear(id: String) -> ShaderMaterial:
	if not skins.has(id): var m := ShaderMaterial.new(); m.shader = load("res://shaders/gear.gdshader"); m.set_shader_parameter("pose_t", Views.rig(id).pose); skins[id] = m
	return skins[id]
static func piece(k: String) -> Mesh:
	if not shapes.has(k): shapes[k] = load("res://models/wear/piece_%s.res" % k)
	return shapes[k]
## dress a drawing. was: what it wore before
static func up(m: MeshInstance3D, id: String, w: Dictionary, was: Array = []) -> Array:
	for p in was: p.n.queue_free()
	if not book().looks.has(id): return []
	var L := pieces(id, w); var F: Dictionary = D.fit[id]; var o: Array = []; m.mesh = shape(id, w, L); m.material_override = skin(id, w)
	for k in L:
		var q: Dictionary = D.pieces[k]; var p := Piece.new(); p.k = k; p.n = MeshInstance3D.new(); p.n.mesh = piece(k); p.n.material_override = gear(id); m.add_child(p.n); var s: float = F.sh; var at := Vector3.ZERO
		if q.bone == "head": s = F.at[0]; at = Vector3(0, F.at[1], F.at[2])
		elif q.has("wide"): at = Vector3(0, 0, F.at[3]); s *= w.get("big", 1.0)
		elif q.has("big"): s *= 1.02
		var b: Dictionary = F[q.bone]; var e: Array = b.m; p.on = Transform3D(Vector3(e[0], e[1], e[2]), Vector3(e[4], e[5], e[6]), Vector3(e[8], e[9], e[10]), Vector3(e[12], e[13], e[14])) * Transform3D(Basis.from_scale(Vector3.ONE * s), at)
		p.n.set_instance_shader_parameter("bone", float(b.i))
		for u in ["rim", "rim_k", "tint", "state"]: var v = m.get_instance_shader_parameter(u); if v != null: p.n.set_instance_shader_parameter(u, v)
		o.append(p)
	live(o, 0.0, 0.0); return o
## how much higher than bare the hero stands with this on: the health bar makes room
static func tall(id: String, w: Dictionary) -> float:
	var t := 0.0; var F: Dictionary = book().fit[id]
	for k in pieces(id, w): var q: Dictionary = D.pieces[k]; t = maxf(t, clampf((F.yh + (F.at[1] + q.high * F.at[0]) * F.headR if q.bone == "head" else F.yc + q.high * F.sh) - 2.02, 0.0, 0.6))
	return t
## flames flicker, feathers sway, a charm circles the one who wears it
static func live(L: Array, t: float, mv: float):
	for p in L:
		var at := Vector3.ZERO; var r := Vector3.ZERO; var s := Vector3.ONE
		match p.k:
			"flame": s = Vector3(1 + 0.02 * sin(t * 11), 1 + 0.05 * sin(t * 9) + 0.03 * sin(t * 17), 1 + 0.02 * cos(t * 12)); at.y = 0.2 * (1 - s.y)
			"terrace": var f := sin(t * (9.0 if mv > 3 else 1.8)); s = Vector3(1 + (0.1 if mv > 3 else 0.02) * f, 1 - 0.03 * f, 1)
			"court": r.z = 0.035 * sin(t * 1.3); at.y = 0.02 * sin(t * 1.7)
			"desert": r = Vector3(0.035 * sin(t * 2.1), 0, 0.07 * sin(t * 1.5))
			"webs": r.z = 0.03 * sin(t * 2.3); s.x = 1 + 0.03 * sin(t * 3.1)
			"embers": s.y = 1 + 0.05 * sin(t * 8); at.y = 0.2 * (1 - s.y)
			"furnace", "mountain", "beast", "heaven", "under": var a := t * 1.15; at = Vector3(sin(a) * 0.76, 0.02 + 0.06 * sin(t * 2.1), cos(a) * 0.76); r = Vector3(0, a, 0.12 * sin(t * 1.7)); s = Vector3.ONE * 1.1
		var X: Transform3D = p.on * Transform3D(Basis.from_euler(r) * Basis.from_scale(s), at); var b := X.basis; var o := X.origin
		p.n.set_instance_shader_parameter("g0", Vector4(b.x.x, b.y.x, b.z.x, o.x)); p.n.set_instance_shader_parameter("g1", Vector4(b.x.y, b.y.y, b.z.y, o.y)); p.n.set_instance_shader_parameter("g2", Vector4(b.x.z, b.y.z, b.z.z, o.z))
static func both(L: Array, pose: Vector4, state: Vector4): for p in L: p.n.set_instance_shader_parameter("pose", pose); p.n.set_instance_shader_parameter("state", state)
