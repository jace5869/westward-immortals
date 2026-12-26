extends SceneTree
## does Godot's picture of a known light match our own curve? godot -s test/film.gd
const S := [[0.01, 0.01, 0.01], [0.05, 0.03, 0.02], [0.1, 0.12, 0.03], [0.3, 0.2, 0.1], [0.6, 0.6, 0.6], [1.0, 0.4, 0.1], [2.0, 1.8, 1.5], [6.0, 3.0, 1.0]]
func shot(what: String, want: Callable):
	for i in 6: await process_frame
	await RenderingServer.frame_post_draw; var I := root.get_texture().get_image(); var o := ""
	for i in 8: var w: Vector3 = want.call(Vector3(S[i][0], S[i][1], S[i][2])) * 255.0; var g := I.get_pixel(int(640 + (i - 3.5) * 150), 360); o += "\n  %s want %s got %s" % [S[i], Vector3i(w.round()), Vector3i(roundi(g.r * 255), roundi(g.g * 255), roundi(g.b * 255))]
	print(what, o)
func _initialize():
	var L = JSON.parse_string(FileAccess.get_file_as_string("res://arenas/terrace.json"))
	var W := WorldEnvironment.new(); var E := Environment.new(); W.environment = E; root.add_child(W); E.background_mode = Environment.BG_COLOR
	var c := Camera3D.new(); c.projection = Camera3D.PROJECTION_ORTHOGONAL; c.size = 7.2; c.position.z = 2; root.add_child(c)
	for i in 8:
		var m := MeshInstance3D.new(); m.mesh = QuadMesh.new(); var M := ShaderMaterial.new(); M.shader = Shader.new(); M.shader.code = "shader_type spatial; render_mode unshaded; uniform vec3 c; void fragment(){\n#if CURRENT_RENDERER == RENDERER_COMPATIBILITY\nALBEDO=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031,c));\n#else\nALBEDO=c;\n#endif\n}"; M.set_shader_parameter("c", Vector3(S[i][0], S[i][1], S[i][2])); m.material_override = M; m.position.x = (i - 3.5) * 1.5; root.add_child(m)
	var e := func(v: Vector3): return Vector3(Film.srgb(v.x), Film.srgb(v.y), Film.srgb(v.z))
	var W2 := Film.WHITE * Film.WHITE
	var rh := func(v: Vector3): return (v + v * v / W2) / (v + Vector3.ONE)
	await shot("linear", func(v): return e.call(v.min(Vector3.ONE)))
	E.tonemap_mode = Environment.TONE_MAPPER_REINHARDT; E.tonemap_white = Film.WHITE; await shot("reinhard", func(v): return e.call(rh.call(v)))
	E.adjustment_enabled = true; await shot("adjust", func(v): return e.call(rh.call(v)))
	E.adjustment_color_correction = Film.table(L); await shot("table", func(v): return Film.grade(v, L)); quit()
