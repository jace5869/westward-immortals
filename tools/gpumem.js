// injected before the page loads when a scene is run with {"mem":1}: counts the bytes behind every texture and buffer the page asks for. Read it with window.__mem()
module.exports = () => {
  const B = { tex: new Map(), rb: new Map() }, bpp = (f) => ({ 0x8058: 4, 0x8C43: 4, 0x881A: 8, 0x8814: 16, 0x8229: 1, 0x822B: 2, 0x822D: 2, 0x822F: 4, 0x8C3A: 4, 0x81A6: 4, 0x8CAC: 4, 0x88F0: 4, 0x81A5: 2, 0x1908: 4, 0x1907: 3, 0x1903: 1, 0x1902: 4 }[f] || 4);
  const wrap = (g) => {
    if (g.__m) return g; g.__m = 1; const bound = {}; let rb = null, unit = 0; const cur = (t) => bound[unit + ':' + (t >= 0x8515 && t <= 0x851A ? 0x8513 : t)];
    const W = (n, f) => { const o = g[n]; if (o) g[n] = function (...a) { f(a); return o.apply(g, a); }; };
    W('activeTexture', a => { unit = a[0]; }); W('bindTexture', a => { bound[unit + ':' + a[0]] = a[1]; }); W('bindRenderbuffer', a => { rb = a[1]; }); W('deleteTexture', a => B.tex.delete(a[0])); W('deleteRenderbuffer', a => B.rb.delete(a[0]));
    const put = (t, lvl, face, bytes) => { const T = cur(t); if (!T) return; const e = B.tex.get(T) || {}; e[lvl + ':' + face] = bytes; B.tex.set(T, e); };
    W('texImage2D', a => { const src = a.length < 9 ? a[a.length - 1] : null, w = src ? src.width : a[3], h = src ? src.height : a[4]; put(a[0], a[1], a[0], w * h * bpp(a[2])); });
    W('texImage3D', a => put(a[0], a[1], 0, a[3] * a[4] * a[5] * bpp(a[2])));
    W('texStorage2D', a => { let s = 0; for (let i = 0; i < a[1]; i++) s += Math.max(1, a[3] >> i) * Math.max(1, a[4] >> i) * bpp(a[2]); put(a[0], 's', 0, s * (a[0] === 0x8513 ? 6 : 1)); });
    W('texStorage3D', a => { let s = 0; for (let i = 0; i < a[1]; i++) s += Math.max(1, a[3] >> i) * Math.max(1, a[4] >> i) * a[5] * bpp(a[2]); put(a[0], 's', 0, s); });
    W('generateMipmap', a => { const T = cur(a[0]), e = T && B.tex.get(T); if (e && !e.s) { let s = 0; for (const k in e) if (/^0:/.test(k)) s += e[k]; e.mip = s / 3; } });
    W('renderbufferStorage', a => B.rb.set(rb, a[2] * a[3] * bpp(a[1]))); W('renderbufferStorageMultisample', a => B.rb.set(rb, a[1] * a[3] * a[4] * bpp(a[2]))); return g;
  };
  const G = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { const c = G.call(this, t, ...a); return c && /webgl/.test(t) ? wrap(c) : c; };
  window.__mem = () => { let t = 0, r = 0; for (const e of B.tex.values()) for (const k in e) t += e[k]; for (const v of B.rb.values()) r += v; return { textures: B.tex.size, textureMB: +(t / 1048576).toFixed(1), renderbufferMB: +(r / 1048576).toFixed(1), top: [...B.tex.values()].map(e => Object.values(e).reduce((a, b) => a + b, 0) / 1048576).sort((a, b) => b - a).slice(0, 8).map(v => +v.toFixed(1)) }; };
};
