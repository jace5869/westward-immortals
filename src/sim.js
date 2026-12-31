/* ============================================================
   SIM — match rules, heroes' abilities and CPU players.
   No graphics in here: the renderer reads units and drains events.
   Team 0 starts at +z and marches towards -z. Facing = (sin d, cos d).
   ============================================================ */
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const hyp = (x, z) => Math.sqrt(x * x + z * z), dist = (a, b) => hyp(a.x - b.x, a.z - b.z); // much quicker than Math.hypot
const other = (t) => 1 - t, fwd = (team) => team === 0 ? -1 : 1;

/* ---------------- Arenas ----------------
   One data file each in maps/<id>.js; MAPS.md explains every field. Each file lists half of the
   arena and the other half is made by symmetry, so both sides are always fair.
   What the rest of the game may ask, all in metres and all cheap (a table look-up):
     walkDist(x, z)  < 0 where a hero can stand, > 0 inside a wall, a hole or off the edge
     edgeDist(x, z)  the same but ignoring solid things: > 0 where the floor ends
     pathDist(x, z)  distance to the nearest troop path
     zoneDist(x, z)  < 0 inside the area of the local rule (ice, currents)
     holeDist(x, z)  < 0 inside a hole that the map file lists (pond, lava)
     halfWidth(z)    the furthest walkable |x| at this z
     mapOutline()    the edge of the floor as closed loops of points, for rails and the minimap */
const MAP_IDS = ['terrace', 'flame', 'palace', 'bamboo', 'court', 'desert', 'snow', 'webs', 'market', 'hell'], MAPS = [];
function defMap(id, m) { MAPS.push(Object.assign({ id }, m)); MAPS.sort((a, b) => MAP_IDS.indexOf(a.id) - MAP_IDS.indexOf(b.id)); }
/* points along part of a circle; angles in degrees, 0 = +z (towards team 0), 90 = +x */
const arcPts = (x, z, r, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n) * Math.PI / 180; return [x + Math.sin(a) * r, z + Math.cos(a) * r]; });

/* signed distance to one shape: ['circle', x, z, r] ['cap', x1, z1, x2, z2, r1, r2] ['line', points, r]
   ['box', x, z, halfWidth, halfDepth, degrees, cornerRadius] ['ring', x, z, r, halfThickness] ['poly', points, rounding] */
const capD = (x, z, ax, az, bx, bz, r0, r1) => { bx -= ax; bz -= az; const t = clamp(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1), 0, 1); return Math.hypot(x - ax - bx * t, z - az - bz * t) - (r0 + (r1 - r0) * t); };
function shapeDist(s, x, z) {
  switch (s[0]) {
    case 'circle': return Math.hypot(x - s[1], z - s[2]) - s[3];
    case 'cap': return capD(x, z, s[1], s[2], s[3], s[4], s[5], s[6] ?? s[5]);
    case 'line': { let d = 1e9; const P = s[1]; for (let i = 1; i < P.length; i++) d = Math.min(d, capD(x, z, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], s[2], s[2])); return d; }
    case 'box': { const a = (s[5] || 0) * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), q = Math.min(s[6] ?? 1.5, s[3], s[4]), dx = x - s[1], dz = z - s[2], X = Math.abs(dx * c - dz * n) - s[3] + q, Z = Math.abs(dx * n + dz * c) - s[4] + q; return Math.hypot(Math.max(X, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Z), 0) - q; }
    case 'ring': return Math.abs(Math.hypot(x - s[1], z - s[2]) - s[3]) - s[4];
    case 'poly': { const P = s[1]; let d = 1e9, on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, az] = P[i], [bx, bz] = P[j]; d = Math.min(d, capD(x, z, ax, az, bx, bz, 0, 0)); if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) on = !on; } return (on ? -d : d) - (s[2] || 0); }
  } return 1e9;
}
const MapKit = { // turns the lists in a map file into tables
  S: .5, C: 2, // metres per cell: distance tables, route table
  meta: s => { const o = s[s.length - 1]; return o && typeof o === 'object' && !Array.isArray(o) ? o : null; },
  flip(m, p) { return m.sym === 'mirror' ? [p[0], -p[1]] : [-p[0], -p[1]]; },
  twin(m, s) { const F = (x, z) => this.flip(m, [x, z]), t = s.slice(); if (s[0] === 'line' || s[0] === 'poly') t[1] = s[1].map(p => F(p[0], p[1])); else { [t[1], t[2]] = F(s[1], s[2]); if (s[0] === 'cap') [t[3], t[4]] = F(s[3], s[4]); if (s[0] === 'box' && m.sym === 'mirror') t[5] = -(s[5] || 0); } return t; },
  key(s) { const r = v => Math.round(v * 20) || 0, pts = s[0] === 'line' || s[0] === 'poly' ? s[1] : s[0] === 'cap' ? [[s[1], s[2]], [s[3], s[4]]] : [[s[1], s[2]]]; return s[0] + pts.map(p => r(p[0]) + ',' + r(p[1])).sort().join('|') + (s[0] === 'box' ? ',' + r((((s[5] || 0) % 180) + 180) % 180) : ''); },
  both(m, L = []) { const out = [], seen = new Set(); for (const s of L) for (const t of [s, this.twin(m, s)]) { const k = this.key(t); if (!seen.has(k)) { seen.add(k); out.push(t); } } return out; },
  spots(m, L = []) { const out = []; for (const s of L) { const p = Array.isArray(s) ? { x: s[0], z: s[1], r: s[2] } : Object.assign({}, s), f = this.flip(m, [p.x, p.z]), q = Object.assign({}, p, { x: f[0] || 0, z: f[1] || 0 }); if (p.to) q.to = this.flip(m, p.to); for (const t of [p, q]) if (!out.some(o => hyp(o.x - t.x, o.z - t.z) < .2)) out.push(t); } return out; },
  box(s) { if (s[0] === 'line' || s[0] === 'poly') { const X = s[1].map(p => p[0]), Z = s[1].map(p => p[1]), r = s[2] || 0; return [Math.min(...X) - r, Math.min(...Z) - r, Math.max(...X) + r, Math.max(...Z) + r]; } if (s[0] === 'cap') { const r = Math.max(s[5], s[6] ?? s[5]); return [Math.min(s[1], s[3]) - r, Math.min(s[2], s[4]) - r, Math.max(s[1], s[3]) + r, Math.max(s[2], s[4]) + r]; } const r = s[0] === 'box' ? (s[5] ? hyp(s[3], s[4]) : 0) : s[0] === 'ring' ? s[3] + s[4] : s[3]; return s[0] === 'box' && !r ? [s[1] - s[3], s[2] - s[4], s[1] + s[3], s[2] + s[4]] : [s[1] - r, s[2] - r, s[1] + r, s[2] + r]; },
  /* union or subtraction only has to be right near the edge; exact() then measures the rest */
  stamp(m, A, L, cut) { const S = this.S; for (const s of L) { const b = this.box(s), i0 = Math.max(0, Math.floor((b[0] - 2 + m.hx) / S)), i1 = Math.min(m.nx - 1, Math.ceil((b[2] + 2 + m.hx) / S)), j0 = Math.max(0, Math.floor((b[1] - 2 + m.hz) / S)), j1 = Math.min(m.nz - 1, Math.ceil((b[3] + 2 + m.hz) / S)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = shapeDist(s, i * S - m.hx, j * S - m.hz), k = i + j * m.nx; A[k] = cut ? Math.max(A[k], -d) : Math.min(A[k], d); } } },
  exact(m, A) {
    const { nx, nz } = m, S = this.S, N = nx * nz, X = new Float32Array(N).fill(1e5), Z = new Float32Array(N).fill(1e5), D = new Float32Array(N).fill(1e9);
    for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = i + j * nx, d = A[k]; if (Math.abs(d) > .8) continue; const gx = A[k + 1] - A[k - 1], gz = A[k + nx] - A[k - nx], l = hyp(gx, gz) || 1; X[k] = i * S - d * gx / l; Z[k] = j * S - d * gz / l; D[k] = Math.abs(d); }
    const see = (k, q, i, j) => { const dx = X[q] - i * S, dz = Z[q] - j * S, d = Math.sqrt(dx * dx + dz * dz); if (d < D[k]) { D[k] = d; X[k] = X[q]; Z[k] = Z[q]; } };
    for (let pass = 0; pass < 2; pass++) { for (let j = 1; j < nz - 1; j++) { for (let i = 1; i < nx - 1; i++) { const k = i + j * nx; see(k, k - 1, i, j); see(k, k - nx, i, j); see(k, k - nx - 1, i, j); see(k, k - nx + 1, i, j); } for (let i = nx - 2; i > 0; i--) see(i + j * nx, i + 1 + j * nx, i, j); } for (let j = nz - 2; j > 0; j--) { for (let i = nx - 2; i > 0; i--) { const k = i + j * nx; see(k, k + 1, i, j); see(k, k + nx, i, j); see(k, k + nx + 1, i, j); see(k, k + nx - 1, i, j); } for (let i = 1; i < nx - 1; i++) see(i + j * nx, i - 1 + j * nx, i, j); } }
    for (let k = 0; k < N; k++) A[k] = (A[k] > 0 ? 1 : -1) * Math.min(D[k], 99); for (let i = 0; i < nx; i++) { A[i] = A[i + nx]; A[i + (nz - 1) * nx] = A[i + (nz - 2) * nx]; } for (let j = 0; j < nz; j++) { A[j * nx] = A[1 + j * nx]; A[nx - 1 + j * nx] = A[nx - 2 + j * nx]; } return A;
  },
  build(m) {
    const S = this.S; m.sym ||= 'point'; m.floor = this.both(m, m.ground); m.cuts = this.both(m, m.holes); m.solid = this.both(m, m.solids); m.area = this.both(m, m.zone);
    let hx = 0, hz = 0; for (const s of m.floor) { const b = this.box(s); hx = Math.max(hx, -b[0], b[2]); hz = Math.max(hz, -b[1], b[3]); } m.wide = hx; m.end = hz; m.hx = Math.ceil((hx + 8) / 2) * 2; m.hz = Math.ceil((hz + 8) / 2) * 2; m.nx = 2 * m.hx / S + 1; m.nz = 2 * m.hz / S + 1;
    const E = m.edge = new Float32Array(m.nx * m.nz).fill(99); this.stamp(m, E, m.floor); this.stamp(m, E, m.cuts, 1); const A = m.walk = E.slice(); this.stamp(m, A, m.solid, 1); this.exact(m, E); this.exact(m, A);
    m.tall = new Uint8Array(m.nx * m.nz); for (const s of m.solid) { const o = this.meta(s); if (o && o.h < 2.5) continue; const T = new Float32Array(m.nx * m.nz).fill(99); this.stamp(m, T, [s]); for (let k = 0; k < T.length; k++) if (T[k] < 0) m.tall[k] = 1; }
    if (m.walls) for (let j = 0, k = 0; j < m.nz; j++) for (let i = 0; i < m.nx; i++, k++) if (E[k] > .3 && !m.cuts.some(s => shapeDist(s, i * S - m.hx, j * S - m.hz) < .5)) m.tall[k] = 1; // a cave or a street: whatever is not floor is wall
    m.hw = new Float32Array(m.nz); for (let j = 0; j < m.nz; j++) for (let i = 0; i < m.nx; i++) if (E[i + j * m.nx] < 0) m.hw[j] = Math.max(m.hw[j], Math.abs(i * S - m.hx));
    for (const k of ['peaches', 'shrines', 'brush', 'webs', 'kegs', 'pads']) if (m[k]) m[k] = this.spots(m, m[k]);
    m.lanes = []; const flip = p => this.flip(m, p); m.posts = [...m.towers.flatMap(t => [t, flip(t)]), [0, m.core], [0, -m.core]]; for (const P of m.paths) { const e = P[P.length - 1], f = flip(e), half = hyp(e[0] - f[0], e[1] - f[1]) < .3, full = half ? P.concat(P.slice(0, -1).reverse().map(flip)) : P; m.lanes.push(this.lane(full)); if (!half) { const T = P.slice().reverse().map(flip); if (T.some((p, i) => hyp(p[0] - P[i][0], p[1] - P[i][1]) > .3)) m.lanes.push(this.lane(T)); } }
    this.nav(m); m.ready = true;
  },
  lane(P) { // a smooth curve through the points, then a point every 1.5 m with its sideways direction
    { const Q = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < 8; k++) { const t = k / 8, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); Q.push([f(0), f(1)]); } } Q.push(P[P.length - 1]); P = Q; }
    let L = 0; for (let i = 1; i < P.length; i++) L += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const n = Math.round(L / 1.5), R = []; let i = 0, acc = 0; for (let k = 0; k <= n; k++) { const w = L * k / n; while (i < P.length - 2) { const l = hyp(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (acc + l >= w) break; acc += l; i++; } const l = hyp(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) || 1, f = Math.min(1, (w - acc) / l); R.push([lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f), 0, 0]); }
    R.forEach((p, k) => { const a = R[Math.max(0, k - 1)], b = R[Math.min(n, k + 1)], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; p[2] = -(b[1] - a[1]) / l; p[3] = (b[0] - a[0]) / l; }); R.len = L; return R;
  },
  /* routes: open cells of 2 m, and for each goal cell the walking distance from everywhere (made on first use, then kept) */
  nav(m) {
    const C = this.C, cx = m.hx * 2 / C, cz = m.hz * 2 / C, id = new Int16Array(cx * cz).fill(-1), P = []; m.cx = cx; m.cz = cz; const old = MAP; MAP = m;
    const X = i => -m.hx + (i % cx + .5) * C, Z = i => -m.hz + ((i / cx | 0) + .5) * C, post = i => m.posts.reduce((d, p) => Math.min(d, hyp(p[0] - X(i), p[1] - Z(i)) - (p[0] ? 0 : 1.4)), 99), open = i => walkDist(X(i), Z(i)) < -.7 && post(i) > 2.3; // guardians and pagodas are in the way too
    const start = Math.floor((0 + m.hx) / C) + Math.floor((m.core - 6 + m.hz) / C) * cx, Q = [start]; id[start] = 0; P.push(start); // only what can be reached from the pagoda
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], ok = (i, a, b) => { const x = i % cx + a, z = (i / cx | 0) + b; if (x < 0 || z < 0 || x >= cx || z >= cz) return -1; const j = x + z * cx; if (!open(j)) return -1; if (a && b && (!open(i + a) || !open(i + b * cx))) return -1; return clearLine(X(i), Z(i), X(j), Z(j), .3) ? j : -1; };
    while (Q.length) { const i = Q.pop(); for (const [a, b] of nb) { const j = ok(i, a, b); if (j >= 0 && id[j] < 0) { id[j] = P.length; P.push(j); Q.push(j); } } }
    const n = P.length, G = m.G = { n, x: new Float32Array(n), z: new Float32Array(n), nb: new Int16Array(n * 8).fill(-1), w: new Uint16Array(n * 8), F: new Array(n), id }; P.forEach((i, k) => { G.x[k] = X(i); G.z[k] = Z(i); nb.forEach(([a, b], q) => { const j = ok(i, a, b); if (j >= 0) { G.nb[k * 8 + q] = id[j]; G.w[k * 8 + q] = (a && b ? 28 : 20) * (walkDist(X(j), Z(j)) > -1.6 ? 1.35 : 1) * (post(j) < 3.6 ? 2.5 : 1); } }); });
    G.near = id.slice(); for (let i = 0; i < id.length; i++) if (id[i] < 0) { const x = X(i), z = Z(i); let b = -1, bs = 1e9; for (let r = 1; r < 40 && (b < 0 || r < 4); r++) for (let a = -r; a <= r; a++) for (let q = -r; q <= r; q++) { if (Math.max(Math.abs(a), Math.abs(q)) !== r) continue; const X0 = i % cx + a, Z0 = (i / cx | 0) + q; if (X0 < 0 || Z0 < 0 || X0 >= cx || Z0 >= cz) continue; const j = id[X0 + Z0 * cx]; if (j < 0) continue; const s = hyp(a, q) * C + (r < 4 && walkDist((x + G.x[j]) / 2, (z + G.z[j]) / 2) > .4 ? 6 : 0); if (s < bs) { bs = s; b = j; } } G.near[i] = b; }
    MAP = old;
  },
};
let MAP = null; const setMap = (id) => { const m = MAPS.find(m => m.id === id) || MAPS[0]; if (!m.ready) MapKit.build(m); return MAP = m; };
function tableAt(A, x, z) {
  const M = MAP; let fx = (x + M.hx) * 2, fz = (z + M.hz) * 2, o = 0; const mx = M.nx - 1.001, mz = M.nz - 1.001; if (fx < 0) { o -= fx; fx = 0; } else if (fx > mx) { o += fx - mx; fx = mx; } if (fz < 0) { o -= fz; fz = 0; } else if (fz > mz) { o += fz - mz; fz = mz; }
  const i = fx | 0, j = fz | 0, k = i + j * M.nx, u = fx - i, v = fz - j, a = A[k], b = A[k + M.nx]; return (a + (A[k + 1] - a) * u) * (1 - v) + (b + (A[k + M.nx + 1] - b) * u) * v + o * .5;
}
const walkDist = (x, z) => tableAt(MAP.walk, x, z), edgeDist = (x, z) => tableAt(MAP.edge, x, z);
const tallAt = (x, z) => { const i = Math.round((x + MAP.hx) * 2), j = Math.round((z + MAP.hz) * 2); return i >= 0 && j >= 0 && i < MAP.nx && j < MAP.nz && MAP.tall[i + j * MAP.nx] === 1; };
const halfWidth = (z) => { const f = clamp((z + MAP.hz) * 2, 0, MAP.nz - 1.001), j = f | 0; return Math.max(3, lerp(MAP.hw[j], MAP.hw[j + 1], f - j)); };
function pathDist(x, z) { let d = 1e9; for (const L of MAP.lanes) for (let i = 0; i < L.length; i += 2) { const j = Math.min(L.length - 1, i + 2); d = Math.min(d, capD(x, z, L[i][0], L[i][1], L[j][0], L[j][1], 0, 0)); } return d; }
function holeDist(x, z) { let d = 1e9; for (const s of MAP.cuts) d = Math.min(d, shapeDist(s, x, z)); return d; }
function zoneDist(x, z) { let d = 1e9; for (const s of MAP.area) d = Math.min(d, shapeDist(s, x, z)); return d; }
/* pull a thing with x and z back onto walkable ground, r metres clear of the edge; true if it was moved */
function pushIn(o, r) { for (let k = 0; k < 4; k++) { const d = walkDist(o.x, o.z) + r; if (d <= 0) return k > 0; let gx = walkDist(o.x + .25, o.z) - walkDist(o.x - .25, o.z), gz = walkDist(o.x, o.z + .25) - walkDist(o.x, o.z - .25); const l = hyp(gx, gz); if (l < .02) { const c = navCell(o.x, o.z); if (d > .4) { o.x = MAP.G.x[c]; o.z = MAP.G.z[c]; } return true; } o.x -= gx / l * (d + .01); o.z -= gz / l * (d + .01); } return true; }
/* can something r metres wide go straight from one spot to the other? */
function clearLine(x0, z0, x1, z1, r) { let dx = x1 - x0, dz = z1 - z0; const L = hyp(dx, dz); if (L < .5) return true; dx /= L; dz /= L; const d0 = -walkDist(x0, z0); let t = 0; while (t < L) { const d = -walkDist(x0 + dx * t, z0 + dz * t); if (t && d < 0 || d < r && (t < .9 ? d < d0 - .03 : t < L - .9)) return false; t += Math.max(.4, d - r); } return true; }
/* the same, and no guardian or pagoda between them */
function openLine(x0, z0, x1, z1, r) { for (const p of MAP.posts) if (capD(p[0], p[1], x0, z0, x1, z1, 0, 0) < 2.4 && hyp(p[0] - x0, p[1] - z0) > 3 && hyp(p[0] - x1, p[1] - z1) > 3.4) return false; return clearLine(x0, z0, x1, z1, r); }
/* nothing tall between two spots */
function sees(x0, z0, x1, z1) { const dx = x1 - x0, dz = z1 - z0, n = Math.ceil(hyp(dx, dz) * 1.6); for (let i = 1; i < n; i++) if (tallAt(x0 + dx * i / n, z0 + dz * i / n)) return false; return true; }
function navCell(x, z) { const M = MAP, C = MapKit.C; return M.G.near[clamp((x + M.hx) / C | 0, 0, M.cx - 1) + clamp((z + M.hz) / C | 0, 0, M.cz - 1) * M.cx]; }
/* the open cell to set off from: not one that is only near across a gap or a wall */
function cellFrom(x, z) { const G = MAP.G, c = navCell(x, z); if (clearLine(x, z, G.x[c], G.z[c], .1)) return c; const C = MapKit.C, i = (x + MAP.hx) / C | 0, j = (z + MAP.hz) / C | 0; let b = c, bs = 1e9; for (let q = -2; q <= 2; q++) for (let a = -2; a <= 2; a++) { const X = i + a, Z = j + q; if (X < 0 || Z < 0 || X >= MAP.cx || Z >= MAP.cz) continue; const k = G.id[X + Z * MAP.cx]; if (k < 0) continue; const d = hyp(G.x[k] - x, G.z[k] - z); if (d < bs && clearLine(x, z, G.x[k], G.z[k], .1)) { bs = d; b = k; } } return b; }
function navField(c) { // walking distance to cell c from every cell, in tenths of a metre
  const G = MAP.G; if (G.F[c]) return G.F[c]; const D = new Uint16Array(G.n).fill(65535), N = G.n + 1, Q = G.Q ||= new Int16Array(N), on = new Uint8Array(G.n); let h = 0, t = 0; D[c] = 0; Q[t++] = c;
  while (h !== t) { const i = Q[h]; h = (h + 1) % N; on[i] = 0; const d = D[i]; for (let k = i * 8, e = k + 8; k < e; k++) { const j = G.nb[k]; if (j < 0) continue; const s = d + G.w[k]; if (s < D[j]) { D[j] = s; if (!on[j]) { on[j] = 1; Q[t] = j; t = (t + 1) % N; } } } } return G.F[c] = D;
}
/* walking distance in metres between two spots, round corners */
const walkLen = (x0, z0, x1, z1) => { const d = hyp(x1 - x0, z1 - z0); return d < 3 ? d : Math.max(d, navField(navCell(x1, z1))[navCell(x0, z0)] / 10); };
/* which way to go from one spot to reach another: sets NAV.x, NAV.z (a unit vector) */
const NAV = { x: 0, z: 0 };
function steer(x0, z0, x1, z1, r = .5) {
  let tx = x1, tz = z1; if (!openLine(x0, z0, x1, z1, r)) { const G = MAP.G, F = navField(cellFrom(x1, z1)); let c = cellFrom(x0, z0); tx = G.x[c]; tz = G.z[c]; if (hyp(tx - x0, tz - z0) < 1.2) { let b = c; for (let k = 0; k < 8; k++) { const j = G.nb[c * 8 + k]; if (j >= 0 && F[j] < F[b]) b = j; } tx = G.x[b]; tz = G.z[b]; } for (let n = 0; n < 12 && F[c] > 0; n++) { let b = c; for (let k = 0; k < 8; k++) { const j = G.nb[c * 8 + k]; if (j >= 0 && F[j] < F[b]) b = j; } if (b === c) break; c = b; if (n % 2 || F[c] === 0) { if (!openLine(x0, z0, G.x[c], G.z[c], r)) break; tx = G.x[c]; tz = G.z[c]; } } }
  const dx = tx - x0, dz = tz - z0, l = hyp(dx, dz) || 1; NAV.x = dx / l; NAV.z = dz / l; return NAV;
}
/* the edge of the floor (and of every hole in it) as closed loops of [x, z] points about half a metre apart */
function mapOutline(A = MAP.edge) {
  const M = MAP, key = A === M.walk ? 'outW' : 'outE'; if (M[key]) return M[key]; const { nx, nz } = M, S = MapKit.S, P = {}, link = {}, at = (i, j) => A[i + j * nx], cut = (i, j, v) => { const k = i + j * nx + (v ? .5 : 0); if (!P[k]) { const a = at(i, j), b = v ? at(i, j + 1) : at(i + 1, j), f = a / (a - b); P[k] = [(i + (v ? 0 : f)) * S - M.hx, (j + (v ? f : 0)) * S - M.hz]; } return k; };
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = at(i, j) < 0, b = at(i + 1, j) < 0, c = at(i + 1, j + 1) < 0, d = at(i, j + 1) < 0; if (a === b && b === c && c === d) continue; const E = []; if (a !== b) E.push(cut(i, j, 0)); if (b !== c) E.push(cut(i + 1, j, 1)); if (c !== d) E.push(cut(i, j + 1, 0)); if (d !== a) E.push(cut(i, j, 1)); for (let k = 0; k < E.length; k += 2) { (link[E[k]] ||= []).push(E[k + 1]); (link[E[k + 1]] ||= []).push(E[k]); } }
  const out = [], seen = new Set(); for (const k0 in link) { if (seen.has(+k0)) continue; const L = []; let k = +k0; while (k != null && !seen.has(k)) { seen.add(k); L.push(P[k]); k = link[k].find(q => !seen.has(q)); } if (L.length > 6) out.push(L); } return M[key] = out;
}

