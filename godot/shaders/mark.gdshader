shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled;
// flat shapes on the ground: warnings, reach, aim. kind 0 disc, 1 ring, 2 lane, 3 cone, 4 low wall of light
instance uniform vec4 tint = vec4(1.0, 0.3, 0.1, 0.4); instance uniform vec4 form = vec4(0.0, 1.0, 0.9, 0.0); // kind, how far filled, inner edge, half angle
void fragment() {
	vec2 u = UV * 2.0 - 1.0; float r = length(u), a = 0.0, k = form.x, w = fwidth(r) * 1.5;
	if (k < 0.5) { a = smoothstep(1.0, 1.0 - w, r) * (r < form.y ? 1.0 : 0.38) + smoothstep(0.94 - w, 0.94, r) * smoothstep(1.0, 1.0 - w, r) * 1.6; }
	else if (k < 1.5) { a = smoothstep(form.z - w, form.z, r) * smoothstep(1.0, 1.0 - w, r); if (form.w > 0.0) { a *= r < mix(form.z, 1.0, form.y) ? 1.0 : 0.38; } }
	else if (k < 2.5) { a = (UV.y < form.y ? 1.0 : 0.38) + step(0.94, abs(u.x)) * 1.6 + step(0.985, UV.y) * 1.6; }
	else if (k < 3.5) { float q = abs(atan(u.x, u.y)); a = step(q, form.w) * smoothstep(1.0, 1.0 - w, r) * ((r < form.y ? 1.0 : 0.38) + step(0.94, r) * 1.6 + step(form.w - 0.04, q) * 1.2); }
	else { a = pow(1.0 - UV.y, 1.8) * (0.72 + 0.28 * sin(UV.x * 75.0 + TIME * 5.0)) + smoothstep(0.1, 0.0, UV.y) * 0.7; }
	a *= tint.a; if (a < 0.01) { discard; } ALBEDO = tint.rgb; ALPHA = min(a, 0.92);
}
