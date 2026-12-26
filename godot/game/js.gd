extends RefCounted
## What the translated rules (rules.gd) stand on: JavaScript's habits, spelled out, and the fast hand-written parts.
## Every number is a float. `MAP` holds the tables of the arena, made by tools/export-maps.js.

class JMap extends RefCounted: # a Map or a Set. Units are known by their id, because a Dictionary compares by contents
	var d := {}
	func k(x): return x.id if x is Dictionary and x.has("id") else x
	func has_(x): return d.has(k(x))
	func get_(x): var e = d.get(k(x)); return e[1] if e != null else null
	func set_(x, v): d[k(x)] = [x, v]; return self
	func add_(x): d[k(x)] = [x, x]; return self
	func delete_(x): return d.erase(k(x))

static var maps := {}
var MAP = null
const MapKit_S := 0.5
const MapKit_C := 2.0
var NAV_ := {"x": 0.0, "z": 0.0}

static func load_map(id: String) -> Dictionary:
	if maps.has(id): return maps[id]
	var m = JSON.parse_string(FileAccess.get_file_as_string("res://data/maps/%s.json" % id)); m = _floats(m)
	m.G.F = {}; maps[id] = m; return m
static func _floats(v):
	if v is int: return float(v)
	if v is String and v.length() == 17 and v[0] == "#": return v.substr(1).hex_decode().decode_double(0)
	if v is Array:
		for i in v.size(): v[i] = _floats(v[i])
	elif v is Dictionary:
		if v.has("b64"):
			var r := Marshalls.base64_to_raw(v.b64); return r.to_float32_array() if v.t == "f" else (r.to_int32_array() if v.t == "i" else r)
		for k in v: v[k] = _floats(v[k])
	return v
func setMap(id): MAP = load_map(id); return MAP
func MapKit_flip(m, p): return [p[0], -p[1]] if m.sym == "mirror" else [-p[0], -p[1]]

func clamp_(v, a, b): return a if v < a else (b if v > b else v)
func lerp_(a, b, t): return a + (b - a) * t
func hyp(x, z): return sqrt(x * x + z * z)
func dist(a, b): var x = a.x - b.x; var z = a.z - b.z; return sqrt(x * x + z * z)
func capD(x: float, z: float, ax: float, az: float, bx: float, bz: float, r0: float, r1: float) -> float:
	bx -= ax; bz -= az; var l := bx * bx + bz * bz; var t := clampf(((x - ax) * bx + (z - az) * bz) / (l if l != 0.0 else 1.0), 0.0, 1.0); var p := x - ax - bx * t; var q := z - az - bz * t
	return sqrt(p * p + q * q) - (r0 + (r1 - r0) * t)
func _table(A: PackedFloat32Array, x: float, z: float) -> float:
	var fx: float = (x + MAP.hx) * 2.0; var fz: float = (z + MAP.hz) * 2.0; var o := 0.0; var nx := int(MAP.nx); var mx := nx - 1.001; var mz: float = MAP.nz - 1.001
	if fx < 0.0: o -= fx; fx = 0.0
	elif fx > mx: o += fx - mx; fx = mx
	if fz < 0.0: o -= fz; fz = 0.0
	elif fz > mz: o += fz - mz; fz = mz
	var i := int(fx); var j := int(fz); var k := i + j * nx; var u := fx - i; var v := fz - j; var a := A[k]; var b := A[k + nx]
	return (a + (A[k + 1] - a) * u) * (1.0 - v) + (b + (A[k + nx + 1] - b) * u) * v + o * 0.5
func walkDist(x, z): return _table(MAP.walk, x, z)
func edgeDist(x, z): return _table(MAP.edge, x, z)
func navCell(x, z): return float(MAP.G.near[int(clampf(_i((x + MAP.hx) / 2.0), 0.0, MAP.cx - 1.0) + clampf(_i((z + MAP.hz) / 2.0), 0.0, MAP.cz - 1.0) * MAP.cx)])
func navField(c):
	var G: Dictionary = MAP.G; if G.F.has(c): return G.F[c]
	var n := int(G.n); var N := n + 1; var nb: PackedInt32Array = G.nb; var w: PackedInt32Array = G.w; var D := PackedInt32Array(); D.resize(n); D.fill(65535); var Q := PackedInt32Array(); Q.resize(N); var on := PackedByteArray(); on.resize(n); var h := 0; var t := 0; D[int(c)] = 0; Q[t] = int(c); t += 1
	while h != t:
		var i := Q[h]; h = (h + 1) % N; on[i] = 0; var d := D[i]
		for k in range(i * 8, i * 8 + 8):
			var j := nb[k]; if j < 0: continue
			var s := d + w[k]
			if s < D[j]:
				D[j] = s
				if on[j] == 0: on[j] = 1; Q[t] = j; t = (t + 1) % N
	G.F[c] = D; return D

## ---- JavaScript's habits ----
func _i(v) -> float: return float(int(v))
func _round(v) -> float: return floorf(v + 0.5)
func _num(v): return float(v) if v is String else v
func _s(v) -> String: return v if v is String else (str(int(v)) if v is float and v == floorf(v) and absf(v) < 1e15 else ("undefined" if v == null else str(v)))
func _type(v): return "function" if v is Callable else ("string" if v is String else ("number" if v is float else "object"))
func _same(a, b) -> bool: return is_same(a, b) or (a is StringName or b is StringName) and a == b
func _g(o, k):
	if o is Dictionary: return o.get(k)
	if o == null: return null
	if o is String: return o[int(k)] if int(k) < o.length() else null
	var i := int(k); if i < 0 or i >= o.size() or i != k: return null
	var v = o[i]; return float(v) if v is int else v
