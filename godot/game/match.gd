class_name Match extends Node3D
## One match on screen: the rules run on their own thread, this draws them, listens to the player and turns events into light and sound.
const STEP := 1.0 / 60.0
signal over(won: bool)
var s; var P: Dictionary; var o := {}; var arena: Arena; var life: Life; var ways: Ways; var ults := {}; var views: Views; var fx: Fx; var hud: Hud; var snd: Snd; var cam: Camera3D
var told_ult := false; var acc := 0.0; var job := -1; var work := 0.0; var al := 0.0; var clock := 0.0; var cost := 0.0; var paused := false; var slowT := 0.0; var slowK := 1.0; var camP := Vector3.ZERO; var zoomK := 1.0; var ultT := 0.0; var ultK := 0.0; var endT := -1.0; var won := false; var wake := 0.0
var things := {}; var key_ := 0; var zonesV := {}; var shotsV := {}; var marks: Array[MeshInstance3D] = []; var used := 0; var hot: Array = []; var you: MeshInstance3D; var want = null; var lock = null; var openD := 9.5; var heartT := 0.0; var dome := 9.5
var ready_ := false; var bossOn := false; var tuneT := 0.0; var surge_ := 76.85; var intro = null; var land := 0.0; var from_ := []; var stick := Vector2.ZERO; var hold := false; var dodge := false; var aiming = null # what the hands say (hud.gd fills these in)
func begin(opts: Dictionary, a: Arena, S: Snd):
	o = opts; arena = a; snd = S; fx = Fx.new(); fx.snd = S; fx.arena = a; add_child(fx); views = Views.new(); views.fx = fx; views.map = arena.id; add_child(views); cam = Camera3D.new(); cam.near = 0.5; cam.far = 420.0; add_child(cam); cam.make_current()
	s = load("res://game/rules.gd").new(); s.tables(); s.start({"hero": o.hero, "mode": float(maxi(1, int(o.mode))), "diff": float(o.diff), "map": arena.id, "seed": float(randi() % 100000), "auto": o.get("auto", false), "practice": o.mode == 0, "gear": o.get("gear", []), "charm": o.get("charm"), "kit": o.get("kit") if o.get("kit") != null else [], "alts": 0.0 if o.mode == 0 else 0.35}); P = s.player; dressed(); views.player = P; snd.me = P.id; camP = Vector3(P.x, 0, P.z)
	you = MeshInstance3D.new(); you.mesh = fx.flat(); you.material_override = fx.mat("mark"); you.set_instance_shader_parameter("tint", Color("#8dffe8", 0.85)); you.set_instance_shader_parameter("form", Vector4(1, 1, 0.9, 0)); you.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(you)
	props(); life = Life.new(); add_child(life); life.begin(self); ways = Ways.new(); add_child(ways); ways.begin(self); warm(); views.cam_at = camP; views.update(s.units, 0.0, 1.0); snd.hush(); snd.scenery(arena.id)
## the player as he left the wardrobe; everyone else in whatever he pleased
func dressed():
	for u in s.units: if u.kind == "hero": u.look = o.get("look", {}) if u.id == P.id else {"skin": [0, 0, 0, 0, 1, 1, 2, 2, 3, 4][randi() % 10], "weapon": 0 if randf() < 0.6 else 1 + randi() % 3, "cloud": 0 if randf() < 0.6 else 1 + randi() % 3}
## a dictionary cannot be a key: its contents change. So everything that needs a picture gets a number
func id_of(q: Dictionary) -> int:
	if not q.has("_k"): key_ += 1; q["_k"] = key_
	return q["_k"]
func props():
	for p in s.peaches: var m: Node3D = load("res://arenas/peach.scn").instantiate(); m.position = Vector3(p.x, 1.15, p.z); m.scale = Vector3.ONE * 1.5; add_child(m); things[id_of(p)] = m
	for q in s.shrines: var m := MeshInstance3D.new(); m.mesh = fx.flat(); m.material_override = fx.mat("mark"); m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; m.position = Vector3(q.x, 0.07, q.z); m.scale = Vector3(q.r, 1, q.r); add_child(m); things[id_of(q)] = m
## every effect is shown once, unseen, behind the opening curtain: the phone builds its programs now and not in the middle of a fight
func warm():
	var L: Array = []
	for f in ResourceLoader.list_directory("res://shaders/fx"):
		if f.ends_with(".gdshader"): var m := fx.mesh(fx.flat(), f.get_basename(), Vector3.ONE, Vector3.ONE, camP + Vector3(0, 0.2, 0)); m.set_instance_shader_parameter("q_", Vector4(0.5, 0.02, 0, 0)); L.append(m)
	for k in ["swoosh", "mark"]: L.append(fx.mesh(fx.flat(), k, Vector3.ONE, Vector3.ONE, camP + Vector3(0, 0.2, 0)))
	var kinds := {}; var F: Array[FilmPlay] = []
	for u in s.units: if u.kind == "hero": kinds[u.hid] = 1
	var H: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/films.json"))
	for h in kinds: for f in H.get(h, []): F.append(fx.film_of(f))
	for u in s.units: # second versions of abilities that somebody brings along
		if u.kind == "hero" and u.get("kit") != null and u.kit.any(func(k): return k): for f in H.alt.get(u.hid, []): if not fx.films.has(f): F.append(fx.film_of(f))
	for f in H.all: F.append(fx.film_of(f))
	if kinds.has("bajie"): arena.ready_hole()
	for id in ["monkey", "monkeyB", "monkeyC", "imp", "impB", "impC"]: views.herd(id)
	fx.burst({"x": camP.x, "z": camP.z, "n": 4, "c": "#ffffff"}); fx.dust(camP.x, camP.z, 1, 4); fx.debris(camP.x, camP.z, 3); fx.flash(camP.x, 1, camP.z, "#ffffff", 5); hud.curtain = 1.0; hud.far = 0.0; hud.did = 0; hud.coach = 9 if Keep.S.coached and o.mode != 0 or o.get("auto") else 0
	for i in range(0, F.size(), 6): # a few at a time, as small as a grain of sand
		var some := F.slice(i, i + 6)
		for p in some: p.begin(camP.x, camP.z, 0.0, 0.002); p.loud = 0.0; for q in p.L: q.n.visible = true
		await get_tree().process_frame; await get_tree().process_frame
		for p in some: p.end()
	for i in 2: await get_tree().process_frame
	for m in L: fx.free_mesh(m)
	ready_ = true; hud.curtain = minf(hud.curtain, 0.99); Opening.begin(self)
