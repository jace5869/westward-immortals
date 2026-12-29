shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled, cull_back, depth_draw_never;
// made by godot/tools/gl2gd.js from the snow arena (MeshBasicMaterial): do not edit here
#include "../common.gdshaderinc"
uniform vec4 tint = vec4(1.00000, 1.00000, 1.00000, 1.00000); uniform sampler2D map_ : source_color, filter_linear_mipmap, repeat_disable; varying vec4 hz;
void vertex() { hz = haze_at((MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD); }
void fragment() { vec4 c = tint * texture(map_, UV); ALBEDO = mix(c.rgb, hz.rgb, hz.a); ALPHA = c.a; }
