/* ============================================================
   SCULPT — turns lists of blended shapes into smooth skinned meshes.
   Each hero is described as layers of soft-blended volumes attached to
   bones; the surface is extracted, shaded with baked creases, and
   weighted to the skeleton so it bends like a body, not like blocks.
   ============================================================ */
const _c = new THREE.Color(), H = (h) => { _c.set(h); return [_c.r, _c.g, _c.b]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hash3 = (x, y, z) => { let n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
const noise3 = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = smooth(x - X), g = smooth(y - Y), h = smooth(z - Z), q = (a, b, c) => hash3(X + a, Y + b, Z + c); return lerp(lerp(lerp(q(0, 0, 0), q(1, 0, 0), f), lerp(q(0, 1, 0), q(1, 1, 0), f), g), lerp(lerp(q(0, 0, 1), q(1, 0, 1), f), lerp(q(0, 1, 1), q(1, 1, 1), f), g), h); };

/* ---- shape constructors (coordinates are local to a bone) ---- */
const C = (b, a, e, ra, rb = ra, o) => Object.assign({ k: 'c', b, a, e, ra, rb }, o);          // tapered capsule
const E = (b, c, r, o) => Object.assign({ k: 'e', b, c, r: typeof r === 'number' ? [r, r, r] : r }, o); // ellipsoid
const B = (b, c, h, q = .01, o) => Object.assign({ k: 'b', b, c, h, q }, o);                         // rounded box
const T = (b, c, R, r, o) => Object.assign({ k: 't', b, c, R, r }, o);                              // ring
const mirror = (L) => L.flatMap(p => { const f = v => v && [-v[0], v[1], v[2]], m = Object.assign({}, p, { b: p.b.replace(/R$/, 'L') }); for (const k of ['a', 'e', 'c']) if (p[k] && Array.isArray(p[k])) m[k] = f(p[k]); if (p.rot) m.rot = [p.rot[0], -p.rot[1], -p.rot[2]]; return [p, m]; });
const strand = (b, pts, r0, r1, o) => pts.slice(1).map((p, i) => { const n = pts.length - 1; return C(b, pts[i], p, lerp(r0, r1, i / n), lerp(r0, r1, (i + 1) / n), o); });
const sdf = (prims, m, o) => Object.assign({ prims, m, k: .03, cell: .024 }, o);
const M = (col, rough = .8, metal = 0, emi = 0) => ({ col: typeof col === 'string' ? H(col) : col, rough, metal, emi });

/* ---- skeleton ---- */
function rigSpec(o = {}) {
  const R = Object.assign({ hip: .98, sh: .2, shY: .19, au: .29, al: .27, hx: .1, lu: .45, ll: .43, sp: .1, ch: .2, nk: .215, hd: .075, head: 1.2, extra: [] }, o);
  return { R, bones: [['hips', null, [0, R.hip, 0]], ['spine', 'hips', [0, R.sp, 0]], ['chest', 'spine', [0, R.ch, 0]], ['neck', 'chest', [0, R.nk, 0]], ['head', 'neck', [0, R.hd, .012]],
    ['armUR', 'chest', [-R.sh, R.shY, 0]], ['armLR', 'armUR', [0, -R.au, 0]], ['handR', 'armLR', [0, -R.al, 0]], ['armUL', 'chest', [R.sh, R.shY, 0]], ['armLL', 'armUL', [0, -R.au, 0]], ['handL', 'armLL', [0, -R.al, 0]],
    ['legUR', 'hips', [-R.hx, -.04, 0]], ['legLR', 'legUR', [0, -R.lu, 0]], ['footR', 'legLR', [0, -R.ll, 0]], ['legUL', 'hips', [R.hx, -.04, 0]], ['legLL', 'legUL', [0, -R.lu, 0]], ['footL', 'legLL', [0, -R.ll, 0]],
    ['weapon', 'handR', [0, -.07, 0]], ...R.extra] };
}
function makeBones(spec) {
  const B = {}, list = []; for (const [n, p, pos, dyn] of spec.bones) { const b = new THREE.Bone(); b.name = n; b.position.set(...pos); b.userData.rest = pos; if (dyn) b.userData.dyn = dyn; if (n === 'head') b.scale.setScalar(spec.R.head); B[n] = b; list.push(b); if (p) B[p].add(b); } return { B, list };
}
function bindPose(B) { B.armUR.rotation.z = -.85; B.armUL.rotation.z = .85; B.legUR.rotation.z = -.07; B.legUL.rotation.z = .07; if (B.padR) { B.padR.rotation.z = -.85; B.padL.rotation.z = .85; } }

/* ---- compile shapes to distance functions in bind space ---- */
function compile(p, W) {
  const m = W[p.b]; if (!m) throw new Error('no bone ' + p.b); const v = (a) => new THREE.Vector3(...a).applyMatrix4(m);
  if (p.k === 'c') {
    const a = v(p.a), e = v(p.e), S = m.getMaxScaleOnAxis(), bx = e.x - a.x, by = e.y - a.y, bz = e.z - a.z, L = bx * bx + by * by + bz * bz || 1e-9, ra = p.ra * S, rb = p.rb * S, R = Math.max(ra, rb);
    p.box = [Math.min(a.x, e.x) - R, Math.min(a.y, e.y) - R, Math.min(a.z, e.z) - R, Math.max(a.x, e.x) + R, Math.max(a.y, e.y) + R, Math.max(a.z, e.z) + R];
    const ax = a.x, ay = a.y, az = a.z; p.f = (x, y, z) => { const px = x - ax, py = y - ay, pz = z - az; let h = (px * bx + py * by + pz * bz) / L; h = h < 0 ? 0 : h > 1 ? 1 : h; const dx = px - bx * h, dy = py - by * h, dz = pz - bz * h; return Math.sqrt(dx * dx + dy * dy + dz * dz) - ra - (rb - ra) * h; }; return p;
  }
  const loc = new THREE.Matrix4().compose(new THREE.Vector3(...p.c), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(p.rot || [0, 0, 0]))), new THREE.Vector3(1, 1, 1)), w = m.clone().multiply(loc), c = new THREE.Vector3().setFromMatrixPosition(w), i = w.clone().invert().elements, S = m.getMaxScaleOnAxis();
  const R = S * (p.k === 'e' ? Math.max(...p.r) : p.k === 'b' ? Math.hypot(...p.h) + p.q : p.R + p.r); p.box = [c.x - R, c.y - R, c.z - R, c.x + R, c.y + R, c.z + R];
  let g; if (p.k === 'e') { const [a, b, d] = p.r; g = (x, y, z) => { const X = x / a, Y = y / b, Z = z / d, k0 = Math.sqrt(X * X + Y * Y + Z * Z), k1 = Math.sqrt(X * X / a / a + Y * Y / b / b + Z * Z / d / d); return k1 < 1e-6 ? -Math.min(a, b, d) : k0 * (k0 - 1) / k1; }; }
  else if (p.k === 'b') { const [a, b, d] = p.h, q = p.q; g = (x, y, z) => { const X = Math.abs(x) - a + q, Y = Math.abs(y) - b + q, Z = Math.abs(z) - d + q; return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - q; }; }
  else { const { R: A, r } = p, s = p.sq || 1; g = (x, y, z) => { const q = Math.hypot(x, z * s) - A; return Math.hypot(q, y) - r; }; }
  p.f = (x, y, z) => S * g(i[0] * x + i[4] * y + i[8] * z + i[12], i[1] * x + i[5] * y + i[9] * z + i[13], i[2] * x + i[6] * y + i[10] * z + i[14]); return p;
}
function fieldOf(L) {
  const pos = L.prims.filter(p => !p.neg), neg = L.prims.filter(p => p.neg), K = L.k, cut = L.cut;
  L.near = (x, y, z, rad) => { const D = pos.map(p => p.f(x, y, z)), m = Math.min(...D); return fieldOf({ prims: [...pos.filter((p, i) => D[i] < m + 2 * rad + (p.s ?? K) * 2), ...neg.filter(p => p.f(x, y, z) < rad * 1.6 + .03)], k: K, cut }); };
  return (x, y, z) => { let d = 1e3; for (let i = 0; i < pos.length; i++) { const e = pos[i].f(x, y, z), k = pos[i].s ?? K; const h = k - Math.abs(d - e); d = Math.min(d, e) - (h > 0 ? h * h / (4 * k) : 0); } for (let i = 0; i < neg.length; i++) { const e = -neg[i].f(x, y, z), k = neg[i].s ?? K * .5, h = k - Math.abs(d - e); d = Math.max(d, e) + (h > 0 ? h * h / (4 * k) : 0); } if (cut) for (const c of cut) d = Math.max(d, c[0] * x + c[1] * y + c[2] * z - c[3]); return d; };
}

