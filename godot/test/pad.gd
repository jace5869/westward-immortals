extends SceneTree
## godot --headless -s test/pad.gd : the whole title with a controller only: every sheet opens, moves and closes; then a match starts
var main
func press(b: int): for d in [true, false]: var e := InputEventJoypadButton.new(); e.button_index = b; e.pressed = d; Input.parse_input_event(e); await process_frame; await process_frame
func now() -> String: var f := root.gui_get_focus_owner(); return "nothing" if f == null else (f.text if f.text != "" else (f.tooltip_text if f.tooltip_text != "" else "card"))
func _initialize():
	Keep.file = "user://keep_pad.json"; main = load("res://game/main.tscn").instantiate(); root.add_child(main); for i in 4: await process_frame
	await press(JOY_BUTTON_DPAD_DOWN); print("t first ", now()); var seen := {}
	for b in main.menu.home.find_children("*", "Button", true, false):
		if b.text == "Play": continue
		var n: String = b.text.strip_edges() if b.text != "" else b.tooltip_text; b.grab_focus(); await process_frame; await press(JOY_BUTTON_A); for i in 4: await process_frame
		if main.menu.kind != "": var k: String = main.menu.kind; var L: Array = []; for i in 6: L.append(now()); await press(JOY_BUTTON_DPAD_DOWN)
		if main.menu.kind != "": seen[main.menu.kind] = 1; print("t ", main.menu.kind, ": ", now()); await press(JOY_BUTTON_B); print("t   closed ", main.menu.kind == ""); 
		await process_frame; await process_frame
		if not is_instance_valid(b): break
	for k in ["match", "info", "wear", "set", "help"]:
		main.menu.open(k); for i in 4: await process_frame
		var L: Array = []; for i in 7: L.append(now()); await press(JOY_BUTTON_DPAD_DOWN)
		print("t ", k, " walks over ", L); await press(JOY_BUTTON_B); for i in 3: await process_frame
		print("t   closed ", main.menu.kind == "", " then on ", now())
	for i in 3: await process_frame
	await press(JOY_BUTTON_DPAD_DOWN); print("t title ", now()); quit()
