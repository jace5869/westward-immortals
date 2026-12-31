class_name Ways extends Node3D
## What stays with a hero: a shield, guarding skulls, stolen bones, a borrowed face, fear, the pull of the pit; and one hero helping another.
## The same as src/fx3.js and FX.aid in src/fx.js.
const AID := {"heal": ["#8dffac", "#10d060", 1, 0.9], "shield": ["#fffdf4", "#ffd070", 1, 0.5], "haste": ["#ffffff", "#9ff5ff", 1, 0.8], "cleanse": ["#ffffff", "#ffe9a8", 0, 0.5], "guard": ["#ffe2d0", "#ff8a5a", -1, 0.9], "slow": ["#bfe2ff", "#1f72ff", 0, 0.8], "weaken": ["#dcb0ff", "#7a1aff", 0, 0.8]}
var M: Match; var fx: Fx; var has := {}; var said := {}; var threads := {}; var t := 0.0
class Own:
	var dome: MeshInstance3D; var skulls: Array[MeshInstance3D] = []; var bones: Array[MeshInstance3D] = []; var mask: MeshInstance3D; var R: RigData; var sinkT := -9.0; var born := 0.0
func begin(m: Match): M = m; fx = m.fx
## a modelled piece out of one of the films
func piece(film: String) -> Mesh:
	for q in fx.film_of(film).F.things: if q.get("look") == "piece": return q.m
	return null
func solid(film: String, rim: String, k: float, tint := "#ffffff", ta := 0.0) -> MeshInstance3D:
	var n := MeshInstance3D.new(); n.mesh = piece(film); n.material_override = fx.piece("piece"); n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(n); n.set_instance_shader_parameter("rim", fx.col(rim)); n.set_instance_shader_parameter("rim_k", k); n.set_instance_shader_parameter("tint", fx.col(tint)); n.set_instance_shader_parameter("state", Vector4(0, 0, ta, 1)); return n
func add(x: float, y: float, z: float, vx: float, vy: float, vz: float, l: float, s0: float, s1: float, c: Vector3, al: float, sh := 0, g := 0.0, dr := 1.0, sp := 0.0): fx.spawn(fx.add, Vector3(x, y, z), Vector3(vx, vy, vz), l, s0, s1, c, al, sh, g, dr, sp)
func gone(id): 
	if not has.has(id): return
	var o: Own = has[id]
	for n in [o.dome, o.mask] + o.skulls + o.bones: if n: n.queue_free()
	has.erase(id)
func update(dt: float):
	t += dt; var here := {}
	for u in M.s.units:
		if u.kind != "hero" and u.kind != "pet": continue
		here[u.id] = 1; var v = M.views.all.get(u.id)
		if v: live(u, v, dt)
	for id in has.keys(): if not here.has(id): gone(id)
	for id in threads.keys():
		var L: Dictionary = threads[id]; L.t += dt
		if L.t > 0.62: L.n.queue_free(); threads.erase(id)
		else: weave(L)
