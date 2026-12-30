shader_type spatial;
render_mode unshaded, cull_front, shadows_disabled, skip_vertex_transform;
#include "fighter.gdshaderinc"
// The ink line round a hero or a boss: the same shape pushed out a little and drawn inside-out, in a dark tone of the colour under it
// (as inkMaterial in src/sculpt.js). It is set back from the eye, and more on the head (head_b: which bone the head is), so that it
// shows round the outside and does not creep into noses, mouths and folds.
uniform float head_b = -1.0; uniform float wide = 1.0;
varying vec3 ink; varying vec4 hz;
void vertex() {
	float hd = head_share(CUSTOM1, CUSTOM2, head_b); posed(VERTEX, NORMAL, CUSTOM1, CUSTOM2, pose.xyz);
	vec3 q = (MODELVIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, n = normalize(mat3(MODELVIEW_MATRIX) * NORMAL); float k = wide * clamp(-q.z * 0.0015, 0.004, 0.055) * (1.0 - smoothstep(0.5, 1.2, CUSTOM0.z * 4.0)); // what glows keeps its light: no line round it
	hz = haze_at((INV_VIEW_MATRIX * vec4(q, 1.0)).xyz, CAMERA_POSITION_WORLD); q += n * k * (1.0 - 0.4 * hd); q.z -= k * (0.5 + 3.0 * hd); VERTEX = q; NORMAL = n;
	vec3 c = COLOR.rgb * COLOR.rgb; ink = c / max(max(c.r, max(c.g, c.b)), 0.02) * 0.03 + vec3(0.006, 0.003, 0.006); // dark, with a breath of the colour under it
}
void fragment() { if (state.y > 0.0) { discard; } ALBEDO = ink; FOG = hz; }
