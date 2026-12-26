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
// light from the edge, strongest on the side the sun is on, and a glow when struck
vec3 edge(vec3 base, vec3 N, vec3 V, vec3 S, float lit, vec3 col, float k) { float v = clamp(dot(N, V), 0.0, 1.0), r = pow(1.0 - v, 3.2), l = smoothstep(-0.35, 0.75, dot(N, S)); return (col * 0.5 + sun_col * 0.5) * (base * 0.7 + 0.18) * r * k * (0.35 + 1.5 * l) * (0.35 + 0.65 * lit) + base * (0.07 + 0.13 * v); }
vec3 struck(vec3 N, vec3 V, float f) { return vec3(1.0, 0.40, 0.10) * f * (0.28 + 0.72 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.2)) * 0.62; }
