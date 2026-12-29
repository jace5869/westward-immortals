class_name Look extends RefCounted
## The look of everything flat: letters, plates, buttons, cards. One place, so all sheets match. px are sizes on a phone 400 wide
const GOLD := Color("#ffcf6b"); const CREAM := Color("#ffe9c4"); const PALE := Color("#ffe0b0"); const WINE := Color("#2b0709"); const INK := Color("#1a0506"); const TEAL := Color("#8df3e6"); const WARM := Color("#ffc9a0"); const BRONZE := Color("#b9812c")
static var q := 1.0; static var pad := false ## a controller or keys were used last: show what is chosen
static var fonts := {}
static func font(k := 700) -> Font:
	if not fonts.has(k): fonts[k] = load("res://fonts/yuji.woff2" if k == 0 else "res://fonts/alegreya-%d.woff2" % k)
	return fonts[k]
static func lab(s: String, px: float, c: Color, k := 700, wrap := false) -> Label:
	var l := Label.new(); l.text = s; l.mouse_filter = Control.MOUSE_FILTER_IGNORE; l.add_theme_font_override("font", font(k)); l.add_theme_font_size_override("font_size", int(px * q)); l.add_theme_color_override("font_color", c); l.add_theme_constant_override("line_spacing", int((-1.5 if k > 500 else 0.0) * q))
	if wrap: l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	return l
static func rim(l: Label, w := 6.0) -> Label: l.add_theme_color_override("font_outline_color", Color("#3a0a08")); l.add_theme_constant_override("outline_size", int(w * q)); return l
static func box(bg: Color, edge: Color, r := 12.0, w := 1.5, m := 0.0, m2 := -1.0) -> StyleBoxFlat:
	var S := StyleBoxFlat.new(); S.bg_color = bg; S.border_color = edge; S.set_border_width_all(maxi(1, int(w * q)) if w > 0 else 0); S.set_corner_radius_all(int(r * q)); S.set_content_margin_all(m * q); S.anti_aliasing = true
	if m2 >= 0: S.content_margin_top = m2 * q; S.content_margin_bottom = m2 * q
	return S
## kind: main (the one to press), pill, plain, seg, card
static func btn(s: String, px: float, kind := "plain", high := 44.0) -> Button:
	var b := Button.new(); b.text = s; b.mouse_filter = Control.MOUSE_FILTER_PASS; b.add_theme_font_override("font", font(800)); b.add_theme_font_size_override("font_size", int(px * q)); b.custom_minimum_size = Vector2(high, high) * q; b.clip_text = false; dye(b, kind, false); return b
static func dye(b: Button, kind: String, on: bool):
	var r := {"main": 14.0, "pill": 22.0, "plain": 12.0, "seg": 10.0, "card": 12.0}[kind] as float; var bg := Color("#3a0d0ee6"); var e := BRONZE; var ink := GOLD; var w := 1.5
	match kind:
		"main": bg = Color("#ffae38"); e = Color("#ffe9b0"); ink = Color("#3a0d0c")
		"pill": bg = Color("#2b0709d9")
		"seg": bg = Color("#00000050"); e = Color("#ffcf6b40"); ink = PALE
		"card": bg = Color("#00000048"); e = Color("#ffcf6b40")
	if on and kind == "seg": bg = Color("#ffae38"); e = Color("#ffe9b0"); ink = Color("#3a0d0c")
	if on and kind in ["card", "plain"]: e = GOLD; w = 2.5; bg = Color("#ffcf6b2a")
	for st in ["normal", "hover", "pressed", "disabled"]: b.add_theme_stylebox_override(st, box(bg.lightened(0.12) if st == "pressed" else (bg.lightened(0.05) if st == "hover" else bg), e, r, w, 0.0 if kind == "card" else (6.0 if kind == "seg" else 14.0), 0.0))
	b.add_theme_stylebox_override("focus", box(Color.TRANSPARENT, Color("#fff6d8"), r, 3.0))
	for c in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color", "font_hover_pressed_color"]: b.add_theme_color_override(c, ink)
	b.add_theme_color_override("font_disabled_color", Color(ink, 0.7))
