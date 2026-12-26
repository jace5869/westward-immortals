class_name Hud extends Control
signal leave
## Everything flat: bars, numbers, the small map, buttons, the stick, and the controller. gather() copies what it needs while the rules
## stand still; _draw() only paints the copy, because by then the next step is already running on another thread.
var M: Match; var q := 1.0; var W := 0.0; var H := 0.0; var F5: Font; var F7: Font; var F8: Font; var FT: Font
var bars: Array = []; var nums: Array = []; var texts: Array = []; var feeds: Array = []; var mates: Array = []; var dots: Array = []; var ab: Array = []; var boon = null; var said := ["", "", 9.0]; var hurt := 0.0; var red := 0.0; var top := {}; var bossB = null; var goal := {}; var fps := {"t": 0.0, "n": 0, "v": 0.0, "low": 0.0, "L": []}; var mine := {}; var full := Vector2.ZERO; var curtain := 0.0; var res := 1.0
var btn: Array = []; var press_ := {}; var stick0 := Vector2.ZERO; var stick1 := Vector2.ZERO; var stickId := -1; var touch := true; var pad := false; var pad_aim := Vector2.ZERO; var mini: ImageTexture; var box := Rect2(); var shown := {}
const TEAL := Color("#35d6c4"); const FOE := Color("#ff4a3d"); const GOLD := Color("#ffcf6b"); const INK := Color("#1a0506"); const WINE := Color("#2b0709")
func _ready():
	mouse_filter = MOUSE_FILTER_IGNORE; F5 = load("res://fonts/alegreya-500.woff2"); F7 = load("res://fonts/alegreya-700.woff2"); F8 = load("res://fonts/alegreya-800.woff2"); FT = load("res://fonts/yuji.woff2"); touch = DisplayServer.is_touchscreen_available() or OS.has_feature("mobile")
func say(a: String, b := ""): said = [a, b, 0.0]
func feed(t: String, good: bool): feeds.push_front([t, good, 0.0]); if feeds.size() > 3: feeds.resize(3)
func text(x: float, y: float, z: float, s: String, c: String, k := 1.0, to = null): texts.append({"p": Vector3(x, y, z), "s": s, "c": Color(c), "k": k, "t": 0.0, "to": to})
func number(e: Dictionary, own: bool, me: bool, heal := false):
	for n in nums: if n.to == e.to and n.heal == heal and n.t < 0.14: n.n += e.n; return
	nums.append({"to": e.to, "p": Vector3(e.x, 1.5, e.z), "n": e.n, "t": 0.0, "heal": heal, "me": me, "crit": (true if e.get("crit") else false), "c": Color("#8dff9a") if heal else (Color("#ff6a5a") if me else (Color("#ffd23f") if e.get("crit") else Color("#fff6e0")))})
