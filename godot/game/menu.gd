class_name Menu extends Control
## The title screen and every sheet: match, abilities, wardrobe, settings, help, pause, result. The hero on the stage behind it is the mirror.
const HEROES := ["wukong", "tang", "sha", "bajie", "dragon", "fan", "bull", "bone"]
const MAPS := ["terrace", "flame", "palace", "bamboo", "court", "desert", "snow", "webs", "market", "hell"]
const TABS := [["skin", "Outfit"], ["head", "Head"], ["back", "Back"], ["charm", "Charm"], ["weapon", "Weapon"], ["cloud", "Cloud"]]
var main; var home: Control; var panel: PanelContainer; var veil: ColorRect; var kind := ""; var back := ""; var body: ScrollContainer; var W := 0.0; var H := 0.0; var q := 1.0; var tall := true; var last := {} ## last: the match that just ended
var tab := "skin"; var tries := {}; var chosen = null; var turn := 0.0; var calls := 0; var held := -99; var held_x := 0.0
func B() -> Dictionary: return Dress.book()
func sel() -> Dictionary: return Keep.S.sel
func _ready(): set_anchors_preset(Control.PRESET_FULL_RECT); mouse_filter = MOUSE_FILTER_IGNORE; process_mode = Node.PROCESS_MODE_ALWAYS
func measure(): var r := Look.safe(get_viewport_rect().size); W = r.size.x; H = r.size.y; q = minf(W, H) / 400.0; Look.q = q; tall = H > W; return r
## everything anew, for the size the screen has now
func fresh():
	var r: Rect2 = measure()
	if home: home.queue_free(); home = null
	if main.M == null: title(r)
	if kind != "": open(kind, back)
func ring(c: Control): if Look.pad: c.grab_focus.call_deferred()
func ui(v := 1.0): main.snd.play("ui", v)

