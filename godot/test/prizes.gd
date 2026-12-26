extends SceneTree
## godot --headless -s test/prizes.gd : a won match on Hard with the boss on your side, from Play to the result and the next match
func _initialize():
	Keep.file = "user://keep_prize.json"; for f in ["", ".bak"]: if FileAccess.file_exists(Keep.file + f): DirAccess.remove_absolute(Keep.file + f)
	var main = load("res://game/main.tscn").instantiate(); root.add_child(main); Keep.S.sel = {"hero": "tang", "mode": 3, "diff": 2, "map": "snow"}; for i in 3: await process_frame
	main.start(); while not main.M.ready_: await process_frame
	main.M.intro = null; for i in 30: await process_frame
	main.M.prize(); for i in 20: await process_frame
	main.M.s.over = {"team": 0.0, "why": "core", "t": 201.0}; main.M.handle({"type": "over", "team": 0.0}); while main.M: await process_frame
	for i in 5: await process_frame
	print("t sheet ", main.menu.kind, ", got ", main.menu.last.got.map(func(g): return g[0] + " " + str(g[1])), ", xp +", main.menu.last.up.n, ", hero on stage ", main.who)
	for b in main.menu.panel.find_children("*", "Button", true, false): if b.text in ["Wear it", "Use it"]: b.pressed.emit()
	await process_frame; print("t wears ", Keep.on("tang"), " kit ", Keep.kit("tang"), " on stage ", main.worn.map(func(p): return p.k)); main.start(); while not main.M.ready_: await process_frame
	print("t next match: gear ", main.M.o.gear, " charm ", main.M.o.charm, " look ", main.M.P.look, " kit ", main.M.P.kit, " max health ", main.M.P.max); main.leave(); await process_frame; print("t title again ", main.menu.home != null and main.menu.home.visible); quit()