func live(u: Dictionary, v, dt: float):
	var x: float = v.x; var z: float = v.z; var s: float = u.scale; var foe: bool = u.team != M.P.team; var seen: bool = v.seen and not u.dead and M.near(x, z) > 0; var o: Own = has.get(u.id)
	if o == null: o = Own.new(); has[u.id] = o
	var guise: bool = u.st.guise > 0 and not u.dead; face(u, v, o, guise, foe, seen, dt)
	var lost: bool = u.get("veil") and foe
	# a shield
	if u.sh > 0 and seen and not lost:
		if o.dome == null: o.dome = MeshInstance3D.new(); o.dome.mesh = fx.ball(); o.dome.material_override = fx.mat("dome"); o.dome.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(o.dome); o.dome.set_instance_shader_parameter("c1", fx.col("#fff0c0", 1.1)); o.dome.set_instance_shader_parameter("c2", fx.col(u.D.col, 0.8)); o.dome.set_instance_shader_parameter("q_", Vector4(0.3, 0.5, 1, 0))
		o.dome.visible = true; o.dome.position = Vector3(x, u.y + 1.05 * s, z); o.dome.scale = Vector3.ONE * 1.35 * s
	elif o.dome and o.dome.visible:
		o.dome.visible = false; if u.sh <= 0 and seen: fx.burst({"x": x, "z": z, "y": 1.0, "n": 12, "c": "#fff0c0", "k": 1.6, "sp": 6.0, "l": 0.35, "s": 0.25, "sh": "shard"})
	# Sha's guarding skulls
	var n: int = 0 if u.dead or u.get("ward") == null else ceili(u.ward)
	while o.skulls.size() < n: var m := solid("proj_skull", "#ff7a6a" if foe else "#6fc8ff", 3.0, "#ff9a8a" if foe else "#5fc0ff", 0.34); m.scale = Vector3.ONE * 0.02; o.skulls.append(m)
	while o.skulls.size() > n: o.skulls.pop_back().queue_free()
	for i in n:
		var m := o.skulls[i]; m.visible = v.seen or guise and seen; var a := i * TAU / n + t * 2.6; var r := 1.18 * s; var g := minf(0.82, m.scale.x + dt * 2.4); m.basis = (Basis(Vector3.UP, a) * Basis(Vector3.RIGHT, -0.75)).scaled(Vector3.ONE * g); m.position = Vector3(x + sin(a) * r, u.y + 1.12 * s + sin(t * 3.4 + i * 1.9) * 0.13, z + cos(a) * r)
		if m.visible and randf() < dt * 13: add(m.position.x, m.position.y, m.position.z, 0, 0.5, 0, 0.4, 0.55, 0.1, fx.col("#4fa8ff", 1.2), 0.8)
	# the Bone Spirit's stolen bones
	if u.get("hid") == "bone" and u.kind == "hero":
		var b := mini(5, int((u.res + 0.01) / 20)) if seen and not guise and not lost else 0
		while o.bones.size() < b: var m := solid("bonepick", "#c07aff", 1.8); o.bones.append(m)
		for i in o.bones.size():
			var m := o.bones[i]; m.visible = i < b; if i >= b: continue
			var a := t * 1.7 + i * TAU / maxi(1, b); m.position = Vector3(x + cos(a) * 0.92, u.y + 0.55 + sin(t * 2.4 + i * 2) * 0.14, z + sin(a) * 0.92); m.basis = Basis.from_euler(Vector3(t * 1.9 + i, a, 0.9)).scaled(Vector3.ONE * 0.34)
	if not seen: return
	# grave rot: it smokes and drips, more with every mark
	if u.get("rotN") != null and u.rotN > 0 and randf() < dt * (3 + u.rotN * 4):
		var w := randf() * TAU; fx.spawn(fx.nor, Vector3(x + cos(w) * 0.5 * s, u.y + 0.5 + randf() * 1.2 * s, z + sin(w) * 0.5 * s), Vector3(0, 0.7, 0), 0.8, 0.5, 1.0, fx.col("#4a1f78" if randf() < 0.5 else "#2c4a22"), 0.5, 1, 0.0, 1.0, 2.0); add(x + sin(w) * 0.5 * s, u.y + 1.5 * s, z + cos(w) * 0.5 * s, 0, -1.4, 0, 0.6, 0.3, 0.08, fx.col("#e8c0ff" if u.rotN > 4 else "#b070ff", 1.7), 1.0)
	if u.st.sink > 0:
		if randf() < dt * 42: fx.burst({"x": x, "z": z, "y": 0.1, "r": 0.9, "n": 2, "c": ["#4fb8ff", "#dff6ff", "#d8b878"], "k": 1.3, "sp": 4.0, "up": 1.1, "l": 0.5, "s": 0.42, "g": 12.0})
		if t - o.sinkT > 1.2: o.sinkT = t; fx.decal("sand_n", x, z, 1.9, fx.col("#5fb0ff", 1.2), fx.col("#0a2f90", 1.2), 1.25); fx.ring(x, z, 2.6, fx.col("#dff6ff", 1.7), fx.col("#2f8fff", 1.1), 0.45)
	if u.st.fear > 0:
		for q in [0.0, PI]: if randf() < dt * 45: add(x + cos(t * 5 + q) * 0.6, u.y + 2.35 * s, z + sin(t * 5 + q) * 0.6, 0, 0.3, 0, 0.4, 0.6, 0.1, fx.col("#c070ff", 1.8), 1)
	if u.st.stun > 0 and randf() < dt * 21:
		for q in [0.0, 2.1, 4.2]: add(x + cos(t * 7 + q) * 0.5, u.y + 2.3 * s, z + sin(t * 7 + q) * 0.5, 0, 0, 0, 0.2, 0.5, 0.2, fx.col("#ffe07a", 2), 1, 3)
	if u.st.peach > 0 and randf() < dt * 15: fx.burst({"x": x, "z": z, "y": 0.4, "h": 1.5, "r": 0.6, "n": 1, "c": "#ffb7cf", "nor": 1, "sh": "petal", "sp": 0.8, "vy": 1.0, "l": 1.0, "s": 0.22})
	if u.get("ghostT") != null and u.ghostT > 0 and randf() < dt * 42: fx.burst({"x": x, "z": z, "y": 0.3, "h": 1.8, "r": 0.6, "n": 1, "c": "#8ad0ff", "k": 1.8, "sp": 0.4, "vy": 1.8, "l": 0.8, "s": 0.5})
	if guise or lost: return
	match str(u.get("hid")):
		"tang": if randf() < dt * 7: fx.burst({"x": x, "z": z, "y": 0.1, "r": 1.0, "n": 1, "c": "#ffd76a", "k": 1.7, "sp": 0.2, "vy": 1.4, "l": 1.1, "s": 0.22})
		"sha": if u.res > 30 and randf() < dt * u.res / 4.3: var a := randf() * TAU; add(x + cos(a) * 0.75, 0.1, z + sin(a) * 0.75, -sin(a) * 2.4, 0.6 + u.res * 0.014, cos(a) * 2.4, 0.6, 0.48, 0.1, fx.col("#8fdcff" if u.res > 75 else "#3f9bff", 1.4), 0.9, 0, 0.0, 0.6)
		"fan":
			if u.moving > 1 and u.get("dash") == null:
				if randf() < dt * (7 + u.res * 0.21): fx.spawn(fx.nor, Vector3(x - sin(u.dir) * 0.5 + randf() - 0.5, 0.15 + randf() * 0.7, z - cos(u.dir) * 0.5 + randf() - 0.5), Vector3(-sin(u.dir) * 3, 0.8, -cos(u.dir) * 3), 0.6, 0.3, 0.1, fx.col("#7fe05a" if randf() < 0.5 else "#c8ef7a"), 1, 2, 0, 1.5, 12)
				if u.res >= 95 and randf() < dt * 40: var a := t * 9 + randi() % 3 * 2.1; add(x + cos(a) * 1.05, 0.2 + fmod(t * 2 + a, 1.7), z + sin(a) * 1.05, -sin(a) * 2, 0.5, cos(a) * 2, 0.3, 0.5, 0.1, fx.col("#8affc0", 1.7), 0.9)