# ---- the title ----
func title(r: Rect2):
	home = Control.new(); home.position = r.position; home.size = r.size; home.mouse_filter = MOUSE_FILTER_IGNORE; add_child(home); move_child(home, 0); var h: String = sel().hero; var P := 14 * q; var D: Dictionary = B().heroes[h]; var N := Keep.news(h)
	var art := "res://art/poster/%s.jpg" % h # the chosen hero's poster down the left edge, behind the words (painted for the game by Codex)
	if not tall and ResourceLoader.exists(art):
		var pr := TextureRect.new(); pr.texture = load(art); pr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; pr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED; pr.mouse_filter = MOUSE_FILTER_IGNORE
		var fh: float = get_viewport_rect().size.y; pr.size = Vector2(fh * 0.44, fh); pr.position = -r.position; var pm := ShaderMaterial.new(); pm.shader = load("res://shaders/poster_fade.gdshader"); pr.material = pm; home.add_child(pr)
	var t := Look.rim(Look.lab("Westward Immortals", 24 if tall else 28, Color("#ffe9c0"), 0), 7); put(t, P, 12 * q); var x := W - P
	for k in ["set", "help"]: var b := Look.btn("?" if k == "help" else "", 22, "pill"); b.custom_minimum_size = Vector2(44, 44) * q; b.pressed.connect(open.bind(k)); b.tooltip_text = "Help" if k == "help" else "Settings"; x -= 44 * q; put(b, x, 8 * q); x -= 8 * q; if k == "set": b.draw.connect(gear.bind(b))
	var gh := 58.0 * q; var goW := W - 2 * P if tall else 372 * q; var go := Look.row(8); go.custom_minimum_size = Vector2(goW, gh); var mb := Look.btn("", 17, "plain"); mb.size_flags_horizontal = SIZE_EXPAND_FILL; mb.pressed.connect(open.bind("match")); go.add_child(mb); var mv := Look.col(0); mv.alignment = BoxContainer.ALIGNMENT_CENTER; mv.set_anchors_preset(PRESET_FULL_RECT); mv.offset_left = 14 * q; mv.offset_right = -24 * q; mv.mouse_filter = MOUSE_FILTER_IGNORE; mb.add_child(mv)
	var ml := Look.lab(B().maps[sel().map].n, 18, Look.CREAM, 800); ml.clip_text = true; mv.add_child(ml); mv.add_child(Look.lab(match_words(), 14, Look.PALE)); var ar := Look.lab("›", 26, Look.GOLD, 800); ar.set_anchors_and_offsets_preset(PRESET_CENTER_RIGHT); ar.offset_left = -22 * q; ar.offset_top = -19 * q; mb.add_child(ar)
	var pb := Look.btn("Play", 24, "main"); pb.custom_minimum_size = Vector2(130, 58) * q; pb.pressed.connect(main.start); go.add_child(pb); put(go, W - P - goW, H - P - gh); ring(pb)
	var pw := (W - 2 * P - 7 * 6 * q) / 8.0 if tall else minf(46 * q, (W - 3 * P - goW - 7 * 6 * q) / 8.0); var ph := pw * 1.36; var g := Look.row(6); var py := H - P - gh - 12 * q - ph if tall else H - P - ph
	for id in HEROES: var b := face(id, pw, ph); g.add_child(b); if id == h: b.scale = Vector2.ONE * 1.06; b.pivot_offset = Vector2(pw / 2, ph)
	put(g, P, py); var nm := Look.col(2); nm.size_flags_horizontal = SIZE_SHRINK_BEGIN; var al := HORIZONTAL_ALIGNMENT_CENTER if tall else HORIZONTAL_ALIGNMENT_LEFT
	for l in [Look.rim(Look.lab(D.name, 36, Color("#fff0cc"), 0), 8), Look.rim(Look.lab("%s, level %d" % [Keep.title(h), Keep.lvl(h)], 16, Look.CREAM), 5)]: l.horizontal_alignment = al; nm.add_child(l)
	nm.add_child(Look.gap(2)); var pills := Look.row(8); pills.alignment = BoxContainer.ALIGNMENT_CENTER if tall else BoxContainer.ALIGNMENT_BEGIN; nm.add_child(pills)
	for p in [["info", "Abilities", N[1]], ["wear", "Wardrobe", N[0]]]: var b := Look.btn(p[1], 17, "pill"); b.pressed.connect(open.bind(p[0])); pills.add_child(b); if p[2] > 0: badge(b, p[2])
	home.add_child(nm); nm.reset_size(); var s := nm.get_combined_minimum_size(); nm.size = s; nm.position = Vector2((W - s.x) / 2 if tall else P, py - s.y - 14 * q); home.visible = kind == ""
func put(c: Control, x: float, y: float): home.add_child(c); c.position = Vector2(x, y); c.size = c.get_combined_minimum_size()
func badge(b: Button, n: int): # so many are new
	b.text += "          "; b.draw.connect(func(): var c := Vector2(b.size.x - 22 * q, b.size.y / 2); b.draw_circle(c, 11 * q, Color("#ff5a3a")); var f := Look.font(800); var z := int(14 * q); b.draw_string(f, c + Vector2(-f.get_string_size(str(n), HORIZONTAL_ALIGNMENT_LEFT, -1, z).x / 2, 5 * q), str(n), HORIZONTAL_ALIGNMENT_LEFT, -1, z, Color.WHITE))
func gear(b: Button):
	var c := b.size / 2; var r := 7.5 * q
	for i in 8: var v := Vector2.from_angle(i * TAU / 8); b.draw_line(c + v * r * 0.9, c + v * r * 1.45, Look.GOLD, 3.6 * q, true)
	b.draw_arc(c, r * 0.82, 0, TAU, 32, Look.GOLD, r * 0.55, true)
func face(id: String, w: float, h: float) -> Button:
	var b := Look.btn("", 12, "card"); b.custom_minimum_size = Vector2(w, h); var on: bool = id == sel().hero; b.add_theme_stylebox_override("normal", Look.box(Color("#7fa6a8"), Look.GOLD if on else Look.WINE, 9, 3.0 if on else 2.0)); b.pressed.connect(choose.bind(id)); b.tooltip_text = B().heroes[id].name; var i := 2.5 * q if on else 1.5 * q
	var p := Look.pic("res://art/wear/face_%s_%d.jpg" % [id, Keep.on(id).get("skin", 0)], 0); p.set_anchors_preset(PRESET_FULL_RECT); p.offset_left = i; p.offset_top = i; p.offset_right = -i; p.offset_bottom = -i; b.add_child(p); return b
