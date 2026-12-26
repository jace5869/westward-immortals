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
float x=vUv.x,y=vUv.y;float n=fbm(vec2(x*9.0+sd,y*4.0-uT*2.4)),m=fbm(vec2(x*24.0,y*9.0-uT*4.0));float foam=smoothstep(0.86,1.02,y+n*0.3-0.1)*0.8+smoothstep(0.7,0.86,m)*0.4+smoothstep(0.07,0.0,y)*0.5;float f=pow(1.0-abs(dot(normalize(vN_),normalize(vV))),2.0);vec3 c=mix(c2,c1,y*0.45+n*0.5+f*0.35);c=mix(c,vec3(0.85,1.1,1.3),clamp(foam,0.0,1.0));c*=0.7+0.6*n;float al=clamp(0.82+foam+f*0.3,0.0,1.0)*smoothstep(0.0,0.08,p)*smoothstep(1.0,0.85,p);
	al = clamp(al * a, 0.0, 1.0); if (al < 0.004) { discard; } c *= 1.6 / max(1.6, max(c.r, max(c.g, c.b))); ALBEDO = c * al; ALPHA = al * 0.68;
}