## a mark of rot more
func rot(e: Dictionary, u: Dictionary, mine: bool):
	var k := M.near(e.x, e.z); if k < 0.2: return
	fx.burst({"x": e.x, "z": e.z, "y": 1.3, "r": 0.4, "n": 3 + int(e.n) * 2, "c": ["#a05aff", "#5a8a3a"], "k": 1.5, "sp": 1.2, "vy": 1.4, "l": 0.5, "s": 0.28})
	if e.n >= 5 and e.was < e.n:
		fx.ring(e.x, e.z, 2, fx.col("#e8c8ff", 1.8), fx.col("#6a1aff", 1.2), 0.5); M.snd.play("ghost", 0.5 * k, u)
		if mine: M.hud.text(u.x, 2.7, u.z, "Rotten through", "#d8a8ff", 0.85, u.id)
## half the rot of the dead jumps to somebody near
func rotleap(e: Dictionary, u):
	if u == null: return
	var m := solid("proj_skull", "#c07aff", 2.6, "#b080ff", 0.3); m.scale = Vector3.ONE * 0.02
	fx.run(null, 0.36, func(p, _o):
		m.visible = not M.lurks(u) # he slipped out of sight on the way
		if not m.visible: return
		var q: float = p * p * (3 - 2 * p); m.position = Vector3(lerpf(e.x, u.x, q), 0.7 + sin(p * PI) * 1.6, lerpf(e.z, u.z, q)); m.basis = Basis(Vector3.UP, e.d).scaled(Vector3.ONE * maxf(0.02, 0.6 * minf(1.0, minf(p / 0.2, (1.0 - p) / 0.15)))); add(m.position.x, m.position.y, m.position.z, 0, 0.3, 0, 0.45, 0.6, 0.1, fx.col("#a05aff", 1.7), 0.9))
	fx.wait(0.37, func():
		m.queue_free()
		if not M.lurks(u): fx.ring(u.x, u.z, 1.5, fx.col("#e8c8ff", 1.6), fx.col("#7a2aff", 1.2), 0.4))
