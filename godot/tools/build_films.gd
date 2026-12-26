extends SceneTree
## Turns godot/import/film_<name>.json + .bin and films.json into films/<name>.res:  godot --headless --path godot -s tools/build_films.gd -- [name ...]
var B: PackedByteArray; var J: Dictionary; var all: Dictionary; var tex := {}; var shared := {}; var hole := PackedFloat32Array()
func by(r) -> PackedByteArray: return B.slice(int(r[0]), int(r[0] + r[1]))
func f32(r) -> PackedFloat32Array: return by(r).to_float32_array()
## corners as triples, however many numbers they came with
func trio(q: Dictionary) -> PackedVector3Array:
	if int(q.k) == 3: return by(q.bin).to_vector3_array()
	var a := f32(q.bin); var w := int(q.k); var o := PackedVector3Array(); o.resize(int(q.n))
	for i in o.size(): o[i] = Vector3(a[i * w], a[i * w + 1] if w > 1 else 0.0, a[i * w + 2] if w > 2 else 0.0)
	return o
func u8(a: PackedFloat32Array) -> PackedByteArray:
	var o := PackedByteArray(); o.resize(a.size()); var top := 0.0
	for v in a: top = maxf(top, v)
	var k := 255.0 if top <= 1.01 else 1.0
	for i in a.size(): o[i] = clampi(roundi(a[i] * k), 0, 255)
	return o
## positions rounded to 1/512 of a metre: nobody sees it, and the file packs to half
func round_off(a: PackedFloat32Array) -> PackedFloat32Array:
	for i in a.size(): a[i] = roundf(a[i] * 512.0) / 512.0
	return a
## a corner without a direction points up
func sound(N: PackedVector3Array) -> PackedVector3Array:
	for i in N.size(): if not N[i].is_finite() or N[i].length_squared() < 1e-8: N[i] = Vector3.UP
	return N
