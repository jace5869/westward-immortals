#include "common.gdshaderinc"
// A modelled piece of an ability: a bell, a skull, a claw, a horse. Painted corners and the light the fighters stand in.
#ifdef FIGURE
uniform sampler2D pose_t : filter_linear, repeat_disable;
#endif
instance uniform vec4 pose = vec4(0.0); // row now, row next, how much of the next
instance uniform vec4 state = vec4(0.0, 0.0, 0.0, 1.0); // hit flash, dissolve, tint, strength
instance uniform vec3 rim = vec3(1.0, 0.85, 0.6); instance uniform float rim_k = 0.75; instance uniform vec3 tint = vec3(1.0);
varying vec3 mre; varying vec3 at; varying vec3 wp; varying vec4 hz;
#ifdef FIGURE
void bones(vec4 b4, vec4 w, float row, out vec4 a, out vec4 b, out vec4 c) {
	vec2 px = 1.0 / vec2(textureSize(pose_t, 0)); float y = (row + 0.5) * px.y; a = b = c = vec4(0.0);
	for (int i = 0; i < 4; i++) { if (w[i] > 0.0) { float x = floor(b4[i] * 255.0 + 0.5) * 3.0 + 0.5; a += textureLod(pose_t, vec2(x * px.x, y), 0.0) * w[i]; b += textureLod(pose_t, vec2((x + 1.0) * px.x, y), 0.0) * w[i]; c += textureLod(pose_t, vec2((x + 2.0) * px.x, y), 0.0) * w[i]; } }
}
#endif
void vertex() {
	mre = CUSTOM0.xyz * vec3(1.0, 1.0, 4.0); at = VERTEX;
#ifdef FIGURE
	vec4 a, b, c, w = CUSTOM2 / (CUSTOM2.x + CUSTOM2.y + CUSTOM2.z + CUSTOM2.w); bones(CUSTOM1, w, pose.x, a, b, c); vec4 q = vec4(VERTEX, 1.0); VERTEX = vec3(dot(a, q), dot(b, q), dot(c, q)); NORMAL = normalize(vec3(dot(a.xyz, NORMAL), dot(b.xyz, NORMAL), dot(c.xyz, NORMAL)));
#endif
	wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; hz = haze_at(wp, CAMERA_POSITION_WORLD);
}
float grain(vec3 p) { p = fract(p * 0.3183099 + 0.1) * 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