## the ridge eats the marks of one foe
func reap(e: Dictionary):
	var n: float = e.k; fx.pillar(e.x, e.z, 0.5 + n * 0.14, 2.5 + n * 1.1, fx.col("#f4e4ff", 1.9), fx.col("#6a1aff", 1.4), 0.55); fx.ring(e.x, e.z, 1.4 + n * 0.4, fx.col("#f0d8ff", 2), fx.col("#7a2aff", 1.3), 0.5); fx.flash(e.x, 1.4, e.z, "#a05aff", 16 + n * 9, 0.3, 9)
	fx.burst({"x": e.x, "z": e.z, "y": 1.0, "n": 8 + int(n) * 5, "c": ["#c07aff", "#f0e0ff", "#7fe08a"], "k": 2.1, "sh": "shard", "sp": 4 + n, "up": 1.0, "l": 0.6, "s": 0.3, "g": 9.0})
## the Bone Spirit's borrowed face: the other army sees one of its own soldiers, her friends see it through a violet haze
func face(u: Dictionary, v, o: Own, on: bool, foe: bool, seen: bool, dt: float):
	if not on:
		if o.mask: o.mask.queue_free(); o.mask = null; if seen: unmask(v.x, v.z)
		return
	if o.mask == null:
		o.R = Views.rig("monkey" if u.team else "imp"); o.born = t; o.mask = MeshInstance3D.new(); o.mask.mesh = o.R.mesh; var q := ShaderMaterial.new(); q.shader = load("res://shaders/beast.gdshader"); q.set_shader_parameter("pose_t", o.R.pose); q.set_shader_parameter("paint", load("res://models/troop-%s.png" % ("monkey" if u.team else "imp"))); q.set_shader_parameter("paint_k", 2.2); o.mask.material_override = q; add_child(o.mask); o.mask.set_instance_shader_parameter("rim", fx.col("#c07aff" if not foe else ("#6ff0e0" if u.team else "#ff6a4a"))); o.mask.set_instance_shader_parameter("rim_k", 0.5); o.mask.set_instance_shader_parameter("tint", fx.col("#9a5aff")); o.mask.set_instance_shader_parameter("state", Vector4(0, 0, 0.0 if foe else 0.3, 0))
	v.m.visible = false; o.mask.visible = M.near(v.x, v.z) > 0 and (not foe or not (u.st.hide > 0 or u.get("veil"))); o.mask.transform = Transform3D(Basis(Vector3.UP, v.dir).scaled(Vector3.ONE * 1.02), Vector3(v.x, u.y, v.z)); var c: Dictionary = o.R.clips["run" if u.moving > 0.3 else "idle"]; o.mask.set_instance_shader_parameter("pose", Vector4(c.at + fposmod((t - o.born) / c.d, 1.0) * (c.n - 1), 0, 0, 0))
	if o.mask.visible and randf() < dt * (1.5 if foe else 18.0): fx.burst({"x": v.x, "z": v.z, "y": 0.4, "h": 1.0, "r": 0.4, "n": 1, "c": "#b070ff", "k": 1.6, "sh": "petal", "sp": 0.8, "vy": 1.0, "l": 0.8, "s": 0.24, "spin": 6.0})
