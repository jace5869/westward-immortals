class_name Hud extends Control
signal pause
## Everything flat: bars, numbers, the small map, buttons, the stick, and the controller. gather() copies what it needs while the rules
## stand still; _draw() only paints the copy, because by then the next step is already running on another thread.
var M: Match; var q := 1.0; var W := 0.0; var H := 0.0; var F5: Font; var F7: Font; var F8: Font; var FT: Font
var bars: Array = []; var nums: Array = []; var texts: Array = []; var feeds: Array = []; var mates: Array = []; var dots: Array = []; var ab: Array = []; var boon = null; var said := ["", "", 9.0]; var hurt := 0.0; var red := 0.0; var top := {}; var bossB = null; var goal := {}; var fps := {"t": 0.0, "n": 0, "v": 0.0, "low": 0.0, "L": []}; var mine := {}; var full := Vector2.ZERO; var curtain := 0.0; var res := 1.0; var numbers := false; var pins: Array = []; var coach := 9; var far := 0.0; var did := 0; var still := true
var btn: Array = []; var press_ := {}; var stick0 := Vector2.ZERO; var stick1 := Vector2.ZERO; var stickId := -1; var touch := true; var pad := false; var pad_aim := Vector2.ZERO; var mini: ImageTexture; var box := Rect2(); var shown := {}
const TEAL := Color("#35d6c4"); const FOE := Color("#ff4a3d"); const GOLD := Color("#ffcf6b"); const INK := Color("#1a0506"); const WINE := Color("#2b0709")
func _ready():
	mouse_filter = MOUSE_FILTER_IGNORE; F5 = load("res://fonts/alegreya-500.woff2"); F7 = load("res://fonts/alegreya-700.woff2"); F8 = load("res://fonts/alegreya-800.woff2"); FT = load("res://fonts/yuji.woff2"); touch = DisplayServer.is_touchscreen_available() or OS.has_feature("mobile")
func say(a: String, b := ""): said = [a, b, 0.0]
func feed(t: String, good: bool): feeds.push_front([t, good, 0.0]); if feeds.size() > 3: feeds.resize(3)
func text(x: float, y: float, z: float, s: String, c: String, k := 1.0, to = null): texts.append({"p": Vector3(x, y, z), "s": s, "c": Color(c), "k": k, "t": 0.0, "to": to, "at": null})
func number(e: Dictionary, own: bool, me: bool, heal := false):
	var ult: bool = own and not heal and e.get("ult", 0) > 0
	for n in nums:
		if n.to == e.to and n.heal == heal and n.me == me and (n.t < 0.12 or ult and n.get("ult") and n.t < 0.45): n.n += e.n; n.t = minf(n.t, 0.1); return
	var c := Color("#8dff9a") if heal else (Color("#ff6a5a") if me else (Color("#ffe25a") if ult else (Color("#ffd23f") if e.get("crit") else (Color("#cf9bff" if e.get("dot") == 2 else "#ffb070") if e.get("dot") else Color("#fff6e0")))))
	nums.append({"to": e.to, "p": Vector3(e.x, 1.5, e.z), "n": e.n, "t": 0.0, "heal": heal, "me": me, "crit": (true if e.get("crit") else false), "c": c, "small": false, "ult": ult, "at": null})
func scr(p: Vector3): return null if M.cam.is_position_behind(p) else M.cam.unproject_position(p) - position
func gather(m: Match, dt: float, offer):
	curtain = maxf(0.0, curtain - dt * 1.1)
	full = get_viewport_rect().size; var r := Look.safe(full) # keep clear of the camera hole and round corners
	if position != r.position or size != r.size: position = r.position; size = r.size
	M = m; W = size.x; H = size.y; q = minf(W, H) / 400.0; var s = M.s; var P: Dictionary = M.P; bars.clear(); dots.clear(); mates.clear(); red = maxf(0, red - dt * 1.6); hurt = maxf(0, hurt - dt * 2); said[2] += dt
	fps.t += dt; fps.n += 1; fps.L.append(dt)
	if fps.t >= 1.0: fps.L.sort(); fps.v = fps.n / fps.t; fps.low = 1.0 / fps.L[int(fps.L.size() * 0.98) - 1 if fps.L.size() > 2 else 0]; fps.t = 0.0; fps.n = 0; fps.L.clear(); suit()
	for u in s.units:
		if u.dead or u.kind == "pet" and u.team == P.team: continue
		var str_: bool = u.kind == "tower" or u.kind == "core"; var big: bool = u.kind == "hero" or u.kind == "boss"; var foe: bool = u.team != P.team
		if u.get("veil") and foe: continue
		if u.kind != "pet": dots.append([u.x, u.z, str_, big, u.id == P.id, TEAL if not foe else (GOLD if u.team > 1 else FOE), u.dir, u.get("sleep")])
		if u.get("sleep") or u.st.hide > 0 or u.kind == "minion" and u.hp > u.max * 0.995 or M.near(u.x, u.z) <= 0.02: continue
		var v = M.views.all.get(u.id); if v == null: continue
		var top_: float = 2.55 * u.scale + u.y if u.kind in ["hero", "pet"] else (2.5 if u.get("big") else 1.55) if u.kind == "minion" else (5.2 if u.kind != "core" else 9.5); if u.kind == "tower": top_ = 5.2
		if u.kind == "hero" and M.views.all.has(u.id): top_ += M.views.all[u.id].tall * u.scale
		var at = scr(Vector3(v.x, top_, v.z)); if at == null or at.x < -60 or at.x > W + 60 or at.y < -20 or at.y > H + 20: continue
		var tot: float = maxf(u.max, u.hp + u.sh); var ghost: float = maxf(u.hp, shown.get(u.id, u.hp) - u.max * dt * 0.5); shown[u.id] = ghost; bars.append({"rot": int(u.get("rotN")) if u.get("rotN") != null else 0, "p": at, "w": (130.0 if u.kind == "boss" else (74.0 if big else (96.0 if str_ else (44.0 if u.get("big") or u.kind == "pet" else 28.0)))) * q, "h": (9.0 if big else (8.0 if str_ else 4.0)) * q, "a": u.hp / tot, "g": ghost / tot, "s": minf(1.0, (u.hp + u.sh) / tot), "c": Color("#7dff7a") if u.id == P.id else (Color("#ffb84a") if u.team > 1 else (FOE if foe else TEAL)), "n": (u.name if u.kind == "boss" else u.D.name) if big and u.id != P.id else "", "l": int(u.lvl) if u.kind == "hero" else 0, "ward": str_ and not s.attackable(u), "seg": u.max / tot if big else 0.0, "max": tot, "foe": foe, "k": 0 if u.kind == "minion" else 1})
	for u in s.units: if u.kind == "hero" and u.team == P.team and u.id != P.id: mates.append([u.D.name.get_slice(" ", u.D.name.get_slice_count(" ") - 1), int(u.lvl), u.hp / u.max, u.dead, ceili(u.respawn) if u.dead else 0, Color(M.snd.names.gold[u.get("hid")])])
	for L in [nums, texts]:
		for i in range(L.size() - 1, -1, -1):
			var n: Dictionary = L[i]; n.t += dt; if n.t > 0.95: L.remove_at(i); continue
			var v = M.views.all.get(n.to) if n.to != null else null
			if v != null: n.p.x = v.x; n.p.z = v.z
			if v != null and n.has("small"): var vu = v.get("u"); n.small = vu != null and vu.get("kind") == "minion"
			n.at = scr(n.p)
	for i in range(feeds.size() - 1, -1, -1): feeds[i][2] += dt; if feeds[i][2] > 5: feeds.remove_at(i)
	if not cutin.is_empty() and not frozen: cutin.t += dt
	if not cutin.is_empty() and cutin.t > 1.3: cutin = {}
	if not alarm.is_empty() and not frozen: alarm.t += dt
	if not alarm.is_empty() and alarm.t > 1.9: alarm = {}
	if not tally.is_empty(): tally.t += dt; tally.pop += dt
	if not tally.is_empty() and (tally.t - tally.last > 2.6 or tally.t > 12.0): tally = {}
	var can: bool = P.lvl >= 4 and P.cds[3] <= 0.05 and not P.get("dead", false)
	if can and not u_ready and s.t > 2.0: M.snd.play("ready"); text(P.x, 3.3, P.z, "Ultimate ready", "#ffe25a", 1.05, P.id)
	u_ready = can
	for i in 4:
		if cd_was[i] > 0.05 and P.cds[i] <= 0.05: woke[i] = 0.0
		woke[i] += dt; cd_was[i] = P.cds[i]
	ab.clear(); for i in 4: var a: Dictionary = P.D.ab[i]; var cd: float = P.cds[i]; var why = s.canCast(P, float(i)); ab.append([a.s if a.get("s") else M.snd.names.short[P.hid][i], cd, cd / maxf(0.01, a.cd / (1.0 + P.cdB) if i == 3 else a.cd), not why, i == 3 and P.lvl < 4])
	mine = {"hp": P.hp, "max": P.max, "sh": P.sh, "res": P.res, "lvl": int(P.lvl), "dead": P.dead, "re": ceili(P.respawn) if P.dead else 0, "dcd": P.dodgeCd if P.get("dodgeCd") else 0.0, "col": Color(M.snd.names.gold[P.hid]), "res_n": str(P.D.res)}; top = {"k": [int(s.kills[0]), int(s.kills[1])], "t": s.t}
	boon = [] if offer == null else offer.map(func(b): return [b.n, b.d]); var B = s.boss; bossB = null if B == null or B.dead or B.get("sleep") or M.dist(B, P) > 24 else [B.name, B.hp / B.max, B.team]
	var t = null; for u in s.units: if (u.kind == "tower" or u.kind == "core") and not u.dead and u.team != P.team and s.attackable(u) and (t == null or M.dist(u, P) < M.dist(t, P)): t = u
	still = not M.ready_ or M.intro != null; goal = advise(P, t); if goal.has("x"): goal.p = Vector2(goal.x, goal.z); goal.d = Vector2(goal.x - P.x, goal.z - P.z).length(); goal.at = scr(Vector3(goal.x, goal.y, goal.z))
	marks(P)
	if mini == null: chart()
	layout(); hands(); queue_redraw()
