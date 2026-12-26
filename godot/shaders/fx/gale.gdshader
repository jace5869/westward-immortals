shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled, blend_premul_alpha;
// made by tools/export-fx.js from src/fx.js: do not edit here
instance uniform vec3 c1 = vec3(1.0); instance uniform vec3 c2 = vec3(1.0); instance uniform vec4 q_ = vec4(0.0, 1.0, 0.0, 0.0); // how far along (0 to 1), strength, seed
varying vec2 vUv; varying vec3 vN; varying vec3 vP;
global uniform sampler2D noise_t : filter_linear_mipmap, repeat_enable;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);} float fbm(vec2 p){return texture(noise_t,p*0.125).r;}
vec2 pol(vec2 u) { vec2 q = u * 2.0 - 1.0; return vec2(length(q), atan(q.y, q.x)); }
void vertex() { vUv = UV; vP = VERTEX; }
void fragment() { float uT = TIME, p = q_.x, a = q_.y, sd = q_.z; vec3 vN_ = NORMAL, vV = VIEW;
float x=vUv.x,y=vUv.y;float w=y+sin(x*5.0+uT*2.6)*0.035;float n=fbm(vec2(x*1.5-uT*1.5+sd,w*8.0)),m=n2(vec2(x*6.0-uT*7.0,w*34.0));float s=smoothstep(0.4,0.7,n*0.8+m*0.3);float al=(s*0.95+0.12)*smoothstep(0.0,0.1,x)*smoothstep(1.0,0.9,x)*smoothstep(1.0,0.62,y)*smoothstep(0.0,0.07,p)*smoothstep(1.0,0.93,p);vec3 c=mix(c2,c1,smoothstep(0.55,1.05,m*0.45+s*0.7));
	al = clamp(al * a, 0.0, 1.0); if (al < 0.004) { discard; } c *= 1.6 / max(1.6, max(c.r, max(c.g, c.b))); ALBEDO = c * al; ALPHA = al * 0.68;
}
