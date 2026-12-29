class_name Life extends Node3D
## What lives in an arena besides the fighters: petals and sparks in the air, passers-by, the sandstorm, webs, powder kegs, lost souls.
## The air of each arena is the `air` function of src/arenas/<id>.js, line by line.
var M: Match; var A: Arena; var F: Fx; var id := ""; var X := {}; var t := 0.0; var gale := 0.0; var webs: Array[Node3D] = []; var kegs: Array[Node3D] = []; var orbs: Array = []; var souls := {}; var folk: Array = []; var turtles: MultiMesh; var fish: Array = []; var sandy: Array = []; var wall: Node3D; var wallM: ShaderMaterial; var lost := 99.0; var flash := 0.0; var hz := []; var shots := []; var foot := {}
static func r() -> float: return randf()
func begin(m: Match):
	M = m; A = m.arena; F = m.fx; id = A.id; X = A.L.get("extra", {}); var P: Dictionary = A.L.get("place", {}); var S: Node = A.scene
	for q in P.get("web", []): webs.append(put("%s_web" % id, q))
	for q in P.get("keg", []): kegs.append(put("%s_keg" % id, q))
	for q in P.get("shrine", []):
		var n := put("%s_shrine" % id, q); var o = null
		for c in n.get_children():
			if c is MeshInstance3D and c.mesh.surface_get_material(0) is ShaderMaterial and c.mesh.surface_get_material(0).shader.resource_path.contains("_basic"): o = c.mesh.surface_get_material(0).duplicate(); c.material_override = o
		orbs.append(o)
	if P.has("storm"):
		wall = put("desert_storm", [0, 0, 0, 0, 1]); wall.visible = false; wallM = wall.get_child(0).mesh.surface_get_material(0)
	for n in ["folk0", "folk1"]: if S.has_node(n): folk.append(S.get_node(n).multimesh)
	if S.has_node("turtles"): turtles = S.get_node("turtles").multimesh
	for c in S.get_children():
		var k = c.multimesh.mesh.surface_get_material(0) if c is MultiMeshInstance3D else (c.mesh.surface_get_material(0) if c is MeshInstance3D else null)
		if not k is ShaderMaterial: continue
		if id == "snow" and k.get_shader_parameter("snF_g") != null and not fish.has(k): fish.append(k)
		if id == "desert" and k.get_shader_parameter("gale_g") != null and not sandy.has(k): sandy.append(k)
	for i in 4: hz.append(Arena.v4(A.L.haze, i * 4))
	for q in M.snd.names.scene[id].shots: shots.append([q, 1.0 + r() * q[2]])
func put(n: String, q: Array) -> Node3D: var o: Node3D = load("res://arenas/%s.scn" % n).instantiate(); o.position = Vector3(q[0], q[1], q[2]); o.rotation.y = q[3]; o.scale = Vector3.ONE * q[4]; add_child(o); return o
func update(dt: float):
	if dt <= 0: return
	t += dt; var s = M.s; var at := M.camP; var n := 26.0 * dt * F.q; var k := floori(n) + (1 if r() < n - floorf(n) else 0)
	for i in k: call("air_" + id, at, at.x + (r() - 0.5) * 26.0, at.z + (r() - 0.5) * 26.0 - 3.0)
	glow(at, dt); sounds(dt); steps(dt)
	for i in webs.size(): var w: Node3D = webs[i]; var up: bool = true if s.webs[i].up else false; var z := lerpf(w.scale.x, 1.0 if up else 0.0, minf(1.0, dt * (3.0 if up else 14.0))); w.visible = z > 0.03; w.scale = Vector3.ONE * maxf(0.01, z)
	for i in kegs.size():
		var q: Dictionary = s.kegs[i]; var o: Node3D = kegs[i]; o.visible = true if q.up else false; var hot: bool = o.visible and q.fuse > 0; o.scale = Vector3.ONE * 1.25 * (1.0 + (0.85 - q.fuse) * 0.22 if hot else 1.0)
		if hot and r() < dt * 60: F.burst({"x": o.position.x, "z": o.position.z, "y": 1.7, "n": 2, "c": ["#fff0b0", "#ff9a2a"], "k": 2.6, "sp": 3.0, "up": 1.0, "l": 0.4, "s": 0.2, "g": 8.0})
	for i in mini(orbs.size(), s.shrines.size()):
		if orbs[i] == null: continue
		var c := Color(M.snd.names.pal[int(s.shrines[i].own)] if s.shrines[i].own < 2 else "#ffe9b0").srgb_to_linear(); orbs[i].set_shader_parameter("tint", Vector4(c.r * 2, c.g * 2, c.b * 2, 1))
	for g in folk.size(): for i in folk[g].instance_count: var a := walk(i * 2 + g); folk[g].set_instance_transform(i, Transform3D(Basis(Vector3.UP, a[3]).scaled(Vector3.ONE * (0.9 + (i % 5) * 0.04)), Vector3(a[0], a[1] + absf(sin(t * 4.4 + i)) * 0.035, a[2])))
	if turtles:
		for i in turtles.instance_count: var Q: Array = [[-20, 5.2, 30, 9, 7, 0.13], [27, 6.5, 6, 6, 12, 0.11], [8, 7.6, -30, 13, 8, 0.12], [-28, 4.6, -8, 7, 9, 0.14]][i]; var u: float = t * Q[5] + i * 2; turtles.set_instance_transform(i, Transform3D(Basis.from_euler(Vector3(-cos(u * 3) * 0.12, atan2(cos(u) * Q[3], -sin(u) * Q[4]), -0.22), EULER_ORDER_YXZ).scaled(Vector3.ONE * 1.25), Vector3(Q[0] + sin(u) * Q[3], Q[1] + sin(u * 3) * 0.8, Q[2] + cos(u) * Q[4])))
	for m in fish: var a := t * 0.085; var d := Vector2(-sin(a) * 12.5, cos(a) * 6.8).normalized(); m.set_shader_parameter("snF_g", Vector4(-1 + cos(a) * 12.5, sin(a) * 6.8, d.x, d.y))
	if id == "desert": storm(dt, s, at)
	if id == "hell": spirits(dt, s)
