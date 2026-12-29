#include "common.gdshaderinc"
// stone, timber, tile, plaster, metal, cloth: each corner says which surface it is (CUSTOM0)
global uniform vec4 cover;
global uniform vec3 cover_col;
global uniform vec4 grime;
varying vec2 vQ;
varying flat vec4 vM;
varying vec3 wp;
varying vec3 wn;
varying vec4 hz;
void vertex() {
	vec4 mt = CUSTOM0; vQ = UV; vM = vec4(floor(mt.x * 255.0 + 0.5), mt.y * 2.0, mt.z, mt.w * 8.0);
	wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; wn = normalize(MODEL_NORMAL_MATRIX * NORMAL); hz = haze_at(wp, CAMERA_POSITION_WORLD);
}
void fragment() {
#ifdef OPEN
	if (gone(wp, FRAGCOORD.xy, CAMERA_POSITION_WORLD)) { discard; }
#endif
	float mv = texture(noise_t, vec2(wp.x + wp.z * 0.6, wp.z - wp.x * 0.6 + wp.y * 0.8) * 0.045).r; bool kn = -VERTEX.z < 34.0; vec4 tA, tN = vec4(0.5, 0.5, 0.85, 0.62); vec3 kN = normalize(wn); vec3 N = NORMAL;
	vec2 kx = dFdx(vQ), ky = dFdy(vQ); tA = textureGrad(surf_a, vec3(vQ, vM.x), kx, ky); if (kn || vM.z > 0.3) { tN = textureGrad(surf_n, vec3(vQ, vM.x), kx, ky); if (kn) { N = bump(VERTEX, NORMAL, vQ, tN.xy * 2.0 - 1.0); } }
	vec3 base = COLOR.rgb * COLOR.rgb * tA.rgb * tA.rgb * 2.0 * (0.78 + 0.44 * mv);
	float gr = smoothstep(1.6, 0.0, wp.y + (mv - 0.5) * 1.6) * grime.w * step(vM.w, 0.05); base = mix(base, base * grime.rgb * 2.2, gr * (1.0 - 0.5 * tA.a));
	float cv = 0.0; if (cover.y > 0.0 && vM.w < 0.05) { cv = smoothstep(0.5, 0.5 + cover.z, kN.y + (tA.a - 0.5) * 0.35 + (mv - 0.5) * 0.9) * cover.y * (1.0 - vM.z * 0.6); if (cv > 0.01) { vec4 cA = texture(surf_a, vec3(wp.xz * 0.55, cover.x)); cv = smoothstep(0.1, 0.6, cv + (cA.a - 0.5) * 0.5 * cv); base = mix(base, cover_col * cA.rgb * cA.rgb * 2.0, cv); tN = mix(tN, vec4(0.5, 0.5, 0.92, 0.62), cv); } }
	float ao = mix(0.4, 1.0, smoothstep(0.12, 0.66, tN.a)) * COLOR.a; vec4 lm = lamp_at(wp); float sh = far_shadow(wp + kN * 0.07);
	NORMAL = N; ALBEDO = base * sh * mix(0.8, 1.0, ao); ROUGHNESS = clamp(tN.b * vM.y, 0.06, 1.0); METALLIC = vM.z * (1.0 - cv); SPECULAR = ROUGHNESS < 0.74 ? 0.5 * sh : 0.0;
	EMISSION = base * (soft_light(kN) * ao + lm.rgb) + COLOR.rgb * COLOR.rgb * (0.55 + 0.45 * tA.rgb * 2.0) * vM.w; FOG = hz;
}