func shape(q: Dictionary, own, kind: String, dr: Array, dots := false) -> ArrayMesh:
	var n := int(q.n); var x: Dictionary = q.x; var A := []; A.resize(Mesh.ARRAY_MAX); var fl := 0; var figure := x.has("skinIndex") and kind == "figure"
	if x.has("position"): A[Mesh.ARRAY_VERTEX] = trio(x.position)
	else: var Z := PackedVector3Array(); Z.resize(n); A[Mesh.ARRAY_VERTEX] = Z
	if x.has("normal"): A[Mesh.ARRAY_NORMAL] = sound(trio(x.normal))
	if x.has("uv"): A[Mesh.ARRAY_TEX_UV] = by(x.uv.bin).to_vector2_array()
	if x.has("color") and not x.color.inst:
		var c := f32(x.color.bin); var w := int(x.color.k); var C := PackedColorArray(); C.resize(n); var root: bool = kind == "piece" or figure
		for i in n:
			C[i] = Color(c[i * w], c[i * w + 1], c[i * w + 2], c[i * w + 3] if w > 3 else 1.0)
			if root: C[i] = Color(sqrt(clampf(C[i].r, 0, 1)), sqrt(clampf(C[i].g, 0, 1)), sqrt(clampf(C[i].b, 0, 1)))
		A[Mesh.ARRAY_COLOR] = C
	var s0 = x.get("mre", x.get("mt"))
	if s0 != null and not s0.inst:
		var m := f32(s0.bin); var w := int(s0.k); var M := PackedByteArray()
		if x.has("mre"):
			M.resize(n * 4)
			for i in n: M[i * 4] = roundi(clampf(m[i * w], 0, 1) * 255); M[i * 4 + 1] = roundi(clampf(m[i * w + 1], 0, 1) * 255); M[i * 4 + 2] = roundi(clampf(m[i * w + 2] / (1.0 if w == 4 else 4.0), 0, 1) * 255); M[i * 4 + 3] = roundi(clampf(m[i * w + 3], 0, 1) * 255) if w == 4 else 0
		else: M = u8(m)
		A[Mesh.ARRAY_CUSTOM0] = M; fl |= Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT
	if figure:
		A[Mesh.ARRAY_CUSTOM1] = u8n(f32(x.skinIndex.bin), 1.0); A[Mesh.ARRAY_CUSTOM2] = u8n(f32(x.skinWeight.bin), 255.0); fl |= Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT; fl |= Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT
	if own != null and own.has("pack"): # numbers that only this one's material uses, laid where gl2gd.js says
		var C := {}
		for p in own.pack:
			if not x.has(p.n): print("  lacks ", p.n); continue
			var src := f32(x[p.n].bin); var w := int(x[p.n].k); var ch: String = p.to.get_slice(".", 0) if p.has("to") else "CUSTOM%d" % (int(p.c) + 1); var o := "xyzw".find(p.to.get_slice(".", 1)) if p.has("to") else int(p.o); var s := 2 if ch.begins_with("U") else 4
			if not C.has(ch): var a := PackedFloat32Array(); a.resize(n * s); C[ch] = a
			var d: PackedFloat32Array = C[ch]
			for i in n:
				if p.has("to"): d[i * s + o] = src[i * w + int(p.i)]
				else:
					for k in mini(int(p.k), w): d[i * s + o + k] = src[i * w + k]
			C[ch] = d
		for ch in C:
			if ch == "UV2": A[Mesh.ARRAY_TEX_UV2] = C[ch].to_byte_array().to_vector2_array()
			elif ch == "UV": A[Mesh.ARRAY_TEX_UV] = C[ch].to_byte_array().to_vector2_array()
			else: var i := int(ch.trim_prefix("CUSTOM")); A[Mesh.ARRAY_CUSTOM0 + i] = C[ch]; fl |= Mesh.ARRAY_CUSTOM_RGBA_FLOAT << (Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT + i * 3)
	if kind == "floor" and x.has("gd"): # an arena's floor asks how far away the wall is
		var g := f32(x.gd.bin); var a := PackedFloat32Array(); a.resize(n * 4); var u := PackedVector2Array(); u.resize(n)
		for i in n: a[i * 4] = g[i]; u[i] = Vector2(g[i], 0)
		A[Mesh.ARRAY_CUSTOM1] = a; A[Mesh.ARRAY_TEX_UV] = u; fl |= Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT
	if dots: var P := ArrayMesh.new(); P.add_surface_from_arrays(Mesh.PRIMITIVE_POINTS, A, [], {}, fl); P.custom_aabb = AABB(Vector3(-45, -20, -45), Vector3(90, 80, 90)); return P
	var I := by(q.idx).to_int32_array() if q.has("idx") else PackedInt32Array(range(n))
	if dr[1] >= 0: I = I.slice(int(dr[0]), int(dr[0] + dr[1]))
	I = I.slice(0, I.size() / 3 * 3)
	for i in range(0, I.size() - 2, 3): var t := I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t # Godot looks at triangles the other way round
	A[Mesh.ARRAY_INDEX] = I; var o := ArrayMesh.new(); o.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A, [], {}, fl)
	if kind in ["own", "figure", "floor"]: o.custom_aabb = AABB(Vector3(-45, -20, -45), Vector3(90, 80, 90)) # its material moves its corners
	return o
func u8n(a: PackedFloat32Array, k: float) -> PackedByteArray:
	var o := PackedByteArray(); o.resize(a.size())
	for i in a.size(): o[i] = clampi(roundi(a[i] * k), 0, 255)
	return o
## the same bell hangs in six films: large shapes are kept once
func keep(M: ArrayMesh, n: int) -> ArrayMesh:
	if n < 250: return M
	var s := RenderingServer.mesh_get_surface(M.get_rid(), 0); var h := HashingContext.new(); h.start(HashingContext.HASH_MD5)
	for k in ["vertex_data", "attribute_data", "index_data"]: if s.has(k) and s[k].size() > 0: h.update(s[k])
	h.update((str(s.format) + str(s.primitive)).to_utf8_buffer()); var id := h.finish().hex_encode().left(10); var p := "res://films/m_%s.res" % id
	if not shared.has(id): M.resource_name = ""; ResourceSaver.save(M, p, ResourceSaver.FLAG_COMPRESS); shared[id] = load(p)
	return shared[id]