func match_words() -> String: var s := sel(); return "Practice" if s.mode == 0 else "%s, %s" % [{3: "3 v 3", 1: "Duel"}[s.mode], ["Easy", "Normal", "Hard"][s.diff]]
func choose(id: String):
	ui()
	if sel().hero == id: main.show_off(); return
	sel().hero = id; Keep.save(); main.stage(); main.show_off(); fresh()

# ---- a sheet: from below when upright, from the right when sideways; in a match in the middle ----
func open(k: String, from := ""):
	if k != kind: ui()
	var was := body.scroll_vertical if body and k == kind else 0; var old := panel; var shade := veil; panel = null; veil = null; calls += 1; var me := calls; measure(); kind = k; back = from; var r := Look.safe(get_viewport_rect().size); var mid: bool = main.M != null or k in ["result", "set", "help"]
	if mid: veil = ColorRect.new(); veil.color = Color(0.03, 0.0, 0.0, 0.55); veil.set_anchors_preset(PRESET_FULL_RECT); veil.mouse_filter = MOUSE_FILTER_STOP; add_child(veil)
	panel = PanelContainer.new(); panel.mouse_filter = MOUSE_FILTER_STOP; var S := Look.box(Color("#3a0f10f5"), Look.BRONZE, 18, 2.0, 14, 12); panel.add_theme_stylebox_override("panel", S); add_child(panel); panel.modulate.a = 0.0; var v := Look.col(10); panel.add_child(v)
	var top := Look.row(8); v.add_child(top); var name_: String = {"match": "Match setup", "info": B().heroes[sel().hero].name, "wear": "Wardrobe", "set": "Settings", "help": "How to play", "pause": "Paused", "result": "Victory" if last.get("won") else "Defeat"}[k]; var hl := Look.lab(name_, 28, Color("#ffe9c0"), 0); hl.size_flags_horizontal = SIZE_EXPAND_FILL; top.add_child(hl); var x: Button = null
	if not k in ["pause", "result"]: x = Look.btn("Done", 16, "pill", 40); x.pressed.connect(close); top.add_child(x)
	body = ScrollContainer.new(); body.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED; body.scroll_deadzone = int(10 * q); body.size_flags_vertical = SIZE_EXPAND_FILL; body.follow_focus = true; body.get_v_scroll_bar().add_theme_stylebox_override("scroll", StyleBoxEmpty.new()); var foot := Look.col(8); var inner := MarginContainer.new(); inner.size_flags_horizontal = SIZE_EXPAND_FILL; inner.mouse_filter = MOUSE_FILTER_PASS; inner.add_theme_constant_override("margin_right", int(8 * q)); inner.add_theme_constant_override("margin_top", int(3 * q)); inner.add_theme_constant_override("margin_left", int(3 * q)); body.add_child(inner); var C := Look.col(10); inner.add_child(C)
	if k == "wear": wardrobe(v, C, foot)
	v.add_child(body)
	match k:
		"match": setup(C)
		"info": abilities(C)
		"set": settings(C)
		"help": for p in B().help: var c := Look.col(1); c.add_child(Look.lab(p[0], 17, Look.GOLD, 800)); c.add_child(Look.lab(p[1], 15.5, Look.CREAM, 500, true)); C.add_child(c)
		"pause": pause(C)
		"result": result(C, foot)
	if foot.get_child_count() > 0: v.add_child(foot)
	else: foot.free()
	var full: float = H * {"wear": 0.62, "info": 0.76, "match": 0.8}.get(k, 0.94) if tall else H - 16 * q; var w: float = (W if not mid else W - 20 * q) if tall else minf(W - 32 * q, {"result": 600.0, "pause": 520.0, "help": 600.0, "set": 520.0}.get(k, 440.0) * q)
	panel.size = Vector2(w, 10); main.dress(); await get_tree().process_frame; await get_tree().process_frame; if old: old.queue_free()
	if shade: shade.queue_free()
	if me != calls or panel == null: return
	panel.modulate.a = 1.0
	var need := panel.get_combined_minimum_size().y + C.get_combined_minimum_size().y + 6 * q; var h := minf(full, need) if k != "wear" else full; panel.size = Vector2(w, h)
	panel.position = r.position + (Vector2((W - w) / 2, (H - h) / 2) if mid else (Vector2(0, H - h) if tall else Vector2(W - w - 8 * q, (H - h) / 2))); if tall and not mid: panel.size.y += r.position.y + 40 * q # the corners at the foot lie below the screen
	if tall and not mid: S.content_margin_bottom += 40 * q; panel.size.y = h + 40 * q
	body.scroll_vertical = was; if home: home.visible = false
	if Look.pad: var f := first(C if x == null else panel); if f: f.grab_focus()
