// A spark, a puff, a petal. Everything about its flight is written once, when it is born; the graphics chip works out the rest.
// The instance's matrix carries: where it starts | its speed | size then, size later, seconds it lives | how fast it slows, its weight, its spin
global uniform float fx_t; global uniform vec3 sun_col; global uniform vec3 hemi_a;
varying vec4 kD; varying float al0;
void vertex() {
	vec3 p = MODEL_MATRIX[3].xyz, v = MODEL_MATRIX[0].xyz, s = MODEL_MATRIX[1].xyz, d = MODEL_MATRIX[2].xyz; float t = fx_t - INSTANCE_CUSTOM.x, k = t / max(s.z, 0.001);
	if (t < 0.0 || k >= 1.0) { POSITION = vec4(0.0, 0.0, -2.0, 1.0); al0 = 0.0; }
	else {
		float e = (1.0 - exp(-d.x * t)) / d.x; p += v * e; p.y -= d.y / d.x * (t - e); if (d.y > 0.0) { p.y = max(p.y, 0.05); }
		float z = mix(s.x, s.y, 1.0 - (1.0 - k) * (1.0 - k)); vec4 c = VIEW_MATRIX * vec4(p, 1.0); c.xy += VERTEX.xy * z; POSITION = PROJECTION_MATRIX * c;
		al0 = INSTANCE_CUSTOM.w * (k < 0.12 ? k / 0.12 : 1.0) * (1.0 - pow(k, 2.2)); kD = vec4(UV * 2.0 - 1.0, INSTANCE_CUSTOM.y, INSTANCE_CUSTOM.z + d.z * t);
	}
}
float shape(out float up) {
	vec2 u = kD.xy; up = -u.y; float s = sin(kD.w), c = cos(kD.w); u = mat2(vec2(c, -s), vec2(s, c)) * u; float r = length(u);
	if (kD.z < 0.5) { return pow(max(0.0, 1.0 - r), 1.7); }
	if (kD.z < 1.5) { float d = min(r - 0.44, min(length(u - vec2(0.42, 0.12)) - 0.38, length(u + vec2(0.42, 0.16)) - 0.36)); d = min(d, min(length(u - vec2(-0.1, 0.44)) - 0.38, length(u - vec2(0.12, -0.44)) - 0.35)); return smoothstep(0.1, -0.3, d); }
	if (kD.z < 2.5) { return step(abs(u.y) * 2.4 + u.x * u.x, 0.85); }
	if (kD.z < 3.5) { float a = max(0.0, 1.0 - abs(u.x) * 1.02) * max(0.0, 1.0 - abs(u.y) * 7.0); return max(a, max(0.0, 1.0 - abs(u.y) * 1.02) * max(0.0, 1.0 - abs(u.x) * 7.0)); }
	return step(abs(u.x) + abs(u.y) * 2.2, 0.9);
}
