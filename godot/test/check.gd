extends SceneTree
func _init():
	for f in OS.get_cmdline_user_args(): print(f, " ", load(f) != null)
	quit()
