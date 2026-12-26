// What every surface of an arena shares: haze, the still shadow taken once, lamp light, soft light from sky and ground.
// The values are set for each arena by game/arena.gd (project settings > shader globals).
global uniform sampler2DArray surf_a : filter_linear_mipmap_anisotropic, repeat_enable;
global uniform sampler2DArray surf_n : filter_linear_mipmap, repeat_enable;
global uniform sampler2D noise_t : filter_linear_mipmap, repeat_enable;
global uniform sampler2D lamp_t : filter_linear, repeat_disable;
global uniform highp sampler2D far_t : filter_nearest, repeat_disable;
global uniform vec4 lamp_box;
global uniform highp mat4 far_m;
global uniform float far_s;
global uniform vec3 sun_dir;
global uniform vec3 sun_col;
global uniform vec3 hemi_a;
global uniform vec3 hemi_b;
global uniform vec3 fill_dir;
global uniform vec3 fill_col;
global uniform vec4 hz0; // haze colour, density
global uniform vec4 hz1; // glow towards the sun, tightness
global uniform vec4 hz2; // sun in the sky, fall with height
global uniform vec4 hz3; // start, most, floor
global uniform vec4 wind;
const float IPI = 0.3183099;

vec4 haze_at(vec3 w, vec3 cam) {
	vec3 v = w - cam; float d = length(v); vec3 r = v / max(d, 1e-3); float k = hz2.w, a = min(3.0, -(cam.y - hz3.z) * k), b = min(3.0, -(w.y - hz3.z) * k);
	float m = abs(a - b) < 0.01 ? exp(a) : (exp(a) - exp(b)) / (a - b); float f = (1.0 - exp(-hz0.w * max(0.0, d - hz3.x) * m)) * hz3.y;
	return vec4(hz0.rgb + hz1.rgb * pow(max(dot(r, hz2.xyz), 0.0), hz1.w), f);
}
// the still shadow, softly: sixteen points in four looks. The picture holds whole numbers, 0 to 65025: they pack small
vec4 far_g(vec2 i, float z) { return step(vec4(z), textureGather(far_t, i / far_s)); } // the four points that meet at corner i
float far_shadow(vec3 w) {
	vec3 c = (far_m * vec4(w, 1.0)).xyz; if (min(c.x, c.y) <= 0.002 || max(c.x, c.y) >= 0.998 || c.z >= 1.0) { return 1.0; }
	vec2 q = c.xy * far_s - 0.5, i = floor(q), f = q - i; float z = (c.z - 0.0012) * 65025.0; vec2 a = 1.0 - f; vec4 g0_ = far_g(i, z), g1_ = far_g(i + vec2(2.0, 0.0), z), g2_ = far_g(i + vec2(0.0, 2.0), z), g3_ = far_g(i + 2.0, z);
	return (a.y * (a.x * g0_.w + g0_.z + g1_.w + f.x * g1_.z) + a.x * g0_.x + g0_.y + g1_.x + f.x * g1_.y + a.x * g2_.w + g2_.z + g3_.w + f.x * g3_.z + f.y * (a.x * g2_.x + g2_.y + g3_.x + f.x * g3_.y)) / 9.0;
}
vec4 lamp_at(vec3 w) { vec4 l = texture(lamp_t, (w.xz - lamp_box.xy) * lamp_box.zw); return vec4(l.rgb * l.rgb * (22.0 / (1.0 + max(w.y - 1.0, 0.0) * (0.5 + 0.12 * w.y))) * IPI, l.a); }
vec3 soft_light(vec3 n) { return mix(hemi_b, hemi_a, n.y * 0.5 + 0.5) + fill_col * max(dot(n, fill_dir), 0.0); }
vec3 bump(vec3 e, vec3 N, vec2 uv, vec2 k) { vec3 q0 = dFdx(e), q1 = dFdy(e); vec2 s0 = dFdx(uv), s1 = dFdy(uv); vec3 a = cross(q1, N), b = cross(N, q0), T = a * s0.x + b * s1.x, B = a * s0.y + b * s1.y; float d = max(dot(T, T), dot(B, B)), s = d == 0.0 ? 0.0 : inversesqrt(d); return normalize((T * k.x + B * k.y) * s + N * sqrt(max(0.05, 1.0 - dot(k, k)))); }

// scenery between the lens and the hero opens up round the hero (open_at: where, how wide, how much)
global uniform vec4 open_at;
bool gone(vec3 w, vec2 px, vec3 cam) {
	if (w.y < 2.0) { return false; }
	vec2 d = w.xz - cam.xz, g = cam.xz + d * cam.y / max(0.01, cam.y - w.y); float a = 1.0 - open_at.w * smoothstep(2.1, 3.2, w.y) * (1.0 - smoothstep(open_at.z * 0.66, open_at.z, min(distance(g, open_at.xy), distance(w.xz, open_at.xy) * 1.2)));
	return a < 0.995 && a <= fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715))));
}
