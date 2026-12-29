class_name Fx extends Node3D
## The magic: light on the ground, sparks, dust, stones, ribbons. The same words as src/fx.js, so its scenes can be brought over line by line.
const SHAPE := {"glow": 0, "smoke": 1, "petal": 2, "star": 3, "shard": 4}
const NA := 900; const NP := 420; const NR := 90
var clock := 0.0; var shake := 0.0; var calm := false; var q := 0.7 ## how many sparks: 1 = all
var L: Array = []; var later: Array = []; var mats := {}; var geos := {}; var cols := {}; var spare: Array[MeshInstance3D] = []
var add: MultiMesh; var nor: MultiMesh; var rocks: MultiMesh; var ia := 0; var ip := 0; var ir := 0; var lamp: OmniLight3D; var lampT := 0.0; var lampD := 1.0; var lampK := 0.0
var snd: Snd; var arena: Arena; var films := {}; var pool := {}; var playing: Array[FilmPlay] = []
func _ready():
	var quad := QuadMesh.new(); quad.size = Vector2(1, 1); add = many(NA, quad, "spark", 3); nor = many(NP, quad, "puff", 2)
	var ic := SphereMesh.new(); ic.radius = 1.0; ic.height = 2.0; ic.radial_segments = 5; ic.rings = 2; rocks = many(NR, ic, "rock", 0)
	lamp = OmniLight3D.new(); lamp.shadow_enabled = false; lamp.visible = false; lamp.omni_attenuation = 1.4; lamp.light_specular = 0.0; add_child(lamp)
func many(n: int, m: Mesh, sh: String, pri: int) -> MultiMesh:
	var M := MultiMesh.new(); M.transform_format = MultiMesh.TRANSFORM_3D; M.use_colors = true; M.use_custom_data = true; M.mesh = m; M.instance_count = n; M.custom_aabb = AABB(Vector3(-300, -50, -300), Vector3(600, 200, 600)); var N := MultiMeshInstance3D.new(); N.multimesh = M; var S := ShaderMaterial.new(); S.shader = load("res://shaders/%s.gdshader" % sh); S.render_priority = pri; N.material_override = S; N.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(N)
	for i in n: M.set_instance_custom_data(i, Color(-99, 0, 0, 0))
	return M
func col(c: String, k := 1.0) -> Vector3:
	var id := c + str(k)
	if not cols.has(id): var h := Color(c).srgb_to_linear(); cols[id] = Vector3(h.r, h.g, h.b) * k
	return cols[id]
func mat(mode: String) -> ShaderMaterial:
	if not mats.has(mode): var m := ShaderMaterial.new(); m.shader = load("res://shaders/%s.gdshader" % (mode if mode in ["swoosh", "mark"] else "fx/" + mode)); m.render_priority = 1 if mode in ["shock", "rune", "crack_n", "crack", "tele", "sand_n"] else 4; mats[mode] = m
	return mats[mode]
func piece(look: String) -> ShaderMaterial:
	if not mats.has(look): var m := ShaderMaterial.new(); m.shader = load("res://shaders/%s.gdshader" % look); m.render_priority = 4 if look.ends_with("ghost") else 0; mats[look] = m
	return mats[look]
# ---- films: abilities recorded in the web game (films/*.res) ----
func has_film(n: String) -> bool: return ResourceLoader.exists("res://films/%s.res" % n)
func film_of(n: String) -> FilmPlay:
	if not films.has(n): films[n] = load("res://films/%s.res" % n); pool[n] = []
	for p in pool[n]: if not p.busy: return p
	var p := FilmPlay.new(); p.make(films[n], self); add_child(p); pool[n].append(p); return p
func film(n: String, x: float, z: float, d: float, s := 1.0, who = null, loud := 1.0) -> FilmPlay:
	var p := film_of(n); p.begin(x, z, d, s, who, loud); if not playing.has(p): playing.append(p)
	return p
# ---- shapes ----
func grid(nu: int, nv: int, f: Callable) -> ArrayMesh:
	var P := PackedVector3Array(); var U := PackedVector2Array(); var N := PackedVector3Array(); var I := PackedInt32Array()
	for j in nv + 1: for i in nu + 1: var u := float(i) / nu; var v := float(j) / nv; var p: Vector3 = f.call(u, v); P.append(p); U.append(Vector2(u, v)); N.append((f.call(u + 0.01, v) - f.call(u - 0.01, v)).cross(f.call(u, v + 0.01) - f.call(u, v - 0.01)).normalized())
	for j in nv: for i in nu: var a := i + j * (nu + 1); I.append_array([a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1])
	var A := []; A.resize(Mesh.ARRAY_MAX); A[Mesh.ARRAY_VERTEX] = P; A[Mesh.ARRAY_TEX_UV] = U; A[Mesh.ARRAY_NORMAL] = N; A[Mesh.ARRAY_INDEX] = I; var m := ArrayMesh.new(); m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A); return m
