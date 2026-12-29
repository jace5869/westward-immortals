shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled, cull_back;
// made by godot/tools/gl2gd.js from the webs arena (MeshBasicMaterial): do not edit here
#include "../common.gdshaderinc"
uniform vec4 tint = vec4(2.60000, 3.10000, 3.30000, 1.00000);  varying vec4 hz;
void vertex() { hz = haze_at((MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD); }
void fragment() { vec4 c = tint; ALBEDO = mix(c.rgb, hz.rgb, hz.a); }
