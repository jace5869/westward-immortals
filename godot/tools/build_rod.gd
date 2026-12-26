extends SceneTree
func _init():
	var j = JSON.parse_string(FileAccess.get_file_as_string("res://import/rod.json")); var A := []; A.resize(Mesh.ARRAY_MAX); var P := PackedVector3Array(); var N := PackedVector3Array(); var C := PackedColorArray(); var I := PackedInt32Array(j.i)
	for i in j.k.size(): P.append(Vector3(j.p[i * 3], j.p[i * 3 + 1], j.p[i * 3 + 2])); N.append(Vector3(j.n[i * 3], j.n[i * 3 + 1], j.n[i * 3 + 2])); C.append(Color(0.07, 0.06, 0.06) if j.k[i] < 0.5 else (Color(1, 0.53, 0.13) if j.k[i] < 2.5 or j.k[i] > 3.5 else Color(0.5, 0.25, 0.08)))
	for i in range(0, I.size() - 2, 3): var t := I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t
	A[Mesh.ARRAY_VERTEX] = P; A[Mesh.ARRAY_NORMAL] = N; A[Mesh.ARRAY_COLOR] = C; A[Mesh.ARRAY_INDEX] = I; var m := ArrayMesh.new(); m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A); print("rod ", error_string(ResourceSaver.save(m, "res://models/rod.res", ResourceSaver.FLAG_COMPRESS))); quit()
