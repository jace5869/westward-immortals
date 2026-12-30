#include "common.gdshaderinc"
// Fighters. Their movement is a table of bone matrices (models/<id>.res): one row per picture, three texels per bone.
uniform sampler2D pose_t : filter_linear, repeat_disable;
#ifdef TROOP
	uniform vec3 rim = vec3(1.0, 0.85, 0.6); uniform float rim_k = 0.5; uniform vec3 tint = vec3(1.0);
#else
	instance uniform vec4 pose = vec4(0.0); // picture now, picture before, how much of the one before, 0
	instance uniform vec4 state = vec4(0.0); // hit flash, dissolve, tint, 0
	instance uniform vec3 rim = vec3(1.0, 0.85, 0.6); instance uniform float rim_k = 0.75; instance uniform vec3 tint = vec3(1.0);
#endif
void bones(vec4 at, vec4 w, float row, out vec4 a, out vec4 b, out vec4 c) {
	vec2 px = 1.0 / vec2(textureSize(pose_t, 0)); float y = (row + 0.5) * px.y; a = b = c = vec4(0.0);
	for (int i = 0; i < 4; i++) { if (w[i] > 0.0) { float x = floor(at[i] * 255.0 + 0.5) * 3.0 + 0.5; a += textureLod(pose_t, vec2(x * px.x, y), 0.0) * w[i]; b += textureLod(pose_t, vec2((x + 1.0) * px.x, y), 0.0) * w[i]; c += textureLod(pose_t, vec2((x + 2.0) * px.x, y), 0.0) * w[i]; } }
}
void posed(inout vec3 v, inout vec3 n, vec4 at, vec4 w, vec3 p) {
	w /= w.x + w.y + w.z + w.w; vec4 a, b, c; bones(at, w, p.x, a, b, c); if (p.z > 0.004) { vec4 d, e, f; bones(at, w, p.y, d, e, f); a = mix(a, d, p.z); b = mix(b, e, p.z); c = mix(c, f, p.z); }
	vec4 q = vec4(v, 1.0); v = vec3(dot(a, q), dot(b, q), dot(c, q)); n = normalize(vec3(dot(a.xyz, n), dot(b.xyz, n), dot(c.xyz, n)));
}
float grain(vec3 p) { p = fract(p * 0.3183099 + 0.1) * 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
// light from the edge: one hard band on the side the sun is on (and a faint soft one all round), and a glow when struck
vec3 edge(vec3 base, vec3 N, vec3 V, vec3 S, float lit, vec3 col, float k) { float v = clamp(dot(N, V), 0.0, 1.0), r = pow(1.0 - v, 3.2), h = smoothstep(0.62, 0.68, 1.0 - v) * smoothstep(-0.05, 0.18, dot(N, S)); return (col * 0.5 + sun_col * 0.5) * (base * 0.7 + 0.18) * (h * 0.95 + r * 0.2) * k * (0.35 + 0.65 * lit) + base * (0.07 + 0.13 * v); }
// Light drawn as a cel: two flat tones of light and one of shade, with a thin warm line where they meet (as TOON in src/sculpt.js)
vec3 cel_turn(float ndl) { float c1 = smoothstep(0.06, 0.11, ndl), c2 = smoothstep(0.6, 0.65, ndl); return vec3(c1 * (0.8 + 0.2 * c2)) + vec3(0.16, 0.04, 0.0) * c1 * (1.0 - smoothstep(0.11, 0.2, ndl)); }
// how much of a corner belongs to the head (bone b): a face keeps its soft turn, and the ink line stays off it
float head_share(vec4 at, vec4 w, float b) { vec4 i = floor(at * 255.0 + 0.5); float h = 0.0; for (int k = 0; k < 4; k++) { if (abs(i[k] - b) < 0.5) { h += w[k]; } } return h / max(w.x + w.y + w.z + w.w, 1e-4); }
vec3 struck(vec3 N, vec3 V, float f) { return vec3(1.0, 0.40, 0.10) * f * (0.28 + 0.72 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.2)) * 0.62; }

