class_name Views extends Node3D
## Everyone on the field, as they look. The rules (game/rules.gd) say where they are and what they do; this picks the picture.
static var data := {}; static var lod := "mid" ## how fine the heroes are in battle: mid, or lite when the picture is set to Fast
static func rig(id: String) -> RigData:
	if not data.has(id): data[id] = load("res://models/%s.res" % id)
	return data[id]
static func ang(a: float, b: float) -> float: return wrapf(a - b, -PI, PI)
static func lin(c: String) -> Color: return Color(c).srgb_to_linear()
var fx: Fx; var all := {}; var troops := {}; var map := "terrace"; var player: Dictionary; var cam_at := Vector3.ZERO
var mats := {}
func skin(id: String) -> ShaderMaterial:
	if mats.has(id): return mats[id]
	var R := rig(id)
	if R.look: mats[id] = R.look; return R.look
	var m := ShaderMaterial.new(); var beast := R.style == "boss" or id == "skel"
	m.shader = load("res://shaders/beast.gdshader" if beast else "res://shaders/hero.gdshader"); m.set_shader_parameter("pose_t", R.pose)
	if beast: 
		if ResourceLoader.exists("res://models/%s_paint.png" % id): m.set_shader_parameter("paint", load("res://models/%s_paint.png" % id)); m.set_shader_parameter("paint_k", 2.2 if id == "boss_palace" else 1.0)
	else: m.set_shader_parameter("damask", load("res://models/damask.png")); m.set_shader_parameter("orm_t", load("res://models/orm.png"))
	mats[id] = m; return m
func shade(id: String) -> ShaderMaterial:
	var k := "dark_" + id
	if not mats.has(k): var m := ShaderMaterial.new(); m.shader = load("res://shaders/dark.gdshader"); m.set_shader_parameter("pose_t", rig(id).pose); mats[k] = m
	return mats[k]

## what a fighter is doing, as a movement and how far through it: [name, 0..1 or seconds, loops]
static func doing(u: Dictionary, R: RigData, mv: float) -> Array:
	var st: Dictionary = u.st; var h = u.get("dash")
	if st.air > 0: return ["air", 0.0, true]
	if st.stun > 0 and R.clips.has("stun"): return ["stun", 0.0, true]
	if h != null and not h.get("soft"):
		var p: float = clampf(h.t / h.dur, 0, 1); var hh = h.get("h"); var H: float = hh if hh != null else 0.0
		return ["belly" if H > 8 else ("leap" if H > 2 else ("dodge" if h.get("dodge") else "dash")), p, false]
	var a = u.get("act")
	if a != null and a.n != "dodge":
		var n: String = a.n; var c := n + "m" if mv > 0.3 and R.clips.has(n + "m") else n
		if R.clips.has(c): return [c, clampf(a.t / a.d, 0, 1), false]
	return ["run", 0.0, true] if mv > 0.3 else ["idle", 0.0, true]

class One:
	var u: Dictionary; var R: RigData; var m: MeshInstance3D; var d: MeshInstance3D; var x := 0.0; var z := 0.0; var dir := 0.0; var clip := ""; var f := 0.0; var was := 0.0; var mix := 0.0; var t := 0.0; var flash := 0.0; var dead := 0.0; var base := 1.2; var hero := false; var seen := true; var tint := 0.0; var y := 0.0; var trails := {}; var trail: MeshInstance3D; var gt := 0.0; var gone := false; var size := 1.0; var parts: Array = []; var worn: Array = []; var age := 0.0; var tall := 0.0; var aura = null; var au := 0.0
	func pose(dt: float, D: Array, rate: float):
		if D[0] != clip: was = f; mix = 1.0 if clip != "" else 0.0; clip = D[0]; t = 0.0 if not D[2] else randf() * 2.0
		var c: Dictionary = R.clips[clip]
		if D[2]: t += dt * rate; f = c.at + fposmod(t / c.d, 1.0) * (c.n - 1)
		else: f = c.at + D[1] * (c.n - 1)
		mix = maxf(0.0, mix - dt / 0.11)
