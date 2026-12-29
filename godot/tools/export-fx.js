/* Writes the web game's glowing effect programs (src/fx.js MODES) as Godot shaders: node tools/cap.js godot/tools/export-fx.js '{"touch":1}' -> godot/shaders/fx/<mode>.gdshader */
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '../shaders/fx'); module.exports = async p => {
  fs.mkdirSync(D, { recursive: true }); const { M, N, T } = await p.evaluate(() => ({ M: MODES, N: NOISE_GLSL, T: eMat('ring' in MODES ? 'ring' : 'shock', new THREE.Color(1, 1, 1), new THREE.Color(1, 1, 1)).fragmentShader.slice(-900) })); console.log(T); fs.writeFileSync('/tmp/noise.glsl', N);
  const num = s => s.replace(/(?<![\w.])(\d+)\.(?!\d)/g, '$1.0').replace(/(?<![\w.\d])\.(\d+)/g, '0.$1'), clean = s => num(s).replace(/precision[^;]+;/g, ''); for (const k in M) for (const add of [1, 0]) { if (!add && !/crack|crystal|deep|fire|sand|swirl|water|lava|pearl|shock/.test(k)) continue;
    const body = clean(M[k]).replace(/texture2D/g, 'texture').replace(/nzT/g, 'noise_t').replace(/\bPI\b/g, '3.14159265'), noise = clean(N).replace(/uniform sampler2D nzT;/, 'global uniform sampler2D noise_t : filter_linear_mipmap, repeat_enable;\n').replace(/nzT/g, 'noise_t').replace(/texture2D/g, 'texture'), code = `shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled, blend_premul_alpha;
// made by tools/export-fx.js from src/fx.js: do not edit here
instance uniform vec3 c1 = vec3(1.0); instance uniform vec3 c2 = vec3(1.0); instance uniform vec4 q_ = vec4(0.0, 1.0, 0.0, 0.0); // how far along (0 to 1), strength, seed
varying vec2 vUv; varying vec3 vN; varying vec3 vP;
${noise}
vec2 pol(vec2 u) { vec2 q = u * 2.0 - 1.0; return vec2(length(q), atan(q.y, q.x)); }
void vertex() { vUv = UV; vP = VERTEX; }
void fragment() { float uT = TIME, p = q_.x, a = q_.y, sd = q_.z; vec3 vN_ = NORMAL, vV = VIEW;
${body.replace(/\bvN\b/g, 'vN_')}
	al = clamp(al * ${k === 'trail' ? '1.0' : 'a'}, 0.0, 1.0); if (al < 0.004) { discard; } ${add ? 'c *= 1.6 / max(1.6, max(c.r, max(c.g, c.b))); ALBEDO = c * al; ALPHA = al * 0.68;' : 'ALBEDO = c * al; ALPHA = al;'}
}
`; fs.writeFileSync(`${D}/${k}${add ? '' : '_n'}.gdshader`, code); }
  console.log(Object.keys(M).join(' '));
};
