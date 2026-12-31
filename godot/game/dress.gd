class_name Dress extends RefCounted
## Outfits, armour, weapon finishes, trophies, charms: what a hero wears, put on the drawing. As dressUp() in src/wear.js.
## w = {skin, head, back, charm, weapon}. lod: "lite" (far away), "mid" (battle), "fine" (the title stage)
static var D := {}; static var made := {}; static var order: Array = []; static var shapes := {}; static var skins := {}; static var bases := {}; static var wears := {}
static func book() -> Dictionary:
	if D.is_empty(): D = JSON.parse_string(FileAccess.get_file_as_string("res://data/gear.json"))
	return D
class Piece:
	var k := ""; var n: MeshInstance3D; var on: Transform3D; var an: Array = []
static func pieces(id: String, w: Dictionary) -> Array:
	var B := book(); var L: Array = []
	for s in ["head", "back", "charm"]: if w.get(s): L.append(w[s])
	for a in B.looks[id][int(w.get("skin", 0))].add: if not (w.get("head") and B.pieces[a].bone == "head" and a != "sundisc"): L.append(a)
	return L
static func look_of(id: String, w: Dictionary) -> Dictionary: return book().looks[id][int(w.get("skin", 0))]
## the hero's own shape at this fineness
static func base(id: String, lod: String) -> ArrayMesh:
	if lod == "lite": return Views.rig(id).mesh
	var k := id + lod
	if not bases.has(k): bases[k] = load("res://models/lod/%s_%s.res" % [id, lod])
	return bases[k]
static func wear(id: String, lod: String) -> WearData:
	var k := id + lod
	if not wears.has(k): wears[k] = load("res://models/wear/%s_%s.res" % [id, lod])
	return wears[k]
## that shape, repainted, with what is in the way left out. The light ones are kept for good; of the fine ones only the last few
static func shape(id: String, w: Dictionary, L: Array, lod := "lite") -> ArrayMesh:
	var B := book(); var skin := int(w.get("skin", 0)); var fin := int(w.get("weapon", 0)); var cut := 0; var W := wear(id, lod); var M := base(id, lod)
	for k in L:
		var q: Dictionary = B.pieces[k]
		if q.has("bare"): cut |= 1
		if q.has("hood"): cut |= 2
		if q.has("halo") and id == "tang": cut |= 4
		if q.has("horns") and id == "bull": cut |= 8
	var dyed := W.dye[skin].size() > 0
	if not dyed and fin == 0 and cut == 0: return M
	var key := "%s %s %d %d %d" % [id, lod, skin, fin, cut]
	if made.has(key): return made[key]
	var A := M.surface_get_arrays(0); var n: int = A[Mesh.ARRAY_VERTEX].size()
	if dyed or fin:
		var C: PackedColorArray = A[Mesh.ARRAY_COLOR]; var Q: PackedByteArray = A[Mesh.ARRAY_CUSTOM0]
		if dyed:
			var c := W.dye[skin]; Q = W.dye_m[skin].duplicate()
			for i in n: C[i] = Color8(c[i * 4], c[i * 4 + 1], c[i * 4 + 2], c[i * 4 + 3])
		if fin:
			var I := W.forge_i[fin - 1]; var c := W.forge[fin - 1]; var m := W.forge_m[fin - 1]
			for j in I.size(): var i := I[j]; C[i] = Color8(c[j * 4], c[j * 4 + 1], c[j * 4 + 2]); Q[i * 4] = m[j * 4]; Q[i * 4 + 1] = m[j * 4 + 1]; Q[i * 4 + 2] = m[j * 4 + 2]
		A[Mesh.ARRAY_COLOR] = C; A[Mesh.ARRAY_CUSTOM0] = Q
	if cut:
		var I: PackedInt32Array = A[Mesh.ARRAY_INDEX]; var K := PackedInt32Array(); var H := W.hide
		for i in range(0, I.size(), 3): if not (H[I[i]] & cut and H[I[i + 1]] & cut and H[I[i + 2]] & cut): K.append(I[i]); K.append(I[i + 1]); K.append(I[i + 2])
		A[Mesh.ARRAY_INDEX] = K
	var u8 := Mesh.ARRAY_CUSTOM_RGBA8_UNORM; var o := ArrayMesh.new(); o.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A, [], {}, u8 << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT | u8 << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT | u8 << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT | Mesh.ARRAY_CUSTOM_RGBA_HALF << Mesh.ARRAY_FORMAT_CUSTOM3_SHIFT); o.custom_aabb = M.custom_aabb; made[key] = o
	if lod != "lite": # a fine shape is a few megabytes: keep the six tried last
		order.append(key)
		while order.size() > 6: made.erase(order.pop_front())
	return o