class MeshOut { constructor() { this.P = []; this.N = []; this.C = []; this.M = []; this.F = []; this.SI = []; this.SW = []; this.I = []; } get n() { return this.P.length / 3; } }
function pushWeights(out, acc) { const e = [...acc.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4); let s = 0; for (const q of e) s += q[1]; for (let i = 0; i < 4; i++) { out.SI.push(e[i] ? e[i][0] : 0); out.SW.push(e[i] ? e[i][1] / s : 0); } }

let SQ = 1; // detail scale: bigger = fewer triangles
function meshLayer(L, W, idx, out) {
  L.prims.forEach(p => compile(p, W)); const f = L.f = fieldOf(L), h = L.cell * SQ, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (const p of L.prims) if (!p.neg) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], p.box[i]); b[i + 3] = Math.max(b[i + 3], p.box[i + 3]); }
  L.box = b; const o = [b[0] - 2 * h, b[1] - 2 * h, b[2] - 2 * h], n = [0, 1, 2].map(i => Math.ceil((b[i + 3] - o[i]) / h) + 3), [nx, ny, nz] = n, V = new Float32Array(nx * ny * nz), S = 6, BL = [], bx = Math.ceil(nx / S), by = Math.ceil(ny / S), rad = S * h * .87 * 1.3 + L.k * .3;
  for (let k = 0; k < nz; k += S) for (let j = 0; j < ny; j += S) for (let i = 0; i < nx; i += S) {
    const d = f(o[0] + (i + 2.5) * h, o[1] + (j + 2.5) * h, o[2] + (k + 2.5) * h), far = Math.abs(d) > rad, fn = far ? null : L.near(o[0] + (i + 2.5) * h, o[1] + (j + 2.5) * h, o[2] + (k + 2.5) * h, rad); if (fn) BL[(i / S | 0) + bx * ((j / S | 0) + by * (k / S | 0))] = fn;
    for (let c = k; c < Math.min(nz, k + S); c++) for (let q = j; q < Math.min(ny, j + S); q++) for (let a = i; a < Math.min(nx, i + S); a++) V[a + nx * (q + ny * c)] = far ? d : fn(o[0] + a * h, o[1] + q * h, o[2] + c * h);
  }
  const fi = L.face ? W.head.clone().invert() : null, fv = new THREE.Vector3(); const id = new Int32Array(nx * ny * nz).fill(-1), base = out.n, m = L.m, pos = L.prims.filter(p => !p.neg), sig = L.sig || .035, cv = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1], ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = i + nx * (j + ny * k); let s = 0; for (let c = 0; c < 8; c++) if (V[q + cv[c]] < 0) s++; if (s === 0 || s === 8) continue;
    let x = 0, y = 0, z = 0, t = 0; for (const [a, c] of ED) { const va = V[q + cv[a]], vc = V[q + cv[c]]; if ((va < 0) === (vc < 0)) continue; const r = va / (va - vc); x += lerp(a & 1, c & 1, r); y += lerp(a >> 1 & 1, c >> 1 & 1, r); z += lerp(a >> 2, c >> 2, r); t++; }
    x = o[0] + (i + x / t) * h; y = o[1] + (j + y / t) * h; z = o[2] + (k + z / t) * h;
    const f = BL[(i / S | 0) + bx * ((j / S | 0) + by * (k / S | 0))] || L.f, e = h * .3; let gx, gy, gz; for (let it = 0; it < 2; it++) { const d = f(x, y, z); gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (it === 0) { const D = clamp(d, -h * .6, h * .6); x -= gx * D; y -= gy * D; z -= gz * D; } }
    id[q] = out.n; out.P.push(x, y, z); out.N.push(gx, gy, gz); const col = typeof m.col === 'function' ? m.col(x, y, z, gx, gy, gz) : m.col; out.C.push(col[0], col[1], col[2]); out.M.push(m.metal, m.rough, col[3] ?? m.emi); if (L.face) { fv.set(x, y, z).applyMatrix4(fi); out.F.push(fv.x / .25 + .5, fv.y / .25, 1.5 + fv.z); } else out.F.push(0, 0, 0);
    const acc = new Map(); for (const p of pos) { const d = Math.max(0, p.f(x, y, z) + .004), w = Math.exp(-d / sig); if (w > .002) { const I = idx[p.b]; acc.set(I, Math.max(acc.get(I) || 0, w)); } } if (!acc.size) acc.set(idx[pos[0].b], 1); pushWeights(out, acc);
  }
  const quad = (a, b, c, d) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; const P = out.P, N = out.N, ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2]; const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const s = nx * (N[a * 3] + N[c * 3]) + ny * (N[a * 3 + 1] + N[c * 3 + 1]) + nz * (N[a * 3 + 2] + N[c * 3 + 2]); if (s >= 0) out.I.push(a, b, c, a, c, d); else out.I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = i + nx * (j + ny * k), s = V[q] < 0; if (s !== V[q + 1] < 0) quad(id[q], id[q - nx], id[q - nx - nx * ny], id[q - nx * ny]); if (s !== V[q + nx] < 0) quad(id[q], id[q - 1], id[q - 1 - nx * ny], id[q - nx * ny]); if (s !== V[q + nx * ny] < 0) quad(id[q], id[q - 1], id[q - 1 - nx], id[q - nx]); }
  return base;
}
/* A flexible sheet or tube: f(u,v) gives a point local to bone b; w(u,v) optionally blends bones. */
const grid = (b, nu, nv, f, m, o) => Object.assign({ grid: 1, b, nu, nv, fn: f, m }, o);
function meshGrid(L, W, idx, out) {
  const base = out.n, { nu, nv } = L, m = L.m, mat = W[L.b], P = [], v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { v.set(...L.fn(i / nu, j / nv)).applyMatrix4(mat); P.push(v.x, v.y, v.z); }
  const at = (i, j, t) => { if (L.wrap) i = (i + nu) % nu; else i = clamp(i, 0, nu); j = clamp(j, 0, nv); const q = (i + j * (nu + 1)) * 3; return t.set(P[q], P[q + 1], P[q + 2]); }, t0 = new THREE.Vector3(), t1 = new THREE.Vector3();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    a.copy(at(i + 1, j, t0)).sub(at(i - 1, j, t1)); b.copy(at(i, j + 1, t0)).sub(at(i, j - 1, t1)); v.crossVectors(a, b); if (v.lengthSq() < 1e-14) v.set(0, 1, 0); v.normalize(); if (L.flip) v.negate(); at(i, j, t0); if (!L.wrap && i === nu) t0.set(P[(i + j * (nu + 1)) * 3], P[(i + j * (nu + 1)) * 3 + 1], P[(i + j * (nu + 1)) * 3 + 2]);
    out.P.push(t0.x, t0.y, t0.z); out.N.push(v.x, v.y, v.z); const col = typeof m.col === 'function' ? m.col(i / nu, j / nv, t0.x, t0.y, t0.z) : m.col; out.C.push(col[0], col[1], col[2]); out.M.push(m.metal, m.rough, col[3] ?? m.emi); if (L.uv) out.F.push(lerp(L.uv[0], L.uv[2], i / nu), lerp(L.uv[1], L.uv[3], j / nv), 3); else out.F.push(0, 0, 0);
    const acc = new Map(); if (L.w) { for (const [n, w] of L.w(i / nu, j / nv, t0.x)) if (w > .001) acc.set(idx[n], (acc.get(idx[n]) || 0) + w); } else acc.set(idx[L.b], 1); pushWeights(out, acc);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = base + i + j * (nu + 1), r = q + nu + 1; if (L.flip) out.I.push(q, r, q + 1, q + 1, r, r + 1); else out.I.push(q, q + 1, r, q + 1, r + 1, r); }
}
/* Handy sheets */
const lathe = (b, pts, m, o = {}) => { const c = o.c || [0, 0, 0], q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot || [0, 0, 0]))), v = new THREE.Vector3(), n = pts.length - 1; return grid(b, o.seg || 20, n * (o.sub || 1), (u, t) => { const k = t * n, i = Math.min(n - 1, Math.floor(k)), f = k - i, r = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f); v.set(Math.sin(u * TAU) * r * (o.sx || 1), y, Math.cos(u * TAU) * r * (o.sz || 1)).applyQuaternion(q); return [v.x + c[0], v.y + c[1], v.z + c[2]]; }, m, Object.assign({ wrap: 1 }, o)); };
const legW = (len) => (u, v, x) => { const s = smooth(x / .22 + .5), t = clamp(v * len / .75, 0, 1) * .9, k = smooth((v * len - .42) / .4) * .55; return [['hips', 1 - t], ['legUR', t * (1 - s) * (1 - k)], ['legUL', t * s * (1 - k)], ['legLR', t * (1 - s) * k], ['legLL', t * s * k]]; };
/* ribbon that follows a chain of springy bones; first bone is the root */
const ribbon = (chain, seg, wid, m, o = {}) => grid(chain[0], (o.nu || 6) * 1.5 | 0, chain.length * 7, (u, v) => { const L = seg * chain.length * v, x = (u - .5) * 2, w = wid(v), c = o.curve ?? .15; return [x * w + (o.sx || 0) * v, -L, -Math.cos(x * 1.5) * w * c + (o.wave || 0) * Math.sin(x * 9) * v + (o.z || 0)]; }, m, { uv: o.uv, w: (u, v) => { const k = v * chain.length - .5, i = clamp(Math.floor(k), 0, chain.length - 1), f = clamp(k - i, 0, 1), j = Math.min(chain.length - 1, i + 1); return k < 0 ? [[chain[0], 1]] : [[chain[i], 1 - f], [chain[j], f]]; } });
const chainBones = (name, parent, pos, n, seg, dyn) => Array.from({ length: n }, (_, i) => [name + i, i ? name + (i - 1) : parent, i ? [0, -seg, 0] : pos, Object.assign({ len: seg }, dyn)]);