/* Tuning knobs: these set how long a match runs. */
const TUNE = {
  waveEvery: 15, towerHp: [1750, 2100], coreHp: 2900,
  surgeAt: 150, decreeAt: 300,
  structMul: (t) => { const K = [[0, .3], [50, .42], [110, .64], [160, 1.2], [195, 4], [225, 8], [250, 9.6], [270, 13]]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return 13; },
  levelXp: (l) => 55 + 24 * l, maxLevel: 15,
  /* CPU opponents. think = seconds between decisions, err = aim error, dmg / hp = their strength,
     toYou = damage the player takes, focus = how reluctant they are to gang up on the player,
     ally = your CPU team-mates' damage, wall = how fast enemy guardians fall early on (keeps easy
     wins from ending in two minutes). */
  diff: [ // easy, normal, hard
    { think: .65, err: .45, dmg: .7, hp: .86, dodge: .05, cast: .34, toYou: .76, focus: 6, ally: .88, wall: [.34, .13], wallT: 205, // wallT = when the guardians' early resistance starts to fade
      team: { think: .5, err: .37, dmg: .78, hp: .92, dodge: .1, cast: .45, toYou: .79, focus: 4 } }, // with two friends beside you the easy foe was no match at all: a beginner never died
    { think: .46, err: .28, dmg: .862, hp: .975, dodge: .16, cast: .5, toYou: .888, focus: 3, ally: .92, wall: [.62, .36],
      team: { think: .36, cast: .6, dmg: .87, hp: .985, toYou: .89, ally: .89, wall: [.62, .48] } }, // team games had no resistance at all
    { think: .3, err: .18, dmg: .915, hp: .99, dodge: .32, cast: .7, toYou: .92, focus: 1, ally: .92, wall: [.9, .8],
      team: { dmg: .935, hp: 1.02, toYou: .915, ally: .905 } }], // hard has to be a step up for a good player too
  duel: { wukong: .86, tang: .73, sha: 1.1, bajie: 1.05, dragon: .98, fan: 1.23, bull: 1.04, bone: .88 }, // health in duels: more for the fragile casters, who have nobody to stand in front of them, and less for the monks, who heal as they fight
  allySkill: { think: .28, err: .15, dodge: .4, cast: .8 },
  /* helping friends. tire = how much less the last of many heals is worth, full = share of their health in recent heals that counts as many, calm = how fast that wears off a second,
     late = what all help is worth at the end, fading from the surge on; guard = the share of a blow Bajie takes for a friend below guardAt health; weak = damage lost to a curse, wilt = healing lost to it */
  aid: { tire: .65, full: .3, calm: .03, late: .5, guard: .25, guardAt: .5, guardR: 5.5, weak: .25, wilt: .5 },
  lateFall: .07, // each second after 3:00 a fallen hero stays away this much longer, so that a won fight ends the match
  /* The ultimate fills with what a hero does, as in Overwatch (see fill). idle: how much of each second passes by itself; ab: abilities count this much more than blows;
     rest: soldiers, bosses and buildings count this much of a hero; per: what one second costs each hero at level 1, in health dealt or given (set with tools/ult.js so that an average match fills it as fast as the clock alone used to) */
  ult: { idle: .5, ab: 1.2, rest: .35, per: { wukong: 127, tang: 125, sha: 130, bajie: 91, dragon: 135, fan: 100, bull: 100, bone: 105 } },
  rot: { max: 5, t: 3.5, dps: 9, leap: 5, to: 3 }, // White Bone's grave rot: marks at most, seconds one lasts after the last touch, harm per mark and second, how far and to how many it jumps when a rotting foe dies
  ride: { after: 3, speed: .9 }, // seconds without a fight before a hero's cloud comes, and how much faster it is
  shrine: { open: 20, time: 3.5, dmg: .1 }, // opens at, seconds to take a neutral one, damage bonus for each one held
  boss: { wake: 75, hp: 5600, duel: .5, dmg: 62, dmgT: .32, spd: 3.6, siege: 5.2, tamed: .75, life: 60 }, // tamed = health left when it changes sides, life = seconds it then fights for them
};

const BOONS = [
  { id: 'hp', n: 'Peach of Longevity', d: '+20% health', f: u => { u.maxB += .2; } },
  { id: 'pow', n: 'Golden Fillet', d: '+18% ability power', f: u => { u.powB += .18; } },
  { id: 'atk', n: 'Black Iron of the East Sea', d: '+20% attack damage', f: u => { u.atkB += .2; } },
  { id: 'spd', n: 'Cloud-Treading Boots', d: '+12% movement', f: u => { u.spdB += .12; } },
  { id: 'cd', n: 'Heart Sutra', d: 'Abilities recharge 20% faster', f: u => { u.cdB += .2; } },
  { id: 'ls', n: 'Vermilion Talisman', d: 'Heal for 12% of damage dealt', f: u => { u.ls += .12; } },
  { id: 'burn', n: 'Sacred Ember', d: 'Attacks set foes alight', f: u => { u.burn += 1; } },
  { id: 'dr', n: 'Tortoise Shell', d: 'Take 12% less damage', f: u => { u.dr = 1 - (1 - u.dr) * .88; } },
  { id: 'as', n: 'Tiger-Skin Wraps', d: '+22% attack speed', f: u => { u.asB += .22; } },
  { id: 'siege', n: 'Heaven-Breaking Drum', d: '+35% damage to guardians', f: u => { u.siege += .35; } },
];

/* Trophies won from the arena bosses, one for each arena: worn on the head or on the back, small and always on. Only the player's hero gets the power (o.gear = [arena ids]). wear.js draws them. */
const TROPHIES = {
  flame: { slot: 'head', n: 'Samadhi Flame', d: 'Abilities hit 6% harder', f: u => { u.powB += .06; } },
  bamboo: { slot: 'head', n: 'Tiger Hood', d: 'Attacks hit 5% harder', f: u => { u.atkB += .05; } },
  snow: { slot: 'head', n: 'Rhino Horn Helm', d: '7% more health', f: u => { u.maxB += .07; } },
  market: { slot: 'head', n: 'Lion Dance Mask', d: 'Abilities recharge 6% faster', f: u => { u.cdB += .06; } },
  hell: { slot: 'head', n: 'Underworld Horns', d: 'Heal for 4% of the damage you deal', f: u => { u.ls += .04; } },
  terrace: { slot: 'back', n: 'Crane Wings', d: 'Move 5% faster', f: u => { u.spdB += .05; } },
  palace: { slot: 'back', n: 'Dragon Turtle Shell', d: 'Take 5% less damage', f: u => { u.dr = 1 - (1 - u.dr) * .95; } },
  court: { slot: 'back', n: 'Celestial Ribbon', d: 'Dodge is ready one second sooner', f: u => { u.dodgeB = 1; } },
  desert: { slot: 'back', n: 'Scorpion Tail', d: 'Attacks poison the target', f: u => { u.burn += .45; } },
  webs: { slot: 'back', n: 'Spider Legs', d: 'Attack 5% faster', f: u => { u.asB += .05; } },
};

/* ---------------- Hero roster ----------------
   range <= 3.5 is melee. res: 'spirit' heroes (the monks) build resource
   by hitting things and spend it freely on short cooldowns. */
const HEROES = {
  wukong: {
    name: 'Sun Wukong', zh: '孫悟空', title: 'The Monkey King', role: 'Fighter', help: 'You make space. Your staff shoves foes off your friends, and your clones draw the blows.', res: 'qi', hp: 860, hpL: 72, atk: 54, atkL: 5.4, spd: 6.7, as: .52, range: 3.1, arc: 1.15, lunge: 1.4, col: '#ffc53d', dr: .1,
    passive: ['Stone-Born', 'Dropping below 30% health hardens you, granting a shield. Once every 35s.'],
    ab: [
      { n: 'Sea-Splitter', d: 'Tell the staff to grow. It shoots out the length of the lane and shoves whatever it meets.', cd: 6, cost: 22, wind: .16, dur: .5, aim: 'line', range: 12, width: 1.5, ai: 'dmg' },
      { n: 'A Fistful of Kings', d: 'Pluck a tuft of hair and blow: three more Monkey Kings fight for 7 seconds.', cd: 14, cost: 30, wind: .2, dur: .45, aim: 'self', range: 9, ai: 'summon' },
      { n: 'Leap to World\u2019s Edge', d: 'Somersault to a spot on your cloud and slam down, slowing foes.', cd: 9, cost: 22, wind: .05, dur: .7, aim: 'spot', range: 10, radius: 3.2, ai: 'gap', hit: 1 },
      { n: 'The Pillar That Pinned the Sea', d: 'Grow into a giant for 7 seconds and bring down the staff that once held the ocean floor. It crushes the whole lane.', cd: 46, cost: 0, wind: .3, dur: 1.15, aim: 'line', range: 22, width: 4.6, ai: 'ultline' }],
  },
  tang: {
    name: 'Tang Sanzang', zh: '唐三藏', title: 'The Golden Cicada', role: 'Healer', sup: 1, help: 'Stay near your friends. Your aura heals them, and your bell heals everyone it passes.', res: 'spirit', hp: 825, hpL: 63, atk: 36, atkL: 3.9, spd: 6.5, as: .36, range: 2.9, arc: 1.2, lunge: 4.2, col: '#ffd873',
    passive: ['Cicada\u2019s Grace', 'You and friends near you steadily regain health.'],
    ab: [
      { n: 'Sandals of Thunder', d: 'Dash straight through your enemies, striking each one. Very short recharge.', cd: 2.6, cost: 20, wind: 0, dur: .3, aim: 'dash', range: 7.5, width: 1.7, ai: 'gap' },
      { n: 'The Palm No One Leaves', d: 'Drag in everyone around you, then Buddha\u2019s golden hand comes down on them. It once held the Monkey King for five hundred years.', cd: 5, cost: 35, wind: .1, dur: .7, aim: 'self', range: 6.5, radius: 6.5, ai: 'pull' },
      { n: 'Cold Mountain Bell', d: 'Strike a bell of golden light; its peal rolls forward as a wave. It hurts foes, heals friends and frees them from slows.', cd: 4, cost: 40, wind: .22, dur: .55, aim: 'line', range: 11, width: 3.2, ai: 'dmg', aid: { k: 'heal', r: 2.4 } },
      { n: 'Nine Tolls for the Wicked', d: 'A temple bell the size of a hall drops from the sky. Your shadows strike it eight times, and Buddha\u2019s palm breaks it on the ninth. You cannot be harmed.', cd: 44, cost: 0, wind: .2, dur: 1.9, aim: 'spot', range: 9, radius: 6, ai: 'ultspot' }],
  },
  sha: {
    name: 'Sha Wujing', zh: '沙悟淨', title: 'Friar of the Flowing Sands', role: 'Protector', sup: 1, help: 'Stand between your friends and the foe. The harder you are hit, the more you can do, and your river decides where the fight happens.', res: 'tide', hp: 800, hpL: 62, atk: 41, atkL: 4.1, spd: 6.2, as: .64, range: 3.7, arc: 1.45, lunge: 1.8, col: '#3f9bff',
    passive: ['General of the Broken Cup', 'Blows on you and on friends near you raise your Tide. The higher it stands, the less you are hurt, up to 25%.'],
    ab: [
      { n: 'The Nine Who Came Before', d: 'Nine skulls leave your necklace to guard you and the friend who needs it most. Each one takes a blow for you and bites whoever struck it.', cd: 12, cost: 36, wind: .05, dur: .4, aim: 'self', range: 9, radius: 9, ai: 'ward', aid: { k: 'shield', r: 0 } },
      { n: 'Where No Feather Floats', d: 'Open a sinking pit. It slows whoever stands in it, then swallows them whole and spits them out.', cd: 9, cost: 36, wind: .2, dur: .5, aim: 'spot', range: 9, radius: 3.8, ai: 'zone' },
      { n: 'Drowned Man\u2019s Stride', d: 'Surge forward as a wave, knocking foes aside. Friends you pass get a water shield, and the river stays behind you: it slows foes, hurries friends and heals you.', cd: 8, cost: 28, wind: 0, dur: .4, aim: 'dash', range: 8, width: 2, ai: 'gap', hit: 1, aid: { k: 'shield', r: 2.4 } },
      { n: 'The River With No Far Shore', d: 'Call the whole river. A towering wave, and the giant who lives in it, carry enemies away. The lane stays flooded.', cd: 46, cost: 0, wind: .45, dur: .9, aim: 'line', range: 22, width: 6, ai: 'ultline' }],
  },
  bajie: {
    name: 'Zhu Bajie', zh: '豬八戒', title: 'Marshal of the Heavenly Canopy', role: 'Tank', help: 'Stand beside hurt friends and take part of every blow for them. Your buns feed them too.', res: 'qi', hp: 950, hpL: 84, atk: 53.5, atkL: 4.95, spd: 6, as: .68, range: 3.2, arc: 1.3, lunge: 1, col: '#ff8fa3', dr: .1,
    passive: ['Lard Armour', 'Take 10% less damage and heal quickly out of a fight. When a friend beside you is badly hurt, you take a quarter of each blow for them.'],
    ab: [
      { n: 'Plough the Battlefield', d: 'Hook the ground with your rake, dragging foes in front towards you.', cd: 7, cost: 22, wind: .22, dur: .6, aim: 'cone', range: 6.5, angle: .75, ai: 'dmg' },
      { n: 'A Hundred Buns, No Regrets', d: 'Wolf down steamed buns: heal over 2 seconds and gain a shield. Friends near you get a bun too.', cd: 12, cost: 28, wind: .1, dur: .7, aim: 'self', range: 0, ai: 'heal', aid: { k: 'heal', r: 7 } },
      { n: 'Runaway Bridegroom', d: 'Barrel forward, bowling over everything in the way and stunning briefly.', cd: 10, cost: 25, wind: .12, dur: .6, aim: 'dash', range: 9.5, width: 2.1, ai: 'gap', hit: 1 },
      { n: 'Heaven Drops a Pig', d: 'Leap out of sight, swell to the size of a hill, and land belly-first. Long stun.', cd: 45, cost: 0, wind: .1, dur: 1.1, aim: 'spot', range: 12, radius: 5.6, ai: 'ultspot' }],
  },
  dragon: {
    name: 'Bai Longma', zh: '白龍馬', title: 'White Dragon Prince', role: 'Healing mage', sup: 1, help: 'Let it rain where your friends are fighting. It heals them while it hurts the foe.', res: 'qi', hp: 870, hpL: 66, atk: 53, atkL: 5.3, spd: 6.4, as: .62, range: 9.5, col: '#8fe6ff', shot: 'water',
    passive: ['Third Prince\u2019s Temper', 'Every third attack splashes nearby foes and chills them, slowing them down.'],
    ab: [
      { n: 'Winter\u2019s Antler', d: 'Hurl a piercing antler of ice that slows everything it passes through.', cd: 5, cost: 20, wind: .16, dur: .42, aim: 'line', range: 15, width: 1.3, ai: 'dmg' },
      { n: 'The Burned Pearl Weeps', d: 'The pearl you once set alight calls a cloudburst. The rain hurts foes, and heals you and the friends in it.', cd: 8, cost: 30, wind: .2, dur: .5, aim: 'spot', range: 11, radius: 3.6, ai: 'zone', aid: { k: 'heal', r: 1.6 } },
      { n: 'Nobody\u2019s Horse', d: 'Gallop as a rush of water, then keep running at high speed.', cd: 10, cost: 20, wind: 0, dur: .35, aim: 'dash', range: 7, width: 1.4, ai: 'flee' },
      { n: 'The Horse Was a Dragon', d: 'Drop the disguise. Your real body tears down the lane through everyone in it.', cd: 46, cost: 0, wind: .5, dur: .9, aim: 'line', range: 28, width: 4.4, ai: 'ultline' }],
  },
  fan: {
    name: 'Princess Iron Fan', zh: '鐵扇公主', title: 'Lady of Palm-Leaf Cave', role: 'Wind dancer', help: 'Never stand still. Blow foes into walls, throw their shots back at them, and put the wind behind your friends.', res: 'gale', hp: 915, hpL: 72, atk: 67, atkL: 6.7, spd: 6.9, as: .6, range: 5.6, arc: .72, sweep: 1, glide: 1, col: '#5fe0a8',
    passive: ['Wind at Her Heels', 'Striking never slows you down. Moving builds Gale, and with a full Gale your next blow flies on down the lane.'],
    ab: [
      { n: 'Begone, Monkey', d: 'One beat of the fan throws back everyone in front of you, and whoever hits a wall is stunned. Your friends get the wind at their backs.', cd: 7, cost: 22, wind: .16, dur: .45, aim: 'cone', range: 8, angle: .6, ai: 'dmg', aid: { k: 'haste', r: 9 } },
      { n: 'A Wife\u2019s Opinion', d: 'Raise a wall of wind. It throws enemy shots back where they came from, shoves foes away, and hurries friends who step through.', cd: 9, cost: 28, wind: .14, dur: .5, aim: 'spot', range: 7, radius: 3.8, wall: 1, ai: 'wall', aid: { k: 'haste', r: 0 } },
      { n: 'Leaf Under the Tongue', d: 'Ride a leaf in any direction, up to three times in a row, cutting whoever you pass. Nothing can touch you in the air.', cd: 10, cost: 20, wind: 0, dur: .3, aim: 'dash', range: 4.8, width: 1.8, hops: 3, ai: 'flee' },
      { n: 'Forty-Nine Beats of the Fan', d: 'The true fan opens, taller than a temple. Each beat blows foes further down the lane.', cd: 46, cost: 0, wind: .4, dur: .9, aim: 'cone', range: 16, angle: .62, ai: 'ultline' }],
  },
  bull: {
    name: 'Bull Demon King', zh: '牛魔王', title: 'Great Sage Who Pacifies Heaven', role: 'Tank', help: 'Go in first. Your roar and your horns stop foes, so friends can strike or get away.', res: 'qi', hp: 960, hpL: 85, atk: 54.5, atkL: 5.05, spd: 6, as: .74, range: 3.4, arc: 1.25, lunge: 1.2, col: '#ff5a36', dr: .06,
    passive: ['Sees Only Red', 'Attack faster the more hurt you are.'],
    ab: [
      { n: 'Crack Hell\u2019s Roof', d: 'Your axe opens a molten crack that erupts down its length.', cd: 7, cost: 24, wind: .28, dur: .6, aim: 'line', range: 11, width: 2, ai: 'dmg' },
      { n: 'Roar of Seven Sages', d: 'A roar stuns those close by and wraps you in a shield.', cd: 12, cost: 28, wind: .15, dur: .6, aim: 'self', range: 5, radius: 5, ai: 'near' },
      { n: 'Meet the Horns', d: 'Lower your horns, charge and toss whoever you hit.', cd: 10, cost: 24, wind: .12, dur: .5, aim: 'dash', range: 9, width: 2, ai: 'gap', hit: 1 },
      { n: 'Eight Hundred Miles of Fire', d: 'Raise the burning mountain under your enemies. It erupts, then keeps burning.', cd: 46, cost: 0, wind: .4, dur: .8, aim: 'spot', range: 11, radius: 5.6, ai: 'ultspot' }],
  },
  bone: {
    name: 'White Bone Spirit', zh: '白骨精', title: 'Lady of White Tiger Ridge', role: 'Necromancer', help: 'Rot them slowly. Keep your touch on a foe until five marks show, spread it when they fall, then let the ridge eat it all at once.', res: 'bones', hp: 745, hpL: 58, atk: 43, atkL: 4.3, spd: 6.5, as: .44, range: 7.4, drain: 1, col: '#c79bff',
    passive: ['A Thousand Years Hungry', 'Your touch drains, and every third pulse leaves a mark of grave rot, up to five. Rot eats at a foe until you let go for 3.5 seconds. When a rotting foe dies, half of it jumps to those nearby. Whatever dies near you feeds you and leaves a bone; a hero leaves three.'],
    ab: [
      { n: 'Graveyard Bouquet', d: 'Skeletons climb out of the ground where you point, one for every bone you hold, and fight for 9 seconds. Whoever they claw keeps rotting.', cd: 7, cost: 20, all: 1, wind: .2, dur: .5, aim: 'spot', range: 9, radius: 2.8, ai: 'raise' },
      { n: 'Fetch Me a Soul', d: 'A skull hunts the nearest foe, leaves two marks of rot and brings back their life force. For 3 seconds they hit softer and heal half as much.', cd: 6, cost: 20, wind: .14, dur: .4, aim: 'line', range: 13, width: 1.4, ai: 'dmg' },
      { n: 'Daughter, Mother, Father', d: 'Leave a false body behind and walk off as one of the enemy\u2019s own soldiers for 5 seconds. Nobody notices you until you strike, and that first blow terrifies and leaves two marks of rot.', cd: 13, cost: 20, wind: 0, dur: .3, aim: 'self', range: 6, ai: 'flee' },
      { n: 'White Tiger Ridge Feeds', d: 'A skeletal hand the size of a house closes on an area and eats all the rot inside at once: the more marks, the worse it hurts. Then the ridge itself bites down.', cd: 46, cost: 0, wind: .3, dur: .7, aim: 'spot', range: 12, radius: 5, ai: 'ultspot' }],
  },
};
const HERO_IDS = Object.keys(HEROES);

