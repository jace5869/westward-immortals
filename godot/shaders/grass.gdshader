shader_type spatial;
render_mode ambient_light_disabled, cull_disabled, specular_disabled;
#include "common.gdshaderinc"
// a tuft is placed by its instance; INSTANCE_CUSTOM = chance a, chance b. UV.x = height along the blade
global uniform vec4 push0; global uniform vec4 push1; global uniform vec4 push2;
uniform vec3 g0; uniform vec3 g1; uniform vec3 g2; uniform float tall = 0.4;
varying vec3 wp; varying vec4 hz; varying vec3 vG;
vec2 press(vec3 at, vec4 p, float k, inout float y) { vec2 e = at.xz - p.xz; float l = length(e), f = smoothstep(p.y, 0.15, l) * p.w * k; y *= 1.0 - f * 0.55; return e / max(l, 0.05) * f * tall * 0.8; }
void vertex() { float kk = UV.x; vec3 at = MODEL_MATRIX[3].xyz, w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz - at; float s = length(MODEL_MATRIX[1].xyz), b = kk * kk * s, a = TIME * wind.z, gu = sin(a * 0.9 + at.x * 0.22 + at.z * 0.17) * 0.5 + 0.5; w.xz += wind.xy * b * (gu * 0.16 + 0.03 * sin(a * 4.0 + INSTANCE_CUSTOM.x * 20.0)) * tall * 2.2; w.xz += press(at, push0, kk, w.y) + press(at, push1, kk, w.y) + press(at, push2, kk, w.y); wp = w + at; VERTEX = (inverse(MODEL_MATRIX) * vec4(wp, 1.0)).xyz; vG = vec3(kk, INSTANCE_CUSTOM.xy); hz = haze_at(wp, CAMERA_POSITION_WORLD); }
void fragment() { vec3 base = mix(g0, mix(g1, g2, smoothstep(0.55, 0.8, vG.y * 0.4 + vG.z * 0.75)), smoothstep(0.0, 1.0, vG.x)) * (0.75 + 0.5 * vG.z); if (!FRONT_FACING) { NORMAL = -NORMAL; } vec4 lm = lamp_at(wp); float ao = mix(0.3, 1.0, vG.x) * mix(0.35, 1.0, lm.a), sh = far_shadow(wp + vec3(0.0, 0.05, 0.0)), th = clamp(dot(normalize(wp - CAMERA_POSITION_WORLD), sun_dir) * 0.5 + 0.5, 0.0, 1.0); ALBEDO = base * sh * mix(0.5, 1.0, ao); ROUGHNESS = 1.0; EMISSION = base * (soft_light(vec3(0.0, 1.0, 0.0)) * ao + lm.rgb + sun_col * th * th * th * vG.x * sh * 0.55); FOG = hz; }