func scr(p: Vector3): return null if M.cam.is_position_behind(p) else M.cam.unproject_position(p) - position
func gather(m: Match, dt: float, offer):
	curtain = maxf(0.0, curtain - dt * 1.1)
	full = get_viewport_rect().size; var sc := full.x / maxf(1.0, DisplayServer.window_get_size().x); var sa := DisplayServer.get_display_safe_area(); var r := Rect2(Vector2.ZERO, full) # keep clear of the camera hole and round corners
	if OS.has_feature("mobile") and sa.size.x > 0: r = Rect2(Vector2(sa.position) * sc, Vector2(sa.size) * sc).intersection(r)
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
		var at = scr(Vector3(v.x, top_, v.z)); if at == null or at.x < -60 or at.x > W + 60 or at.y < -20 or at.y > H + 20: continue
		var tot: float = maxf(u.max, u.hp + u.sh); var ghost: float = maxf(u.hp, shown.get(u.id, u.hp) - u.max * dt * 0.5); shown[u.id] = ghost; bars.append({"p": at, "w": (130.0 if u.kind == "boss" else (74.0 if big else (96.0 if str_ else (44.0 if u.get("big") or u.kind == "pet" else 28.0)))) * q, "h": (9.0 if big else (8.0 if str_ else 4.0)) * q, "a": u.hp / tot, "g": ghost / tot, "s": minf(1.0, (u.hp + u.sh) / tot), "c": Color("#7dff7a") if u.id == P.id else (Color("#ffb84a") if u.team > 1 else (FOE if foe else TEAL)), "n": (u.name if u.kind == "boss" else u.D.name) if big and u.id != P.id else "", "l": int(u.lvl) if u.kind == "hero" else 0, "ward": str_ and not s.attackable(u), "seg": u.max / tot if big else 0.0, "max": tot, "foe": foe, "k": 0 if u.kind == "minion" else 1})
	for u in s.units: if u.kind == "hero" and u.team == P.team and u.id != P.id: mates.append([u.D.name.get_slice(" ", u.D.name.get_slice_count(" ") - 1), int(u.lvl), u.hp / u.max, u.dead, ceili(u.respawn) if u.dead else 0, Color(M.snd.names.gold[u.get("hid")])])
	for L in [nums, texts]:
		for i in range(L.size() - 1, -1, -1):
			var n: Dictionary = L[i]; n.t += dt; if n.t > 0.95: L.remove_at(i); continue
			var v = M.views.all.get(n.to) if n.to != null else null
			if v != null: n.p.x = v.x; n.p.z = v.z
			n.at = scr(n.p)
	for i in range(feeds.size() - 1, -1, -1): feeds[i][2] += dt; if feeds[i][2] > 5: feeds.remove_at(i)
	ab.clear(); for i in 4: var a: Dictionary = P.D.ab[i]; var cd: float = P.cds[i]; var why = s.canCast(P, float(i)); ab.append([M.snd.names.short[P.hid][i], cd, cd / maxf(0.01, a.cd), not why, i == 3 and P.lvl < 4])
	mine = {"hp": P.hp, "max": P.max, "sh": P.sh, "res": P.res, "lvl": int(P.lvl), "dead": P.dead, "re": ceili(P.respawn) if P.dead else 0, "dcd": P.dodgeCd if P.get("dodgeCd") else 0.0, "col": Color(M.snd.names.gold[P.hid]), "res_n": str(P.D.res)}; top = {"k": [int(s.kills[0]), int(s.kills[1])], "t": s.t}
	boon = [] if offer == null else offer.map(func(b): return [b.n, b.d]); var B = s.boss; bossB = null if B == null or B.dead or B.get("sleep") or M.dist(B, P) > 24 else [B.name, B.hp / B.max, B.team]
	var t = null; for u in s.units: if (u.kind == "tower" or u.kind == "core") and not u.dead and u.team != P.team and s.attackable(u) and (t == null or M.dist(u, P) < M.dist(t, P)): t = u
	goal = {} if t == null or P.dead else {"s": "March on the enemy pagoda" if t.kind == "core" else "March on the guardian", "p": Vector2(t.x, t.z), "d": M.dist(t, P), "at": scr(Vector3(t.x, 5, t.z))}
	if mini == null: chart()
	layout(); hands(); queue_redraw()
## a phone that cannot keep up draws the field a little coarser; words and buttons stay sharp
func suit():
	var v := get_viewport(); if s_age < 3: s_age += 1; return
	if fps.v < 50 and res > 0.5 and not M.paused: res = maxf(0.5, res - 0.1); v.scaling_3d_scale = res; s_age = 1
var s_age := 0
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
	if M.paused:
		if e is InputEventScreenTouch and e.pressed or e is InputEventMouseButton and e.pressed or e is InputEventJoypadButton and e.pressed and e.button_index in [JOY_BUTTON_A, JOY_BUTTON_START] or e is InputEventKey and e.pressed and e.physical_keycode == KEY_ESCAPE: M.paused = false
		elif e is InputEventJoypadButton and e.pressed and e.button_index == JOY_BUTTON_B: leave.emit()
		return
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
		if k == KEY_ESCAPE: M.paused = true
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
			JOY_BUTTON_START: M.paused = true
var mouse := false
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
	M.stick = v.limit_length(1.0)
# ---- paint ----
func t(s: String, p: Vector2, px: float, c: Color, f: Font = F7, o := 3.0, mid := true, a := 1.0):
	var z := maxi(8, int(px * q)); var w := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, z).x if mid else 0.0; var at := p - Vector2(w / 2, 0); if o > 0: draw_string_outline(f, at, s, HORIZONTAL_ALIGNMENT_LEFT, -1, z, int(o * q), Color(INK, a))
	draw_string(f, at, s, HORIZONTAL_ALIGNMENT_LEFT, -1, z, Color(c, c.a * a))
