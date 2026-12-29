extends SceneTree
## godot -s test/fighters.gd -- <clip> <0..1> <file> [near] : all eight heroes and the troops, in one movement
func _initialize():
	var a := OS.get_cmdline_user_args(); var A = load("res://game/arena.gd").new(); root.add_child(A); A.open("terrace"); var near := a.size() > 3
	var H := ["wukong", "tang", "sha", "bajie", "dragon", "fan", "bull", "bone"]; var M := ShaderMaterial.new(); var sh = load("res://shaders/hero.gdshader")
	for i in 8:
		var R: RigData = load("res://models/%s.res" % H[i]); var m := MeshInstance3D.new(); m.mesh = R.mesh; M = ShaderMaterial.new(); M.shader = sh; M.set_shader_parameter("pose_t", R.pose); M.set_shader_parameter("damask", load("res://models/damask.png")); M.set_shader_parameter("orm_t", load("res://models/orm.png")); m.material_override = M; root.add_child(m)
		var c = R.clips[a[0]]; var f: float = c.at + float(a[1]) * (c.n - 1); m.set_instance_shader_parameter("pose", Vector4(f, 0, 0, 0)); m.set_instance_shader_parameter("rim", Color("#6ff0e0").srgb_to_linear() if i < 4 else Color("#ff6a4a").srgb_to_linear()); m.scale = Vector3.ONE * R.base; m.position = Vector3((i % 4) * 2.4 - 3.6, 0, 22 + (i / 4) * 3.0); m.rotation.y = 0.3
	var T := ["monkey", "monkeyB", "monkeyC", "imp", "impB", "impC"]
	for i in 6:
		var R: RigData = load("res://models/%s.res" % T[i]); var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_custom_data = true; mm.mesh = R.mesh; mm.instance_count = 3; var n := MultiMeshInstance3D.new(); n.multimesh = mm; M = ShaderMaterial.new(); M.shader = load("res://shaders/troop.gdshader"); M.set_shader_parameter("pose_t", R.pose); M.set_shader_parameter("paint", load("res://models/troop-%s.png" % ("imp" if i > 2 else "monkey"))); n.material_override = M; root.add_child(n)
		var c = R.clips.get(a[0], R.clips.idle)
		for k in 3: mm.set_instance_transform(k, Transform3D(Basis(Vector3.UP, 0.3).scaled(Vector3.ONE * (1.75 if i % 3 == 2 else 1.02)), Vector3((i - 2.5) * 2.2, 0, 27.5 + k * 1.4))); mm.set_instance_custom_data(k, Color(c.at + fmod(float(a[1]) + k * 0.2, 1.0) * (c.n - 1), 0, 0, 0))
	var c := Camera3D.new(); root.add_child(c); c.near = 0.5; c.far = 400.0
	if near: c.fov = 30.0; c.look_at_from_position(Vector3(0, 3.2, 35), Vector3(0, 1.2, 23))
	else: c.fov = 38.0; c.look_at_from_position(Vector3(0, 17.2, 35.2), Vector3(0, 0, 23))
	RenderingServer.global_shader_parameter_set("open_at", Vector4(0, 24, 9.5, 1.0)); c.make_current()
	for i in 10: await process_frame
	await RenderingServer.frame_post_draw; root.get_texture().get_image().save_jpg(a[2], 0.92); quit()