func add_one(u: Dictionary) -> One:
	var o := One.new(); o.u = u; o.x = u.x; o.z = u.z; o.dir = u.dir; var id: String = "boss_" + str(u.boss) if u.kind == "boss" else u.get("hid"); o.R = rig(id); o.hero = u.kind == "hero"; o.base = o.R.base; if u.get("hid") != "skel": pass
	o.m = MeshInstance3D.new(); o.m.mesh = o.R.mesh; o.m.material_override = skin(id); add_child(o.m); var rim := lin("#ffd76a") if u.kind == "pet" else lin("#ff6a4a" if u.team else "#6ff0e0")
	if u.kind == "boss": rim = lin("#dbe8ff")
	o.m.set_instance_shader_parameter("rim", Vector3(rim.r, rim.g, rim.b)); o.m.set_instance_shader_parameter("rim_k", 0.38 if u.kind == "boss" else (0.75 if o.hero else 0.5)); var ti := lin("#b88aff" if u.get("hid") in ["bone", "skel"] else "#ffd76a"); o.m.set_instance_shader_parameter("tint", Vector3(ti.r, ti.g, ti.b)); o.tint = 0.1 if u.get("hid") == "skel" else (0.28 if u.kind == "pet" else 0.0)
	if o.R.dark: o.m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.d = MeshInstance3D.new(); o.d.mesh = o.R.dark; o.d.material_override = shade(id); o.d.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY; o.m.add_child(o.d)
	var lk = u.get("look") if o.hero else (u.owner.get("look") if u.kind == "pet" and u.get("owner") is Dictionary else null)
	if lk != null and Dress.book().looks.has(id): var w: Dictionary = lk.duplicate(); w.big = 1.2; o.worn = Dress.up(o.m, id, w, [], lod); o.tall = Dress.tall(id, w); o.aura = Dress.look_of(id, w).aura # seen from above, what is on the back may be a little larger
	var T := ribbon_of(u, o.R)
	if T.size() == 2:
		for i in 3: o.trails["atk%d" % i] = ribbon(o.R, "atk%d" % i); o.trails["atk%dm" % i] = ribbon(o.R, "atk%dm" % i)
		o.trail = MeshInstance3D.new(); o.trail.material_override = fx.mat("swoosh"); o.trail.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.trail.visible = false; o.m.add_child(o.trail); o.trail.set_instance_shader_parameter("c1", fx.col(T[0], 1.8)); o.trail.set_instance_shader_parameter("c2", fx.col(T[1], 1.3))
	hang(o, id); all[u.id] = o; return o
## a weapon finish leaves its own ribbon, and a cloud won has its own colours
static func ribbon_of(u: Dictionary, R: RigData) -> Array: var w = u.get("look"); return Dress.book().forge[int(w.weapon)].trail if w != null and w.get("weapon") and R.trail.size() == 2 else R.trail
static func cloud_of(u: Dictionary) -> Dictionary: var w = u.get("look"); return Dress.book().clouds[int(w.get("cloud", 0)) if w != null else 0]
## what else hangs on a boss: flames, glowing eyes, a mirror
func hang(o: One, id: String):
	for M in o.R.parts:
		var q := MeshInstance3D.new(); q.mesh = M; q.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.m.add_child(q); o.parts.append(q)
		if M.surface_get_material(0) == null: q.material_override = skin(id)
		for k in ["rim", "rim_k", "tint"]: q.set_instance_shader_parameter(k, o.m.get_instance_shader_parameter(k))