func plate(r: Rect2, c := Color("#2b0709c8"), e := Color("#b9812c"), k := 10.0): var S := StyleBoxFlat.new(); S.bg_color = c; S.border_color = e; S.set_border_width_all(maxi(1, int(1.5 * q))); S.set_corner_radius_all(int(k * q)); draw_style_box(S, r)
func _draw():
	if M == null or mine.is_empty() or q < 0.05: return
	if red > 0.01: draw_rect(Rect2(-position, full), Color(0.75, 0.05, 0.02, red * 0.16))
	for b in bars:
		var x: float = b.p.x - b.w / 2; var y: float = b.p.y; draw_rect(Rect2(x - 2 * q, y - 2 * q, b.w + 4 * q, b.h + 4 * q), Color(INK, 0.85)); draw_rect(Rect2(x, y, b.w * b.s, b.h), Color("#dfeaff")); draw_rect(Rect2(x, y, b.w * b.g, b.h), Color("#ffd9a0")); draw_rect(Rect2(x, y, b.w * b.a, b.h), Color("#8d9aa6") if b.ward else b.c); 
		if b.k: draw_rect(Rect2(x, y, b.w, b.h * 0.33), Color(1, 1, 1, 0.13))
		if b.seg > 0: for n in range(250, int(b.max), 250): draw_rect(Rect2(x + b.w * n / b.max, y, 1, b.h), Color(0, 0, 0, 0.4))
		if b.l > 0: draw_circle(Vector2(x - 6 * q, y + b.h / 2), 10 * q, WINE); draw_arc(Vector2(x - 6 * q, y + b.h / 2), 10 * q, 0, TAU, 20, GOLD, 1.5 * q, true); t(str(b.l), Vector2(x - 6 * q, y + b.h / 2 + 5 * q), 13, Color.WHITE, F8, 0)
		if b.n != "": t(b.n, Vector2(b.p.x, y - 5 * q), 13, Color("#ffb3aa") if b.foe else Color("#b6fff6"))
		elif b.ward: t("Warded", Vector2(b.p.x, y - 5 * q), 12, Color("#dfe8ee"))
	for n in nums: if n.at != null: var k: float = n.t / 0.95; var px := (20.0 if n.me or n.crit else 16.0) * (1.25 if n.t < 0.08 else 1.0); t(("+" if n.heal else "") + str(roundi(n.n)), n.at + Vector2((-1 if n.me else 1) * 42, -22 * sin(k * 1.6)) * q, px, n.c, F8, 4, true, 1.0 - k * k * k)
	for n in texts: if n.at != null: var k: float = n.t / 0.95; t(n.s, n.at + Vector2(0, -30 - 24 * sin(k * 1.9)) * q, 16 * n.k, n.c, F8, 4, true, 1.0 - k * k * k)
	minimap(); score()
	if not goal.is_empty(): point()
	if bossB: var w := minf(330 * q, W * 0.42); var r := Rect2(W / 2 - w / 2, 92 * q, w, 11 * q); t(bossB[0], Vector2(W / 2, 87 * q), 15, Color("#ffe2b0"), F8, 4); draw_rect(r.grow(2 * q), INK); draw_rect(Rect2(r.position, Vector2(w * bossB[1], r.size.y)), Color("#ffb84a") if bossB[2] > 1 else TEAL)
	if touch: buttons()
	else: keys()
	me()
	if said[2] < 2.6: var a := clampf(said[2] * 6, 0, 1) * clampf((2.6 - said[2]) * 2, 0, 1); t(said[0], Vector2(W / 2, H * 0.27), minf(40.0, 40.0 * W * 0.9 / maxf(1.0, FT.get_string_size(said[0], HORIZONTAL_ALIGNMENT_LEFT, -1, int(40 * q)).x)), Color("#ffe9b0"), FT, 6, true, a); if said[1] != "": t(said[1], Vector2(W / 2, H * 0.27 + 26 * q), 17, Color("#ffe2c0"), F7, 4, true, a)
	if boon: 
		t("Choose a boon", Vector2(W / 2, (84 if W > H else 142) * q), 20, GOLD, F8, 4)
		for i in boon.size(): var r := cards(i); plate(r, Color("#3a0c0ee8"), GOLD); t(boon[i][0], r.position + Vector2(10, 22) * q, 16, GOLD, F8, 0, false); draw_multiline_string(F5, r.position + Vector2(10, 40) * q, boon[i][1], HORIZONTAL_ALIGNMENT_LEFT, r.size.x - 18 * q, int(13 * q), 3, Color("#ffe9d0")); if pad: t(["◀", "▲", "▶"][i], r.position + Vector2(r.size.x - 14 * q, 20 * q), 14, Color.WHITE)
	shade_()
	if mine.dead: t("Back in %d" % mine.re, Vector2(W / 2, H * 0.45), 30, Color("#ffd0c0"), F8, 5)
	t("%d fps   low %d   sharpness %d%%   rules %.1f ms   show %.1f ms" % [roundi(fps.v), roundi(fps.low), roundi(res * 100), M.cost, M.work], Vector2(W / 2 if touch else 14 * q, H - 6 * q), 12, Color("#fff4d8"), F7, 3, touch, 0.8)
