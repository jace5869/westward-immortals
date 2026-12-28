shader_type spatial;
render_mode unshaded, blend_add, cull_back, depth_draw_never, shadows_disabled, fog_disabled;
#include "fighter.gdshaderinc"
// The light around what glows on a hero: the same shape a little larger, drawn as light only, fading to its edge. It stands in for bloom, which a phone's picture cannot carry.
uniform float wide = 0.035; uniform float power = 0.34; uniform vec4 face = vec4(0.0, 9.0, 0.0, 0.0); // where the eyes are: they keep their light to themselves
instance uniform vec4 glow = vec4(0.0, 0.0, 1.0, 10.0); instance uniform vec3 glow_c = vec3(1.0);
varying vec3 at; varying vec4 lit; // rgb: the corner's own glow (eyes and faint trims keep their light to themselves), a: how much of the armour's light it carries
void vertex() { at = VERTEX; vec3 c = COLOR.rgb * COLOR.rgb; lit = vec4(c * max(CUSTOM0.z * 4.0 - 0.9, 0.0) * 1.5, (1.0 - COLOR.a) * glow.y); if (distance(at, face.xyz) < face.w) { lit.rgb = vec3(0.0); } posed(VERTEX, NORMAL, CUSTOM1, CUSTOM2, pose.xyz); VERTEX += NORMAL * wide; }
void fragment() {
	vec3 e = lit.rgb * breath(at); if (lit.a > 0.004) { e += glow_c * plate_light(at, glow) * lit.a; }
	float m = max(e.r, max(e.g, e.b)); if (m < 0.02 || state.y > 0.3) { discard; }
	float f = clamp(dot(normalize(NORMAL), VIEW), 0.0, 1.0); ALBEDO = e * f * f * power;
}
