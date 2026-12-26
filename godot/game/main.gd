extends Node
## Title, then a match, then the title again.
var snd: Snd; var arena: Arena; var M: Match; var hud: Hud; var ui: Control; var sel := {"hero": "wukong", "mode": 3, "diff": 1}; var cam: Camera3D; var hero: MeshInstance3D; var t := 0.0; var world: Node3D; var box: VBoxContainer; var F8: Font; var FT: Font; var R: RigData; var args := {}; var head: Label
const HEROES := [["wukong", "Wukong"], ["tang", "Tang"], ["sha", "Sha"], ["bajie", "Bajie"], ["dragon", "Longma"], ["fan", "Iron Fan"], ["bull", "Bull King"], ["bone", "Bone Spirit"]]
func _ready():
	for a in OS.get_cmdline_user_args(): var kv := a.split("="); args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	Engine.max_fps = 0; if OS.has_feature("mobile"): sharp()
	F8 = load("res://fonts/alegreya-800.woff2"); FT = load("res://fonts/yuji.woff2"); snd = Snd.new(); add_child(snd); world = Node3D.new(); add_child(world); arena = Arena.new(); world.add_child(arena); arena.open("terrace"); var c := CanvasLayer.new(); add_child(c); ui = Control.new(); ui.set_anchors_preset(Control.PRESET_FULL_RECT); c.add_child(ui); hud = Hud.new(); hud.visible = false; c.add_child(hud); hud.leave.connect(func(): end(false)); get_tree().quit_on_go_back = false; get_viewport().size_changed.connect(func(): if M == null: title_again()); title()
	if args.has("play"): sel.hero = args.get("hero", "wukong"); sel.mode = int(args.get("mode", "3")); sel.diff = int(args.get("diff", "1")); start()
func title():
	cam = Camera3D.new(); cam.fov = 34; world.add_child(cam); cam.make_current(); hero = MeshInstance3D.new(); world.add_child(hero); show_hero(); snd.tune("sage", true, -11.0)
	for k in ui.get_children(): ui.remove_child(k); k.queue_free()
	ui.visible = true; var q := minf(get_viewport().get_visible_rect().size.x, get_viewport().get_visible_rect().size.y) / 400.0; box = VBoxContainer.new(); ui.add_child(box); box.add_theme_constant_override("separation", int(9 * q));
	var h := Label.new(); h.text = "Westward\nImmortals"; h.add_theme_font_override("font", FT); h.add_theme_font_size_override("font_size", int(46 * q)); h.add_theme_color_override("font_color", Color("#ffe3a0")); h.add_theme_color_override("font_outline_color", Color("#3a0a08")); h.add_theme_constant_override("outline_size", int(8 * q)); h.add_theme_constant_override("line_spacing", int(-8 * q)); ui.add_child(h); head = h
	var s := Label.new(); s.text = "Godot test  ·  Cloud Terrace"; s.add_theme_font_override("font", F8); s.add_theme_font_size_override("font_size", int(15 * q)); s.add_theme_color_override("font_outline_color", Color("#3a0a08")); s.add_theme_constant_override("outline_size", int(5 * q)); box.add_child(s)
	var g := GridContainer.new(); g.columns = 4; box.add_child(g)
	for p in HEROES: choice(g, p[1], "hero", p[0], q)
	var m := HBoxContainer.new(); box.add_child(m); choice(m, "1 v 1", "mode", 1, q); choice(m, "3 v 3", "mode", 3, q); choice(m, "Easy", "diff", 0, q); choice(m, "Normal", "diff", 1, q); choice(m, "Hard", "diff", 2, q)
	var b := button("Play", q, 24); b.pressed.connect(start); box.add_child(b); b.grab_focus.call_deferred(); paint(); place.call_deferred()
## upright: name on top, choices under the hero's feet. Sideways: both on the left
func place():
	if not is_instance_valid(box) or not ui.visible: return
	var W := get_viewport().get_visible_rect().size; var q := minf(W.x, W.y) / 400.0; var m := box.get_combined_minimum_size(); var n := head.get_combined_minimum_size(); box.size = m; head.size = n
	if W.y > W.x: head.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; head.position = Vector2((W.x - n.x) / 2, 34 * q); box.position = Vector2((W.x - m.x) / 2, W.y - m.y - 26 * q)
	else: var y := (W.y - m.y - n.y - 6 * q) / 2; head.position = Vector2(26 * q, y); box.position = Vector2(26 * q, y + n.y + 6 * q)
