shader_type spatial;
render_mode unshaded, cull_front, shadows_disabled, skip_vertex_transform;
#include "fighter.gdshaderinc"
// The ink line round what is worn: see hero_ink.gdshader
uniform float wide = 1.0;
instance uniform vec4 g0 = vec4(1.0, 0.0, 0.0, 0.0); instance uniform vec4 g1 = vec4(0.0, 1.0, 0.0, 0.0); instance uniform vec4 g2 = vec4(0.0, 0.0, 1.0, 0.0); instance uniform float bone = 0.0;
varying vec3 ink; varying vec4 hz;
void vertex() {
	vec4 v = vec4(VERTEX, 1.0); VERTEX = vec3(dot(g0, v), dot(g1, v), dot(g2, v)); NORMAL = vec3(dot(g0.xyz, NORMAL), dot(g1.xyz, NORMAL), dot(g2.xyz, NORMAL));
	posed(VERTEX, NORMAL, vec4(bone / 255.0, 0.0, 0.0, 0.0), vec4(1.0, 0.0, 0.0, 0.0), pose.xyz);
	vec3 q = (MODELVIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, n = normalize(mat3(MODELVIEW_MATRIX) * NORMAL); float k = wide * clamp(-q.z * 0.0015, 0.004, 0.055) * (1.0 - smoothstep(0.5, 1.2, CUSTOM0.z * 4.0));
	hz = haze_at((INV_VIEW_MATRIX * vec4(q, 1.0)).xyz, CAMERA_POSITION_WORLD); q += n * k; q.z -= k * 0.5; VERTEX = q; NORMAL = n;
	vec3 c = COLOR.rgb * COLOR.rgb; ink = c / max(max(c.r, max(c.g, c.b)), 0.02) * 0.03 + vec3(0.006, 0.003, 0.006); // dark, with a breath of the colour under it
}
void fragment() { if (state.y > 0.0) { discard; } ALBEDO = ink; FOG = hz; }