func unmask(x: float, z: float):
	fx.burst({"x": x, "z": z, "y": 1.0, "n": 26, "c": ["#e0b0ff", "#8a4aff", "#f0e0ff"], "k": 1.6, "sh": "petal", "sp": 7.0, "l": 0.9, "s": 0.32, "spin": 9.0}); fx.burst({"x": x, "z": z, "y": 0.9, "n": 12, "c": ["#5a3a86", "#2a1650"], "nor": 1, "sh": "smoke", "sp": 3.0, "l": 0.7, "s": 1.0, "grow": 2.0, "a": 0.75}); fx.ring(x, z, 2.2, fx.col("#e0b0ff", 1.8), fx.col("#7a2aff", 1.2), 0.4)
# ---- one helps another, or hinders a foe ----
func aid(e: Dictionary, a, b) -> bool:
	var K = AID.get(e.k); var id := str(e.k) + str(b.id)
	if K == null or t - said.get(id, -9.0) < K[3]: return false
	said[id] = t; var c1 := fx.col(K[0], 1.6); var c2 := fx.col(K[1], 1.5); var far: bool = a != null and a.id != b.id and K[2] != 0 and M.dist(a, b) > 1.0
	if far: comet(a if K[2] > 0 else b, b if K[2] > 0 else a, c1, c2)
	fx.wait(0.3 if far else 0.0, land.bind(str(e.k), a if K[2] < 0 and a != null else b, K, c1, c2))
	if e.k in ["slow", "weaken"]: linger(str(e.k), b, e.get("t"), K, c1, c2)
	return true
func comet(p: Dictionary, q: Dictionary, c1: Vector3, c2: Vector3): # a comet of light, following both as they move
	var hi := 1.4 + minf(1.8, M.dist(p, q) * 0.16); var last := [0]
	fx.run(null, 0.32, func(k, _o):
		while last[0] <= k * 12:
			var s: float = last[0] / 12.0; last[0] += 1; var x: float = lerpf(p.x, q.x, s); var z: float = lerpf(p.z, q.z, s); var y: float = 1.2 + sin(PI * s) * hi; add(x, y, z, 0, 0.15, 0, 0.42, 0.62, 0.12, c2, 0.95); add(x + (randf() - 0.5) * 0.3, y + (randf() - 0.5) * 0.3, z + (randf() - 0.5) * 0.3, 0, 0.3, 0, 0.5, 0.3, 0.05, c1, 1, 3, 0, 1, 3))
func land(k: String, b: Dictionary, K: Array, c1: Vector3, c2: Vector3):
	if b.dead: return
	var x: float = b.x; var z: float = b.z; var c := [K[0], K[1]]
	match k:
		"heal": fx.ring(x, z, 1.7, c1, c2, 0.55); fx.pillar(x, z, 0.75, 2.7, fx.col(K[0], 1.1), fx.col(K[1], 1.1), 0.6); fx.burst({"x": x, "z": z, "y": 0.3, "r": 0.7, "n": 10, "c": c, "k": 2.0, "sh": "star", "sp": 0.5, "vy": 2.6, "l": 0.9, "s": 0.42, "dr": 1.0})
		"shield": fx.ring(x, z, 1.9, c1, c2, 0.5); fx.burst({"x": x, "z": z, "y": 1.1, "r": 1.0, "n": 12, "c": c, "k": 1.8, "sh": "shard", "sp": 2.0, "l": 0.5, "s": 0.26}); fx.flash(x, 1.4, z, K[1], 14, 0.25, 7)
		"haste":
			fx.ring(x, z, 1.8, c1, c2, 0.4)
			for i in 2: fx.pillar(x, z, 0.8 + i * 0.3, 1.5, fx.col(K[0], 0.9), fx.col(K[1], 0.9), 0.5 + i * 0.15, "swirl", 1.3)
		"cleanse": fx.ring(x, z, 2.2, c1, c2, 0.4); fx.burst({"x": x, "z": z, "y": 0.2, "r": 0.8, "n": 14, "c": c, "k": 1.8, "sh": "shard", "sp": 5.0, "up": 0.9, "l": 0.6, "s": 0.24, "g": 8.0})
		"guard": fx.ring(x, z, 1.6, c1, c2, 0.35); fx.burst({"x": x, "z": z, "y": 1.3, "n": 8, "c": c, "k": 2.0, "sh": "star", "sp": 6.0, "l": 0.3, "s": 0.3})
