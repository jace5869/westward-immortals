class_name Arena extends Node3D
## One arena: its scenery, its light, and the shared values every shader reads.
const PI4 := 1.0 / PI
var id := ""; var L := {}; var sun: DirectionalLight3D; var scene: Node; var bright := 1.0; var env: WorldEnvironment
static func glob(k: String, v): RenderingServer.global_shader_parameter_set(k, v)
static func v3(a) -> Vector3: return Vector3(a[0], a[1], a[2])
static func v4(a, i := 0) -> Vector4: return Vector4(a[i], a[i + 1], a[i + 2], a[i + 3])
func open(map: String):
	id = map; L = JSON.parse_string(FileAccess.get_file_as_string("res://arenas/%s.json" % map)); scene = load("res://arenas/%s.scn" % map).instantiate(); add_child(scene)
	glob("surf_a", load("res://art/surf_a.png")); glob("surf_n", load("res://art/surf_n.png")); glob("noise_t", load("res://art/noise.res")); glob("lamp_t", load("res://arenas/%s_lamp.res" % map)); glob("far_t", load("res://arenas/%s_far.res" % map)); glob("lamp_box", v4(L.lampBox)); glob("far_s", float(L.far_n))
	var m = L.far_m; glob("far_m", Projection(v4(m, 0), v4(m, 4), v4(m, 8), v4(m, 12))); glob("sun_dir", v3(L.sunD)); glob("sun_col", v3(L.sunC)); glob("hemi_a", v3(L.hemi[0]) * L.hemi[2] * PI4); glob("hemi_b", v3(L.hemi[1]) * L.hemi[2] * PI4); glob("fill_dir", v3(L.fill[2]).normalized()); glob("fill_col", v3(L.fill[0]) * L.fill[1] * PI4)
	for i in 4: glob("hz%d" % i, v4(L.haze, i * 4))
	glob("wind", v4(L.wind)); glob("cover", v4(L.cov)); glob("cover_col", v3(L.covC)); glob("grime", v4(L.gri))
	sun = DirectionalLight3D.new(); sun.light_color = Color(L.sun[0], L.sun[1], L.sun[2]).linear_to_srgb(); bright = L.sun[3] * PI4; sun.light_energy = bright; add_child(sun); sun.look_at_from_position(Vector3.ZERO, -v3(L.sunAt)); sun.shadow_enabled = true; sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; sun.directional_shadow_max_distance = 46.0; sun.shadow_bias = 0.06; sun.shadow_normal_bias = 1.2; sun.shadow_opacity = 0.92
	env = WorldEnvironment.new(); var E := Environment.new(); env.environment = E; E.background_mode = Environment.BG_COLOR; E.background_color = Color(L.haze[0], L.haze[1], L.haze[2]).linear_to_srgb(); E.ambient_light_source = Environment.AMBIENT_SOURCE_DISABLED; E.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED
	E.tonemap_mode = Environment.TONE_MAPPER_REINHARDT; E.tonemap_white = Film.WHITE; E.tonemap_exposure = L.post.ev * L.get("high", 1.0); E.adjustment_enabled = true; E.adjustment_color_correction = Film.table(L); add_child(env)
## how far scenery opens up round the hero; under a great roof all of it does
func dome(x: float, z: float, tall: bool) -> float: var Z = L.look.get("roof"); var k := 0.0 if Z == null else 1.0 - smoothstep(0.0, 1.0, (Vector2(x - Z[0], z - Z[1]).length() - Z[2]) / 4.0); return lerpf(8.5 if tall else 9.5, 30.0, k)
## the ground, for abilities that knead it or break a hole into it
var ground: MeshInstance3D; var whole: ShaderMaterial; var holed: ShaderMaterial
func floor_mat() -> Material:
	if ground == null:
		for n in scene.find_children("*", "MeshInstance3D", true, false):
			var m = n.material_override if n.material_override else (n.mesh.surface_get_material(0) if n.mesh else null)
			if m is ShaderMaterial and (str(n.name).begins_with("ground") or "_gnd" in m.shader.resource_path or "_palg" in m.shader.resource_path): ground = n; whole = m; break
	return whole
## the same ground with a round hole in it: a program of its own, so that the whole ground stays as quick as it was
func ready_hole():
	if holed != null or floor_mat() == null: return
	holed = whole.duplicate(); var S := Shader.new(); var c := whole.shader.code.replace("\"../common", "\"res://shaders/common").replace("\"common", "\"res://shaders/common"); var i := c.find("void fragment()"); var j := c.find("{", i)
	S.code = c.left(i) + "uniform vec3 hole = vec3(0.0);\n" + c.substr(i, j - i + 1) + " { vec2 hq = (INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xz - hole.xy; if (dot(hq, hq) < hole.z * hole.z) { discard; } }" + c.substr(j + 1); holed.shader = S
func paving() -> String: var g: Dictionary = L.look.get("ground", {}); return g.get("roadTint", g.get("tint", "#7a6a50"))
func cut(x: float, z: float, r: float):
	ready_hole(); if holed: holed.set_shader_parameter("hole", Vector3(x, z, r)); ground.material_override = holed
func mend(): if ground and holed: ground.material_override = whole
## an ultimate may redden and darken the whole place while it lasts
var felt := Vector3.ZERO
func mood(m: Vector3):
	if m.is_equal_approx(felt): return
	felt = m; var k := m.x; var d := m.y; var f := m.z; var lin := func(c: String) -> Vector3: var h := Color(c).srgb_to_linear(); return Vector3(h.r, h.g, h.b)
	var s := Vector3(L.sun[0], L.sun[1], L.sun[2]).lerp(lin.call("#ff5a24"), k * 0.55); sun.light_color = Color(s.x, s.y, s.z).linear_to_srgb(); sun.light_energy = bright * (1.0 - 0.42 * k - 0.3 * d * (1.0 - k)) * (1.0 - f)
	glob("sun_col", v3(L.sunC).lerp(lin.call("#ff5a24") * v3(L.sunC).length() * 0.5, k * 0.5) * (1.0 - f)); var h: float = L.hemi[2] * PI4 * (1.0 - 0.25 * d) * (1.0 - 0.85 * f); glob("hemi_a", v3(L.hemi[0]).lerp(lin.call("#c2472c"), k * 0.7) * h); glob("hemi_b", v3(L.hemi[1]).lerp(lin.call("#ff3a08"), k * 0.55) * h)
	env.environment.tonemap_exposure = L.post.ev * L.get("high", 1.0) * (1.0 - (0.24 * d + 0.29 * k) * 0.85)
## the moving shadows only cover what the camera looks at
func follow(at: Vector3): sun.position = at.snapped(Vector3(0.5, 0.5, 0.5))
