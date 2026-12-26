extends SceneTree
## one ability, photographed: godot -s test/ability.gd -- <film> <file> <t,t,...> [heading] [map] [w h]
func _initialize():
	var a := OS.get_cmdline_user_args(); root.size = Vector2i(int(a[5]) if a.size() > 5 else 844, int(a[6]) if a.size() > 6 else 390); var A = load("res://game/arena.gd").new(); root.add_child(A); A.open(a[4] if a.size() > 4 else "court"); var d := float(a[3]) if a.size() > 3 else PI
	var fx = load("res://game/fx.gd").new(); root.add_child(fx); fx.q = 1.0; fx.arena = A; var c := Camera3D.new(); root.add_child(c); c.fov = 38.0; c.near = 0.5; c.far = 400.0; var f := Vector3(0, 0, 0); c.look_at_from_position(f + Vector3(0, 17.2332, 11.1556), f + Vector3(0, 17.2332 - 0.8016, 11.1556 - 0.5978)); c.make_current()
	RenderingServer.global_shader_parameter_set("open_at", Vector4(f.x, f.z - 0.8, 9.5, 1.0)); var p = fx.film(a[0], 0, 0, d); var n := 0; var t := 0.0
	for i in 6: await process_frame
	for s in a[2].split(","):
		while t < float(s) - 0.001: t += 1.0 / 30.0; fx.update(1.0 / 30.0)
		await process_frame; await process_frame; await RenderingServer.frame_post_draw; root.get_texture().get_image().save_jpg("%s_%d.jpg" % [a[1], n], 0.92); n += 1
	print("seen ", p.L.filter(func(q): return q.on).size(), " of ", p.L.size()); quit()
