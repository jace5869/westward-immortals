class_name Arts extends RefCounted
## The abilities, as they look. Sun Wukong's are brought over from src/fx.js and src/ults/wukong.js; the other seven heroes
## still wear plain stand-ins in their own colours until their scenes are brought over too.
static func play(M: Match, e: Dictionary, u):
	var F := M.fx; var x: float = e.x if e.get("x") != null else (u.x if u != null else 0.0); var z: float = e.z if e.get("z") != null else (u.z if u != null else 0.0); var d: float = e.d if e.get("d") != null else (u.dir if u != null else 0.0); var c := func(h: String, k := 1.0) -> Vector3: return F.col(h, k)
	if M.near(x, z) <= 0: return
	match str(e.n):
		"mark": return
		"pillar": staff(F, x, z, d, e.len + 1.0)
		"hair":
			for i in 22: var a := d + (randf() - 0.5) * 2.6; F.spawn(F.add, Vector3(x, 1.5, z), Vector3(sin(a) * 7, 1 + randf() * 2, cos(a) * 7), 0.5, 0.35, 0.1, F.col("#ffcf6a", 1.8), 1, 3, 3, 3)
			for k in range(-1, 2): var s := d + k * 1.5; var X := x + sin(s) * 1.8; var Z := z + cos(s) * 1.8; F.burst({"x": X, "z": Z, "y": 0.8, "n": 16, "c": ["#fff6e0", "#ffe0a0"], "nor": 1, "sh": "smoke", "sp": 4.0, "l": 0.6, "s": 0.9, "grow": 1.8, "a": 0.8}); F.ring(X, Z, 1.6, F.col("#ffe9a0", 1.8), F.col("#ffae3a"), 0.4); F.flash(X, 1, Z, "#ffcf6a", 16)
		"slam": F.impact(x, z, e.r, "#ffd76a", "#ff8a2a", 0.45); F.burst({"x": x, "z": z, "y": 0.4, "n": 24, "c": ["#ffffff", "#ffeec8"], "nor": 1, "sh": "smoke", "sp": 7.0, "up": 0.3, "l": 0.8, "s": 1.1, "grow": 2.0, "a": 0.75})
		"giant": F.pillar(x, z, 1.8, 11, F.col("#fff0b8", 1.8), F.col("#ffae2a", 1.2), 0.9); F.ring(x, z, 5, F.col("#fff0b8", 2.0), F.col("#ff8a1a", 1.2), 0.6); F.burst({"x": x, "z": z, "y": 1.0, "n": 34, "c": ["#ffcf5a", "#ffffff"], "k": 2.2, "sp": 3.0, "vy": 5.0, "l": 0.9, "s": 0.4, "sh": "star"}); F.dust(x, z, 3, 16); F.kick(0.5)
		"seapillar": sea(M, x, z, d)
		_: plain(M, e, u, x, z, d)
## Sea-Splitter: the staff shoots out the length of the lane
static func staff(F: Fx, x: float, z: float, d: float, L: float):
	var g := Node3D.new(); g.position = Vector3(x, 1.35, z); g.rotation.y = d; F.add_child(g)
	var rod := MeshInstance3D.new(); rod.mesh = F.geo("rod", func(): return tinted(F, 0.23, 1.0, Color(0.42, 0.012, 0.012))); var cap := MeshInstance3D.new(); cap.mesh = F.geo("cap", func(): return tinted(F, 0.33, 1.5, Color(1, 0.53, 0.13), -0.75))
	for m in [rod, cap]: m.material_override = iron(F); m.set_instance_shader_parameter("glow", 0.5); g.add_child(m)
	F.run(g, 0.42, func(p, o): var k: float = 1.0 - pow(1.0 - p / 0.22, 3.0) if p < 0.22 else (1.0 if p < 0.62 else 1.0 - pow((p - 0.62) / 0.38, 2.0)); rod.scale = Vector3(1, 1, maxf(0.01, L * k)); cap.position.z = L * k; var s: float = 1.0 - (p - 0.62) * 1.6 if p > 0.62 else 1.0; o.scale = Vector3(s, s, 1))
	var S := sin(d); var K := cos(d); F.wait(0.09, func(): F.impact(x + S * L, z + K * L, 2, "#ffcf5a", "#ff7a1a", 0.45, 8)); F.beam(x, z, d, 3, L, F.col("#ffd76a", 2), F.col("#ff6a1a", 1.2))
	for i in range(1, 7): var a := x + S * i * L / 7; var q := z + K * i * L / 7; F.burst({"x": a, "z": q, "y": 1.3, "n": 5, "c": ["#ffd76a", "#ffffff"], "k": 2.0, "sp": 6.0, "l": 0.35, "s": 0.25, "sh": "star"}); F.dust(a, q, 0.6, 3)
	F.flash(x + S * L, 1.5, z + K * L, "#ffb84a", 60)
static func iron(F: Fx) -> ShaderMaterial:
	if not F.mats.has("iron"): var m := ShaderMaterial.new(); m.shader = load("res://shaders/iron.gdshader"); F.mats["iron"] = m
	return F.mats["iron"]
static func tinted(F: Fx, r: float, l: float, c: Color, z0 := 0.0) -> Mesh: # a round bar along +z
	var g := F.grid(14, 1, func(u, v): return Vector3(cos(u * TAU) * r, sin(u * TAU) * r, z0 + v * l)); var A := g.surface_get_arrays(0); var C := PackedColorArray(); C.resize(A[Mesh.ARRAY_VERTEX].size()); C.fill(c); A[Mesh.ARRAY_COLOR] = C; var m := ArrayMesh.new(); m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A); return m
