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
float n=fbm(vP.xz*1.5+vP.y*1.1+sd),m=fbm(vP.xz*3.7+vec2(0.0,vP.y*2.6+uT*1.1));float cr=smoothstep(0.1,0.0,abs(n-0.5))+smoothstep(0.62,0.8,m)*vUv.y;vec3 rock=mix(vec3(0.05,0.035,0.035),vec3(0.24,0.15,0.12),n)*(0.5+0.9*clamp(normalize(vN_).y,0.0,1.0));vec3 c=rock+c1*cr*(1.2+0.6*sin(uT*5.0+vP.y*3.0));c+=c1*smoothstep(0.86,1.0,vUv.y)*2.5;float al=smoothstep(1.0,0.93,p);
	al = clamp(al * a, 0.0, 1.0); if (al < 0.004) { discard; } c *= 1.6 / max(1.6, max(c.r, max(c.g, c.b))); ALBEDO = c * al; ALPHA = al * 0.68;
}
