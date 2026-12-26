shader_type spatial;
render_mode ambient_light_disabled, cull_back;
#include "common.gdshaderinc"
// the floor of an arena: up to four surfaces laid over each other by a painted mask, a fifth on slopes, moss in the joints
uniform sampler2D ctl : filter_linear_mipmap, repeat_disable;
uniform vec4 cB; uniform vec4 gL; uniform vec4 gS; uniform vec4 gR; uniform vec4 gK; uniform vec4 gQ;
uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3; uniform vec3 c4; uniform vec3 c5;
varying vec3 wp; varying vec3 wn; varying vec4 hz;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; wn = NORMAL; hz = haze_at(wp, CAMERA_POSITION_WORLD); }
void fragment() {
	vec2 kP = wp.xz, kX = dFdx(kP), kY = dFdy(kP); vec3 gV = normalize(wn); vec4 C = texture(ctl, (kP - cB.xy) * cB.zw); float n1 = texture(noise_t, kP * 0.093).r, n2 = texture(noise_t, kP * 0.41).r, n3 = n1; bool gn = -VERTEX.z < 40.0;
	vec4 gA = vec4(0.4, 0.4, 0.4, 0.5), gN = vec4(0.5, 0.5, 0.9, 0.62); float rd = C.r + (n2 - 0.5) * 0.42 * gQ.z * step(0.01, C.r) * step(C.r, 0.99), rw = clamp((rd - 0.5) * 2.4 + 0.5, 0.0, 1.0), sl = 1.0 - gV.y;
	if (rw < 0.95 && sl < 0.62) {
		vec4 a0 = textureGrad(surf_a, vec3(kP * gS.x, gL.x), kX * gS.x, kY * gS.x); gA = vec4(c0 * a0.rgb * a0.rgb * 2.0, a0.a); if (gn) { gN = textureGrad(surf_n, vec3(kP * gS.x, gL.x), kX * gS.x, kY * gS.x); gN.b *= gQ.y; } gA.rgb *= mix(1.0, 0.62 + 0.76 * n1, 0.75);
		float w1 = smoothstep(0.62 - gR.z * 0.5, 0.78 - gR.z * 0.5, n1 * 0.62 + n3 * 0.4 + (n2 - 0.5) * 0.3) * step(0.001, gR.z);
		if (w1 > 0.01) { vec4 a = textureGrad(surf_a, vec3(kP * gS.y, gL.y), kX * gS.y, kY * gS.y); float k = smoothstep(-0.2, 0.2, (w1 - 0.5) * 1.3 + (a.a - gA.a) * 0.35); gA = vec4(mix(gA.rgb, c1 * (0.7 + 0.6 * n2) * a.rgb * a.rgb * 2.0, k), mix(gA.a, a.a, k)); }
		float w2 = clamp(C.g + (n2 - 0.5) * 0.9 * gQ.z * step(0.02, C.g), 0.0, 1.0);
		if (w2 > 0.01) { vec4 a = textureGrad(surf_a, vec3(kP * gS.z, gL.z), kX * gS.z, kY * gS.z); float k = smoothstep(-0.2, 0.2, (w2 - 0.5) * 1.3 + (a.a - gA.a) * 0.4); gA = vec4(mix(gA.rgb, c2 * (0.72 + 0.56 * n1) * a.rgb * a.rgb * 2.0, k), mix(gA.a, a.a, k)); }
	}
	if (rw > 0.01 && sl < 0.62) {
		vec4 a = textureGrad(surf_a, vec3(kP * gS.w, gL.w), kX * gS.w, kY * gS.w), n = vec4(0.5, 0.5, 0.8, 0.62); if (gn) { n = textureGrad(surf_n, vec3(kP * gS.w, gL.w), kX * gS.w, kY * gS.w); }
		float k = rw < 0.95 ? smoothstep(-0.16, 0.16, (rw - 0.5) * 1.3 + (a.a - gA.a) * 0.4) : 1.0; vec3 c = c3 * a.rgb * a.rgb * 2.0 * (0.74 + 0.52 * n1); float jo = gR.w * smoothstep(0.62, 0.18, a.a + (n2 - 0.5) * 0.5) * smoothstep(0.3, 0.62, n1 * 0.6 + n3 * 0.5 + 0.05); c = mix(c, c5 * (0.35 + 0.7 * n2), jo); n.b = mix(n.b * gQ.x, 0.95, jo); gA = vec4(mix(gA.rgb, c, k), mix(gA.a, a.a, k)); gN = mix(gN, n, k);
	}
	vec3 gG = vec3(0.0); if (sl > 0.06) {
		float w = smoothstep(0.16, 0.42, sl + (n2 - 0.5) * 0.22); vec3 tw = gV * gV; tw *= tw; tw = max(tw - 0.06, 0.0); tw /= tw.x + tw.y + tw.z; vec3 tp = wp * gR.y, tx = dFdx(tp), ty = dFdy(tp); vec4 a = vec4(0.0), m = vec4(0.5, 0.5, 0.9, 0.62);
		if (tw.x > 0.0) { a += textureGrad(surf_a, vec3(tp.zy, gR.x), tx.zy, ty.zy) * tw.x; if (gn) { m = textureGrad(surf_n, vec3(tp.zy, gR.x), tx.zy, ty.zy); gG += vec3(0.0, m.y * 2.0 - 1.0, m.x * 2.0 - 1.0) * tw.x; } } if (tw.y > 0.0) { a += textureGrad(surf_a, vec3(tp.xz, gR.x), tx.xz, ty.xz) * tw.y; } if (tw.z > 0.0) { a += textureGrad(surf_a, vec3(tp.xy, gR.x), tx.xy, ty.xy) * tw.z; if (gn) { m = textureGrad(surf_n, vec3(tp.xy, gR.x), tx.xy, ty.xy); gG += vec3(m.xy * 2.0 - 1.0, 0.0) * tw.z; } }
		w = smoothstep(-0.2, 0.2, (w - 0.5) * 1.3 + (a.a - gA.a) * 0.4); gA.rgb = mix(gA.rgb, c4 * a.rgb * a.rgb * 2.0 * (0.7 + 0.6 * n1), w); gG *= w; gN = mix(gN, vec4(0.5, 0.5, m.b, m.a), w);
	}
	float wet = clamp(gK.x + C.b, 0.0, 1.0), pud = smoothstep(0.5, 0.62, C.b * 1.15 + gK.x * 0.5 + (n2 - 0.5) * 0.5 - gA.a * 0.42 + (n1 - 0.5) * 0.3) * step(0.02, C.b + gK.x); vec3 base = gA.rgb * mix(1.0, 0.56, wet * 0.75 + pud * 0.25);
	base = mix(base, base * (wp.z < 0.0 ? vec3(1.12, 0.86, 0.8) : vec3(0.92, 1.0, 1.04)), gK.y * smoothstep(2.0, 30.0, abs(wp.z)));
	if (gn || sl > 0.06) { vec2 q = (gN.xy * 2.0 - 1.0) * (1.0 - pud); float fl = smoothstep(60.0, 18.0, -VERTEX.z) * 0.7 + 0.3; NORMAL = normalize(NORMAL + (VIEW_MATRIX * vec4(vec3(q.x, 0.0, q.y) * fl + gG * 1.2, 0.0)).xyz); }
	vec4 lm = lamp_at(wp); float ao = mix(0.35, 1.0, smoothstep(0.1, 0.64, gN.a)) * mix(0.25, 1.0, lm.a), sh = far_shadow(wp + gV * 0.05);
	ALBEDO = base * sh * mix(0.72, 1.0, ao); ROUGHNESS = clamp(mix(mix(gN.b, gN.b * 0.5, wet), 0.045, pud), 0.045, 1.0); SPECULAR = ROUGHNESS < 0.74 ? 0.5 * sh : 0.0; EMISSION = base * (soft_light(gV) * ao + lm.rgb); FOG = hz;
}
