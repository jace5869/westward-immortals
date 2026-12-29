shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled, cull_disabled;
// made by godot/tools/gl2gd.js from the terrace arena (MeshBasicMaterial): do not edit here
#include "../common.gdshaderinc"
uniform vec4 tint = vec4(2.00000, 1.62969, 0.86831, 1.00000);  varying vec4 hz;
void vertex() { hz = haze_at((MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD); }
void fragment() { vec4 c = tint; ALBEDO = mix(c.rgb, hz.rgb, hz.a); ALPHA = c.a; }
