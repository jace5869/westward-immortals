shader_type spatial;
render_mode ambient_light_disabled, cull_disabled, specular_disabled;
#include "fighter.gdshaderinc"
// the arena's boss, and the Bone Spirit's skeletons: painted corners with one grey detail picture
uniform sampler2D paint : filter_linear_mipmap, hint_default_white;
varying vec4 mre; varying vec3 at; varying vec3 wp; varying vec4 hz;
void vertex() { mre = vec4(CUSTOM0.xy, CUSTOM0.z * 4.0, 0.0); at = VERTEX; posed(VERTEX, NORMAL, CUSTOM1, CUSTOM2, pose.xyz); wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; hz = haze_at(wp, CAMERA_POSITION_WORLD); }
void fragment() {
	float h = 1.0; if (state.y > 0.0) { h = grain(floor(at * 14.0)); if (h < state.y) { discard; } }
	vec3 base = mix(COLOR.rgb * COLOR.rgb * texture(paint, UV).rgb, tint, state.z), N = FRONT_FACING ? normalize(NORMAL) : -normalize(NORMAL), S = (VIEW_MATRIX * vec4(sun_dir, 0.0)).xyz, W = (INV_VIEW_MATRIX * vec4(N, 0.0)).xyz; float sh = far_shadow(wp + W * 0.07); vec4 lm = lamp_at(wp);
	NORMAL = N; ALBEDO = base * sh; ROUGHNESS = 1.0;
	EMISSION = base * (1.0 - mre.x) * (soft_light(W) + lm.rgb) + base * mre.z + edge(base, N, VIEW, S, sh, rim, rim_k) + struck(N, VIEW, state.x); if (state.y > 0.0) { EMISSION += tint * smoothstep(0.1, 0.0, h - state.y) * 2.0; } FOG = hz;
}
void light() { float n = dot(NORMAL, LIGHT), w = clamp((n + 0.22) / 1.22, 0.0, 1.0); DIFFUSE_LIGHT += LIGHT_COLOR * ATTENUATION * IPI * (w * w * (1.6 - 0.6 * w) + vec3(0.10, 0.02, 0.0) * smoothstep(-0.3, 0.0, n) * smoothstep(0.3, 0.0, n)); }
