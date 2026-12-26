extends SceneTree
## compiles every arena shader and says which fail: -s /tmp/sh.gd -- [prefix]
func _init():
	var a := OS.get_cmdline_user_args(); var pre := a[0] if a.size() > 0 else ""
	for f in DirAccess.get_files_at("res://shaders/arena"):
		if f.ends_with(".gdshader") and f.begins_with(pre): var s: Shader = load("res://shaders/arena/" + f); print("## ", f, " ", s.get_shader_uniform_list().size())
	quit()