func _gn(o, k): # wanted as a number: what is missing is not a number, and every comparison with it is false
	var v = _g(o, k); return NAN if v == null else v
func _size(o): return o.get("size") if o is Dictionary else float(o.size())
func _put(o, k, v):
	if o is Array:
		var i := int(k); while o.size() <= i: o.append(null)
		o[i] = v
	else: o[k] = v
	return v
func _setb(b, v): b[0] = v; return v
func _ab(b, v): b[0] = b[0] if b[0] else v; return b[0]
func _incb(b, d, pre): var v = b[0]; b[0] = v + d; return b[0] if pre else v
func _incm(o, k, d, pre):
	var v = o.get(k) if o is Object else _g(o, k)
	if o is Object: o.set(k, v + d)
	else: _put(o, k, v + d)
	return v + d if pre else v
func _orset(o, k, v): var w = _g(o, k); return w if w else _put(o, k, v)
func _or(a, b): return a if a else b
func _nn(a, b): return a if a != null else b
func _and(a, f): return f.call() if a else a
func _orf(a, f): return a if a else f.call()
func _call(f, a: Array):
	var n: int = f.get_argument_count(); return f.callv(a if a.size() <= n else a.slice(0, n))
func _c(f, a, i, l): # the callback of an array method: value, index, list
	match f.get_argument_count():
		0: return f.call()
		1: return f.call(a)
		2: return f.call(a, float(i))
	return f.call(a, float(i), l)
func _assign(t, L):
	for o in L:
		if o == null: continue
		for k in o:
			if t is Object: t.set(k, o[k])
			else: t[k] = o[k]
	return t
func _keys(o): # whole numbers first and in order, then the rest as they were added
	if o == null: return []
	var A := []; var B := []
	for k in o:
		if k is float: A.append(k)
		else: B.append(k)
	A.sort(); return A + B
func _push(L, v): L.append(v); return float(L.size())
func _filter(L, f):
	var R := []; 
	for i in L.size():
		if _c(f, L[i], i, L): R.append(L[i])
	return R
func _find(L, f):
	for i in L.size():
		if _c(f, L[i], i, L): return L[i]
	return null
func _find_index(L, f):
	for i in L.size():
		if _c(f, L[i], i, L): return float(i)
	return -1.0
func _some(L, f):
	for i in L.size():
		if _c(f, L[i], i, L): return true
	return false
func _every(L, f):
	for i in L.size():
		if not _c(f, L[i], i, L): return false
	return true
func _map(L, f):
	var R := []; for i in L.size(): R.append(_c(f, L[i], i, L))
	return R
func _flat_map(L, f):
	var R := []
	for v in _map(L, f):
		if v is Array: R.append_array(v)
		else: R.append(v)
	return R
func _each(L, f):
	var i := 0
	while i < L.size(): _c(f, L[i], i, L); i += 1
func _reduce(L, f, a = null):
	var i := 0; if a == null: a = L[0]; i = 1
	while i < L.size(): a = _call(f, [a, L[i], float(i)]); i += 1
	return a
func _sort(L, f = null): # the same steps a browser takes for short lists, so that even a random order comes out the same
	var n: int = L.size(); if n < 2: return L
	if f == null: f = func(a, b): return -1.0 if _s(a) < _s(b) else (1.0 if _s(a) > _s(b) else 0.0)
	var two: bool = f.get_argument_count() > 1; var cmp := func(a, b): return f.call(a, b) if two else f.call()
	var run := 2; var down: bool = cmp.call(L[1], L[0]) < 0.0
	while run < n and (cmp.call(L[run], L[run - 1]) < 0.0) == down: run += 1
	if down:
		var h: Array = L.slice(0, run); h.reverse()
		for i in run: L[i] = h[i]
	for at in range(run, n):
		var v = L[at]; var a := 0; var b := at
		while a < b:
			var m := a + ((b - a) >> 1)
			if cmp.call(v, L[m]) < 0.0: b = m
			else: a = m + 1
		var k := at
		while k > a: L[k] = L[k - 1]; k -= 1
		L[a] = v
	return L
func _slice(L, a = 0.0, b = null): return L.slice(int(a), int(b) if b != null else L.size())
func _splice(L, a, n):
	a = int(a) if a >= 0 else maxi(0, L.size() + int(a)); var R := []; n = mini(L.size() - a, int(minf(n, 1e9))); 
	for i in n: R.append(L[a]); L.remove_at(a)
	return R
func _has(L, v) -> bool:
	if L is String: return L.contains(v)
	for x in L:
		if is_same(x, v): return true
	return false
func _index(L, v):
	for i in L.size():
		if is_same(L[i], v): return float(i)
	return -1.0
func _concat(L, M): return L + (M if M is Array else [M])
func _join(L, s = ","): return s.join(L.map(func(v): return _s(v)))
func _reverse(L): L.reverse(); return L
func _pop(L): return L.pop_back()
func _shift(L): return L.pop_front()
func _fill(L, v): L.fill(v); return L
func _zeros(n): var L := []; L.resize(int(n)); L.fill(0.0); return L
func _from(o, f):
	var R := []
	for i in int(o.length): R.append(_call(f, [null, float(i)]))
	return R
func _mina(L): return L.min()
func _maxa(L): return L.max()