func first(n: Node) -> Control:
	for c in n.get_children():
		if c is Button and c.visible and not c.disabled: return c
		var f := first(c); if f: return f
	return null
func shut():
	calls += 1
	if panel: panel.queue_free(); panel = null; body = null
	if veil: veil.queue_free(); veil = null
	kind = ""
func close():
	ui(); var b := back; var was := kind; shut(); back = ""; tries = {}
	if b != "": open(b); return
	if was in ["pause", "result"] and main.M: main.M.paused = false
	if home: fresh()
	main.dress()
func again(): open(kind, back)

# ---- match: how many, how hard, where ----
func setup(C: Control):
	var s := sel(); C.add_child(Look.seg([[3, "3 v 3"], [1, "Duel"], [0, "Practice"]], s.mode, func(v): s.mode = v; Keep.save(); ui(); again()))
	if s.mode > 0: C.add_child(Look.seg([[0, "Easy"], [1, "Normal"], [2, "Hard"]], s.diff, func(v): s.diff = v; Keep.save(); ui()))
	else: C.add_child(Look.lab("Everything recharges fast and they won’t hit back. Also try abilities you have not unlocked yet.", 15, Look.CREAM, 500, true))
	var g := Look.grid(2, 8); C.add_child(g); var w := ((W if tall else 440 * q) - 48 * q) / 2.0
	for id in MAPS:
		var M: Dictionary = B().maps[id]; var b := Look.btn("", 13, "card"); Look.dye(b, "card", id == s.map); b.size_flags_horizontal = SIZE_EXPAND_FILL; var v := Look.col(1); v.mouse_filter = MOUSE_FILTER_IGNORE; v.set_anchors_preset(PRESET_FULL_RECT); for m in ["left", "top", "right", "bottom"]: v.set("offset_" + m, (5 if m in ["left", "top"] else -5) * q)
		v.add_child(Look.pic("res://art/map_%s.jpg" % id, w * 0.46)); v.add_child(Look.lab(M.n, 15.5, Look.GOLD, 800, true)); v.add_child(Look.lab(M.d, 13, Look.CREAM, 500, true)); var won: bool = Keep.S.wear.won.has(id); v.add_child(Look.lab("Trophy won: %s" % B().trophies[id].n if won else "Boss: %s" % M.boss, 12.5, Look.TEAL if won else Look.PALE, 700, true)); b.add_child(v)
		b.custom_minimum_size = Vector2(0, w * 0.46 + 98 * q); b.pressed.connect(func(): ui(); s.map = id; Keep.save(); main.visit(id); again()); g.add_child(b)

