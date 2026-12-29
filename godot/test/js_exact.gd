extends "res://game/js.gd"
## The same arithmetic in both languages, so that a whole match can be compared digit by digit. Only used by the parity test.
class XM:
	const T := 6.283185307179586
	static func sin_(x: float) -> float:
		x -= floorf(x / T + 0.5) * T; var s := 1.0
		if x < 0.0: x = -x; s = -1.0
		if x > T / 4.0: x = T / 2.0 - x
		var y := x * x; return s * x * (1.0 - y / 6.0 * (1.0 - y / 20.0 * (1.0 - y / 42.0 * (1.0 - y / 72.0 * (1.0 - y / 110.0 * (1.0 - y / 156.0 * (1.0 - y / 210.0)))))))
	static func cos_(x: float) -> float: return sin_(x + T / 4.0)
	static func at_(x: float) -> float: # 0..1
		var k := 0
		while k < 3: x = x / (1.0 + sqrt(1.0 + x * x)); k += 1
		var y := x * x; return 8.0 * x * (1.0 - y * (1.0 / 3.0 - y * (1.0 / 5.0 - y * (1.0 / 7.0 - y * (1.0 / 9.0 - y / 11.0)))))
	static func atan2_(y: float, x: float) -> float:
		var a := absf(y); var b := absf(x); if a == 0.0 and b == 0.0: return 0.0
		var r := at_(a / b) if a <= b else T / 4.0 - at_(b / a)
		if x < 0.0: r = T / 2.0 - r
		return -r if y < 0.0 else r
	static func exp_(x: float) -> float:
		var y := x / 1024.0; var r := 1.0 + y * (1.0 + y / 2.0 * (1.0 + y / 3.0 * (1.0 + y / 4.0))); var k := 0
		while k < 10: r *= r; k += 1
		return r
	static func log_(x: float) -> float:
		var k := 0.0
		while x > 1.5: x /= 2.0; k += 1.0
		while x < 0.75: x *= 2.0; k -= 1.0
		var z := (x - 1.0) / (x + 1.0); var y := z * z
		return k * 0.6931471805599453 + 2.0 * z * (1.0 + y * (1.0 / 3.0 + y * (1.0 / 5.0 + y * (1.0 / 7.0 + y * (1.0 / 9.0 + y * (1.0 / 11.0 + y / 13.0))))))
	static func pow_(a: float, b: float) -> float: return 0.0 if a <= 0.0 else exp_(b * log_(a))