// light that lives: everything that glows breathes, and a brighter band climbs through it now and then (as in src/sculpt.js)
float wi_noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(grain(i), grain(i + vec3(1.0, 0.0, 0.0)), f.x), mix(grain(i + vec3(0.0, 1.0, 0.0)), grain(i + vec3(1.0, 1.0, 0.0)), f.x), f.y), mix(mix(grain(i + vec3(0.0, 0.0, 1.0)), grain(i + vec3(1.0, 0.0, 1.0)), f.x), mix(grain(i + vec3(0.0, 1.0, 1.0)), grain(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
float breath(vec3 p) { return 0.84 + 0.2 * sin(TIME * 2.1 + p.y * 4.0) + 0.55 * pow(max(0.0, sin(p.y * 2.5 - TIME * 1.3)), 16.0); }
// the light an armour carries through its plates. gw: which kind (1 cracks, 2 seams between scales, 3 veins, 4 stars), strength, speed, fineness
float plate_light(vec3 p, vec4 gw) {
	float k = gw.x, s = gw.w, t = TIME * gw.z, g;
	if (k < 1.5) { float n = wi_noise(p * s) * 0.7 + wi_noise(p * s * 2.3 + 7.0) * 0.3; g = smoothstep(0.06, 0.0, abs(n - 0.5)) * (0.6 + 0.4 * sin(t * 2.0 + n * 24.0)); }
	else if (k < 2.5) { vec2 q = vec2((p.x + p.z * 0.4) * 1.5, p.y * 1.2) * s; q.x += 0.5 * floor(q.y); vec2 f = fract(q) - 0.5; g = smoothstep(0.075, 0.0, abs(length(vec2(f.x, f.y - 0.5)) - 0.52)) * (0.16 + 0.84 * pow(0.5 + 0.5 * sin(t * 1.6 - p.y * 5.0 + p.x * 2.0), 3.0)); }
	else if (k < 3.5) { float w = sin(p.y * s * 2.0 + sin(p.x * s * 1.3 + t) * 1.6 + sin(p.z * s * 1.7 - t * 0.7) * 1.6 - t * 2.0); g = smoothstep(0.78, 1.0, w); }
	else { vec3 c = floor(p * s * 3.0), f = fract(p * s * 3.0) - 0.5; float h = grain(c); g = step(0.84, h) * smoothstep(0.42, 0.04, length(f)) * (0.45 + 0.55 * sin(t * 3.0 + h * 50.0)); }
	return g;
}
#ifdef PAINTED
// The cel, with highlights that have a hard edge. A face (face_w) keeps the soft, painted turn: hard shade across a nose and a mouth reads as dirt
varying float face_w;
void light() {
	float ndl = dot(NORMAL, LIGHT), wr = clamp((ndl + 0.22) / 1.22, 0.0, 1.0);
	vec3 soft = vec3(mix(wr * wr * (1.6 - 0.6 * wr), smoothstep(0.03, 0.4, wr) * (0.8 + 0.2 * wr), 0.5)) + vec3(0.13, 0.03, 0.0) * smoothstep(-0.3, 0.0, ndl) * smoothstep(0.3, 0.0, ndl);
	DIFFUSE_LIGHT += LIGHT_COLOR * ATTENUATION * mix(cel_turn(ndl), soft, face_w) * (1.0 / PI);
	if (ndl > 0.0 && ROUGHNESS < 0.74) {
		float ndh = max(dot(NORMAL, normalize(VIEW + LIGHT)), 0.0), a = ROUGHNESS, th = 1.0 - a * a * 0.5 - 0.003;
		SPECULAR_LIGHT += LIGHT_COLOR * ATTENUATION * SPECULAR_AMOUNT * 2.0 * mix(vec3(0.04), ALBEDO, METALLIC) * smoothstep(th - 0.01, th + 0.01, ndh) * smoothstep(0.0, 0.12, ndl) * mix(2.4, 0.6, a) * (1.0 - smoothstep(0.5, 0.78, a)) * (1.0 / PI);
	}
}
#endif
