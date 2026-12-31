extends Node
## The stage behind the title, then a match, then the title again. Every button and sheet is in menu.gd.
var snd: Snd; var arena: Arena; var M: Match; var hud: Hud; var menu: Menu; var world: Node3D; var args := {}; var res := 1.0
var spot := Vector3(0, 0, 22); var lanes := {}; var cam: Camera3D; var hero: MeshInstance3D; var worn: Array = []; var on_ := {}; var who := ""; var fx: Fx; var t := 0.0; var show_t := -1.0; var aura = null; var au := 0.0; var turn := 0.0; var lift := 0.0; var air: MeshInstance3D; var foot: MeshInstance3D; var view := Vector3(5.2, 0.5, 0.0) ## how tall a piece of the world the camera sees, at what height, how far to the side
func _ready():
	for a in OS.get_cmdline_user_args(): var kv := a.split("="); args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	if args.size() > 0: Keep.file = "user://keep_test.json"
	Keep.load_(); if args.has("map"): Keep.S.sel.map = args.map
	for p in [["ui_accept", JOY_BUTTON_A], ["ui_cancel", JOY_BUTTON_B]]: var e := InputEventJoypadButton.new(); e.button_index = p[1]; e.device = -1; InputMap.action_add_event(p[0], e)
	Engine.max_fps = 0; snd = Snd.new(); add_child(snd); world = Node3D.new(); add_child(world); visit(Keep.S.sel.map); var c := CanvasLayer.new(); add_child(c); hud = Hud.new(); hud.visible = false; c.add_child(hud); hud.pause.connect(pause); menu = Menu.new(); menu.main = self; c.add_child(menu)
	get_tree().quit_on_go_back = false; get_viewport().size_changed.connect(func(): apply(); menu.fresh()); apply(); title()
	if args.has("play"): for k in ["hero", "map"]: if args.has(k): Keep.S.sel[k] = args[k]
	if args.has("play"): for k in ["mode", "diff"]: if args.has(k): Keep.S.sel[k] = int(args[k])
	if args.has("play"): start()
## what the settings say. Very fine screens gain nothing from drawing every point of the field: 1080 lines are plenty
func apply():
	var o: Dictionary = Keep.S.opt; snd.sound_on(o.sound); snd.music_on(o.music and o.sound); var s := DisplayServer.window_get_size(); res = (clampf(1080.0 / minf(s.x, s.y), 0.5, 1.0) if OS.has_feature("mobile") else 1.0) * o.sharp; get_viewport().scaling_3d_scale = res; hud.res = res; hud.s_top = res; hud.s_age = 0; hud.numbers = o.numbers; Views.lod = "lite" if o.sharp < 0.7 else "mid"
	if M: M.fx.calm = o.calm
# ---- the stage ----
func visit(id: String):
	if arena and arena.id == id: return
	if arena: arena.queue_free(); world.remove_child(arena)
	arena = Arena.new(); world.add_child(arena); arena.open(id); if fx: fx.arena = arena
	if not lanes.has(id): lanes[id] = JSON.parse_string(FileAccess.get_file_as_string("res://data/maps/%s.json" % id)).lanes
	var best := 1e9
	for l in lanes[id]:
		for p in l: var x := Hud.num(p[0]); var z := Hud.num(p[1]); var d: float = absf(z - 22.0) + absf(x) * 0.6; if d < best: best = d; spot = Vector3(x, 0, z)
	if hero: hero.position = spot
func title():
	cam = Camera3D.new(); cam.fov = 34; world.add_child(cam); cam.make_current(); hero = MeshInstance3D.new(); hero.set_instance_shader_parameter("rim", Vector3(1.0, 0.7, 0.36)); hero.set_instance_shader_parameter("rim_k", 0.9); hero.set_instance_shader_parameter("state", Vector4.ZERO); world.add_child(hero); worn = []; who = ""; fx = Fx.new(); fx.snd = snd; fx.arena = arena; world.add_child(fx); breathe(); stage(); snd.tune("vibes", true, -11.0); snd.quiet(); menu.fresh()
## the painted air behind the hero, as src/air.js: the title camera sees only layer 11, which holds the hero, the air and what sparkles, so the arena is not drawn
const RIMS := {"wukong": ["#ff5a1a", 1.5], "tang": ["#ffc040", 1.6], "sha": ["#5fd0ff", 1.6], "bajie": ["#ff5a9a", 1.5], "dragon": ["#8fd0ff", 1.6], "fan": ["#7affc0", 1.4], "bull": ["#b46aff", 1.9], "bone": ["#b070ff", 1.7]}
func deep(n: Node): if n is VisualInstance3D: n.layers |= 1 << 10
func breathe():
	cam.cull_mask = 1 << 10; air = MeshInstance3D.new(); air.mesh = QuadMesh.new(); var m := ShaderMaterial.new(); m.shader = load("res://shaders/sky_paint.gdshader"); air.material_override = m; air.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; cam.add_child(air); foot = MeshInstance3D.new(); foot.mesh = PlaneMesh.new(); foot.mesh.size = Vector2(3.2, 3.2); var f := ShaderMaterial.new(); f.shader = load("res://shaders/foot.gdshader"); foot.material_override = f; foot.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; hero.add_child(foot); foot.top_level = true
	for q in [hero, air, foot]: deep(q)
	for q in fx.get_children(): deep(q)
	fx.child_entered_tree.connect(deep); hero.child_entered_tree.connect(deep)
