shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled, blend_add;
#define FIGURE
#include "piece.gdshaderinc"
// a spirit: only its edges shine
void fragment() { vec3 N = normalize(NORMAL); float rm = pow(1.0 - clamp(dot(N, VIEW), 0.0, 1.0), 3.2); ALBEDO = tint * (0.35 + rm * 1.4) * (1.0 - hz.a); ALPHA = clamp(state.w * (0.18 + rm), 0.0, 1.0); }
