shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled, cull_back;
// made by godot/tools/film-shaders.js from src/fx*.js and src/ults: do not edit here
#include "../common.gdshaderinc"
uniform vec4 tint = vec4(2.00000, 0.50830, 0.28826, 1.00000);  varying vec4 hz;
void vertex() { hz = haze_at((MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD); }
void fragment() { vec4 c = tint; ALBEDO = mix(c.rgb, hz.rgb, hz.a); }