func walk(i: int) -> Array: # over the humpbacked bridges, down the far street and the western one
	var k := i % 4; var q := fmod(t * (0.75 + fmod(i * 0.37, 1.0) * 0.4) + i * 7.3, 44.0) / 22.0; var u := q if q < 1 else 2.0 - q; var b := 0.0 if q < 1 else PI; var o := fmod(i * 0.618, 1.0) - 0.5
	if k < 2: var s := -1.0 if k else 1.0; var z := s * lerpf(11.4, 22.4, u); return [41.3 + o * 1.8, 2.5 * (0.5 + 0.5 * cos(clampf((absf(z) - 16.9) / 6.2, -1, 1) * PI)), z, b if s > 0 else PI - b]
	return [27.7 + o * 4.4, 0.0, lerpf(-39.5, -61, u), PI + b] if k == 2 else [lerpf(-37, -57, u), 0.0, o * 4.4, b - PI / 2]
## ten seconds before it breaks a wall of dust stands up in the west and rolls over us
func storm(dt: float, s, at: Vector3):
	var on: bool = true if s.storm else false; gale += ((1.0 if on else 0.0) - gale) * minf(1.0, dt * 1.6); lost = 0.0 if on else lost + dt; var T: float = s.stormT if not on else 99.0; var d := 0.0; var a := 0.0
	if T < 10: d = -8 - 300 * pow(T / 10.0, 0.85); a = smoothstep(0.0, 1.0, (10 - T) / 2.5)
	elif not on and lost < 8 and T < 90: d = 20 + lost * 38; a = smoothstep(0.0, 1.0, (8 - lost) / 4.0) * smoothstep(0.0, 1.0, lost * 2)
	wall.visible = a > 0.01
	if wall.visible:
		wall.position = Vector3(0.85 * d, 0, 0.53 * d); flash = 1.6 if r() < dt * 0.5 else flash * exp(-dt * 9); wallM.set_shader_parameter("show_g", a); wallM.set_shader_parameter("flash_g", flash)
	if gale < 0.003 and sandy.is_empty(): return
	for m in sandy: m.set_shader_parameter("gale_g", gale)
	var c := Color("#a5683a").srgb_to_linear(); var g := gale * 0.85; Arena.glob("hz0", Vector4(lerpf(hz[0].x, c.r, g), lerpf(hz[0].y, c.g, g), lerpf(hz[0].z, c.b, g), hz[0].w)); Arena.glob("hz2", Vector4(hz[2].x, hz[2].y, hz[2].z, lerpf(hz[2].w, 0.007, gale))); Arena.glob("hz3", Vector4(hz[3].x, lerpf(hz[3].y, 0.98, gale), hz[3].z, hz[3].w)); A.sun.light_energy = A.bright * (1.0 - 0.62 * gale); Arena.glob("sun_col", Arena.v3(A.L.sunC) * (1.0 - 0.62 * gale))
	if gale > 0.02:
		for i in 3: if r() < gale * dt * 60: F.spawn(F.nor, Vector3(at.x - 16 + r() * 10, 0.3 + r() * 5, at.z + (r() - 0.5) * 26 - 3), Vector3(17 + r() * 9, (r() - 0.4) * 1.5, (r() - 0.5) * 3), 1.4, 1.1 + r(), 2.6, F.col("#e8bc7c" if r() < 0.5 else "#cf9658"), 0.34, 0, 0, 0, 1)
