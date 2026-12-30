shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
#define PAINTED
#include "fighter.gdshaderinc"
// silk, brocade and jade: woven threads over the painted colours. On the title stage (fine) the weave also stands out of the cloth.
uniform sampler2D damask : source_color, filter_linear_mipmap, repeat_enable; uniform sampler2D orm_t : filter_linear_mipmap, repeat_enable; uniform sampler2D relief : filter_linear_mipmap, repeat_enable; uniform vec3 thread = vec3(1.0, 0.57, 0.14); uniform float fine = 0.0; uniform float head_b = -1.0;
instance uniform vec4 glow = vec4(0.0, 0.0, 1.0, 10.0); instance uniform vec3 glow_c = vec3(1.0); // an armour's own light: kind, strength, speed, fineness, and its colour
varying vec4 mre; varying vec3 at; varying vec3 wp; varying vec4 hz;
void vertex() { mre = vec4(CUSTOM0.xy, CUSTOM0.z * 4.0, CUSTOM0.w); at = VERTEX; face_w = head_share(CUSTOM1, CUSTOM2, head_b); posed(VERTEX, NORMAL, CUSTOM1, CUSTOM2, pose.xyz); wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; hz = haze_at(wp, CAMERA_POSITION_WORLD); }
void fragment() {
	float dis = state.y, h = 1.0; if (dis > 0.0) { h = grain(floor(at * 25.0)); if (h < dis) { discard; } }
	vec3 orm = texture(orm_t, UV).rgb, base = COLOR.rgb * COLOR.rgb * texture(damask, UV).rgb; base = mix(base, thread, 0.57 * mre.w * orm.b); base = mix(max(mix(vec3(dot(base, vec3(0.3, 0.59, 0.11))), base, 1.08), vec3(0.0)), tint, state.z);
	vec3 N = normalize(NORMAL);
	if (fine > 0.5) { // the weave, read without stored tangents. Down the screen is the other way round here than in the web game, hence the minus
		vec3 t = texture(relief, UV).rgb * 2.0 - 1.0, p1 = dFdx(VERTEX), p2 = dFdy(VERTEX), a = cross(p2, N), b = cross(N, p1); vec2 u1 = dFdx(UV), u2 = dFdy(UV); vec3 T = a * u1.x + b * u2.x, B = a * u1.y + b * u2.y; float im = -0.5 * inversesqrt(max(dot(T, T), dot(B, B)) + 1e-20) * (FRONT_FACING ? 1.0 : -1.0); N = normalize(T * (t.x * im) + B * (t.y * im) + N * t.z);
	}
	vec3 S = (VIEW_MATRIX * vec4(sun_dir, 0.0)).xyz, W = (INV_VIEW_MATRIX * vec4(N, 0.0)).xyz; float sh = far_shadow(wp + W * 0.07), ao = (orm.r - 1.0) * 0.48 + 1.0; vec4 lm = lamp_at(wp);
	float ro = clamp(0.64 * mre.y + 0.36 * orm.g, 0.08, 1.0), me = clamp(0.65 * mre.x + 0.35 * orm.b, 0.0, 1.0), sky = 1.0 - smoothstep(0.34, 0.46, ro);
	NORMAL = N; ALBEDO = base; ROUGHNESS = ro; METALLIC = me; SPECULAR = ro < 0.74 ? 0.5 : 0.0; AO = 1.0;
	vec3 e = base * (1.0 - me) * (soft_light(W) + lm.rgb) * ao; if (sky > 0.0) { vec3 r = (INV_VIEW_MATRIX * vec4(reflect(-VIEW, N), 0.0)).xyz; e += mix(vec3(0.04), base, me) * mix(hemi_b * 3.0, hz0.rgb, smoothstep(-0.3, 0.6, r.y)) * sky * ao; }
	e += base * mre.z * breath(at); float pm = (1.0 - COLOR.a) * glow.y; if (pm > 0.004) { e += glow_c * plate_light(at, glow) * pm; }
	e += edge(base, N, VIEW, S, sh, rim, rim_k) + struck(N, VIEW, state.x); if (dis > 0.0) { e += tint * smoothstep(0.1, 0.0, h - dis) * 2.0; } EMISSION = e; ALBEDO *= sh; FOG = hz;
}
