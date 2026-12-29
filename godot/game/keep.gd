class_name Keep extends RefCounted
## What the player has won, wears, has learnt and has set. Saved on the phone (user://keep.json). The rules are those of src/grow.js and src/wear.js.
const FILE := "user://keep.json"; const MAX := 10
static var S := {"wear": {"on": {}, "won": {}, "wins": {}, "hard": {}, "seen": {}, "charm": {}}, "grow": {"xp": {}, "kit": {}, "seen": {}}, "opt": {"far": 1.0, "aim": 1.0, "calm": false, "sound": true, "music": true, "sharp": 1.0, "numbers": false}, "sel": {"hero": "wukong", "mode": 3, "diff": 1, "map": "terrace"}, "coached": false}
static var fresh: Array = []; static var trial := {}; static var ready_ := false; static var file := FILE
static func B() -> Dictionary: return Dress.book()
static func load_():
	if ready_: return
	ready_ = true
	for f in [file, file + ".bak", "user://choices.json"]: # the last is where the first test app kept its choices
		if not FileAccess.file_exists(f): continue
		var j = JSON.parse_string(FileAccess.get_file_as_string(f))
		if not j is Dictionary: continue
		if f.ends_with("choices.json"): j = {"sel": j}
		for k in S:
			if S[k] is Dictionary: if j.get(k) is Dictionary: for q in S[k]: if j[k].has(q) and typeof(j[k][q]) in ([TYPE_FLOAT, TYPE_INT] if S[k][q] is float or S[k][q] is int else [typeof(S[k][q])]): S[k][q] = int(j[k][q]) if S[k][q] is int else j[k][q]
			if S[k] is bool and j.get(k) is bool: S[k] = j[k]
		break
	if not B().looks.has(S.sel.hero): S.sel.hero = "wukong"
	if not B().maps.has(S.sel.map): S.sel.map = "terrace"
	S.sel.mode = S.sel.mode if S.sel.mode in [0, 1, 3] else 3; S.sel.diff = clampi(S.sel.diff, 0, 2)
## first beside the old file, then in its place: a phone that dies in between loses nothing
static func save():
	var f := FileAccess.open(file + ".new", FileAccess.WRITE)
	if f == null: return
	f.store_string(JSON.stringify(S)); f.close(); var d := DirAccess.open("user://")
	if FileAccess.file_exists(file): d.rename(file, file + ".bak")
	d.rename(file + ".new", file)
static func opt(k: String): return S.opt[k]

# ---- levels of a hero ----
static func need(l: int) -> int: return 30 + 30 * l
static func at(xp: float) -> Dictionary:
	var l := 1
	while l < MAX and xp >= need(l): xp -= need(l); l += 1
	return {"l": l, "xp": 0 if l >= MAX else int(xp), "of": 0 if l >= MAX else need(l)}
static func lvl(h: String) -> int: return at(S.grow.xp.get(h, 0.0)).l
static func knows(h: String, i: int) -> bool: return lvl(h) >= (i + 1) * 2
## which version of each ability goes into a match. In Practice also those still locked
static func kit(h: String, practice := false) -> Array:
	var k: Array = S.grow.kit.get(h, [0, 0, 0, 0]); var t: Dictionary = trial.get(h, {}); var o: Array = []
	for i in 4: o.append(float(t[i]) if practice and t.has(i) else (1.0 if k[i] and knows(h, i) else 0.0))
	return o
static func use(h: String, i: int, v: int):
	if v and not knows(h, i):
		if not trial.has(h): trial[h] = {}
		trial[h][i] = 1; return
	if trial.has(h): trial[h].erase(i)
	if not S.grow.kit.has(h): S.grow.kit[h] = [0, 0, 0, 0]
	S.grow.kit[h][i] = v; S.grow.seen[h + str(i)] = 1; save()
static func title(h: String) -> String: var l := lvl(h); return B().titles[h][1] if l >= 10 else (B().titles[h][0] if l >= 5 else B().heroes[h].title)
static func order(l: int) -> int: return {2: 0, 4: 1, 6: 2, 8: 3}.get(l, -1)
## what a level brings: [kind, which, name, line]
static func gifts(h: String, l: int) -> Array:
	var G: Array = []; var i := order(l); var bare := h in ["tang", "dragon", "bone"]
	if i >= 0: G.append(["art", i, B().alts[h][i].n, "A second version of " + B().heroes[h].ab[i].n])
	for q in [["weapon", B().forge, "New look for your jewels" if bare else "New look for your weapon"], ["cloud", B().clouds, "New cloud to ride"]]: for k in q[1].size(): if q[1][k].get("lv", 0) == l: G.append([q[0], k, q[1][k].n, q[2]])
	if l == 5 or l == 10: G.append(["title", 2 if l == 10 else 1, B().titles[h][1 if l == 10 else 0], "New title"])
	if l == 10 and B().looks[h].size() > 4: G.append(["skin", 4, B().looks[h][4].n, "New armor"])
	return G
static func next(h: String) -> Array:
	for l in range(lvl(h) + 1, MAX + 1): var G := gifts(h, l); if G.size() > 0: return [l, G]
	return []
