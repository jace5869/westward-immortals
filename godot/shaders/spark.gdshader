shader_type spatial;
render_mode unshaded, blend_premul_alpha, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled, skip_vertex_transform;
#include "spark.gdshaderinc"
void fragment() { float up, a = shape(up) * al0; if (a < 0.01) { discard; } ALBEDO = COLOR.rgb * a; ALPHA = a * 0.25; }
