extends SceneTree
func _init():
	var s := Snd.new(); root.add_child(s); await process_frame
	s.clock = 10.0; s.tune("a_terrace", true, -10.0)
	print("t motif mine ", s.motif("wukong", 0), " music at ", s.music.volume_db)
	print("t motif foe held ", s.motif("bull", 2))
	for i in 20: await process_frame
	print("t ducked to ", snappedf(s.music.volume_db, 0.1), " sig playing ", s.sig.playing, " len ", snappedf(s.sig.stream.get_length(), 0.01))
	s.clock = 13.0; print("t motif foe later ", s.motif("bull", 2), " pitch ", s.sig.pitch_scale)
	s.music_on(false); print("t music off -> ", s.motif("tang", 0))
	for h in ["wukong", "tang", "sha", "bajie", "dragon", "fan", "bull", "bone"]: if not ResourceLoader.exists("res://music/u_%s.mp3" % h): print("t MISSING ", h)
	var w: AudioStreamMP3 = load("res://music/win.mp3"); var l: AudioStreamMP3 = load("res://music/lose.mp3"); print("t win ", snappedf(w.get_length(), 0.1), " lose ", snappedf(l.get_length(), 0.1))
	quit()
