extends SceneTree
## Plays a match by itself and photographs it: godot --path godot -s test/play.gd -- out=/tmp/p at=20,60 [hero=wukong mode=3 diff=1 w=1280 h=720]
var main; var args := {}; var shots: Array = []; var n := 0; var t0 := 0; var fr: Array = []
func _initialize():
	for a in OS.get_cmdline_user_args(): var kv := a.split("="); args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	if args.has("w"): root.content_scale_size = Vector2i(0, 0); root.size = Vector2i(int(args.w), int(args.h)); DisplayServer.window_set_size(root.size)
	main = load("res://game/main.tscn").instantiate(); root.add_child(main); await process_frame
	if args.has("title"): await shot("title"); quit(); return
	main.args = {"auto": "1"} if not args.has("still") else {}; main.sel = {"hero": args.get("hero", "wukong"), "mode": int(args.get("mode", "3")), "diff": int(args.get("diff", "1"))}; main.start(); var M = main.M; main.hud.touch = not args.has("keys"); M.o.auto = not args.has("still"); var at := Array(args.get("at", "20").split(",")).map(func(x): return float(x)); t0 = Time.get_ticks_msec()
	while at.size() > 0 and main.M:
		if not args.has("slow") and M.s.t < at[0] - 1.5: M.finish(); M.steps(30); pass
		await process_frame; n += 1
		if args.has("cast") and M.s.t > float(args.at.split(",")[0]) - 0.7: M.P.lvl = 9.0; M.P.res = 100.0; M.press(int(args.cast)); args.erase("cast")
		if M.s != null and M.s.t >= at[0]: at.pop_front(); await shot("%d" % int(M.s.t)); print("t ", M.s.t, " units ", M.s.units.size(), " seen: calls ", root.get_render_info(0, 2), " tris ", root.get_render_info(0, 1), " | shadow: calls ", root.get_render_info(1, 2), " tris ", root.get_render_info(1, 1), " | flat: calls ", root.get_render_info(2, 2), " rules ms ", M.cost, " frames ", n, " wall s ", (Time.get_ticks_msec() - t0) / 1000.0, " nodes ", root.get_tree().get_node_count())
	if args.has("flat"):
		for k in range(-1, 6):
			main.hud.skip = k; for i in 3: await process_frame
			print("t flat without ", k, ": ", root.get_render_info(2, 2))
	M.finish(); quit()
func shot(k: String): await RenderingServer.frame_post_draw; root.get_texture().get_image().save_jpg("%s_%s.jpg" % [args.get("out", "/tmp/p"), k], 0.92)