function sculpt(def) {
  const spec = rigSpec(def.rig), { B, list } = makeBones(spec); bindPose(B); B.hips.updateMatrixWorld(true); const W = {}, idx = {}; list.forEach((b, i) => { W[b.name] = b.matrixWorld.clone(); idx[b.name] = i; });
  const out = new MeshOut(); for (const L of def.layers) L.grid ? meshGrid(L, W, idx, out) : meshLayer(L, W, idx, out);
  // creases: darken where other surfaces crowd in
  const F = def.layers.filter(L => L.f && !L.noAO); for (let i = 0; i < out.n; i++) { const x = out.P[i * 3], y = out.P[i * 3 + 1], z = out.P[i * 3 + 2], a = out.N[i * 3], b = out.N[i * 3 + 1], c = out.N[i * 3 + 2]; let o = 0; for (const [h, w] of [[.035, 9], [.1, 3.6]]) { let d = h; for (const L of F) { const q = L.box, X = x + a * h, Y = y + b * h, Z = z + c * h; if (X < q[0] - d || Y < q[1] - d || Z < q[2] - d || X > q[3] + d || Y > q[4] + d || Z > q[5] + d) continue; const e = L.f(X, Y, Z); if (e < d) d = e; } o += Math.max(0, h - Math.max(d, 0)) * w; } const s = clamp(o, 0, 1) * .8, g = .86 + .14 * clamp(y / 1.3, 0, 1), mx = Math.max(out.C[i * 3], out.C[i * 3 + 1], out.C[i * 3 + 2], .001); for (let k = 0; k < 3; k++) { const v = out.C[i * 3 + k]; out.C[i * 3 + k] = lerp(v, v * (.16 + .3 * v / mx), s) * g; } }
  const g = new THREE.BufferGeometry(), A = (n, a, s, T = Float32Array) => g.setAttribute(n, new THREE.BufferAttribute(new T(a), s)); A('position', out.P, 3); A('normal', out.N, 3); A('color', out.C, 3); A('mre', out.M, 3); A('fuv', out.F, 3); A('skinIndex', out.SI, 4, Uint16Array); A('skinWeight', out.SW, 4); g.setIndex(out.n > 65535 ? new THREE.BufferAttribute(new Uint32Array(out.I), 1) : new THREE.BufferAttribute(new Uint16Array(out.I), 1)); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.6;
  return { geo: g, spec, def, verts: out.n };
}