func finish(): 
	life.calm(); arena.mood(Vector3.ZERO); arena.mend()
	if job != -1: WorkerThreadPool.wait_for_task_completion(job); job = -1
func steps(n: int):
	var t := Time.get_ticks_usec()
	for i in n:
		for u in s.units: u.px = u.x; u.pz = u.z
		s.step(STEP)
	cost = lerpf(cost, (Time.get_ticks_usec() - t) / 1000.0 / n, 0.05)
func _process(raw: float):
	if job != -1: WorkerThreadPool.wait_for_task_completion(job); job = -1
	var u0 := Time.get_ticks_usec(); raw = minf(raw, 0.1); clock += raw; snd.clock = clock; snd.ear = camP
	var dt := raw
	if not ready_ or intro != null: dt = 0.0
	if slowT > 0: slowT -= raw; dt *= slowK
	if paused: dt = 0.0
	var E: Array = s.ev; s.ev = []
	for e in E: handle(e)
	views.cam_at = camP; views.update(s.units, dt, al); ground(dt); shots(dt); extras(dt); life.update(dt); ways.update(dt); Arts.follow(self); fx.update(dt if intro == null else raw); moods()
	if intro != null: Opening.run(self, raw)
	if intro == null: camera(raw); score_()
	if endT >= 0: endT += raw
	if not P.dead and P.hp < P.max * 0.27 and clock - heartT > 0.95 and s.over == null: heartT = clock; snd.play("heart", 0.9)
	var L: Array = P.offers; hud.gather(self, raw, L[0] if L.size() > 0 else null); command(raw)
	if endT > 4.5: endT = -1; over.emit(won); return
	if not ready_: hud.curtain = 1.0
	if paused or not ready_ or intro != null: return
	acc += dt; var n := mini(int(acc / STEP), 5)
	if n > 0: acc = minf(acc - n * STEP, STEP); al = acc / STEP; job = WorkerThreadPool.add_task(steps.bind(n), true)
	else: al = acc / STEP
	work = lerpf(work, (Time.get_ticks_usec() - u0) / 1000.0, 0.05)
## a boss close by brings its own music. When the pagodas lose their shields the battle version of the main theme comes in for the finish, from its last chorus on
func score_():
	if s.over != null or tuneT > clock or not ready_ or intro != null: return
	var b = s.boss; var on: bool = b != null and not b.dead and not b.get("sleep") and b.team > 1 and dist(b, P) < (30 if bossOn else 20); bossOn = on
	var n := "a_boss" if on else ("a_market" if s.surged else "a_" + arena.id)
	if snd.tuned.size() == 0 or snd.tuned[0] != n: tuneT = clock + 6.0; snd.tune(n, true, -10.0, surge_ if s.surged and not on else 0.0); if s.surged and not on: surge_ = 10.65
func moods():
	var m := Vector3.ZERO
	for p in fx.playing:
		if p.F.mood.size() > 0: m = m.max(p.mood() * smoothstep(0.0, 0.4, near(p.position.x, p.position.z)))
	arena.mood(m)
	for id in ults: if ults[id].hides(): var v = views.all.get(id); if v: v.m.visible = false
func by(i):
	for u in s.units: if u.id == i: return u
	return null
## a foe whose place the player must not learn
func lurks(u) -> bool: return u != null and u.team != P.team and (u.st.hide > 0 or u.get("veil") == true)
func near(x: float, z: float) -> float: return clampf(1.25 - Vector2(x - camP.x, z - camP.z).length() / 26.0, 0, 1)
func dist(a: Dictionary, b: Dictionary) -> float: return Vector2(a.x - b.x, a.z - b.z).length()

