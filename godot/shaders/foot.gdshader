shader_type spatial;
render_mode unshaded, fog_disabled, shadows_disabled, blend_mix, depth_draw_never;
void fragment() { float d = length(UV - 0.5) * 2.0; ALBEDO = vec3(0.0); ALPHA = 0.8 * pow(max(0.0, 1.0 - d), 1.6); }
