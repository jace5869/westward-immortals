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
float x=vUv.x-0.5,y=vUv.y;float n=n2(vec2(y*6.0-uT*5.0,sd))-0.5,k=n2(vec2(y*11.0-uT*8.0,sd+7.0))-0.5;float s1=smoothstep(0.11,0.0,abs(x-n*0.42)),s2=smoothstep(0.07,0.0,abs(x-k*0.7))*0.7;float b=pow(max(0.0,sin(y*13.0-uT*20.0)),6.0)*smoothstep(0.34,0.0,abs(x));float al=(s1+s2+b+smoothstep(0.5,0.0,abs(x))*0.16)*smoothstep(0.0,0.04,y)*smoothstep(1.0,0.95,y);vec3 c=mix(c2,c1,clamp(s1+b,0.0,1.0))+vec3(1.0)*b*0.6;
	al = clamp(al * a, 0.0, 1.0); if (al < 0.004) { discard; } c *= 1.6 / max(1.6, max(c.r, max(c.g, c.b))); ALBEDO = c * al; ALPHA = al * 0.68;
}