static func grown(s, u: Dictionary, won: bool, best: bool) -> Dictionary:
	var h: String = u.hid; var was: float = S.grow.xp.get(h, 0.0); var a := at(was); var n := roundi((45 + (45 if won else 0) + minf(45, u.k * 4 + u["as"] * 3 + (u.stats.heal + u.stats.shield + u.stats.guard) / 160.0) + (15 if best else 0)) * [0.85, 1.0, 1.25][int(s.o.diff)])
	S.grow.xp[h] = was + n; save(); var b := at(was + n); var G: Array = []
	for l in range(a.l + 1, b.l + 1): G.append_array(gifts(h, l))
	return {"n": n, "a": a, "b": b, "gifts": G}

# ---- what he owns and wears ----
static func slot_of(k: String) -> String: return B().trophies[k].slot
static func has(h: String, slot: String, v) -> bool:
	if not v: return true
	match slot:
		"charm": return S.wear.charm.has(v)
		"weapon": return lvl(h) >= int(B().forge[int(v)].lv)
		"cloud": return lvl(h) >= int(B().clouds[int(v)].lv)
		"skin": return lvl(h) >= MAX if int(v) == 4 else (S.wear.wins.get(h, 0) >= B().looks[h][int(v)].need or int(v) == 2 and S.wear.hard.get(h, 0) > 0 or int(v) == 3 and S.wear.hard.get(h, 0) > 1)
	return S.wear.won.has(v)
static func on(h: String) -> Dictionary:
	var o: Dictionary = S.wear.on.get(h, {}); var r := {}
	for k in ["skin", "weapon", "cloud"]: if o.get(k) and has(h, k, o[k]): r[k] = int(o[k])
	for k in ["head", "back", "charm"]: if o.get(k) and has(h, k, o[k]): r[k] = o[k]
	return r
static func key(h: String, slot: String, v) -> String: return slot + (h if slot in ["skin", "weapon", "cloud"] else "") + str(v)
static func put(h: String, slot: String, v):
	if not S.wear.on.has(h): S.wear.on[h] = {}
	S.wear.on[h][slot] = v
	if v: S.wear.seen[key(h, slot, v)] = 1
	save()
static func the(n: String) -> String: return n.get_slice(",", 0) if "," in n else "the " + n.trim_prefix("The ").trim_prefix("the ")
static func how(h: String, slot: String, v) -> String:
	var N: String = B().heroes[h].name; var M: Dictionary = B().maps
	match slot:
		"charm": var q: Dictionary = B().sets[v]; return "Beat %s in %s or %s in %s, on Hard." % [the(M[q.head].boss), M[q.head].n, the(M[q.back].boss), M[q.back].n]
		"weapon", "cloud": return "Reach level %d with %s. You are at %d." % [B()["forge" if slot == "weapon" else "clouds"][int(v)].lv, N, lvl(h)]
		"skin":
			if int(v) == 4: return "Reach level 10 with %s. You are at %d." % [N, lvl(h)]
			if int(v) == 3: return "Win 6 matches as %s (%d of 6), or two on Hard (%d of 2)." % [N, mini(int(S.wear.wins.get(h, 0)), 6), mini(int(S.wear.hard.get(h, 0)), 2)]
			return "Win a match as %s." % N if int(v) == 1 else "Win 3 matches as %s (%d of 3), or one on Hard." % [N, mini(int(S.wear.wins.get(h, 0)), 3)]
	return "Beat %s in %s. Your team must land the last blow." % [the(M[v].boss), M[v].n]
static func named(h: String, slot: String, v) -> String:
	match slot:
		"charm": return B().charms[v].n if v else "No charm"
		"weapon": return B().forge[int(v) if v else 0].n
		"cloud": return B().clouds[int(v) if v else 0].n
		"skin": return B().looks[h][int(v) if v else 0].n
	return B().trophies[v].n if v else ("Own headwear" if slot == "head" else "Nothing")
## a boss came over to the player's side
static func boss(map: String) -> bool:
	if S.wear.won.has(map): return false
	S.wear.won[map] = 1; fresh.append([slot_of(map), map]); save(); return true
## the same boss on Hard: the charm of its set
static func charm(map: String) -> String:
	for k in B().sets:
		var q: Dictionary = B().sets[k]
		if q.head == map or q.back == map:
			if S.wear.charm.has(k): return ""
			S.wear.charm[k] = 1; fresh.append(["charm", k]); save(); return k
	return ""
static func matched(h: String, won: bool, hard: bool) -> Array:
	var had := [has(h, "skin", 1), has(h, "skin", 2), has(h, "skin", 3)]
	if won:
		S.wear.wins[h] = S.wear.wins.get(h, 0) + 1
		if hard: S.wear.hard[h] = S.wear.hard.get(h, 0) + 1
	save(); var N := fresh; fresh = []
	for i in 3: if not had[i] and has(h, "skin", i + 1): N.append(["skin", i + 1])
	return N
## won, but not looked at yet
static func news(h: String) -> Array:
	var n := 0; var m := 0; var e: Dictionary = S.wear.seen
	for s in [["skin", 5], ["weapon", 4], ["cloud", 4]]: for i in range(1, s[1]): if has(h, s[0], i) and not e.has(key(h, s[0], i)): n += 1
	for k in S.wear.won: if not e.has(slot_of(k) + k): n += 1
	for k in S.wear.charm: if not e.has("charm" + k): n += 1
	for i in 4: if knows(h, i) and not S.grow.seen.has(h + str(i)): m += 1
	return [n, m]
static func set_with(slot: String, v) -> String:
	if v and slot in ["head", "back", "charm"]: for k in B().sets: if (k == v if slot == "charm" else B().sets[k][slot] == v): return k
	return ""