## the thread woven through the cloth has its own colour in every outfit
static func skin(id: String, w: Dictionary, lod := "lite") -> ShaderMaterial:
	var s := int(w.get("skin", 0)); var key := "%s %d %s" % [id, s, "f" if lod == "fine" else ("m" if lod == "mid" else "")]; var lit: bool = lod == "fine" or book().looks[id][s].glow != null
	if not skins.has(key):
		var m := ShaderMaterial.new(); m.shader = load("res://shaders/hero.gdshader"); m.set_shader_parameter("pose_t", Views.rig(id).pose); m.set_shader_parameter("damask", load("res://models/damask.png")); m.set_shader_parameter("orm_t", load("res://models/orm.png")); var th: String = book().looks[id][s].th
		if lod == "fine": m.set_shader_parameter("relief", load("res://models/relief.png")); m.set_shader_parameter("fine", 1.0)
		if th != "": var c := Color(th).srgb_to_linear(); m.set_shader_parameter("thread", Vector3(c.r, c.g, c.b))
		m.set_shader_parameter("head_b", float(book().fit[id].head.i)); m.set_shader_parameter("paint_t", load("res://models/face-%s.webp" % id)); m.set_shader_parameter("silk_t", load("res://models/cloth-%s.webp" % id)); m.set_shader_parameter("silk_c", 0.0 if s else 0.62); m.set_shader_parameter("eye_g", 5.0 if id == "bull" else 0.0)
		# the ink line, and after it the light that jewels and armour spread. In battle (mid) the line is drawn from the coarse shape instead: see up()
		if lod != "mid": m.next_pass = ink(id, "hero", lit)
		elif lit: m.next_pass = halo(id, "hero")
		skins[key] = m
	return skins[key]
static func halo(id: String, kind: String) -> ShaderMaterial:
	var k := id + kind
	if not skins.has(k):
		var m := ShaderMaterial.new(); m.shader = load("res://shaders/%s_glow.gdshader" % kind); m.set_shader_parameter("pose_t", Views.rig(id).pose); skins[k] = m
		if kind == "hero": var F: Dictionary = book().fit[id]; var c := frame(F.head) * Vector3(0, 0.14, 0.1); m.set_shader_parameter("face", Vector4(c.x, c.y, c.z, 0.11 * float(F.headR)))
	return skins[k]
## the ink line round a hero (kind "hero") or what it wears ("gear"); lit: the glow is drawn after it
static func ink(id: String, kind: String, lit := false) -> ShaderMaterial:
	var k := id + kind + ("ink+" if lit else "ink")
	if not skins.has(k):
		var m := ShaderMaterial.new(); m.shader = load("res://shaders/%s_ink.gdshader" % kind); m.set_shader_parameter("pose_t", Views.rig(id).pose); skins[k] = m
		if kind == "hero" and book().fit.has(id): m.set_shader_parameter("head_b", float(book().fit[id].head.i))
		if lit: m.next_pass = halo(id, kind)
	return skins[k]
static func gear(id: String, lit := false) -> ShaderMaterial:
	var k := id + ("lit" if lit else "")
	if not skins.has(k):
		var m := ShaderMaterial.new(); m.shader = load("res://shaders/gear.gdshader"); m.set_shader_parameter("pose_t", Views.rig(id).pose); skins[k] = m
		m.next_pass = ink(id, "gear", lit)
	return skins[k]
static func piece(k: String) -> Mesh:
	if not shapes.has(k): shapes[k] = load("res://models/wear/piece_%s.res" % k)
	return shapes[k]
