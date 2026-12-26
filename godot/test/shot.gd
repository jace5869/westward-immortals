extends SceneTree
## godot -s test/shot.gd -- <map> <x> <z> <file> : one picture from the game's camera
func _initialize():
	var a := OS.get_cmdline_user_args(); root.size = Vector2i(int(a[4]) if a.size() > 4 else 1280, int(a[5]) if a.size() > 5 else 720); var A = load("res://game/arena.gd").new(); root.add_child(A); A.open(a[0])
	for k in (["tower0_0", "tower1_0", "core0_2", "core1_2"] if a[0] == "terrace" else []):
		var p = {"tower0_0": Vector3(0, 0, 14), "tower1_0": Vector3(0, 0, -14), "core0_2": Vector3(0, 0, 55), "core1_2": Vector3(0, 0, -55)}[k]; var t = load("res://arenas/%s.scn" % k).instantiate(); root.add_child(t); t.position = p
	var c := Camera3D.new(); root.add_child(c); c.fov = 38.0; c.near = 0.5; c.far = 400.0; var f := Vector3(float(a[1]), 0, float(a[2])); c.look_at_from_position(f + Vector3(0, 17.2332, 11.1556), f + Vector3(0, 17.2332 - 0.8016, 11.1556 - 0.5978)); c.make_current()
	RenderingServer.global_shader_parameter_set("open_at", Vector4(f.x, f.z - 0.8, A.dome(f.x, f.z, false), 1.0))
	for i in 12: await process_frame
	await RenderingServer.frame_post_draw; root.get_texture().get_image().save_jpg(a[3], 0.92); print("calls ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), " tris ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME)); quit()
