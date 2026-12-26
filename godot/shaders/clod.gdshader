shader_type spatial;
render_mode ambient_light_disabled, cull_back, specular_disabled;
#include "piece.gdshaderinc"
// a slab or a clod torn out of the ground: the colour of the road it came from (tint), earth below
void fragment() {
	vec3 N = normalize(NORMAL), W = (INV_VIEW_MATRIX * vec4(N, 0.0)).xyz; float sh = far_shadow(wp + W * 0.07); vec4 lm = lamp_at(wp); float n = texture(noise_t, at.xz * 0.31 + at.y * 0.4).r, up = smoothstep(-0.16, -0.1, at.y);
	vec3 base = mix(vec3(0.115, 0.075, 0.045), tint, up) * (0.55 + 0.95 * n); NORMAL = N; ALBEDO = base * sh; ROUGHNESS = 1.0; EMISSION = base * (soft_light(W) + lm.rgb); FOG = hz;
}
