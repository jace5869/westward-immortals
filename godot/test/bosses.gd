extends SceneTree
## godot -s test/bosses.gd -- <file> [clip] [0..1] : all ten bosses in a row, each in its own arena's light is not needed here
func _initialize():
	var a := OS.get_cmdline_user_args(); root.size = Vector2i(1600, 900); var A = load("res://game/arena.gd").new(); root.add_child(A); A.open("terrace"); var V := Views.new(); root.add_child(V); await process_frame
	var B := ["terrace", "flame", "palace", "bamboo", "court", "desert", "snow", "webs", "market", "hell"]
	for i in 10:
		var u := {"id": i + 1, "x": (i % 5) * 7.0 - 14.0, "z": 20.0 + (i / 5) * 8.0, "dir": 0.35, "kind": "boss", "boss": B[i], "team": 2.0}; var o = V.add_one(u); var c = o.R.clips[a[1] if a.size() > 1 else "idle"]; var f: float = c.at + float(a[2] if a.size() > 2 else 0.3) * (c.n - 1)
		o.m.position = Vector3(u.x, 0, u.z); o.m.rotation.y = 0.35
		for q in [o.m] + o.parts: q.set_instance_shader_parameter("pose", Vector4(f, 0, 0, 0))
	var c := Camera3D.new(); root.add_child(c); c.near = 0.5; c.far = 400.0; c.fov = 34.0; c.look_at_from_position(Vector3(0, 20, 52), Vector3(0, 1.2, 24)); RenderingServer.global_shader_parameter_set("open_at", Vector4(0, 24, 26, 1.0)); c.make_current()
	for i in 10: await process_frame
	await RenderingServer.frame_post_draw; root.get_texture().get_image().save_jpg(a[0], 0.92); quit()