func picture(i: int) -> Texture2D:
	var t = J.tex[i]; var raw := by(t.bin); var h := HashingContext.new(); h.start(HashingContext.HASH_MD5); h.update(raw); var id := "t_" + h.finish().hex_encode().left(10); var p := "res://films/%s.res" % id
	if not shared.has(id):
		var im := Image.create_from_data(int(t.w), int(t.h), false, Image.FORMAT_RGBAF if t.fl else Image.FORMAT_RGBA8, raw)
		if t.fl: im.convert(Image.FORMAT_RGBAH)
		elif not t.near: im.generate_mipmaps()
		ResourceSaver.save(ImageTexture.create_from_image(im), p, ResourceSaver.FLAG_COMPRESS); shared[id] = load(p)
	return shared[id]
static func list(a: PackedFloat32Array, at: int, n: int, t: String): return FilmPlay.list(a, at, n, t)
static func val(a: Array, t: String):
	if t.ends_with("]"): return list(PackedFloat32Array(a), 0, a.size(), t)
	if a.size() > 16: return PackedFloat32Array(a)
	match t:
		"float", "int": return a[0]
		"vec2": return Vector2(a[0], a[1])
		"vec3": return Vector3(a[0], a[1], a[2])
		"vec4": return Vector4(a[0], a[1], a[2], a[3])
		"mat3": return Basis(Vector3(a[0], a[1], a[2]), Vector3(a[3], a[4], a[5]), Vector3(a[6], a[7], a[8]))
	return PackedFloat32Array(a)
func own_mat(m: Dictionary, u0: Dictionary) -> ShaderMaterial:
	var M := ShaderMaterial.new(); M.shader = load("res://shaders/film/%s.gdshader" % m.shader)
	for u in m.uni:
		if u.t.begins_with("sampler"):
			if u.n == "roughnessMap": M.set_shader_parameter(u.g, load("res://models/orm.png"))
			elif u.n == "map" and m.get("rig"): M.set_shader_parameter(u.g, load("res://models/damask.png"))
			elif m.tex.get(u.n, -1) >= 0: M.set_shader_parameter(u.g, picture(int(m.tex[u.n])))
		elif u0.has(u.n): M.set_shader_parameter(u.g, val(u0[u.n], u.t))
	return M
