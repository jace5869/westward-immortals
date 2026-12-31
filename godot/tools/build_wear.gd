extends SceneTree
## Turns import/wear.json + .bin and import/wear_<hero>.json + .bin (tools/export-wear.js) into models/wear/<hero>_<fineness>.res (how outfits repaint it),
## models/lod/<hero>_mid.res and _fine.res (the finer shapes) and models/wear/piece_<name>.res:  godot --headless --path godot -s tools/build_wear.gd
var B: PackedByteArray
func by(r) -> PackedByteArray: return B.slice(int(r[0]), int(r[0] + r[1]))
func root(c: PackedByteArray) -> PackedByteArray: # colours as square roots, as in the hero's own mesh
	for i in range(0, c.size(), 4): for k in 3: c[i + k] = roundi(sqrt(c[i + k] / 255.0) * 255.0)
	return c
func _init():
	for d in ["wear", "lod"]: DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path("res://models/" + d))
	for f in DirAccess.get_files_at("res://models/wear"): if f.ends_with(".res") and not f.begins_with("piece_"): DirAccess.remove_absolute(ProjectSettings.globalize_path("res://models/wear/" + f))
	var u8 := Mesh.ARRAY_CUSTOM_RGBA8_UNORM
	for h in ["wukong", "tang", "sha", "bajie", "dragon", "fan", "bull", "bone"]:
		if not FileAccess.file_exists("res://import/wear_%s.json" % h): continue
		B = FileAccess.get_file_as_bytes("res://import/wear_%s.bin" % h); var J = JSON.parse_string(FileAccess.get_file_as_string("res://import/wear_%s.json" % h)); var said: String = h
		for lod in J.lods:
			var q = J.lods[lod]; var W := WearData.new(); W.n = int(q.n); var P := by(q.pos).to_vector3_array()
			if lod == "lite":
				var own: PackedVector3Array = load("res://models/%s.res" % h).mesh.surface_get_arrays(0)[Mesh.ARRAY_VERTEX]; var off := 0.0
				if own.size() != P.size(): push_error("%s: %d corners here, %d there" % [h, own.size(), P.size()]); continue
				for i in P.size(): off = maxf(off, own[i].distance_to(P[i]))
				if off > 0.0005: push_error("%s: the light shape is not the one in models/%s.res (%f apart)" % [h, h, off])
			else:
				var A := []; A.resize(Mesh.ARRAY_MAX); A[Mesh.ARRAY_VERTEX] = P; A[Mesh.ARRAY_NORMAL] = by(q.nor).to_vector3_array(); A[Mesh.ARRAY_TEX_UV] = by(q.uv).to_vector2_array(); var I := by(q.idx).to_int32_array()
				for i in range(0, I.size() - 2, 3): var t := I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t
				var c := root(by(q.col)); var C := PackedColorArray(); C.resize(W.n)
				for i in W.n: C[i] = Color8(c[i * 4], c[i * 4 + 1], c[i * 4 + 2])
				A[Mesh.ARRAY_INDEX] = I; A[Mesh.ARRAY_COLOR] = C; A[Mesh.ARRAY_CUSTOM0] = by(q.mre); A[Mesh.ARRAY_CUSTOM1] = by(q.si); A[Mesh.ARRAY_CUSTOM2] = by(q.sw); var f := by(q.fuv).to_float32_array(); var H := PackedByteArray(); H.resize(f.size() * 2); for i in f.size(): H.encode_half(i * 2, f[i])
				A[Mesh.ARRAY_CUSTOM3] = H
				var o := ArrayMesh.new(); o.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A, [], {}, u8 << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT | u8 << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT | u8 << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT | Mesh.ARRAY_CUSTOM_RGBA_HALF << Mesh.ARRAY_FORMAT_CUSTOM3_SHIFT); o.custom_aabb = AABB(Vector3(-1.8, -0.4, -1.8), Vector3(3.6, 3.6, 3.6)); ResourceSaver.save(o, "res://models/lod/%s_%s.res" % [h, lod], ResourceSaver.FLAG_COMPRESS)
			for d in q.dye:
				if d == null: W.dye.append(PackedByteArray()); W.dye_m.append(PackedByteArray())
				else: W.dye.append(root(by(d[0]))); W.dye_m.append(by(d[1]))
			for d in q.forge: W.forge_i.append(by(d[0]).to_int32_array()); W.forge.append(root(by(d[1]))); W.forge_m.append(by(d[2]))
			W.hide = by(q.hide); ResourceSaver.save(W, "res://models/wear/%s_%s.res" % [h, lod], ResourceSaver.FLAG_COMPRESS); said += "  %s %d corners" % [lod, W.n]
		print(said)
	B = FileAccess.get_file_as_bytes("res://import/wear.bin"); var J = JSON.parse_string(FileAccess.get_file_as_string("res://import/wear.json")); var tris := 0
	for g in J.gears:
		var q = J.gears[g]; var A := []; A.resize(Mesh.ARRAY_MAX); var n := int(q.n); A[Mesh.ARRAY_VERTEX] = by(q.pos).to_vector3_array(); A[Mesh.ARRAY_NORMAL] = by(q.nor).to_vector3_array(); var I := by(q.idx).to_int32_array()
		for i in range(0, I.size() - 2, 3): var t := I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t
		var c := by(q.col).to_float32_array(); var m := by(q.mre).to_float32_array(); var cs := c.size() / n; var ms := m.size() / n; var C := PackedColorArray(); C.resize(n); var M := PackedByteArray(); M.resize(n * 4)
		for i in n:
			C[i] = Color(sqrt(clampf(c[i * cs], 0, 1)), sqrt(clampf(c[i * cs + 1], 0, 1)), sqrt(clampf(c[i * cs + 2], 0, 1)))
			for k in 2: M[i * 4 + k] = roundi(clampf(m[i * ms + k], 0, 1) * 255)
			M[i * 4 + 2] = roundi(clampf(m[i * ms + 2] / (1.0 if ms == 4 else 4.0), 0, 1) * 255)
		A[Mesh.ARRAY_INDEX] = I; A[Mesh.ARRAY_COLOR] = C; A[Mesh.ARRAY_CUSTOM0] = M; var o := ArrayMesh.new(); o.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A, [], {}, u8 << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT); o.custom_aabb = AABB(Vector3(-2, -1, -2), Vector3(4, 5, 4)); ResourceSaver.save(o, "res://models/wear/piece_%s.res" % g, ResourceSaver.FLAG_COMPRESS); tris += I.size() / 3
	print(J.gears.size(), " pieces, ", tris, " triangles in all"); quit()