func stage(): who = ""; dress()
func dress():
	if hero == null: return
	var h: String = Keep.S.sel.hero; var w := menu.look()
	if h == who and w == on_: return
	if h != who: show_t = -1.0
	var rk: Array = RIMS[h]; var rc := Color(rk[0]).srgb_to_linear(); hero.set_instance_shader_parameter("rim", Vector3(rc.r, rc.g, rc.b)); hero.set_instance_shader_parameter("rim_k", rk[1]); air.material_override.set_shader_parameter("pic", load("res://art/air/%s.webp" % h)); who = h; on_ = w; hero.scale = Vector3.ONE * Views.rig(h).base; hero.position = spot; worn = Dress.up(hero, h, w, worn, "fine"); aura = Dress.look_of(h, w).aura
func show_off(): show_t = 0.0; menu.turn = 0.0; var c: String = Dress.book().heroes[Keep.S.sel.hero].col; fx.pillar(spot.x, spot.z, 1.2, 6, fx.col(c, 1.4), fx.col("#ffffff", 0.8), 0.7); fx.ring(spot.x, spot.z, 3, fx.col(c, 1.8), fx.col(c, 1), 0.6); fx.burst({"x": spot.x, "z": spot.z, "y": 0.3, "r": 0.8, "n": 24, "c": c, "k": 2.0, "sp": 2.0, "vy": 3.0, "l": 0.9, "s": 0.3, "sh": "star"}); snd.play("swing_" + str(Keep.S.sel.hero), 1.4)
func spark(): fx.ring(spot.x, spot.z, 1.3, fx.col("#fff0c0", 1.5), fx.col("#ffb84a", 1), 0.5)
func strike(): # the hero's end, free the stage
	hero.queue_free(); cam.queue_free(); fx.queue_free(); hero = null; cam = null; fx = null; worn = []
func _process(dt: float):
	if hero == null: return
	t += dt; var R := Views.rig(who); var c: Dictionary = R.clips.idle; var f: float = c.at + fposmod(t / c.d, 1.0) * (c.n - 1); var P := Vector4(f, 0, 0, 0)
	if show_t >= 0: # chosen: he shows his last blow once
		show_t += dt; var a: Dictionary = R.clips.atk2; var p := show_t / 0.75
		if p >= 1.0: P = Vector4(f, a.at + a.n - 1, 1.0 - clampf((show_t - 0.75) / 0.25, 0, 1), 0); show_t = show_t if show_t < 1.0 else -1.0
		else: P.x = a.at + p * (a.n - 1); P.y = f; P.z = 1.0 - clampf(show_t / 0.12, 0, 1)
	var open: bool = menu.kind == "wear"; var tab := menu.tab if open else ""; var e := 1.0 - exp(-6.0 * dt); turn = lerpf(turn, (2.7 if tab == "back" else 0.0) + menu.turn, minf(1.0, e * 1.6)); lift = lerpf(lift, 0.42 if tab == "cloud" else 0.0, e)
	hero.rotation.y = 0.15 + sin(t * 0.3) * 0.15 + turn; hero.position = spot + Vector3(0, lift, 0); hero.set_instance_shader_parameter("pose", P); Dress.live(worn, t, 0.0); Dress.both(worn, P, Vector4.ZERO); au = Dress.aura(fx, aura, au, spot.x, lift, spot.z, dt)
	if lift > 0.17 and tab == "cloud": var q: Dictionary = Dress.book().clouds[int(on_.get("cloud", 0))]; fx.burst({"x": spot.x, "z": spot.z, "y": 0.18, "r": 0.95, "n": 2, "c": q.c, "nor": 1, "sh": "smoke", "sp": 0.8, "l": 0.7, "s": 1.1, "grow": 1.4, "a": 0.75}); if randf() < 0.25: fx.burst({"x": spot.x, "z": spot.z, "y": 0.3, "r": 1.0, "n": 1, "c": q.s, "k": 2.2, "sh": "star", "sp": 0.8, "vy": 0.7, "l": 0.8, "s": 0.3})
	# the camera: the whole figure, or closer when something is tried on; always in the part of the screen the sheet leaves free
	var tall := menu.tall; var big := 1.12 if who == "bull" else 1.0; var w := Vector3(5.2, 0.6, 0) if tall else Vector3(3.4, 1.25, 0)
	if menu.kind in ["wear", "info", "match"]:
		var F: Array = {"skin": [6.9, 3.5, 1.22], "head": [3.7, 1.9, 1.85], "back": [6.5, 3.4, 1.35], "charm": [6.2, 3.3, 1.35], "weapon": [7.0, 3.7, 1.2], "cloud": [7.4, 3.9, 1.2], "": [4.6, 2.6, 1.7]}[tab]; var vh: float = (F[0] if tall else F[1]) * big; var s := 0.62 if open else 0.76; w = Vector3(vh, F[2] * big - (vh * s * 0.5 if tall else 0.0), 0.0 if tall else vh * (menu.W / menu.H) * minf(448.0 * menu.q / menu.W, 0.6) * 0.5)
	view = view.lerp(w * Vector3(big if menu.kind == "" else 1.0, 1, 1), e) if t > 0.1 else w; var d := view.x / 0.6115; cam.look_at_from_position(spot + Vector3(view.z + sin(t * 0.2) * 0.2, view.y + 0.3 + view.x * 0.06, d), spot + Vector3(view.z, view.y, 0)); var ah := 2.0 * (d + 6.0) * tan(deg_to_rad(cam.fov * 0.5)) * 1.03; var aw := maxf(ah * 1.6, ah * menu.W / menu.H); air.mesh.size = Vector2(aw, aw / 1.6); air.position = Vector3(0, 0, -(d + 6.0)); foot.global_position = spot + Vector3(0, 0.012, 0); arena.follow(spot); Arena.glob("open_at", Vector4(spot.x, spot.z + 2, 7.5, 1)); fx.update(dt); snd.clock += dt