const HERO := {"uFlash": 0, "uDis": 1, "uTintA": 2, "uFade": 3}
func thing(e: Dictionary, name: String):
	var n := int(e.n); var q: Dictionary = J.geos[int(e.geo)]; var T := {"f0": int(e.f0), "n": n, "pr": clampi(roundi(e.order), -20, 20)}; var on := by(e.on); if on.has(0): T.on = on
	var xf := f32(e.xf); T.xf = xf; if e.has("fw"): T.fw = PackedFloat32Array(e.fw if e.fw is Array else [e.fw])
	var u: Dictionary = e.u; var kind := "fx"; var own = null; var tr: Array = []; var names := {}; var fig: bool = e.has("bones")
	if e.mat.has("mode"):
		var md: String = e.mat.mode; T.mode = md.left(-1) + ("_n" if md.ends_with("n") else ""); T.c1 = Vector3(u.c1[0], u.c1[1], u.c1[2]); T.c2 = Vector3(u.c2[0], u.c2[1], u.c2[2]); var P := PackedFloat32Array(); P.resize(n * 2); var p = f32(e.track.p.bin) if e.track.has("p") else null; var a = f32(e.track.a.bin) if e.track.has("a") else null
		for i in n: P[i * 2] = p[i] if p != null else u.p[0]; P[i * 2 + 1] = a[i] if a != null else u.a[0]
		T.pa = P; T.sd = u.sd[0]
		for k in ["c1", "c2"]: if e.track.has(k): print("  ", name, " its colour changes: ", k)
	elif e.mat.has("hero"):
		kind = "figure" if fig else "piece"; T.look = ("figure" if fig else "piece") + ("_ghost" if e.mat.hero == "ghost" else ""); T.rim = Vector3(u.uRim[0], u.uRim[1], u.uRim[2]); T.rim_k = u.uRimS[0]; T.tint = Vector3(u.uTint[0], u.uTint[1], u.uTint[2]); T.sh = e.shadow and e.mat.hero == "solid"
		var S := PackedFloat32Array(); S.resize(n * 4); var moves := false
		for k in HERO:
			var t = f32(e.track[k].bin) if e.track.has(k) else null; moves = moves or t != null
			for i in n: S[i * 4 + HERO[k]] = t[i] if t != null else u[k][0]
		T.state = S if moves else S.slice(0, 4)
		if e.track.has("uTint"): var t := f32(e.track.uTint.bin); T.tint = Vector3(t[t.size() - 3], t[t.size() - 2], t[t.size() - 1])
	else:
		own = all[name][int(e.mat.i)]
		if own == null: return null
		if J.mats[int(e.mat.i)].get("cw") == false: # draws nothing itself: keeps the ground from covering a crater
			if J.mats[int(e.mat.i)].type == "MeshBasicMaterial": hole = PackedFloat32Array([T.f0 / 30.0, (T.f0 + n) / 30.0, xf[9], xf[11], trio(q.x.position)[1].length() * xf[0]])
			return null
		if own.has("floor"): kind = "floor"; T.floor = true; T.sh = false
		else:
			kind = "figure" if own.get("rig") else "own"; T.sh = e.shadow; var types := {}
			for x in own.uni: types[x.n] = [x.g, x.t]
			T.mat = own_mat(own, u); T.mat.render_priority = T.pr
			if fig: # a figure takes these from its own numbers, as the fighters do
				T.rim = Vector3(u.uRim[0], u.uRim[1], u.uRim[2]) if u.has("uRim") else Vector3.ONE; T.rim_k = u.uRimS[0] if u.has("uRimS") else 0.5; T.tint = Vector3(u.uTint[0], u.uTint[1], u.uTint[2]) if u.has("uTint") else Vector3.ONE; var S := PackedFloat32Array(); S.resize(n * 4); var moves := false
				for k in HERO:
					var t = f32(e.track[k].bin) if e.track.has(k) else null; moves = moves or t != null
					for i in n: S[i * 4 + HERO[k]] = t[i] if t != null else (u[k][0] if u.has(k) else (1.0 if k == "uFade" else 0.0))
				T.state = S if moves else S.slice(0, 4)
			for k in e.track:
				if k in ["uT", "opacity_", "color_", "emissive_"] or not types.has(k) or types[k][1].begins_with("sampler"): continue
				tr.append([types[k][0], types[k][1], int(e.track[k].s), f32(e.track[k].bin)])
			if tr.size() > 0: T.tr = tr
	var dr: Array = e.dr[0] if e.drv else e.dr; T.m = keep(shape(q, own, kind, dr, e.type == "Points"), int(q.n))
	if fig:
		var b := int(e.bones.n); var rows := n if e.bones.ch else 1; var im := Image.create_from_data(b * 3, rows, false, Image.FORMAT_RGBAF, by(e.bones.bin)); im.convert(Image.FORMAT_RGBAH); T.pose = ImageTexture.create_from_image(im); T.rows = rows
	if e.has("inst"): # as a MultiMesh wants it: three rows of four, then the colour
		var c := int(e.inst.c); var a := f32(e.inst.bin); var col = f32(e.inst.col) if e.inst.has("col") else null; var W := 16 if col != null else 12; var all_n := a.size() / 12; var b := PackedFloat32Array(); b.resize(all_n * W); T.many = c; T.mch = true if e.inst.ch else false
		for i in all_n:
			for r in 3: for z in 4: b[i * W + r * 4 + z] = a[i * 12 + z * 3 + r]
			if col != null: var v := i % c; b[i * W + 12] = col[v * 3]; b[i * W + 13] = col[v * 3 + 1]; b[i * W + 14] = col[v * 3 + 2]; b[i * W + 15] = 1.0
		T.mx = b; if col != null: T.mcol = true
	if own != null and own.has("ins") and own.ins.size() > 0: # numbers of each copy, from a small picture
		var cnt := 1; for k in own.ins: cnt = maxi(cnt, int(q.x[k].n))
		if e.drv:
			var c := PackedInt32Array()
			for d in e.dr: c.append(int(d[2]))
			cnt = mini(cnt, maxi(1, Array(c).max()))
			for i in c.size(): c[i] = mini(c[i], cnt)
			while c.size() < n: c.append(c[c.size() - 1])
			T.few = c
		elif dr[2] > 0: cnt = mini(cnt, int(dr[2]))
		cnt = maxi(1, cnt); T.many = cnt; var live := false; var W: int = own.ins.size()
		for k in own.ins: live = live or q.get("dyn", {}).has(k)
		var rows := n if live else 1; var D := PackedFloat32Array(); D.resize(rows * cnt * W * 4)
		for c in W:
			var k: String = own.ins[c]; var w := int(q.x[k].k); var moving: bool = q.get("dyn", {}).has(k); var src := f32(q.dyn[k]) if moving else f32(q.x[k].bin); var per: int = src.size() / n if moving else 0
			for r in rows: for i in cnt: for z in mini(w, 4): D[((r * cnt + i) * W + c) * 4 + z] = src[r * per + i * w + z]
		if live: T.live = D; T.lw = W
		else: T.mat.set_shader_parameter("inst_t", ImageTexture.create_from_image(Image.create_from_data(W, cnt, false, Image.FORMAT_RGBAF, D.to_byte_array())))
		if not e.has("inst"): T.still = true
	if name == "ult_bajie" and e.has("inst") and T.has("mat"): T.erase("mat"); T.erase("tr"); T.look = "clod"; T.rim = Vector3.ONE; T.rim_k = 0.0; T.tint = Vector3(0.4, 0.4, 0.4); T.state = PackedFloat32Array([0, 0, 0, 1]) # paving: takes the colour of the arena's road
	if q.get("dyn", {}).has("position"): # a shape that is kneaded: the whole list of corners, picture by picture
		var p := round_off(f32(q.dyn.position)); var N := f32(q.dyn.normal) if q.dyn.has("normal") else PackedFloat32Array(); var w := int(q.n) * 3; var rows: Array = []; var which := PackedInt32Array(); var was := PackedByteArray()
		for i in n:
			var now := p.slice(i * w, i * w + w).to_byte_array()
			if now != was:
				was = now; var M: ArrayMesh = T.m; var A := M.surface_get_arrays(0); A[Mesh.ARRAY_VERTEX] = now.to_vector3_array(); if N.size() > 0: A[Mesh.ARRAY_NORMAL] = sound(N.slice(i * w, i * w + w).to_byte_array().to_vector3_array())
				var X := ArrayMesh.new(); X.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A, [], {}, M.surface_get_format(0) & ~0xFFF); rows.append(RenderingServer.mesh_get_surface(X.get_rid(), 0).vertex_data)
			which.append(rows.size() - 1)
		T.knead = rows; T.row = which; T.m = T.m.duplicate()
	return T