## a phone that cannot keep up draws the field a little coarser; words and buttons stay sharp. Once it keeps up again the field
## sharpens step by step: one slow moment used to leave the picture soft for the rest of the evening. A step that proved too much is
## left alone for a while, and longer each time it fails.
func suit():
	if s_age < 3: s_age += 1; return
	if M.paused or not M.ready_ or M.intro != null: return
	var r := suited(res, s_top, fps.v, s_calm, s_wait)
	s_calm = r[1]; s_wait = r[2]
	if r[0] != res: res = r[0]; get_viewport().scaling_3d_scale = res; s_age = 1
## sharpness now, the most it may be, frames a second, seconds of smooth play so far, [seconds to stay off the step above, how long
## to stay off it after the next failure, 1 if the last change was a step up] -> [sharpness, smooth, the same three]
static func suited(now: float, top: float, f: float, calm: float, wait: Array) -> Array:
	var cool: float = maxf(0.0, wait[0] - 1.0); var back: float = wait[1]; var up: float = wait[2]
	if up > 0.0 and calm >= 20.0: up = 0.0; back = 30.0 # the step up held
	if f < 50.0 and now > 0.5:
		if up > 0.0: return [maxf(0.5, now - 0.1), 0.0, [back, minf(600.0, back * 2.0), 0.0]] # the step up was too much
		return [maxf(0.5, now - 0.1), 0.0, [maxf(cool, 20.0), back, 0.0]]
	if f < 57.0: return [now, 0.0, [cool, back, up]]
	if now > top - 0.01: return [now, calm + 1.0, [cool, back, up]]
	if calm + 1.0 >= 6.0 and cool <= 0.0: return [minf(top, now + 0.1), 0.0, [cool, back, 1.0]]
	return [now, calm + 1.0, [cool, back, up]]
## The posters (art/poster, painted for the game by Codex) and what is said with them. cutin = your ultimate, alarm = a foe's near you,
## tally = what your ultimate has done so far. FACE = how far down each picture the eyes are.
var art := {}; var cutin := {}; var alarm := {}; var tally := {}; var u_ready := false; var frozen := false ## frozen: a test holds the pictures still to photograph them
const FACE := {"wukong": 0.35, "tang": 0.29, "sha": 0.28, "bajie": 0.37, "dragon": 0.3, "fan": 0.29, "bull": 0.31, "bone": 0.34}
func poster(hid: String) -> Texture2D:
	if not art.has(hid): var p := "res://art/poster/%s.jpg" % hid; art[hid] = load(p) if ResourceLoader.exists(p) else null
	return art[hid]
func cut(u: Dictionary):
	cutin = {"hid": u.hid, "name": str(u.D.ab[3].n), "who": str(u.D.name), "col": Color(str(u.D.col)), "t": 0.0}
	tally = {"n": 0.0, "t": 0.0, "last": 0.0, "name": str(u.D.ab[3].n), "pop": 9.0}
func warn(u: Dictionary): alarm = {"hid": u.hid, "name": str(u.D.ab[3].n), "who": str(u.D.name), "t": 0.0}
func ult_hit(n: float):
	if not tally.is_empty(): tally.n += n; tally.last = tally.t; tally.pop = 0.0