func geo(k: String, f: Callable) -> Mesh:
	if not geos.has(k): geos[k] = f.call()
	return geos[k]
func flat() -> Mesh: return geo("flat", func(): return grid(1, 1, func(u, v): return Vector3(u * 2 - 1, 0, 1 - v * 2)))
func strip() -> Mesh: return geo("strip", func(): return grid(1, 1, func(u, v): return Vector3(u - 0.5, 0, v)))
func sector(r0: float, r1: float, half: float, tilt := 0.0) -> Mesh: return geo("s%.2f_%.2f_%.2f_%.2f" % [r0, r1, half, tilt], func(): return grid(26, 3, func(u, v): var a: float = lerpf(half, -half, u); var r: float = lerpf(r0, r1, v); return Vector3(sin(a) * r, sin(a) * tilt * r + v * 0.06, cos(a) * r)))
func tube(top := 0.8) -> Mesh: return geo("t%.2f" % top, func(): return grid(24, 5, func(u, v): var r: float = lerpf(1.0, top, v); return Vector3(sin(u * TAU) * r, v, cos(u * TAU) * r)))
func ball() -> Mesh: return geo("ball", func(): var s := SphereMesh.new(); s.radius = 1.0; s.height = 2.0; s.radial_segments = 24; s.rings = 12; return s)
# ---- things that live for a moment ----
func mesh(g: Mesh, mode: String, c1: Vector3, c2: Vector3, at: Vector3, s := Vector3.ONE) -> MeshInstance3D:
	var o: MeshInstance3D
	if spare.is_empty(): o = MeshInstance3D.new(); o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(o)
	else: o = spare.pop_back()
	o.mesh = g; o.material_override = mat(mode); o.transform = Transform3D(Basis.from_scale(s), at); o.set_instance_shader_parameter("c1", c1); o.set_instance_shader_parameter("c2", c2); o.set_instance_shader_parameter("q_", Vector4(0, 1, randf() * 10.0, 0)); o.set_meta("sd", randf() * 10.0); o.visible = true; return o
func free_mesh(o: MeshInstance3D): o.visible = false; spare.append(o)
## o lives d seconds; its picture runs from 0 to 1 by itself, f(p, o) may move it
func run(o, d: float, f = null, delay := 0.0):
	if o and delay > 0: o.visible = false
	L.append([o, d, f, -delay])
func wait(t: float, f: Callable): later.append([t, f])
func decal(mode: String, x: float, z: float, r: float, c1: Vector3, c2: Vector3, d: float, delay := 0.0, y := 0.05, a := 1.0) -> MeshInstance3D: var m := mesh(flat(), mode, c1, c2, Vector3(x, y, z), Vector3(r, 1, r)); m.set_meta("a", a); run(m, d, null, delay); return m
func ring(x: float, z: float, r: float, c1: Vector3, c2: Vector3, d := 0.55, delay := 0.0): decal("shock", x, z, r, c1, c2, d, delay)
func pillar(x: float, z: float, r: float, h: float, c1: Vector3, c2: Vector3, d: float, mode := "pillar", top := 0.8, delay := 0.0): var m := mesh(tube(top), mode, c1, c2, Vector3(x, 0, z), Vector3(r, h, r)); run(m, d, func(p, o): var k: float = r * (0.7 + p * 0.5); o.scale = Vector3(k, h, k), delay)
func dome(x: float, y: float, z: float, r: float, c1: Vector3, c2: Vector3, d: float, grow := 0.3): var m := mesh(ball(), "dome", c1, c2, Vector3(x, y, z), Vector3.ONE * r); run(m, d, func(p, o): o.scale = Vector3.ONE * r * (1.0 - grow + grow * (1.0 - pow(1.0 - p, 3.0))))
func slash(x: float, y: float, z: float, d: float, r0: float, r1: float, half: float, c1: Vector3, c2: Vector3, t := 0.3, tilt := 0.0, rev := false):
	var m := mesh(sector(r0, r1, half, tilt), "slash", c1, c2, Vector3(x, y, z)); run(m, t, func(p, o): var k: float = 1.0 + p * 0.12; o.basis = Basis(Vector3.UP, d).scaled_local(Vector3(-k if rev else k, 1, k)))
