class_name Opening extends RefCounted
## Before the fight: in from the enemy's gate, past the boss, a close-up on each blow of the drum, then round behind the hero. As startIntro() in src/view.js.
const LEAD := 2.8
static func begin(m: Match):
	var P := m.P
	if m.o.mode == 0: m.hud.say("Practice", "Everything recharges fast. They won’t hit back."); if Keep.B().maps[m.arena.id].gim != "": m.fx.wait(5.0, func(): m.hud.say(Keep.B().maps[m.arena.id].n, Keep.B().maps[m.arena.id].d))
	if m.o.mode == 0 or m.o.get("still"): return
	var foes: Array = m.s.units.filter(func(u): return u.kind == "hero" and u.team != P.team); var L: Array = JSON.parse_string(FileAccess.get_file_as_string("res://data/maps/%s.json" % m.arena.id)).lanes[0].map(func(p): return p.map(func(x): return Hud.num(x))); var n := L.size() - 1; var B = m.s.boss; var b := Vector3(B.x, 2.6, B.z) if B != null else Vector3(0, 2.6, 0)
	var at := func(f: float, side: float, y: float) -> Vector3: var q := clampf((1.0 - f) * n, 0, n); var i := mini(n - 1, int(q)); var k := q - i; var c: Array = L[i]; var d: Array = L[i + 1]; return Vector3(lerpf(c[0], d[0], k) + lerpf(c[2], d[2], k) * side, y, lerpf(c[1], d[1], k) + lerpf(c[3], d[3], k) * side)
	var way: Array = []; var aim: Array = []; var near := [0, 0, 0.12, 0.34, 0.5, 0.34, 0.1, 0, 0]
	for k in 9: way.append(at.call(lerpf(0.15, 0.9, k / 8.0), 2.4 * cos(k * 0.55), [1.8, 4.0, 6.0, 7.0, 7.0, 6.2, 5.2, 4.2, 3.0][k])); aim.append(at.call(maxf(0.0, lerpf(-0.06, 0.7, k / 8.0)), 0.0, [6.4, 5.0, 3.4, 2.4, 2.0, 1.8, 1.6, 1.5, 1.5][k]).lerp(b, near[k] if B != null else 0.0))
	m.intro = {"t": 0.0 if m.fx.calm else -LEAD, "i": -1, "hits": null, "shots": [foes[0], foes[1] if foes.size() > 1 else foes[0], P], "way": way, "aim": aim, "one": foes.size() < 2}
	if not m.fx.calm: m.hud.say(Keep.B().maps[m.arena.id].n, Keep.B().maps[m.arena.id].d)
static func skip(m: Match): if m.intro != null and m.intro.t < -0.05: m.intro.t = -0.01
static func along(L: Array, k: float) -> Vector3: var q := clampf(k, 0, 1) * (L.size() - 1); var i := mini(L.size() - 2, int(q)); return L[i].cubic_interpolate(L[i + 1], L[maxi(0, i - 1)], L[mini(L.size() - 1, i + 2)], q - i)
static func run(m: Match, raw: float):
	var I: Dictionary = m.intro; I.t += raw; var P := m.P; var cam := m.cam; var s := m.get_viewport().get_visible_rect().size; var tall := s.y > s.x
	if I.hits == null and I.t >= 0: I.t = 0.0; I.hits = m.snd.sting(); m.tuneT = m.clock + 3.9
	if I.hits != null:
		var i := -1
		for k in 4: if I.t >= I.hits[k]: i = k
		if i != I.i:
			I.i = i; m.fx.kick(1.1 if i == 3 else 0.5)
			if i < 3: var u: Dictionary = I.shots[i]; m.hud.say(u.D.name, "You" if i == 2 else (u.D.title if i == 1 and I.one else "Enemy")); m.hud.show_card(u, i < 2)
			else:
				m.intro = null; m.land = 0.0 if m.fx.calm else 0.85; m.from_ = [cam.position, cam.quaternion, cam.fov]; m.fx.impact(P.x, P.z, 4.5, P.D.col, "#ffb04a", 1.1, 26); m.fx.pillar(P.x, P.z, 1.6, 12, m.fx.col(P.D.col, 1.8), m.fx.col("#ffb04a", 1.2), 0.9); m.hud.say("Battle!", ""); return
	if I.i < 0:
		var p := clampf(1.0 + I.t / LEAD, 0, 1); var k := lerpf(p, smoothstep(0.0, 1.0, p), 0.7); var a := along(I.way, k); var b := along(I.aim, k); a.y = maxf(a.y, 0.6); cam.fov = (62.0 if tall else 50.0) + 6.0 * sin(p * PI); cam.look_at_from_position(a, b); see(m, a.lerp(b, 0.5) + Vector3(0, 0, 3), 26.0); return
	var u: Dictionary = I.shots[I.i]; var v = m.views.all.get(u.id); if v == null: return
	var p: float = I.t - I.hits[I.i]; var S := sin(u.dir); var K := cos(u.dir); var h: Vector3 = Vector3(u.x, 0, u.z) + Basis(Vector3.UP, u.dir) * v.R.mark(v.f, RigData.HAND.head) * v.base * u.scale; var sd := -0.75 if I.i % 2 else 0.75; var d := (3.7 if tall else 2.9) - p * 1.1; var wide := 2.2 if I.i == 1 and I.one else 1.0; var j := 0.0 if m.fx.calm else maxf(0.0, 0.5 - p * 2.0) * 0.12; cam.fov = 34.0
	cam.look_at_from_position(Vector3(h.x + S * d * wide + K * sd + sin(m.clock * 70.0) * j, h.y - 0.28 + cos(m.clock * 83.0) * j, h.z + K * d * wide - S * sd), h - Vector3(0, 0.05, 0)); cam.rotate_object_local(Vector3.BACK, sd * 0.11); see(m, Vector3(h.x, 0, h.z), 9.5)
static func see(m: Match, at: Vector3, r: float): m.camP = Vector3(at.x, 0, at.z); m.arena.follow(m.camP); Arena.glob("open_at", Vector4(at.x, at.z, r, 1.0)); m.you.visible = false
## from the last close-up up to where the fight is seen from
static func swing(m: Match, dt: float):
	m.land = maxf(0.0, m.land - dt); var k := 1.0 - pow(m.land / 0.85, 2.4); var c := m.cam; var a: Vector3 = m.from_[0]; var b := c.position; var q := Basis(m.from_[1] as Quaternion).orthonormalized().get_rotation_quaternion().slerp(c.quaternion, k); c.position = a.lerp(b, k) + Vector3(0, sin(k * PI) * 1.2, 0); c.quaternion = q; c.fov = lerpf(m.from_[2], c.fov, k)
