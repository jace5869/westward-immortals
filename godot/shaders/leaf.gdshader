shader_type spatial;
render_mode ambient_light_disabled, cull_disabled, specular_disabled;
#include "common.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap, repeat_disable; uniform float amp = 0.035; uniform float thin = 0.55;
varying vec3 wp; varying vec3 wn; varying vec4 hz;
void vertex() { float ph = MODEL_MATRIX[3].x * 0.7 + MODEL_MATRIX[3].z * 0.5, a = TIME * wind.z, h = max(0.0, VERTEX.y); vec3 p = VERTEX; VERTEX += vec3(sin(a * 1.1 + ph + h * 0.3), sin(a * 2.7 + ph + p.x * 2.0 + p.z * 1.7) * 0.4, cos(a * 0.9 + ph)) * amp * (0.3 + h * 0.35) + NORMAL * sin(a * 3.6 + p.x * 5.0 + p.y * 4.0) * amp * 0.45; wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; wn = normalize(MODEL_NORMAL_MATRIX * NORMAL); hz = haze_at(wp, CAMERA_POSITION_WORLD); }
void fragment() { if (gone(wp, FRAGCOORD.xy, CAMERA_POSITION_WORLD)) { discard; } vec4 t = texture(tex, UV); ALPHA = t.a; ALPHA_SCISSOR_THRESHOLD = 0.42; if (!FRONT_FACING) { NORMAL = -NORMAL; } vec3 n = normalize(wn), base = t.rgb * COLOR.rgb; float sh = far_shadow(wp), th = clamp(dot(normalize(wp - CAMERA_POSITION_WORLD), sun_dir) * 0.5 + 0.5, 0.0, 1.0); vec4 lm = lamp_at(wp); ALBEDO = base * sh * mix(0.6, 1.0, COLOR.a); ROUGHNESS = 1.0; EMISSION = base * (soft_light(n) * COLOR.a + lm.rgb + sun_col * th * th * thin * sh * IPI); FOG = hz; }