/* ---- material: soft two-tone light, painted faces and cloth, crisp rim, hit flash ---- */
const BLANK = (() => { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; })();
/* light on fighters, drawn as a cel: two flat tones of light and one of shade with a thin warm line where they meet, and highlights with a hard edge.
   A face keeps its soft turn (vHd: how much of a corner belongs to the head): hard shade across a nose and a mouth reads as dirt */
const TOON = (c) => c.replace('reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', `{ float ndh_ = saturate( dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) ) ), a_ = material.roughness, th_ = 1. - a_ * a_ * .5 - .003;
	reflectedLight.directSpecular += directLight.color * material.specularColor * smoothstep( th_ - .01, th_ + .01, ndh_ ) * smoothstep( .0, .12, dotNL ) * mix( 2.4, .6, a_ ) * ( 1. - smoothstep( .5, .78, a_ ) ); }`)
  .replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `float ndl = dot( geometryNormal, directLight.direction ), c1_ = smoothstep( .06, .11, ndl ), c2_ = smoothstep( .6, .65, ndl ), wr = saturate( ( ndl + .22 ) / 1.22 );
	vec3 cel_ = c1_ * ( .8 + .2 * c2_ ) + vec3( .16, .04, .0 ) * c1_ * ( 1. - smoothstep( .11, .2, ndl ) ), soft_ = mix( wr * wr * ( 1.6 - .6 * wr ), smoothstep( .03, .4, wr ) * ( .8 + .2 * wr ), .5 ) + vec3( .13, .03, .0 ) * smoothstep( -.3, .0, ndl ) * smoothstep( .3, .0, ndl );
	reflectedLight.directDiffuse += directLight.color * BRDF_Lambert( material.diffuseColor ) * mix( cel_, soft_, vHd );`);