# ---- the camera from above, as in src/view.js ----
func camera(dt: float):
	var v = views.all.get(P.id); var F := Vector3(v.x, 0, v.z) if v else Vector3(P.x, 0, P.z); var size := get_viewport().get_visible_rect().size; var tall := size.y > size.x; var k := 1.0 - exp(-9.0 * dt); camP = F if (F - camP).length() > 15 else camP.lerp(F, k); ultT = maxf(0.0, ultT - dt); ultK = lerpf(ultK, 1.0 if ultT > 0 else 0.0, minf(1.0, dt * (4.0 if ultT > 0 else 2.2)))
	var D: float = (27.5 if tall else 20.5) * float(Keep.S.opt.far) * (1.0 + ultK * 0.22) * (1.12 if P.st.giant > 0 else 1.0); var pit: float = (1.0 if tall else 0.93) - ultK * 0.12; var at := camP + Vector3(0, D * sin(pit) + 0.8, D * cos(pit) - (0.6 if tall else 1.1)); cam.fov = 52.0 if tall else 38.0
	var q: float = pow(minf(1.1, fx.shake), 1.6) * 0.5
	if q > 0.001: var t := clock * 38.0; at += Vector3(sin(t * 1.1) * q, sin(t * 1.7 + 2.0) * q * 0.8, 0)
	dome = lerpf(dome, arena.dome(F.x, F.z, tall), minf(1.0, dt * 3.0)); cam.look_at_from_position(at, at + Vector3(0, -sin(pit), -cos(pit)))
	if land > 0: Opening.swing(self, dt)
	Arena.glob("open_at", Vector4(F.x, F.z - 0.8, dome, 1.0)); arena.follow(camP)
	var i := 0
	for p in [Vector4(F.x, 0.75, F.z, 1.0)]: Arena.glob("push%d" % i, p); i += 1
	you.visible = not P.dead and not P.st.hide > 0; you.position = Vector3(F.x, 0.06, F.z); you.scale = Vector3.ONE * 1.0 * P.scale
	if s.boss != null and wake > 0: wake -= dt

# ---- warnings, zones, reach ----
func mark(kind: float, x: float, z: float, d: float, sc: Vector3, c: Color, fill := 1.0, inner := 0.9, half := 0.0, wall := false):
	if used >= marks.size(): var m := MeshInstance3D.new(); m.material_override = fx.mat("mark"); m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(m); marks.append(m)
	var o_ := marks[used]; used += 1; o_.mesh = fx.tube(1.0) if wall else (fx.strip() if kind == 2.0 else fx.flat()); o_.visible = true; o_.transform = Transform3D(Basis(Vector3.UP, d).scaled_local(sc), Vector3(x, 0.03 if wall else 0.08 + used * 0.0007, z)); o_.set_instance_shader_parameter("tint", c); o_.set_instance_shader_parameter("form", Vector4(kind, fill, inner, half))
func warn(w: Dictionary, k: float, mate: bool):
	var c := Color("#35b8d6", 0.2) if mate else Color("#ff3a1a", 0.3 + 0.15 * k); var W := Color("#5fe8ff", 0.4) if mate else Color("#ff4a22", 0.75); var h := 0.75 + 0.5 * k; var sh = w.get("shape"); var d: float = w.get("d") if w.get("d") != null else 0.0
	if sh == "line": mark(2, w.x, w.z, d, Vector3(w.w, 1, w.len), c, k)
	elif sh == "cone": mark(3, w.x, w.z, d + PI, Vector3(w.r, 1, w.r), c, k, 0.9, w.half)
	elif sh == "ring": mark(1, w.x, w.z, 0, Vector3(w.r, 1, w.r), c, k, w.r0 / w.r, 1.0); mark(4, w.x, w.z, 0, Vector3(w.r, h, w.r), W, 1, 0, 0, true)
	else: mark(0, w.x, w.z, 0, Vector3(w.r, 1, w.r), c, k); mark(4, w.x, w.z, 0, Vector3(w.r, h, w.r), W, 1, 0, 0, true)
func ground(dt: float):
	used = 0
	for w in s.warn: if near(w.x, w.z) > 0: warn(w, clampf(1.0 - w.t / maxf(0.05, w.dur if w.get("dur") != null else 1.25), 0, 1), w.team == P.team)
	for i in range(hot.size() - 1, -1, -1):
		hot[i].at += dt
		if hot[i].at >= hot[i].T: hot.remove_at(i)
		else: warn(hot[i], clampf(hot[i].at / hot[i].T, 0.05, 1), false)
	for u in s.units:
		if u.dead or u.get("sleep") or u.team == P.team or near(u.x, u.z) <= 0: continue
		var c = u.get("casting")
		if c != null and u.get("D"):
			var a: Dictionary = u.D.ab[int(c.i)]; var k := clampf(1.0 - c.t / maxf(0.05, a.wind), 0.1, 1)
			if a.aim == "spot": warn({"x": c.x, "z": c.z, "r": a.get("radius") if a.get("radius") != null else 2.0}, k, false)
			elif a.aim == "line": warn({"shape": "line", "x": u.x, "z": u.z, "d": c.d, "w": a.get("width") if a.get("width") != null else 1.0, "len": a.range}, k, false)
		if (u.kind == "tower" or u.kind == "core") and dist(u, P) < 14.5 and s.attackable(u): var r := 6.8 if s.storm else 9.5; mark(4, u.x, u.z, 0, Vector3(r, 0.55, r), Color("#ff8a3a", 0.4), 1, 0, 0, true)
	for q in s.shrines: var m: MeshInstance3D = things[id_of(q)]; var c := Color("#ffe9b0") if q.own > 1 else (Color("#35d6c4") if q.own == P.team else Color("#ff4a3d")); c.a = 0.45; m.set_instance_shader_parameter("tint", c); m.set_instance_shader_parameter("form", Vector4(1, 1, 0.93, 0))
	for p in s.peaches: var m: Node3D = things[id_of(p)]; m.visible = (true if p.up else false); m.position.y = 1.15 + sin(clock * 2.0) * 0.14; m.rotation.y = clock * 0.9
	if aiming != null and not P.dead: guide()
	for i in range(used, marks.size()): marks[i].visible = false
	# what lies on the ground for a while
	var here := {}
	for z in s.zones:
		var kz := id_of(z); here[kz] = 1; var p = zonesV.get(kz); var f := "zone_" + str(z.look)
		if not zonesV.has(kz):
			p = fx.film_of(f) if str(z.look) != "none" and fx.has_film(f) else null; zonesV[kz] = p
			if p: p.begin(z.x, z.z, 0.0, z.r / p.F.size); for m in p.own: m.set_shader_parameter("foe_g", 0.8 if z.team != P.team else 0.0)
		if p == null: continue
		if absf(p.position.x - z.x) + absf(p.position.z - z.z) > 0.001: p.place(z.x, z.z, 0.0, z.r / p.F.size)
		var left: float = (z.dur0 if z.get("dur0") != null else z.dur) - z.t; p.loud = near(z.x, z.z) # a shorter one leaves out the middle and ends as filmed
		if left < 0.6 and p.t < p.F.dur - 0.7: p.jump(p.F.dur - left)
		p.step(dt)
	for z in zonesV.keys():
		if here.has(z): continue
		if zonesV[z]: zonesV[z].end()
		zonesV.erase(z)