static func frame(b: Dictionary) -> Transform3D: var e: Array = b.m; return Transform3D(Vector3(e[0], e[1], e[2]), Vector3(e[4], e[5], e[6]), Vector3(e[8], e[9], e[10]), Vector3(e[12], e[13], e[14]))
## dress a drawing. was: what it wore before
static func up(m: MeshInstance3D, id: String, w: Dictionary, was: Array = [], lod := "lite") -> Array:
	for p in was: p.n.queue_free()
	if not book().looks.has(id): return []
	var L := pieces(id, w); var F: Dictionary = D.fit[id]; var o: Array = []; m.mesh = shape(id, w, L, lod); m.material_override = skin(id, w, lod); var G = look_of(id, w).glow
	if G != null: var c := Color(str(G[4])).srgb_to_linear(); m.set_instance_shader_parameter("glow", Vector4(G[0], G[1], G[2], G[3])); m.set_instance_shader_parameter("glow_c", Vector3(c.r, c.g, c.b))
	else: m.set_instance_shader_parameter("glow", Vector4(0, 0, 1, 10))
	if lod == "mid": # the ink line of a hero in battle: the coarse shape is enough for an outline, and an eighth of the work
		var p := Piece.new(); p.k = "_ink"; p.n = MeshInstance3D.new(); p.n.mesh = shape(id, w, L, "lite"); p.n.material_override = ink(id, "hero"); p.n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; m.add_child(p.n); o.append(p)
	for k in L:
		var q: Dictionary = D.pieces[k]
		for side in (["armR", "armL"] if q.bone == "arm" else [q.bone]):
			var p := Piece.new(); p.k = k; p.n = MeshInstance3D.new(); p.n.mesh = piece(k); p.n.material_override = gear(id, G != null or lod == "fine"); m.add_child(p.n); var s := Vector3.ONE * float(F.sh); var at := Vector3.ZERO
			if q.bone == "head": s = Vector3.ONE * float(F.at[0]); at = Vector3(0, F.at[1], F.at[2])
			elif q.bone == "arm": s = Vector3(-F.arm if side == "armL" else F.arm, F.arm, F.arm) # the left one is the right one in a mirror
			elif q.has("wide"): at = Vector3(0, 0, F.at[3]); s *= w.get("big", 1.0)
			elif q.has("big"): s *= 1.02
			var b: Dictionary = F[side]; p.on = frame(b) * Transform3D(Basis.from_scale(s), at)
			if q.has("at"): p.on = p.on * Transform3D(Basis(), Vector3(q.at[0], q.at[1], q.at[2]))
			if q.get("an") != null: p.an = q.an
			p.n.set_instance_shader_parameter("bone", float(b.i))
			for u in ["rim", "rim_k", "tint", "state"]: var v = m.get_instance_shader_parameter(u); if v != null: p.n.set_instance_shader_parameter(u, v)
			o.append(p)
	live(o, 0.0, 0.0); return o
## how much higher than bare the hero stands with this on: the health bar makes room
static func tall(id: String, w: Dictionary) -> float:
	var t := 0.0; var F: Dictionary = book().fit[id]
	for k in pieces(id, w):
		var q: Dictionary = D.pieces[k]
		if q.bone != "arm": t = maxf(t, clampf((F.yh + (F.at[1] + q.high * F.at[0]) * F.headR if q.bone == "head" else F.yc + q.high * F.sh) - 2.02, 0.0, 0.6))
	return t
## flames flicker, feathers sway, wheels turn, a charm circles the one who wears it
static func live(L: Array, t: float, mv: float):
	for p in L:
		var at := Vector3.ZERO; var r := Vector3.ZERO; var s := Vector3.ONE
		if p.an.size() > 0:
			var a: float = p.an[1]; var b: float = p.an[2] if p.an.size() > 2 else 1.0
			match p.an[0]:
				"spin": r.z = t * a
				"sway": r.z = a * sin(t * b)
				"bob": at.y = a * sin(t * b)
				"flap": s.x = 1 + a * sin(t * b); r.x = a * 0.5 * sin(t * b + 0.6)
		else:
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
## what drifts off an armour: a few sparks a second, never enough to hide a fight. acc: the wearer's own count; returns it
static func aura(fx: Fx, a, acc: float, x: float, y: float, z: float, dt: float, k := 1.0) -> float:
	if a == null: return 0.0
	acc += dt * float(a.n) * k
	while acc > 1.0:
		acc -= 1.0; var sm: bool = a.sh == "smoke"; fx.burst({"x": x, "z": z, "y": y + 0.35 + randf() * 1.5, "r": 0.55, "n": 1, "c": a.c, "k": a.get("k", 2.0), "sh": a.sh, "sp": 0.5, "vy": a.vy, "l": a.l, "s": a.s, "a": a.get("a", 1.0), "nor": 1 if sm else 0, "grow": 1.3 if sm else 0.2})
	return acc
