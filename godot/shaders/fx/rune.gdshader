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
vec2 q=pol(vUv);float r=q.x,g=q.y+uT*0.35,al=0.0;float sp=smoothstep(0.0,0.22,p);r/=max(0.05,sp);
    float L=0.0;L+=smoothstep(0.014,0.0,abs(r-0.97));L+=smoothstep(0.008,0.0,abs(r-0.91));L+=smoothstep(0.01,0.0,abs(r-0.62));
    float k=abs(fract(g*8.0/(2.0*3.14159265))-0.5)*2.0;float pet=0.62+0.27*sqrt(max(0.0,1.0-k*k));L+=smoothstep(0.02,0.0,abs(r-pet))*step(0.6,r);float k2=abs(fract(-g*1.6*12.0/(2.0*3.14159265)/1.6)-0.5)*2.0;float pt=0.3+0.2*sqrt(max(0.0,1.0-k2*k2));L+=smoothstep(0.018,0.0,abs(r-pt))*step(0.28,r);L+=smoothstep(0.01,0.0,abs(r-0.28));
    float gl=step(0.35,fract(g*40.0/(2.0*3.14159265)))*step(0.915,r)*step(r,0.965)*step(0.4,h2(floor(vec2(g*40.0/(2.0*3.14159265),3.0))));L+=gl*0.7;float fill=smoothstep(1.0,0.0,r)*0.22+step(r,pet)*step(0.62,r)*0.16;al=(L+fill)*step(r,1.0)*smoothstep(1.0,0.72,p);vec3 c=mix(c2,c1,clamp(L,0.0,1.0));
	al = clamp(al * a, 0.0, 1.0); if (al < 0.004) { discard; } c *= 1.6 / max(1.6, max(c.r, max(c.g, c.b))); ALBEDO = c * al; ALPHA = al * 0.68;
}