## the ribbon of light a weapon draws in one blow, worked out once from the recorded movement
func ribbon(R: RigData, clip: String) -> Mesh:
	return fx.geo("rib_%s_%s" % [R.id, clip], func():
		var c: Dictionary = R.clips[clip]; var a: float = c.at + 0.18 * (c.n - 1); var b: float = c.at + 0.72 * (c.n - 1); var fists := R.style == "fists"; var hand := 3 if clip.begins_with("atk1") else 2
		var at := func(v: float, k: int) -> Vector3: var i := int(v); var g := v - i; return R.mark(maxf(i - 1, c.at), k).lerp(R.mark(i, k), 1.0).cubic_interpolate(R.mark(mini(i + 1, c.at + c.n - 1), k), R.mark(maxi(i - 1, c.at), k), R.mark(mini(i + 2, c.at + c.n - 1), k), g)
		return fx.grid(30, 1, func(u, v): var w: float = lerpf(a, b, clampf(u, 0, 1)); return at.call(w, hand) + (Vector3(0, 0.22, 0) if v > 0.5 else Vector3(0, -0.2, 0)) if fists else at.call(w, 1 if v > 0.5 else 0)))

## soldiers: hundreds of small decisions, a handful of drawings. One MultiMesh for each kind
class Herd:
	var mm: MultiMesh; var L: Array = []; var R: RigData
const HERD := 36
func herd(id: String) -> Herd:
	if troops.has(id): return troops[id]
	var h := Herd.new(); h.R = rig(id); h.mm = MultiMesh.new(); h.mm.transform_format = MultiMesh.TRANSFORM_3D; h.mm.use_custom_data = true; h.mm.mesh = h.R.mesh; h.mm.instance_count = HERD; h.mm.visible_instance_count = 0; h.mm.custom_aabb = AABB(Vector3(-200, -5, -200), Vector3(400, 20, 400)); var n := MultiMeshInstance3D.new(); n.multimesh = h.mm; var m := ShaderMaterial.new(); m.shader = load("res://shaders/troop.gdshader"); m.set_shader_parameter("pose_t", h.R.pose); var imp := id.begins_with("imp"); m.set_shader_parameter("paint", load("res://models/troop-%s.png" % ("imp" if imp else "monkey"))); var r := lin("#ff6a4a" if imp else "#6ff0e0"); m.set_shader_parameter("rim", Vector3(r.r, r.g, r.b)); r = lin("#ff8a5a" if imp else "#8affea"); m.set_shader_parameter("tint", Vector3(r.r, r.g, r.b)); n.material_override = m; add_child(n); troops[id] = h; return h
static func troop_id(u: Dictionary) -> String: var mt = u.get("mt"); return ("imp" if u.team else "monkey") + ("C" if u.get("big") or mt == "big" else ("B" if mt == "cast" else ""))
func clear():
	for k in all: var o = all[k]; if o.m: o.m.queue_free()
	all.clear()
	for k in troops: troops[k].mm.visible_instance_count = 0; troops[k].L.clear()
func place(u: Dictionary): # a guardian or a pagoda
	var o := One.new(); o.u = u; o.x = u.x; o.z = u.z; var tier = u.get("tier"); var n := Node3D.new(); add_child(n); n.position = Vector3(u.x, 0, u.z); var s: Node3D = load("res://arenas/%s%d_%d.scn" % [u.kind, int(u.team), int(tier) if tier != null else 2]).instantiate(); n.add_child(s); o.m = MeshInstance3D.new(); n.add_child(o.m); o.size = 0.0; o.set_meta("n", n); o.parts = s.find_children("*", "GeometryInstance3D", true, false); all[u.id] = o