func button(s: String, q: float, px := 15) -> Button:
	var b := Button.new(); b.text = s; b.add_theme_font_override("font", F8); b.add_theme_font_size_override("font_size", int(px * q)); b.custom_minimum_size = Vector2(66, 34 if px < 20 else 48) * q
	for st in [["normal", Color("#4a1410e0"), Color("#b9812c")], ["hover", Color("#6a1c14f0"), Color("#ffcf6b")], ["pressed", Color("#8a2a18f0"), Color("#ffcf6b")], ["focus", Color("#00000000"), Color("#fff0c0")]]: var S := StyleBoxFlat.new(); S.bg_color = st[1]; S.border_color = st[2]; S.set_border_width_all(maxi(1, int(1.6 * q))); S.set_corner_radius_all(int(9 * q)); S.content_margin_left = 9 * q; S.content_margin_right = 9 * q; b.add_theme_stylebox_override(st[0], S)
	return b
func choice(to: Control, s: String, k: String, v, q: float): var b := button(s, q); b.set_meta("k", k); b.set_meta("v", v); b.add_to_group("choice"); b.pressed.connect(func(): sel[k] = v; snd.play("ui"); paint(); if k == "hero": show_hero()); to.add_child(b)
func paint(): for b in get_tree().get_nodes_in_group("choice"): if not b.is_queued_for_deletion(): b.modulate = Color(1.25, 1.15, 0.95) if sel[b.get_meta("k")] == b.get_meta("v") else Color(0.62, 0.6, 0.6)
func show_hero(): R = Views.rig(sel.hero); var V := Views.new(); hero.mesh = R.mesh; hero.material_override = V.skin(sel.hero); V.free(); hero.scale = Vector3.ONE * R.base; hero.position = Vector3(0, 0, 22); hero.set_instance_shader_parameter("rim", Vector3(1.0, 0.7, 0.36)); hero.set_instance_shader_parameter("rim_k", 0.9)
## the phone was turned: sizes follow the shorter side, so the title is set out anew
func title_again():
	if hero: hero.queue_free(); cam.queue_free(); hero = null; title()
func start():
	if M: return
	ui.visible = false; hero.queue_free(); cam.queue_free(); hero = null; M = Match.new(); M.hud = hud; hud.M = M; hud.res = get_viewport().scaling_3d_scale; hud.s_age = 0; hud.mini = null; hud.visible = true; world.add_child(M); M.over.connect(end); var opts := sel.duplicate(); if args.has("auto"): opts.auto = true
	M.begin(opts, arena, snd)
func end(_won: bool): M.finish(); M.set_process(false); M.queue_free(); M = null; hud.M = null; hud.visible = false; hud.nums.clear(); hud.texts.clear(); hud.shown.clear(); title()
func _process(dt: float):
	if hero == null: return
	t += dt; var c: Dictionary = R.clips.idle; hero.set_instance_shader_parameter("pose", Vector4(c.at + fposmod(t / c.d, 1.0) * (c.n - 1), 0, 0, 0)); hero.rotation.y = 0.15 + sin(t * 0.3) * 0.15; var s := get_viewport().get_visible_rect().size; var tall := s.y > s.x; cam.look_at_from_position(Vector3(sin(t * 0.2) * 0.4 + 0.2, 1.7, 22 + (9.4 if tall else 5.6)), Vector3(0.0 if tall else -1.35, 0.95 if tall else 1.15, 22)); arena.follow(Vector3(0, 0, 22)); Arena.glob("open_at", Vector4(0, 24, 4, 0))
func _notification(w: int):
	if w == NOTIFICATION_WM_GO_BACK_REQUEST:
		if M and not M.paused: M.paused = true
		elif M: end(false)
		else: get_tree().quit()
## very fine screens gain nothing from drawing every point of the field: 1080 lines are plenty
func sharp(): var s := DisplayServer.window_get_size(); hud_res = clampf(1080.0 / minf(s.x, s.y), 0.5, 1.0); get_viewport().scaling_3d_scale = hud_res
var hud_res := 1.0
