class_name FilmPlay extends Node3D
## Shows a film (game/film_data.gd): every shape where it was in that picture, eased between two pictures, with its sparks, stones, light and sounds.
const FPS := 30.0
var F: FilmData; var fx: Fx; var L: Array = []; var own: Array[ShaderMaterial] = []
var t := 0.0; var busy := false; var si := 0; var ei := 0; var hold := -1.0; var loud := 1.0; var u = null; var home := Vector3.ZERO; var off := Vector3.ZERO; var look := -1.0; var quiet := false; var cutting := false; var late := 0.0; var loop := 0.0; var high := 0.0; var sc := 1.0
class Piece:
	var T: Dictionary; var n: GeometryInstance3D; var m: ShaderMaterial; var on := false; var was := -1; var mm: MultiMesh; var tx: ImageTexture; var base: Mesh
func make(f: FilmData, x: Fx):
	F = f; fx = x; name = "film_" + f.id
	for T in F.things:
		var p := Piece.new(); p.T = T; var M: Mesh = T.m
		if T.has("knead"): M = M.duplicate(); p.base = M
		if T.has("many"):
			p.mm = MultiMesh.new(); p.mm.transform_format = MultiMesh.TRANSFORM_3D; p.mm.use_colors = T.has("mcol"); p.mm.mesh = M; p.mm.instance_count = T.many; p.mm.custom_aabb = AABB(Vector3(-45, -20, -45), Vector3(90, 80, 90)); var q := MultiMeshInstance3D.new(); q.multimesh = p.mm; p.n = q
			if T.has("mx"): p.mm.buffer = T.mx.slice(0, int(T.many) * (16 if T.has("mcol") else 12))
			else:
				for i in int(T.many): p.mm.set_instance_transform(i, Transform3D())
		else: var q := MeshInstance3D.new(); q.mesh = M; p.n = q
		p.n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if T.get("sh") else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; p.n.visible = false; add_child(p.n); L.append(p)
		if T.has("mode"): p.n.material_override = fx.mat(T.mode); p.n.set_instance_shader_parameter("c1", T.c1); p.n.set_instance_shader_parameter("c2", T.c2)
		elif T.has("mat"): p.m = T.mat.duplicate(); own.append(p.m); p.n.material_override = p.m
		elif T.has("look"):
			if T.has("pose"): p.m = ShaderMaterial.new(); p.m.shader = load("res://shaders/%s.gdshader" % T.look); p.m.render_priority = T.pr; p.n.material_override = p.m
			else: p.n.material_override = fx.piece(T.look)
		if T.has("pose"): p.m.set_shader_parameter("pose_t", T.pose)
		if T.has("rim"): p.n.set_instance_shader_parameter("rim", T.rim); p.n.set_instance_shader_parameter("rim_k", T.rim_k); p.n.set_instance_shader_parameter("tint", T.tint)
		if T.has("rim") and T.state.size() == 4: p.n.set_instance_shader_parameter("state", Vector4(T.state[0], T.state[1], T.state[2], T.state[3]))
		if T.has("live"): var im := Image.create_from_data(T.lw, T.many, false, Image.FORMAT_RGBAF, T.live.slice(0, int(T.lw) * int(T.many) * 4).to_byte_array()); p.tx = ImageTexture.create_from_image(im); p.m.set_shader_parameter("inst_t", p.tx)
## x, z where it happens, d which way he looks, s how much larger than it was filmed, who: the caster, for what goes along with him
func begin(x: float, z: float, d: float, s := 1.0, who = null, l := 1.0):
	t = 0.0; si = 0; ei = 0; hold = -1.0; late = 0.0; loop = 0.0; high = 0.0; busy = true; loud = l; u = who; off = Vector3.ZERO; quiet = false; place(x, z, d, s); home = Vector3(x, 0, z)
	for p in L:
		p.was = -1
		if p.T.get("look") == "clod" and fx.arena: p.n.set_instance_shader_parameter("tint", fx.col(fx.arena.paving()))
		if p.T.has("floor") and fx.arena: p.n.material_override = fx.arena.floor_mat()
	show_at(0.0)
func place(x: float, z: float, d: float, s := 1.0):
	sc = s; transform = Transform3D(Basis(Vector3.UP, d).scaled_local(Vector3(s, minf(s, 1.0) if s < 1.0 else lerpf(1.0, s, 0.5), s)), Vector3(x, high, z))
	if own.size() > 0:
		var i := transform.affine_inverse()
		for m in own: m.set_shader_parameter("film_m", transform); m.set_shader_parameter("film_i", i)
