shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
#define PAINTED
#include "fighter.gdshaderinc"
// silk, brocade and jade: woven threads over the painted colours. On the title stage (fine) the weave also stands out of the cloth.
uniform sampler2D damask : source_color, filter_linear_mipmap, repeat_enable; uniform sampler2D orm_t : filter_linear_mipmap, repeat_enable; uniform sampler2D relief : filter_linear_mipmap, repeat_enable; uniform vec3 thread = vec3(1.0, 0.57, 0.14); uniform float fine = 0.0; uniform float head_b = -1.0;
// the face and the cloth of the poster (see brocade in src/models.js)
uniform sampler2D paint_t : source_color, filter_linear_mipmap, repeat_disable; uniform sampler2D silk_t : source_color, filter_linear_mipmap, repeat_disable; uniform float silk_c = 0.62; uniform float eye_g = 0.0;
instance uniform vec4 glow = vec4(0.0, 0.0, 1.0, 10.0); instance uniform vec3 glow_c = vec3(1.0); // an armour's own light: kind, strength, speed, fineness, and its colour
vec2 folded(vec2 v) { return 1.0 - abs(fract(v * 0.5) * 2.0 - 1.0); } // every other tile in a mirror
varying vec4 mre; varying vec4 fv; varying vec3 at; varying vec3 wp; varying vec4 hz;
void vertex() { mre = vec4(CUSTOM0.xy, CUSTOM0.z * 4.0, CUSTOM0.w); at = VERTEX; fv = CUSTOM3; face_w = head_share(CUSTOM1, CUSTOM2, head_b); posed(VERTEX, NORMAL, CUSTOM1, CUSTOM2, pose.xyz); wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; hz = haze_at(wp, CAMERA_POSITION_WORLD); }
void fragment() {
	float dis = state.y, h = 1.0; if (dis > 0.0) { h = grain(floor(at * 25.0)); if (h < dis) { discard; } }
	vec3 orm = texture(orm_t, UV).rgb, base = COLOR.rgb * COLOR.rgb * texture(damask, UV).rgb; float cw = fv.w; if (cw > 0.02) { base = mix(base, COLOR.rgb * COLOR.rgb * 0.82, 0.75 * cw); } base = mix(base, thread, 0.57 * mre.w * orm.b * (1.0 - 0.65 * cw));
	if (cw > 0.02) { vec3 bn = abs(normalize(cross(dFdx(at), dFdy(at)))); float kx = smoothstep(0.35, 0.65, bn.x / (bn.x + bn.z + 0.001)); vec3 q = mix(texture(silk_t, folded(at.xy * 2.3 + vec2(0.31, 0.0))).rgb, texture(silk_t, folded(at.zy * 2.3 + 0.37)).rgb, kx); float l = dot(q, vec3(0.2126, 0.7152, 0.0722)), d = dot(base, vec3(0.2126, 0.7152, 0.0722)); base = mix(base, mix(base * clamp(pow(l / 0.13, 0.8), 0.45, 2.0), q * clamp(pow(d / 0.12, 0.8), 0.4, 3.4), silk_c), cw * 0.85); }
	vec4 pq = vec4(0.0); float pf = 0.0; if (fv.z > 0.004) { pq = texture(paint_t, fv.xy); pf = pq.a * fv.z; base = mix(base, pq.rgb, pf); }
	base = mix(max(mix(vec3(dot(base, vec3(0.3, 0.59, 0.11))), base, 1.08), vec3(0.0)), tint, state.z);
	vec3 N = normalize(NORMAL);
	if (fine > 0.5) { // the weave, read without stored tangents. Down the screen is the other way round here than in the web game, hence the minus
		vec3 t = texture(relief, UV).rgb * 2.0 - 1.0, p1 = dFdx(VERTEX), p2 = dFdy(VERTEX), a = cross(p2, N), b = cross(N, p1); vec2 u1 = dFdx(UV), u2 = dFdy(UV); vec3 T = a * u1.x + b * u2.x, B = a * u1.y + b * u2.y; float im = -0.5 * inversesqrt(max(dot(T, T), dot(B, B)) + 1e-20) * (FRONT_FACING ? 1.0 : -1.0); N = normalize(T * (t.x * im) + B * (t.y * im) + N * t.z);
	}
	vec3 S = (VIEW_MATRIX * vec4(sun_dir, 0.0)).xyz, W = (INV_VIEW_MATRIX * vec4(N, 0.0)).xyz; float sh = far_shadow(wp + W * 0.07), ao = (orm.r - 1.0) * 0.48 + 1.0; vec4 lm = lamp_at(wp);
	float ro = clamp(0.64 * mre.y + 0.36 * orm.g, 0.08, 1.0), me = clamp(0.65 * mre.x + 0.35 * orm.b, 0.0, 1.0), sky = 1.0 - smoothstep(0.34, 0.46, ro);
	NORMAL = N; ALBEDO = base; ROUGHNESS = ro; METALLIC = me; SPECULAR = ro < 0.74 ? 0.5 : 0.0; AO = 1.0;
	vec3 e = base * (1.0 - me) * (soft_light(W) + lm.rgb) * ao; if (sky > 0.0) { vec3 r = (INV_VIEW_MATRIX * vec4(reflect(-VIEW, N), 0.0)).xyz; e += mix(vec3(0.04), base, me) * mix(hemi_b * 3.0, hz0.rgb, smoothstep(-0.3, 0.6, r.y)) * sky * ao; }
	e += base * mre.z * breath(at); float pm = (1.0 - COLOR.a) * glow.y; if (pm > 0.004) { e += glow_c * plate_light(at, glow) * pm; }
	e += pq.rgb * pf * 0.13; if (eye_g > 0.0) { e += pq.rgb * pf * eye_g * smoothstep(0.25, 0.5, pq.r - max(pq.g, pq.b) * 1.6) * (0.85 + 0.25 * sin(TIME * 2.3)); }
	e += edge(base, N, VIEW, S, sh, rim, rim_k * (1.0 - 0.6 * face_w)) + struck(N, VIEW, state.x); if (dis > 0.0) { e += tint * smoothstep(0.1, 0.0, h - dis) * 2.0; } EMISSION = e; ALBEDO *= sh; FOG = hz;
}