/* how long each condition still lasts on a unit, in seconds. A new one must be added here and in fadeSt */
const newSt = (o) => Object.assign({ stun: 0, root: 0, slow: 0, air: 0, haste: 0, inv: 0, hide: 0, giant: 0, huge: 0, peach: 0, weak: 0, rage: 0, fear: 0, sink: 0, guise: 0 }, o);
const fadeSt = (s, dt) => { if (s.stun > 0) s.stun -= dt; if (s.root > 0) s.root -= dt; if (s.slow > 0) s.slow -= dt; if (s.air > 0) s.air -= dt; if (s.haste > 0) s.haste -= dt; if (s.inv > 0) s.inv -= dt; if (s.hide > 0) s.hide -= dt; if (s.giant > 0) s.giant -= dt; if (s.huge > 0) s.huge -= dt; if (s.peach > 0) s.peach -= dt; if (s.weak > 0) s.weak -= dt; if (s.rage > 0) s.rage -= dt; if (s.fear > 0) s.fear -= dt; if (s.sink > 0) s.sink -= dt; if (s.guise > 0) s.guise -= dt; };

class Sim {
  constructor(o) {
    this.o = Object.assign({ hero: 'wukong', mode: 3, diff: 1, seed: 1, auto: false, map: 'terrace' }, o); setMap(this.o.map); this.df = Object.assign({}, TUNE.diff[this.o.diff], this.o.mode === 3 ? TUNE.diff[this.o.diff].team : null); this.warn = []; this.ventT = 11; this.stormT = 18; this.storm = 0; this.souls = []; this.webs = (MAP.webs || []).map(w => Object.assign({ up: true, t: 0 }, w)); this.shrines = MAP.shrines.map((s, i) => ({ i, x: s.x, z: s.z, r: s.r, own: 2, p: 0, cap: 2, contest: false })); this.held = [0, 0]; this.planT = 1; this.n = 0; this.structs = []; this.kegs = (MAP.kegs || []).map(k => Object.assign({ up: true, t: 0, fuse: 0 }, k));
    this.t = 0; this.lvA = 1; this.units = []; this.projs = []; this.zones = []; this.timers = []; this.ev = []; this.id = 1; this.s = this.o.seed * 7919 + 13;
    this.over = null; this.kills = [0, 0]; this.wardT = [0, 0]; this.walls = []; this.waveT = 2.5; this.waveN = 0; this.surged = false;
    this.peaches = MAP.peaches.map(p => ({ x: p.x, z: p.z, up: false, t: 22 }));
    for (const team of [0, 1]) {
      MAP.towers.forEach((p, i) => this.struct('tower', team, ...(team ? MapKit.flip(MAP, p) : p), i));
      this.struct('core', team, 0, -fwd(team) * MAP.core, 2);
    }
    { const B = MAP.boss, hp = TUNE.boss.hp * (this.o.mode === 1 ? TUNE.boss.duel : 1); this.boss = this.unit({ kind: 'boss', boss: MAP.id, name: B.name, team: 2, x: B.at[0], z: B.at[1], hx: B.at[0], hz: B.at[1], r: 1.9, hp, max: hp, spd: TUNE.boss.spd, sleep: true, mv: 0, cd: [0, 3, 5], agT: -9, dir: B.dir ?? Math.atan2(-B.at[0], .001) }); }
    const n = this.o.mode, pool = HERO_IDS.filter(h => h !== this.o.hero).sort(() => this.rnd() - .5);
    let picks = this.o.picks || (() => { // even sides: one supporter each, and never three soft mages together
      const soft = h => HEROES[h].range > 5, sup = h => !!HEROES[h].sup, A = [this.o.hero], B = [];
      for (const T of [B, A, A, B, B]) { if (A.length + B.length >= n * 2) break; if (T.length >= n) continue; const has = T.some(sup), far = T.some(soft), fits = [h => sup(h) !== has && !(far && soft(h)), h => sup(h) !== has, () => true]; const f = n > 1 ? fits.find(f => pool.some(f)) : fits[2]; T.push(pool.splice(pool.findIndex(f), 1)[0]); }
      while (A.length < n) A.push(pool.pop()); while (B.length < n) B.push(pool.pop()); return [A, B];
    })();
    if (this.o.practice && !this.o.picks) picks = [[this.o.hero], [picks[1][0], ...pool.slice(-2)]];
    picks.forEach((P, team) => P.forEach((h, i) => this.hero(h, team, i, team === 0 && i === 0 && !this.o.auto)));
    this.rivers = [0, 1].map(t => this.units.filter(u => u.hid === 'sha' && u.kind === 'hero' && u.team === t)); this.player = this.units.find(u => u.isPlayer) || this.units.find(u => u.kind === 'hero'); if (this.o.gear || this.o.charm) this.equip(this.player, this.o.gear || [], this.o.charm);
    if (this.o.practice) { const P = this.player; P.lvl = 9; this.restat(P); P.hp = P.max; const L = MAP.lanes[0], mid = L.length >> 1, at = (k, s) => { const p = L[mid + k], o = { x: p[0] + p[2] * s, z: p[1] + p[3] * s }; pushIn(o, .8); return o; }; Object.assign(P, at(-5, 0)); P.dir = Math.atan2(L[mid][0] - P.x, L[mid][1] - P.z); this.boss.wakeT = 4; this.waveT = 1e9; this.units.filter(u => u.kind === 'hero' && u !== P).forEach((u, i) => { u.dummy = at(i === 1 ? 2 : 1, (i - 1) * 3); u.dummy.dir = Math.atan2(P.x - u.dummy.x, P.z - u.dummy.z); u.lvl = 9; this.restat(u); u.hp = u.max; u.x = u.dummy.x; u.z = u.dummy.z; u.dir = u.dummy.dir; }); }
    for (const u of this.units) if (u.kind === 'hero') pushIn(u, .5);
  }
  rnd() { this.s = (this.s * 1664525 + 1013904223) >>> 0; return this.s / 4294967296; }
  emit(type, o) { this.ev.push(Object.assign({ type }, o)); }
  after(t, fn) { this.timers.push({ t, fn }); }
  unit(o) {
    const u = Object.assign({
      /* every field any unit ever has, in one order: the engine then treats all units alike, which halves the cost of a step */
      kind: undefined, team: 0, hid: undefined, D: undefined, owner: undefined, slot: undefined, isPlayer: undefined, you: undefined, lvl: undefined, xp: undefined, res: undefined, cds: undefined, dodgeCd: undefined, maxB: undefined, powB: undefined, atkB: undefined, spdB: undefined, cdB: undefined, ls: undefined, burn: undefined, asB: undefined, siege: undefined, boons: undefined, offers: undefined, cmd: undefined, ai: undefined, k: undefined, d: undefined, as: undefined, stoneT: undefined, dmgDone: undefined, dmgMul: undefined, skill: undefined, ride: undefined, still: undefined, actT: undefined, stats: undefined, fed: undefined, aided: undefined, shBy: undefined, shI: 0, guT: undefined, guN: undefined, kit: undefined, set2: undefined, set3: undefined, saved: undefined, ghostT: undefined, killer: undefined, streak: undefined, multi: undefined, multiT: undefined, boom: undefined, ward: 0, wardT: 0, wardBy: null, hopN: 0, hopT: 0, hopI: 2, hold: 0, held: 0, heldT: 0, ambush: 0, slamT: 0, slamN: 0, slamAb: 0, slamBy: null, rotN: 0, rotT: 0, rotK: 0, rotAb: 0, rotBy: null, sinkD: 1, fearX: 0, fearZ: 0, wetT: 0, wetA: 0,
      tier: undefined, heat: undefined, at: undefined, mt: undefined, big: undefined, late: undefined, atk: undefined, range: undefined, lane: undefined, pi: undefined, lost: undefined, off: undefined, nx: undefined, nz: undefined, life: undefined, decoy: undefined, boss: undefined, name: undefined, hx: undefined, hz: undefined, sleep: undefined, mv: undefined, cd: undefined, agT: undefined, byT: undefined, wakeT: undefined, slim: 0, nx0: undefined, nz0: undefined,
      tgt: undefined, rt: undefined, casting: undefined, dash: undefined, deadT: undefined, respawn: undefined, atkSlow: undefined, ix: undefined, iz: undefined, swim: undefined, bush: undefined, shown: undefined, veil: undefined, padT: undefined, dummy: undefined, home: undefined, px: undefined, pz: undefined, ox: undefined, oz: undefined, airD: undefined, lastBy: undefined, lastHero: undefined, lastHeroT: undefined, assist: undefined, agg: undefined,
      id: this.id++, x: 0, z: 0, y: 0, dir: 0, r: .55, hp: 100, max: 100, dr: 0, spd: 5, st: newSt(), slowA: 0, hasteA: 0, sh: 0, shT: 0, kx: 0, kz: 0, act: null, atkCd: 0, combo: 0, comboT: 0, dead: false, dots: [], moving: 0, scale: 1, dmgT: -9
    }, o); this.units.push(u); return u;
  }
  struct(kind, team, x, z, tier) {
    const hp = kind === 'core' ? TUNE.coreHp : TUNE.towerHp[1 - tier > 0 ? 0 : 1];
    const u = this.unit({ kind, team, x, z, tier, r: kind === 'core' ? 2.9 : 1.55, hp, max: hp, dir: team === 0 ? Math.PI : 0, heat: 0 }); u.at = this.lanePos(u); this.structs.push(u);
  }
  hero(id, team, slot, isPlayer) {
    const kit = this.o.kit && team === 0 && slot === 0 ? this.o.kit : this.o.kits ? this.o.kits[team] && this.o.kits[team][slot] : this.o.alts && !isPlayer ? [0, 0, 0, 0].map(() => this.rnd() < this.o.alts ? 1 : 0) : null, D = kitOf(HEROES[id], id, kit), a = -fwd(team);
    const u = this.unit({
      kind: 'hero', hid: id, D, kit, team, slot, isPlayer, lvl: 1, xp: 0, res: meterAt(D.res), cds: [0, 0, 0, 0], dodgeCd: 0, x: (slot - 1) * 3 * (this.o.mode > 1 ? 1 : 0), z: a * (MAP.core - 5), dir: team ? 0 : Math.PI, r: .6,
      maxB: 1, powB: 1, atkB: 1, spdB: 1, cdB: 0, ls: 0, burn: 0, asB: 0, siege: 1, dr: D.dr || 0, boons: [], offers: [], cmd: { mx: 0, mz: 0, ax: 0, az: a * -1, ad: 6, atk: false, cast: -1, dodge: false }, ai: { t: this.rnd() * .3, mode: 'push' }, k: 0, d: 0, as: 0, stoneT: 0, dmgDone: 0, ride: 0, actT: -9, stats: { heal: 0, shield: 0, guard: 0, hold: 0 }, fed: 0, aided: {}, shBy: null, guT: 0, guN: 0,
      you: team === 0 && slot === 0, dmgMul: team === 1 ? this.df.dmg : slot === 0 ? 1 : this.df.ally, skill: team === 1 ? this.df : slot === 0 && this.o.bot || TUNE.allySkill, maxB: (team === 1 ? this.df.hp : 1) * (this.o.mode === 1 && TUNE.duel[id] || 1)
    });
    this.restat(u); u.hp = u.max; return u;
  }
  restat(u) { const D = u.D, m = (D.hp + D.hpL * (u.lvl - 1)) * u.maxB, f = u.max ? u.hp / u.max : 1; u.max = m; u.hp = clamp(f, 0, 1) * m; u.spd = D.spd * u.spdB; }
  pow(u) { return u.owner ? this.pow(u.owner) * .5 : u.D ? (1 + .085 * (u.lvl - 1)) * u.powB * u.dmgMul * (u.st.peach ? 1.2 : 1) : 1; }
  atkd(u) { return (u.D.atk + u.D.atkL * (u.lvl - 1)) * u.atkB * u.dmgMul * (u.st.peach ? 1.2 : 1) * (u.st.giant ? 1.3 : 1); }