func guide():
	var a: Dictionary = P.D.ab[int(aiming.i)]; var q := aim(aiming.i, aiming); var d: float = q.d; var c := Color("#8affea", 0.32); var r: float = a.range if a.get("range") else 3.0
	if a.aim == "line" or a.aim == "dash": mark(2, P.x, P.z, d, Vector3(maxf(0.8, a.get("width") if a.get("width") else 1.0), 1, r), c)
	elif a.aim == "spot": var ad := clampf(q.ad, 1.5, r); mark(0, P.x + sin(d) * ad, P.z + cos(d) * ad, 0, Vector3.ONE * a.radius, c); mark(1, P.x, P.z, 0, Vector3.ONE * r, c, 1, 0.985)
	elif a.aim == "cone": mark(3, P.x, P.z, d + PI, Vector3.ONE * r, c, 1, 0.9, a.angle)
	else: mark(1, P.x, P.z, 0, Vector3.ONE * (a.radius if a.get("radius") else r), c, 1, 0.97)
func shots(dt: float):
	var here := {}
	for q in s.projs:
		var look := str(q.get("look")); if look in ["flood", "dragonhit"]: continue # part of an ultimate's film
		var k := id_of(q); here[k] = 1; var p = shotsV.get(k)
		if p == null:
			var f := "proj_" + look; if q.team == 1.0 and fx.has_film(f + "1"): f += "1"
			if not fx.has_film(f): f = "proj_orb"
			p = fx.film_of(f); p.begin(q.x, q.z, q.dir, q.r / p.F.size if q.get("r") and look in ["skull", "peal", "gale"] else 1.0); p.loop = 0.35; shotsV[k] = p
		var y = q.get("y"); p.high = (y if y != null else 1.2) - 1.2; p.loud = near(q.x, q.z); p.place(q.x, q.z, q.dir, p.sc); p.step(dt)
	for k in shotsV.keys(): if not here.has(k): shotsV[k].end(); shotsV.erase(k)
## the last blow of a chain, or a giant's: each hero ends it in his own way
func heavy(u: Dictionary, e: Dictionary, c: Array):
	var h: String = str(u.get("hid")); var z: float = u.scale
	if h == "tang": var X: float = u.x + sin(e.dir) * 1.4; var Z: float = u.z + cos(e.dir) * 1.4; fx.ring(X, Z, 2.6, fx.col("#fff0a8", 2), fx.col("#ffa21a", 1.2), 0.35); fx.pillar(X, Z, 0.7, 5, fx.col("#fff0b8", 1.8), fx.col("#ffae2a", 1.2), 0.3); fx.flash(X, 1.2, Z, "#ffd45a", 26, 0.2)
	if h == "sha": fx.ring(u.x, u.z, 4, fx.col("#9fe4ff", 1.8), fx.col("#1f5fff", 1.1), 0.4); fx.burst({"x": u.x, "z": u.z, "y": 0.7, "r": 2.4, "n": 12, "c": ["#dff6ff", "#4fb8ff"], "k": 1.4, "sp": 5.0, "up": 0.7, "l": 0.5, "s": 0.4, "g": 10.0})
	if h in ["bull", "bajie"] or u.st.giant > 0: var X: float = u.x + sin(e.dir) * 2.1 * z; var Z: float = u.z + cos(e.dir) * 2.1 * z; fx.decal("crack_n", X, Z, 1.6 * z, fx.col(c[0], 2), fx.col(c[1], 1.2), 1.2); fx.dust(X, Z, 1.2, 7); fx.debris(X, Z, 5 * z, 5); if u.id == P.id: fx.kick(0.18 * z)
