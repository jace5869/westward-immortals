extends SceneTree
## compiles every arena shader and says which fail: -s test/arena_shaders.gd -- [prefix, or all] [folder: arena, film]
func _init():
	var a := OS.get_cmdline_user_args(); var pre := a[0] if a.size() > 0 else ""
	var dir := "res://shaders/%s/" % (a[1] if a.size() > 1 else "arena")
	for f in DirAccess.get_files_at(dir):
		if f.ends_with(".gdshader") and (f.begins_with(pre) or pre == "all"): var s: Shader = load(dir + f); print("## ", f, " ", s.get_shader_uniform_list().size())
	quit()