var woke: Array = [9.0, 9.0, 9.0, 9.0]; var cd_was: Array = [0.0, 0.0, 0.0, 0.0] ## seconds since each ability came back, for the flash on its button
var s_age := 0; var s_top := 1.0; var s_calm := 0.0; var s_wait: Array = [0.0, 30.0, 0.0]
## one line that says what to do now, as advise() in src/hud.js
func advise(P: Dictionary, T) -> Dictionary:
	var s = M.s; if still or s.over != null or P.dead or boon.size() > 0: return {}
	var near := 99.0; for e in s.units: if e.kind == "hero" and not e.dead and e.team != P.team: near = minf(near, M.dist(e, P))
	var B = s.boss; var up = null
	for p in s.peaches: if p.up and (up == null or M.dist(p, P) < M.dist(up, P)): up = p
	if P.hp < P.max * 0.3 and near < 24: return {"s": "Badly hurt: take the peach", "x": up.x, "z": up.z, "y": 1.6, "hot": 1} if up != null and M.dist(up, P) < 24 else {"s": "Badly hurt: fall back", "hot": 1}
	siege = null
	for u in s.structs:
		if u.team != P.team or u.dead or s.t - (u.dmgT if u.get("dmgT") != null else -99.0) > 2.5 or u.hp > u.max * 0.9 or siege != null and siege.hp / siege.max < u.hp / u.max: continue
		for e in s.units: if e.team == 1 - P.team and not e.dead and (e.kind == "hero" or e.kind == "boss") and M.dist(e, u) < 12: siege = u; break
	if siege != null and (siege.hp < siege.max * 0.5 or siege.kind == "core") and M.dist(siege, P) > 10: return {"s": "Defend your pagoda!" if siege.kind == "core" else "Defend your guardian", "x": siege.x, "z": siege.z, "y": 3.0, "hot": 1}
	var open: Array = s.shrines if s.t >= 20.0 or s.shrines.any(func(q): return q.own < 2) else []
	for q in open:
		if M.dist(q, P) < q.r + 0.3 and q.own != P.team: var k: float = -q.p if P.team else q.p; return {"s": "Contested: drive them off" if q.contest else ("Taking their shrine" if q.own < 2 else "Taking the shrine"), "bar": clampf((1.0 + k) / 2.0 if q.own < 2 else maxf(0.0, k), 0.02, 1.0), "x": q.x, "z": q.z, "y": 2.4}
	if coach < 3 and not M.o.get("auto"): # the first match teaches the three things every hand needs
		if [far > 7, did & 1, did & 2][coach]:
			coach += 1; did &= 2
			if coach == 3: Keep.S.coached = true; Keep.save()
		else: return {"s": (["Slide your left thumb to walk", "Hold Attack to strike", "Tap an ability, or drag it to aim"] if touch else (["Left stick to walk", "Hold X or RT to strike", "LB, RB and Y are your abilities"] if pad else ["WASD to walk", "Hold the left mouse button to strike", "Q, E and R are your abilities"]))[coach]}
	if B != null and not B.dead and not B.get("sleep"):
		var at := {"x": B.x, "z": B.z, "y": 4.4}
		if B.team == P.team: return at.merged({"s": "March with " + B.name})
		if B.team < 2: return at.merged({"s": "Stop " + B.name, "hot": 1 if M.dist(B, P) < 30 else 0})
		if M.dist(B, P) < 17: return at.merged({"s": "Beat %s: it will join you" % B.name})
	if M.o.mode == 0: return {"s": "Practice: everything recharges fast"}
	if B != null and not B.dead and B.get("sleep") and B.get("wakeT") != null and B.wakeT - s.t < 10 and B.wakeT > s.t: return {"s": "%s wakes in %d" % [B.name, ceili(B.wakeT - s.t)], "x": B.x, "z": B.z, "y": 4.4}
	if T == null: return {}
	var d: float = M.dist(T, P); var Q = null
	for q in open: if q.own != P.team and M.dist(q, P) < 24 and (Q == null or M.dist(q, P) < M.dist(Q, P)): Q = q
	if Q != null and near > 14 and d > 15: return {"s": "Take the shrine: harder hits for all", "x": Q.x, "z": Q.z, "y": 2.4}
	var n := 0; for u in s.structs: if u.kind == "tower" and u.team != P.team and not u.dead: n += 1
	var who := "the enemy pagoda" if T.kind == "core" else ("the first guardian" if n > 1 else "the last guardian"); var at := {"x": T.x, "z": T.z, "y": 8.0 if T.kind == "core" else 5.0}
	if d < 15: var mates_: bool = s.units.any(func(m): return not m.dead and m.team == P.team and m.kind in ["minion", "boss"] and M.dist(m, T) < 11); return at.merged({"s": "Strike %s now" % who if mates_ else "Wait for your troops"})
	return at.merged({"s": "March on " + who})
var siege = null
## what matters but is out of sight gets a pin at the edge of the screen
func marks(P: Dictionary):
	pins.clear(); if still or P.dead or boon.size() > 0: return
	var s = M.s; var L: Array = []; var weak: bool = P.hp < P.max * 0.55
	for u in s.units:
		if u.dead or u.team == P.team: continue
		if u.kind == "hero" and not s.unseen(u) and M.dist(u, P) < 20: L.append([u.x, u.z, 1.4, FOE, "foe", 2])
		elif u.kind == "boss" and not u.get("sleep") and (u.team < 2 or M.dist(u, P) < 34): L.append([u.x, u.z, 3.0, FOE if u.team < 2 else GOLD, "boss", 2 if u.team < 2 else 1])
	if siege != null: L.append([siege.x, siege.z, 3.0, TEAL, "help", 3])
	for p in s.peaches: if p.up and M.dist(p, P) < (45 if weak else 18): L.append([p.x, p.z, 1.5, Color("#ff9dbb"), "peach", 1 if weak else 0])
	for q in s.shrines: var lost: bool = q.own == P.team and q.cap == 1 - P.team; if lost or q.own != P.team and s.t > 20 and M.dist(q, P) < 26: L.append([q.x, q.z, 2.4, FOE if lost or q.own < 2 else Color("#ffe9b0"), "shrine", 2 if lost else 0])
	L.sort_custom(func(a, b): return a[5] > b[5]); var por := H > W; var c := Vector2(W / 2, H * 0.47); var T := (200.0 if por else 96.0) * q; var Bt := H - (330.0 if por else 60.0) * q
	for m in L.slice(0, 6):
		var at = scr(Vector3(m[0], m[2], m[1])); if at != null and at.x > 24 and at.x < W - 24 and at.y > 30 and at.y < H - 20: continue
		var v := Vector2(m[0] - M.camP.x, m[1] - M.camP.z).normalized(); var k := minf((W / 2 - 26 * q) / maxf(0.001, absf(v.x)), (Bt - c.y if v.y > 0 else c.y - T) / maxf(0.001, absf(v.y))); var p := c + v * k
		if touch and not por and p.x > W - 250 * q and p.y > H - 250 * q: p.y = H - 262 * q
		for o in pins: if o[0].distance_to(p) < 30 * q: p.y -= 32 * q
		pins.append([p, v, m[3], m[4]])
func pin(m: Array):
	var p: Vector2 = m[0]; var v: Vector2 = m[1]; var c: Color = m[2]; var r := 7.0 * q; draw_circle(p, 14 * q, Color(WINE, 0.85)); draw_arc(p, 14 * q, 0, TAU, 28, c, 1.8 * q, true); var n := v.orthogonal(); draw_colored_polygon(PackedVector2Array([p + v * 23 * q, p + v * 16 * q + n * 6 * q, p + v * 16 * q - n * 6 * q]), c); var P := PackedVector2Array()
	match m[3]:
		"foe": draw_line(p - Vector2(r, r) * 0.75, p + Vector2(r, r) * 0.75, c, 3 * q, true); draw_line(p + Vector2(r, -r) * 0.75, p + Vector2(-r, r) * 0.75, c, 3 * q, true); return
		"peach": draw_circle(p, r * 0.8, c); return
		"help": P = [Vector2(-1, -0.8), Vector2(1, -0.8), Vector2(0.85, 0.2), Vector2(0, 1), Vector2(-0.85, 0.2)]
		"boss": P = [Vector2(-1, -1), Vector2(-0.35, -0.3), Vector2(0.35, -0.3), Vector2(1, -1), Vector2(0.7, 0.5), Vector2(0, 1), Vector2(-0.7, 0.5)]
		_: P = [Vector2(0, -1.15), Vector2(0.8, 0), Vector2(0, 1.15), Vector2(-0.8, 0)]
	for i in P.size(): P[i] = p + P[i] * r
	draw_colored_polygon(P, c)