func extras(dt: float):
	for u in s.units:
		if u.dead or u.kind == "minion" or near(u.x, u.z) <= 0: continue
		if u.st.rage > 0 and randf() < dt * 36: fx.burst({"x": u.x, "z": u.z, "y": 0.3, "h": 1.6, "r": 0.6, "n": 1, "c": ["#ff3a1a", "#ff9a4a"], "k": 2.2, "sp": 0.5, "vy": 2.6, "l": 0.6, "s": 0.42})
		if u.st.giant > 0 and randf() < dt * 30: fx.burst({"x": u.x, "z": u.z, "y": 0.3, "h": 2.4, "r": 0.9, "n": 1, "c": "#ffcf5a", "k": 2.0, "sp": 0.6, "vy": 2.0, "l": 0.8, "s": 0.4})
		if u.st.haste > 0 and u.moving and randf() < dt * 30: fx.burst({"x": u.x, "z": u.z, "y": 0.3, "n": 1, "c": u.D.col if u.get("D") else "#ffffff", "k": 1.6, "sp": 1.0, "l": 0.45, "s": 0.4})
		if u.get("ride") != null and u.ride > 0.1 and randf() < dt * 48:
			fx.burst({"x": u.x, "z": u.z, "y": u.y - 0.25, "r": 0.7, "n": 2, "c": Views.cloud_of(u).c, "nor": 1, "sh": "smoke", "sp": 0.8, "l": 0.55, "s": 1.0, "grow": 1.4, "a": 0.7 * u.ride})
			if randf() < 0.3 and u.get("look") != null and u.look.get("cloud"): fx.burst({"x": u.x, "z": u.z, "y": u.y - 0.1, "r": 0.8, "n": 1, "c": Views.cloud_of(u).s, "k": 2.2, "sh": "star", "sp": 0.8, "vy": 0.7, "l": 0.6, "s": 0.28})