# ---- abilities: hero level, and which version of each to take ----
func abilities(C: Control):
	var h: String = sel().hero; var D: Dictionary = B().heroes[h]; var L := Keep.at(Keep.S.grow.xp.get(h, 0.0)); var N := Keep.next(h); var now := Keep.kit(h, true); var she := h in ["fan", "bone"]
	var r := Look.row(); r.add_child(Look.lab("Level %d" % L.l, 18, Look.GOLD, 800)); var n := Look.lab("%d of %d" % [L.xp, L.of] if L.of else "Highest", 15, Look.PALE); n.size_flags_horizontal = SIZE_EXPAND_FILL; n.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT; r.add_child(n); C.add_child(r); C.add_child(Look.bar(float(L.xp) / L.of if L.of else 1.0))
	C.add_child(Look.lab("Level %d: %s" % [N[0], ", ".join(N[1].map(func(g): return g[2]))] if N.size() > 0 else "Everything %s can learn is yours." % ("she" if she else "he"), 14, Look.PALE, 500, true))
	var me = B().meter.get(D.res); C.add_child(Look.lab("%s%s. %s" % [D.role, ", " + me if me else "", D.help], 15.5, Look.CREAM, 500, true)); var pv := Look.col(1); pv.add_child(Look.lab(D.passive[0], 16, Look.GOLD, 800, true)); pv.add_child(Look.lab(D.passive[1], 15, Look.CREAM, 500, true)); C.add_child(Look.plate(pv))
	for i in 4:
		var own := Keep.knows(h, i); var V := [D.ab[i], B().alts[h][i]]; var v := int(now[i]); var c := Look.col(6); var two := Look.row(6)
		for k in 2:
			var b := Look.btn(V[k].n, 15, "seg", 46); Look.dye(b, "seg", v == k); b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; b.size_flags_horizontal = SIZE_EXPAND_FILL; b.custom_minimum_size.x = 10; if k and not own: b.modulate.a = 0.72
			b.pressed.connect(func(): ui(); Keep.use(h, i, k); again()); two.add_child(b)
		c.add_child(two); c.add_child(Look.lab(V[v].d, 15, Look.CREAM, 500, true)); if v and not own: c.add_child(Look.lab("Yours at hero level %d. You can try it in Practice now." % ((i + 1) * 2), 14.5, Look.WARM, 700, true))
		C.add_child(Look.plate(c))

# ---- wardrobe ----
func cards() -> Array:
	match tab:
		"skin": return range(B().looks[sel().hero].size())
		"weapon", "cloud": return [0, 1, 2, 3]
		"charm": return [null] + B().charms.keys()
	return [null] + B().trophies.keys().filter(func(k): return B().trophies[k].slot == tab)
func shot(h: String, v) -> String: return "res://art/wear/%s.jpg" % ("%s_%s_%d" % [tab, h, v] if tab in ["skin", "weapon"] else ("cloud_%d" % v if tab == "cloud" else ("charm_%s" if tab == "charm" else "trophy_%s") % v))
func look() -> Dictionary: # what the hero on the stage has on: with the wardrobe open also what is only tried on
	var h: String = sel().hero; var w := Keep.on(h)
	if kind == "wear":
		for k in tries:
			if tries[k]: w[k] = tries[k]
			else: w.erase(k)
	return w
