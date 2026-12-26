extends SceneTree
## Turns godot/import/<map>.json + .bin (tools/export-arena.js) into arenas/<map>.scn and arenas/<map>.res:
## godot --headless --path godot -s tools/build_arena.gd -- terrace
var B: PackedByteArray
func f32(r) -> PackedFloat32Array: return B.slice(int(r[0]), int(r[0] + r[1])).to_float32_array()
func bytes(r) -> PackedByteArray: return B.slice(int(r[0]), int(r[0] + r[1]))
func v3(a: PackedFloat32Array) -> PackedVector3Array: return bytes_to_v3(a.to_byte_array())
func bytes_to_v3(b: PackedByteArray) -> PackedVector3Array: return b.to_vector3_array()
func xf(m: PackedFloat32Array, i := 0) -> Transform3D: i *= 16; return Transform3D(Vector3(m[i], m[i + 1], m[i + 2]), Vector3(m[i + 4], m[i + 5], m[i + 6]), Vector3(m[i + 8], m[i + 9], m[i + 10]), Vector3(m[i + 12], m[i + 13], m[i + 14]))
var mats := {}
func mat(key: String, shader: String, p := {}) -> ShaderMaterial:
	if mats.has(key): return mats[key]
	var m := ShaderMaterial.new(); m.shader = load("res://shaders/%s.gdshader" % shader); m.resource_name = key
	for k in p: m.set_shader_parameter(k, p[k])
	mats[key] = m; return m
func tex(map, id) -> ImageTexture:
	var i := Image.load_from_file("res://import/%s_%s.png" % [map, id]); i.generate_mipmaps(); return ImageTexture.create_from_image(i)
func raw(q: Dictionary) -> ImageTexture:
	var i := Image.create_from_data(int(q.w), int(q.h), false, Image.FORMAT_RGBA8, bytes(q.bin)); i.generate_mipmaps(); return ImageTexture.create_from_image(i)
func mesh(e: Dictionary) -> ArrayMesh:
	var A := []; A.resize(Mesh.ARRAY_MAX); var n := int(e.n); A[Mesh.ARRAY_VERTEX] = v3(f32(e.pos)); var fl := 0
	if e.has("nor"): A[Mesh.ARRAY_NORMAL] = v3(f32(e.nor))
	if e.has("kk"):
		var kk := f32(e.kk); var u := PackedVector2Array(); u.resize(n)
		for i in n: u[i] = Vector2(kk[i], 0)
		A[Mesh.ARRAY_TEX_UV] = u
	elif e.has("uv"): A[Mesh.ARRAY_TEX_UV] = bytes(e.uv).to_vector2_array()
	if e.has("col"):
		var c := bytes(e.col); var C := PackedColorArray(); C.resize(n)
		for i in n: C[i] = Color8(c[i * 4], c[i * 4 + 1], c[i * 4 + 2], c[i * 4 + 3])
		A[Mesh.ARRAY_COLOR] = C
	if e.has("mt"): A[Mesh.ARRAY_CUSTOM0] = bytes(e.mt); fl |= Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT
	if e.has("mre"):
		var s := f32(e.mre); var k := s.size() / n; var c := PackedByteArray(); c.resize(n * 4)
		for i in n: c[i * 4] = int(clampf(s[i * k], 0, 1) * 255); c[i * 4 + 1] = int(clampf(s[i * k + 1], 0, 1) * 255); c[i * 4 + 2] = int(clampf(s[i * k + 2] / 4.0, 0, 1) * 255); c[i * 4 + 3] = 255
		A[Mesh.ARRAY_CUSTOM0] = c; fl |= Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT
	var I: PackedInt32Array
	if e.has("idx"): I = bytes(e.idx).to_int32_array()
	else: I = PackedInt32Array(range(n))
	for i in range(0, I.size() - 2, 3): var t := I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t # Godot looks at triangles the other way round
	A[Mesh.ARRAY_INDEX] = I; var m := ArrayMesh.new(); m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A, [], {}, fl); return m
## how high a piece reaches in the arena, over all its copies
func top(e: Dictionary, M: ArrayMesh) -> float:
	var y := -99.0; var b := M.get_aabb()
	if e.has("inst"):
		var t := f32(e.inst)
		for i in int(e.count): y = maxf(y, (xf(t, i) * b).end.y)
	else: y = (xf(f32(e.mat)) * b).end.y
	return y
