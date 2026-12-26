class_name Arts extends RefCounted
## The abilities, as they look: each is a film recorded in the web game (films/<name>.res, see tools/export-fx-films.js) and shown where the rules say.
const ULT := {"giant": 1, "seapillar": 1, "greatbell": 1, "flood": 1, "belly": 1, "truedragon": 1, "tempest": 1, "volcano": 1, "cage": 1, "toll": 0, "fanbeat": 0} # 1: the blow leaves him now, 0: part of the film
static func film_name(e: Dictionary, team: float) -> String:
	var n := str(e.n)
	if n == "stamp": return "stamp_%d" % int(e.get("k", 0))
	if n == "palm" and e.get("great"): return "palm_great"
	if n == "windwall" and e.get("team") != team: return "windwall_1"
	return n
static func play(M: Match, e: Dictionary, u):
	var F := M.fx; var n := str(e.n); var x: float = e.x if e.get("x") != null else (u.x if u != null else 0.0); var z: float = e.z if e.get("z") != null else (u.z if u != null else 0.0); var d: float = e.d if e.get("d") != null else (u.dir if u != null else 0.0); var k := M.near(x, z)
	if n == "mark": return
	if ULT.has(n) or n == "palm" and e.get("great"):
		if u != null and strike(M, u, n, x, z, d): return
		if n in ["toll", "fanbeat"]: return
	if k <= 0: return
	var f := film_name(e, M.P.team)
	if not F.has_film(f): plain(M, e, u, x, z, d); return
	var P := F.film_of(f); var size: float = e.r if e.get("r") != null else (e.len if e.get("len") != null else 0.0); var s := 1.0
	if P.F.size > 0.0 and size > 0.0: s = clampf(size / P.F.size, 0.5, 2.0)
	F.film(f, x, z, d, s, M.views.all.get(u.id) if u != null else null, k)
# ---- ultimates: the film begins with the wind-up and waits for the rules before it strikes ----
static func windup(M: Match, u: Dictionary):
	var f := "ult_" + str(u.get("hid")); if not M.fx.has_film(f) or u.get("alt") is Array and u.alt.size() > 3 and u.alt[3]: return
	var c = u.get("casting"); var P := M.fx.film_of(f); var spot := P.F.ad > 0.0 and c != null; var x: float = c.x if spot else u.x; var z: float = c.z if spot else u.z; var d: float = c.d if c != null and c.get("d") != null else u.dir
	M.fx.film(f, x, z, d, 1.0, null, maxf(M.near(x, z), 0.05)); P.hold = P.F.fire; M.ults[u.id] = P
	if spot: P.off = P.transform.basis.inverse() * Vector3(u.x - x, 0, u.z - z) + Vector3(0, 0, P.F.ad)
static func strike(M: Match, u: Dictionary, n: String, x: float, z: float, d: float) -> bool:
	var P = M.ults.get(u.id)
	if P == null or not P.busy:
		if ULT.get(n) != 1 or M.near(x, z) <= 0: return false
		windup(M, u); P = M.ults.get(u.id)
		if P == null: return false
	if P.hold >= 0.0 and ULT.get(n) == 1: P.hold = -1.0; P.t = maxf(P.t, P.F.fire); P.place(x, z, d)
	return true
## until it strikes, the film goes where he goes; when he is stopped, so is the film
static func follow(M: Match):
	for id in M.ults.keys():
		var P: FilmPlay = M.ults[id]
		if not P.busy: M.ults.erase(id); continue
		if P.hold < 0.0: continue
		var u = M.by(id)
		if u == null or u.dead or u.get("casting") == null and P.t > 0.1 and P.t < P.F.fire - 0.02 or P.late > 0.35: P.end(); M.ults.erase(id); continue
		if P.F.ad == 0.0: var v = M.views.all.get(id); P.place(v.x if v else u.x, v.z if v else u.z, u.casting.d if u.get("casting") != null and u.casting.get("d") != null else u.dir)
## honest shapes in the hero's own colour, for anything that has no film
static func plain(M: Match, e: Dictionary, u, x: float, z: float, d: float):
	var F := M.fx; var h: String = u.D.col if u != null and u.get("D") else "#ffe0a0"; var a := F.col(h, 1.4); var b := F.col(h, 0.6); var w := F.col(h, 2.0)
	if e.get("len") != null: F.beam(x, z, d, 2.6, e.len, a, b, 0.5); F.wait(0.08, func(): F.impact(x + sin(d) * e.len, z + cos(d) * e.len, 2.0, h, h, 0.25, 6))
	elif e.get("r") != null: var r: float = e.r; F.ring(x, z, r * 1.15, w, a, 0.5); F.impact(x, z, minf(r, 6.0) * 0.8, h, h, 0.4 * M.near(x, z), 10)
	else: F.ring(x, z, 2.2, a, b, 0.4); F.burst({"x": x, "z": z, "y": 1.0, "n": 14, "c": [h, "#ffffff"], "k": 2.0, "sp": 5.0, "l": 0.5, "s": 0.35, "sh": "star"})
