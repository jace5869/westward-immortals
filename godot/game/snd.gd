class_name Snd extends Node
## Sounds and music. The files were drawn by the web game itself (tools/sounds.py), each at its own loudness.
var bank := {}; var rules := {}; var names := {}; var last := {}; var voices: Array[AudioStreamPlayer] = []; var music: AudioStreamPlayer; var bed: AudioStreamPlayer; var clock := 0.0; var ear := Vector3.ZERO; var on := true; var me = null
func _ready():
	names = JSON.parse_string(FileAccess.get_file_as_string("res://data/names.json")); rules = names.sfx
	for f in ResourceLoader.list_directory("res://sound"):
		if not f.ends_with(".ogg"): continue
		var n := f.get_slice(".", 0)
		if not bank.has(n): bank[n] = []
		bank[n].append(load("res://sound/" + f))
	for i in 20: var v := AudioStreamPlayer.new(); add_child(v); voices.append(v)
	music = AudioStreamPlayer.new(); music.volume_db = -9.0; add_child(music); bed = AudioStreamPlayer.new(); add_child(bed)
func tune(n: String, loop := true, db := -9.0):
	var s: AudioStreamMP3 = load("res://music/%s.mp3" % n); s.loop = loop; if music.stream == s and music.playing: return
	music.stream = s; music.volume_db = db; music.play()
func scenery(n: String): var s: AudioStreamOggVorbis = bank["bed_" + n][0]; s.loop = true; bed.stream = s; bed.volume_db = -4.0; bed.play()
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
