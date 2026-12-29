shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled, cull_back;
// made by godot/tools/gl2gd.js from the hell arena (MeshBasicMaterial): do not edit here
#include "../common.gdshaderinc"
uniform vec4 tint = vec4(0.98038, 0.40522, 0.10457, 1.00000);  varying vec4 hz;
void vertex() { hz = haze_at((MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD); }
void fragment() { vec4 c = tint; ALBEDO = mix(c.rgb, hz.rgb, hz.a); }