/* light that lives: everything that glows breathes, and a brighter band climbs through it now and then. An armour can also carry light of its own
   through its plates (uGlow: which kind, how strong, how fast, how fine): 1 cracks, 2 seams between scales, 3 veins, 4 stars */
const GLOWU = 'uniform float uT;uniform vec4 uGlow;uniform vec3 uGlowC;', GLOWF = `
      float gBreath(vec3 p){return .84+.2*sin(uT*2.1+p.y*4.)+.55*pow(max(0.,sin(p.y*2.5-uT*1.3)),16.);}
      float gPat(vec3 p){float k=uGlow.x,s=uGlow.w,t=uT*uGlow.z,g;
        if(k<1.5){float n=nn(p*s)*.7+nn(p*s*2.3+7.)*.3;g=smoothstep(.06,0.,abs(n-.5))*(.6+.4*sin(t*2.+n*24.));}
        else if(k<2.5){vec2 q=vec2((p.x+p.z*.4)*1.5,p.y*1.2)*s;q.x+=.5*floor(q.y);vec2 f=fract(q)-.5;g=smoothstep(.075,0.,abs(length(vec2(f.x,f.y-.5))-.52))*(.16+.84*pow(.5+.5*sin(t*1.6-p.y*5.+p.x*2.),3.));}
        else if(k<3.5){float w=sin(p.y*s*2.+sin(p.x*s*1.3+t)*1.6+sin(p.z*s*1.7-t*.7)*1.6-t*2.);g=smoothstep(.78,1.,w);}
        else{vec3 c=floor(p*s*3.),f=fract(p*s*3.)-.5;float h=hh(c);g=step(.84,h)*smoothstep(.42,.04,length(f))*(.45+.55*sin(t*3.+h*50.));}
        return g;}`;