## The Pillar That Pinned the Sea: a needle to the clouds, thicker, thicker; then it falls down the whole lane
static func sea(M: Match, x: float, z: float, d: float):
	var F := M.fx; var g := Node3D.new(); g.position = Vector3(x, 0, z); g.rotation.y = d; F.add_child(g); var P := Node3D.new(); P.position = Vector3(0, 0, 2.6); g.add_child(P); var rod := MeshInstance3D.new(); rod.mesh = load("res://models/rod.res"); rod.material_override = iron(F); P.add_child(rod); var S := sin(d); var K := cos(d)
	F.run(g, 1.75, func(p, _o):
		var t: float = p * 1.75; var w: float = lerpf(0.08, 1.0, smoothstep(0.05, 0.12, t) * 0.34 + smoothstep(0.13, 0.2, t) * 0.33 + smoothstep(0.21, 0.28, t) * 0.33) * 1.3; var back := clampf((t - 1.25) / 0.4, 0, 1); w *= 1.0 - back * back; var h: float = smoothstep(0.0, 0.1, t); var fall := pow(clampf((t - 0.44) / 0.18, 0, 1), 2.6)
		rod.scale = Vector3(maxf(w, 0.01), maxf(h * (1.0 - back * back), 0.01), maxf(w, 0.01)); P.rotation.x = fall * PI / 2.0; P.position.y = fall * 0.78 * w; rod.set_instance_shader_parameter("glow", 0.25 + 1.6 * exp(-maxf(0.0, t - 0.62) * 3.0) * (1.0 if t > 0.62 else 0.0)))
	F.ring(x + S * 2.6, z + K * 2.6, 4.5, F.col("#fff0b8", 2.0), F.col("#4fd8ff", 1.2), 0.5); F.pillar(x + S * 2.6, z + K * 2.6, 2.4, 22, F.col("#dff6ff", 1.5), F.col("#2f9bff", 1.0), 0.6, "water_n", 1.0); F.dust(x + S * 2.6, z + K * 2.6, 2.6, 14); F.kick(0.3)
	F.wait(0.62, func():
		F.kick(1.2); F.flash(x + S * 13, 2.5, z + K * 13, "#ffb84a", 120, 0.6, 22.0)
		for i in 9:
			var l := 3.5 + i * 2.45; var X := x + S * l; var Z := z + K * l; F.decal("crack_n", X, Z, 3.4, F.col("#ffb84a", 2.4), F.col("#ff4a0a", 1.6), 3.6, i * 0.012, 0.045); F.dust(X, Z, 3.0, 7)
			for s in [-1, 1]: F.burst({"x": X + K * s * 1.6, "z": Z - S * s * 1.6, "y": 0.3, "n": 7, "c": ["#e8fbff", "#9fdcf0"], "nor": 1, "sh": "smoke", "dir": d + s * 1.5, "half": 0.7, "sp": 11.0, "up": 0.8, "l": 0.9, "s": 1.1, "grow": 2.2, "a": 0.7, "g": 7.0})
			F.debris(X, Z, 5, 9); F.burst({"x": X, "z": Z, "y": 0.5, "n": 6, "c": ["#ffd76a", "#ffffff"], "k": 2.4, "sp": 12.0, "up": 1.0, "l": 0.8, "s": 0.35, "sh": "star", "g": 9.0})
		F.beam(x + S * 2, z + K * 2, d, 5.5, 22, F.col("#ffe9a0", 2.2), F.col("#ff7a1a", 1.4), 0.6)
		for i in 5: var l := 2.9 + i * 5.2; F.ring(x + S * l, z + K * l, 6.5, F.col("#fff0b8", 2.0), F.col("#ffae2a", 1.2), 0.6, i * 0.04))
## stand-in: honest shapes in the hero's own colour, where and as large as the real thing
static func plain(M: Match, e: Dictionary, u, x: float, z: float, d: float):
	var F := M.fx; var h: String = u.D.col if u != null and u.get("D") else "#ffe0a0"; var a := F.col(h, 2.0); var b := F.col(h, 0.9); var w := F.col("#ffffff", 1.6)
	if e.get("len") != null: F.beam(x, z, d, 2.6, e.len, a, b, 0.5); F.wait(0.08, func(): F.impact(x + sin(d) * e.len, z + cos(d) * e.len, 2.0, h, h, 0.25, 6))
	elif e.get("r") != null:
		var r: float = e.r; F.ring(x, z, r * 1.15, w, a, 0.5); F.decal("rune", x, z, r, a, b, 0.9); F.pillar(x, z, r * 0.6, 4.5, a, b, 0.6, "swirl", 1.1); F.burst({"x": x, "z": z, "y": 0.4, "r": r * 0.5, "n": 26, "c": [h, "#ffffff"], "k": 2.0, "sp": 7.0, "up": 0.9, "l": 0.6, "s": 0.35, "sh": "star", "g": 6.0}); F.flash(x, 1.5, z, h, 40); if r > 4: F.impact(x, z, minf(r, 6.0) * 0.8, h, h, 0.5 * M.near(x, z), 16)
	else: F.ring(x, z, 2.2, a, b, 0.4); F.slash(x, 0.9, z, d, 0.7, 3.2, 1.2, a, b, 0.32); F.burst({"x": x, "z": z, "y": 1.0, "n": 14, "c": [h, "#ffffff"], "k": 2.0, "sp": 5.0, "l": 0.5, "s": 0.35, "sh": "star"})
