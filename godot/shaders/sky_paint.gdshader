shader_type spatial;
render_mode unshaded, fog_disabled, shadows_disabled, cull_disabled;
// the painted air behind the hero on the title and in the wardrobe (src/air.js)
uniform sampler2D pic : source_color, filter_linear, repeat_disable; uniform float k = 1.0;
void fragment() { ALBEDO = texture(pic, UV).rgb * k; }
