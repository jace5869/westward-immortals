shader_type spatial;
render_mode unshaded, fog_disabled, skip_vertex_transform;
// chips of stone: thrown, one bounce, then they lie still and shrink
global uniform float fx_t; global uniform vec3 sun_col; global uniform vec3 sun_dir; global uniform vec3 hemi_a;
varying vec3 w;
void vertex() {
	vec3 p = MODEL_MATRIX[3].xyz, v = MODEL_MATRIX[0].xyz, s = MODEL_MATRIX[1].xyz; float t = fx_t - INSTANCE_CUSTOM.x, L = s.y;
	if (t < 0.0 || t > L) { POSITION = vec4(0.0, 0.0, -2.0, 1.0); w = vec3(0.0); } else {
		const float g = 20.0; float t1 = (v.y + sqrt(v.y * v.y + 2.0 * g * p.y)) / g, v2 = (g * t1 - v.y) * 0.38, t2 = 2.0 * v2 / g, a = s.z * min(t, t1 + t2), T = min(t, t1) + clamp(t - t1, 0.0, t2) * 0.6; vec3 q = p + vec3(v.x, 0.0, v.z) * T; float u = t - t1;
		q.y = t < t1 ? p.y + v.y * t - 0.5 * g * t * t : (u < t2 ? v2 * u - 0.5 * g * u * u : 0.0); q.y += s.x * 0.5; vec3 e = VERTEX * s.x * min(1.0, (L - t) * 2.5); float c = cos(a), z = sin(a); e.yz = mat2(vec2(c, z), vec2(-z, c)) * e.yz; e.xy = mat2(vec2(c, z), vec2(-z, c)) * e.xy; w = q + e; POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
	}
}
void fragment() { vec3 n = normalize(cross(dFdy(w), dFdx(w))); ALBEDO = COLOR.rgb * (hemi_a * 1.6 + sun_col * max(dot(n, sun_dir), 0.0)); }