func beam(x: float, z: float, d: float, w: float, l: float, c1: Vector3, c2: Vector3, t := 0.5): var m := mesh(strip(), "beam", c1, c2, Vector3(x, 0.1, z)); m.basis = Basis(Vector3.UP, d).scaled_local(Vector3(w, 1, l)); run(m, t)
func spawn(S: MultiMesh, p: Vector3, v: Vector3, l: float, s0: float, s1: float, c: Vector3, al: float, sh: int, g := 0.0, dr := 1.0, sp := 0.0):
	var i: int
	if S == add: i = ia; ia = (ia + 1) % NA
	else: i = ip; ip = (ip + 1) % NP
	S.set_instance_transform(i, Transform3D(v, Vector3(s0, s1, l), Vector3(maxf(dr, 0.05), g, sp), p)); S.set_instance_color(i, Color(c.x, c.y, c.z)); S.set_instance_custom_data(i, Color(clock, sh, randf() * 6.0, al))
## the same words as in src/fx.js: n how many, c colours, k brightness, sp speed, up/vy upwards, l seconds, s size, grow, g weight, r spread, sh shape, nor = solid
func burst(o: Dictionary):
	var S: MultiMesh = nor if o.has("nor") else add; var c: Array = []; var k: float = o.get("k", 1.0)
	for h in (o.c if o.c is Array else [o.c]): c.append(col(h, k))
	var y: float = o.get("y", 1.0); var sp0: float = o.get("sp", 5.0); var l0: float = o.get("l", 0.5); var s0: float = o.get("s", 0.3); var gr: float = o.get("grow", 0.2); var sh: int = SHAPE[o.get("sh", "glow")]; var R: float = o.get("r", 0.0)
	for i in ceili(float(o.get("n", 12)) * q):
		var a: float = o.dir + (randf() - 0.5) * 2.0 * o.get("half", 0.5) if o.has("dir") else randf() * TAU; var el: float = o.up * (0.4 + randf() * 0.6) if o.has("up") else (randf() - 0.3) * 1.6; var sp := sp0 * (0.35 + randf() * 0.65); var rr := R * sqrt(randf()); var ra := randf() * TAU; var s := s0 * (0.6 + randf() * 0.8)
		spawn(S, Vector3(o.x + cos(ra) * rr, y + o.get("h", 0.0) * randf(), o.z + sin(ra) * rr), Vector3(sin(a) * cos(el) * sp, sin(el) * sp + o.get("vy", 0.0), cos(a) * cos(el) * sp), l0 * (0.6 + randf() * 0.6), s, s * gr, c[randi() % c.size()], o.get("a", 1.0), sh, o.get("g", 0.0), o.get("dr", 2.5), o.get("spin", 4.0) * (randf() - 0.5) * 2.0)
func dust(x: float, z: float, r: float, n := 14, c := "#cdbb98"): burst({"x": x, "z": z, "y": 0.25, "n": n, "c": [c, "#a8957a"], "nor": 1, "sh": "smoke", "sp": 3.5 + r, "up": 0.5, "l": 1.0, "s": 0.9, "grow": 2.6, "a": 0.5, "r": r * 0.4, "dr": 3.5})
func debris(x: float, z: float, n: float, pw := 6.0):
	for i in ceili(n * q):
		var a := randf() * TAU; var s := pw * (0.4 + randf() * 0.7); var g := 0.75 + randf() * 0.5; rocks.set_instance_transform(ir, Transform3D(Vector3(cos(a) * s * 0.6, s * (0.8 + randf() * 0.6), sin(a) * s * 0.6), Vector3(0.08 + randf() * 0.2, 1.5 + randf() * 0.6, (randf() - 0.5) * 16.0), Vector3(0, 0, 1), Vector3(x + cos(a) * 0.6, 0.2, z + sin(a) * 0.6))); rocks.set_instance_color(ir, Color(0.26 * g, 0.2 * g, 0.13 * g)); rocks.set_instance_custom_data(ir, Color(clock, 0, 0, 0)); ir = (ir + 1) % NR
