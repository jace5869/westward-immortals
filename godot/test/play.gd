extends SceneTree
## Plays a match by itself and photographs it: godot --path godot -s test/play.gd -- out=/tmp/p at=20,60 [hero=wukong mode=3 diff=1 w=1280 h=720]
var main; var args := {}; var shots: Array = []; var n := 0; var t0 := 0; var fr: Array = []
func _initialize():
	for a in OS.get_cmdline_user_args(): var kv := a.split("="); args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	if args.has("w"): root.content_scale_size = Vector2i(0, 0); root.size = Vector2i(int(args.w), int(args.h)); DisplayServer.window_set_size(root.size)
	Keep.file = "user://keep_play.json"; Keep.load_(); main = load("res://game/main.tscn").instantiate(); root.add_child(main); await process_frame
	if args.has("touch"): await fingers(); quit(); return
	main.args = {"auto": "1"} if not args.has("still") else {}; Keep.S.sel = {"map": args.get("map", "terrace"), "hero": args.get("hero", "wukong"), "mode": int(args.get("mode", "3")), "diff": int(args.get("diff", "1"))}; Keep.S.opt.numbers = not args.has("clean"); 
	if args.has("sharp"): Keep.S.opt.sharp = float(args.sharp); main.apply() # 0.6: the picture set to Fast, which also draws the coarse heroes
	
	if args.has("skin"): Keep.S.grow.xp[args.get("hero", "wukong")] = 9999.0; Keep.S.wear.wins[args.get("hero", "wukong")] = 9; Keep.S.wear.on[args.get("hero", "wukong")] = {"skin": int(args.skin)}
	if args.has("alts"): Keep.S.grow.xp[args.get("hero", "wukong")] = 9999.0; Keep.S.grow.kit[args.get("hero", "wukong")] = [1, 1, 1, 1]
	main.start(); var M = main.M; main.hud.touch = not args.has("keys"); M.o.auto = not args.has("still"); var at := Array(args.get("at", "20").split(",")).map(func(x): return float(x)); t0 = Time.get_ticks_msec()
	while not M.ready_: await process_frame
	if args.has("flight"): await flight(M); M.finish(); quit(); return
	M.intro = null
	if args.has("pad"): await controller(); M.finish(); quit(); return
	if args.has("casts"): await casts(M); M.finish(); quit(); return
	while at.size() > 0 and is_instance_valid(main.M) and main.M:
		if not args.has("slow") and M.s.t < at[0] - 1.5: M.finish(); M.steps(30); pass
		await process_frame; n += 1
		if main.M == null: print("t match over after frames ", n, " kills ", main.hud.top); quit(); return
		if args.has("cast") and M.s.t > float(args.at.split(",")[0]) - 0.7:
			M.finish(); M.P.lvl = 9.0; M.P.res = 100.0; var e = null
			for u in M.s.units: if u.team != M.P.team and u.kind == "minion" and not u.dead: e = u
			if e: M.P.x = e.x; M.P.z = e.z + 7.0; M.P.dir = PI
			M.press(int(args.cast)); args.erase("cast")
		if M.s != null and M.s.t >= at[0]: at.pop_front(); await shot(str(snappedf(M.s.t, 0.1))); print("t ", M.s.t, " units ", M.s.units.size(), " seen: calls ", root.get_render_info(0, 2), " tris ", root.get_render_info(0, 1), " | shadow: calls ", root.get_render_info(1, 2), " tris ", root.get_render_info(1, 1), " | flat: calls ", root.get_render_info(2, 2), " rules ms ", snappedf(M.cost, 0.01), " show ms ", snappedf(M.work, 0.01), " frames ", n, " wall s ", (Time.get_ticks_msec() - t0) / 1000.0, " nodes ", root.get_tree().get_node_count())
	if args.has("flat"):
		for k in range(-1, 6):
			main.hud.skip = k; for i in 3: await process_frame
			print("t flat without ", k, ": ", root.get_render_info(2, 2))
	M.finish(); quit()