# ---- what happened ----
func handle(e: Dictionary):
	match e.type:
		"fx": 
			var u = by(e.get("u"))
			if e.n == "rotleap" and lurks(u): return
			snd.on_fx(e, u, fx)
			if e.n == "rotleap": ways.rotleap(e, u)
			elif e.n == "reap": ways.reap(e)
			else: Arts.play(self, e, u)
			if e.n == "mark" and e.get("team") != P.team: hot.append({"x": e.x, "z": e.z, "r": e.r, "T": e.t if e.get("t") else 0.5, "at": 0.0})
		"cast":
			var u = by(e.u); if u == null: return
			var i := int(e.i); snd.play("ult_" + u.get("hid") if i == 3 else (u.D.ab[i].snd if u.D.ab[i].get("snd") else snd.names.ab[u.get("hid")][i]), 1.0, u)
			if i == 3:
				Arts.windup(self, u); if near(u.x, u.z) > 0.25: ultT = 2.1
				fx.burst({"x": u.x, "z": u.z, "y": 1.0, "n": 26, "r": 2.0, "c": u.D.col, "k": 2.2, "sp": 1.0, "vy": 5.0, "l": 0.6, "s": 0.4, "sh": "star"}); fx.ring(u.x, u.z, 3, fx.col(u.D.col, 2), fx.col(u.D.col, 1), 0.5)
				if u.id == P.id:
					slowT = 0.38; slowK = 0.28; snd.play("cutin"); hud.cut(u)
					if not snd.motif(str(u.get("hid")), 0): snd.play("gong")
					if not told_ult: told_ult = true; get_tree().create_timer(3.2).timeout.connect(func(): if is_inside_tree(): hud.feed("Damage and healing refill your ultimate", true))
				elif near(u.x, u.z) > 0.2 and u.team != P.team: snd.play("warn"); hud.warn(u); snd.motif(str(u.get("hid")), 2)
				elif near(u.x, u.z) > 0.2: hud.feed(str(u.D.name) + ": " + str(u.D.ab[3].n), true); snd.motif(str(u.get("hid")), 1)
			elif u.id == P.id: hud.text(u.x, 3.1, u.z, u.D.ab[i].n, "#ffe7a8", 0.92, null)
		"swing":
			var u = by(e.u); if u == null: return
			var big: bool = (true if e.get("fin") else false) or u.st.giant > 0; snd.play("swing_" + str(u.get("hid")) if snd.bank.has("swing_" + str(u.get("hid"))) else "swing", (1.7 if big else 1.0) * snd.whose(u.id), u, 0.78 if big else 1.0)
			var c = Views.ribbon_of(u, Views.rig(u.hid)) if u.kind == "hero" and u.get("look") != null and u.look.get("weapon") else snd.names.trail.get(u.get("hid"), ["#ffffff", "#ffffcc"])
			if near(u.x, u.z) <= 0: return
			if e.get("arc"): ways.sweep(u, e, c, big); if big and u.id == P.id: fx.kick(0.12)
			elif big: heavy(u, e, c); fx.slash(u.x, 0.9 * u.scale, u.z, e.dir, 0.7, (e.r if e.get("r") else 2.4) * 1.12, PI if e.get("step") == 2.0 and u.get("hid") in ["wukong", "sha", "tang"] else 1.5, fx.col(c[0], 2.2), fx.col(c[1], 1.4), 0.3, 0.08)
		"aid":
			var a = by(e.get("u")); var b = by(e.to); if b == null: return
			var k := near(b.x, b.z); var mine: bool = a != null and a.id == P.id or b.id == P.id
			if k < 0.15 or b.get("veil") and b.team != P.team or not ways.aid(e, a, b): return
			if mine and e.k in ["heal", "shield", "haste"]: snd.play("wind" if e.k == "haste" else "heal", k * 0.5)
			var w = "Weakened" if e.k == "weaken" else ("Slowed" if e.k == "slow" and b.id == P.id else ({"haste": "Swift", "cleanse": "Freed"}.get(e.k) if b.id != P.id else null))
			if mine and w: hud.text(b.x, 2.5, b.z, w, Ways.AID[e.k][0], 0.8, b.id)
		"rot": var ru = by(e.to); if ru != null and not lurks(ru): ways.rot(e, ru, e.u == P.id or ru.id == P.id)
		"drain": ways.drain(e); var b = by(e.to); if b: snd.play("ghost" if e.get("amb") else "hit_bone", 0.8 if e.get("amb") else 0.22 + 0.05 * e.k, b)
		"shoot": var u = by(e.u); if u: snd.play("shoot_" + str(u.get("hid")) if snd.bank.has("shoot_" + str(u.get("hid"))) else "shoot", 0.9, u); fx.burst({"x": u.x + sin(u.dir) * 0.7, "z": u.z + cos(u.dir) * 0.7, "y": 1.4, "n": 5, "c": u.D.col, "k": 2.0, "sp": 3.0, "l": 0.25, "s": 0.3})
		"hit":
			var u = by(e.to); var v = views.all.get(e.to); var big: bool = (true if e.get("big") else false)
			if v: v.flash = maxf(v.flash, 0.32 if big else 0.17)
			if near(e.x, e.z) > 0: fx.hit(e.x, (2.0 if u.kind == "tower" else (2.4 if u.kind == "core" else 1.1 * u.scale + u.y)) if u else 1.0, e.z, str(e.get("look")), big)
			snd.on_hit(e, u); if e.to == P.id and big: fx.kick(0.35); hud.hurt = 1.0
		"dmg":
			var mine: bool = e.get("from") == P.id; var mee: bool = e.to == P.id
			if (mine or mee) and e.n > 1 and not (e.get("dot") and not mee and lurks(by(e.to))): hud.number(e, mine, mee) # what still eats at a hidden foe does not show where he is
			if mine and e.get("ult", 0) > 0:
				hud.ult_hit(e.n)
				if e.get("k") == "hero": snd.play("ulthit", clampf(0.5 + e.n / 500.0, 0.5, 1.3))
			if mine and e.get("k") == "hero" and e.n > 60: slowT = maxf(slowT, 0.05); slowK = 0.12
			if mee: hud.red = minf(1.0, hud.red + e.n / P.max * 3.0)
		"heal":
			if e.to == P.id or near(e.x, e.z) > 0.4 and e.n > 30: hud.number(e, false, e.to == P.id, true); fx.burst({"x": e.x, "z": e.z, "y": 0.4, "r": 0.6, "n": 5, "c": "#8dff9a", "k": 1.6, "sp": 0.5, "vy": 2.4, "l": 0.7, "s": 0.3})
		"txt": if near(e.x, e.z) > 0.3: hud.text(e.x, e.y if e.get("y") else 2.0, e.z, str(e.s), str(e.c), 0.8, e.get("to"))
		"dodge": var u = by(e.u); if u: fx.burst({"x": u.x, "z": u.z, "y": 0.3, "n": 12, "c": ["#ffffff", "#ffeec8"], "nor": 1, "sh": "smoke", "sp": 3.0, "l": 0.6, "s": 0.9, "grow": 1.8, "a": 0.7}); snd.play("dash", 1.0, u)
		"death":
			var u: Dictionary = e.u
			if u.kind == "minion" and near(u.x, u.z) > 0: fx.burst({"x": u.x, "z": u.z, "y": 0.7, "n": 9, "c": ["#ff8a5a", "#ff4a3d"] if u.team else ["#8affea", "#35d6c4"], "k": 1.8, "sp": 3.0, "vy": 1.5, "l": 0.7, "s": 0.35}); fx.dust(u.x, u.z, 0.5, 4); if e.get("by") is Dictionary and e.by.get("id") == P.id: snd.play("slay", 1.0)
		"towershot": var u = by(e.u); if u: snd.play("towershot", 1.0, u); if e.get("to") == P.id: snd.play("aimed")
		"bossact": if e.n != "atk": snd.play("bosswarn", 1.0, e.u); if e.n == "special": fx.wait(0.45, func(): snd.play("cry_" + arena.id, 0.6, e.u))
		"storm":
			if e.on: hud.say("Sandstorm", "Nobody can hit anything far away"); snd.play("wind"); snd.play("gong", 0.5)
			else: hud.say("The storm passes", "")
		"soul":
			var c: String = snd.names.pal[int(e.s.u.team)]; fx.pillar(e.s.x, e.s.z, 1.1, 7, fx.col("#ffffff", 1.6), fx.col(c, 1.3), 0.8); fx.burst({"x": e.s.x, "z": e.s.z, "y": 1.2, "n": 24, "c": ["#ffffff", c], "k": 2.2, "sp": 5.0, "up": 0.8, "l": 0.9, "s": 0.35}); snd.play("level" if e.own else "heal", 1.0, e.s)
			if e.u.id == P.id: hud.say("Soul returned" if e.own else "Soul taken", e.s.u.D.name + " comes back sooner" if e.own else "Health and speed")
		"shrinetake": snd.play("shrinecapture", 1.0, e.s)
		"cloud": var u = by(e.u); if u: fx.burst({"x": u.x, "z": u.z, "y": 0.3, "n": 14, "c": Views.cloud_of(u).c, "nor": 1, "sh": "smoke", "sp": 3.0, "l": 0.6, "s": 1.0, "grow": 1.6, "a": 0.7}); if e.on and u.id == P.id: snd.play("wind", 0.35)
		"bump": fx.dust(e.x, e.z, 0.6, 5)
		"kill":
			var u: Dictionary = e.e; var b = e.get("by"); fx.burst({"x": u.x, "z": u.z, "y": 1.0, "n": 40, "c": [u.D.col, "#ffffff"], "k": 2.4, "sp": 9.0, "l": 0.9, "s": 0.4, "sh": "star", "g": 4.0}); fx.pillar(u.x, u.z, 1.1, 12, fx.col(u.D.col, 1.8), fx.col("#ff4a3d" if u.team else "#35d6c4", 1.2), 1.1); fx.ring(u.x, u.z, 5, fx.col("#ffffff", 1.6), fx.col(u.D.col, 1.2), 0.6)
			hud.feed("%s  ⚔  %s" % [b.D.name if b is Dictionary and b.get("D") else ("A guardian" if b is Dictionary and b.kind in ["tower", "core"] else "Troops"), u.D.name], u.team != P.team)
			var n := int(e.get("streak", 0)) if e.get("streak") != null else 0; var many = snd.names.mult.get(str(int(e.multi)) if e.get("multi") != null else "") if b is Dictionary and b.get("id") == P.id else null; var run_ = snd.names.streak.get(str(n)) if b is Dictionary and b.kind == "hero" else null
			if b is Dictionary and b.get("id") == P.id:
				var ended: int = int(e.end) if e.get("end") != null else 0; hud.say(many if many else (run_ if run_ else "Banished"), "%s’s run of %d is over" % [u.D.name, ended] if ended >= 3 else (run_ if many and run_ else u.D.name + (", %d in a row" % n if n > 2 and not run_ else ""))); snd.play("kill"); slowT = 0.3; slowK = 0.25
				if many or run_: snd.play("gong", 0.8); var m := int(e.multi) if e.get("multi") != null else 1; fx.wait(0.12, func(): fx.ring(P.x, P.z, 4 + m, fx.col("#fff0b8", 2), fx.col("#ffae3a", 1.3), 0.6); fx.pillar(P.x, P.z, 1.3, 8 + m * 2, fx.col("#fff0b8", 1.8), fx.col("#ffae3a", 1.2), 0.8))
			elif u.id == P.id: snd.play("die"); fx.kick(0.6)
			else:
				snd.play("kill", 0.4)
				if run_: hud.say(run_, "%s has %d in a row%s" % [b.D.name, n, "" if b.team == P.team else ". Whoever stops them earns extra"])
			if run_ and b.id != P.id: hud.feed("%s: %s" % [b.D.name, run_], b.team == P.team)
		"tower": for v in views.all.values(): if v.u.kind == "tower" and v.u.team == e.team and v.u.tier == e.tier: rubble(v.u, 5)
		"shrine": var p: Dictionary = e.s; fx.ring(p.x, p.z, p.r + 1, fx.col("#ffffff", 1.4), fx.col("#ffe9b0", 1.2), 0.7); if e.team < 2: snd.play("shrinetaken" if e.team == P.team else "shrinelost", 0.8); if e.team == P.team: hud.say("Shrine taken", "Your team hits harder while you hold it")
		"bosswake": hud.say(e.u.name, "It wakes. Beat it and it fights for you"); snd.play("bosswake", 1.0, e.u); fx.impact(e.u.x, e.u.z, 5, "#ffcf6a", "#ffb04a", 0.5, 16)
		"bosshit": var r: float = e.r if e.get("r") else 3.0; var l: float = e.len / 2.0 if e.get("shape") == "line" else (r * 0.6 if e.get("shape") == "cone" else 0.0); var d: float = e.d if e.get("d") != null else 0.0; fx.impact(e.x + sin(d) * l, e.z + cos(d) * l, 3.0 if e.get("shape") == "line" else minf(5.0, r * 0.8), "#ffcf6a", "#ff6a2a", 0.3 * near(e.x, e.z), 8); snd.play("hitbig" if e.n == "atk" else "bossstrike", 1.0, e)
		"bosstame": var u: Dictionary = e.u; fx.pillar(u.x, u.z, 2.2, 14, fx.col("#fff0c0", 1.8), fx.col("#ffcf6b", 1.3), 1.4); hud.say(u.name + (" joins you" if e.team == P.team else " joins the enemy"), "March with it" if e.team == P.team else "Stop it before it reaches your guardians"); snd.play("gong"); fx.wait(0.8, func(): snd.play("cry_" + arena.id)); if e.team == P.team: prize()
		"bossdown": fx.impact(e.u.x, e.u.z, 5, "#ffcf6a", "#ffb04a", 0.8, 30); snd.play("bossfall", 1.0, e.u)
		"surge":
			hud.say("Heaven's gate opens", "Troops grow fierce. Guardians weaken."); tuneT = clock; snd.play("gong"); fx.kick(1.0)
		"wave": if e.n == 1: snd.play("drum")
		"gotpeach": fx.burst({"x": e.p.x, "z": e.p.z, "y": 1.0, "n": 30, "c": ["#ffb7cf", "#ff8fb0", "#ffe0ea"], "nor": 1, "sh": "petal", "sp": 6.0, "l": 1.2, "s": 0.35, "spin": 9.0}); fx.pillar(e.p.x, e.p.z, 1.3, 6, fx.col("#ffd0dc", 1.5), fx.col("#ff6f9a", 1), 0.8); snd.play("heal", 1.0, e.p)
		"level": if e.u.id == P.id: fx.pillar(P.x, P.z, 1.1, 7, fx.col("#fff0b8", 1.4), fx.col("#ffc04a", 1), 0.8); fx.ring(P.x, P.z, 2.6, fx.col("#fff0b8", 1.6), fx.col("#ffc04a", 1), 0.5); snd.play("level", 0.7); if P.lvl == 4: hud.say(P.D.ab[3].n, "Your ultimate is ready")
		"respawn": var u: Dictionary = e.u; fx.pillar(u.x, u.z, 1.4, 9, fx.col("#ff4a3d" if u.team else "#35d6c4", 1.6), fx.col("#ffffff", 1), 0.9); if u.id == P.id: snd.play("back"); camP = Vector3(P.x, 0, P.z)
		"block": fx.burst({"x": e.x, "z": e.z, "y": 1.2, "n": 10, "c": ["#fff0c0", "#c8b48a"], "sp": 5.0, "l": 0.35, "s": 0.25, "sh": "shard"}); snd.play("clang", 1.0, e)
		"over":
			endT = 0.0; won = e.team == P.team; slowT = 1.4; slowK = 0.25; snd.tune("win" if won else "lose", false, -6.0); snd.play("gong"); hud.say("Victory" if won else "Defeat", "")
			for v in views.all.values(): if v.u.kind == "core" and v.u.team != e.team: rubble(v.u, 8)
