shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
#include "common.gdshaderinc"
// guardians, pagodas and other sculpted things: COLOR = colour (as square root), CUSTOM0 = metal, roughness, glow / 4
uniform vec3 rim = vec3(1.0, 0.85, 0.6); uniform float rim_k = 0.3; instance uniform float flash = 0.0; instance uniform float lost = 0.0; // lost: how far it has thinned out, because the hero stands behind it
varying vec3 wp; varying vec3 wn; varying vec4 hz; varying vec3 mre;
void vertex() { mre = CUSTOM0.xyz * vec3(1.0, 1.0, 4.0); wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; wn = normalize(MODEL_NORMAL_MATRIX * NORMAL); hz = haze_at(wp, CAMERA_POSITION_WORLD); }
void fragment() { if (lost > 0.0 && 1.0 - lost * 0.94 * smoothstep(0.95, 1.25, wp.y) <= fract(52.9829189 * fract(dot(FRAGCOORD.xy, vec2(0.06711056, 0.00583715))))) { discard; } vec3 base = COLOR.rgb * COLOR.rgb, n = normalize(wn) * (FRONT_FACING ? 1.0 : -1.0); vec4 lm = lamp_at(wp); float sh = far_shadow(wp + n * 0.09), v = clamp(dot(NORMAL, VIEW), 0.0, 1.0), rm = pow(1.0 - v, 3.2); ALBEDO = base * sh; METALLIC = mre.x; ROUGHNESS = clamp(mre.y, 0.08, 1.0); SPECULAR = 0.5 * sh; EMISSION = base * (soft_light(n) + lm.rgb + mre.z + 0.07 + 0.13 * v) + (rim + sun_col * 0.33) * 0.5 * (base * 0.7 + 0.18) * rm * rim_k * (0.35 + 1.5 * smoothstep(-0.35, 0.75, dot(n, sun_dir))) * (0.35 + 0.65 * sh) + vec3(1.0, 0.4, 0.1) * flash * 0.5; FOG = hz; }