func update(units: Array, dt: float, al: float):
	var here := {}
	for u in units:
		here[u.id] = 1; var k: String = u.kind; var o: One = all.get(u.id)
		if o == null:
			if k == "tower" or k == "core": place(u); continue
			if k == "minion":
				o = One.new(); o.u = u; o.x = u.x; o.z = u.z; o.dir = u.dir; o.base = 1.75 if u.get("big") else 1.02; var h := herd(troop_id(u)); o.R = h.R; h.L.append(o); all[u.id] = o
			else: o = add_one(u)
		o.flash = maxf(0.0, o.flash - dt * 2.4)
		if k == "tower" or k == "core": building(o, dt); continue
		var px = u.get("px"); var pz = u.get("pz"); o.x = lerpf(px, u.x, al) if px != null else u.x; o.z = lerpf(pz, u.z, al) if pz != null else u.z; o.dir += ang(u.dir, o.dir) * minf(1.0, dt * (10.0 if k == "boss" else 22.0))
		if u.dead: o.dead += dt
		elif o.dead > 0: o.dead = 0.0; o.clip = ""
		if k == "minion": soldier(o, dt)
		else: fighter(o, dt)
	for id in all.keys():
		if here.has(id): continue
		var o: One = all[id]; if o.u.kind != "minion": 
			if o.m: o.m.queue_free()
			all.erase(id); continue
		o.dead += dt; o.gone = true; soldier(o, dt)
		if o.dead > 1.5: all.erase(id)
	for id in troops:
		var h: Herd = troops[id]; var n := 0; var i := 0
		while i < h.L.size():
			var o: One = h.L[i]
			if o.dead > 1.5: h.L.remove_at(i); continue
			i += 1
			if n >= HERD or not o.seen: continue
			var fall := -minf(1.45, o.dead * 3.4) if o.dead > 0 else 0.0; var B := Basis(Vector3.UP, o.dir) * Basis(Vector3.RIGHT, fall); h.mm.set_instance_transform(n, Transform3D(B.scaled(Vector3.ONE * o.base), Vector3(o.x, 0.1 if o.dead > 0 else o.y, o.z))); h.mm.set_instance_custom_data(n, Color(o.f, o.was, o.mix, minf(o.flash, 0.32) + 2.0 * floorf(clampf((o.dead - 0.55) / 0.9, 0, 1) * 100.0))); n += 1
		h.mm.visible_instance_count = n
func soldier(o: One, dt: float):
	var u := o.u; o.seen = absf(o.x - cam_at.x) < 26 and absf(o.z - cam_at.z) < 24; o.y = u.y
	if not o.seen: return
	if o.dead > 0: o.pose(dt, ["die", minf(1.0, o.dead / 0.8), false], 1.0); return
	var mv: float = u.moving; o.pose(dt, doing(u, o.R, mv), clampf(mv * 1.1 / o.R.clips.run.spd, 0.5, 2.0) if mv > 0.3 else 1.0)
func fighter(o: One, dt: float):
	var u := o.u; var m := o.m; var boss: bool = u.kind == "boss"; var st = u.st; var mv: float = u.moving; var foe: bool = u.team != player.team; o.seen = (u.id == player.id or absf(o.x - cam_at.x) < 30 and absf(o.z - cam_at.z) < 26) and not (st.hide > 0 and (u.get("hid") == "tang" or foe)) and not (u.get("veil") and foe)
	if u.get("dash") != null and u.get("dash").get("under"): o.seen = false
	var S: float = o.base * u.scale; var B := Basis(Vector3.UP, o.dir); var P := Vector3(o.x, u.y, o.z); o.y = u.y; var dis := 0.0
	if o.dead > 0:
		if boss: o.pose(dt, ["die", minf(1.0, o.dead / 2.4), false], 1.0); o.seen = o.seen and o.dead < 2.6
		else: B = B * Basis(Vector3.RIGHT, -minf(1.45, o.dead * 3.4)); P.y = 0.1; dis = clampf((o.dead - 0.55) / 0.9, 0, 1); o.seen = o.seen and o.dead < 1.5; o.pose(dt, ["stun", 0.0, true], 1.0)
	else:
		if boss:
			var a = u.get("act"); mv = u.get("mv") if u.get("mv") != null else 0.0; o.pose(dt, [a.n, clampf(a.t / a.d, 0, 1), false] if a != null and o.R.clips.has(a.n) else (["run", 0.0, true] if mv > 0.3 else ["idle", 0.0, true]), mv / o.R.clips.run.spd if mv > 0.3 else 1.0)
		else: o.pose(dt, doing(u, o.R, mv), clampf(mv / o.R.clips.run.spd, 0.5, 2.2) if mv > 0.3 else 1.0)
		var h = u.get("dash")
		if h != null and h.get("roll"): var a: float = h.t / h.dur * roundf(h.dur / 0.42) * TAU; B = B * Basis(Vector3.RIGHT, a); P += Vector3(-sin(o.dir) * S * sin(a), S - S * cos(a), -cos(o.dir) * S * sin(a))
	m.visible = o.seen
	if not o.seen: return
	m.transform = Transform3D(B.scaled(Vector3.ONE * S), P); var v := Vector4(o.f, o.was, o.mix, 0); m.set_instance_shader_parameter("pose", v); if o.d: o.d.set_instance_shader_parameter("pose", v)
	var w := Vector4(minf(o.flash, 0.24 if boss else 0.32), dis, 0.72 if u.get("ghostT") != null and u.get("ghostT") > 0 else o.tint, 0); m.set_instance_shader_parameter("state", w)
	for q in o.parts: q.set_instance_shader_parameter("pose", v); q.set_instance_shader_parameter("state", w)
	if o.worn.size() > 0: o.age += dt; Dress.live(o.worn, o.age, mv); Dress.both(o.worn, v, w)
	if o.aura != null and o.seen and not u.dead: o.au = Dress.aura(fx, o.aura, o.au, o.x, o.y, o.z, dt, 0.6)
	if o.trail:
		var a = u.get("act"); var on: bool = o.dead <= 0 and a != null and o.trails.has(o.clip); var p: float = a.t / a.d if on else 0.0; on = on and p > 0.18 and p < 0.95; o.trail.visible = on
		if on: o.trail.mesh = o.trails[o.clip]; o.trail.set_instance_shader_parameter("q_", Vector4((p - 0.18) / 0.54, 1.0 - clampf((p - 0.72) / 0.23, 0, 1), 0, 0))
	if o.dead <= 0 and u.get("dash") != null: flourish(o, u, u.get("dash"), dt)