## a boss won over leaves a trophy; on Hard also the charm of its set
func prize():
	if o.mode == 0 or o.get("auto"): return
	var c := Keep.charm(arena.id) if int(o.diff) == 2 else ""; var T := Keep.boss(arena.id)
	if T: fx.wait(2.8, func(): hud.say(Keep.B().trophies[arena.id].n, "Trophy won. Wear it from the wardrobe"); snd.play("level"); fx.burst({"x": P.x, "z": P.z, "y": 1.4, "n": 40, "c": ["#ffe9a0", "#ffb84a", "#ffffff"], "k": 2.2, "sp": 6.0, "up": 1.0, "l": 1.1, "s": 0.3, "sh": "star", "g": 5.0}))
	if c != "": fx.wait(5.4 if T else 2.8, func(): hud.say(Keep.B().charms[c].n, "Charm won. Wear it from the wardrobe"); snd.play("level"))
func rubble(u: Dictionary, n: int):
	fx.impact(u.x, u.z, 5, "#ff4a3d" if u.team else "#35d6c4", "#ffb04a", 1.0, 40); snd.play("crash")
	for i in n: fx.wait(i * 0.18, func(): fx.dust(u.x + randf() * 3 - 1.5, u.z + randf() * 3 - 1.5, 4, 14); fx.debris(u.x, u.z, 8, 6); fx.kick(0.4))
	hud.say("Enemy guardian destroyed" if u.team != P.team else "Our guardian has fallen", "") if u.kind == "tower" else null

