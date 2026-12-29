extends SceneTree
## godot --headless -s test/keep.gd : levels, prizes and saving, compared with what the web game's rules say
func _init():
	Keep.file = "user://keep_test.json"; for f in ["", ".bak", ".new"]: if FileAccess.file_exists(Keep.file + f): DirAccess.remove_absolute(Keep.file + f)
	Keep.load_(); var ok := 0; var bad := 0; var h := "wukong"
	var L := [[Keep.lvl(h), 1], [Keep.at(59).l, 1], [Keep.at(60).l, 2], [Keep.at(1619).l, 9], [Keep.at(1620).l, 10], [Keep.at(5000).of, 0], [Keep.has(h, "skin", 1), false], [Keep.kit(h), [0.0, 0.0, 0.0, 0.0]]]
	Keep.use(h, 1, 1); L.append([Keep.kit(h, true), [0.0, 1.0, 0.0, 0.0]]); L.append([Keep.kit(h), [0.0, 0.0, 0.0, 0.0]]); L.append([Keep.matched(h, true, false), [["skin", 1]]]); L.append([Keep.has(h, "skin", 2), false]); L.append([Keep.boss("flame"), true]); L.append([Keep.boss("flame"), false]); L.append([Keep.charm("flame"), "furnace"]); L.append([Keep.charm("desert"), ""])
	L.append([Keep.matched(h, true, true), [["head", "flame"], ["charm", "furnace"], ["skin", 2]]]); L.append([Keep.news(h), [4, 0]]); Keep.put(h, "head", "flame"); Keep.put(h, "skin", 2); L.append([Keep.on(h), {"skin": 2, "head": "flame"}]); L.append([Keep.news(h)[0], 2])
	var u := {"hid": h, "k": 5.0, "as": 4.0, "stats": {"heal": 800.0, "shield": 0.0, "guard": 0.0}}; var r := Keep.grown({"o": {"diff": 1.0}}, u, true, true); L.append([r.n, 45 + 45 + 37 + 15]); L.append([r.b.l, 2]); L.append([r.gifts[0][0], "art"]); L.append([Keep.knows(h, 0), true]); Keep.use(h, 0, 1); L.append([Keep.kit(h)[0], 1.0]); L.append([Keep.gifts(h, 5).size(), 2]); L.append([Keep.gifts(h, 10).size(), 4])
	Keep.S.opt.far = 1.22; Keep.save(); var was := JSON.stringify(Keep.S); Keep.ready_ = false; Keep.S.wear = {"on": {}, "won": {}, "wins": {}, "hard": {}, "seen": {}, "charm": {}}; Keep.S.grow = {"xp": {}, "kit": {}, "seen": {}}; Keep.S.opt.far = 1.0; Keep.load_(); L.append([JSON.stringify(Keep.S) == was or JSON.stringify(JSON.parse_string(was)) == JSON.stringify(JSON.parse_string(JSON.stringify(Keep.S))), true]); L.append([Keep.on(h), {"skin": 2, "head": "flame"}]); L.append([Keep.how(h, "charm", "furnace").length() > 20, true]); print(Keep.how(h, "charm", "furnace"), " | ", Keep.how(h, "head", "snow"), " | ", Keep.how("tang", "skin", 2), " | ", Keep.title(h))
	for i in L.size():
		if str(L[i][0]) == str(L[i][1]): ok += 1
		else: bad += 1; print("WRONG at ", i, ": ", L[i][0], " should be ", L[i][1])
	print(ok, " right, ", bad, " wrong"); quit()
