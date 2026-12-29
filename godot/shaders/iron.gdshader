shader_type spatial;
render_mode unshaded, cull_back;
#include "common.gdshaderinc"
// polished iron and cast gold, lit by the arena's sun and sky. glow = how hot it is
instance uniform float glow = 0.0; varying vec3 wp; varying vec3 wn;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; wn = normalize(MODEL_NORMAL_MATRIX * NORMAL); }
void fragment() { vec3 N = normalize(wn), V = normalize(CAMERA_POSITION_WORLD - wp), R = reflect(-V, N), H = normalize(V + sun_dir); float gold = step(0.3, COLOR.r), nl = max(dot(N, sun_dir), 0.0), sp = pow(max(dot(N, H), 0.0), 60.0), f = pow(1.0 - max(dot(N, V), 0.0), 3.0); vec3 b = COLOR.rgb; ALBEDO = b * (soft_light(N) * 2.0 + sun_col * nl * 0.75 + mix(hemi_b * 2.0, hz0.rgb, smoothstep(-0.2, 0.6, R.y)) * 0.75) + mix(vec3(0.4), b, gold) * sun_col * sp * 0.9 + hz0.rgb * f * 0.1 + vec3(1.0, 0.4, 0.08) * glow * (0.05 + gold * 0.22 + f * 0.6); }