func flourish(o: One, u: Dictionary, h: Dictionary, dt: float):
	o.gt -= dt
	if o.gt > 0: return
	o.gt = 0.045; var c: String = u.D.col if u.get("D") else "#ffd76a"; fx.burst({"x": o.x, "z": o.z, "y": 0.5 + u.y, "h": 1.0, "n": 3, "c": [c, "#ffffff"], "k": 1.6, "sp": 1.5, "l": 0.4, "s": 0.35, "sh": "star"})
	if h.get("cloud"): fx.burst({"x": o.x, "z": o.z, "y": maxf(0.1, u.y - 0.5), "n": 3, "c": cloud_of(u).c, "nor": 1, "sh": "smoke", "sp": 1.6, "l": 0.5, "s": 1.0, "grow": 1.5, "a": 0.6})
	if h.get("dust") or h.get("fire"): fx.dust(o.x, o.z, 1, 4); fx.debris(o.x, o.z, 2, 3)
	if h.get("water"): fx.burst({"x": o.x, "z": o.z, "y": 0.5, "n": 9, "c": ["#dff6ff", "#4fb8ff"], "k": 1.4, "sp": 6.0, "up": 0.8, "l": 0.6, "s": 0.5, "g": 11.0})
## a guardian or a pagoda: glows when struck, sinks when it falls, and thins out while it hides the hero
func building(o: One, dt: float):
	var n: Node3D = o.get_meta("n"); var u := o.u
	if u.dead: o.dead += dt; n.position.y = -o.dead * o.dead * 4.0; n.visible = o.dead < 1.6; return
	n.visible = absf(o.x - cam_at.x) < 40 and absf(o.z - cam_at.z) < 40
	if not n.visible: return
	var dx := o.x - cam_at.x; var dz := o.z - cam_at.z; var core: bool = u.kind == "core"; var hides := Vector2(dx, dz).length() < 14.0 if core and u.team == player.team else Vector2(dx, dz - clampf(dz, 0.0, 12.0)).length() < (4.4 if core else 2.2)
	o.mix = clampf(o.mix + (4.5 if hides else -2.5) * dt, 0.0, 1.0)
	for m in o.parts: m.set_instance_shader_parameter("lost", smoothstep(0.0, 1.0, o.mix)); m.set_instance_shader_parameter("flash", minf(o.flash, 0.3))