# ---- the match ----
func start():
	if M: leave()
	menu.shut(); if menu.home: menu.home.queue_free(); menu.home = null
	strike(); var S: Dictionary = Keep.S.sel; visit(S.map); var w := Keep.on(S.hero); M = Match.new(); M.hud = hud; hud.M = M; hud.res = get_viewport().scaling_3d_scale; hud.s_age = 0; hud.mini = null; hud.said = ["", "", 9.0]; hud.visible = true; world.add_child(M); M.over.connect(end); var o := {"hero": S.hero, "mode": S.mode, "diff": S.diff, "look": w, "kit": Keep.kit(S.hero, S.mode == 0), "gear": [w.get("head"), w.get("back")].filter(func(x): return x != null), "charm": w.get("charm")}
	if args.has("auto"): o.auto = true
	M.begin(o, arena, snd); apply()
func pause():
	if M == null or M.s == null or M.s.over != null or menu.kind != "": return
	M.paused = true; hud.let_go(); menu.open("pause")
func clear(): M.finish(); M.set_process(false); M.queue_free(); M = null; hud.M = null; hud.visible = false; hud.cutin = {}; hud.alarm = {}; hud.tally = {}; hud.card = {}; hud.u_ready = false; hud.nums.clear(); hud.texts.clear(); hud.shown.clear(); hud.feeds.clear()
func leave(): menu.shut(); menu.back = ""; clear(); title()
## the match is over: what was it worth?
func end(won: bool):
	M.finish(); var s = M.s; var P: Dictionary = M.P; var real: bool = M.o.mode != 0 and not M.o.get("auto", false); var best = s.best(); var H: Array = s.units.filter(func(u): return u.kind == "hero"); H.sort_custom(func(a, b): return a.team < b.team if a.team != b.team else a.dmgDone > b.dmgDone)
	var L := {"won": won, "t": s.over.t, "why": s.over.get("why"), "hid": P.hid, "got": [], "best": "You were the best of the match." if best.id == P.id else "Best of the match: %s, %s side." % [best.D.name, "your" if best.team == P.team else "their"], "table": H.map(func(u): return [("You, " if u.id == P.id else "") + u.D.name, str(int(u.lvl)), "%d / %d / %d" % [u.k, u.d, u["as"]], "%.1fk" % (u.dmgDone / 1000.0), "%.1fk" % ((u.stats.heal + u.stats.shield + u.stats.guard) / 1000.0), int(u.team), u.id == P.id])}
	if real: L.up = Keep.grown(s, P, won, best.id == P.id); L.got = Keep.matched(P.hid, won, int(s.o.diff) == 2) + L.up.gifts; if L.up.gifts.size() > 0: snd.play("level")
	menu.last = L; clear(); menu.kind = "result"; title()
func _notification(w: int):
	if w == NOTIFICATION_WM_GO_BACK_REQUEST:
		if menu.kind != "": menu.close()
		elif M: pause()
		else: get_tree().quit()
	elif w in [NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_APPLICATION_FOCUS_OUT] and OS.has_feature("mobile") and M: pause()
