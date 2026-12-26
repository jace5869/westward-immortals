shader_type spatial;
render_mode ambient_light_disabled, cull_disabled, specular_disabled;
#include "common.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap, repeat_disable; uniform float h = 3.0;
varying vec3 wp; varying vec3 wn; varying vec4 hz;
void vertex() { float d = 1.0 - UV.y, a = TIME * wind.z * 2.0 + MODEL_MATRIX[3].x + MODEL_MATRIX[3].z; VERTEX.z += (sin(a + d * 4.5 + UV.x * 2.0) * 0.2 + sin(a * 0.6) * 0.18) * d * h / 3.0; VERTEX.x += sin(a * 0.7 + d * 2.0) * 0.05 * d; wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; wn = normalize(MODEL_NORMAL_MATRIX * NORMAL); hz = haze_at(wp, CAMERA_POSITION_WORLD); }
void fragment() { vec3 base = texture(tex, vec2(UV.x, 1.0 - UV.y)).rgb; float sh = far_shadow(wp), f = FRONT_FACING ? 1.0 : -1.0; ALBEDO = base * sh; ROUGHNESS = 0.92; EMISSION = base * (soft_light(normalize(wn) * f) + lamp_at(wp).rgb); FOG = hz; }