func end():
	busy = false; u = null
	if cutting: cutting = false; fx.arena.mend()
	for p in L: p.n.visible = false; p.on = false
static func axes(a: PackedFloat32Array, i: int) -> Transform3D: return Transform3D(Vector3(a[i], a[i + 1], a[i + 2]), Vector3(a[i + 3], a[i + 4], a[i + 5]), Vector3(a[i + 6], a[i + 7], a[i + 8]), Vector3(a[i + 9], a[i + 10], a[i + 11]))
## a row of numbers as the kind of list that the material asks for
static func list(a: PackedFloat32Array, at: int, n: int, kind: String):
	if kind == "vec2[]":
		var o := PackedVector2Array(); o.resize(n / 2)
		for i in o.size(): o[i] = Vector2(a[at + i * 2], a[at + i * 2 + 1])
		return o
	if kind == "vec3[]":
		var o := PackedVector3Array(); o.resize(n / 3)
		for i in o.size(): o[i] = Vector3(a[at + i * 3], a[at + i * 3 + 1], a[at + i * 3 + 2])
		return o
	if kind == "vec4[]":
		var o := PackedVector4Array(); o.resize(n / 4)
		for i in o.size(): o[i] = Vector4(a[at + i * 4], a[at + i * 4 + 1], a[at + i * 4 + 2], a[at + i * 4 + 3])
		return o
	return a.slice(at, at + n)
static func num(a: PackedFloat32Array, kind: String, s: int, j: int, j1: int, k: float):
	match kind:
		"float": return lerpf(a[j], a[j1], k)
		"vec2": return Vector2(a[j * 2], a[j * 2 + 1]).lerp(Vector2(a[j1 * 2], a[j1 * 2 + 1]), k)
		"vec3": return Vector3(a[j * 3], a[j * 3 + 1], a[j * 3 + 2]).lerp(Vector3(a[j1 * 3], a[j1 * 3 + 1], a[j1 * 3 + 2]), k)
		"vec4": return Vector4(a[j * 4], a[j * 4 + 1], a[j * 4 + 2], a[j * 4 + 3]).lerp(Vector4(a[j1 * 4], a[j1 * 4 + 1], a[j1 * 4 + 2], a[j1 * 4 + 3]), k)
		"mat3": j *= 9; return Basis(Vector3(a[j], a[j + 1], a[j + 2]), Vector3(a[j + 3], a[j + 4], a[j + 5]), Vector3(a[j + 6], a[j + 7], a[j + 8]))
	return list(a, j * s, s, kind)
