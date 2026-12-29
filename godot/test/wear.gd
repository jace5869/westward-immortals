extends SceneTree
## Photographs heroes as they can be dressed: godot --path godot -s test/wear.gd -- out=/tmp/wear.jpg "wear=wukong:skin=1 weapon=2;tang:head=flame back=terrace charm=heaven" [t=1.5 back=1 clip=idle]
func _initialize():
	var args := {}; for a in OS.get_cmdline_user_args(): var i := a.find("="); args[a.left(i)] = a.substr(i + 1)
	var L: PackedStringArray = args.get("wear", "wukong:skin=1").split(";"); var n := L.size(); root.content_scale_size = Vector2i.ZERO; root.size = Vector2i(mini(230 * n, 1590), int(args.get("h", "400"))); DisplayServer.window_set_size(root.size); await process_frame
	var A := Arena.new(); root.add_child(A); A.open(args.get("map", "terrace")); await process_frame; if args.has("glow"): var gq: PackedStringArray = args.glow.split(","); A.env.environment.glow_enabled = float(gq[0]) > 0; A.env.environment.glow_hdr_threshold = float(gq[0]); A.env.environment.glow_intensity = float(gq[1]) if gq.size() > 1 else 0.55; if gq.size() > 2: for i in 7: A.env.environment.set_glow_level(i, [0.0, 0.3, 0.8, 1.0, 0.8, 0.4, 0.0][i])
	var cam := Camera3D.new(); root.add_child(cam); cam.fov = 24; cam.make_current(); var X := 0.0; var Z := float(args.get("z", "22")); var gap := 1.75
	for i in n:
		var id := L[i].get_slice(":", 0); var w := {}
		for q in L[i].get_slice(":", 1).split(" ", false): var k := q.get_slice("=", 0); var v := q.get_slice("=", 1); w[k] = int(v) if v.is_valid_int() else v
		var R := Views.rig(id); var m := MeshInstance3D.new(); root.add_child(m); m.position = Vector3(X + (i - (n - 1) / 2.0) * gap, 0, Z); m.scale = Vector3.ONE * R.base; m.rotation.y = PI - 0.4 if args.has("back") else 0.3; m.set_instance_shader_parameter("rim", Vector3(1, 0.7, 0.36)); m.set_instance_shader_parameter("rim_k", 0.9); var W := Dress.up(m, id, w, [], args.get("lod", "fine"))
		var c: Dictionary = R.clips[args.get("clip", "idle")]; var p := Vector4(c.at + 0.4 * (c.n - 1), 0, 0, 0); m.set_instance_shader_parameter("pose", p); Dress.live(W, float(args.get("t", "1.5")), 0.0); Dress.both(W, p, Vector4.ZERO)
	A.follow(Vector3(X, 0, Z)); Arena.glob("open_at", Vector4(X, Z + 2, 9, 1)); var d := (n * gap / 2.0) / (tan(deg_to_rad(12.0)) * root.size.aspect()); cam.look_at_from_position(Vector3(X, 1.6, Z + d), Vector3(X, 1.25, Z)); for i in 4: await process_frame
	await RenderingServer.frame_post_draw; root.get_texture().get_image().save_jpg(args.get("out", "/tmp/wear.jpg"), 0.92); quit()
