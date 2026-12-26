shader_type spatial;
render_mode ambient_light_disabled, cull_disabled;
#include "piece.gdshaderinc"
void fragment() {
	float dis = state.y, h = 1.0; if (dis > 0.0) { h = grain(floor(at * 14.0)); if (h < dis) { discard; } }
	vec3 base = COLOR.rgb * COLOR.rgb; if (!FRONT_FACING) { base *= base * 0.55 + 0.12; } base = mix(base, tint, state.z);
	vec3 N = normalize(NORMAL), S = (VIEW_MATRIX * vec4(sun_dir, 0.0)).xyz, W = (INV_VIEW_MATRIX * vec4(N, 0.0)).xyz; float sh = far_shadow(wp + W * 0.07); vec4 lm = lamp_at(wp);
	float ro = clamp(mre.y, 0.08, 1.0), me = mre.x, v = clamp(dot(N, VIEW), 0.0, 1.0), rm = pow(1.0 - v, 3.2), l = smoothstep(-0.35, 0.75, dot(N, S)), hk = state.x * (0.28 + 0.72 * rm);
	vec3 r = (INV_VIEW_MATRIX * vec4(reflect(-VIEW, N), 0.0)).xyz, sky = mix(hemi_b * 3.0, hz0.rgb, smoothstep(-0.3, 0.6, r.y)) * mix(vec3(0.04), base, me) * (1.0 - 0.5 * ro);
	vec3 e = base * (1.0 - me) * (soft_light(W) + lm.rgb) + sky * smoothstep(0.75, 0.3, ro) + base * mre.z;
	e += (rim * 0.5 + sun_col * 0.5) * (base * 0.7 + 0.18) * rm * rim_k * (0.35 + 1.5 * l) * (0.35 + 0.65 * sh) + base * (0.07 + 0.13 * v); e = e * (1.0 + hk * 0.55) + vec3(1.0, 0.40, 0.10) * hk * 0.62; if (dis > 0.0) { e += tint * smoothstep(0.1, 0.0, h - dis) * 2.0; }
	NORMAL = N; ALBEDO = base * sh; ROUGHNESS = ro; METALLIC = me; AO = 1.0; EMISSION = e; FOG = hz;
}