  /* ---------- queries and damage ---------- */
  foes(u, f) { return this.units.filter(e => !e.dead && e.team !== u.team && !e.sleep && (!f || f(e))); }
  attackable(e) { if (e.sleep) return false; if (e.kind !== 'tower' && e.kind !== 'core') return true; return !this.units.some(o => !o.dead && o.team === e.team && (o.kind === 'tower') && o.tier < e.tier); }
  hurt(src, e, amt, o = {}) {
    if (!e || e.dead || e.sleep || this.over) return 0;
    const S = src && (src.owner || src), str = e.kind === 'tower' || e.kind === 'core';
    if (e.st.inv > 0) { this.emit('txt', { x: e.x, z: e.z, y: 2.4, s: 'Immune', c: '#ffe9a8', to: e.id }); return 0; }
    if (str) {
      if (!this.attackable(e)) { if (S && S.isPlayer) this.emit('txt', { x: e.x, z: e.z, y: 4, s: 'Warded', c: '#cfd8e6', to: e.id }); return 0; }
      amt *= TUNE.structMul(this.t) * (e.team === 1 ? lerp(this.df.wall[this.o.mode === 1 ? 0 : 1], 1, clamp((this.t - (this.df.wallT || 175)) / 50, 0, 1)) : 1) * (this.o.mode === 1 ? 1.35 : 1) * (this.t < (this.wardT[e.team] || 0) ? .35 : 1) * (o.ab ? .5 : 1) * (S && S.siege || 1) * (e.kind === 'core' ? lerp(.22, 1, clamp((this.t - 172) / 16, 0, 1)) : 1); // no pagoda falls inside three minutes
      if (!this.units.some(m => !m.dead && m.team !== e.team && (m.kind === 'minion' || m.kind === 'boss') && dist(m, e) < 11)) amt *= .45;
    }
    if (S && S.team < 2) amt *= 1 + TUNE.shrine.dmg * this.held[S.team]; if (S && S.st.weak > 0) amt *= 1 - TUNE.aid.weak;
    if (src && src.kind === 'minion' && e.kind === 'hero') amt *= .7;
    if (e.you) amt *= this.df.toYou;
    if (o.dot === 1 && S && S.set2 === 'furnace') amt *= 1.5; let dr = e.dr; if (e.hid === 'sha') dr = 1 - (1 - dr) * (1 - .25 * e.res / 100);
    amt *= 1 - dr; if (e.ward > 0 && S && S.kind !== 'minion' && !o.dot && amt > 12) amt -= this.skull(e, S, amt);
    if (S && S.D && o.crit !== false && !o.ab && !o.dot && this.rnd() < .12) { amt *= 1.6; o.isCrit = true; }
    if (e.kind === 'hero' && this.rivers[e.team].length) this.swell(e, amt); if (e.st.guise > 0 && S && S.kind === 'hero' && !o.dot) e.st.guise = 0;
    if (e.kind === 'hero' && e.hid !== 'bajie' && e.hp < e.max * TUNE.aid.guardAt) amt -= this.guard(S, e, amt);
    let left = amt; if (e.sh > 0) { const a = Math.min(e.sh, left); e.sh -= a; left -= a; if (e.shBy) { e.shBy.stats.shield += a; this.fill(e.shBy, a, e.shI === 3 ? 2 : 1); } }
    const took = Math.min(left, Math.max(0, e.hp)) + (amt - left); /* what the blow really took: health that was there, and shield */ e.hp -= left; e.dmgT = this.t; e.lastBy = S || e.lastBy; if (e.kind === 'boss' && S && S.team < 2) { e.agT = this.t; e.byT = S.team; } if (S && S.kind === 'hero') { if (!o.dot) S.actT = this.t; e.lastHero = S; e.lastHeroT = this.t; S.dmgDone += amt; this.fill(S, took * (e.kind === 'hero' ? 1 : TUNE.ult.rest), o.ab || o.da || 0); if (e.kind === 'hero') { S.agg = this.t; (e.assist ||= {})[S.id] = this.t; } }
    if (S && S.ls && !str && S.kind === 'hero') this.heal(S, amt * S.ls * (e.kind === 'hero' ? 1 : .5), true);
    if (o.heal && S && !str) this.heal(S, amt * o.heal);
    this.emit('dmg', { x: e.x, z: e.z, to: e.id, from: S ? S.id : 0, n: amt, crit: o.isCrit, dot: o.dot, k: e.kind, ult: o.ab === 2 ? 1 : 0 });
        if (e.hid === 'wukong' && !e.owner && e.hp < e.max * .3 && e.hp > 0 && this.t > e.stoneT) { e.stoneT = this.t + 35; this.shield(e, e.max * .22, 4); this.emit('fx', { n: 'stone', u: e.id }); }
    if (e.hp <= 0 && !(e.set3 && this.cheat(e, S))) { if (e.kind === 'boss' && e.team === 2) this.tame(e, S); else this.kill(e, S); }
    return amt;
  }
  heal(u, n, quiet, by) { if (u.dead) return; if (u.st.weak > 0) n *= 1 - TUNE.aid.wilt; const b = u.hp; u.hp = Math.min(u.max, u.hp + n); if (!quiet && u.hp - b > 8) this.emit('heal', { x: u.x, z: u.z, to: u.id, n: u.hp - b, by }); }
  shield(u, n, t, by, i) { if (n < u.sh) return; u.sh = n; u.shT = t; u.shBy = by && by !== u ? by : null; u.shI = i === 3 ? 3 : 0; } // a smaller shield never cuts a bigger one short
  /* The ultimate fills with what a hero does, as in Overwatch. cds[3] stays the measure: the seconds still to go. Time alone takes TUNE.ult.idle of each second off (tick);
     damage dealt, healing and shields given to friends and blows taken for them take the rest, here. n: health dealt or given. k: 0 a blow, 1 an ability (counts TUNE.ult.ab times),
     2 the ultimate itself, which never fills the next one. Heroes hit harder with every level (pow), so a second costs that much more as the match's heroes grow (lvA, their average level):
     the ultimate comes as often late as early, and nobody's is cheaper for being behind */
  fill(u, n, k) { const K = TUNE.ult; if (!u || u.kind !== 'hero' || k === 2 || !(u.cds[3] > 0) || !(n > 0)) return; u.cds[3] = Math.max(0, u.cds[3] - n * (k ? K.ab : 1) / ((K.per[u.hid] || 100) * (1 + .085 * (this.lvA - 1)))); }
  /* ---------- helping friends: SUPPORT.md explains it and lists the events ---------- */
  friends(u, r, f) { return this.units.filter(e => e.kind === 'hero' && e.team === u.team && e !== u && !e.dead && dist(u, e) < r && (!f || f(e))); }
  /* what help is worth to e right now: less if they were healed a lot just before, and fading once the gates are open */
  aidK(e) { const K = TUNE.aid; return (1 - K.tire * Math.min(1, (e.fed || 0) / K.full)) * lerp(1, K.late, clamp((this.t - TUNE.surgeAt) / 90, 0, 1)); }
  /* u gives friend e something. k: heal and shield (n = health), haste (n = share of speed, t = seconds), cleanse. by = the ability, 0 to 3 */
  aid(u, e, k, n, by, t = 3) {
    if (e.dead || this.over) return; if (k === 'heal') { n *= this.aidK(e); const b = e.hp; this.heal(e, n, false, e === u ? undefined : u.id); n = e.hp - b; e.fed += n / e.max; if (e !== u) { u.stats.heal += n; this.fill(u, n, by === 3 ? 2 : by >= 0 ? 1 : 0); } if (n < 4) return; }
    else if (k === 'shield') { n *= this.aidK(e); if (n <= e.sh) return; this.shield(e, n, t, u, by); this.emit('shield', { x: e.x, z: e.z, to: e.id, by: u.id, n }); }
    else if (k === 'haste') { if (e.st.haste > .4 && e.hasteA >= n) return; this.haste(e, n, t); }
    else if (k === 'cleanse') { if (!(e.st.slow > .15 || e.st.root > .15 || e.rotN > 0)) return; e.st.slow = e.st.root = e.slowA = e.rotN = 0; }
    if (e !== u) e.aided[u.id] = this.t; this.emit('aid', { k, u: u.id, to: e.id, n, t, i: by, x: e.x, z: e.z });
  }
  /* Bajie steps into part of a blow meant for a hurt friend beside him. Returns how much he took */
  guard(S, e, amt) {
    const K = TUNE.aid, g = this.units.find(b => b.hid === 'bajie' && b.kind === 'hero' && b !== e && b.team === e.team && !b.dead && b.hp > b.max * .25 && dist(b, e) < K.guardR); if (!g) return 0; const n = amt * K.guard; if (g.st.inv > 0) return n;
    let left = n * (1 - g.dr); if (g.sh > 0) { const a = Math.min(g.sh, left); g.sh -= a; left -= a; if (g.shBy) { g.shBy.stats.shield += a; this.fill(g.shBy, a, g.shI === 3 ? 2 : 1); } } g.hp = Math.max(1, g.hp - left); g.dmgT = this.t; g.stats.guard += n; this.fill(g, n, 0); e.aided[g.id] = this.t; g.guN += n;
    if (this.t > g.guT && g.guN > 8) { g.guT = this.t + .5; this.emit('aid', { k: 'guard', u: g.id, to: e.id, n: g.guN, t: 0, i: -1, x: e.x, z: e.z }); g.guN = 0; } return n;
  }
  /* a hero slows, holds or weakens an enemy hero: counted in seconds, and told once each time it starts */
  hinder(u, e, k, n, t) { const old = k === 'slow' ? e.st.slow : k === 'weaken' ? e.st.weak : Math.max(e.st.stun, e.st.root); if (!(u && u.kind === 'hero' && e.kind === 'hero')) return; u.stats.hold += Math.max(0, t - Math.max(0, old || 0)); if (!(old > .1)) this.emit('aid', { k, u: u.id, to: e.id, n, t, i: -1, x: e.x, z: e.z }); }
  haste(u, a, t) { u.st.haste = Math.max(u.st.haste || 0, t); u.hasteA = a; }
  status(src, e, o) {
    if (e.dead || e.kind === 'tower' || e.kind === 'core' || e.st.inv > 0) return; if (o.rot && src) this.rot(src, e, o.rot, o.ab || 0); if (o.keep && e.rotN > 0) e.rotT = TUNE.rot.t;
    if (e.kind === 'boss') { if (o.slow) { e.st.slow = Math.max(e.st.slow || 0, o.slowT || 1.5); e.slowA = Math.max(e.slowA, o.slow * .4); } if (o.burn) e.dots.push({ src, dps: o.burn, t: o.burnT || 3, tick: 0, da: o.ab || 0 }); return; } // too big to shove or stun
    const ten = e.st.giant ? .4 : 1;
    { const hold = Math.max(o.stun || 0, o.root || 0, o.air || 0) * ten; if (hold > .25) this.hinder(src, e, 'hold', 1, hold); if (o.slow >= .2) this.hinder(src, e, 'slow', o.slow, o.slowT || 1.5); if (o.weak) { this.hinder(src, e, 'weaken', TUNE.aid.weak, o.weak); e.st.weak = Math.max(e.st.weak || 0, o.weak); } }
    if (o.stun) { e.st.stun = Math.max(e.st.stun || 0, o.stun * ten); e.casting = null; }
    if (o.root) e.st.root = Math.max(e.st.root || 0, o.root * ten);
    if (o.slow) { e.st.slow = Math.max(e.st.slow || 0, o.slowT || 1.5); e.slowA = Math.max(e.st.slow > 0 ? e.slowA : 0, o.slow); }
    if (o.air) { e.st.stun = Math.max(e.st.stun || 0, o.air * ten); e.st.air = o.air * ten; e.airD = o.air * ten; }
    if (o.kb && src) { let dx = e.x - (o.kx ?? src.x), dz = e.z - (o.kz ?? src.z); if (o.kd != null) { dx = Math.sin(o.kd); dz = Math.cos(o.kd); } const l = hyp(dx, dz) || 1; e.kx = dx / l * o.kb * 5 * ten; e.kz = dz / l * o.kb * 5 * ten; }
    if (o.pull && src) { const dx = src.x - e.x, dz = src.z - e.z, l = hyp(dx, dz) || 1, k = Math.max(0, l - 1.6) * ten; e.kx = dx / l * k * 5; e.kz = dz / l * k * 5; }
    if (o.sink) { e.st.sink = e.sinkD = o.sink * ten; e.st.stun = Math.max(e.st.stun || 0, o.sink * ten); e.casting = null; }
    if (o.fear && src) { if (e.kind === 'hero') { e.st.fear = Math.max(e.st.fear || 0, o.fear * ten); e.fearX = src.x; e.fearZ = src.z; e.casting = null; this.emit('txt', { x: e.x, z: e.z, y: 2.6, s: 'Terrified', c: '#e0b0ff', to: e.id }); } else e.st.stun = Math.max(e.st.stun || 0, .6); }
    if (o.slam && src) { e.slamT = this.t + .55; e.slamN = o.slam; e.slamBy = src; e.slamAb = o.ab || 1; }
    if (o.tug && src) { e.kx = ((o.kx ?? src.x) - e.x) * o.tug * 5 * ten; e.kz = ((o.kz ?? src.z) - e.z) * o.tug * 5 * ten; } // drawn part of the way to a point
    if (o.burn) e.dots.push({ src, dps: o.burn, t: o.burnT || 3, tick: 0, da: o.ab || 0 });
  }
  hit(src, e, o) { const a = o.dmg ? this.hurt(src, e, o.dmg, o) : 0; if (!e.dead) this.status(src, e, o); this.emit('hit', { x: e.x, z: e.z, to: e.id, by: src ? src.id : null, look: o.look || (src && src.hid), big: o.big }); return a; }
  circle(u, x, z, r, o, ok) { let n = 0; for (const e of this.foes(u)) if (hyp(e.x - x, e.z - z) < r + e.r && (!ok || ok(e))) { this.hit(u, e, o); n++; } return n; }
  cone(u, d, range, half, o) { let n = 0; for (const e of this.foes(u)) { const D = dist(u, e); if (D < range + e.r && (D < 1.2 + e.r || Math.abs(angDiff(Math.atan2(e.x - u.x, e.z - u.z), d)) < half + e.r / Math.max(1, D))) { this.hit(u, e, o); n++; } } return n; }
  line(u, d, len, w, o) { const sx = Math.sin(d), sz = Math.cos(d); let n = 0; for (const e of this.foes(u)) { const dx = e.x - u.x, dz = e.z - u.z, a = dx * sx + dz * sz, b = Math.abs(dx * sz - dz * sx); if (a > -.6 && a < len + e.r && b < w / 2 + e.r) { this.hit(u, e, typeof o === 'function' ? o(e, a) : o); n++; } } return n; }
  proj(o) { if (this.storm && !o.sure && o.look !== 'flood' && o.look !== 'dragonhit') o.range = Math.min(o.range ?? 12, 6.5); this.projs.push(Object.assign({ id: this.id++, hit: new Set(), trav: 0, spd: 20, range: 12, r: .4, y: 1.2 }, o)); }
  zone(o) { const z = Object.assign({ id: this.id++, t: 0, dur: 3, tick: .5, tk: 0, r: 3 }, o); this.zones.push(z); this.emit('zone', { z }); return z; }
  dash(u, d, dd, spd, o = {}) {
    if (o.h) { const T = this.landing(u, d, dd); if (T !== dd) { spd *= T / dd; dd = T; } } u.dash = Object.assign({ sx: Math.sin(d), sz: Math.cos(d), spd, t: 0, dur: dd / spd, hit: new Set(), h: 0 }, o); }
  /* how far a leap in direction d should go so that it comes down on solid ground */
  landing(u, d, dd) { const S = Math.sin(d), C = Math.cos(d), ok = l => walkDist(u.x + S * l, u.z + C * l) < -.4; if (ok(dd)) return dd; for (let k = 1; k < 24; k++) { if (dd - k * .5 > 0 && ok(dd - k * .5)) return dd - k * .5; if (k < 8 && ok(dd + k * .5)) return dd + k * .5; } return .5; }

  kill(e, S) {
    const lit = S && S.set3 === 'furnace' && e.dots.length && e.team !== S.team; e.dead = true; e.hp = 0; e.deadT = this.t; e.casting = null; e.dash = null; this.emit('death', { u: e, by: S }); if (e.boom) this.burst(e); if (lit) { this.emit('fx', { n: 'blaze', x: e.x, z: e.z, r: 3.2, d: 0, team: S.team }); this.circle(S, e.x, e.z, 3.2, { dmg: 40 * this.pow(S), burn: 10 * this.pow(S), burnT: 2, look: 'fire' }); }
    if (e.rotN > 0) this.rotLeap(e);
    const giveXp = (n, r = 17) => { const L = this.units.filter(h => h.kind === 'hero' && !h.dead && h.team !== e.team && dist(h, e) < r); L.forEach(h => this.xp(h, n / Math.pow(L.length, .6))); };
    for (const b of this.units) if (b.hid === 'bone' && b.kind === 'hero' && !b.dead && dist(b, e) < 10 && e !== b) this.gather(b, e);
    if (e.kind === 'minion') giveXp(e.big ? 46 : 20);
    if (e.kind === 'hero') {
      const K = S && S.kind === 'hero' ? S : (e.lastHero && this.t - e.lastHeroT < 8 ? e.lastHero : null);
      const run = this.streaks(K, e); this.kills[other(e.team)]++; e.d++; if (K) { K.k++; this.xp(K, 60); for (const id in K.aided) if (this.t - K.aided[id] < 5 && !(e.assist && this.t - e.assist[id] < 8)) { const a = this.units.find(h => h.id === +id); if (a) a.as++; } for (const id in e.assist || {}) if (+id !== K.id && this.t - e.assist[id] < 8) { const a = this.units.find(h => h.id === +id); if (a) a.as++; } }
      e.assist = {}; e.lastHero = null; e.lastHeroT = -99; giveXp(80 + 8 * e.lvl); e.respawn = 3.5 + e.lvl * .65 + Math.max(0, this.t - 180) * TUNE.lateFall; if (MAP.gim === 'souls') { const q = { id: this.id++, x: e.x, z: e.z, u: e, t: 9 }; pushIn(q, 1); this.souls.push(q); } e.st = newSt(); e.dots = []; e.sh = 0; e.fed = 0; e.aided = {}; e.scale = 1; this.emit('kill', Object.assign({ e, by: K || S }, run));
    }
    if (e.kind === 'tower') { this.units.forEach(h => h.kind === 'hero' && h.team !== e.team && this.xp(h, 90)); if (this.t < 195) this.wardT[e.team] = this.t + 20; this.emit('tower', { team: e.team, tier: e.tier }); } // the rest are warded briefly, so one won fight is not the whole match
    if (e.kind === 'boss') { giveXp(120); this.emit('bossdown', { u: e, by: S }); }
    if (e.kind === 'core') this.finish(other(e.team), 'core');
  }
  finish(team, why) { if (this.over) return; this.over = { team, why, t: this.t }; this.emit('over', { team, why }); }
  xp(u, n) { if (this.o.practice) return;
    u.xp += n; while (u.lvl < TUNE.maxLevel && u.xp >= TUNE.levelXp(u.lvl)) {
      u.xp -= TUNE.levelXp(u.lvl); u.lvl++; const h = u.hp, m = u.max; this.restat(u); u.hp = u.dead ? 0 : Math.min(u.max, h + (u.max - m) + u.max * .1); this.emit('level', { u }); { let n = 0, sum = 0; for (const h of this.units) if (h.kind === 'hero' && !h.owner) { n++; sum += h.lvl; } this.lvA = n ? sum / n : 1; }
      if (u.lvl === 3 || u.lvl === 6 || u.lvl === 9) this.offer(u);
    }
  }
  offer(u) {
    const pool = BOONS.filter(b => !u.boons.includes(b.id) && !u.offers.some(O => O.includes(b))).sort(() => this.rnd() - .5).slice(0, 3);
    if (u.isPlayer) { u.offers.push(pool); this.emit('offer', {}); } else { const w = u.D.range > 5 || u.D.sup ? ['pow', 'cd', 'spd', 'hp'] : u.D.role === 'Tank' ? ['hp', 'dr', 'atk', 'ls'] : ['atk', 'as', 'ls', 'pow', 'burn']; this.boon(u, pool.find(b => w.includes(b.id)) || pool[0]); }
  }
  boon(u, b) { u.boons.push(b.id); b.f(u); this.restat(u); }
  choose(i) { const p = this.player, O = p.offers[0]; if (O && O[i]) { p.offers.shift(); this.boon(p, O[i]); this.emit('boon', { b: O[i] }); } }

  /* ---------- basic attacks ---------- */
  bestTarget(u, range, dir, half) {
    if (this.storm) range = Math.min(range, 6);
    let best = null, bs = 1e9; for (const e of this.foes(u)) {
      const d = dist(u, e) - e.r; if (d > range || !this.attackable(e) || this.unseen(e) || u.D && u.D.range > 5 && d > 2 && !sees(u.x, u.z, e.x, e.z)) continue; const a = dir == null ? 0 : Math.abs(angDiff(Math.atan2(e.x - u.x, e.z - u.z), dir)); if (dir != null && a > half) continue;
      const s = d + a * 2.5 + (e.kind === 'hero' ? -3 : e.kind === 'pet' ? 1 : e.kind === 'minion' ? 0 : e.kind === 'boss' ? 0 : -1); if (s < bs) { bs = s; best = e; }
    } return best;
  }
  attack(u) {
    if (u.st.guise > 0) { u.st.guise = 0; u.ambush = this.t + .7; } const D = u.D, melee = D.range < 5 || D.sweep, c = u.cmd, aim = Math.atan2(c.ax, c.az), g = u.st.giant > 0, range = Math.min(D.range, this.storm ? 6 : 99) * (g ? 1.5 : 1);
    let T = (c.tid && this.units.find(e => e.id === c.tid && !e.dead && dist(u, e) - e.r < range + (D.lunge || 0) + .5)) || this.bestTarget(u, range + (D.lunge || 0), c.free ? null : aim, 1.1);
    const dir = T ? Math.atan2(T.x - u.x, T.z - u.z) : aim; u.dir = dir; u.actT = this.t;
    const step = u.combo % 3; u.combo++; u.comboT = 1.6; const fin = step === 2;
    let spd = 1 + u.asB + (u.st.rage > 0 ? .34 : 0); if (u.hid === 'bull') spd *= 1 + .45 * (1 - u.hp / u.max); const per = D.as / spd * (fin && melee ? 1.35 : 1); u.atkCd = per; u.act = { n: 'atk' + step, t: 0, d: Math.max(.26, per * 1.05) }; u.atkSlow = D.glide ? 0 : per * .7; if (D.drain) { if (T) this.drain(u, T, per, range, fin); else u.atkCd = .15; return; }
    if (melee) {
      let land = per * .32; if (T && D.lunge) { const gap = dist(u, T) - T.r - D.range * .62; if (gap > .3) { const go = Math.min(gap, D.lunge + .6); this.dash(u, dir, go, 20); land = Math.max(land, go / 20 + .02); } } // never punch before arriving
      this.after(land, () => {
        if (u.dead || u.st.stun > 0) return; const o = { dmg: this.atkd(u) * (fin ? 1.5 : 1), look: u.hid, big: fin || g };
        if (u.burn) { o.burn = 9 * u.burn * this.pow(u); o.burnT = 2.5; }
        if (fin) { if (u.hid === 'sha') { o.slow = .45; o.slowT = 1.6; } if (u.hid === 'tang') o.stun = .22; if (u.hid === 'wukong') o.kb = .5; if (u.hid === 'bajie') { o.slow = .3; } if (u.hid === 'bull') o.kb = .8; if (u.hid === 'fan') o.kb = 1.1; }
        const arc = fin && (u.hid === 'wukong' || u.hid === 'sha' || u.hid === 'tang') ? Math.PI : D.arc * (g ? 1.4 : 1), rr = range * (fin ? 1.15 : 1);
        // extra targets take less, so waves are not wiped by a single swing
        let n = 0, fed = 0; const L = this.foes(u, e => { const d = dist(u, e); return d < rr + e.r && (d < 1 + e.r || Math.abs(angDiff(Math.atan2(e.x - u.x, e.z - u.z), u.dir)) < arc) && (!D.sweep || this.inSight(u, e)); }).sort((a, b) => (b === T) - (a === T));
        for (const e of L) { this.hit(u, e, Object.assign({}, o, { dmg: o.dmg * (n ? D.sweep ? .75 : .6 : 1) })); n++; if (!(e.st.inv > 0)) fed++; }
        if (D.res === 'spirit' && fed) u.res = Math.min(100, u.res + 8 + 2 * Math.min(4, fed) + (fin ? 5 : 0));
        if (D.res === 'tide' && fed) u.res = Math.min(100, u.res + 4); if (D.res === 'gale' && u.res >= 95) { u.res -= 45; this.proj({ src: u, team: u.team, x: u.x + Math.sin(u.dir) * 2, z: u.z + Math.cos(u.dir) * 2, dir: u.dir, spd: 23, range: 12, r: 1.3, look: 'gale', pierce: 1, cover: 1, o: { dmg: this.atkd(u) * 1.9, look: 'fan', kb: .7, big: 1 } }); this.emit('shoot', { u: u.id, look: 'wind' }); }
        this.emit('swing', { u: u.id, step, fin, dir: u.dir, r: rr, n, arc: D.sweep ? D.arc : 0 }); if (fin && u.set3 === 'beast') this.after(.14, () => { if (u.dead) return; this.emit('fx', { n: 'claws', u: u.id, x: u.x, z: u.z, d: u.dir, r: rr, team: u.team }); for (const e of L) if (!e.dead && dist(u, e) < rr + e.r + 1) this.hit(u, e, { dmg: this.atkd(u) * .85, look: u.hid, big: 1 }); });
      });
    } else this.after(per * .3, () => {
      if (u.dead || u.st.stun > 0) return; const o = { dmg: this.atkd(u), look: D.shot };
      if (u.burn) { o.burn = 9 * u.burn * this.pow(u); o.burnT = 2.5; }
      this.proj({ src: u, team: u.team, x: u.x + Math.sin(u.dir) * .7, z: u.z + Math.cos(u.dir) * .7, dir: u.dir, spd: 24, range: range + 2.5, look: D.shot, home: T, r: .35, o, cover: 1, splash: u.hid === 'dragon' && fin ? 3 : 0, basic: true });
      this.emit('shoot', { u: u.id, look: D.shot }); if (fin && u.set3 === 'beast') this.after(.1, () => { if (!u.dead) { this.proj({ src: u, team: u.team, x: u.x + Math.sin(u.dir) * .7, z: u.z + Math.cos(u.dir) * .7, dir: u.dir, spd: 24, range: range + 2.5, look: D.shot, home: T, r: .35, o: { dmg: this.atkd(u) * .85, look: D.shot }, cover: 1, basic: true }); this.emit('shoot', { u: u.id, look: D.shot }); } });
    });
  }

