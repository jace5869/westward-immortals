class_name Snd extends Node
## Sounds and music. The files were drawn by the web game itself (tools/sounds.py), each at its own loudness.
var loops: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/loops.json")); var bank := {}; var rules := {}; var names := {}; var last := {}; var voices: Array[AudioStreamPlayer] = []; var music: AudioStreamPlayer; var bed: AudioStreamPlayer; var call_: AudioStreamPlayer; var tuned: Array = []; var with_music := true; var here := ""; var ear := Vector3.ZERO; var on := true; var me = null; var sig: AudioStreamPlayer; var sigT := -9.0
## The match sets this to its own clock, which starts again at zero with every match: times kept from the last one would hold sounds back for minutes
var clock := 0.0:
	set(v):
		if v < clock - 0.5: last.clear(); sigT = -9.0
		clock = v
## how far the score steps back under a signature, in dB
var duck := 0.0:
	set(v): duck = v; if music != null and tuned.size() > 2: music.volume_db = tuned[2] + v
func _ready():
	names = JSON.parse_string(FileAccess.get_file_as_string("res://data/names.json")); rules = names.sfx
	for f in ResourceLoader.list_directory("res://sound"):
		if not f.ends_with(".ogg"): continue
		var n := f.get_slice(".", 0)
		if not bank.has(n): bank[n] = []
		bank[n].append(load("res://sound/" + f))
	for i in 20: var v := AudioStreamPlayer.new(); add_child(v); voices.append(v)
	music = AudioStreamPlayer.new(); music.volume_db = -9.0; add_child(music); bed = AudioStreamPlayer.new(); add_child(bed); call_ = AudioStreamPlayer.new(); add_child(call_); sig = AudioStreamPlayer.new(); add_child(sig)
func tune(n: String, loop := true, db := -9.0, from := 0.0):
	tuned = [n, loop, db]; if not with_music: return
	var s: AudioStreamMP3 = load("res://music/%s.mp3" % n); s.loop = loop; if music.stream == s and music.playing: return
	if loop and loops.has(n): smooth(s, loops[n][0], loops[n][1])
	music.stream = s; music.volume_db = db + duck; music.play(from)
## From b straight back to a, not from the end of the file to its opening. Godot counts the length in beats, so b is written as 1000 of them
static func smooth(s: AudioStreamMP3, a: float, b: float): s.loop_offset = a; s.bpm = 60000.0 / b; s.beat_count = 1000
func music_on(v: bool):
	if v == with_music: return
	with_music = v
	if not v: music.stop(); call_.stop(); sig.stop()
	elif tuned.size() > 0: tune(tuned[0], tuned[1], tuned[2])
func quiet(): call_.stop(); bed.stop(); here = ""
func sound_on(v: bool):
	if v == on: return
	on = v
	if v: scenery(here)
	else: bed.stop(); for w in voices: w.stop()
func hush(): tuned = []; music.stop()
## A hero's signature (music/u_<hero>.mp3, written in score/ults.py) over the score as the ultimate is cast.
## who: 0 you, 1 a friend, 2 a foe (three semitones lower, so it sounds darker). Says whether it played
func motif(hid: String, who := 0) -> bool:
	var f := "res://music/u_%s.mp3" % hid
	if not on or not with_music or not ResourceLoader.exists(f) or (who > 0 and clock < sigT): return false
	var s: AudioStreamMP3 = load(f); var r := 0.841 if who == 2 else 1.0; s.loop = false; sigT = clock + 1.8
	sig.stream = s; sig.pitch_scale = r; sig.volume_db = [-3.0, -9.0, -6.0][who]; sig.play()
	var tw := create_tween(); tw.tween_property(self, "duck", -6.0, 0.08); tw.tween_interval(maxf(0.3, s.get_length() / r - 0.7)); tw.tween_property(self, "duck", 0.0, 0.5)
	return true
## the battle call: dun, dun, dun, DUNNNN. Says when each blow falls
func sting() -> Array:
	hush()
	if on: call_.stream = load("res://music/sting.mp3"); call_.volume_db = -7.0; call_.play()
	return [0.06, 0.66, 1.26, 1.86]
func scenery(n: String):
	here = n; if not on or n == "": return
	var s: AudioStreamOggVorbis = bank["bed_" + n][0]; s.loop = true; bed.stream = s; bed.volume_db = -4.0; bed.play()
func play(n, v := 1.0, at = null, rate := 1.0):
	if not on or n == null or not bank.has(n): return
	var O: Dictionary = rules.get(n, {}); if clock - last.get(n, -9.0) < O.get("gap", 0.06): return
	var g := v
	if at != null and not O.get("flat"): var d := Vector2(at.x - ear.x, at.z - ear.z).length() / float(O.get("far", 9)); g *= 1.0 / (1.0 + d * d)
	if g < 0.03: return
	last[n] = clock; var best: AudioStreamPlayer = null
	for w in voices: if not w.playing: best = w; break
	if best == null: return
	var b: Array = bank[n]; best.stream = b[randi() % b.size()]; best.volume_db = linear_to_db(g); best.pitch_scale = rate * (1.0 if O.get("flat") else randf_range(0.96, 1.04)); best.play()
func whose(by, to = null) -> float: return 1.32 if by == me else (1.15 if to == me else 0.72)
func on_hit(e: Dictionary, u):
	var l = e.get("look"); var big: bool = (true if e.get("big") else false); var wall: bool = u != null and u.kind in ["tower", "core"]; var n: String = "hit_minion" if l == "minion" else ("hit_stone" if wall and not big else names.hit.get(l, "hit_%s" % l if bank.has("hit_%s" % l) else "hit")); var k := whose(e.get("by"), e.get("to")); play(n, (1.5 if big else 1.0) * k, e, 0.86 if big else 1.0)
	if l != "minion": play("thumpbig" if big else "thump", (0.9 if big else 0.6) * k, e)
func on_fx(e: Dictionary, u, fx: Fx):
	var S = names.fx.get(e.n); if S == null or S is String and S == "": return
	var at := {"x": e.get("x") if e.get("x") != null else (u.x if u != null else 0.0), "z": e.get("z") if e.get("z") != null else (u.z if u != null else 0.0)}
	for q in ([[0, S]] if S is String else S): var n: String = q[1]; fx.wait(q[0], func(): play(n, 1.0, at))