func show_at(time: float):
	if F.hole.size() > 0 and fx.arena:
		var open := time >= F.hole[0] and time < F.hole[1]
		if open and not cutting: var p := transform * Vector3(F.hole[2], 0, F.hole[3]); fx.arena.cut(p.x, p.z, F.hole[4] * sc)
		if cutting and not open: fx.arena.mend()
		cutting = open
	var f := time * FPS; var i := int(f); var k := f - i
	for p in L:
		var T: Dictionary = p.T; var j: int = i - T.f0; var n: int = T.n; var on: bool = j >= 0 and j < n and (not T.has("on") or T.on[j] == 1)
		if on != p.on: p.on = on; p.n.visible = on
		if not on: continue
		var j1 := j + 1; if j1 >= n or T.has("on") and T.on[j1] == 0: j1 = j
		var xf: PackedFloat32Array = T.xf; var moves := xf.size() > 12; var A := axes(xf, j * 12 if moves else 0)
		if moves and j1 != j and k > 0.0: var B := axes(xf, j1 * 12); A = Transform3D(A.basis.x.lerp(B.basis.x, k), A.basis.y.lerp(B.basis.y, k), A.basis.z.lerp(B.basis.z, k), A.origin.lerp(B.origin, k))
		if T.has("fw") and off != Vector3.ZERO: var w: PackedFloat32Array = T.fw; A.origin += off * (w[0] if w.size() == 1 else lerpf(w[j], w[j1], k))
		if moves or T.has("fw") or p.was < 0: p.n.transform = A
		if T.has("pa"): var P: PackedFloat32Array = T.pa; p.n.set_instance_shader_parameter("q_", Vector4(lerpf(P[j * 2], P[j1 * 2], k), lerpf(P[j * 2 + 1], P[j1 * 2 + 1], k), T.sd, 0))
		elif T.has("state") and T.state.size() > 4: var S: PackedFloat32Array = T.state; p.n.set_instance_shader_parameter("state", Vector4(lerpf(S[j * 4], S[j1 * 4], k), lerpf(S[j * 4 + 1], S[j1 * 4 + 1], k), lerpf(S[j * 4 + 2], S[j1 * 4 + 2], k), lerpf(S[j * 4 + 3], S[j1 * 4 + 3], k)))
		if T.has("tr"):
			for q in T.tr: p.m.set_shader_parameter(q[0], num(q[3], q[1], q[2], j, j1, k))
		if T.has("rows") and T.rows > 1: p.n.set_instance_shader_parameter("pose", Vector4(j, j1, k, 0))
		if p.was != j:
			p.was = j
			if T.get("mch"): var c: int = int(T.many) * (16 if T.has("mcol") else 12); p.mm.buffer = T.mx.slice(j * c, j * c + c)
			if T.has("few"): p.mm.visible_instance_count = T.few[j]
			if T.has("live"): var c: int = int(T.lw) * int(T.many) * 4; p.tx.update(Image.create_from_data(T.lw, T.many, false, Image.FORMAT_RGBAF, T.live.slice(j * c, j * c + c).to_byte_array()))
			if T.has("knead"): RenderingServer.mesh_surface_update_vertex_region(p.base.get_rid(), 0, 0, T.knead[T.row[j]])
func step(dt: float):
	if not busy: return
	t += dt
	if hold >= 0.0 and t > hold: t = hold; late += dt
	if u != null and F.ad == 0.0: off = transform.basis.inverse() * (Vector3(u.x, 0, u.z) - home); off.y = 0
	news(); show_at(t)
	if t >= F.dur:
		if loop > 0.0: jump(loop)
		else: end()
## goes on from another moment, without what would have happened in between
func jump(to: float):
	t = to; si = 0; ei = 0; var n := F.sparks.size() / 19
	while si < n and F.sparks[si * 19] < t: si += 1
	while ei < F.ev.size() and F.ev[ei][0] < t: ei += 1
## the light of the arena under this film: red, dark, dim
func mood() -> Vector3:
	var i := mini(int(t * FPS), F.mood.size() / 3 - 1) * 3; return Vector3(F.mood[i], F.mood[i + 1], F.mood[i + 2]) if F.mood.size() > 0 else Vector3.ZERO
## whether the caster himself is hidden while his giant likeness is there
func hides() -> bool: var i := mini(int(t * FPS), F.rig.size() / 6 - 1) * 6; return F.rig.size() > 0 and F.rig[i] < 0.5
## what is born and what happens up to now
func news():
	var S := F.sparks; var n := S.size() / 19; var B := transform.basis; var near := loud > 0.0
	while si < n and S[si * 19] <= t:
		var i := si * 19; si += 1
		if not near or fposmod(si * 0.6180339, 1.0) > fx.q or S[i] < t - 0.2: continue
		var P := Vector3(S[i + 2], S[i + 3], S[i + 4])
		if F.along.size() > 0: P += off * F.along[si - 1]
		fx.spawn(fx.nor if S[i + 1] > 0.5 else fx.add, transform * P, B * Vector3(S[i + 5], S[i + 6], S[i + 7]), S[i + 8], S[i + 9] * sc, S[i + 10] * sc, Vector3(S[i + 11], S[i + 12], S[i + 13]), S[i + 14], int(S[i + 15]), S[i + 16], S[i + 17], S[i + 18])
	while ei < F.ev.size() and F.ev[ei][0] <= t:
		var e: Array = F.ev[ei]; ei += 1
		if not near: continue
		match e[1]:
			"debris": var p := transform * Vector3(e[2], 0, e[3]); fx.debris(p.x, p.z, e[4], e[5])
			"flash": var p := transform * Vector3(e[2], e[3], e[4]); fx.flash(p.x, p.y, p.z, e[5], e[6], e[7], e[8])
			"kick": fx.kick(e[2] * loud)
			"snd": if fx.snd and not quiet: fx.snd.play(e[2], e[3], {"x": position.x, "z": position.z})