func flash(x: float, y: float, z: float, c: String, k := 30.0, d := 0.35, r := 14.0): lamp.position = Vector3(x, y, z); lamp.light_color = Color(c); lamp.omni_range = r; lampK = k * 0.055; lampT = d; lampD = d; lamp.visible = true
func kick(s: float): if not calm: shake = maxf(shake, s)
func impact(x: float, z: float, r: float, c1: String, c2: String, sh := 0.5, stones := 16):
	ring(x, z, r * 1.35, col(c1, 2.2), col(c2, 1.4), 0.6); ring(x, z, r * 0.85, col("#ffffff", 1.8), col(c1, 1.5), 0.4, 0.05); decal("crack_n", x, z, r * 1.15, col(c1, 2.4), col(c2, 1.4), 2.4, 0.0, 0.04); dust(x, z, r, 18); debris(x, z, stones, 5 + r * 0.7); burst({"x": x, "z": z, "y": 0.4, "n": 26, "c": [c1, "#ffffff"], "k": 2.0, "sp": 9 + r, "up": 0.9, "l": 0.6, "s": 0.28, "sh": "star", "g": 9.0}); flash(x, 1.6, z, c1, 60, 0.45); kick(sh)
const HITC := {"wukong": ["#ffcf5a", "#ff7a2a"], "tang": ["#ffcf4a", "#ff9418"], "sha": ["#7fd4ff", "#2f7dff"], "bajie": ["#ffd0a8", "#ff7a5a"], "dragon": ["#c8f6ff", "#3fb8ff"], "water": ["#c8f6ff", "#3fb8ff"], "fan": ["#c9ffd8", "#3fe09a"], "wind": ["#c9ffd8", "#3fe09a"], "bull": ["#ffb05a", "#ff3a1a"], "fire": ["#ffc05a", "#ff4a1a"], "bone": ["#e6c8ff", "#9a4aff"], "tower": ["#9ffff0", "#35d6c4"], "minion": ["#fff0d0", "#c0a880"], "orb": ["#fff0d0", "#ffb070"]}
func hit(x: float, y: float, z: float, look: String, big: bool):
	var C: Array = HITC.get(look, ["#ffffff", "#ffffcc"]); var s := 1.7 if big else 1.0; var at := {"x": x, "y": y, "z": z, "c": C, "sh": "star"}
	if look == "minion": at.merge({"n": 3, "k": 1.4, "sp": 4.0, "l": 0.25, "s": 0.2}); burst(at); return
	at.merge({"n": 9 * s, "k": 2.2, "sp": 8 * s, "l": 0.32, "s": 0.3 * s, "g": 6.0}); burst(at); var p := Vector3(x, y, z); spawn(add, p, Vector3.ZERO, 0.14, 1.1 * s, 2.3 * s, col(C[0], 2), 0.9, 3); spawn(add, p, Vector3.ZERO, 0.2, 1.4 * s, 2.6 * s, col(C[1], 0.9), 0.7, 0)
	if big: burst({"x": x, "y": y, "z": z, "n": 10, "c": C, "k": 1.8, "sp": 11.0, "l": 0.4, "s": 0.2, "g": 10.0}); spawn(add, p, Vector3.ZERO, 0.24, 1.0, 5.0, col(C[0], 1.2), 0.5, 0)
func update(dt: float):
	clock += dt; RenderingServer.global_shader_parameter_set("fx_t", clock); shake = maxf(0.0, shake - dt * 1.7)
	for i in range(later.size() - 1, -1, -1):
		later[i][0] -= dt
		if later[i][0] <= 0: var f: Callable = later[i][1]; later.remove_at(i); f.call()
	for i in range(L.size() - 1, -1, -1):
		var e: Array = L[i]; e[3] += dt; if e[3] < 0: continue
		var o = e[0]; var p := minf(1.0, e[3] / e[1])
		if o is MeshInstance3D: o.visible = true; o.set_instance_shader_parameter("q_", Vector4(p, o.get_meta("a", 1.0), o.get_meta("sd", 0.0), 0))
		if e[2] != null: e[2].call(p, o)
		if p >= 1.0:
			if o is MeshInstance3D and o.get_parent() == self: o.remove_meta("a"); free_mesh(o)
			elif o: o.queue_free()
			L.remove_at(i)
	for i in range(playing.size() - 1, -1, -1):
		if playing[i].busy: playing[i].step(dt)
		if not playing[i].busy: playing.remove_at(i)
	if lampT > 0:
		lampT -= dt; lamp.light_energy = lampK * pow(maxf(0.0, lampT) / lampD, 1.5); lamp.visible = lampT > 0
