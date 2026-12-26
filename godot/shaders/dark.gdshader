shader_type spatial;
render_mode unshaded, cull_disabled;
#include "fighter.gdshaderinc"
// the coarse twin that only throws the shadow
void vertex() { posed(VERTEX, NORMAL, CUSTOM1, CUSTOM2, pose.xyz); }
void fragment() { ALBEDO = vec3(0.0); }
