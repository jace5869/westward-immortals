extends SceneTree
func _init():
	var o = JSON.parse_string(FileAccess.get_file_as_string("res://test/parity.in.json")); var out := FileAccess.open("res://test/parity.out.txt", FileAccess.WRITE); var J = load("res://game/js.gd")
	for c in o.runs:
		var s = load("res://test/rules_exact.gd").new(); s.tables(); s.start(J._floats(c.o)); var t0 := Time.get_ticks_usec(); var n := int(c.n)
		for i in n:
			s.step(1.0 / 60.0); if s.player.offers and s.player.offers.size() and s.player.offers[0]: s.choose(0.0)
			var h := 0.0; for u in s.units: h += u.x * 3.0 + u.z * 7.0 + u.hp + u.dir
			out.store_line("%d %d %.12f %d" % [i, int(s.s), h, s.units.size()]); s.ev.clear()
			if c.has("dump") and i == int(c.dump):
				var D := []
				for u in s.units:
					var e := {}
					for k in u:
						if not (u[k] is Dictionary or u[k] is Array or u[k] is Callable or u[k] is Object): e[k] = u[k]
					for k in u.st: e["st." + k] = u.st[k]
					D.append(e)
				out.store_line("dump " + JSON.stringify(D)); break
			if s.over: break
		out.store_line("end %.3f ms a step, over %s t %.3f" % [(Time.get_ticks_usec() - t0) / 1000.0 / n, str(s.over), s.t])
	out.close(); quit()