## every ability in turn, beside the nearest foes: casts=0,1,2,3 [alts=1 gap=0.3,0.9] gives a photograph at each moment after the press
func casts(M):
	var gaps := Array(args.get("gap", "0.3,0.9").split(",")).map(func(x): return float(x))
	while M.s.t < 14.0: M.finish(); M.steps(30); await process_frame
	for k in args.casts.split(","):
		M.finish(); M.P.lvl = 9.0; M.P.res = 100.0; M.P.hp = M.P.max; M.P.dead = false
		for i in 4: M.P.cds[i] = 0.0
		var e = null; var far := 1e9
		for u in M.s.units:
			if u.team == M.P.team or u.get("dead") or not (u.kind == "minion" or u.kind == "hero"): continue
			var d: float = absf(u.x - M.P.x) + absf(u.z - M.P.z) - (60.0 if u.kind == "hero" else 0.0)
			if d < far: far = d; e = u
		if e: M.P.x = e.x; M.P.z = e.z + 5.5; M.P.dir = PI
		M.press(int(k)); var t1: float = M.s.t
		for g in gaps:
			while is_instance_valid(main.M) and main.M and M.s.t < t1 + g: await process_frame
			if main.M == null: print("t match over"); return
			await shot("%s_%s" % [k, str(g)]); print("t cast ", k, " +", g, " recharging ", snappedf(M.P.cds[int(k)], 0.1), " numbers of mine on show ", main.hud.nums.filter(func(n): return not n.me and not n.heal and n.at != null).map(func(n): return roundi(n.n)), " off screen ", main.hud.nums.filter(func(n): return not n.me and n.at == null).size())
		if args.has("shout") and int(k) == 3: # the poster and, from the nearest foe, the warning: held still, because this renderer is too slow for them
			main.hud.frozen = true; main.hud.cut(M.P); main.hud.cutin.t = 0.5; await process_frame; await shot("cut")
			for u in M.s.units: if u.kind == "hero" and u.team != M.P.team: main.hud.warn(u); break
			main.hud.cutin = {}; main.hud.alarm.t = 0.6; main.hud.tally = {"n": 3064.0, "t": 1.0, "last": 1.0, "name": str(M.P.D.ab[3].n), "pop": 9.0}; await process_frame; await shot("warn"); main.hud.frozen = false; main.hud.alarm = {}
		M.finish(); M.steps(240); await process_frame
## the opening scene, at moments counted from the first drum
func flight(M):
	for k in args.flight.split(","):
		while M.intro != null and M.intro.t < float(k): await process_frame
		if M.intro == null: for i in 3: await process_frame
		main.hud.frozen = true
		if not main.hud.card.is_empty(): main.hud.card.t = 0.3; await process_frame # the posters are held still: this renderer is too slow for them
		await shot("f" + k); print("t flight ", k, " ", M.intro.t if M.intro != null else "over", " land ", M.land)
	for i in 30: await process_frame
	await shot("fend")
## a controller, played by hand: walk with the left stick, dodge, use each ability, choose a boon, pause
func controller():
	var M = main.M; var ax := func(a: int, v: float): var e := InputEventJoypadMotion.new(); e.axis = a; e.axis_value = v; Input.parse_input_event(e)
	var bt := func(b: int, on := true): var e := InputEventJoypadButton.new(); e.button_index = b; e.pressed = on; Input.parse_input_event(e)
	for i in 5: await process_frame
	var x0: float = M.P.x; var z0: float = M.P.z; ax.call(JOY_AXIS_LEFT_Y, -1.0); for i in 60: await process_frame
	print("t walked ", snappedf(z0 - M.P.z, 0.1), " m up, pad seen ", main.hud.pad); ax.call(JOY_AXIS_LEFT_Y, 0.0); ax.call(JOY_AXIS_LEFT_X, 1.0); x0 = M.P.x; for i in 30: await process_frame
	print("t walked ", snappedf(M.P.x - x0, 0.1), " m right"); ax.call(JOY_AXIS_LEFT_X, 0.0); M.P.lvl = 6.0
	for p in [[JOY_BUTTON_LEFT_SHOULDER, 0], [JOY_BUTTON_RIGHT_SHOULDER, 1], [JOY_BUTTON_Y, 2], [JOY_BUTTON_B, 3]]:
		M.P.res = 100.0; bt.call(p[0]); for i in 80: await process_frame
		print("t ability ", p[1], " recharging ", snappedf(M.P.cds[p[1]], 0.1)); bt.call(p[0], false)
	bt.call(JOY_BUTTON_A); for i in 12: await process_frame
	print("t dodge recharging ", snappedf(M.P.dodgeCd, 0.1)); ax.call(JOY_AXIS_TRIGGER_RIGHT, 1.0); for i in 40: await process_frame
	print("t attack ", M.P.cmd.atk, " offers ", M.P.offers.size()); ax.call(JOY_AXIS_TRIGGER_RIGHT, 0.0); bt.call(JOY_BUTTON_START)
	for i in 2: await process_frame
	print("t paused ", M.paused); bt.call(JOY_BUTTON_START, false); for i in 4: await process_frame
	print("t chosen ", root.gui_get_focus_owner().text if root.gui_get_focus_owner() else "nothing"); bt.call(JOY_BUTTON_A); for i in 2: await process_frame
	bt.call(JOY_BUTTON_A, false); for i in 3: await process_frame
	print("t paused after A on Resume ", M.paused); main.hud.pad = true; main.hud.touch = false; for i in 3: await process_frame
	await shot("pad")
