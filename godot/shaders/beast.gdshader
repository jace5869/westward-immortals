shader_type spatial;
render_mode ambient_light_disabled, cull_disabled, specular_disabled;
#include "fighter.gdshaderinc"
// the arena's boss, and the Bone Spirit's skeletons: painted corners with one grey detail picture
uniform sampler2D paint : filter_linear_mipmap, hint_default_white; uniform float paint_k = 1.0; // 2.2 for a coloured picture
uniform sampler2D face_t : source_color, filter_linear_mipmap, repeat_disable; uniform float faced = 0.0; // a painted face, or a painted skirt
varying vec3 vF;
varying vec4 mre; varying vec3 at; varying vec3 wp; varying vec4 hz;
void vertex() { mre = vec4(CUSTOM0.xy, CUSTOM0.z * 4.0, 0.0); at = VERTEX; vF = CUSTOM3.xyz; posed(VERTEX, NORMAL, CUSTOM1, CUSTOM2, pose.xyz); wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; hz = haze_at(wp, CAMERA_POSITION_WORLD); }
void fragment() {
	float h = 1.0; if (state.y > 0.0) { h = grain(floor(at * 14.0)); if (h < state.y) { discard; } }
	vec3 own = COLOR.rgb * COLOR.rgb * pow(texture(paint, UV).rgb, vec3(paint_k)), glow = vec3(0.0);
	if (faced > 0.0) { if (vF.z > 2.5) { own *= texture(face_t, vec2(0.503 + vF.x * 0.494, 0.497 - vF.y * 0.494)).rgb; } else if (vF.z > 1.52 && vF.x > 0.0 && vF.x < 1.0 && vF.y > 0.0 && vF.y < 1.0) { vec4 q = texture(face_t, vec2(vF.x * 0.5, 0.5 + vF.y * 0.5)); own = own * (1.0 - q.a) + q.rgb; glow = q.rgb; } }
	vec3 base = mix(own, tint, state.z), N = FRONT_FACING ? normalize(NORMAL) : -normalize(NORMAL), S = (VIEW_MATRIX * vec4(sun_dir, 0.0)).xyz, W = (INV_VIEW_MATRIX * vec4(N, 0.0)).xyz; float sh = far_shadow(wp + W * 0.07); vec4 lm = lamp_at(wp);
	NORMAL = N; ALBEDO = base * sh; ROUGHNESS = 1.0;
	EMISSION = glow + base * (1.0 - mre.x) * (soft_light(W) + lm.rgb) + base * mre.z + edge(base, N, VIEW, S, sh, rim, rim_k) + struck(N, VIEW, state.x); if (state.y > 0.0) { EMISSION += tint * smoothstep(0.1, 0.0, h - state.y) * 2.0; } FOG = hz;
}
void light() { float n = dot(NORMAL, LIGHT), w = clamp((n + 0.22) / 1.22, 0.0, 1.0); DIFFUSE_LIGHT += LIGHT_COLOR * ATTENUATION * IPI * (w * w * (1.6 - 0.6 * w) + vec3(0.10, 0.02, 0.0) * smoothstep(-0.3, 0.0, n) * smoothstep(0.3, 0.0, n)); }
