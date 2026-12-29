extends SceneTree
## Photographs the title and every sheet: godot --path godot -s test/menus.gd -- out=/tmp/m w=540 h=1170 [only=wear,info] [hero=sha] [rich=1]
var main; var args := {}
func _initialize():
	for a in OS.get_cmdline_user_args(): var kv := a.split("="); args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	root.content_scale_size = Vector2i.ZERO; root.size = Vector2i(int(args.get("w", "540")), int(args.get("h", "1170"))); DisplayServer.window_set_size(root.size); Keep.file = "user://keep_shot.json"
	if args.has("rich"): Keep.load_(); Keep.S.grow.xp = {"wukong": 900.0, "sha": 1700.0, "tang": 420.0}; Keep.S.wear.wins = {"wukong": 2, "sha": 5}; Keep.S.wear.won = {"flame": 1, "snow": 1, "terrace": 1}; Keep.S.wear.charm = {"furnace": 1}; Keep.S.wear.on = {"wukong": {"skin": 1, "head": "flame", "back": "terrace"}}
	Keep.load_(); if args.has("hero"): Keep.S.sel.hero = args.hero
	main = load("res://game/main.tscn").instantiate(); root.add_child(main); for i in 4: await process_frame
	var only: PackedStringArray = args.get("only", "title,match,info,wear,head,set,help,result").split(",")
	for k in only:
		main.menu.shut(); main.menu.back = ""; main.menu.tries = {}; main.menu.fresh(); await settle()
		match k:
			"title": pass
			"head", "back", "charm", "weapon", "cloud", "skin": main.menu.tab = k; main.menu.open("wear")
			"wear": main.menu.tab = "skin"; main.menu.open("wear")
			"try": main.menu.tab = "back"; main.menu.open("wear"); await settle(); main.menu.wear("desert")
			"result": main.menu.last = {"won": true, "t": 214.0, "why": "core", "hid": main.menu.sel().hero, "best": "You were the best of the match.", "up": {"n": 142, "a": {"l": 1, "xp": 30, "of": 60}, "b": {"l": 2, "xp": 82, "of": 90}}, "got": [["head", "flame"], ["skin", 1]] + Keep.gifts(main.menu.sel().hero, 2) + Keep.gifts(main.menu.sel().hero, 5), "table": [["You, Sun Wukong", "9", "5 / 2 / 4", "12.3k", "0.8k", 0, true], ["Tang Sanzang", "8", "2 / 3 / 6", "8.1k", "5.0k", 0, false], ["White Dragon Prince", "8", "1 / 3 / 5", "9.4k", "0.0k", 0, false], ["Bull Demon King", "8", "3 / 4 / 1", "10.0k", "0.0k", 1, false], ["Princess Iron Fan", "7", "2 / 2 / 2", "6.0k", "1.9k", 1, false], ["Zhu Bajie", "7", "1 / 4 / 2", "5.2k", "4.0k", 1, false]]}; main.menu.open("result")
			_: main.menu.open(k)
		await settle(); await shot(k); print("t ", k, " hero ", main.who, " worn ", main.worn.map(func(p): return p.k))
	quit()
func settle(): for i in 14: await process_frame
func shot(k: String): await RenderingServer.frame_post_draw; root.get_texture().get_image().save_jpg("%s_%s.jpg" % [args.get("out", "/tmp/m"), k], 0.9)
