shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
#define PAINTED
#include "fighter.gdshaderinc"
// what is worn: a stiff piece that rides on one bone. g0-g2 set it down on that bone (and let it flicker or sway), then the bone carries it
instance uniform vec4 g0 = vec4(1.0, 0.0, 0.0, 0.0); instance uniform vec4 g1 = vec4(0.0, 1.0, 0.0, 0.0); instance uniform vec4 g2 = vec4(0.0, 0.0, 1.0, 0.0); instance uniform float bone = 0.0;
varying vec4 mre; varying vec3 at; varying vec3 wp; varying vec4 hz;
void vertex() {
	mre = vec4(CUSTOM0.xy, CUSTOM0.z * 4.0, 0.0); at = VERTEX; face_w = 0.0; vec4 q = vec4(VERTEX, 1.0); VERTEX = vec3(dot(g0, q), dot(g1, q), dot(g2, q)); NORMAL = vec3(dot(g0.xyz, NORMAL), dot(g1.xyz, NORMAL), dot(g2.xyz, NORMAL));
	posed(VERTEX, NORMAL, vec4(bone / 255.0, 0.0, 0.0, 0.0), vec4(1.0, 0.0, 0.0, 0.0), pose.xyz); wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; hz = haze_at(wp, CAMERA_POSITION_WORLD);
}
void fragment() {
	float dis = state.y, h = 1.0; if (dis > 0.0) { h = grain(floor(at * 25.0)); if (h < dis) { discard; } }
	vec3 base = COLOR.rgb * COLOR.rgb; if (!FRONT_FACING) { base *= base * 0.55 + 0.12; } base = mix(base, tint, state.z);
	vec3 N = normalize(NORMAL), S = (VIEW_MATRIX * vec4(sun_dir, 0.0)).xyz, W = (INV_VIEW_MATRIX * vec4(N, 0.0)).xyz; float sh = far_shadow(wp + W * 0.07); vec4 lm = lamp_at(wp);
	float ro = clamp(mre.y, 0.08, 1.0), me = clamp(mre.x, 0.0, 1.0), sky = 1.0 - smoothstep(0.34, 0.46, ro);
	NORMAL = N; ALBEDO = base; ROUGHNESS = ro; METALLIC = me; SPECULAR = ro < 0.74 ? 0.5 : 0.0; AO = 1.0;
	vec3 e = base * (1.0 - me) * (soft_light(W) + lm.rgb); if (sky > 0.0) { vec3 r = (INV_VIEW_MATRIX * vec4(reflect(-VIEW, N), 0.0)).xyz; e += mix(vec3(0.04), base, me) * mix(hemi_b * 3.0, hz0.rgb, smoothstep(-0.3, 0.6, r.y)) * sky; }
	e += base * mre.z * breath(at) + edge(base, N, VIEW, S, sh, rim, rim_k) + struck(N, VIEW, state.x); if (dis > 0.0) { e += tint * smoothstep(0.1, 0.0, h - dis) * 2.0; } EMISSION = e; ALBEDO *= sh; FOG = hz;
}
