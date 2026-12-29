extends SceneTree
## How sharp the field is drawn on a phone that is slow now and then: godot --headless --path godot -s test/suit.gd
## Plays ten minutes a second at a time on three made-up phones and says what the rule did.
func run(name: String, top: float, f: Callable) -> Array:
	var res := top; var calm := 0.0; var wait: Array = [0.0, 30.0, 0.0]; var downs := 0; var ups := 0; var low := top; var sum := 0.0
	for t in 600:
		var r := Hud.suited(res, top, f.call(t, res), calm, wait)
		if r[0] < res: downs += 1
		if r[0] > res: ups += 1
		res = r[0]; calm = r[1]; wait = r[2]; low = minf(low, res); sum += res
	print("t ", name, ": ends at ", snappedf(res, 0.01), ", lowest ", snappedf(low, 0.01), ", mean ", snappedf(sum / 600.0, 0.01), ", steps down ", downs, ", up ", ups)
	return [res, low, sum / 600.0, downs, ups]
func _initialize():
	var bad := 0
	# fast phone with one slow moment (seconds 100 to 103): must be back at full sharpness, after one step down
	var a := run("one slow moment", 1.0, func(t, res): return 38.0 if t >= 100 and t < 104 else 60.0)
	if a[0] < 0.99 or a[3] < 1 or a[4] < 1 or a[2] < 0.95: bad += 1; print("t WRONG: did not come back, or too slowly")
	# phone that holds 60 only up to 80%: must settle there, and try the step above less and less often
	var b := run("holds 80% only", 1.0, func(t, res): return 60.0 if res <= 0.81 else 44.0)
	if b[2] < 0.76 or b[2] > 0.84 or b[3] > 8: bad += 1; print("t WRONG: restless or too soft")
	# slow phone, 40 frames at any sharpness: goes to the floor and stays, as before
	var c := run("always slow", 1.0, func(t, res): return 40.0)
	if c[0] > 0.51 or c[4] > 0: bad += 1; print("t WRONG: slow phone")
	# smooth phone: nothing happens
	var d := run("always smooth", 0.75, func(t, res): return 60.0)
	if d[3] + d[4] > 0 or absf(d[0] - 0.75) > 0.001: bad += 1; print("t WRONG: smooth phone")
	print("t suit: ", "ok" if bad == 0 else "%d wrong" % bad); quit(1 if bad else 0)