## after a match the next one starts with a calm sky
func calm():
	if id != "desert": return
	gale = 0.0; A.sun.light_energy = A.bright; Arena.glob("sun_col", Arena.v3(A.L.sunC))
	for i in 4: Arena.glob("hz%d" % i, hz[i])
	for m in sandy: m.set_shader_parameter("gale_g", 0.0)
## whoever falls in the underworld leaves a light behind: friends bring it home, foes take it
func spirits(dt: float, s):
	var here := {}
	for q in s.souls:
		if q.get("done"): continue
		var k := M.id_of(q); here[k] = 1; var c: String = M.snd.names.pal[int(q.u.team)]; var v = souls.get(k)
		if v == null: v = [F.mesh(F.ball(), "dome", F.col("#ffffff", 1.6), F.col(c, 1.6), Vector3(q.x, 1.25, q.z), Vector3.ONE * 0.3), F.mesh(F.flat(), "rune", F.col("#ffffff", 0.9), F.col(c, 1.3), Vector3(q.x, 0.09, q.z), Vector3(1.7, 1, 1.7)), F.mesh(F.tube(0.3), "swirl", F.col(c, 0.9), F.col(c, 0.5), Vector3(q.x, 0, q.z), Vector3(0.5, 5.5, 0.5))]; souls[k] = v
		var a: float = minf(1.0, q.t / 1.5); v[0].position.y = 1.4 + sin(t * 3 + k) * 0.18; v[0].set_instance_shader_parameter("q_", Vector4(0.3, a, 1, 0)); v[1].set_instance_shader_parameter("q_", Vector4(0.5, a, 1, 0)); v[2].set_instance_shader_parameter("q_", Vector4(0.4, a * 0.7, 1, 0))
		if r() < dt * 14: F.spawn(F.add, Vector3(q.x + (r() - 0.5) * 0.5, 1.2, q.z + (r() - 0.5) * 0.5), Vector3(0, 1.4, 0), 0.8, 0.4, 0.05, F.col(c, 1.8), 0.8, 0)
	for k in souls.keys():
		if here.has(k): continue
		for m in souls[k]: F.free_mesh(m)
		souls.erase(k)
func glow(at: Vector3, dt: float): # lava pools, braziers
	if X.has("pools") and r() < dt * 14: var p: Array = X.pools[randi() % X.pools.size()]; if absf(p[2] - at.z) < 20: F.burst({"x": p[0], "z": p[2] + (r() - 0.5) * 5, "y": 0.1, "n": 4, "c": ["#ffb03a", "#ff4a0a"], "k": 2.6, "sp": 2.5, "up": 1.3, "l": 0.8, "s": 0.22, "g": 7.0})
	for f in X.get("fires", []): if absf(f[2] - at.z) < 18 and absf(f[0] - at.x) < 22 and r() < dt * 26: F.spawn(F.add, Vector3(f[0] + (r() - 0.5) * 0.5, f[1], f[2] + (r() - 0.5) * 0.5), Vector3(0, 1.8 + r() * 1.4, 0), 0.6, 0.75, 0.1, F.col("#ff9a2a" if r() < 0.5 else "#ff4a0a", 1.4), 0.85, 0)
# ---- sounds of the place ----
func sounds(dt: float):
	for e in shots:
		e[1] -= dt
		if e[1] > 0: continue
		var q: Array = e[0]; e[1] = q[1] + r() * (q[2] - q[1]); var a := r() * TAU; var d: float = lerpf(q[3], q[4], r()); M.snd.play(q[0], 1.0 + pow(d / 26.0, 2), {"x": M.camP.x + sin(a) * d, "z": M.camP.z + cos(a) * d})
