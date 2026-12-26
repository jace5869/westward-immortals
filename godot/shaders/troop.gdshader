shader_type spatial;
render_mode ambient_light_disabled, cull_disabled, specular_disabled;
#define TROOP
#include "fighter.gdshaderinc"
// soldiers, many at once: INSTANCE_CUSTOM = picture now, picture before, how much of the one before, hit flash + 2 * floor(dissolve * 100)
uniform sampler2D paint : source_color, filter_linear_mipmap;
varying vec4 mre; varying vec3 at; varying vec3 wp; varying vec4 hz; varying flat vec2 st;
void vertex() { mre = vec4(CUSTOM0.xy, CUSTOM0.z * 4.0, 0.0); at = VERTEX; st = vec2(mod(INSTANCE_CUSTOM.w, 2.0), floor(INSTANCE_CUSTOM.w * 0.5) * 0.01); posed(VERTEX, NORMAL, CUSTOM1, CUSTOM2, INSTANCE_CUSTOM.xyz); wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; hz = haze_at(wp, CAMERA_POSITION_WORLD); }
void fragment() {
	float h = 1.0; if (st.y > 0.0) { h = grain(floor(at * 32.0)); if (h < st.y) { discard; } }
	vec3 base = COLOR.rgb * COLOR.rgb * texture(paint, UV).rgb, N = FRONT_FACING ? normalize(NORMAL) : -normalize(NORMAL), S = (VIEW_MATRIX * vec4(sun_dir, 0.0)).xyz, W = (INV_VIEW_MATRIX * vec4(N, 0.0)).xyz; float sh = far_shadow(wp + W * 0.07); vec4 lm = lamp_at(wp);
	NORMAL = N; ALBEDO = base * sh; ROUGHNESS = 1.0;
	EMISSION = base * (1.0 - mre.x) * (soft_light(W) + lm.rgb) + base * mre.z + edge(base, N, VIEW, S, sh, rim, rim_k) + struck(N, VIEW, st.x); if (st.y > 0.0) { EMISSION += tint * smoothstep(0.1, 0.0, h - st.y) * 2.0; } FOG = hz;
}
void light() { float n = dot(NORMAL, LIGHT), w = clamp((n + 0.22) / 1.22, 0.0, 1.0); DIFFUSE_LIGHT += LIGHT_COLOR * ATTENUATION * IPI * (w * w * (1.6 - 0.6 * w) + vec3(0.10, 0.02, 0.0) * smoothstep(-0.3, 0.0, n) * smoothstep(0.3, 0.0, n)); }