func _init():
	DirAccess.make_dir_absolute("res://films"); all = JSON.parse_string(FileAccess.get_file_as_string("res://import/films.json")); var names := OS.get_cmdline_user_args(); if names.is_empty(): names = PackedStringArray(all.keys())
	var total := 0
	for name in names:
		B = FileAccess.get_file_as_bytes("res://import/film_%s.bin" % name); J = JSON.parse_string(FileAccess.get_file_as_string("res://import/film_%s.json" % name)); var F := FilmData.new(); F.id = name; F.dur = J.T; F.wind = J.get("wind", 0.0); F.fire = J.get("fire", 0.0); F.ad = J.get("ad", 0.0); F.size = J.get("size", 0.0); F.sparks = f32(J.sp) if J.spn > 0 else PackedFloat32Array(); if J.has("spfol"): F.along = PackedFloat32Array(J.spfol)
		for e in J.ev: F.ev.append(e)
		for e in J["items"]: var T = thing(e, name); if T != null: F.things.append(T)
		if J.has("mood"): F.mood = PackedFloat32Array(J.mood)
		F.hole = hole; hole = PackedFloat32Array(); var R: Array = J.get("rig", []); var moved := false
		for i in range(0, R.size(), 6): moved = moved or R[i] < 0.5 or absf(R[i + 1] - R[1]) + absf(R[i + 2] - R[2]) + absf(R[i + 3] - R[3]) > 0.3
		if moved: F.rig = PackedFloat32Array(R)
		var p := "res://films/%s.res" % name; var ok := ResourceSaver.save(F, p, ResourceSaver.FLAG_COMPRESS); var kb := FileAccess.get_file_as_bytes(p).size() / 1024; total += kb; print(name, " ", error_string(ok), " ", kb, " KB, things ", F.things.size(), ", caster moved ", moved)
	print("all ", total, " KB + shared ", shared.size()); quit()