func chart(): # the small map, from the outline the rules walk on
	var j = JSON.parse_string(FileAccess.get_file_as_string("res://data/maps/%s.json" % M.arena.id)); var P: Array = []
	for r in j.outline:
		if r.size() < 10: continue
		var Q := PackedVector2Array(); for i in range(0, r.size(), 1 if r.size() < 40 else 3): Q.append(Vector2(num(r[i][0]), num(r[i][1])))
		Q.append(Q[0]); P.append(Q)
	var a := Vector2(1e3, 1e3); var b := -a
	for Q in P: for p in Q: a = a.min(p); b = b.max(p)
	box = Rect2(a - Vector2(2, 2), b - a + Vector2(4, 4)); outline = P; var im := Image.create(int(box.size.x * 1.5), int(box.size.y * 1.5), false, Image.FORMAT_RGBA8)
	for y in im.get_height(): for x in im.get_width(): var w := box.position + Vector2(x + 0.5, y + 0.5) / 1.5; im.set_pixel(x, y, Color(0.85, 0.725, 0.54, clampf(0.5 - M.s.walkDist(w.x, w.y) * 1.2, 0, 1) * 0.36))
	mini = ImageTexture.create_from_image(im)
var outline: Array = []
static func num(v) -> float: return v.substr(1).hex_decode().decode_double(0) if v is String else float(v)
func layout():
	var L := size.x > size.y; var r := 34.0 * q; var x := W - 20 * q; var y := H - 20 * q; btn = [["atk", Vector2(x - 46 * q, y - 44 * q), 46 * q]]
	if L: btn.append_array([["a0", Vector2(x - 135 * q, y - 32 * q), 32 * q], ["a1", Vector2(x - 132 * q, y - 104 * q), 32 * q], ["a2", Vector2(x - 78 * q, y - 150 * q), 32 * q], ["a3", Vector2(x - 190 * q, y - 172 * q), 36 * q], ["dod", Vector2(x - 8 * q, y - 178 * q), 27 * q]])
	else: btn.append_array([["a0", Vector2(x - 135 * q, y - 34 * q), 32 * q], ["a1", Vector2(x - 128 * q, y - 106 * q), 32 * q], ["a2", Vector2(x - 72 * q, y - 156 * q), 32 * q], ["a3", Vector2(x - 180 * q, y - 178 * q), 36 * q], ["dod", Vector2(x - 6 * q, y - 190 * q), 27 * q]])
# ---- hands: thumb, mouse and keys, controller ----
func _input(e: InputEvent):
	if e is InputEventScreenTouch or e is InputEventScreenDrag or e is InputEventMouseButton: e = e.duplicate(); e.position -= position
	if M == null or not visible or e.device == InputEvent.DEVICE_ID_EMULATION: return # a finger already spoke for itself
	if M.paused or not M.ready_: return
	if M.intro != null:
		if e.is_pressed() and not e is InputEventMouseMotion: Opening.skip(M)
		return
	if e is InputEventScreenTouch and e.pressed or e is InputEventMouseButton and e.pressed: if e.position.distance_to(halt()) < 26 * q: pause.emit(); return
	if e is InputEventScreenTouch:
		touch = true; pad = false
		if e.pressed:
			if tapBoon(e.position): return
			for b in btn: if e.position.distance_to(b[1]) < b[2] * 1.18: press_[e.index] = [b[0], e.position, e.position]; return
			if e.position.x < W * 0.55 and stickId < 0: stickId = e.index; stick0 = e.position; stick1 = e.position
		else:
			if e.index == stickId: stickId = -1
			elif press_.has(e.index): let(press_[e.index]); press_.erase(e.index)
	elif e is InputEventScreenDrag:
		if e.index == stickId: stick1 = e.position; var d := stick1 - stick0; var m := 52 * q; stick0 += d * maxf(0.0, 1.0 - m / maxf(1.0, d.length())) * 0.5
		elif press_.has(e.index): press_[e.index][2] = e.position
	elif e is InputEventKey and e.pressed and not e.echo:
		pad = false; var k: int = e.physical_keycode
		if k in [KEY_Q, KEY_E, KEY_R, KEY_F]: M.press([KEY_Q, KEY_E, KEY_R, KEY_F].find(k))
		if k == KEY_SPACE: M.dodge = true
		if k == KEY_ESCAPE: pause.emit(); get_viewport().set_input_as_handled()
		if boon and k in [KEY_1, KEY_2, KEY_3]: choose(k - KEY_1)
	elif e is InputEventMouseButton and not touch:
		if e.button_index == MOUSE_BUTTON_LEFT: if e.pressed and tapBoon(e.position): return
		if e.button_index == MOUSE_BUTTON_LEFT: mouse = e.pressed
	elif e is InputEventJoypadButton and e.pressed:
		pad = true; touch = false; var b: int = e.button_index
		if boon and b in [JOY_BUTTON_DPAD_LEFT, JOY_BUTTON_DPAD_UP, JOY_BUTTON_DPAD_RIGHT]: choose([JOY_BUTTON_DPAD_LEFT, JOY_BUTTON_DPAD_UP, JOY_BUTTON_DPAD_RIGHT].find(b)); return
		match b:
			JOY_BUTTON_A: M.dodge = true
			JOY_BUTTON_LEFT_SHOULDER: M.press(0)
			JOY_BUTTON_RIGHT_SHOULDER: M.press(1)
			JOY_BUTTON_Y: M.press(2)
			JOY_BUTTON_B: M.press(3)
			JOY_BUTTON_START: pause.emit()
var mouse := false
func halt() -> Vector2: return Vector2(W - 28 * q, 28 * q)
func let_go(): press_.clear(); stickId = -1; mouse = false
func let(p: Array):
	var n: String = p[0]
	if n == "dod": M.dodge = true
	elif n.begins_with("a") and n != "atk": var d: Vector2 = p[2] - p[1]; M.press(int(n.substr(1)), {"a": atan2(d.x, -d.y), "k": clampf((d.length() / q - 10) / 70, 0.15, 1)} if d.length() > 14 * q else null)
func choose(i: int): 
	if boon and i < boon.size(): M.finish(); M.s.choose(float(i)); M.snd.play("ui"); boon = []
func tapBoon(p: Vector2) -> bool:
	if not boon: return false
	for i in boon.size(): if cards(i).has_point(p): choose(i); return true
	return false
func cards(i: int) -> Rect2: var n = boon.size(); var L := W > H; var w := minf(170 * q, (W - 40 * q) / n) if L else W - 60 * q; return Rect2(W / 2 - w * n / 2 + i * w + 4 * q, 92 * q, w - 8 * q, 84 * q) if L else Rect2(30 * q, (150 + i * 62) * q, w, 56 * q)
func hands():
	var v := Vector2.ZERO; M.aiming = null; M.hold = mouse or Input.is_physical_key_pressed(KEY_J)
	if stickId >= 0: v = (stick1 - stick0) / (52 * q)
	var k := Vector2(float(Input.is_physical_key_pressed(KEY_D)) - float(Input.is_physical_key_pressed(KEY_A)), float(Input.is_physical_key_pressed(KEY_S)) - float(Input.is_physical_key_pressed(KEY_W))); if k != Vector2.ZERO: v = k.normalized()
	for id in press_: 
		var p: Array = press_[id]; if p[0] == "atk": M.hold = true
		elif p[0] != "dod": var d: Vector2 = p[2] - p[1]; if d.length() > 14 * q: M.aiming = {"i": int(p[0].substr(1)), "a": atan2(d.x, -d.y), "k": clampf((d.length() / q - 10) / 70, 0.15, 1)}
	pad_aim = Vector2.ZERO
	var J := Input.get_connected_joypads(); if J.is_empty(): J = [0]
	for j in J:
		var a := Vector2(Input.get_joy_axis(j, JOY_AXIS_LEFT_X), Input.get_joy_axis(j, JOY_AXIS_LEFT_Y)); var b := Vector2(Input.get_joy_axis(j, JOY_AXIS_RIGHT_X), Input.get_joy_axis(j, JOY_AXIS_RIGHT_Y))
		if a.length() > 0.18: v = a; pad = true; touch = false
		if b.length() > 0.3: pad_aim = b; pad = true
		if Input.is_joy_button_pressed(j, JOY_BUTTON_X) or Input.get_joy_axis(j, JOY_AXIS_TRIGGER_RIGHT) > 0.4: M.hold = true
	M.stick = v.limit_length(1.0); if M.paused or still: M.stick = Vector2.ZERO; M.hold = false
	if M.hold: did |= 1
	if M.want != null: did |= 2
	far += M.stick.length() * get_process_delta_time() * 5.0