func steps(dt: float):
	var S: Array = M.snd.names.scene[id].sole
	for u in M.s.units:
		if u.kind != "hero" or u.dead or u.ride > 0.5 or u.moving < 1.0 or M.near(u.x, u.z) < 0.5: continue
		foot[u.id] = foot.get(u.id, 0.0) - dt * u.moving / 1.55
		if foot[u.id] <= 0: foot[u.id] = 1.0; M.snd.play("step_" + ("ice" if id == "snow" and M.s.onIce(u) else S[0]), 1.0 if u.id == M.P.id else 0.55, u)
# ---- the air ----
func nor(x: float, y: float, z: float, vx: float, vy: float, vz: float, l: float, s0: float, s1: float, c: Vector3, al: float, sh: int, g := 0.0, dr := 1.0, sp := 0.0): F.spawn(F.nor, Vector3(x, y, z), Vector3(vx, vy, vz), l, s0, s1, c, al, sh, g, dr, sp)
func add(x: float, y: float, z: float, vx: float, vy: float, vz: float, l: float, s0: float, s1: float, c: Vector3, al: float, sh: int, g := 0.0, dr := 1.0, sp := 0.0): F.spawn(F.add, Vector3(x, y, z), Vector3(vx, vy, vz), l, s0, s1, c, al, sh, g, dr, sp)
func air_terrace(_at, x, z):
	if r() < 0.55: nor(x, 4 + r() * 3, z, 1.2 + r(), -0.6 - r() * 0.4, 0.5, 5, 0.13, 0.11, F.col("#f3b3c2" if r() < 0.5 else "#ffe0e6"), 0.95, 2, 0, 0.1, 3)
	else: add(x, 0.5 + r() * 3.5, z, 0.4 + r() * 0.5, (r() - 0.5) * 0.15, 0.2, 5, 0.05, 0.04, F.col("#ffd9a0", 1.3), 0.7, 0, 0, 0, 0.3)
func air_bamboo(_at, x, z):
	if r() < 0.5: nor(x, 4 + r() * 4, z, 0.5 + r() * 0.5, -0.55 - r() * 0.35, 0.35, 7, 0.15, 0.13, F.col("#a9b878" if r() < 0.6 else "#d8cf98"), 0.95, 2, 0, 0.05, 2.4)
	elif r() < 0.35: add(x, 0.4 + r() * 2.2, z, (r() - 0.5) * 0.8, (r() - 0.5) * 0.3, (r() - 0.5) * 0.8, 3.2, 0.13, 0.1, F.col("#d2ff66" if r() < 0.7 else "#7affb8", 1.5), 0.9, 0, 0, 0, 0.4)
func air_court(_at, x, z):
	if r() < 0.5: add(x, 3 + r() * 3, z, 0.5, -0.4, 0.3, 5, 0.08, 0.06, F.col("#ffd76a", 1.4), 0.85, 3, 0, 0.1, 2)
	else: nor(x, 4 + r() * 3, z, 1 + r(), -0.6 - r() * 0.3, 0.4, 5, 0.13, 0.11, F.col("#f2bd2c" if r() < 0.5 else "#ffe08a"), 0.95, 2, 0, 0.1, 3)
func air_desert(_at, x, z):
	if r() < 0.7: nor(x, 0.15 + r() * r() * 2.6, z, 6 + r() * 5, (r() - 0.4) * 0.5, 1 + (r() - 0.5) * 1.2, 2.2, 0.05, 0.04, F.col("#f3cf98", 1.1), 0.75, 0, 0, 0, 0.5)
	else: nor(x - 4, 0.3 + r() * 1.6, z, 4.5 + r() * 3, 0.15, 0.8, 2.8, 0.7, 2.2, F.col("#e6b883"), 0.1, 0, 0, 0, 0.4)
func air_flame(_at, x, z):
	nor(x, 3 + r() * 5, z, 0.5 + r() * 0.5, -0.55 - r() * 0.35, 0.25, 7, 0.06 + r() * 0.07, 0.05, F.col("#b9b2ba" if r() < 0.5 else "#8d868f"), 0.85, 4, 0, 0.1, 2)
	if r() < 0.35: add(x, r() * 1.5 - 1, z, (r() - 0.3) * 1.2, 1.3 + r() * 1.8, r() - 0.5, 2.8, 0.085, 0.02, F.col("#ff8a2a" if r() < 0.5 else "#ffc060", 2.4), 1, 0, 0, 0.1)
func air_hell(_at, x, z):
	if r() < 0.3: nor(x, 0.3 + r() * 5, z, 0.15 + r() * 0.2, 0.05, 0.1, 7, 0.035, 0.03, F.col("#b8bcb8"), 0.5, 0, 0, 0.1, 0.6)
	elif r() < 0.12: add(x, -0.8 + r(), z, (r() - 0.5) * 0.4, 0.5 + r() * 0.5, (r() - 0.5) * 0.4, 4, 0.1, 0.03, F.col("#7fe8b0", 1.3), 0.7, 0, 0, 0.2)