func wardrobe(v: Control, C: Control, foot: Control):
	var h: String = sel().hero; var w := Keep.on(h); var num := tab in ["skin", "weapon", "cloud"]; var cur = w.get(tab, 0 if num else null)
	if not tries.has(tab): chosen = cur
	v.add_child(Look.seg(TABS, tab, func(t): ui(); tab = t; tries = {}; turn = 0.0; again(), 14)); var L := cards(); var g := Look.grid(3 if tall or L.size() < 4 else 3, 8); C.add_child(g); var cw := ((W if tall else 440 * q) - 58 * q) / 3.0; var ph := cw * (1.5 if tab == "skin" else 0.78)
	for k in L:
		var own := Keep.has(h, tab, k); var isnew: bool = own and k and not Keep.S.wear.seen.has(Keep.key(h, tab, k)); var b := Look.btn("", 13, "card"); Look.dye(b, "card", same(k, chosen)); b.size_flags_horizontal = SIZE_EXPAND_FILL; b.custom_minimum_size = Vector2(0, ph + 44 * q); var c := Look.col(1); c.mouse_filter = MOUSE_FILTER_IGNORE; c.set_anchors_preset(PRESET_FULL_RECT); for m in ["left", "top", "right", "bottom"]: c.set("offset_" + m, (4 if m in ["left", "top"] else -4) * q)
		if k == null: var e := Look.gap(0); e.custom_minimum_size.y = ph; c.add_child(e); b.draw.connect(func(): b.draw_arc(Vector2(b.size.x / 2, ph / 2), 15 * q, 0, TAU, 32, Look.BRONZE, 2 * q, true); var d := Vector2(10.6, -10.6) * q; b.draw_line(Vector2(b.size.x / 2, ph / 2) - d, Vector2(b.size.x / 2, ph / 2) + d, Look.BRONZE, 2 * q, true))
		else:
			var p := Look.pic(shot(h, k), ph); c.add_child(p)
			if not own: p.modulate = Color(0.62, 0.6, 0.62)
		var n := Look.lab(Keep.named(h, tab, k), 13.5, Look.CREAM, 700, true); n.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; n.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; n.size_flags_vertical = SIZE_EXPAND_FILL; n.max_lines_visible = 2; c.add_child(n); b.add_child(c)
		var word := "Worn" if same(k, cur) else ("New" if isnew else ("" if own else "Locked")); if word != "": var T := Look.lab(word, 12, Look.WINE if word != "Locked" else Look.PALE, 800); T.add_theme_stylebox_override("normal", Look.box({"Worn": Look.GOLD, "New": Color("#8df3e6"), "Locked": Color("#1a0506d0")}[word], Color.TRANSPARENT, 7, 0, 6, 1)); T.position = Vector2(7, 7) * q; b.add_child(T)
		b.pressed.connect(wear.bind(k)); g.add_child(b)
	for k in L: if k and Keep.has(h, tab, k): Keep.S.wear.seen[Keep.key(h, tab, k)] = 1
	Keep.save(); say(foot)
func same(a, b) -> bool: return str(a if a else 0) == str(b if b else 0)
func wear(k):
	var h: String = sel().hero; chosen = k; tries[tab] = k; ui()
	if Keep.has(h, tab, k): Keep.put(h, tab, k); main.spark()
	again()
## what the chosen thing does, how to win it, and the set it belongs to
func say(C: Control):
	var h: String = sel().hero; var v = chosen; var own := Keep.has(h, tab, v); var he := "she" if h in ["fan", "bone"] else "he"; C.add_theme_constant_override("separation", int(2 * q)); C.add_child(Look.lab(Keep.named(h, tab, v), 17, Look.GOLD, 800, true)); var n := int(v) if tab in ["skin", "weapon", "cloud"] and v else 0; var line := ""; var pow := false
	match tab:
		"skin": line = ("Armor. " if B().looks[h][n].armor else "") + B().looks[h][n].d if n else "As %s set out." % he
		"weapon": line = B().forge[n].d if n else "The one %s set out with." % he
		"cloud": line = B().clouds[n].d if n else "It comes when you have been out of a fight for three seconds."
		"charm": line = B().charms[v].d if v else "A charm circles you and completes a set. You win them by beating bosses on Hard."; pow = v != null
		_: line = B().trophies[v].d if v else "No trophy, no extra power."; pow = v != null
	C.add_child(Look.lab(line, 15, Look.TEAL if pow else Look.CREAM, 700 if pow else 500, true)); if not own: C.add_child(Look.lab(Keep.how(h, tab, v), 14.5, Look.WARM, 700, true))
	var id := Keep.set_with(tab, v); if id == "": return
	var S: Dictionary = B().sets[id]; var on := look(); var P := [["head", S.head, B().trophies[S.head].n], ["back", S.back, B().trophies[S.back].n], ["charm", id, B().charms[id].n]]; var k := P.filter(func(p): return on.get(p[0]) == p[1]).size(); var c := Look.col(1); c.add_child(Look.lab("%s, %d of 3" % [S.n, k], 15.5, Color(S.c), 800)); var miss := P.filter(func(p): return on.get(p[0]) != p[1] and not (p[0] == tab and p[1] == v)).map(func(p): return p[2])
	if k < 3 and miss.size() > 0: c.add_child(Look.lab("Goes with " + " and ".join(miss), 13.5, Look.PALE, 500, true))
	c.add_child(Look.lab("Two: " + S.two, 14, Look.TEAL if k > 1 else Color("#d9b8a0"), 700, true)); c.add_child(Look.lab("Three: " + S.three, 14, Look.TEAL if k > 2 else Color("#d9b8a0"), 700, true)); C.add_child(Look.gap(4)); C.add_child(Look.plate(c, Color("#00000048"), Color(S.c), 9))