func shade_():
	if curtain > 0: draw_rect(Rect2(-position, full), Color(0.06, 0.02, 0.02, clampf(curtain * 2.0, 0, 1)))
	if M.paused: draw_rect(Rect2(-position, full), Color(0, 0, 0, 0.55)); t("Paused", Vector2(W / 2, H * 0.44), 44, Color("#ffe9b0"), FT, 6); t("Tap or press A to go on. Back or B leaves the match.", Vector2(W / 2, H * 0.44 + 34 * q), 17, Color("#ffe2c0"))
func score():
	var c := W / 2; var w := 132 * q; plate(Rect2(c - w / 2, 8 * q, w, 30 * q)); t(str(top.k[0]), Vector2(c - 48 * q, 30 * q), 20, TEAL, F8, 0); t(str(top.k[1]), Vector2(c + 48 * q, 30 * q), 20, FOE, F8, 0); t("%d:%02d" % [int(top.t) / 60, int(top.t) % 60], Vector2(c, 29 * q), 17, Color("#ffe9c4"), F7, 0)
	if goal.has("s") and not boon: var s: String = goal.s; var l := F7.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(15 * q)).x + 26 * q; plate(Rect2(c - l / 2, 43 * q, l, 24 * q), Color("#5a1512d8"), Color("#5a151200"), 12); t(s, Vector2(c, 60 * q), 15, Color("#fff0d8"), F7, 0)
	for i in feeds.size(): t(feeds[i][0], Vector2(W - 12 * q - F7.get_string_size(feeds[i][0], HORIZONTAL_ALIGNMENT_LEFT, -1, int(13 * q)).x, (24 + i * 18) * q), 13, Color("#8df3e6") if feeds[i][1] else Color("#ff9d90"), F7, 3, false, clampf(5 - feeds[i][2], 0, 1))
func minimap():
	var por := H > W; var mh := minf(210 * q, H * (0.2 if por else 0.42)); var mw := minf(170 * q, W * 0.22); var k := minf(mh / box.size.y, mw / box.size.x); var o := Vector2(14, 14) * q; plate(Rect2(10 * q, 10 * q, box.size.x * k + 8 * q, box.size.y * k + 8 * q), Color("#2b0709b8")); var f := func(p: Vector2) -> Vector2: return o + (p - box.position) * k
	draw_texture_rect(mini, Rect2(o, box.size * k), false)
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
	var v: Vector2 = goal.p - Vector2(M.camP.x, M.camP.z); v = v.normalized(); var R := minf(W, H) * 0.32; var p := c + Vector2(v.x * minf(W * 0.36, R * 1.6), v.y * R); draw_circle(p, 13 * q, WINE); draw_arc(p, 13 * q, 0, TAU, 24, GOLD, 2 * q, true); var n := v.orthogonal(); draw_colored_polygon(PackedVector2Array([p + v * 25 * q, p + v * 16 * q + n * 7 * q, p + v * 16 * q - n * 7 * q]), GOLD); draw_colored_polygon(PackedVector2Array([p + Vector2(0, -6) * q, p + Vector2(6, 0) * q, p + Vector2(0, 6) * q, p + Vector2(-6, 0) * q]), GOLD)
