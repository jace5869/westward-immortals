extends SceneTree
## Turns import/wear.json + .bin (tools/export-wear.js) into models/wear/<hero>.res and models/wear/piece_<name>.res:  godot --headless --path godot -s tools/build_wear.gd
var B: PackedByteArray
func by(r) -> PackedByteArray: return B.slice(int(r[0]), int(r[0] + r[1]))
func root(c: PackedByteArray) -> PackedByteArray: # colours as square roots, as in the hero's own mesh
	for i in range(0, c.size(), 4): for k in 3: c[i + k] = roundi(sqrt(c[i + k] / 255.0) * 255.0)
	return c
func _init():
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path("res://models/wear")); B = FileAccess.get_file_as_bytes("res://import/wear.bin"); var J = JSON.parse_string(FileAccess.get_file_as_string("res://import/wear.json"))
	for h in J.heroes:
		var q = J.heroes[h]; var W := WearData.new(); var own: PackedVector3Array = load("res://models/%s.res" % h).mesh.surface_get_arrays(0)[Mesh.ARRAY_VERTEX]; var P := by(q.pos).to_vector3_array(); var off := 0.0
		if own.size() != P.size(): push_error("%s: %d corners here, %d there" % [h, own.size(), P.size()]); continue
		for i in P.size(): off = maxf(off, own[i].distance_to(P[i]))
		for d in q.dye: W.dye.append(root(by(d[0]))); W.dye_m.append(by(d[1]))
		for d in q.forge: W.forge.append(root(by(d[0]))); W.forge_m.append(by(d[1]))
		W.hide = by(q.hide); ResourceSaver.save(W, "res://models/wear/%s.res" % h, ResourceSaver.FLAG_COMPRESS); print(h, " ", P.size(), " corners, furthest apart ", snappedf(off, 0.00001))
	for g in J.gears:
		var q = J.gears[g]; var A := []; A.resize(Mesh.ARRAY_MAX); var n := int(q.n); A[Mesh.ARRAY_VERTEX] = by(q.pos).to_vector3_array(); A[Mesh.ARRAY_NORMAL] = by(q.nor).to_vector3_array(); var I := by(q.idx).to_int32_array()
		for i in range(0, I.size() - 2, 3): var t := I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t
		var c := by(q.col).to_float32_array(); var m := by(q.mre).to_float32_array(); var cs := c.size() / n; var ms := m.size() / n; var C := PackedColorArray(); C.resize(n); var M := PackedByteArray(); M.resize(n * 4)
		for i in n:
			C[i] = Color(sqrt(clampf(c[i * cs], 0, 1)), sqrt(clampf(c[i * cs + 1], 0, 1)), sqrt(clampf(c[i * cs + 2], 0, 1)))
			for k in 2: M[i * 4 + k] = roundi(clampf(m[i * ms + k], 0, 1) * 255)
			M[i * 4 + 2] = roundi(clampf(m[i * ms + 2] / (1.0 if ms == 4 else 4.0), 0, 1) * 255)
		A[Mesh.ARRAY_INDEX] = I; A[Mesh.ARRAY_COLOR] = C; A[Mesh.ARRAY_CUSTOM0] = M; var o := ArrayMesh.new(); o.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A, [], {}, Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT); o.custom_aabb = AABB(Vector3(-2, -1, -2), Vector3(4, 5, 4)); ResourceSaver.save(o, "res://models/wear/piece_%s.res" % g, ResourceSaver.FLAG_COMPRESS); print(g, " ", n, " corners, ", I.size() / 3, " triangles, surface numbers ", ms)
	quit()