func air_market(at, x, z):
	var q := r(); var S: Array = X.get("steam", [])
	if q < 0.2: add(x, r() * 3 + 1, z, (r() - 0.5) * 0.7, 0.5 + r() * 0.5, (r() - 0.5) * 0.7, 3, 0.09, 0.03, F.col("#ffb03a" if r() < 0.6 else "#ff6a3a", 2), 0.8, 0, 0, 0.2)
	elif q < 0.42: nor(x, 4 + r() * 3, z, (r() - 0.5) * 0.6, -0.55, (r() - 0.5) * 0.6, 6, 0.1, 0.09, F.col("#c8261a" if r() < 0.75 else "#e0b050"), 0.9, 4, 0, 0.1, 3)
	elif S.size() > 0:
		var p: Array = S[randi() % S.size()]
		if Vector2(p[0] - at.x, p[2] - at.z).length() < 26: for i in 2: nor(p[0] + (r() - 0.5) * 0.3, p[1], p[2] + (r() - 0.5) * 0.3, 0.12 + r() * 0.15, 0.55 + r() * 0.35, (r() - 0.5) * 0.15, 3.4, 0.35, 1.7, F.col("#a89a98" if r() < 0.5 else "#c8a888"), 0.16, 1, -0.05, 0.3, 0.5)
func air_palace(_at, x, z):
	var R := Vector2(x, z).length()
	if R > 22.6 and R < 27 and r() < 0.8: var s := 5 + r() * 3; add(x, 0.15 + r() * 1.1, z, z / R * s, 0.15, -x / R * s, 1.1, 0.05, 0.09, F.col("#c8fff8", 1.1), 0.6, 0, 0, 0)
	elif r() < 0.4: add(x, r() * 2, z, (r() - 0.5) * 0.4, 0.9 + r() * 0.8, (r() - 0.5) * 0.4, 4, 0.05 + r() * 0.1, 0.16, F.col("#c8fff8", 0.9), 0.5, 0, 0, 0)
	else: add(x, 0.4 + r() * 6, z, 0.15 + (r() - 0.5) * 0.2, -0.1 - r() * 0.12, (r() - 0.5) * 0.2, 6, 0.035, 0.035, F.col("#d8f4e8", 0.8), 0.55, 0, 0, 0, 0.3)
func air_snow(at, _x, _z):
	for k in 2: add(at.x + (r() - 0.5) * 24, 1 + r() * 6, at.z + (r() - 0.5) * 24 - 3, 1.3 + r() * 1.1, -0.55 - r() * 0.5, 0.6 + r() * 0.4, 4.5, 0.035 + r() * 0.04, 0.03, F.col("#ffd2b0" if r() < 0.4 else "#dfe9ff", 1.15), 0.85, 0, 0, 0, 0.5)
	if r() < 0.5: nor(at.x + (r() - 0.5) * 20, 0.12, at.z + (r() - 0.5) * 20 - 3, 5 + r() * 2.5, 0.1, 2.5 + r(), 1.6, 0.5, 1.5, F.col("#c6d3ee"), 0.14, 0, 0, 0, 0.6)
func air_webs(at, x, z):
	var y := r() * 8; var s := y / 0.7995; var a := r() * 6.3; var q := sqrt(r()) * 5.4
	if r() < 0.5 and Vector2(at.x - 11, at.z - 1).length() < 27: add(11 + 0.4497 * s + cos(a) * q, y + 0.2, 1 - 0.3967 * s + sin(a) * q, 0.12, -0.1 - r() * 0.12, 0.08, 5, 0.05, 0.04, F.col("#e4efe8", 1.5), 0.75, 0, 0, 0.12)
	elif r() < 0.3: nor(x, 2.5 + r() * 4, z, (r() - 0.5) * 0.3, -0.22, (r() - 0.5) * 0.3, 7, 0.13, 0.11, F.col("#d8d4c6"), 0.42, 4, 0, 0.12, 0.8)
	else: add(x, r() * 3, z, (r() - 0.5) * 0.3, 0.06 + r() * 0.1, (r() - 0.5) * 0.3, 5, 0.05, 0.03, F.col("#9fe0d4" if r() < 0.5 else "#ffcf94", 1.2), 0.5, 0, 0, 0.25)