# ---- paint ----
func t(s: String, p: Vector2, px: float, c: Color, f: Font = F7, o := 3.0, mid := true, a := 1.0):
	var z := maxi(8, int(px * q)); var w := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, z).x if mid else 0.0; var at := p - Vector2(w / 2, 0); if o > 0: draw_string_outline(f, at, s, HORIZONTAL_ALIGNMENT_LEFT, -1, z, int(o * q), Color(INK, a))
	draw_string(f, at, s, HORIZONTAL_ALIGNMENT_LEFT, -1, z, Color(c, c.a * a))
func plate(r: Rect2, c := Color("#2b0709c8"), e := Color("#b9812c"), k := 10.0): var S := StyleBoxFlat.new(); S.bg_color = c; S.border_color = e; S.set_border_width_all(maxi(1, int(1.5 * q))); S.set_corner_radius_all(int(k * q)); draw_style_box(S, r)
func _draw():
	if M == null or mine.is_empty() or q < 0.05: return
	if still:
		bands = minf(1.0, bands + get_process_delta_time() * 5.0) if M.intro != null else 0.0
		if not card.is_empty() and M.intro != null:
			if not frozen: card.t += get_process_delta_time()
			strip(poster(card.hid), card.t, 0.62, card.foe, FOE if card.foe else TEAL)
		words(H * 0.8, bands); shade_(); return
	bands = maxf(0.0, bands - get_process_delta_time() * 5.0); strips()
	if red > 0.01: draw_rect(Rect2(-position, full), Color(0.75, 0.05, 0.02, red * 0.16))
	for b in bars:
		var x: float = b.p.x - b.w / 2; var y: float = b.p.y; draw_rect(Rect2(x - 2 * q, y - 2 * q, b.w + 4 * q, b.h + 4 * q), Color(INK, 0.85)); draw_rect(Rect2(x, y, b.w * b.s, b.h), Color("#dfeaff")); draw_rect(Rect2(x, y, b.w * b.g, b.h), Color("#ffd9a0")); draw_rect(Rect2(x, y, b.w * b.a, b.h), Color("#8d9aa6") if b.ward else b.c); 
		if b.rot > 0: # marks of rot under the bar
			var sz: float = minf(8.0 * q, b.w / 7.0); var gp := sz * 0.45; var x0: float = b.p.x - (5 * sz + 4 * gp) / 2
			for i in 5:
				draw_rect(Rect2(x0 + i * (sz + gp) - 1, y + b.h + 3 * q, sz + 2, sz * 0.7 + 2), Color(INK, 0.85))
				if i < b.rot: draw_rect(Rect2(x0 + i * (sz + gp), y + b.h + 3 * q + 1, sz, sz * 0.7), Color.WHITE if b.rot >= 5 and sin(M.s.t * 12) > 0 else Color("#c07aff"))
		if b.k: draw_rect(Rect2(x, y, b.w, b.h * 0.33), Color(1, 1, 1, 0.13))
		if b.seg > 0: for n in range(250, int(b.max), 250): draw_rect(Rect2(x + b.w * n / b.max, y, 1, b.h), Color(0, 0, 0, 0.4))
		if b.l > 0: draw_circle(Vector2(x - 6 * q, y + b.h / 2), 10 * q, WINE); draw_arc(Vector2(x - 6 * q, y + b.h / 2), 10 * q, 0, TAU, 20, GOLD, 1.5 * q, true); t(str(b.l), Vector2(x - 6 * q, y + b.h / 2 + 5 * q), 13, Color.WHITE, F8, 0)
		if b.n != "": t(b.n, Vector2(b.p.x, y - 5 * q), 13, Color("#ffb3aa") if b.foe else Color("#b6fff6"))
		elif b.ward: t("Warded", Vector2(b.p.x, y - 5 * q), 12, Color("#dfe8ee"))
	for n in texts: if n.at != null: var k: float = n.t / 0.95; t(n.s, n.at + Vector2(0, -30 - 24 * sin(k * 1.9)) * q, 16 * n.k, n.c, F8, 4, true, 1.0 - k * k * k)
	minimap(); score(); for m in pins: pin(m)
	if goal.has("p"): point()
	var hp := halt(); draw_circle(hp, 17 * q, Color(WINE, 0.75)); draw_arc(hp, 17 * q, 0, TAU, 32, Color("#b9812c"), 1.5 * q, true); for i in [-1, 1]: draw_rect(Rect2(hp.x + i * 4.2 * q - 1.9 * q, hp.y - 6.5 * q, 3.8 * q, 13 * q), Color("#ffe9c4"))
	if bossB: var w := minf(330 * q, W * 0.42); var r := Rect2(W / 2 - w / 2, 92 * q, w, 11 * q); t(bossB[0], Vector2(W / 2, 87 * q), 15, Color("#ffe2b0"), F8, 4); draw_rect(r.grow(2 * q), INK); draw_rect(Rect2(r.position, Vector2(w * bossB[1], r.size.y)), Color("#ffb84a") if bossB[2] > 1 else TEAL)
	if touch: buttons()
	else: keys()
	me()
	shout()
	words(H * 0.27)
	hits()
	if boon: 
		t("Choose a boon", Vector2(W / 2, (84 if W > H else 142) * q), 20, GOLD, F8, 4)
		for i in boon.size(): var r := cards(i); plate(r, Color("#3a0c0ee8"), GOLD); t(boon[i][0], r.position + Vector2(10, 22) * q, 16, GOLD, F8, 0, false); draw_multiline_string(F5, r.position + Vector2(10, 40) * q, boon[i][1], HORIZONTAL_ALIGNMENT_LEFT, r.size.x - 18 * q, int(13 * q), 3, Color("#ffe9d0")); if pad: t(["◀", "▲", "▶"][i], r.position + Vector2(r.size.x - 14 * q, 20 * q), 14, Color.WHITE)
	shade_()
	if mine.dead: t("Back in %d" % mine.re, Vector2(W / 2, H * 0.45), 30, Color("#ffd0c0"), F8, 5)
	if numbers: t("%d fps   low %d   sharpness %d%%   rules %.1f ms   show %.1f ms" % [roundi(fps.v), roundi(fps.low), roundi(res * 100), M.cost, M.work], Vector2(W / 2 if touch else 14 * q, H - 6 * q), 12, Color("#fff4d8"), F7, 3, touch, 0.8)
