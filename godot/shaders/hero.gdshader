shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
#include "fighter.gdshaderinc"
// silk, brocade and jade: woven threads over the painted colours
uniform sampler2D damask : source_color, filter_linear_mipmap, repeat_enable; uniform sampler2D orm_t : filter_linear_mipmap, repeat_enable; uniform vec3 thread = vec3(1.0, 0.57, 0.14);
varying vec4 mre; varying vec3 at; varying vec3 wp; varying vec4 hz;
void vertex() { mre = vec4(CUSTOM0.xy, CUSTOM0.z * 4.0, CUSTOM0.w); at = VERTEX; posed(VERTEX, NORMAL, CUSTOM1, CUSTOM2, pose.xyz); wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; hz = haze_at(wp, CAMERA_POSITION_WORLD); }
void fragment() {
	float dis = state.y, h = 1.0; if (dis > 0.0) { h = grain(floor(at * 25.0)); if (h < dis) { discard; } }
	vec3 orm = texture(orm_t, UV).rgb, base = COLOR.rgb * COLOR.rgb * texture(damask, UV).rgb; base = mix(mix(base, thread, 0.57 * mre.w * orm.b), tint, state.z);
	vec3 N = FRONT_FACING ? normalize(NORMAL) : -normalize(NORMAL), S = (VIEW_MATRIX * vec4(sun_dir, 0.0)).xyz, W = (INV_VIEW_MATRIX * vec4(N, 0.0)).xyz; float sh = far_shadow(wp + W * 0.07), ao = (orm.r - 1.0) * 0.48 + 1.0; vec4 lm = lamp_at(wp);
	float ro = clamp(0.64 * mre.y + 0.36 * orm.g, 0.08, 1.0), me = clamp(0.65 * mre.x + 0.35 * orm.b, 0.0, 1.0), sky = 1.0 - smoothstep(0.34, 0.46, ro);
	NORMAL = N; ALBEDO = base; ROUGHNESS = ro; METALLIC = me; SPECULAR = ro < 0.74 ? 0.5 : 0.0; AO = 1.0;
	vec3 e = base * (1.0 - me) * (soft_light(W) + lm.rgb) * ao; if (sky > 0.0) { vec3 r = (INV_VIEW_MATRIX * vec4(reflect(-VIEW, N), 0.0)).xyz; e += mix(vec3(0.04), base, me) * mix(hemi_b * 3.0, hz0.rgb, smoothstep(-0.3, 0.6, r.y)) * sky * ao; }
	e += base * mre.z + edge(base, N, VIEW, S, sh, rim, rim_k) + struck(N, VIEW, state.x); if (dis > 0.0) { e += tint * smoothstep(0.1, 0.0, h - dis) * 2.0; } EMISSION = e; ALBEDO *= sh; FOG = hz;
}
