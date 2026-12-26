class_name Film extends RefCounted
## The web game's last step from light to picture (src/post.js: film curve, shadow lift, grade, contrast), kept as one small
## colour table per arena. Godot squeezes the light with a Reinhard curve first (white = WHITE); the table undoes that and
## does the whole of our own curve in a single texture read, which costs a phone next to nothing.
const N := 48
const WHITE := 2.0 # the phone renderer keeps light up to 2, so nothing is lost above it
static func lin(s: float) -> float: return s / 12.92 if s <= 0.04045 else pow((s + 0.055) / 1.055, 2.4)
static func srgb(c: float) -> float: return c * 12.92 if c <= 0.0031308 else 1.055 * pow(c, 1.0 / 2.4) - 0.055
static func unsqueeze(y: float) -> float: # the other way through (c + c²/w²) / (1 + c)
	var a := 1.0 / (WHITE * WHITE); var b := 1.0 - y; return (-b + sqrt(b * b + 4.0 * a * y)) / (2.0 * a)
static func fit(x: float) -> float: return clampf((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0)
static func film(x: Vector3) -> Vector3:
	var r := fit(0.88 * x.x + 0.07 * x.y + 0.05 * x.z); var g := fit(0.05 * x.x + 0.88 * x.y + 0.07 * x.z); var b := fit(0.05 * x.x + 0.07 * x.y + 0.88 * x.z)
	return Vector3(1.145 * r - 0.083 * g - 0.056 * b, -0.059 * r + 1.146 * g - 0.084 * b, -0.059 * r - 0.085 * g + 1.146 * b).clamp(Vector3.ZERO, Vector3.ONE)
## one colour of light → one colour on the screen (0–1, as the screen wants it)
static func grade(c: Vector3, L: Dictionary) -> Vector3:
	const W := Vector3(0.27, 0.62, 0.11); c *= 1.0 + 0.75 * exp(-c.dot(W) * 16.0); var mx := maxf(c.x, maxf(c.y, c.z)); c = film(c).lerp(c * (fit(mx) / maxf(mx, 1e-4)), 0.3)
	var l := c.dot(W); var s: float = L.sat * (1.0 - 0.28 * smoothstep(0.55, 1.0, maxf(c.x, maxf(c.y, c.z)) - minf(c.x, minf(c.y, c.z)))); var g := Vector3(l, l, l); c = (g + (c - g) * s).max(Vector3.ZERO)
	c = (c * Vector3(L.lo[0], L.lo[1], L.lo[2])).lerp(c * Vector3(L.hi[0], L.hi[1], L.hi[2]), smoothstep(0.04, 0.6, l)); var k: float = L.post.contrast
	return Vector3(clampf((srgb(c.x) - 0.46) * k + 0.46, 0, 1), clampf((srgb(c.y) - 0.46) * k + 0.46, 0, 1), clampf((srgb(c.z) - 0.46) * k + 0.46, 0, 1))
static func table(L: Dictionary) -> ImageTexture3D:
	var im: Array[Image] = []; var v: Array[float] = []; for i in N: v.append(unsqueeze(lin(float(i) / (N - 1))))
	for z in N:
		var b := PackedByteArray(); b.resize(N * N * 3); var p := 0
		for y in N: for x in N: var c := grade(Vector3(v[x], v[y], v[z]), L); b[p] = roundi(c.x * 255); b[p + 1] = roundi(c.y * 255); b[p + 2] = roundi(c.z * 255); p += 3
		im.append(Image.create_from_data(N, N, false, Image.FORMAT_RGB8, b))
	var t := ImageTexture3D.new(); t.create(Image.FORMAT_RGB8, N, N, N, false, im); return t
