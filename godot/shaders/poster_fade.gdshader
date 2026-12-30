shader_type canvas_item;
// a poster behind the title screen's words: it thins out towards the stage and darkens towards the buttons
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	COLOR = vec4(c.rgb * mix(1.0, 0.4, smoothstep(0.5, 1.0, UV.y)), c.a * smoothstep(1.0, 0.42, UV.x) * 0.96);
}
