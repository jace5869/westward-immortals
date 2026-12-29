extends SceneTree
## every effect program side by side, halfway through: godot -s test/shaders.gd -- /tmp/x.jpg
func _initialize():
	var c := Camera3D.new(); c.projection = Camera3D.PROJECTION_ORTHOGONAL; c.size = 9.0; c.position = Vector3(0, 6, 8); c.rotation.x = -0.6; root.add_child(c); var i := 0; var W := WorldEnvironment.new(); W.environment = Environment.new(); W.environment.background_mode = Environment.BG_COLOR; W.environment.background_color = Color(0.25, 0.22, 0.2); root.add_child(W); RenderingServer.global_shader_parameter_set("noise_t", load("res://art/noise.res"))
	for f in DirAccess.get_files_at("res://shaders/fx"):
		if not f.ends_with(".gdshader"): continue
		var m := MeshInstance3D.new(); var M := ShaderMaterial.new(); M.shader = load("res://shaders/fx/" + f); var k := f.get_basename()
		if k in ["pillar", "swirl", "fire", "fire_n", "lava", "lava_n", "water", "water_n", "deep", "deep_n", "swirl_n", "gale"]: var q := CylinderMesh.new(); q.top_radius = 0.6; q.bottom_radius = 0.75; q.height = 1.6; q.cap_top = false; q.cap_bottom = false; m.mesh = q
		elif k in ["dome", "crystal", "crystal_n", "pearl", "pearl_n"]: m.mesh = SphereMesh.new()
		else: var q := PlaneMesh.new(); q.size = Vector2(1.7, 1.7); m.mesh = q
		m.material_override = M; m.set_instance_shader_parameter("c1", Vector3(1.6, 1.3, 0.6)); m.set_instance_shader_parameter("c2", Vector3(1.0, 0.35, 0.1)); m.set_instance_shader_parameter("q_", Vector4(0.45, 1, 1.7, 0)); m.position = Vector3((i % 8) * 1.95 - 6.8, 0, (i / 8) * 2.6 - 4.0); root.add_child(m); print(i, " ", k); i += 1
	for q in 8: await process_frame
	await RenderingServer.frame_post_draw; root.get_texture().get_image().save_jpg(OS.get_cmdline_user_args()[0]); quit()
