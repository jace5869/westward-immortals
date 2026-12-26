shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled, skip_vertex_transform;
#include "spark.gdshaderinc"
void fragment() { float up, a = shape(up) * al0; if (a < 0.01) { discard; } vec3 c = COLOR.rgb; if (kD.z > 0.5 && kD.z < 1.5) { c *= hemi_a * 2.2 + sun_col * (0.42 + 0.34 * up); } ALBEDO = c; ALPHA = a; }
