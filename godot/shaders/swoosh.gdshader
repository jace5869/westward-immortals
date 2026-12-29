shader_type spatial;
render_mode unshaded, blend_premul_alpha, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled;
// the light a weapon leaves behind: a ribbon along the path of this very blow. UV.x along the path, UV.y from hand to tip
instance uniform vec3 c1 = vec3(1.0); instance uniform vec3 c2 = vec3(1.0); instance uniform vec4 q_ = vec4(0.0);
void fragment() { float x = 1.0 - (q_.x - UV.x) / 0.42; if (x <= 0.0 || x > 1.0) { discard; } float al = pow(x, 1.6) * q_.y * smoothstep(0.0, 0.35, UV.y) * smoothstep(1.0, 0.93, UV.y); vec3 c = mix(c2, c1, UV.y) + vec3(1.0) * smoothstep(0.8, 0.95, UV.y) * x; c *= 1.6 / max(1.6, max(c.r, max(c.g, c.b))); ALBEDO = c * al; ALPHA = al * 0.68; }