var bands := 0.0
## the numbers over the fight: drawn last, so that nothing said covers them
func hits():
	var rows := {} # the size says how hard it hit; newest first, and each older number stands on the one before it
	for i in range(nums.size() - 1, -1, -1):
		var n: Dictionary = nums[i]; if n.at == null: continue
		var key := str(n.to) + ("a" if n.me else "b"); var row: int = rows.get(key, 0) + 1; rows[key] = row; if row > 4: continue
		var k: float = n.t / 0.95; var px: float = clampf(13.0 + sqrt(float(n.n)) * 0.7, 14.0, 31.0) * (1.4 if n.crit else (1.25 if n.get("ult") else 1.0)) * (1.6 - float(n.t) * 6.0 if n.t < 0.1 else 1.0)
		var side: float = (-1.0 if n.me else 1.0) * ((20.0 if n.small else (52.0 if n.me else 40.0)) + px * 0.55 + 6.0 * k)
		t(("+" if n.heal else "") + str(roundi(n.n)), n.at + Vector2(side, 6.0 - 16.0 * sin(k * 1.6) - (row - 1) * (px * 0.5 + 9.0)) * q, px, n.c, F8, 4, true, 1.0 - k * k * k)
## a poster as a slanted strip down one edge of the screen: in fast with a flash, out at the end of its life. Says where its inner edge stands.
func strip(tex: Texture2D, T: float, life: float, right: bool, col: Color) -> float:
	var x0: float = -position.x; var y0: float = -position.y; var hh: float = full.y; var w: float = minf(full.x * 0.27, hh * 0.46)
	var inn: float = 1.0 - pow(1.0 - clampf(T / 0.14, 0, 1), 3.0); var out: float = pow(clampf((T - life + 0.28) / 0.26, 0, 1), 2.0); var dx: float = -w * 1.05 * (1.0 - inn + out); var a: float = clampf((life - 0.02 - T) * 6.0, 0, 1)
	if tex == null: return x0 + dx + w
	var X := func(x: float) -> float: return (x0 + full.x - x) if right else (x0 + x) # mirrored for the right edge
	var pts := PackedVector2Array([Vector2(X.call(dx), y0), Vector2(X.call(dx + w), y0), Vector2(X.call(dx + w * 0.74), y0 + hh), Vector2(X.call(dx), y0 + hh)])
	var asp: float = float(tex.get_width()) / tex.get_height(); var u0: float = 0.0; var u1: float = 1.0; var v1: float = 1.0
	if w / hh < asp: var k: float = (w / hh) / asp; u0 = (1.0 - k) * 0.5; u1 = u0 + k
	else: v1 = asp / (w / hh)
	var uv := PackedVector2Array([Vector2(u0, 0), Vector2(u1, 0), Vector2(u0 + (u1 - u0) * 0.74, v1), Vector2(u0, v1)])
	if right: uv = PackedVector2Array([Vector2(u1, 0), Vector2(u0, 0), Vector2(u1 - (u1 - u0) * 0.74, v1), Vector2(u1, v1)])
	draw_colored_polygon(pts, Color(1, 1, 1, a), uv, tex)
	var off := Vector2(-7 * q if right else 7 * q, 0)
	draw_polyline(PackedVector2Array([pts[1], pts[2]]), Color(col.lightened(0.55), a), 5.0 * q, true); draw_polyline(PackedVector2Array([pts[1] + off, pts[2] + off]), Color(col, a * 0.7), 3.0 * q, true)
	if T < 0.22: draw_colored_polygon(pts, Color(1, 1, 1, (1.0 - T / 0.22) * 0.85))
	return x0 + dx + w
## before the fight: on each blow of the drum the hero in the close-up gets its poster, foes on the right, you on the left
var card := {}
func show_card(u: Dictionary, foe: bool): card = {"hid": u.hid, "foe": foe, "col": Color(str(u.D.col)), "t": 0.0}
## your ultimate: the hero's poster slides in along the left edge and its name stands low, clear of the fight; then the running total.
## a foe's ultimate near you: a red card with the face, under the news at the top right.
func shout():
	if not cutin.is_empty():
		var T: float = cutin.t; var tex := poster(cutin.hid); var inn: float = 1.0 - pow(1.0 - clampf(T / 0.14, 0, 1), 3.0); var a: float = clampf((1.28 - T) * 6.0, 0, 1); var col: Color = cutin.col
		var edge: float = strip(tex, T, 1.3, false, col); var x0: float = -position.x; var w: float = edge - x0
		var by: float = H * 0.72; var bx: float = (x0 + w * 0.8) if tex else W * 0.2; var bw: float = W * 0.72 - bx; var slide: float = (1.0 - inn) * -60.0 * q
		if bw > 60 * q:
			var band := PackedVector2Array([Vector2(bx + slide, by - 19 * q), Vector2(bx + bw + slide, by - 27 * q), Vector2(bx + bw - 14 * q + slide, by + 15 * q), Vector2(bx - 8 * q + slide, by + 21 * q)])
			draw_colored_polygon(band, Color(WINE, 0.86 * a)); draw_polyline(PackedVector2Array([band[0], band[1]]), Color(col.lightened(0.3), a), 2.0 * q, true); draw_polyline(PackedVector2Array([band[3], band[2]]), Color(col, a * 0.8), 2.0 * q, true)
			for i in 5: var ly: float = by - 14 * q + i * 7 * q; var lx: float = bx + fposmod(T * (900.0 + i * 170.0) * q + i * 97.0, bw); draw_line(Vector2(lx, ly), Vector2(minf(lx + 50 * q, bx + bw), ly - 1.5 * q), Color(1, 1, 1, 0.16 * a), 1.0 * q)
			var z: float = minf(27.0, 27.0 * (bw - 26 * q) / maxf(1.0, FT.get_string_size(cutin.name, HORIZONTAL_ALIGNMENT_LEFT, -1, int(27 * q)).x))
			t(cutin.name, Vector2(bx + 12 * q + slide, by + 3 * q), z, Color("#ffe9b0"), FT, 5, false, a); t(cutin.who, Vector2(bx + 14 * q + slide, by + 16 * q), 11, GOLD, F7, 3, false, a)
	elif not tally.is_empty() and tally.n >= 1.0:
		var a: float = clampf((tally.last + 2.6 - tally.t) * 2.5, 0, 1); var z: float = 30.0 * (1.0 + 0.28 * clampf(1.0 - tally.pop / 0.2, 0, 1)); var p := Vector2(W * 0.46, H * 0.73)
		t(comma(roundi(tally.n)), p, z, Color("#ffe25a"), F8, 5, true, a); t(tally.name, p + Vector2(0, 15 * q), 11, GOLD, F7, 3, true, a)
	if not alarm.is_empty():
		var T: float = alarm.t; var tex := poster(alarm.hid); var a: float = clampf(T / 0.1, 0, 1) * clampf((1.9 - T) * 4.0, 0, 1); var fs: float = 44.0 * q
		var tw: float = maxf(F8.get_string_size(alarm.name, HORIZONTAL_ALIGNMENT_LEFT, -1, int(14 * q)).x, F7.get_string_size(alarm.who, HORIZONTAL_ALIGNMENT_LEFT, -1, int(11 * q)).x)
		var ww: float = fs + tw + 22 * q; var x: float = W - 10 * q - ww + (1.0 - clampf(T / 0.14, 0, 1)) * 50 * q; var y: float = 70 * q; var r := Rect2(x, y, ww, fs + 8 * q)
		draw_rect(r, Color(0.36, 0.05, 0.05, 0.93 * a)); draw_rect(r, Color(FOE, a), false, 2.0 * q)
		if T < 0.3: draw_rect(r, Color(1, 0.8, 0.7, (1.0 - T / 0.3) * 0.6))
		if tex:
			var side: float = tex.get_width() * 0.6; var cy: float = tex.get_height() * FACE.get(alarm.hid, 0.3)
			draw_texture_rect_region(tex, Rect2(x + 4 * q, y + 4 * q, fs, fs), Rect2((tex.get_width() - side) * 0.5, cy - side * 0.5, side, side), Color(1, 1, 1, a))
		t(alarm.name, Vector2(x + fs + 12 * q, y + 21 * q), 14, Color("#ffe2c0"), F8, 3, false, a); t(alarm.who, Vector2(x + fs + 12 * q, y + 38 * q), 11, Color("#ff9a8a"), F7, 3, false, a)