## fingers on glass, from the title into the fight
func fingers():
	for i in 6: await process_frame
	var tap := func(id: int, p: Vector2, on: bool): var e := InputEventScreenTouch.new(); e.index = id; e.position = p; e.pressed = on; root.push_input(e, true)
	var drag := func(id: int, p: Vector2): var e := InputEventScreenDrag.new(); e.index = id; e.position = p; root.push_input(e, true)
	var b: Button = main.menu.find_children("*", "Button", true, false).filter(func(q): return q.text == "Play")[0]; var p := b.global_position + b.size / 2; print("t button ", b.text, " at ", p); tap.call(0, p, true); await process_frame; tap.call(0, p, false)
	if DisplayServer.get_name() == "headless" and main.M == null: main.start()
	for i in 8: await process_frame
	print("t match started ", main.M != null); var M = main.M; while not M.ready_: await process_frame
	M.intro = null; for i in 3: await process_frame
	var h = main.hud; var a := Vector2(h.W * 0.15, h.H * 0.75); var z0: float = M.P.z; var x0: float = M.P.x; tap.call(1, a, true); await process_frame; drag.call(1, a + Vector2(0, -90)); for i in 60: await process_frame
	print("t walked ", snappedf(z0 - M.P.z, 0.1), " m up"); drag.call(1, a + Vector2(90, 0)); x0 = M.P.x; for i in 40: await process_frame
	print("t walked ", snappedf(M.P.x - x0, 0.1), " m right"); M.P.res = 100.0
	for n in 3:
		var q: Vector2 = h.btn[n + 1][1]; tap.call(2, q, true); await process_frame; drag.call(2, q + Vector2(-60, -60)); await process_frame; await process_frame; var seen: bool = M.aiming != null; tap.call(2, q + Vector2(-60, -60), false); for i in 50: await process_frame
		print("t ", h.btn[n + 1][0], " aim shown ", seen, " recharging ", snappedf(M.P.cds[n], 0.1)); M.P.res = 100.0
	tap.call(1, a, false); tap.call(3, h.btn[0][1], true); for i in 5: await process_frame
	print("t standing ", M.stick.length() < 0.01, " attack held ", M.hold); tap.call(3, h.btn[0][1], false); await process_frame; await process_frame; print("t attack let go ", not M.hold); main.notification(Node.NOTIFICATION_WM_GO_BACK_REQUEST); print("t back pauses ", M.paused, " ", main.menu.kind); main.notification(Node.NOTIFICATION_WM_GO_BACK_REQUEST); await process_frame; print("t back again goes on ", not M.paused); main.pause(); await process_frame; main.leave(); await process_frame; print("t left ", main.M == null, ", title ", main.menu.home != null)
func shot(k: String):
	if args.has("dry"): return
	await RenderingServer.frame_post_draw; root.get_texture().get_image().save_jpg("%s_%s.jpg" % [args.get("out", "/tmp/p"), k], 0.92)