  /* ---------- abilities ---------- */
  canCast(u, i) { const a = u.D.ab[i]; if (i === 3 && u.lvl < 4) return 'Level 4'; if (u.cds[i] > 0) return 'cd'; if (a.aim === 'dash' && u.st.root > 0) return 'Rooted'; if (u.res < a.cost && !(a.hops && u.hopN > 0)) return 'Not enough ' + METER[u.D.res]; if (u.st.stun > 0 || u.dead || u.casting || (u.dash && !u.dash.soft)) return 'busy'; return ''; }
  cast(u, i) {
    if (this.canCast(u, i)) return false; const a = u.D.ab[i], c = u.cmd; let d = Math.atan2(c.ax, c.az), ad = clamp(c.ad ?? a.range, 1.5, a.range || 1);
    if (a.aim === 'dash' && u.st.root > 0) return false;
    u.actT = this.t; if (u.st.guise > 0) { u.st.guise = 0; u.ambush = this.t + 1; } if (!(a.hops && u.hopN > 0)) u.res -= a.cost; u.cds[i] = a.cd / (1 + u.cdB); if (a.hops) { u.hopN = (u.hopN > 0 ? u.hopN : a.hops) - 1; u.hopT = 2.6; u.hopI = i; if (u.hopN > 0) u.cds[i] = .1; } if (a.aim !== 'self') u.dir = d;
    u.act = { n: 'ab' + i, t: 0, d: a.dur }; u.casting = { i, t: a.wind, d, ad, x: u.x + Math.sin(d) * ad, z: u.z + Math.cos(d) * ad }; this.emit('cast', { u: u.id, i }); if (a.wind <= 0) this.fire(u); return true;
  }
  fire(u) {
    const c = u.casting; u.casting = null; if (!c || u.dead) return; const { i, d } = c, a = u.D.ab[i], p = this.pow(u), F = (n, o = {}) => this.emit('fx', Object.assign({ n, u: u.id, x: u.x, z: u.z, d, team: u.team }, o)), ab = i === 3 ? 2 : 1; // 2 = a blow of the ultimate: its numbers are shown apart. Always a number, so that the Godot rules can compare it
    pushIn(c, 0); if (a.alt) return this.fireAlt(u, i, c); const { x, z } = c;
    const AB = {
      wukong: [
        () => { F('pillar', { len: a.range }); this.line(u, d, a.range, a.width, { dmg: 120 * p, kb: 2.6, kd: d, ab, big: 1 }); },
        () => { F('hair'); for (let k = -1; k < 2; k++) { const s = d + k * 1.5; this.unit({ kind: 'pet', hid: 'wukong', D: u.D, owner: u, team: u.team, lvl: u.lvl, life: 7, x: u.x + Math.sin(s) * 1.8, z: u.z + Math.cos(s) * 1.8, dir: d, hp: u.max * .25, max: u.max * .25, spd: 7.4, r: .5, atk: this.atkd(u) * .4, res: 0, boons: [] }); } },
        () => { const D = Math.max(2, hyp(x - u.x, z - u.z)); this.dash(u, Math.atan2(x - u.x, z - u.z), D, D / .55, { h: 4.2, inv: false, cloud: 1, end: () => { F('slam', { x: u.x, z: u.z, r: a.radius, c: '#ffd76a' }); this.circle(u, u.x, u.z, a.radius, { dmg: 115 * p, slow: .4, slowT: 1.6, ab, big: 1 }); } }); },
        () => { F('giant'); u.st.giant = 7; this.shield(u, u.max * .32, 7); this.circle(u, u.x, u.z, 4, { dmg: 50 * p, kb: 1.2, ab }); const o = { x: u.x, z: u.z, team: u.team, owner: u, D: u.D, r: 0 }; F('seapillar', { len: a.range, w: a.width }); this.after(.62, () => { this.line(o, d, a.range, a.width, { dmg: 225 * p, air: .7, ab, big: 1, look: 'wukong' }); }); }],
      tang: [
        () => { F('vajra'); this.dash(u, d, a.range, 34, { w: a.width, o: { dmg: 56 * p, ab, look: 'tang' }, ghost: 1 }); },
        () => { F('wheel', { r: a.radius }); this.circle(u, u.x, u.z, a.radius, { dmg: 40 * p, pull: 1, slow: .5, slowT: .8, ab }); const X = u.x + Math.sin(d) * 1.1, Z = u.z + Math.cos(d) * 1.1; F('palm', { x: X, z: Z, r: 4.3 }); this.after(.4, () => { this.circle(u, X, Z, 4.3, { dmg: 70 * p, stun: .3, ab, big: 1, look: 'tang' }); }); },
        () => { F('bell'); this.proj({ src: u, team: u.team, x: u.x, z: u.z, dir: d, spd: 17, cover: 1, range: a.range, r: a.width / 2, look: 'peal', pierce: 1, o: { dmg: 90 * p, kb: .8, kd: d, ab, big: 1 }, aidR: a.aid.r, aid: e => { this.aid(u, e, 'cleanse', 0, 2); this.aid(u, e, 'heal', 88 * p, 2); } }); },
        () => { u.st.inv = 2.35; u.st.hide = 2.3; F('mark', { x, z, r: a.radius, t: .42, foe: 1 }); F('greatbell', { x, z, r: a.radius }); const live = () => !this.over; this.after(.42, () => { this.circle(u, x, z, a.radius, { dmg: 70 * p, stun: .7, ab, big: 1, look: 'tang' }); });
          this.after(1.62, () => live() && F('palm', { x, z, r: a.radius + 1.5, great: 1 })); for (let k = 0; k < 9; k++) this.after(.62 + k * .18 - (k === 8 ? .02 : 0), () => { if (!live()) return; const s = d + k * 2.4, last = k === 8; u.x = x + Math.sin(s) * 2.9; u.z = z + Math.cos(s) * 2.9; pushIn(u, .5); u.dir = s + Math.PI; F('toll', { x, z, sx: u.x, sz: u.z, d: u.dir, k, r: a.radius }); this.circle(u, x, z, a.radius + (last ? 1.5 : 0), last ? { dmg: 120 * p, kb: 3, air: .5, ab, big: 1, look: 'tang' } : { dmg: 27 * p, slow: .45, slowT: .4, ab, look: 'tang' }); }); }],
      sha: [
        () => { const e = this.friends(u, a.range).sort((q, w) => q.hp / q.max - w.hp / w.max)[0]; F('wards'); this.guardWith(u, u, e ? 5 : 7, 8); if (e) this.guardWith(u, e, 4, 8); this.circle(u, u.x, u.z, 3.2, { dmg: 34 * p, slow: .25, slowT: 1, ab }); },
        () => { this.zone({ src: u, team: u.team, x, z, look: 'sand', r: a.radius, dur: 3, tick: .5, o: { dmg: 20 * p, ab, slow: .5, slowT: .7 }, end: (Z) => { F('pitend', { x: Z.x, z: Z.z, r: a.radius }); this.circle(u, Z.x, Z.z, a.radius, { dmg: 52 * p, sink: .95, ab, big: 1 }); this.pour(u, Z.x, Z.z, a.radius, 5, ab); } }); },
        () => { F('river'); this.dash(u, d, a.range, 21, { w: a.width, o: { dmg: 70 * p, kb: 1.5, ab, look: 'sha' }, water: 1, onHit: e => this.heal(u, u.max * (e.kind === 'hero' ? .03 : .01)), aidR: a.aid.r, aid: e => this.aid(u, e, 'shield', 74 * p, 2, 3.5) }); for (let k = 0; k < 4; k++) { const q = { x: u.x + Math.sin(d) * (1 + k * 2.3), z: u.z + Math.cos(d) * (1 + k * 2.3) }; pushIn(q, .3); this.after(k * .11, () => this.pour(u, q.x, q.z, 2, 6, ab)); } },
        () => { F('flood', { len: a.range, w: a.width }); this.proj({ src: u, team: u.team, x: u.x, z: u.z, dir: d, spd: 19, range: a.range, r: a.width / 2, look: 'flood', pierce: 1, o: { dmg: 205 * p, kb: 5, kd: d, stun: .7, ab, big: 1 } }); for (let k = 0; k < 6; k++) { const q = { x: u.x + Math.sin(d) * (2 + k * 3.7), z: u.z + Math.cos(d) * (2 + k * 3.7) }; if (walkDist(q.x, q.z) < 0) this.after(.1 + k * .2, () => this.pour(u, q.x, q.z, 2.9, 5.5, ab)); } }],
      bajie: [
        () => { F('rake', { r: a.range, half: a.angle }); this.cone(u, d, a.range, a.angle, { dmg: 90 * p, pull: 1, slow: .35, slowT: 1.4, ab, big: 1 }); },
        () => { F('feast'); this.shield(u, u.max * .16, 4); for (let k = 0; k < 5; k++) this.after(k * .4, () => this.heal(u, u.max * .046)); for (const e of this.friends(u, a.aid.r)) for (let k = 0; k < 3; k++) this.after(.3 + k * .5, () => { if (!u.dead) this.aid(u, e, 'heal', 32 * p, 1); }); },
        () => { F('charge'); this.dash(u, d, a.range, 18, { w: a.width, o: { dmg: 90 * p, stun: .7, kb: 1.6, ab, big: 1 }, dust: 1 }); },
        () => { const D = Math.max(2, hyp(x - u.x, z - u.z)); F('mark', { x, z, r: a.radius, t: .9, foe: 1 }); u.st.inv = .75; u.st.huge = 1.15; this.dash(u, Math.atan2(x - u.x, z - u.z), D, D / .9, { h: 10, end: () => { F('belly', { x: u.x, z: u.z, r: a.radius }); this.circle(u, u.x, u.z, a.radius, { dmg: 215 * p, stun: 1.25, ab, big: 1 }); } }); }],
      dragon: [
        () => this.proj({ src: u, team: u.team, x: u.x, z: u.z, dir: d, spd: 28, cover: 1, range: a.range, r: a.width / 2, look: 'lance', pierce: 1, o: { dmg: 122 * p, slow: .4, slowT: 1.6, ab, big: 1 } }),
        () => this.zone({ src: u, team: u.team, x, z, look: 'rain', r: a.radius, dur: 2.4, tick: .4, o: { dmg: 37 * p, slow: .25, slowT: .6, ab }, aidR: a.aid.r, aid: e => this.aid(u, e, 'heal', (e === u ? 22 : 32) * p, 1) }),
        () => { F('steed'); this.haste(u, .4, 2.6); this.dash(u, d, a.range, 24, { w: a.width, o: { dmg: 60 * p, ab }, water: 1 }); },
        () => { F('truedragon', { len: a.range, w: a.width }); this.proj({ src: u, team: u.team, x: u.x, z: u.z, dir: d, spd: 24, range: a.range, r: a.width / 2, look: 'dragonhit', pierce: 1, hidden: 1, o: { dmg: 235 * p, slow: .5, slowT: 2, air: .5, ab, big: 1 } }); }],
      fan: [
        () => { F('gust', { r: a.range, half: a.angle }); this.cone(u, d, a.range, a.angle, { dmg: 110 * p, kb: 3.9, slow: .2, slowT: 1, slam: 60 * p, ab, big: 1 }); for (const e of this.friends(u, a.aid.r)) this.aid(u, e, 'haste', .3, 0, 2.5); },
        () => this.windWall(u, x, z, d),
        () => { F('leaf'); this.haste(u, .25, 1.2); u.st.inv = Math.max(u.st.inv, .26); this.dash(u, d, a.range, 21, { h: 1.2, w: a.width, o: { dmg: 46 * p, ab }, leaf: 1 }); },
        () => { F('tempest', { r: a.range, half: a.angle }); for (let k = 0; k < 4; k++) this.after(k * .22, () => { if (u.dead) return; F('fanbeat', { r: a.range, half: a.angle, k }); this.cone(u, d, a.range, a.angle, { dmg: 82 * p, kb: 2.6, kd: d, slow: .4, slowT: 1.2, ab, big: k === 3 }); if (!k) for (const e of this.friends(u, 10)) this.aid(u, e, 'haste', .3, 3, 3.5); }); }],
      bull: [
        () => { F('fissure', { len: a.range }); for (let k = 0; k < 4; k++) this.after(k * .1, () => { const D = 1.8 + k * 2.9; this.circle(u, u.x + Math.sin(d) * D, u.z + Math.cos(d) * D, 1.5, { dmg: 88 * p, slow: .3, slowT: 1, ab, big: 1, look: 'fire' }); }); },
        () => { F('roar', { r: a.radius }); this.shield(u, u.max * .18, 4); this.circle(u, u.x, u.z, a.radius, { dmg: 60 * p, stun: .8, ab, big: 1 }); },
        () => { F('charge'); this.dash(u, d, a.range, 19, { w: a.width, o: { dmg: 90 * p, air: .7, kb: 1, ab, big: 1 }, fire: 1 }); },
        () => { F('mark', { x, z, r: a.radius, t: .55, foe: 1 }); this.after(.55, () => { F('volcano', { x, z, r: a.radius }); this.circle(u, x, z, a.radius, { dmg: 165 * p, air: .7, ab, big: 1, look: 'fire' }); this.zone({ src: u, team: u.team, x, z, look: 'fire', r: a.radius, dur: 4, tick: .5, o: { dmg: 24 * p, slow: .2, slowT: .6, ab, look: 'fire' } }); }); }],
      bone: [
        () => { const n = Math.min(5, 1 + Math.floor((u.res + .01) / 20)); u.res -= (n - 1) * 20; F('bouquet', { x, z, r: a.radius, k: n }); this.circle(u, x, z, a.radius, { dmg: 44 * p, rot: 1, slow: .3, slowT: 1.2, ab, big: 1, look: 'bone' }); this.raise(u, x, z, n); },
        () => { const T = this.bestTarget(u, a.range, d, 1.2); this.proj({ src: u, team: u.team, x: u.x, z: u.z, dir: d, spd: 15, cover: 1, range: a.range + 5, r: .7, look: 'skull', home: T && T.kind !== 'tower' && T.kind !== 'core' ? T : null, turn: 9, o: { dmg: 74 * p, rot: 2, heal: .7, weak: 3, ab, big: 1 } }); },
        () => { F('disguise'); this.unit({ kind: 'pet', hid: 'bone', D: u.D, owner: u, team: u.team, lvl: u.lvl, life: 3.5, decoy: 1, x: u.x, z: u.z, dir: u.dir, hp: u.max * .3, max: u.max * .3, spd: 0, r: .5, atk: 0, res: 0, boons: [] }); u.st.guise = 5; u.st.inv = .35; this.haste(u, .28, 5); this.emit('fx', { n: 'mask', u: u.id, x: u.x, z: u.z, d, team: u.team }); },
        () => { F('cage', { x, z, r: a.radius }); this.after(.35, () => { this.reap(u, x, z, a.radius, 26 * p); this.circle(u, x, z, a.radius, { dmg: 80 * p, root: 1.5, ab, big: 1 }); this.zone({ src: u, team: u.team, x, z, look: 'cage', r: a.radius, dur: 1.8, tick: .4, o: { dmg: 28 * p, rot: 1, ab, slow: .3, slowT: .6 } }); }); }],
    };
    AB[u.hid][i]();
  }

  /* ---------- waves ---------- */
  wave() {
    this.waveN++; const late = this.t > TUNE.surgeAt, g = 1 + .2 * (this.t / 30), lane = (this.waveN - 1) % MAP.lanes.length, L = MAP.lanes[lane];
    for (const team of [0, 1]) {
      const mk = (type, k) => { const big = type === 'big', rng = type === 'cast'; const hp = (big ? 520 : rng ? 150 : 215) * g; const pi = team ? L.length - 1 - (rng ? 0 : big ? 2 : 1) : rng ? 0 : big ? 2 : 1, p = L[pi], q = ((k - 1) * 1.5 + (rng ? .7 : 0)) * -fwd(team); this.unit({ kind: 'minion', mt: type, big, team, lane, pi, x: p[0] + p[2] * q, z: p[1] + p[3] * q, dir: team ? 0 : Math.PI, hp, max: hp, atk: (big ? 36 : rng ? 17 : 14) * g * (late ? 1.35 : 1), spd: late ? 5 : 4.4, range: rng ? 6.5 : 1.5, r: big ? .8 : .42, as: rng ? 1.5 : 1.2, late }); };
      const n = this.o.mode === 1 ? 2 : 3; for (let k = 0; k < n; k++) mk('melee', k); mk('cast', 1); if (this.waveN % 3 === 0 || late) mk('big', 1);
    }
    this.emit('wave', { n: this.waveN });
  }