func comma(n: int) -> String:
	var s := str(n); var o := ""
	for i in s.length():
		if i > 0 and (s.length() - i) % 3 == 0: o += ","
		o += s[i]
	return o
func strips(): if bands > 0.01: var h := full.y * 0.12 * bands; draw_rect(Rect2(-position, Vector2(full.x, h)), Color("#0a0304")); draw_rect(Rect2(-position.x, full.y - position.y - h, full.x, h), Color("#0a0304"))
func words(y: float, cine := 0.0): # the big words. In the opening scene they stand low and land with the drum
	if cine > 0: strips()
	if said[2] >= 2.6: return
	var a := clampf(said[2] * (12.0 if cine > 0 else 6.0), 0, 1) * clampf((2.6 - said[2]) * 2, 0, 1); var z := minf(40.0, 40.0 * W * 0.9 / maxf(1.0, FT.get_string_size(said[0], HORIZONTAL_ALIGNMENT_LEFT, -1, int(40 * q)).x)); if cine > 0: z *= 1.0 + 0.7 * pow(1.0 - clampf(said[2] / 0.12, 0, 1), 2.0)
	t(said[0], Vector2(W / 2, y), z, Color("#ffe9b0"), FT, 6, true, a)
	if said[1] != "": t(said[1], Vector2(W / 2, y + 26 * q), minf(17.0, 17.0 * W * 0.92 / maxf(1.0, F7.get_string_size(said[1], HORIZONTAL_ALIGNMENT_LEFT, -1, int(17 * q)).x)), Color("#ffe2c0"), F7, 4, true, a)
func shade_():
	if curtain > 0: draw_rect(Rect2(-position, full), Color(0.06, 0.02, 0.02, clampf(curtain * 2.0, 0, 1))); if not M.ready_: t("The heroes take their places…", Vector2(W / 2, H * 0.5), 22, Color("#ffe9b0"), FT, 0)
func score():
	var c := W / 2; var w := 132 * q; plate(Rect2(c - w / 2, 8 * q, w, 30 * q)); t(str(top.k[0]), Vector2(c - 48 * q, 30 * q), 20, TEAL, F8, 0); t(str(top.k[1]), Vector2(c + 48 * q, 30 * q), 20, FOE, F8, 0); t("%d:%02d" % [int(top.t) / 60, int(top.t) % 60], Vector2(c, 29 * q), 17, Color("#ffe9c4"), F7, 0)
	if goal.has("s") and not boon: var s: String = goal.s; var l := F7.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(15 * q)).x + 26 * q; plate(Rect2(c - l / 2, 43 * q, l, 24 * q), Color("#5a1512d8"), Color("#5a151200"), 12); t(s, Vector2(c, 60 * q), 15, Color("#fff0d8"), F7, 0)
	for i in feeds.size(): t(feeds[i][0], Vector2(W - (54 if W > H else 12) * q - F7.get_string_size(feeds[i][0], HORIZONTAL_ALIGNMENT_LEFT, -1, int(13 * q)).x, (24 + i * 18 + (0 if W > H else 62)) * q), 13, Color("#8df3e6") if feeds[i][1] else Color("#ff9d90"), F7, 3, false, clampf(5 - feeds[i][2], 0, 1))
func minimap():
	var por := H > W; var mh := minf(210 * q, H * (0.2 if por else 0.42)); var mw := minf(170 * q, W * 0.22); var k := minf(mh / box.size.y, mw / box.size.x); var o := Vector2(14, 14) * q; plate(Rect2(10 * q, 10 * q, box.size.x * k + 8 * q, box.size.y * k + 8 * q), Color("#2b0709b8")); var f := func(p: Vector2) -> Vector2: return o + (p - box.position) * k
	if mini: draw_texture_rect(mini, Rect2(o, box.size * k), false)
	draw_set_transform(o - box.position * k, 0, Vector2(k, k))
	for L in outline: draw_polyline(L, Color("#ffe3b4d0"), 1.2 * q / k, true)
	draw_set_transform(Vector2.ZERO)
	for d in dots:
		var p: Vector2 = f.call(Vector2(d[0], d[1])); if d[4]: continue
		if d[2]: draw_rect(Rect2(p - Vector2(3.6, 3.6) * q, Vector2(7.2, 7.2) * q), d[5])
		elif d[3]: draw_circle(p, 4 * q, d[5]); draw_arc(p, 4 * q, 0, TAU, 12, INK, 1.2 * q)
		else: draw_circle(p, 1.7 * q, d[5])
	for d in dots: if d[4]: var p: Vector2 = f.call(Vector2(d[0], d[1])); var a: float = PI - d[6]; var R := Transform2D(a, p); draw_colored_polygon(PackedVector2Array([R * (Vector2(0, -7) * q), R * (Vector2(5, 5) * q), R * (Vector2(0, 2.6) * q), R * (Vector2(-5, 5) * q)]), Color.WHITE)
	var y := box.size.y * k + 26 * q
	for m in mates: plate(Rect2(10 * q, y, 92 * q, 21 * q), Color("#2b0709c0"), Color("#2b070900"), 10); draw_circle(Vector2(21 * q, y + 10.5 * q), 9 * q, Color("#5a4a48") if m[3] else m[5]); t(str(m[4] if m[3] else m[1]), Vector2(21 * q, y + 15 * q), 12, Color.WHITE, F8, 0); t(m[0], Vector2(35 * q, y + 11 * q), 11, Color("#ffe9c4"), F7, 0, false); draw_rect(Rect2(35 * q, y + 13 * q, 60 * q, 4 * q), INK); draw_rect(Rect2(35 * q, y + 13 * q, 60 * q * (0.0 if m[3] else m[2]), 4 * q), Color("#6fe07a")); y += 25 * q
func point(): # an arrow to where the fight should go
	var c := Vector2(W / 2, H / 2); var a = goal.at; if goal.d < 15: return
	var on: bool = a != null and a.x > 40 * q and a.x < W - 40 * q and a.y > 80 * q and a.y < H - 60 * q; if on: t("%d m" % roundi(goal.d), a + Vector2(0, -28 * q), 13, GOLD); return
	var v: Vector2 = goal.p - Vector2(M.camP.x, M.camP.z); v = v.normalized(); var R := minf(W, H) * 0.32; var p := c + Vector2(v.x * minf(W * 0.36, R * 1.6), v.y * R); p.y = maxf(p.y, 100 * q); if said[2] < 2.4 and absf(p.x - W / 2) < 170 * q and p.y < H * 0.27 + 40 * q: return
	draw_circle(p, 13 * q, WINE); draw_arc(p, 13 * q, 0, TAU, 24, GOLD, 2 * q, true); var n := v.orthogonal(); draw_colored_polygon(PackedVector2Array([p + v * 25 * q, p + v * 16 * q + n * 7 * q, p + v * 16 * q - n * 7 * q]), GOLD); draw_colored_polygon(PackedVector2Array([p + Vector2(0, -6) * q, p + Vector2(6, 0) * q, p + Vector2(0, 6) * q, p + Vector2(-6, 0) * q]), GOLD)
