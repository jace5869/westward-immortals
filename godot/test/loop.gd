extends SceneTree
## Plays every looping piece across its join, without a sound card, and compares what comes after it with what should: godot --headless --path godot -s test/loop.gd
func pull(p: AudioStreamPlayback, n: int) -> PackedVector2Array:
	var o := PackedVector2Array()
	while o.size() < n: o.append_array(p.mix_audio(1.0, mini(2048, n - o.size())))
	return o
func _initialize():
	var L: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/loops.json")); var bad := 0; var R := int(AudioServer.get_mix_rate())
	for n in L:
		var f := "res://music/%s.mp3" % n; if not ResourceLoader.exists(f): continue
		var s: AudioStreamMP3 = load(f); var a: float = L[n][0]; var b: float = L[n][1]; s.loop = true; Snd.smooth(s, a, b)
		var p := s.instantiate_playback(); p.start(b - 2.0); var x := pull(p, R * 4); var q := s.instantiate_playback(); q.start(a - 0.5); var y := pull(q, int(R * 2.5)); var best := -1.0; var at := 0
		# the sound from half a second after the join on must be the sound from a + 0.5 on
		for d in range(-400, 401, 2):
			var c := 0.0; var u := 0.0; var v := 0.0
			for i in range(0, R, 9): var g := x[int(R * 2.5) + i + d].x; var h := y[R + i].x; c += g * h; u += g * g; v += h * h
			c /= sqrt(u * v) + 1e-9
			if c > best: best = c; at = d
		var hole := 1.0
		for w in range(int(R * 1.8), int(R * 2.2), 441):
			var e := 0.0
			for i in 441: e = maxf(e, absf(x[w + i].x))
			hole = minf(hole, e)
		var jump := 0.0; for i in range(int(R * 1.95), int(R * 2.05)): jump = maxf(jump, absf(x[i].x - x[i - 1].x))
		var ok: bool = best > 0.9 and absi(at) < 120 and hole > 0.004; bad += 0 if ok else 1; print("ok   " if ok else "BAD  ", n, "  same music after the join %.2f, off by %.1f ms, quietest 10 ms %.3f, biggest step %.2f" % [best, at * 1000.0 / R, hole, jump])
	print("loops: all smooth" if bad == 0 else "loops: %d not smooth" % bad); quit(bad)