# ---- the player's hands → one command for the rules ----
func press(i: int, a = null): want = {"i": i, "a": a, "t": 0.35}
func aim(i: int, A = null) -> Dictionary:
	var a: Dictionary = P.D.ab[i]; var R: float = a.range if a.get("range") else 6.0; var go := stick.length() > 0.2
	if A != null and A.get("a") != null:
		var d: float = PI - A.a; var ad: float = A.k * R; var b = null; var bs := 1.0; var help: float = maxf(0.001, Keep.S.opt.aim)
		for e in s.units:
			if e.dead or e.get("sleep") or e.team == P.team or not e.kind in ["hero", "boss"] or s.unseen(e): continue
			var q := at(e); var l: float = Vector2(sin(d) * ad - sin(q.d) * q.ad, cos(d) * ad - cos(q.d) * q.ad).length() / (1.7 * help) if a.aim == "spot" else (9.0 if q.ad > R + 2 else absf(Views.ang(q.d, d)) / (0.14 * help))
			if l < bs: bs = l; b = q
		return b if b != null else {"d": d, "ad": ad}
	if a.get("ai") == "flee" and go: return {"d": atan2(stick.x, stick.y), "ad": R}
	var e = lock if lock != null and not lock.dead and dist(lock, P) - lock.r < R + 3 else s.bestTarget(P, R + 3, null); var f = s.helpAim(P, float(i), e)
	if f != null: return at(f, false)
	if e != null and not (a.aim == "dash" and go and P.hp < P.max * 0.3): return at(e)
	return {"d": atan2(stick.x, stick.y), "ad": R * 0.8} if go else {"d": P.dir, "ad": R * 0.7}
func at(e: Dictionary, lead := true) -> Dictionary: var c = e.get("cmd"); var m: float = e.moving * 0.22 if lead and c != null else 0.0; var x: float = e.x + (c.mx * m if c != null else 0.0) - P.x; var z: float = e.z + (c.mz * m if c != null else 0.0) - P.z; return {"d": atan2(x, z), "ad": Vector2(x, z).length()}
func command(dt: float):
	if o.get("auto") or paused: return
	var c: Dictionary = P.cmd; var v := stick.limit_length(1.0); c.mx = v.x; c.mz = v.y; var d: float = atan2(v.x, v.y) if v.length() > 0.2 else P.dir; c.ax = sin(d); c.az = cos(d); c.ad = 6.0; c.free = true; c.tid = null; c.atk = hold
	if hud.pad_aim.length() > 0.35: d = atan2(hud.pad_aim.x, hud.pad_aim.y); c.ax = sin(d); c.az = cos(d); c.free = false
	if dodge: c.dodge = true; dodge = false
	if want != null:
		want.t -= dt; var why = s.canCast(P, float(want.i))
		if not why: var q := aim(want.i, want.a); c.ax = sin(q.d); c.az = cos(q.d); c.ad = q.ad; c.cast = float(want.i); want = null
		elif want.t <= 0:
			if not why in ["busy", "cd"]: hud.text(P.x, 2.6, P.z, "Unlocks at level 4" if want.i == 3 and P.lvl < 4 else str(why), "#ffd0a0", 0.85, null); snd.play("nope")
			want = null