## back = seconds since it came off its wait (a flash for the first third of a second), ult = the ultimate, which breathes while it is ready
func orb(p: Vector2, r: float, c: Color, s: String, cd: float, frac: float, ready: bool, lock: bool, held: bool, back := 9.0, ult := false):
	if ready and not lock and back < 9.0:
		var breath: float = 0.5 + 0.5 * sin(Time.get_ticks_msec() * 0.004) if ult else 0.35
		for k in 4: draw_circle(p, r * (1.07 + 0.07 * k), Color(c.lightened(0.2), (0.11 - 0.022 * k) * (0.6 + 0.9 * breath)))
		if back < 0.35: var f: float = 1.0 - back / 0.35; draw_arc(p, r * (1.05 + 0.5 * (1.0 - f)), 0, TAU, 48, Color(1.0, 0.95, 0.75, f * 0.9), 3.0 * q * f + 1.0, true)
	draw_circle(p, r * (1.06 if held else 1.0), Color(c.darkened(0.55), 0.92)); draw_circle(p - Vector2(0, r * 0.22), r * 0.72, Color(c, 0.55 if ready else 0.2)); draw_circle(p - Vector2(0, r * 0.34), r * 0.46, Color(c.lightened(0.25), 0.4 if ready else 0.1)); draw_arc(p, r, 0, TAU, 40, Color("#ffe9b0") if ready else Color("#8a7a68"), 2.2 * q, true)
	if cd > 0.05: draw_arc(p, r * 0.92, -PI / 2, -PI / 2 + TAU * clampf(frac, 0, 1), 40, Color(0, 0, 0, 0.55), r * 0.16, true)
	elif ready and back < 0.35: draw_circle(p, r, Color(1.0, 0.97, 0.85, 0.3 * (1.0 - back / 0.35)))
	var px: float = 14.0 if r < 44 * q else 20.0; var ink := Color.WHITE if ready else Color("#c8b8a8"); var room: float = r * 1.7 # a name has to stay on its button: two words go on two lines, one long word shrinks
	var wide: float = F8.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, maxi(8, int(px * q))).x
	if wide <= room: t(s, p + Vector2(0, 5 * q), px, ink, F8, 3)
	elif s.count(" ") == 1:
		var two := s.split(" "); var most: float = maxf(F8.get_string_size(two[0], HORIZONTAL_ALIGNMENT_LEFT, -1, maxi(8, int(px * q))).x, F8.get_string_size(two[1], HORIZONTAL_ALIGNMENT_LEFT, -1, maxi(8, int(px * q))).x)
		var k: float = minf(0.92, room / maxf(1.0, most)); t(two[0], p + Vector2(0, -1.5 * q), px * k, ink, F8, 3); t(two[1], p + Vector2(0, (-1.5 + px * k * 0.92) * q), px * k, ink, F8, 3)
	else: t(s, p + Vector2(0, 5 * q), px * room / wide, ink, F8, 3)
	if cd > 0.05: t(("%d%%" % int(floorf((1.0 - clampf(frac, 0.0, 1.0)) * 100.0))) if ult else str(ceili(cd)), p + Vector2(0, 21 * q), 14, GOLD, F8, 3) # the ultimate fills with what you do: a share, not seconds
	elif lock: t("Lv 4", p + Vector2(0, 21 * q), 12, GOLD, F8, 3)
func buttons():
	for b in btn:
		var n: String = b[0]; var held := false
		for id in press_: if press_[id][0] == n: held = true
		if n == "atk": orb(b[1], b[2], Color("#c23a1e"), "Attack", 0, 0, true, false, held)
		elif n == "dod": orb(b[1], b[2], Color("#8a8f9a"), "Dodge", mine.dcd, mine.dcd / 6.0, mine.dcd <= 0, false, held)
		else: var i := int(n.substr(1)); var a: Array = ab[i]; orb(b[1], b[2], mine.col, a[0], a[1], a[2], a[3], a[4], held, minf(woke[i], 8.9), i == 3)
	if stickId >= 0: draw_circle(stick0, 52 * q, Color(1, 0.95, 0.8, 0.12)); draw_arc(stick0, 52 * q, 0, TAU, 40, Color(1, 0.93, 0.75, 0.5), 2 * q, true); draw_circle(stick0 + (stick1 - stick0).limit_length(52 * q), 24 * q, Color(1, 0.93, 0.75, 0.55))
	else: draw_arc(Vector2(84, 0) * q + Vector2(0, H - 84 * q), 40 * q, 0, TAU, 40, Color(1, 0.93, 0.75, 0.22), 2 * q, true)
func keys(): # with a controller or a keyboard the buttons shrink to a row that names the button to press
	var K := ["LB", "RB", "Y", "B", "A", "X"] if pad else ["Q", "E", "R", "F", "Space", "Click"]; var x := W / 2 + 34 * q; var y := H - 44 * q
	for i in 6:
		var p := Vector2(x + i * 52 * q, y)
		if i < 4: var a: Array = ab[i]; orb(p, 22 * q, mine.col, "", a[1], a[2], a[3], a[4], false, 9.0, i == 3) # the ultimate shows its share here too
		else: orb(p, 22 * q, Color("#8a8f9a") if i == 4 else Color("#c23a1e"), "", mine.dcd if i == 4 else 0.0, mine.dcd / 6.0 if i == 4 else 0.0, true, false, false)
	for i in 6: var p := Vector2(x + i * 52 * q, y); t(K[i], p + Vector2(0, 4 * q), 13, Color.WHITE, F8, 3); t(ab[i][0] if i < 4 else ["Dodge", "Attack"][i - 4], p + Vector2(0, 34 * q), 11, Color("#ffe9c4"), F7, 3)
func me():
	var w := 210 * q; var L := W > H; var x := (W / 2 - w / 2 if touch else W / 2 - w - 14 * q) if L else 34 * q; var y := H - 52 * q if L else H - 168 * q; if not L: w = 150 * q
	draw_rect(Rect2(x - 2 * q, y - 2 * q, w + 4 * q, 26 * q), Color(INK, 0.8)); var tot: float = maxf(mine.max, mine.hp + mine.sh); draw_rect(Rect2(x, y, w * (mine.hp + mine.sh) / tot, 14 * q), Color("#dfeaff")); draw_rect(Rect2(x, y, w * mine.hp / tot, 14 * q), Color("#5fd068") if mine.hp > mine.max * 0.35 else Color("#ff6a5a")); t("%d / %d" % [ceili(mine.hp), roundi(mine.max)], Vector2(x + w / 2, y + 12 * q), 13, Color.WHITE, F8, 3); draw_rect(Rect2(x, y + 16 * q, w * mine.res / 100.0, 6 * q), Color("#ffb52a")); t(str(mine.lvl), Vector2(x - 14 * q, y + 17 * q), 20, GOLD, F8, 4)
