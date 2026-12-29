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
vec2 u=(vUv*2.0-1.0);float r=length(u);vec2 z=u*4.2+sd;z+=vec2(fbm(z*1.4),fbm(z*1.4+9.0))*0.8;vec2 i=floor(z),f=fract(z);float d1=9.0,d2=9.0;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 o=vec2(float(x),float(y)),s=vec2(h2(i+o),h2(i+o+31.0));float d=length(o+s-f);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}
    float e=d2-d1;float grow=smoothstep(0.0,0.12,p)*1.1;float msk=smoothstep(grow,grow-0.35,r+fbm(u*4.0+sd)*0.3);float ln=smoothstep(0.13,0.02,e)*msk;float hot=smoothstep(0.9,0.1,p);float dk=smoothstep(0.22,0.05,e)*msk*0.75;float al=max(ln,dk)*smoothstep(1.0,0.7,p);vec3 c=mix(vec3(0.04,0.03,0.03),mix(c2,c1,smoothstep(0.08,0.0,e)),ln*hot);
	al = clamp(al * a, 0.0, 1.0); if (al < 0.004) { discard; } c *= 1.6 / max(1.6, max(c.r, max(c.g, c.b))); ALBEDO = c * al; ALPHA = al * 0.68;
}