static func pic(path: String, h: float) -> TextureRect: var t := TextureRect.new(); t.mouse_filter = Control.MOUSE_FILTER_IGNORE; t.texture = load(path); t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED; t.clip_contents = true; t.custom_minimum_size = Vector2(0, h); return t
static func col(gap := 8.0) -> VBoxContainer: var v := VBoxContainer.new(); v.add_theme_constant_override("separation", int(gap * q)); v.size_flags_horizontal = Control.SIZE_EXPAND_FILL; v.mouse_filter = Control.MOUSE_FILTER_PASS; return v
static func row(gap := 8.0) -> HBoxContainer: var v := HBoxContainer.new(); v.add_theme_constant_override("separation", int(gap * q)); v.size_flags_horizontal = Control.SIZE_EXPAND_FILL; v.mouse_filter = Control.MOUSE_FILTER_PASS; return v
static func grid(n: int, gap := 8.0) -> GridContainer: var g := GridContainer.new(); g.columns = n; g.add_theme_constant_override("h_separation", int(gap * q)); g.add_theme_constant_override("v_separation", int(gap * q)); g.size_flags_horizontal = Control.SIZE_EXPAND_FILL; g.mouse_filter = Control.MOUSE_FILTER_PASS; return g
## one of several. L: [[value, words]]; f(value) when chosen
static func seg(L: Array, now, f: Callable, px := 15.0) -> HBoxContainer:
	var r := row(5); var all: Array = []
	for p in L: var b := btn(p[1], px, "seg"); b.size_flags_horizontal = Control.SIZE_EXPAND_FILL; b.set_meta("v", p[0]); dye(b, "seg", p[0] == now); r.add_child(b); all.append(b)
	for b in all: b.pressed.connect(chose.bind(b, all, f))
	return r
static func chose(b: Button, all: Array, f: Callable):
	for c in all: dye(c, "seg", c == b)
	f.call(b.get_meta("v"))
static func bar(k: float, k0 := -1.0, h := 9.0) -> Control:
	var c := Control.new(); c.custom_minimum_size = Vector2(0, h * q); c.size_flags_horizontal = Control.SIZE_EXPAND_FILL; c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.draw.connect(func(): var s := c.size; c.draw_style_box(box(Color("#00000066"), Color.TRANSPARENT, h, 0), Rect2(Vector2.ZERO, s)); if k > 0.01: c.draw_style_box(box(GOLD if k0 < 0 else Color("#fff0c0"), Color.TRANSPARENT, h, 0), Rect2(0, 0, maxf(s.y, s.x * minf(k, 1.0)), s.y)); if k0 > 0.01: c.draw_style_box(box(GOLD, Color.TRANSPARENT, h, 0), Rect2(0, 0, maxf(s.y, s.x * k0), s.y)))
	return c
static func gap(h: float) -> Control: var c := Control.new(); c.custom_minimum_size = Vector2(0, h * q); c.mouse_filter = Control.MOUSE_FILTER_IGNORE; return c
## a plate with something in it
static func plate(inside: Control, bg := Color("#00000048"), edge := Color("#ffcf6b40"), m := 10.0) -> PanelContainer: var p := PanelContainer.new(); p.mouse_filter = Control.MOUSE_FILTER_PASS; p.add_theme_stylebox_override("panel", box(bg, edge, 12, 1.5, m, m * 0.8)); p.size_flags_horizontal = Control.SIZE_EXPAND_FILL; p.add_child(inside); return p
## the part of the screen that no camera hole or round corner takes away
static func safe(full: Vector2) -> Rect2:
	var r := Rect2(Vector2.ZERO, full)
	if not OS.has_feature("mobile"): return r
	var sa := DisplayServer.get_display_safe_area(); var sc := full.x / maxf(1.0, DisplayServer.window_get_size().x)
	return Rect2(Vector2(sa.position) * sc, Vector2(sa.size) * sc).intersection(r) if sa.size.x > 0 else r