# ---- settings ----
func settings(C: Control):
	var o: Dictionary = Keep.S.opt; var set_ := func(v, k: String): o[k] = v; Keep.save(); main.apply(); ui()
	for r in [["Camera distance", "far", [[0.82, "Near"], [1.0, "Normal"], [1.22, "Far"]]], ["Aim help", "aim", [[0.0, "Off"], [1.0, "Normal"], [1.8, "Strong"]]], ["Camera shake and flights", "calm", [[false, "On"], [true, "Off"]]], ["Sound", "sound", [[true, "On"], [false, "Off"]]], ["Music", "music", [[true, "On"], [false, "Off"]]], ["Picture", "sharp", [[1.0, "Sharp"], [0.8, "Balanced"], [0.65, "Fast"]]], ["Speed numbers", "numbers", [[true, "Show"], [false, "Hide"]]]]:
		var c := Look.col(4); c.add_child(Look.lab(r[0], 16, Look.CREAM, 700)); c.add_child(Look.seg(r[2], o[r[1]], set_.bind(r[1]))); C.add_child(c)
	C.add_child(Look.lab("Version %s" % ProjectSettings.get_setting("application/config/version"), 13, Look.PALE, 500))

# ---- in a match ----
func pause(C: Control):
	var M: Match = main.M; var prac: bool = M.o.get("mode") == 0; var g := Look.col(8); C.add_child(g)
	for p in [["Resume", "main", close], ["Settings", "plain", open.bind("set", "pause")], ["How to play", "plain", open.bind("help", "pause")], ["Change hero" if prac else "Leave match", "plain", main.leave]]: var b := Look.btn(p[0], 19, p[1], 50); b.pressed.connect(p[2]); g.add_child(b)
	if B().maps[M.arena.id].gim != "": C.add_child(Look.lab("%s: %s" % [B().maps[M.arena.id].n, B().maps[M.arena.id].d], 15, Look.CREAM, 500, true))
	for l in own_kit(M.P): C.add_child(l)
func own_kit(P: Dictionary) -> Array: # what the four buttons do today
	var L: Array = []
	for i in 4: var a: Dictionary = P.D.ab[i]; var c := Look.col(0); c.add_child(Look.lab(a.n, 15.5, Look.GOLD, 800, true)); c.add_child(Look.lab(a.d if a.get("d") else "", 14.5, Look.CREAM, 500, true)); L.append(c)
	return L
