shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled;
#include "fighter.gdshaderinc"
// The light around a glowing piece of armour: see hero_glow.gdshader
uniform float wide = 0.03; uniform float power = 0.4;
instance uniform vec4 g0 = vec4(1.0, 0.0, 0.0, 0.0); instance uniform vec4 g1 = vec4(0.0, 1.0, 0.0, 0.0); instance uniform vec4 g2 = vec4(0.0, 0.0, 1.0, 0.0); instance uniform float bone = 0.0;
varying vec3 at; varying vec3 lit;
void vertex() {
	at = VERTEX; vec3 c = COLOR.rgb * COLOR.rgb; lit = c * max(CUSTOM0.z * 4.0 - 0.6, 0.0) * 1.3; vec4 q = vec4(VERTEX + NORMAL * wide, 1.0); VERTEX = vec3(dot(g0, q), dot(g1, q), dot(g2, q)); NORMAL = vec3(dot(g0.xyz, NORMAL), dot(g1.xyz, NORMAL), dot(g2.xyz, NORMAL));
	posed(VERTEX, NORMAL, vec4(bone / 255.0, 0.0, 0.0, 0.0), vec4(1.0, 0.0, 0.0, 0.0), pose.xyz);
}
void fragment() {
	vec3 e = lit * breath(at); float m = max(e.r, max(e.g, e.b)); if (m < 0.02 || state.y > 0.3) { discard; }
	float f = abs(dot(normalize(NORMAL), VIEW)); ALBEDO = e * f * f * power;
}