func add(root: Node3D, e: Dictionary, map: String):
	var M := mesh(e); var m: Material
	match e.kind:
		"kit":
			var tall := "_open" if top(e, M) > 3.0 else ""
			m = mat("kit" + ("t" if e.tri else "") + ("d" if e.side else "") + tall, ("kit_rock" if e.tri else ("kit_two" if e.side else "kit")) + tall)
		"below": m = mat("below", "below", {"a0": Vector3(e.a0[0], e.a0[1], e.a0[2]), "b0": Vector3(e.b0[0], e.b0[1], e.b0[2]), "amp": e.amp, "sky_dir": Vector3(e.sk[0], e.sk[1], e.sk[2])})
		"ground": m = mats["ground"]
		"leaf": m = mat("leaf" + e.tex, "leaf", {"tex": tex(map, e.tex)})
		"grass": m = mat("grass%s%s" % [e.h, str(e.g)], "grass", {"g0": Vector3(e.g[0][0], e.g[0][1], e.g[0][2]), "g1": Vector3(e.g[1][0], e.g[1][1], e.g[1][2]), "g2": Vector3(e.g[2][0], e.g[2][1], e.g[2][2]), "tall": e.h})
		"banner": m = mat("banner" + e.tex, "banner", {"tex": tex(map, e.tex), "h": e.h})
		"sculpt": m = mat("sculpt", "sculpt")
	M.surface_set_material(0, m); var N: GeometryInstance3D
	if e.kind == "grass" or e.has("inst"):
		var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = e.has("ic"); mm.use_custom_data = e.kind == "grass"; mm.mesh = M; mm.instance_count = int(e.count)
		if e.kind == "grass":
			var a := f32(e.iA); var b := f32(e.iB)
			for i in mm.instance_count: mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, b[i * 4]).scaled(Vector3.ONE * a[i * 4 + 3]), Vector3(a[i * 4], a[i * 4 + 1], a[i * 4 + 2]))); mm.set_instance_custom_data(i, Color(b[i * 4 + 1], b[i * 4 + 2], 0, 0))
		else:
			var t := f32(e.inst)
			for i in mm.instance_count: mm.set_instance_transform(i, xf(t, i))
			if e.has("ic"):
				var c := f32(e.ic)
				for i in mm.instance_count: mm.set_instance_color(i, Color(c[i * 3], c[i * 3 + 1], c[i * 3 + 2]))
		N = MultiMeshInstance3D.new(); N.multimesh = mm
	else: N = MeshInstance3D.new(); N.mesh = M; N.transform = xf(f32(e.mat))
	N.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; N.name = "%s_%d" % [e.kind, root.get_child_count()] # its shadow is in the still picture
	if e.kind == "grass": N.visibility_range_end = 34.0
	root.add_child(N); N.owner = root
func _init():
	for map in OS.get_cmdline_user_args():
		B = FileAccess.get_file_as_bytes("res://import/%s.bin" % map); var j = JSON.parse_string(FileAccess.get_file_as_string("res://import/%s.json" % map)); mats = {}; var g := {"ctl": raw(j.ctl)}
		for k in j.ground:
			var v = j.ground[k]; g[k] = v if not v is Array else (Vector4(v[0], v[1], v[2], v[3]) if v.size() == 4 else Vector3(v[0], v[1], v[2]))
		mat("ground", "ground", g); var root := Node3D.new(); root.name = map
		for e in j.arena: add(root, e, map)
		var ps := PackedScene.new(); ps.pack(root); ResourceSaver.save(ps, "res://arenas/%s.scn" % map, ResourceSaver.FLAG_COMPRESS); print(map, ": ", root.get_child_count(), " parts, ", mats.size(), " materials")
		for k in j.things:
			var t := Node3D.new(); t.name = k
			for e in j.things[k]: add(t, e, map)
			ps = PackedScene.new(); ps.pack(t); ResourceSaver.save(ps, "res://arenas/%s_%s.scn" % [map, k], ResourceSaver.FLAG_COMPRESS)
		var L = j.light; L.lampBox = j.lampBox; L.far_m = j.far.m; L.far_n = j.far.n; FileAccess.open("res://arenas/%s.json" % map, FileAccess.WRITE).store_string(JSON.stringify(L))
		var im := Image.create_from_data(int(j.far.n), int(j.far.n), false, Image.FORMAT_RG8, bytes(j.far.bin)); ResourceSaver.save(ImageTexture.create_from_image(im), "res://arenas/%s_far.res" % map, ResourceSaver.FLAG_COMPRESS)
		im = Image.create_from_data(int(j.lamp.w), int(j.lamp.h), false, Image.FORMAT_RGBA8, bytes(j.lamp.bin)); ResourceSaver.save(ImageTexture.create_from_image(im), "res://arenas/%s_lamp.res" % map)
		im = Image.create_from_data(int(j.noise.w), int(j.noise.h), false, Image.FORMAT_R8, bytes(j.noise.bin)); im.generate_mipmaps(); ResourceSaver.save(ImageTexture.create_from_image(im), "res://art/noise.res")
	quit()