/* the edge light: one hard band on the side the sun is on, so it belongs to the scene */
const RIM = `vec3 rS=(viewMatrix*vec4(uSunD,0.)).xyz;float rV=clamp(dot(normal,normalize(vViewPosition)),0.,1.),rm=pow(1.-rV,3.2);float rH=smoothstep(.62,.68,1.-rV)*smoothstep(-.05,.18,dot(normal,rS));outgoingLight+=(uRim*.5+uSunC*.5)*(diffuseColor.rgb*.7+.18)*(rH*.95*(1.-.75*vHd)+rm*(.2+.25*vHd))*uRimS*(.35+.65*liF_);outgoingLight+=diffuseColor.rgb*(.07+.13*rV);
      {float hk=uFlash*(.28+.72*rm);outgoingLight=outgoingLight*(1.+hk*.55)+vec3(1.,.40,.10)*hk*.62;}
      {float lu=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=max(mix(vec3(lu),outgoingLight,1.1),0.);}`;
const HEADV = 'uniform float uHeadB;varying float vHd;', HEADS = '\n#ifdef USE_SKINNING\nvHd=dot(skinWeight,vec4(equal(skinIndex,vec4(uHeadB))));\n#else\nvHd=0.;\n#endif\n';
function heroMaterial(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: !!o.ghost, depthWrite: !o.ghost, blending: o.ghost ? THREE.AdditiveBlending : THREE.NormalBlending }); m.envMapIntensity = .8;
  const U = m.userData.U = o.U || { uRim: { value: new THREE.Color(o.rim || '#ffe2b0') }, uRimS: { value: o.rimS ?? .5 }, uFlash: { value: 0 }, uTint: { value: new THREE.Color(o.tint || '#ffffff') }, uTintA: { value: o.tintA || 0 }, uFade: { value: o.fade ?? 1 }, uDis: { value: 0 }, uFace: { value: BLANK }, uMood: { value: 0 }, uEye: { value: .25 } }; U.uMark ||= { value: 1 }; U.uHeadB ||= { value: -1 }; U.uGlow ||= { value: new THREE.Vector4(0, 0, 1, 10) }; U.uGlowC ||= { value: new THREE.Color(1, 1, 1) };
  m.onBeforeCompile = (s) => {
    LIT(s); s.uniforms.uSunD = SH.sunD; s.uniforms.uSunC = SH.sunC; s.uniforms.uT = SH.t; Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mre,fuv; varying vec3 vMre,vBind,vF;' + HEADV).replace('#include <begin_vertex>', '#include <begin_vertex>\nvMre=mre; vBind=position; vF=fuv;' + HEADS);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vMre,vBind,vF; varying float vHd; uniform vec3 uRim,uTint,uSunD,uSunC; uniform float uRimS,uFlash,uTintA,uFade,uDis,uMood,uEye,uMark; uniform sampler2D uFace; float gMetal; ${GLOWU}
      float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}${GLOWF}`)
      .replace('#include <lights_physical_pars_fragment>', () => TOON(THREE.ShaderChunk.lights_physical_pars_fragment))
      .replace('#include <color_fragment>', `#include <color_fragment>
      gMetal=vMre.x; vec3 fEm=vec3(0.); if(uDis>0.&&nn(vBind*9.)*.75+nn(vBind*30.)*.25<uDis) discard;
      if(vF.z>2.5){ vec4 q=texture2D(uFace,vec2(.503+vF.x*.494,.497-vF.y*.494)); diffuseColor.rgb*=q.rgb; }
      else if(vF.z>1.52&&vF.x>0.&&vF.x<1.&&vF.y>0.&&vF.y<1.){ vec4 q=texture2D(uFace,vec2(mod(uMood,2.)*.5+vF.x*.5,.5-floor(uMood*.5)*.5+vF.y*.5)); diffuseColor.rgb=diffuseColor.rgb*(1.-q.a)+q.rgb; fEm=q.rgb*uEye; }
      if(!gl_FrontFacing) diffuseColor.rgb*=diffuseColor.rgb*.55+.12;
      diffuseColor.rgb=mix(diffuseColor.rgb,uTint,uTintA);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMre.y,.08,1.);\n#ifdef USE_ROUGHNESSMAP\nroughnessFactor=clamp(roughnessFactor*texture2D(roughnessMap,vRoughnessMapUv).g,.08,1.);\n#endif').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMre.x;\n#ifdef USE_METALNESSMAP\nmetalnessFactor*=texture2D(metalnessMap,vMetalnessMapUv).b;\n#endif\ngMetal=metalnessFactor;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vMre.z*gBreath(vBind)+fEm;')
      .replace('#include <opaque_fragment>', `${RIM}
      ${o.ghost ? 'diffuseColor.a=uFade*(.18+rm); outgoingLight=uTint*(.35+rm*1.4);' : ''}
      if(uDis>0.) outgoingLight+=uTint*smoothstep(.1,0.,nn(vBind*9.)*.75+nn(vBind*30.)*.25-uDis)*2.;
      #include <opaque_fragment>
      ${o.ghost ? '' : 'gl_FragColor.a=uMark;'}`);
  }; m.customProgramCacheKey = () => 'hero' + (o.ghost ? 'g' : ''); return m;
}
/* a coloured ink line around each hero: the same mesh, pushed out and drawn inside-out. It is also set back from the eye a little, and more on the head
   (hb: which bone the head is), so that it only shows round the outside and does not creep into noses, mouths and folds. What glows (mre.z) keeps its light: no line round it */
const INKS = {}, inkMaterial = (hb = -1) => INKS[hb] || (INKS[hb] = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { w: { value: 1 }, hb: { value: hb } },
  vertexShader: `#include <common>
#include <skinning_pars_vertex>
attribute vec3 color; attribute vec4 mre; uniform float w,hb; varying vec3 vC; void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
float hd=0.;
#ifdef USE_SKINNING
hd=dot(skinWeight,vec4(equal(skinIndex,vec4(hb))));
#endif
vec4 q=modelViewMatrix*vec4(transformed,1.);vec3 n=normalize(normalMatrix*objectNormal);float k=w*clamp(-q.z*.0015,.004,.055)*(1.-smoothstep(.12,.3,mre.z));q.xyz+=n*k*(1.-.4*hd);q.z-=k*(.5+3.*hd);vec3 c=color*color;vC=c/max(max(c.r,max(c.g,c.b)),.02)*.03+vec3(.006,.003,.006);gl_Position=projectionMatrix*q;}`,
  fragmentShader: 'varying vec3 vC;void main(){gl_FragColor=vec4(vC,.5);}' }));
