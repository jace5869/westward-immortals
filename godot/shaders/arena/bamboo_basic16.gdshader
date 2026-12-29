shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the bamboo arena (MeshBasicMaterial): do not edit here
#include "../common.gdshaderinc"
uniform vec4 tint = vec4(0.03310, 0.08022, 0.07227, 1.00000); uniform sampler2D map_ : source_color, filter_linear_mipmap, repeat_disable; varying vec4 hz;
void vertex() { hz = haze_at((MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD); }
void fragment() { vec4 c = tint * texture(map_, UV); if (c.a < 0.500) { discard; } ALBEDO = mix(c.rgb, hz.rgb, hz.a); }