func result(C: Control, foot: Control):
	var R := last; var t: float = R.t; var why := "Time ran out. The Jade Emperor ruled " + ("for you: your side stood stronger." if R.won else "against you: the enemy stood stronger.") if R.why == "decree" else ("The enemy pagoda has fallen." if R.won else "Your pagoda has fallen."); C.add_child(Look.lab("%s %d:%02d" % [why, int(t) / 60, int(t) % 60], 16, Look.CREAM, 500, true)); C.add_child(Look.lab(R.best, 16, Look.GOLD, 700, true))
	if R.has("up"): var U: Dictionary = R.up; var r := Look.row(); r.add_child(Look.lab("%s, level %d" % [B().heroes[R.hid].name, U.b.l], 17, Look.GOLD, 800)); var n := Look.lab("+%d%s" % [U.n, ", %d of %d" % [U.b.xp, U.b.of] if U.b.of else ""], 15, Look.PALE); n.size_flags_horizontal = SIZE_EXPAND_FILL; n.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT; r.add_child(n); C.add_child(r); C.add_child(Look.bar(float(U.b.xp) / U.b.of if U.b.of else 1.0, float(U.a.xp) / U.a.of if U.a.l == U.b.l and U.a.of else 0.0))
	for g in R.got:
		var r := Look.row(10); var k: String = g[0]; var v = g[1]
		if k in ["art", "title"]: var ic := Look.lab(B().heroes[R.hid].zh.left(1) if k == "title" else str(int(v) + 1), 28, Look.GOLD, 0 if k == "title" else 800); ic.custom_minimum_size = Vector2(56, 50) * q; ic.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; ic.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; r.add_child(ic)
		else: var old := tab; tab = k; var p := Look.pic(shot(R.hid, v), 50 * q); tab = old; p.custom_minimum_size.x = 56 * q; r.add_child(p)
		var c := Look.col(0); c.alignment = BoxContainer.ALIGNMENT_CENTER; c.add_child(Look.lab(g[2] if g.size() > 2 else Keep.named(R.hid, k, v), 16, Look.CREAM, 800, true)); c.add_child(Look.lab(g[3] if g.size() > 3 else (("New armor" if B().looks[R.hid][int(v)].armor else "New outfit") if k == "skin" else ("New charm. " + B().charms[v].d if k == "charm" else "New trophy. " + B().trophies[v].d)), 14, Look.TEAL, 500, true)); r.add_child(c)
		if k != "title": var b := Look.btn("Use it" if k == "art" else "Wear it", 15, "plain", 42); b.pressed.connect(take.bind(b, R.hid, k, v)); r.add_child(b)
		C.add_child(Look.plate(r, Color("#00000050"), Look.BRONZE, 8))
	var T := Look.grid(5, 4); T.add_theme_constant_override("h_separation", int(10 * q)); for w in ["Hero", "Level", "K / D / A", "Damage", "Helped"]: var l := Look.lab(w, 13, Look.PALE, 700); T.add_child(l); if w == "Hero": l.size_flags_horizontal = SIZE_EXPAND_FILL
	for u in R.table: for i in 5: var l := Look.lab(u[i], 14.5, (Look.TEAL if u[5] == 0 else Color("#ff9d90")) if i == 0 else Look.CREAM, 800 if u[6] else 500); l.clip_text = i == 0; T.add_child(l)
	C.add_child(T); var r2 := Look.row(8); foot.add_child(r2)
	for p in [["Play again", "main", main.start], ["Change hero", "plain", close]]: var b := Look.btn(p[0], 18, p[1], 50); b.size_flags_horizontal = SIZE_EXPAND_FILL; b.pressed.connect(p[2]); r2.add_child(b); if p[1] == "main": ring(b)

func take(b: Button, h: String, k: String, v):
	ui(); b.disabled = true; b.text = "In use" if k == "art" else "Worn"
	if k == "art": Keep.use(h, int(v), 1)
	else: Keep.put(h, k, v)
	main.dress()

# ---- hands ----
func _input(e: InputEvent):
	var was := Look.pad
	if e is InputEventJoypadButton or e is InputEventKey or e is InputEventJoypadMotion and absf(e.axis_value) > 0.5: Look.pad = true
	elif e is InputEventScreenTouch or e is InputEventMouseButton: Look.pad = false; if was and get_viewport().gui_get_focus_owner(): get_viewport().gui_release_focus()
	if Look.pad and not was and main.M == null: var f := first(panel if panel else home); if f and get_viewport().gui_get_focus_owner() == null: f.grab_focus()
	if kind == "help" and body and (e.is_action_pressed("ui_down", true) or e.is_action_pressed("ui_up", true)): body.scroll_vertical += int((90 if e.is_action_pressed("ui_down", true) else -90) * q); get_viewport().set_input_as_handled()
	if kind != "" and e.is_action_pressed("ui_cancel"): get_viewport().set_input_as_handled(); close()
## a finger beside the sheet turns the hero round
func _unhandled_input(e: InputEvent):
	if main.M: return
	if e is InputEventScreenTouch or e is InputEventMouseButton: held = 1 if e.pressed else -99
	elif (e is InputEventScreenDrag or e is InputEventMouseMotion) and held > 0 and not e.device == InputEvent.DEVICE_ID_EMULATION: turn += e.relative.x / (90.0 * q)
