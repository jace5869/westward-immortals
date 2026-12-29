shader_type spatial;
render_mode unshaded, cull_disabled, fog_disabled;
#include "common.gdshaderinc"
// the sea of clouds under the cliffs
uniform vec3 a0; uniform vec3 b0; uniform float amp = 8.0; uniform vec3 sky_dir = vec3(0.0, 1.0, 0.0);
varying vec3 wp; varying vec4 hz;
float H(vec2 p, float t) { float a = texture(noise_t, p * 0.0021 + vec2(t * 0.0011, t * 0.0004)).r, b = texture(noise_t, p * 0.0072 - vec2(t * 0.0014, 0.0) + a * 0.05).r, c = texture(noise_t, p * 0.022 + vec2(0.0, t * 0.002)).r; return a * 0.75 + abs(b * 2.0 - 1.0) * 0.5 + abs(c * 2.0 - 1.0) * 0.16 - 0.42; }
void vertex() { vec4 p = MODEL_MATRIX * vec4(VERTEX, 1.0); float h = H(p.xz, TIME) * amp; VERTEX.y += h; wp = p.xyz + vec3(0.0, h, 0.0); hz = haze_at(wp, CAMERA_POSITION_WORLD); }
void fragment() {
	float e = 1.4 + length(wp - CAMERA_POSITION_WORLD) * 0.012, h = H(wp.xz, TIME); vec3 v = normalize(wp - CAMERA_POSITION_WORLD), n = normalize(vec3(h - H(wp.xz + vec2(e, 0.0), TIME), e / amp * 1.15, h - H(wp.xz + vec2(0.0, e), TIME)));
	float nl = clamp(dot(n, sun_dir) * 0.62 + 0.38, 0.0, 1.0), hh = smoothstep(-0.28, 0.5, h), bk = pow(max(dot(v, sky_dir), 0.0), 5.0);
	vec3 c = a0 * (0.5 + 0.62 * hh) + b0 * pow(nl, 1.35) * (0.3 + 0.75 * hh) * 0.92 + b0 * sun_col * bk * (0.25 + 0.6 * hh) * (0.35 + 0.65 * (1.0 - nl)); ALBEDO = mix(c, hz.rgb, hz.a);
}