## cold gathers at the feet; a curse drips from the head and leaves its mark on the ground
func linger(k: String, b: Dictionary, T, K: Array, c1: Vector3, c2: Vector3):
	var cold := k == "slow"; var d: float = T if T != null else 1.0; fx.ring(b.x, b.z, 1.8 if cold else 2.2, c1, c2, 0.5); if cold: d = clampf(d, 0.6, 2.0); fx.burst({"x": b.x, "z": b.z, "y": 0.15, "r": 0.8, "n": 7, "c": [K[0], K[1]], "k": 1.5, "sh": "shard", "sp": 3.0, "up": 1.0, "l": 0.5, "s": 0.26, "g": 9.0})
	var mark: MeshInstance3D = null if cold else fx.decal("rune", b.x, b.z, 1.3, fx.col(K[0], 1.3), fx.col(K[1], 1.2), d); var acc := [0.0, 0.0]
	fx.run(null, d, func(p, _o):
		var on: bool = not b.dead and not b.st.hide > 0 and (b.st.slow > 0 if cold else b.st.weak > 0); var dt: float = p * d - acc[1]; acc[1] = p * d
		if mark: mark.position.x = b.x; mark.position.z = b.z
		if not on: return
		acc[0] += dt
		while acc[0] > 0.12:
			acc[0] -= 0.12; var w := randf() * TAU; var r := 0.75 if cold else 0.42; add(b.x + cos(w) * r, (0.12 if cold else 2.1) + b.y, b.z + sin(w) * r, 0, 0.5 if cold else -1.5, 0, 0.5 if cold else 0.85, 0.42 if cold else 0.5, 0.1, c1 if randf() < 0.5 else c2, 0.9, 0 if cold else 3, 0, 1, 2))
# ---- the thread between the Bone Spirit and whoever she feeds on ----
func drain(e: Dictionary):
	var a = M.views.all.get(e.u); var b = M.views.all.get(e.to); if a == null or b == null or M.near(b.x, b.z) <= 0: return
	var L = threads.get(e.u)
	if L == null or L.b != b:
		if L: L.n.queue_free()
		var n := MeshInstance3D.new(); n.mesh = ImmediateMesh.new(); n.material_override = fx.mat("thread"); n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.custom_aabb = AABB(Vector3(-200, -5, -200), Vector3(400, 20, 400)); add_child(n); n.set_instance_shader_parameter("c1", fx.col("#f4e4ff", 2.1)); n.set_instance_shader_parameter("c2", fx.col("#8a30ff", 1.6)); n.set_instance_shader_parameter("q_", Vector4(0.3, 1, randf() * 9.0, 0)); L = {"n": n, "a": a, "b": b, "t": 0.0, "k": e.k}; threads[e.u] = L
	L.t = 0.03; L.k = e.k; var k: float = e.k; fx.burst({"x": b.x, "z": b.z, "y": 1.1, "r": 0.4, "n": 4 + k, "c": ["#c07aff", "#f0e0ff"], "k": 2.0, "sp": 3 + k * 0.5, "l": 0.4, "s": 0.26 + k * 0.03})
	if k >= 4: fx.burst({"x": a.x, "z": a.z, "y": 1.2, "r": 0.6, "n": 3, "c": "#c07aff", "k": 1.8, "sp": 0.8, "vy": 1.8, "l": 0.6, "s": 0.34})
	if e.get("amb"): fx.impact(b.x, b.z, 2.2, "#e0b0ff", "#6a1aff", 0.4 * M.near(b.x, b.z), 6); fx.flash(b.x, 1.6, b.z, "#b06aff", 70, 0.4, 14)