  /* ---------- tick ---------- */
  step(dt) {
    if (this.over) { this.t += 0; this.moveDead(dt); return; } this.t += dt;
    if ((this.waveT -= dt) <= 0) { this.waveT = TUNE.waveEvery; this.wave(); }
    if (this.o.practice) { const P = this.player; for (let i = 0; i < 4; i++) P.cds[i] = Math.max(0, P.cds[i] - dt * 4); P.dodgeCd -= dt * 2; if (!P.dead) P.res = Math.min(100, P.res + 45 * dt); for (const u of this.units) if (u.dummy) { if (u.dead) { u.respawn = Math.min(u.respawn, 1.6); u.home = 1; } else { if (u.home) { u.home = 0; u.x = u.dummy.x; u.z = u.dummy.z; } if (this.t - u.dmgT > 2) u.hp = Math.min(u.max, u.hp + u.max * dt); } } }
    else if (!this.surged && this.t > TUNE.surgeAt) { this.surged = true; this.emit('surge', {}); }
    if (this.t >= TUNE.decreeAt && !this.o.practice) { const s = [0, 1].map(T => this.units.filter(u => u.team === T && (u.kind === 'tower' || u.kind === 'core') && !u.dead).reduce((a, u) => a + u.hp / u.max, 0) + this.kills[T] * .001); this.finish(s[0] >= s[1] ? 0 : 1, 'decree'); return; }
    for (const p of this.peaches) { if (!p.up) { if ((p.t -= dt) <= 0) { p.up = true; this.emit('peach', { p }); } } else for (const u of this.units) if (u.kind === 'hero' && !u.dead && hyp(u.x - p.x, u.z - p.z) < 1.6) { p.up = false; p.t = 38; this.heal(u, u.max * .35); u.st.peach = 12; this.emit('gotpeach', { u, p }); break; } }
    for (let i = this.timers.length - 1; i >= 0; i--) if ((this.timers[i].t -= dt) <= 0) { const f = this.timers[i].fn; this.timers.splice(i, 1); f(); if (this.over) return; }
    this.n++; this.shrineTick(dt); this.warnTick(dt); this.plan(dt); this.gimmick(dt); for (const u of this.units.slice()) this.tick(u, dt);
    this.tickWalls(dt); this.tickProj(dt); this.tickZones(dt);
    // keep bodies apart
    const L = this.units.filter(u => !u.dead && !(u.dash) && !(u.st.hide > 0)); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], sA = a.kind === 'tower' || a.kind === 'core', sB = b.kind === 'tower' || b.kind === 'core'; if (sA && sB) continue; const dx = b.x - a.x, dz = b.z - a.z, m = (a.r + b.r) * (sA || sB ? 1 : .9), q = dx * dx + dz * dz; if (q >= m * m) continue;
      const l = Math.sqrt(q) || .01, over = m - l, nx = q ? dx / l : 1, nz = q ? dz / l : 0; const wa = sA ? 0 : sB ? 1 : a.kind === 'boss' ? .04 : b.kind === 'boss' ? .96 : (a.kind === 'hero') === (b.kind === 'hero') ? .5 : a.kind === 'hero' ? .15 : .85; const k = sA || sB ? 1 : Math.min(1, dt * 12); a.x -= nx * over * wa * k; a.z -= nz * over * wa * k; b.x += nx * over * (1 - wa) * k; b.z += nz * over * (1 - wa) * k;
    }
    for (const u of this.units) if (!u.dead) this.wall(u);
    this.units = this.units.filter(u => !(u.dead && u.kind !== 'hero' && u.kind !== 'tower' && u.kind !== 'core' && this.t - u.deadT > .1));
  }
  moveDead() { }
  /* true when a team has lost sight of a unit: vanished, or standing still-hidden in a thicket */
  onIce(u) { return MAP.gim === 'ice' && !(u.ride > .5) && zoneDist(u.x, u.z) < 0; }
  /* nothing walks, dashes or is thrown through a wall or off the edge. Leaps clear holes; the highest clear walls too */
  wall(u) {
    if (u.kind === 'tower' || u.kind === 'core') return; const h = u.dash;
    if (h && h.h) { if (h.h < 7 && tallAt(u.x, u.z) || Math.abs(u.x) > MAP.hx - 1 || Math.abs(u.z) > MAP.hz - 1) { u.x = u.ox; u.z = u.oz; } return; }
    const fast = u.slamT > this.t && Math.abs(u.kx) + Math.abs(u.kz) > 3.2; if (pushIn(u, u.kind === 'boss' ? u.slim > this.t ? .3 : .8 : Math.min(u.r, 1.1) * .75) && (fast ? (this.crash(u), 0) : h && !h.bump)) { h.bump = 1; this.emit('bump', { u: u.id, x: u.x, z: u.z }); }
  }
  unseen(e) { return e.st.hide > 0 || !!e.veil || e.st.guise > 0; }
  /* ground that is about to be hit: { shape, x, z, d, r, r0, half, len, w, t, dur, team, look, hit(e) } */
  inWarn(w, e, pad = 0) {
    const dx = e.x - w.x, dz = e.z - w.z, D = hyp(dx, dz); switch (w.shape) {
      case 'ring': return D < w.r + pad && D > w.r0 - pad;
      case 'cone': return D < w.r + pad && (D < 1 || Math.abs(angDiff(Math.atan2(dx, dz), w.d)) < w.half + pad / Math.max(1, D));
      case 'line': { const S = Math.sin(w.d), C = Math.cos(w.d), a = dx * S + dz * C; return a > -.5 - pad && a < w.len + pad && Math.abs(dx * C - dz * S) < w.w / 2 + pad; }
      default: return D < w.r + pad;
    }
  }
  warnTick(dt) { for (const w of this.warn) if ((w.t -= dt) <= 0 && !w.done) { w.done = true; if (w.fire) w.fire(w); } if (this.warn.length) this.warn = this.warn.filter(w => !w.done); }
  gimmick(dt) {
    const heroes = this.units.filter(u => u.kind === 'hero' && !u.dead);
    if (MAP.gim === 'vents') {
      if ((this.ventT -= dt) <= 0) { this.ventT = 7.5 - Math.min(2.5, this.t / 90); const n = 3, tg = heroes[this.rnd() * heroes.length | 0]; for (let i = 0; i < n; i++) { const c = this.rnd() * MAP.G.n | 0, w = { shape: 'circle', x: MAP.G.x[c], z: MAP.G.z[c], r: 2.5, t: 1.25, dur: 1.25, team: -1, look: 'vent' }; if (!i && tg) { w.x = tg.x + (this.rnd() - .5) * 3; w.z = tg.z + (this.rnd() - .5) * 3; pushIn(w, .5); }
        w.fire = () => { this.emit('fx', { n: 'vent', x: w.x, z: w.z, r: w.r, team: -1 }); for (const e of this.units) if (!e.dead && e.kind !== 'tower' && e.kind !== 'core' && e.kind !== 'boss' && !(e.dash && e.dash.h) && hyp(e.x - w.x, e.z - w.z) < w.r + e.r * .5) { this.hurt(null, e, e.kind === 'minion' ? e.max * .3 : e.max * .1, { ab: 1 }); if (!e.dead) this.status(null, e, { air: .6 }); this.emit('hit', { x: e.x, z: e.z, to: e.id, look: 'fire', big: 1 }); } };
        this.warn.push(w); this.emit('fx', { n: 'mark', x: w.x, z: w.z, r: w.r, t: w.t, team: -1, vent: 1 }); } }
    } else if (MAP.gim === 'current') { for (const u of heroes) { const on = zoneDist(u.x, u.z) < 0; if (on && u.moving > .5 && !(u.st.haste > 0)) { this.haste(u, .3, .2); u.swim = true; } else if (!on) u.swim = false; } }
    else if (MAP.gim === 'brush') { for (const u of heroes) { const b = MAP.brush.findIndex(q => hyp(u.x - q.x, u.z - q.z) < q.r); u.bush = b + 1; if (u.act && u.act.n !== 'dodge' || this.t - u.dmgT < .9) u.shown = this.t + 1.1; u.veil = u.bush > 0 && !(this.t < (u.shown || 0)) && !this.units.some(e => !e.dead && e.team !== u.team && e.kind !== 'tower' && e.kind !== 'core' && (hyp(e.x - u.x, e.z - u.z) < 2.6 || e.bush && e.bush === u.bush)); } }
    else if (MAP.gim === 'storm') { this.stormT -= dt; if (this.storm > 0 ? this.stormT <= 0 : this.stormT <= 0) { this.storm = this.storm ? 0 : 1; this.stormT = this.storm ? 9 : 17; this.emit('storm', { on: this.storm }); } }
    else if (MAP.gim === 'webs') { for (const w of this.webs) { if (!w.up) { if ((w.t -= dt) <= 0) { w.up = true; this.emit('web', { w }); } continue; } for (const u of heroes) { const d = hyp(u.x - w.x, u.z - w.z); if (d < w.r && !(u.dash && u.dash.h)) { u.st.slow = Math.max(u.st.slow || 0, .2); u.slowA = Math.max(u.slowA, .42); } if (d < w.r + 1.2 && u.act && u.act.n !== 'dodge' && u.act.t > .12) { w.up = false; w.t = 24; this.emit('fx', { n: 'webcut', x: w.x, z: w.z, r: w.r, team: u.team }); break; } } } }
    else if (MAP.gim === 'kegs') { for (const k of this.kegs) { if (!k.up) { if ((k.t -= dt) <= 0) { k.up = true; this.emit('keg', { k }); } continue; } if (k.fuse > 0) { if ((k.fuse -= dt) <= 0) { k.up = false; k.t = 26; this.emit('fx', { n: 'kegboom', x: k.x, z: k.z, r: 3.7, team: k.team }); for (const e of this.units) if (!e.dead && e.team !== k.team && e.kind !== 'tower' && e.kind !== 'core' && hyp(e.x - k.x, e.z - k.z) < 3.7 + e.r) { this.hurt(k.by, e, e.kind === 'minion' ? e.max * .55 : e.max * .13, { ab: 1 }); if (!e.dead) this.status(k.by, e, { kb: 2.6, kx: k.x, kz: k.z, stun: .45 }); this.emit('hit', { x: e.x, z: e.z, to: e.id, look: 'fire', big: 1 }); } } continue; } for (const u of heroes) if (u.act && u.act.n !== 'dodge' && u.act.t > .1 && hyp(u.x - k.x, u.z - k.z) < 2.5) { k.fuse = .85; k.team = u.team; k.by = u; this.emit('fx', { n: 'mark', x: k.x, z: k.z, r: 3.7, t: .85, team: u.team }); break; } } }
    else if (MAP.gim === 'souls') { for (const s of this.souls) { if ((s.t -= dt) <= 0 || !s.u.dead) { s.done = true; continue; } for (const u of heroes) if (hyp(u.x - s.x, u.z - s.z) < 1.5) { s.done = true; if (u.team === s.u.team) { s.u.respawn = Math.min(s.u.respawn, Math.max(.6, s.u.respawn * .4)); } else { this.heal(u, u.max * .2); this.haste(u, .3, 4); } this.emit('soul', { u, s, own: u.team === s.u.team }); break; } } this.souls = this.souls.filter(s => !s.done); }
    else if (MAP.gim === 'pads') { for (const u of heroes) { if ((u.padT = (u.padT || 0) - dt) > 0 || u.dash || u.st.stun > 0 || u.st.root > 0) continue; const b = MAP.pads.find(q => hyp(u.x - q.x, u.z - q.z) < q.r); if (!b) continue; const [tx, tz] = b.to; u.padT = 5; const L = hyp(tx - u.x, tz - u.z); this.dash(u, Math.atan2(tx - u.x, tz - u.z), L, L / clamp(L / 22, .8, 1.3), { h: 7.4, cloud: 1, soft: 0 }); this.emit('fx', { n: 'launch', x: b.x, z: b.z, team: u.team }); } }
  }
  tick(u, dt) {
    u.ox = u.x; u.oz = u.z; if (u.kind === 'hero') { for (let i = 0; i < 4; i++) u.cds[i] = Math.max(0, u.cds[i] - (i === 3 ? dt * TUNE.ult.idle : dt)); u.dodgeCd = Math.max(0, u.dodgeCd - dt); }
    if (u.act) { u.act.t += dt; if (u.act.t > u.act.d) u.act = null; }
    if (u.dead) { if (u.kind === 'hero' && (u.respawn -= dt) <= 0) { u.dead = false; u.saved = 0; u.ghostT = 0; u.hp = u.max; [u.x, u.z] = u.team ? MapKit.flip(MAP, MAP.spawn) : MAP.spawn; u.x += (u.slot - 1) * 3; pushIn(u, .5); u.actT = u.dmgT = -9; u.dir = u.team ? 0 : Math.PI; u.kx = u.kz = 0; u.y = 0; u.res = u.D.res === 'spirit' ? 40 : meterAt(u.D.res); u.ward = u.hopN = u.hold = u.rotN = 0; u.st = newSt({ inv: 1.2 }); u.ai.mode = 'push'; this.emit('respawn', { u }); } return; }
    fadeSt(u.st, dt); if (u.sh > 0 && (u.shT -= dt) <= 0) u.sh = 0; if (!(u.st.slow > 0)) u.slowA = 0;
    for (let i = u.dots.length - 1; i >= 0; i--) { const d = u.dots[i]; d.t -= dt; d.tick += dt; if (d.tick > .5) { d.tick -= .5; this.hurt(d.src, u, d.dps * .5, { dot: 1, da: d.da }); if (u.dead) return; if (u.dots[i] !== d) break; } if (d.t <= 0) u.dots.splice(i, 1); }
    if (u.rotN > 0) { this.decay(u, dt); if (u.dead) return; }
    u.atkCd -= dt; u.y = 0; if (u.st.air > 0) u.y = Math.sin(Math.PI * (1 - u.st.air / u.airD)) * 1.8; if (u.st.sink > 0) u.y = -1.9 * Math.min(1, (u.sinkD - u.st.sink) / .22, u.st.sink / .3);
    const K = Math.exp(-5 * dt); if (Math.abs(u.kx) + Math.abs(u.kz) > .05) { u.x += u.kx * dt; u.z += u.kz * dt; u.kx *= K; u.kz *= K; } else u.kx = u.kz = 0;
    if (u.kind === 'tower' || u.kind === 'core') return this.tickTower(u, dt); if (u.kind === 'minion' || u.kind === 'pet') this.tickMinion(u, dt); else if (u.kind === 'boss') this.tickBoss(u, dt); else this.tickHero(u, dt);
  }
  speed(u) { return u.spd * (1 - (u.slowA || 0)) * (1 + (u.st.haste > 0 ? u.hasteA : 0)) * (1 + TUNE.ride.speed * (u.ride || 0)); }
  tickHero(u, dt) {
    if (u.ghostT > 0 && (u.ghostT -= dt) <= 0) { this.kill(u, u.killer); return; }
    const D = u.D, c = u.cmd; if ((u.comboT -= dt) <= 0) u.combo = 0; u.atkSlow = Math.max(0, (u.atkSlow || 0) - dt);
    u.scale = lerp(u.scale, u.st.giant > 0 ? 1.85 : u.st.huge > 0 ? 3.1 : 1, 1 - Math.exp(-(u.st.huge > 0 ? 5 : 7) * dt)); u.r = .6 * Math.min(1.75, u.scale);
    this.meter(u, dt); this.xp(u, dt * 1.6); if (u.fed > 0) u.fed -= TUNE.aid.calm * dt;
    if (hyp(u.x, u.z - -fwd(u.team) * MAP.core) < 11) this.heal(u, u.max * .16 * dt, true); const ooc = this.t - u.dmgT > 5; this.heal(u, u.max * (ooc ? (u.hid === 'bajie' ? .035 : .012) : .002) * dt, true);
    if (u.hid === 'tang') for (const a of this.units) if (a.kind === 'hero' && a.team === u.team && !a.dead && dist(a, u) < 9) { const b = a.hp; this.heal(a, a.max * (a === u ? .009 : .013) * dt, true); if (a !== u) { u.stats.heal += a.hp - b; this.fill(u, a.hp - b, 0); } }
    if (!u.isPlayer || this.o.auto) { this.think(u, dt); this.lookAfter(u); this.walk(u, dt); }
    this.cloud(u, dt);
    if (u.casting) { if (u.st.stun > 0) u.casting = null; else if ((u.casting.t -= dt) <= 0) this.fire(u); }
    if (u.dash) {
      const h = u.dash; h.t += dt; const nx = u.x + h.sx * h.spd * dt, nz = u.z + h.sz * h.spd * dt; u.x = nx; u.z = nz; u.dir = Math.atan2(h.sx, h.sz); if (h.h) u.y = Math.sin(Math.PI * clamp(h.t / h.dur, 0, 1)) * h.h; if (h.grab) { const g = h.grab; if (g.dead || g.st.inv > 0) h.grab = null; else { g.x = u.x + h.sx * 1.3; g.z = u.z + h.sz * 1.3; pushIn(g, .4); g.st.stun = Math.max(g.st.stun || 0, .15); } }
      if (h.o && !h.h || h.leaf) for (const e of this.foes(u)) if (!h.hit.has(e.id) && dist(u, e) < h.w / 2 + e.r + .5) { h.hit.add(e.id); const free = !(e.st.inv > 0); this.hit(u, e, h.o); if (free) { if (D.res === 'spirit') u.res = Math.min(100, u.res + 5); h.onHit && h.onHit(e); } }
      if (h.aid) for (const e of this.friends(u, h.w / 2 + h.aidR)) if (!h.hit.has(e.id)) { h.hit.add(e.id); h.aid(e); }
      if (h.t >= h.dur) { u.dash = null; u.y = 0; h.end && h.end(); } return;
    }
    if (u.st.stun > 0) { u.moving = 0; return; }
    if (u.st.fear > 0) { const x = u.x - u.fearX || .1, z = u.z - u.fearZ || .1, l = hyp(x, z); c.mx = x / l * .85; c.mz = z / l * .85; c.atk = c.dodge = false; c.cast = -1; }
    if (c.dodge && u.dodgeCd <= 0 && !(u.st.root > 0)) { u.dodgeCd = 6 - (u.dodgeB || 0); u.casting = null; let d = hyp(c.mx, c.mz) > .2 ? Math.atan2(c.mx, c.mz) : u.dir; u.st.inv = Math.max(u.st.inv || 0, .3); this.dash(u, d, 4.8, 19, { dodge: 1 }); u.act = { n: 'dodge', t: 0, d: .3 }; this.emit('dodge', { u: u.id }); c.dodge = false; if (u.set3 === 'heaven') { let b = 0; for (const k of [1, 2]) if (u.cds[k] > u.cds[b]) b = k; if (u.cds[b] > .5) { u.cds[b] = 0; this.emit('fx', { n: 'recharge', u: u.id, x: u.x, z: u.z, d: u.dir, i: b, team: u.team }); } } return; } c.dodge = false;
    if (c.cast >= 0) { this.cast(u, c.cast); c.cast = -1; if (u.dash) return; }
    const m = hyp(c.mx, c.mz); u.moving = 0; if (u.ix || u.iz) { if (this.onIce(u)) { u.x += u.ix * dt; u.z += u.iz * dt; if (m <= .12) { const q = Math.exp(-1.5 * dt); u.ix *= q; u.iz *= q; if (Math.abs(u.ix) + Math.abs(u.iz) < .15) u.ix = u.iz = 0; } } else u.ix = u.iz = 0; }
    if (m > .12 && !(u.st.root > 0) && !(u.casting && u.casting.i === 3)) { const s = this.speed(u) * Math.min(1, m) * (u.atkSlow > 0 ? .55 : 1) * (u.casting ? .4 : 1); if (this.onIce(u)) { const g = 1 - Math.exp(-2.6 * dt), top = 1.16; u.ix = lerp(u.ix || 0, c.mx / m * s * top, g); u.iz = lerp(u.iz || 0, c.mz / m * s * top, g); } else { u.x += c.mx / m * s * dt; u.z += c.mz / m * s * dt; } u.moving = s; if (u.atkSlow <= 0 && !u.casting && !(u.act && u.act.n[1] === 'b')) { const w = Math.atan2(c.mx, c.mz); u.dir += angDiff(w, u.dir) * (1 - Math.exp(-14 * dt)); } }
    if (c.atk && u.atkCd <= 0 && !u.casting && !(u.st.hide > 0)) this.attack(u);
  }
  /* where on the troop path is this? the nearest point, on one lane or on whichever is closest */
  lanePos(u, lane) { let b = 1e9, R = 0, W = 0; MAP.lanes.forEach((L, l) => { if (lane != null && l !== lane) return; for (let i = 0; i < L.length; i++) { const d = (L[i][0] - u.x) ** 2 + (L[i][1] - u.z) ** 2; if (d < b) { b = d; R = i; W = l; } } }); return lane == null ? { lane: W, i: R } : R; }
  /* the next step down the troop path towards the enemy: sets NAV */
  march(u) {
    const L = MAP.lanes[u.lane ||= 0], s = u.team ? -1 : 1; if (u.pi == null) { const p = this.lanePos(u); u.lane = p.lane; u.pi = p.i; return this.march(u); }
    let b = (L[u.pi][0] - u.x) ** 2 + (L[u.pi][1] - u.z) ** 2; for (let k = 1, i = u.pi; k <= 3; k++) { const p = L[i + s * k]; if (!p) break; const d = (p[0] - u.x) ** 2 + (p[1] - u.z) ** 2; if (d < b) { b = d; u.pi = i + s * k; } }
    if (u.pi === (u.team ? 0 : L.length - 1)) { const o = this.structs.find(e => e.team !== u.team && !e.dead && this.attackable(e)); if (o) steer(u.x, u.z, o.x, o.z, u.kind === 'boss' ? .85 : .5); return; } // got past a guardian: turn back for it
    const j = clamp(u.pi + 3 * s, 0, L.length - 1), p = L[j], q = u.kind === 'boss' ? 0 : ((u.id % 5) - 2) * .9, tx = p[0] + p[2] * q, tz = p[1] + p[3] * q;
    if ((this.n + u.id) % 12 === 0 || u.off == null) { if (b > 36 && !(this.t < u.lost)) { u.pi = this.lanePos(u, u.lane); u.lost = this.t + 3; } u.off = !openLine(u.x, u.z, tx, tz, u.kind === 'boss' ? .85 : .3); if (u.off) { steer(u.x, u.z, tx, tz, u.kind === 'boss' ? .85 : .5); u.nx = NAV.x; u.nz = NAV.z; } }
    if (u.off) { NAV.x = u.nx; NAV.z = u.nz; } else { const dx = tx - u.x, dz = tz - u.z, l = hyp(dx, dz) || 1; NAV.x = dx / l; NAV.z = dz / l; }
  }
  /* bend a step round any guardian or pagoda in the way: works on NAV */
  avoid(u, T) { for (const o of this.structs) { if (o.dead || o === T) continue; const dx = o.x - u.x, dz = o.z - u.z, d = hyp(dx, dz), gap = d - o.r - u.r; if (gap > 1.4) continue; const dot = (NAV.x * dx + NAV.z * dz) / d; if (dot <= 0) continue; const tx = -dz / d, tz = dx / d, side = NAV.x * tx + NAV.z * tz, w = o.r + u.r + .7, a = -walkDist(o.x + tx * w, o.z + tz * w), b = -walkDist(o.x - tx * w, o.z - tz * w), g = Math.min(a, b) < .3 ? (a > b ? 1 : -1) : Math.abs(side) > .15 ? Math.sign(side) : a > b ? 1 : -1, k = dot * (1 - Math.max(0, gap) / 1.4); NAV.x += -dx / d * k + tx * g * k; NAV.z += -dz / d * k + tz * g * k; const l = hyp(NAV.x, NAV.z) || 1; NAV.x /= l; NAV.z /= l; } }
  tickMinion(u, dt) {
    const pet = u.kind === 'pet'; if (pet && (u.life -= dt) <= 0) { u.dead = true; u.deadT = this.t; this.emit('death', { u, fade: 1 }); this.burst(u); return; } if (u.decoy) return;
    if (u.st.stun > 0) { u.moving = 0; return; } const R = pet ? 2.4 : u.range, ag = pet ? 10 : 7.5;
    u.rt = (u.rt || 0) - dt; if (u.tgt && (u.tgt.dead || dist(u, u.tgt) > ag + 2 || this.unseen(u.tgt))) { u.tgt = null; u.rt = 0; }
    if (u.rt <= 0) {
      let b = null, bs = 1e9; for (const e of this.units) { if (e.dead || e.team === u.team || e.sleep || this.unseen(e) || e.kind === 'boss' && e.team === 2 && !pet) continue; const d = dist(u, e) - e.r; if (d > ag || !this.attackable(e)) continue; let s = d + (e.kind === 'hero' ? (pet ? -4 : 3) : 0) + (e.decoy ? -5 : 0); if (s < bs && (d < 2 || (R > 4 ? sees : clearLine)(u.x, u.z, e.x, e.z, .1))) { bs = s; b = e; } } u.tgt = b; u.rt = b ? .5 : .2;
    }
    const T = u.tgt; let mx = 0, mz = 0; u.moving = 0;
    if (T) { const d = dist(u, T) - T.r - u.r; u.dir += angDiff(Math.atan2(T.x - u.x, T.z - u.z), u.dir) * Math.min(1, dt * 10); if (d > R - .3) { mx = T.x - u.x; mz = T.z - u.z; } else if (u.atkCd <= 0) { u.atkCd = pet ? .6 : u.as; u.act = { n: 'atk' + (u.combo++ % 3), t: 0, d: .45 }; const o = { dmg: u.atk, keep: u.hid === 'skel' ? 1 : 0, look: pet ? u.hid === 'skel' ? 'bone' : 'wukong' : 'minion' }; if (R > 4) this.after(.2, () => u.dead || this.proj({ src: u, team: u.team, x: u.x, z: u.z, dir: u.dir, spd: 14, range: 11, look: 'orb', home: T, o, r: .3 })); else this.after(.2, () => { if (!u.dead && !T.dead) this.hit(u, T, o); }); } }
    else if (pet) { const O = u.owner; if (dist(u, O) > 3) { steer(u.x, u.z, O.x, O.z); mx = NAV.x; mz = NAV.z; } } else { this.march(u); mx = NAV.x; mz = NAV.z; }
    let l = hyp(mx, mz); if (l > 0 && !(u.st.root > 0)) { NAV.x = mx / l; NAV.z = mz / l; this.avoid(u, T); const s = this.speed(u); u.x += NAV.x * s * dt; u.z += NAV.z * s * dt; u.moving = s; u.dir += angDiff(Math.atan2(NAV.x, NAV.z), u.dir) * Math.min(1, dt * 9); }
  }

  /* ---------- shrines ---------- */
  shrineTick(dt) {
    if (this.t < TUNE.shrine.open) return; const H = this.units.filter(u => u.kind === 'hero' && !u.dead), step = dt / TUNE.shrine.time;
    for (const s of this.shrines) {
      const n = [0, 0]; for (const u of H) if (hyp(u.x - s.x, u.z - s.z) < s.r) n[u.team]++; s.contest = !!(n[0] && n[1]); const T = s.contest || !n[0] && !n[1] ? 2 : n[0] ? 0 : 1;
      if (T === 2) { s.cap = 2; if (!s.contest) { const rest = s.own === 0 ? 1 : s.own === 1 ? -1 : 0; s.p += clamp(rest - s.p, -step * .4, step * .4); } continue; }
      const goal = T ? -1 : 1; if (s.p !== goal && s.cap !== T) this.emit('shrinetake', { s, team: T }); s.cap = s.p === goal ? 2 : T; if (s.p === goal && s.own === T) continue; s.p = clamp(s.p + goal * step * (n[T] > 1 ? 1.5 : 1), -1, 1);
      if (s.own === other(T) && s.p * goal >= 0) { s.own = 2; this.emit('shrine', { s, team: 2, from: other(T), by: T }); } if (s.p === goal && s.own !== T) { s.own = T; s.cap = 2; this.emit('shrine', { s, team: T, from: 2, by: T }); }
    }
    this.held[0] = this.held[1] = 0; for (const s of this.shrines) if (s.own < 2) this.held[s.own]++;
  }

  /* ---------- the arena boss: asleep, then neutral in its pit, then marching with whoever beat it ---------- */
  tickBoss(u, dt) {
    const K = TUNE.boss, B = MAP.boss, wild = u.team === 2; u.moving = u.mv = 0; for (let i = 0; i < 3; i++) u.cd[i] -= dt;
    if (u.sleep) { if (this.t < (u.wakeT ?? K.wake)) return; u.sleep = false; u.act = { n: 'roar', t: 0, d: 1.6 }; this.emit('bosswake', { u }); return; }
    if (!wild && (u.life -= dt) <= 0) { u.hp -= u.max * .06 * dt; if (u.hp <= 0) return this.kill(u, null); }
    if (u.dash) { const h = u.dash; h.t += dt; u.x += h.sx * h.spd * dt; u.z += h.sz * h.spd * dt; if (h.h) u.y = Math.sin(Math.PI * clamp(h.t / h.dur, 0, 1)) * h.h; if (h.t >= h.dur) { u.dash = null; u.y = 0; } return; }
    if (u.act) return; const home = hyp(u.x - u.hx, u.z - u.hz), move = (x, z, T) => { steer(u.x, u.z, x, z, .85); go(T); }, go = (T) => { this.avoid(u, T); const s = this.speed(u); u.x += NAV.x * s * dt; u.z += NAV.z * s * dt; u.moving = u.mv = s; u.dir += angDiff(Math.atan2(NAV.x, NAV.z), u.dir) * Math.min(1, dt * 5); if ((u.still = (u.still || 0) + dt) > 1.2) { if (hyp(u.x - (u.nx0 ?? 99), u.z - (u.nz0 ?? 99)) < .6) u.slim = this.t + 2; u.still = 0; u.nx0 = u.x; u.nz0 = u.z; } }; // wedged: breathe in and squeeze through
    if ((u.rt = (u.rt || 0) - dt) <= 0 || u.tgt && u.tgt.dead) {
      u.rt = .3; let b = null, bs = 1e9; const angry = this.t - u.agT < 4; for (const e of this.units) { if (e.dead || e.team === u.team || e.kind === 'boss' || this.unseen(e) || e.st.inv > .5) continue; const d = dist(u, e) - e.r, str = e.kind === 'tower' || e.kind === 'core'; if (wild) { if (e.kind !== 'hero' && e.kind !== 'pet' || hyp(e.x - u.hx, e.z - u.hz) > B.r + 2 || d > (angry ? 99 : 6)) continue; } else if (d > (str ? 5 : 6.5) || !this.attackable(e)) continue; const s = d + (e.kind === 'hero' ? 0 : str ? 1 : 2); if (s < bs && (d < 3 || clearLine(u.x, u.z, e.x, e.z, .2))) { bs = s; b = e; } } u.tgt = b;
    }
    const T = u.tgt; if (!T) { if (!wild) { this.march(u); go(); } else { if (this.t - u.agT > 5 && u.hp < u.max) u.hp = Math.min(u.max, u.hp + u.max * .05 * dt); if (home > .8) move(u.hx, u.hz); } return; }
    const d = dist(u, T) - T.r - u.r, str = T.kind === 'tower' || T.kind === 'core', far = { rain: 11, cone: 7, line: 9, fan: 8, rings: 6, leap: 10, charge: 10 }[B.special.kind]; u.dir += angDiff(Math.atan2(T.x - u.x, T.z - u.z), u.dir) * Math.min(1, dt * 6);
    if (!str && u.cd[2] <= 0 && d < far) this.bossAct(u, 'special', T); else if (u.cd[1] <= 0 && d < 2.6) this.bossAct(u, 'slam', T); else if (u.cd[0] <= 0 && d < 2.2) this.bossAct(u, 'atk', T); else if (d > 1.6) { if (wild && home > B.r - 1.5 && hyp(T.x - u.hx, T.z - u.hz) > home) return; move(T.x, T.z, T); }
  }
  /* every blow is shown on the ground first ('tele'), lands halfway through the move ('bosshit') and can be walked out of */
  bossAct(u, n, T) {
    const K = TUNE.boss, X = MAP.boss.special, d = u.dir = Math.atan2(T.x - u.x, T.z - u.z), t = { atk: 1.1, slam: 1.9, special: 2.4 }[n], solo = this.o.mode === 1, base = (K.dmg + K.dmgT * this.t) * (solo ? .8 : 1) * (u.team === 2 ? 1.2 : 1); u.act = { n, t: 0, d: t }; u.cd[0] = t + .35; if (n !== 'atk') u.cd[n === 'slam' ? 1 : 2] = n === 'slam' ? 7 : 9.5; this.emit('bossact', { u, n, kind: n === 'special' ? X.kind : n, d });
    const warn = (w, k, o) => { w = Object.assign({ x: u.x, z: u.z, d, r: 0, r0: 0, half: 0, len: 0, w: 0, t: t / 2, team: u.team, look: n === 'special' ? X.look : 'blow', n }, w); w.dur = w.t; w.fire = () => { if (u.dead || u.team !== w.team) return; this.emit('bosshit', Object.assign({ u }, w)); for (const e of this.units) { if (e.dead || e.sleep || e.team === u.team || e.dash && e.dash.h > 2 || !this.inWarn(w, e, e.r * .5)) continue; const str = e.kind === 'tower' || e.kind === 'core'; this.hit(u, e, Object.assign({ dmg: base * k * (str ? K.siege * (solo ? .75 : 1) : e.kind === 'minion' ? 1.5 : 1), big: 1, look: w.look }, o)); } }; this.warn.push(w); this.emit('tele', { w, u }); };
    if (n === 'atk') warn({ shape: 'cone', r: 4.6, half: .8 }, 1); else if (n === 'slam') warn({ shape: 'circle', r: 5.4 }, 1.6, { air: .45 });
    else if (X.kind === 'rain') { const H = this.units.filter(e => e.kind === 'hero' && !e.dead && e.team !== u.team && dist(e, u) < 13); for (let i = 0; i < X.n; i++) { const e = H[i % (H.length || 1)] || T, s = i < H.length ? .4 : 3.4, p = { x: e.x + (this.rnd() - .5) * 2 * s, z: e.z + (this.rnd() - .5) * 2 * s }; pushIn(p, .3); warn({ shape: 'circle', x: p.x, z: p.z, r: X.r, t: 1.2 + i * .14 }, 1.15, X.o); } }
    else if (X.kind === 'cone') warn({ shape: 'cone', r: X.len, half: X.half }, 1.45, X.o);
    else if (X.kind === 'line') warn({ shape: 'line', len: X.len, w: X.w }, 1.5, X.o);
    else if (X.kind === 'fan') for (let i = 0; i < X.n; i++) warn({ shape: 'line', len: X.len, w: X.w, d: d + (i - (X.n - 1) / 2) * X.spread }, 1.35, X.o);
    else if (X.kind === 'rings') { warn({ shape: 'circle', r: X.r[0] }, 1.35, X.o); warn({ shape: 'ring', r0: X.r[0], r: X.r[1], t: 1.95 }, 1.35, X.o); }
    else if (X.kind === 'leap') { const l = Math.min(10, dist(u, T)); warn({ shape: 'circle', x: u.x + Math.sin(d) * l, z: u.z + Math.cos(d) * l, r: X.r }, 1.55, X.o); this.after(.75, () => { if (!u.dead && l > 1.5) this.dash(u, d, l, l / .45, { h: 3 }); }); }
    else if (X.kind === 'charge') { let l = X.len; while (l > 3 && !clearLine(u.x, u.z, u.x + Math.sin(d) * l, u.z + Math.cos(d) * l, .6)) l -= 1; warn({ shape: 'line', len: l, w: X.w }, 1.5, X.o); this.after(1.1, () => { if (!u.dead) this.dash(u, d, l - 1, (l - 1) / .4); }); }
  }
  /* beaten: it kneels to whoever landed the last blow and joins their push */
  tame(u, S) {
    const team = S && S.team < 2 ? S.team : u.byT ?? 0, K = TUNE.boss; u.team = team; u.hp = u.max * K.tamed; u.life = K.life; u.dots = []; u.rotN = 0; u.st = newSt({ inv: 1.8 }); u.tgt = null; u.pi = null; u.dash = null; u.y = 0; u.act = { n: 'roar', t: 0, d: 1.8 }; u.cd = [2, 5, 8]; this.warn = this.warn.filter(w => w.team !== 2);
    for (const h of this.units) if (h.kind === 'hero' && h.team === team) this.xp(h, 80); this.emit('bosstame', { u, team, by: S });
    if (this.o.practice) this.after(6, () => { u.team = 2; u.hp = u.max; u.tgt = null; u.act = null; });
  }
  tickTower(u, dt) {
    const R = this.storm ? 6.8 : 9.5; if (u.atkCd > 0) return; if (!this.attackable(u)) return; const near = this.foes(u, e => dist(u, e) < R + e.r && e.kind !== 'tower' && e.team < 2 && !this.unseen(e)); if (!near.length) { u.tgt = null; u.heat = 0; return; }
    let T = near.find(e => e.kind === 'hero' && e.agg && this.t - e.agg < 1.2) || (u.tgt && near.includes(u.tgt) ? u.tgt : null) || near.filter(e => e.kind !== 'hero').sort((a, b) => dist(a, u) - dist(b, u))[0] || near[0];
    if (T !== u.tgt) u.heat = 0; u.tgt = T; u.atkCd = 1.05; const dmg = (T.kind === 'hero' ? 72 + this.t * .3 : 105 + this.t * .6) * (1 + (T.kind === 'hero' ? u.heat * .3 : 0)); u.heat = Math.min(4, u.heat + 1);
    this.proj({ src: u, team: u.team, x: u.x, z: u.z, y: u.kind === 'core' ? 6 : 4.4, dir: Math.atan2(T.x - u.x, T.z - u.z), spd: 17, range: 30, look: 'tower', home: T, sure: 1, r: .4, o: { dmg, look: 'tower' } }); this.emit('towershot', { u: u.id, to: T.id });
  }
  tickProj(dt) {
    for (const p of this.projs) {
      if (p.home && !p.home.dead) { const w = Math.atan2(p.home.x - p.x, p.home.z - p.z); if (p.sure || p.basic) p.dir = w; else p.dir += clamp(angDiff(w, p.dir), -(p.turn || 5) * dt, (p.turn || 5) * dt); const D = dist(p, p.home); p.y = lerp(p.y, 1.1, Math.min(1, p.spd * dt / Math.max(.5, D))); }
      const s = p.spd * dt, x0 = p.x, z0 = p.z; p.x += Math.sin(p.dir) * s; p.z += Math.cos(p.dir) * s; p.trav += s; if (this.walls.length && this.sendBack(p, x0, z0)) continue;
      for (const e of this.units) {
        if (e.dead || e.sleep || e.team === p.team || p.hit.has(e.id) || (e.st.hide > 0 && !p.pierce)) continue; if (p.sure && e !== p.home) continue; if (p.basic && p.home && !p.home.dead && e !== p.home) continue; if (dist(p, e) > p.r + e.r) continue; if (p.cap) { const n = p.cap.get(e.id) || 0; if (n >= p.most) { p.hit.add(e.id); continue; } p.cap.set(e.id, n + 1); }
        p.hit.add(e.id); this.hit(p.src, e, p.o); if (p.splash) { this.circle(p.src, p.x, p.z, p.splash, { dmg: p.o.dmg * .7, slow: .3, slowT: 1.3, look: 'water' }); this.emit('fx', { n: 'splash', x: p.x, z: p.z, r: p.splash }); } if (!p.pierce) { p.dead = true; break; }
      }
      if (p.aid) for (const e of this.friends(p.src, 99)) if (!p.hit.has(e.id) && dist(p, e) < p.r + p.aidR) { p.hit.add(e.id); p.aid(e); }
      if (p.trav > p.range || (p.home && p.home.dead && p.sure)) p.dead = true; if (p.cover && !p.dead && tallAt(p.x, p.z)) { p.dead = true; this.emit('block', { x: p.x, z: p.z, look: p.look }); }
    } this.projs = this.projs.filter(p => { if (p.dead) this.emit('projend', { p }); return !p.dead; });
  }
  tickZones(dt) { for (const z of this.zones) { z.t += dt; z.tk -= dt; if (z.follow) { z.x = z.follow.x; z.z = z.follow.z; if (z.orbit) { const w = z.t * z.spin; z.x += Math.sin(w) * z.orbit; z.z += Math.cos(w) * z.orbit; } if (z.follow.dead) z.t = 99; } if (z.t < z.dur && z.tk <= 0) { z.tk = z.tick; if (z.beat) this.emit('fx', { n: z.beat, x: z.x, z: z.z, r: z.r, d: 0, team: z.team }); this.circle(z.src, z.x, z.z, z.r, z.o, z.wet && (e => this.t >= e.wetT && (e.wetT = this.t + .35))); if (z.aid) for (const e of this.units) if (e.kind === 'hero' && e.team === z.team && !e.dead && hyp(e.x - z.x, e.z - z.z) < z.r + z.aidR) z.aid(e); } if (z.t >= z.dur) { z.dead = true; if (z.t < 90 && z.end) z.end(z); } } this.zones = this.zones.filter(z => !z.dead); }

  /* ============================================================ moving about */
  /* after a few seconds without a fight a hero's cloud comes and carries them, nearly twice as fast */
  cloud(u, dt) {
    const c = u.cmd, was = u.ride, calm = this.t - Math.max(u.dmgT, u.actT) > TUNE.ride.after && (hyp(c.mx, c.mz) > .3 ? !(u.still = 0) : was > 0 && (u.still += dt) < 1.2) && !u.casting && !u.dash && !(u.st.stun > 0) && !(u.st.root > 0) && !(u.st.guise > 0) && !u.dummy; u.ride = clamp(was + (calm ? dt * 2 : -dt * 7), 0, 1);
    if (u.ride > 0 !== was > 0) this.emit('cloud', { u: u.id, on: u.ride > 0 }); if (u.ride > 0 && !u.dash && !(u.st.air > 0)) u.y = .5 * smooth(u.ride);
  }
  /* a computer player keeps heading for its goal between decisions */
  walk(u, dt) {
    const A = u.ai, c = u.cmd; if (A.un > 0) { A.un -= dt; c.mx = A.ux; c.mz = A.uz; return; } if (!A.go) return; if ((this.n + u.id) % 6 === 0) this.head(u);
    if ((A.sT = (A.sT || 0) + dt) > 1) { A.sT = 0; const m = hyp(u.x - (A.sx ?? 99), u.z - (A.sz ?? 99)); A.sx = u.x; A.sz = u.z; if (A.go && A.on && m < .5 && !(u.st.stun > 0) && !(u.st.root > 0) && !u.casting && u.atkSlow <= 0) { this.snags = (this.snags || 0) + 1; if (this.snagLog) this.snagLog.push([u.hid, u.x, u.z, A.gx, A.gz, A.job && (A.job === 'boss' ? 'boss' : 'shrine') || A.mode]); const a = this.rnd() * TAU; A.un = .4; A.ux = Math.sin(a); A.uz = Math.cos(a); } A.on = A.go; }
  }
  head(u) {
    const A = u.ai, c = u.cmd, d = hyp(A.gx - u.x, A.gz - u.z); if (d <= A.stop) { c.mx = c.mz = 0; A.on = false; return; }
    steer(u.x, u.z, A.gx, A.gz); this.avoid(u); c.mx = NAV.x; c.mz = NAV.z;
  }

  /* ============================================================ CPU players */
  /* twice a second each side shares out its errands: who takes a shrine, who goes for the boss */
  plan(dt) {
    if (this.o.practice || (this.planT -= dt) > 0) return; this.planT = .5; const B = this.boss, solo = this.o.mode === 1, up = !B.sleep && !B.dead && B.team === 2, near = (h, o, r) => hyp(h.x - o.x, h.z - o.z) < r; if (up && !this.bossAt) this.bossAt = [this.t + 4 + this.rnd() * 14, this.t + 4 + this.rnd() * 14];
    for (const team of [0, 1]) {
      const L = this.units.filter(h => h.kind === 'hero' && h.team === team && !h.dead), E = this.units.filter(h => h.kind === 'hero' && h.team !== team && !h.dead), free = L.filter(h => (!h.isPlayer || this.o.auto) && h.ai.mode !== 'flee'), was = new Map(); for (const h of L) { was.set(h, h.ai.job); h.ai.job = null; } if (!free.length) continue;
      if (up) {
        const fit = free.filter(h => h.hp > h.max * (was.get(h) === 'boss' ? .4 : .6)), P = this.player, called = !this.o.auto && team === 0 && P.team === 0 && !P.dead && B.byT === 0 && this.t - B.agT < 3 && near(P, B, 13), on = L.some(h => was.get(h) === 'boss' && near(h, B, 13)), rivals = E.filter(h => near(h, B, 14)).length;
        const go = called || (solo ? fit.length && (!E.length || on || this.t > this.bossAt[team] && !E.some(h => fit.some(q => near(h, q, 12)))) : fit.length >= 2 && (fit.length > E.length || on && fit.length >= rivals || B.hp < B.max * .5 && fit.length >= E.length || this.t > this.bossAt[team]));
        if (go) { fit.sort((a, b) => walkLen(a.x, a.z, B.x, B.z) - walkLen(b.x, b.z, B.x, B.z)).slice(0, rivals > 1 ? 3 : 2).forEach(h => { h.ai.job = 'boss'; }); } else if (on) this.bossAt[team] = this.t + 14;
      }
      if (this.t > TUNE.shrine.open - 5) {
        const lead = L.find(h => h.you) || L.find(h => !h.D.sup); let left = solo ? 1 : E.length < L.length ? 2 : 1; for (const s of this.shrines.slice().sort((a, b) => (b.own === other(team)) - (a.own === other(team)))) {
          if (!left || s.own === team && !s.contest && s.cap !== other(team)) continue; const foes = E.filter(h => near(h, s, 11)).length; let b = null, bs = 1e9;
          for (const h of free) { if (h.ai.job || h.hp < h.max * .5) continue; const w = walkLen(h.x, h.z, s.x, s.z), same = was.get(h) === s; if (h.D.sup && !solo && !h.you && w > 12 && lead && lead !== h && !near(lead, s, 16)) continue; if (w > (this.t > TUNE.surgeAt + 40 ? 16 : same ? 60 : solo ? 38 : 46) || foes && !same && !L.some(q => q !== h && near(q, s, 14)) && h.hp < h.max * .8) continue; if (solo && !same && E.some(q => near(q, h, 13))) continue; const v = w - (same ? 12 : 0); if (v < bs) { bs = v; b = h; } }
          if (b) { b.ai.job = s; left--; }
        }
      }
    }
  }
  think(u, dt) {
    if (u.dummy) { const c = u.cmd, dx = u.dummy.x - u.x, dz = u.dummy.z - u.z, l = hyp(dx, dz); c.atk = false; c.cast = -1; c.mx = l > .4 ? dx / l : 0; c.mz = l > .4 ? dz / l : 0; if (l <= .4) u.dir = u.dummy.dir; return; }
    const A = u.ai, c = u.cmd, S = u.skill; A.t -= dt; if (A.t > 0) return; A.t = S.think * (.7 + this.rnd() * .6); A.n = (A.n || 0) + 1; A.go = 0;
    const D = u.D, hpf = u.hp / u.max, ranged = D.range > 5; c.atk = false; c.cast = -1; c.mx = c.mz = 0; c.free = true;
    const seen = e => !this.unseen(e), H = this.foes(u, e => e.kind === 'hero' && dist(u, e) < 15 && seen(e)), M = this.foes(u, e => (e.kind === 'minion' || e.kind === 'pet' || e.kind === 'boss' && e.team < 2) && dist(u, e) < 12), allies = this.units.filter(a => a.kind === 'hero' && a.team === u.team && !a.dead && a !== u && dist(a, u) < 13), B = this.boss;
    const strength = h => (h.hp / h.max + .25) * (1 + .1 * h.lvl), beast = t => B.team === t && !B.dead && dist(B, u) < 10 ? .9 : 0, mine = strength(u) + allies.reduce((s, a) => s + strength(a), 0) + beast(u.team), theirs = H.reduce((s, a) => s + strength(a), 0) + beast(other(u.team));
    const tower = this.structs.find(e => e.team !== u.team && !e.dead && this.attackable(e)), myWave = this.units.filter(m => (m.kind === 'minion' || m.kind === 'boss') && m.team === u.team && !m.dead), late = this.t > TUNE.surgeAt + 35;
    const base = u.team ? MapKit.flip(MAP, MAP.spawn) : MAP.spawn, toBase = navField(navCell(base[0], base[1])), depth = (x, z) => toBase[navCell(x, z)] / 10; // how far from home, on foot
    const way = e => { const d = dist(u, e); return d < 4 || clearLine(u.x, u.z, e.x, e.z, .4) ? d : walkLen(u.x, u.z, e.x, e.z); };
    const goto = (x, z, stop = .6) => { A.go = 1; A.gx = x; A.gz = z; A.stop = stop; if (MAP.pads && !(u.padT > 0)) { const l = walkLen(u.x, u.z, x, z); if (l > 16) { let bs = l - 5; for (const p of MAP.pads) { const v = walkLen(u.x, u.z, p.x, p.z) + walkLen(p.to[0], p.to[1], x, z); if (v < bs) { bs = v; A.gx = p.x; A.gz = p.z; A.stop = .1; } } } } this.head(u); };
    const back = () => goto(base[0], base[1], 3), nudge = (dx, dz) => { const a = Math.atan2(dx, dz); for (const q of [0, .8, -.8, 1.6, -1.6, 2.6, -2.6]) if (q === 2.6 || walkDist(u.x + Math.sin(a + q) * 2.2, u.z + Math.cos(a + q) * 2.2) < -.4) { c.mx = Math.sin(a + q); c.mz = Math.cos(a + q); return; } }; // a quick step that stays on solid ground
    const aimAt = (e, lead) => { let x = e.x, z = e.z; if (lead && e.moving && S.err < .3) { const t = dist(u, e) / lead; const mx = e.cmd ? e.cmd.mx : Math.sin(e.dir), mz = e.cmd ? e.cmd.mz : Math.cos(e.dir); x += mx * e.moving * t * .7; z += mz * e.moving * t * .7; } const er = (this.rnd() - .5) * 2 * S.err; const a = Math.atan2(x - u.x, z - u.z) + er; c.ax = Math.sin(a); c.az = Math.cos(a); c.ad = hyp(x - u.x, z - u.z); };
    // step out of dangerous ground
    for (const W of this.warn) if (W.team !== u.team && this.inWarn(W, u, .8) && this.rnd() < S.dodge + .45) {
      let dx = u.x - W.x || .3, dz = u.z - W.z || .3; if (W.shape === 'line') { const s = dx * Math.cos(W.d) - dz * Math.sin(W.d) >= 0 ? 1 : -1; dx = Math.cos(W.d) * s; dz = -Math.sin(W.d) * s; } else if (W.shape === 'cone') { const s = angDiff(Math.atan2(dx, dz), W.d) >= 0 ? 1 : -1; dx = Math.sin(W.d + s * 1.9); dz = Math.cos(W.d + s * 1.9); } else if (W.shape === 'ring' && hyp(dx, dz) < (W.r + W.r0) / 2 && !this.warn.some(q => q.shape === 'circle' && q.x === W.x && q.t < W.t && q.t > 0)) { dx = -dx; dz = -dz; }
      nudge(dx, dz); if (W.t < .5 && u.dodgeCd <= 0 && this.rnd() < S.dodge) c.dodge = true; return; }
    for (const Z of this.zones) if (Z.team !== u.team && hyp(u.x - Z.x, u.z - Z.z) < Z.r + .8 && this.rnd() < S.dodge + .2) { nudge(u.x - Z.x || .3, u.z - Z.z || .3); if (this.rnd() < S.dodge * .3 && Z.look !== 'skulls') c.dodge = true; if (hpf < .9) return; }
    for (const p of this.projs) if (p.team !== u.team && p.pierce && dist(p, u) < 7 && Math.abs(angDiff(Math.atan2(u.x - p.x, u.z - p.z), p.dir)) < .5 && this.rnd() < S.dodge * .5) { const X = Math.cos(p.dir), Z = -Math.sin(p.dir), s = (u.x - p.x) * X + (u.z - p.z) * Z >= 0 ? 1 : -1; nudge(X * s, Z * s); if (p.o.big && u.dodgeCd <= 0) c.dodge = true; return; }
    const near = H.slice().sort((a, b) => dist(a, u) - dist(b, u))[0];
    for (const w of this.webs) if (w.up && !c.atk && hyp(u.x - w.x, u.z - w.z) < w.r + .4) { c.atk = true; break; } // cut yourself free
    for (const k of this.kegs) if (k.up) { const d = hyp(u.x - k.x, u.z - k.z); if (k.fuse > 0 && k.team !== u.team && d < 4.4 && this.rnd() < S.dodge + .4) { nudge(u.x - k.x || .3, u.z - k.z || .3); return; } if (!k.fuse && d < 5 && this.rnd() < S.cast * .8 && H.some(e => hyp(e.x - k.x, e.z - k.z) < 3.2) && clearLine(u.x, u.z, k.x, k.z, .3)) { if (d < 2.3) { c.atk = true; c.ax = (k.x - u.x) / (d || 1); c.az = (k.z - u.z) / (d || 1); } else goto(k.x, k.z, 1.8); return; } }
    for (const q of this.souls) if (hyp(q.x - u.x, q.z - u.z) < 9 && (!near || dist(near, u) > 4 || hpf > .5) && this.rnd() < S.cast + .25 && way(q) < 14) { goto(q.x, q.z, .2); return; }
    // retreat
    if (A.mode === 'flee' && (hpf > .72 || (hpf > .5 && !near && this.t - u.dmgT > 6))) A.mode = 'push';
    if (A.mode !== 'flee' && (hpf < (S.flee || (late ? .2 : .27)) || (theirs > mine * 1.75 && hpf < .55 && H.length))) A.mode = 'flee';
    if (A.mode === 'flee') {
      const deep = depth(u.x, u.z), P = this.peaches.find(p => p.up && hyp(p.x - u.x, p.z - u.z) < 14 && (!near || hyp(p.x - near.x, p.z - near.z) > 6) && way(p) < 20), hide = MAP.brush && S.dodge > .04 && MAP.brush.find(b => hyp(b.x - u.x, b.z - u.z) < 11 && depth(b.x, b.z) < deep + 3 && way(b) < 15); if (P) goto(P.x, P.z, .2); else if (hide) goto(hide.x, hide.z, .4); else back();
      if (near && dist(near, u) < 8) { D.ab.forEach((a, i) => { if (c.cast < 0 && !this.canCast(u, i) && this.rnd() < S.cast) { if (a.ai === 'heal') c.cast = i; else if (a.aim === 'dash' || a.ai === 'flee') { c.ax = c.mx; c.az = c.mz; c.ad = a.range; if (c.mx || c.mz) c.cast = i; } else if ((a.ai === 'zone' || a.ai === 'pull' || a.ai === 'near' || a.ai === 'dmg') && dist(near, u) < a.range) { aimAt(near); c.cast = i; } } }); if (u.dodgeCd <= 0 && dist(near, u) < 4 && this.rnd() < S.dodge) c.dodge = true; }
      return;
    }
    if (hpf < .6) { const h = D.ab.findIndex(a => a.ai === 'heal'); if (h >= 0 && !this.canCast(u, h)) { c.cast = h; } }
    const P = this.peaches.find(p => p.up && hyp(p.x - u.x, p.z - u.z) < 15); if (P && (hpf < .75 || this.o.mode === 1 || !allies.some(a => dist(a, P) < dist(u, P))) && (!near || dist(near, u) > 7) && way(P) < 22) { goto(P.x, P.z, .2); return; }
    // tower safety
    const waveAt = tower ? myWave.filter(m => dist(m, tower) < 10.5).length : 0, inT = tower && dist(u, tower) < 11.3, dive = late || (tower && tower.hp < tower.max * .12);
    if (inT && !waveAt && !dive && A.job !== 'boss') { back(); if (near && dist(near, u) < D.range + 1) { c.tid = near.id; c.atk = true; aimAt(near); } return; }
    if (inT && tower.tgt === u && tower.heat > 2 && hpf < .6) { back(); return; }
    // choose a target
    let T = null, bs = 1e9; for (const e of H) { const d = dist(u, e); if (tower && !waveAt && !dive && dist(e, tower) < 9) continue; const s = d * .8 + e.hp / e.max * 9 + (e.D.role === 'Tank' ? 3 : 0) - (e.hp < this.atkd(u) * 3 ? 6 : 0) + (e.you ? S.focus || 0 : 0) - (D.sup && allies.some(a => a.hp < a.max * .55 && dist(a, e) < 5) ? 4 : 0); if (d < D.range + 8 && s < bs && way(e) < d + (A.job ? 3 : 9)) { bs = s; T = e; } }
    const brave = mine >= theirs * .8 || hpf > .75 || late;
    // errands: the boss, or a shrine. A rival who stands in the way comes first
    if (A.job === 'boss' && !(T && brave && dist(u, T) < D.range + 3)) {
      const d = dist(u, B) - B.r + .6; if (d < 12) this.tryCast(u, B, [B], M, S, aimAt); if (d > D.range * (ranged ? .85 : .7)) goto(B.x, B.z); else if (ranged && d < 4) nudge(u.x - B.x, u.z - B.z); if (d < D.range + (D.lunge || 0) && (!ranged || sees(u.x, u.z, B.x, B.z))) { c.atk = true; c.tid = B.id; if (c.cast < 0) aimAt(B); } return;
    }
    if (A.job && A.job !== 'boss' && !(T && brave && dist(u, T) < D.range + 5)) { const s = A.job, m = M.find(e => dist(u, e) < D.range + e.r); goto(s.x, s.z, s.r * .4); if (m) { c.atk = true; c.tid = m.id; aimAt(m); } return; }
    if (T && brave) {
      const d = dist(u, T), open = !ranged || sees(u.x, u.z, T.x, T.z); this.tryCast(u, T, H, M, S, aimAt); const want = ranged ? D.range * .85 : D.range * .7; if (d > want || !open) goto(T.x, T.z); else if (ranged && d < D.range * (this.o.mode === 3 ? .5 : .62)) { steer(u.x, u.z, base[0], base[1]); nudge((u.x - T.x) / (d || 1) + NAV.x * .5, (u.z - T.z) / (d || 1) + NAV.z * .5); } else if (this.rnd() < .5) { const s = (u.id + A.n >> 2) % 2 ? 1 : -1; nudge((T.z - u.z) * s, -(T.x - u.x) * s); c.mx *= .6; c.mz *= .6; }
      if (open && d < D.range + T.r + (D.lunge || 0)) { c.atk = true; c.tid = T.id; if (c.cast < 0) aimAt(T); } return;
    }
    if (tower && inT && waveAt && (M.length < 3 || late)) { const d = dist(u, tower) - tower.r; if (d > D.range * .8) goto(tower.x + (u.slot - 1) * 1.5, tower.z); if (d < D.range + 1) { c.atk = true; c.tid = tower.id; aimAt(tower); if (this.rnd() < .15 * S.cast) { const k = D.ab.findIndex((a, i) => i < 3 && a.ai === 'dmg' && !this.canCast(u, i)); if (k >= 0) c.cast = k; const s = D.ab.findIndex(a => a.ai === 'summon' || a.ai === 'raise' && u.res >= 58); if (s >= 0 && !this.canCast(u, s)) c.cast = s; } } return; }
    if (M.length) {
      const m = M.sort((a, b) => dist(u, a) + a.hp / a.max * 2 - dist(u, b) - b.hp / b.max * 2).find(m => way(m) < 16); if (m) { const d = dist(u, m); if (d > D.range * .8 + m.r || ranged && !sees(u.x, u.z, m.x, m.z)) goto(m.x, m.z); if (d < D.range + m.r + (D.lunge || 0)) { c.atk = true; c.tid = m.id; aimAt(m); }
      if ((M.length >= 3 || m.kind === 'boss') && this.rnd() < S.cast * (D.res === 'spirit' ? .5 : .22)) { const k = D.ab.findIndex((a, i) => i < 3 && ['dmg', 'pull', 'zone', 'near'].includes(a.ai) && !this.canCast(u, i) && d < a.range && (D.res === 'spirit' ? u.res > 55 : u.res > 60)); if (k >= 0) { aimAt(m); c.cast = k; } } return; }
    }
    // walk up with the wave: a step behind the soldier who has got furthest, or in front of our own first guardian
    const s = u.team ? -1 : 1, mineT = this.structs.find(e => e.team === u.team && !e.dead); let fm = null, fs = 1e9; for (const m of myWave) { if (m.pi == null) continue; const L = MAP.lanes[m.lane], v = (u.team ? m.pi : L.length - 1 - m.pi) * 1.5 + dist(u, m) * .4; if (v < fs) { fs = v; fm = m; } }
    const L = MAP.lanes[fm ? fm.lane : 0], i0 = mineT ? mineT.at.i + 3 * s : L.length >> 1; let i = fm ? fm.pi - s * (ranged ? 2 : 1) : i0; if ((i - i0) * s < 0) i = i0; const p = L[clamp(i, 0, L.length - 1)], q = (u.slot - 1) * 2.8 + (this.o.mode === 1 ? 1.5 : 0); goto(p[0] + p[2] * q, p[1] + p[3] * q, 1.2);
  }
  /* a tap with no aim: T is the foe it would go to. Returns the hurt friend it should go to instead, or null when T is right, also because the friend is close enough to that line or spot anyway */
  helpAim(u, i, T) {
    const a = u.D.ab[i], K = a.aid; if (!K || a.aim === 'self' || K.k === 'haste') return null; const reach = (a.radius || a.width / 2) + K.r - .4; let b = null, bs = T ? .6 : .93;
    for (const e of this.friends(u, a.range + 1)) { const f = e.hp / e.max; if (f >= bs || K.k === 'shield' && e.sh > 0) continue; if (T) { const dx = T.x - u.x, dz = T.z - u.z, l = hyp(dx, dz) || 1, ex = e.x - u.x, ez = e.z - u.z, along = (ex * dx + ez * dz) / l; if (a.aim === 'spot' ? dist(e, T) < reach : along > -reach && Math.abs(ex * dz - ez * dx) / l < reach) continue; } b = e; bs = f; } return b;
  }
  /* computer players look after friends: heal and shield whoever needs it, get chasers off them, and stay near enough to do so.
     It runs right after think() and may change its mind about which ability to use and where to walk */
  lookAfter(u) {
    const A = u.ai, S = u.skill, c = u.cmd, D = u.D; if (A.n === A.seen || u.dummy || this.o.mode === 1) return; A.seen = A.n; const F = this.friends(u, 15), can = i => !this.canCast(u, i), foes = this.units.filter(e => e.kind === 'hero' && e.team !== u.team && !e.dead && !this.unseen(e) && dist(e, u) < 17);
    const need = e => (1 - e.hp / e.max) * (e.you ? 1.25 : 1) + (this.t - e.dmgT < 2 ? .12 : 0), on = e => foes.filter(q => dist(q, e) < 7).sort((a, b) => dist(a, e) - dist(b, e))[0];
    const go = (i, x, z) => { const a = Math.atan2(x - u.x, z - u.z) + (this.rnd() - .5) * S.err; c.cast = i; c.ax = Math.sin(a); c.az = Math.cos(a); c.ad = hyp(x - u.x, z - u.z); return true; };
    const help = () => { const E = F.filter(e => e.hp < e.max * .98 || e.st.slow > .4).sort((a, b) => need(b) - need(a)), w = E[0];
      if (w) { const far = dist(u, w), q = on(w), N = need(w);
        if (u.hid === 'tang' && can(2) && far < (D.ab[2].alt ? 4.6 : D.ab[2].range) && (N > .3 || w.st.slow > .5 && q)) return go(2, w.x, w.z);
        if (u.hid === 'dragon' && can(1) && far < (D.ab[1].alt ? 4 : D.ab[1].range + 1.5) && N > .32) { const l = q ? Math.min(2.2, dist(q, w)) / (dist(q, w) || 1) : 0; return go(1, w.x + (q ? (q.x - w.x) * l : 0), w.z + (q ? (q.z - w.z) * l : 0)); } // over the friend, and over the foe on them
        if (u.hid === 'bajie' && can(1) && far < 6.5 && N > .42 && u.hp < u.max * .97) return go(1, w.x, w.z);
        if (N > .45 && q && dist(q, w) < 5.5) { const d = dist(u, q), i = ({ dragon: [0], sha: [1], bone: [1, 0], fan: [0, 1], tang: [1], bull: [1] }[u.hid] || []).find(i => can(i) && d < (D.ab[i].radius && D.ab[i].aim === 'self' ? D.ab[i].radius : D.ab[i].range) - .3); if (i != null) return go(i, q.x, q.z); } // slow or throw back whoever is chasing them
      }
      if (u.hid === 'sha' && !D.ab[0].alt && can(0)) { const e = F.find(e => !(e.ward > 0) && dist(e, u) < 9 && on(e) && e.hp < e.max * .9); if (e) return go(0, e.x, e.z); }
      if (u.hid === 'sha' && can(2) && u.hp > u.max * .3 && !(u.st.root > 0)) { const e = F.filter(e => e.sh <= 0 && dist(e, u) < (D.ab[2].alt ? 5 : 7.5) && on(e) && (e.hp < e.max * .85 || e.dash || dist(on(e), e) < 6)).sort((a, b) => need(b) - need(a))[0]; if (e && clearLine(u.x, u.z, e.x, e.z, .3)) return go(2, e.x, e.z); } // a shield for whoever is about to be in the thick of it
    };
    if (F.length && !u.casting && !u.dash && this.rnd() < S.cast + .15) help();
    // walk with the friend who leads: the player, or the fighter nearest the enemy
    if (!D.sup || u.you || A.job || A.mode === 'flee' || c.dodge || A.un > 0) return; const L = this.units.filter(e => e.kind === 'hero' && e.team === u.team && e !== u && !e.dead && !e.D.sup), lead = L.find(e => e.you) || L.sort((a, b) => (a.z - b.z) * -fwd(u.team))[0];
    if (!lead || hyp(lead.x, lead.z + fwd(u.team) * MAP.core) < 16 || lead.ai.mode === 'flee' && !lead.isPlayer) return; const b = u.team ? MapKit.flip(MAP, MAP.spawn) : MAP.spawn, d = dist(u, lead); if (d < (c.atk ? 10 : 6) || d > 75 || foes.some(e => dist(e, u) < D.range + 2) && !(d > 12 && need(lead) > .4)) return;
    steer(lead.x, lead.z, b[0], b[1]); const k = D.range > 5 ? 4 : 2, p = { x: lead.x + NAV.x * k, z: lead.z + NAV.z * k }; pushIn(p, .6); if (this.structs.some(o => o.team !== u.team && !o.dead && this.attackable(o) && dist(o, p) < 11) && !this.units.some(m => m.kind === 'minion' && m.team === u.team && !m.dead && dist(m, p) < 7)) return; A.go = 1; A.gx = p.x; A.gz = p.z; A.stop = 1.5; this.head(u);
  }
  tryCast(u, T, H, M, S, aimAt) {
    if (u.cmd.cast >= 0 || this.rnd() > S.cast) return; const d = dist(u, T) - Math.max(0, T.r - .8), open = sees(u.x, u.z, T.x, T.z), c = u.cmd, safe = H.length <= 1 + this.units.filter(e => e.kind === 'hero' && e.team === u.team && !e.dead && e !== u && dist(e, T) < 10).length;
    for (const i of [3, 1, 0, 2]) {
      const a = u.D.ab[i]; if (this.canCast(u, i) || i < 2 && u.hid === 'tang' && u.res - a.cost < 40 && this.friends(u, 12, e => e.hp < e.max * .6).length || !open && i < 3 && a.aim === 'line' || a.ai === 'gap' && a.aim === 'dash' && !clearLine(u.x, u.z, T.x, T.z, .3)) continue; let ok = false;
      switch (a.ai) {
        case 'dmg': ok = d < a.range * .92; break; case 'zone': ok = d < a.range + 1; break; case 'near': ok = d < (a.reach || a.radius * .95); break; case 'pull': ok = d < a.radius && d > 1; break; case 'summon': ok = d < 8; break; case 'raise': ok = d < a.range + 1 && (u.res >= 58 || T.hp < T.max * .4); break; case 'ward': ok = d < 7 && (u.hp < u.max * .92 || H.length > 1); break; case 'wall': ok = d < 8 && d > 1.5; break;
        case 'gap': ok = safe && (d > u.D.range + 1 || u.D.res === 'spirit' && u.res > 60 || a.hit && T.kind === 'hero' && u.res > 45) && d < a.range + 2; break; /* hit = it lands a blow worth using up close too, not only to catch up */
        case 'flee': ok = d < 3.6 && u.hp < u.max * .7; if (a.hops && u.hp > u.max * .4 && (u.hopN > 0 ? d < 7 : safe && d < 6)) { const n = Math.atan2(T.x - u.x, T.z - u.z) + (d > 3 ? 0 : (u.id + this.n & 1 ? 1 : -1) * 1.9), q = { x: u.x + Math.sin(n) * a.range, z: u.z + Math.cos(n) * a.range }; if (walkDist(q.x, q.z) < 0) { c.ax = Math.sin(n); c.az = Math.cos(n); c.ad = a.range; c.cast = i; return; } } break; case 'heal': ok = u.hp < u.max * .55; break;
        case 'ultself': ok = d < 7 && T.hp > T.max * .25; break; case 'ultnear': ok = d < (a.reach || 6) && T.hp > T.max * .15; break; case 'ultline': ok = d < 10 && (H.length > 1 || T.hp < T.max * .75); break; case 'ultspot': ok = d < a.range && (H.length > 1 || T.hp < T.max * .75) && (u.hid !== 'bone' || a.alt || T.rotN > 2 || T.hp < T.max * .35); break;
      }
      if (ok) { aimAt(T, a.aim === 'line' ? 24 : a.aim === 'spot' ? 18 : 0); if (a.ai === 'flee') { c.ax *= -1; c.az *= -1; c.ad = a.range; } if (a.wall) c.ad = Math.max(2, d * .6); c.cast = i; return; }
    }
  }
}
if (typeof module !== "undefined") { eval(require('fs').readFileSync(__dirname + '/ways.js', 'utf8') + ';Object.assign(globalThis, { METER, meterAt });'); eval(require('fs').readFileSync(__dirname + '/arts.js', 'utf8') + ';Object.assign(globalThis, { ALTS, kitOf, SETS });'); Object.assign(globalThis, { defMap, arcPts }); for (const id of MAP_IDS) require("./maps/" + id + ".js"); module.exports = { Sim, HERO_IDS, HEROES, MAPS, TUNE, MapKit, setMap, walkDist, edgeDist, pathDist, zoneDist, holeDist, halfWidth, tallAt, mapOutline, walkLen, clearLine, sees }; }