func orb(p: Vector2, r: float, c: Color, s: String, cd: float, frac: float, ready: bool, lock: bool, held: bool):
	draw_circle(p, r * (1.06 if held else 1.0), Color(c.darkened(0.55), 0.92)); draw_circle(p - Vector2(0, r * 0.22), r * 0.72, Color(c, 0.55 if ready else 0.2)); draw_circle(p - Vector2(0, r * 0.34), r * 0.46, Color(c.lightened(0.25), 0.4 if ready else 0.1)); draw_arc(p, r, 0, TAU, 40, Color("#ffe9b0") if ready else Color("#8a7a68"), 2.2 * q, true)
	if cd > 0.05: draw_arc(p, r * 0.92, -PI / 2, -PI / 2 + TAU * clampf(frac, 0, 1), 40, Color(0, 0, 0, 0.55), r * 0.16, true)
	t(s, p + Vector2(0, 5 * q), 14 if r < 44 * q else 20, Color.WHITE if ready else Color("#c8b8a8"), F8, 3)
	if cd > 0.05: t(str(ceili(cd)), p + Vector2(0, 21 * q), 14, GOLD, F8, 3)
	elif lock: t("Lv 4", p + Vector2(0, 21 * q), 12, GOLD, F8, 3)
func buttons():
	for b in btn:
		var n: String = b[0]; var held := false
		for id in press_: if press_[id][0] == n: held = true
		if n == "atk": orb(b[1], b[2], Color("#c23a1e"), "Attack", 0, 0, true, false, held)
		elif n == "dod": orb(b[1], b[2], Color("#8a8f9a"), "Dodge", mine.dcd, mine.dcd / 6.0, mine.dcd <= 0, false, held)
		else: var a: Array = ab[int(n.substr(1))]; orb(b[1], b[2], mine.col, a[0], a[1], a[2], a[3], a[4], held)
	if stickId >= 0: draw_circle(stick0, 52 * q, Color(1, 0.95, 0.8, 0.12)); draw_arc(stick0, 52 * q, 0, TAU, 40, Color(1, 0.93, 0.75, 0.5), 2 * q, true); draw_circle(stick0 + (stick1 - stick0).limit_length(52 * q), 24 * q, Color(1, 0.93, 0.75, 0.55))
	else: draw_arc(Vector2(84, 0) * q + Vector2(0, H - 84 * q), 40 * q, 0, TAU, 40, Color(1, 0.93, 0.75, 0.22), 2 * q, true)
func keys(): # with a controller or a keyboard the buttons shrink to a row that names the button to press
	var K := ["LB", "RB", "Y", "B", "A", "X"] if pad else ["Q", "E", "R", "F", "Space", "Click"]; var x := W / 2 + 34 * q; var y := H - 44 * q
	for i in 6:
		var p := Vector2(x + i * 52 * q, y)
		if i < 4: var a: Array = ab[i]; orb(p, 22 * q, mine.col, "", a[1], a[2], a[3], a[4], false)
		else: orb(p, 22 * q, Color("#8a8f9a") if i == 4 else Color("#c23a1e"), "", mine.dcd if i == 4 else 0.0, mine.dcd / 6.0 if i == 4 else 0.0, true, false, false)
	for i in 6: var p := Vector2(x + i * 52 * q, y); t(K[i], p + Vector2(0, 4 * q), 13, Color.WHITE, F8, 3); t(ab[i][0] if i < 4 else ["Dodge", "Attack"][i - 4], p + Vector2(0, 34 * q), 11, Color("#ffe9c4"), F7, 3)
func me():
	var w := 210 * q; var L := W > H; var x := (W / 2 - w / 2 if touch else W / 2 - w - 14 * q) if L else 34 * q; var y := H - 52 * q if L else H - 168 * q; if not L: w = 150 * q
	draw_rect(Rect2(x - 2 * q, y - 2 * q, w + 4 * q, 26 * q), Color(INK, 0.8)); var tot: float = maxf(mine.max, mine.hp + mine.sh); draw_rect(Rect2(x, y, w * (mine.hp + mine.sh) / tot, 14 * q), Color("#dfeaff")); draw_rect(Rect2(x, y, w * mine.hp / tot, 14 * q), Color("#5fd068") if mine.hp > mine.max * 0.35 else Color("#ff6a5a")); t("%d / %d" % [ceili(mine.hp), roundi(mine.max)], Vector2(x + w / 2, y + 12 * q), 13, Color.WHITE, F8, 3); draw_rect(Rect2(x, y + 16 * q, w * mine.res / 100.0, 6 * q), Color("#ffb52a")); t(str(mine.lvl), Vector2(x - 14 * q, y + 17 * q), 20, GOLD, F8, 4)