func weave(L: Dictionary):
	var p: float = L.t / 0.62; var a = L.a; var b = L.b
	if not is_instance_valid(a) or not is_instance_valid(b): L.t = 9.0; return
	var A := Vector3(b.x, 2.0 if b.u.kind in ["tower", "core"] else 1.15 * b.u.scale + b.u.y, b.z); var B := Vector3(a.x + sin(a.dir) * 0.75, 1.35 + a.u.y, a.z + cos(a.dir) * 0.75); var w: float = (0.55 + 0.16 * L.k) * ((1.0 - p) / 0.28 if p > 0.72 else 1.0); var I: ImmediateMesh = L.n.mesh; var eye := M.cam.position; var P: Array = []
	for i in 14: var s: float = i / 13.0; P.append(A.lerp(B, s) + Vector3(sin(s * 7 + t * 6) * 0.12, sin(s * PI) * (0.5 + sin(t * 5) * 0.12), cos(s * 6 + t * 5) * 0.12))
	I.clear_surfaces(); I.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	for i in 14:
		var d: Vector3 = P[mini(i + 1, 13)] - P[maxi(i - 1, 0)]; var side: Vector3 = (P[i] - eye).cross(d).normalized() * w * (0.7 + 0.5 * sin(i / 13.0 * PI))
		for q in [-1, 1]: I.surface_set_normal(Vector3.UP); I.surface_set_uv(Vector2(0.0 if q < 0 else 1.0, i / 13.0)); I.surface_add_vertex(P[i] + side * q)
	I.surface_end()
## a beat of the palm-leaf fan: streaks of wind down the whole wedge, and the bright edge that does the cutting
func sweep(u: Dictionary, e: Dictionary, c: Array, big: bool):
	var m := fx.mesh(fx.sector(e.r * 0.16, e.r * 1.04, e.arc * 1.1), "cone", fx.col("#f4fff6", 1.7 if big else 1.35), fx.col(c[1], 1), Vector3(u.x, 0.55, u.z)); m.set_meta("a", 1.0 if big else 0.8); m.basis = Basis(Vector3.UP, e.dir); fx.run(m, 0.44 if big else 0.36)
	for i in 3 if big else 1: fx.slash(u.x, 0.8 + i * 0.35, u.z, e.dir, e.r * (0.66 - i * 0.1), e.r * (0.98 - i * 0.16), e.arc * (1.1 - i * 0.1), fx.col(c[0], 2.1 if big else 1.6), fx.col(c[1], 1.4 if big else 1.1), 0.34 if big else 0.27, 0.12 if e.get("step") else -0.08, e.get("step") == 1.0)
	leaves(u.x + sin(e.dir) * 1.2, u.z + cos(e.dir) * 1.2, e.dir, e.arc, 14 if big else 5, 13.0 if big else 9.0)
func leaves(x: float, z: float, d: float, half: float, n: int, sp: float):
	fx.burst({"x": x, "z": z, "y": 0.6, "h": 1.8, "n": n, "c": ["#7fe05a", "#3fa84a", "#c8ef7a"], "nor": 1, "sh": "petal", "dir": d, "half": half, "sp": sp, "up": 0.15, "l": 0.9, "s": 0.42, "grow": 0.8, "dr": 1.4, "spin": 14.0}); fx.burst({"x": x, "z": z, "y": 0.4, "h": 2.0, "n": n * 0.7, "c": ["#eafff0", "#8affc0"], "k": 1.4, "dir": d, "half": half, "sp": sp * 1.2, "up": 0.1, "l": 0.5, "s": 0.3, "sh": "star", "dr": 1.2})
