extends SceneTree
## Turns godot/import/rig_<id>.json + .bin (tools/export-rigs.js) into models/<id>.res:  godot --path godot -s tools/build_rigs.gd -- wukong tang ...
var B: PackedByteArray
func by(r) -> PackedByteArray: return B.slice(int(r[0]), int(r[0] + r[1]))
func f32(r) -> PackedFloat32Array: return by(r).to_float32_array()
func make(j: Dictionary, idx: PackedInt32Array, small := false) -> ArrayMesh:
	var n := int(j.n); var A := []; A.resize(Mesh.ARRAY_MAX); A[Mesh.ARRAY_VERTEX] = by(j.pos).to_vector3_array(); var fl := 0
	for i in range(0, idx.size() - 2, 3): var t := idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t
	A[Mesh.ARRAY_INDEX] = idx; A[Mesh.ARRAY_CUSTOM1] = by(j.si); A[Mesh.ARRAY_CUSTOM2] = by(j.sw); fl |= Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT; fl |= Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT
	if not small:
		A[Mesh.ARRAY_NORMAL] = by(j.nor).to_vector3_array(); var c := f32(j.col); var C := PackedColorArray(); C.resize(n); var m := f32(j.mre); var s := int(j.mres); var M := PackedByteArray(); M.resize(n * 4)
		for i in n:
			C[i] = Color(sqrt(clampf(c[i * 3], 0, 1)), sqrt(clampf(c[i * 3 + 1], 0, 1)), sqrt(clampf(c[i * 3 + 2], 0, 1))) # as a square root: dark colours keep their steps
			var e := m[i * s + 2] if s == 4 else m[i * s + 2] / 4.0; M[i * 4] = roundi(clampf(m[i * s], 0, 1) * 255); M[i * 4 + 1] = roundi(clampf(m[i * s + 1], 0, 1) * 255); M[i * 4 + 2] = roundi(clampf(e, 0, 1) * 255); M[i * 4 + 3] = roundi(clampf(m[i * s + 3], 0, 1) * 255) if s == 4 else 0
		A[Mesh.ARRAY_COLOR] = C; A[Mesh.ARRAY_CUSTOM0] = M; fl |= Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT
		if j.has("uv"): A[Mesh.ARRAY_TEX_UV] = by(j.uv).to_vector2_array()
		if j.has("fuv"): A[Mesh.ARRAY_CUSTOM3] = f32(j.fuv); fl |= Mesh.ARRAY_CUSTOM_RGB_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM3_SHIFT
	var o := ArrayMesh.new(); o.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A, [], {}, fl); o.custom_aabb = AABB(Vector3(-1.8, -0.4, -1.8), Vector3(3.6, 3.6, 3.6)); return o
func _init():
	for id in OS.get_cmdline_user_args():
		B = FileAccess.get_file_as_bytes("res://import/rig_%s.bin" % id); var j = JSON.parse_string(FileAccess.get_file_as_string("res://import/rig_%s.json" % id)); var R := RigData.new(); R.id = id; R.frames = int(j.frames); R.base = j.base; R.style = j.style; R.clips = j.clips; R.marks = f32(j.marks)
		if j.get("trail"): R.trail = j.trail
		R.mesh = make(j, by(j.idx).to_int32_array())
		if j.has("dark"): R.dark = make(j, by(j.dark).to_int32_array(), true)
		var im := Image.create_from_data(j.bones.size() * 3, R.frames, false, Image.FORMAT_RGBAF, by(j.pose)); im.convert(Image.FORMAT_RGBAH); R.pose = ImageTexture.create_from_image(im)
		if j.get("face"): Image.load_from_file("res://import/rig_%s_face.png" % id).save_png("res://models/%s_face.png" % id)
		if j.get("pic"): Image.load_from_file("res://import/rig_%s_paint.png" % id).save_png("res://models/%s_paint.png" % id)
		print(id, " ", error_string(ResourceSaver.save(R, "res://models/%s.res" % id, ResourceSaver.FLAG_COMPRESS)), " ", FileAccess.get_file_as_bytes("res://models/%s.res" % id).size() / 1024, " KB")
	quit()
