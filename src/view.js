/* ============================================================
   VIEW — the camera behind the hero's shoulder, what thins out in
   front of it, aiming through it, and the hands that steer it.
   ============================================================ */
const OPT = Object.assign({ cam: 'high', far: 1, look: 1, aim: 1, calm: null }, store.get('opt', {}));
if (!OPT.v) { OPT.v = 2; OPT.cam = 'high'; } // from 25 Dec on everyone starts with the high camera
const shoulder = () => OPT.cam === 'shoulder';
const MOTION = matchMedia('(prefers-reduced-motion:reduce)');
function setCalm() { CALM = OPT.calm ?? MOTION.matches; document.documentElement.classList.toggle('calm', CALM); }
setCalm(); MOTION.addEventListener?.('change', setCalm);
function setOpt(k, v) { OPT[k] = v; store.set('opt', OPT); if (k === 'calm') setCalm(); if (k === 'cam') { $('game').classList.toggle('over', !shoulder()); if (!shoulder()) letCursor(); if (sim) eyeHome(); } }

/* Anything solid between the lens and the hero thins out in a soft round window, and everything thins out right at the
   lens. It lives in Three's clipping chunk, so every built-in material has it, whoever made it. WF and WG are in fx.js. */
{
  const n = cam.near, f = cam.far, C = THREE.ShaderChunk, on = '#if !defined(DEPTH_PACKING)&&!defined(DISTANCE)&&!defined(WI_SOLID)\n';
  C.clipping_planes_pars_fragment += `\n${on}uniform vec4 wiF,wiG,wiH,wiR;\n#endif\n`;
  C.clipping_planes_fragment = `${on}{float wd=${(n * f).toFixed(4)}/(${f.toFixed(4)}-gl_FragCoord.z*${(f - n).toFixed(4)}),wa=smoothstep(.45,2.1,wd);
    if(wiF.w>0.&&wd<wiF.w){vec2 q=(gl_FragCoord.xy-wiF.xy)/wiF.z;float b=1.-smoothstep(.5,1.,length(q*vec2(1.15,.8)));b*=smoothstep(0.,.8,wiF.w-wd);
      vec2 r=(gl_FragCoord.xy/wiG.zw*2.-1.)*wiG.xy;float y=cameraPosition.y+dot(viewMatrix[1].xyz,vec3(r*wd,-wd));wa*=1.-.94*b*smoothstep(.25,.8,y);}
    #ifdef WI_SCN
    if(wiR.w>0.){vec3 v=vec3((gl_FragCoord.xy/wiG.zw*2.-1.)*wiG.xy*wd,-wd),d=vec3(dot(viewMatrix[0].xyz,v),dot(viewMatrix[1].xyz,v),dot(viewMatrix[2].xyz,v));float y=cameraPosition.y+d.y;if(y>2.){vec2 g=cameraPosition.xz+d.xz*cameraPosition.y/max(.01,-d.y);wa*=1.-wiR.w*smoothstep(2.1,3.2,y)*(1.-smoothstep(wiR.z*.66,wiR.z,min(distance(g,wiR.xy),distance(cameraPosition.xz+d.xz,wiR.xy)*1.2)));}}
    #endif
    #ifdef WI_BLD
    if(wiH.w>0.){vec3 v=vec3((gl_FragCoord.xy/wiG.zw*2.-1.)*wiG.xy*wd,-wd),p=cameraPosition+vec3(dot(viewMatrix[0].xyz,v),dot(viewMatrix[1].xyz,v),dot(viewMatrix[2].xyz,v));if(distance(p.xz,wiH.xy)<wiH.z)wa*=1.-wiH.w*(wiF.w>0.&&wd<wiF.w?1.:wiR.w>0.?smoothstep(.95,1.25,p.y):smoothstep(.2,.75,p.y));}
    #endif
    if(wa<.995&&wa<=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;}\n#endif\n` + C.clipping_planes_fragment;
  for (const k of ['basic', 'lambert', 'phong', 'toon', 'standard', 'physical', 'matcap']) Object.assign(THREE.ShaderLib[k].uniforms, { wiF: { value: WF }, wiG: { value: WG }, wiH: { value: WH }, wiR: { value: WR } });
}
/* after an arena loads: the ground and the far scenery never need the window, and phones draw them faster without it */
let viewN = 0; // pieces seen so far: some arenas add more during the first seconds
function viewMap() { mini.id = null; viewLate(); }
function viewLate() {
  viewN = world.G.children.length; const small = new Set(), big = new Set(), high = new Set(); world.G.traverse(o => { if (!o.isMesh || !o.geometry) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox(); const far = !o.isInstancedMesh && g.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z) > 30; for (const m of [].concat(o.material)) if (m && !m.isShaderMaterial) { (far ? big : small).add(m); if (!far || g.boundingBox.max.y > 4.5) high.add(m); } });
  for (const m of big) if (!small.has(m) && !m.userData.keep && !high.has(m)) (m.defines ||= {}).WI_SOLID = ''; // a material shared with near things keeps the window
  for (const m of high) if (!(m.defines && ('WI_SOLID' in m.defines || 'WI_SCN' in m.defines))) { (m.defines ||= {}).WI_SCN = ''; m.needsUpdate = true; } // scenery opens up round the hero under the high camera; fighters never do
}


/* which way to walk from a to b, round corners */
const headTo = (a, b) => { const w = steer(a.x, a.z, b.x, b.z); return Math.atan2(w.x, w.z); };

/* ---------- the eye ---------- */
const LENS = { wide: { fov: 54, d: 6.5, side: 1.2, up: .3, rise: .5 }, tall: { fov: 62, d: 7.6, side: .95, up: .35, rise: 1.3 } }, PITCH = .19, LEAD = 2.8;
/* yaw, pitch: where the player looks. idle: seconds since a hand turned it. p, f: the steady lens position and direction that aiming uses.
   lock: the foe being fought. hot: the foe under the reticle. U: the ultimate being shown. land: seconds left of the swing in behind the hero. */
const eye = { yaw: Math.PI, pitch: PITCH, idle: 9, reach: [30, 14, 34], dome: 9, uz: 0, spd: 0, y: 0, g: 1, close: 0, ult: 0, lift: 0, down: 0, pull: 1, fov: 54, step: 0, p: V3(0, 3, 50), f: V3(0, 0, -1), t: 12, lock: null, hot: null, keep: 0, U: null, land: 0, L: null, lx: 0, lz: 0, side: 1.2, held: 0, drift: 0 };
const ev1 = V3(), ev2 = V3(), ev3 = V3(), ev4 = V3();
const isTeam = (u) => u.kind === 'tower' || u.kind === 'core', isBig = (u) => u.kind === 'hero' || u.kind === 'boss';
const tallOf = (u) => u.kind === 'hero' || u.kind === 'pet' ? 2.2 * (u.scale || 1) : u.kind === 'tower' ? 4.6 : u.kind === 'core' ? 9 : u.kind === 'boss' ? BOSSES[u.boss]?.h || 4.6 : u.big ? 2 : 1.2;
const bearing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
/* the enemy building to march on next */
function nextFoe(P) { let b = null; for (const u of sim.units) if (isTeam(u) && !u.dead && u.team !== P.team && sim.attackable(u) && (!b || dist(u, P) < dist(b, P))) b = u; return b; }
/* the first look: down the road, not at the nearest wall */
function roadAhead(P) { const L = MAP.lanes[0], s = P.team ? -1 : 1; let b = 0, bd = 1e9; L.forEach((p, i) => { const d = Math.hypot(p[0] - P.x, p[1] - P.z); if (d < bd) { bd = d; b = i; } }); const q = L[clamp(b + s * 15, 0, L.length - 1)]; return Math.hypot(q[0] - P.x, q[1] - P.z) > 4 ? Math.atan2(q[0] - P.x, q[1] - P.z) : P.dir; }
function eyeHome() { const P = sim.player, C = sim.structs.find(u => u.kind === 'core' && u.team === P.team); veil.u = C; veil.k = dist(C, P) < 13 ? 1 : 0; eye.yaw = roadAhead(P); eye.pitch = PITCH; eye.idle = 9; eye.pull = 1; eye.y = eye.down = eye.drift = 0; eye.lx = P.x; eye.lz = P.z; eye.lock = null; camP.set(P.x, 0, P.z); }
function eyeUlt(u) { const c = u.casting; eye.U = { x: c ? c.x : u.x, z: c ? c.z : u.z, x0: u.x, z0: u.z }; }
function lookBy(dx, dy, k) { eye.yaw -= dx * k * OPT.look; eye.pitch = clamp(eye.pitch + dy * k * OPT.look * .8, -.3, .95); eye.idle = 0; }

/* too far away or behind the lens: not worth drawing */
function offCam(x, z) {
  if (intro || camFocus) return false; if (!shoulder()) { const r = eye.reach; return z - camP.z > r[1] || camP.z - z > r[0] || Math.abs(x - camP.x) > r[2]; }
  const s = Math.sin(eye.yaw), c = Math.cos(eye.yaw), dx = x - cam.position.x, dz = z - cam.position.z, f = dx * s + dz * c;
  return f < -2.5 || f > (LOW ? 46 : 78) || Math.abs(dz * s - dx * c) > Math.max(0, f) * Math.tan(cam.fov * Math.PI / 360) * W / HH + 5;
}
/* where drifting petals, embers and bubbles should be: in front of the lens */
const airP = { x: 0, z: 0 }; function airAt() { if (state !== 'play' && state !== 'end') return MENU_AT; if (!shoulder() || camFocus) return camP; airP.x = camP.x + Math.sin(eye.yaw) * 5; airP.z = camP.z + Math.cos(eye.yaw) * 5 + 3; return airP; }

/* the heading that puts a foe on the reticle, clear of the hero's own back */
const facing = (P, e) => bearing(P, e) + Math.asin(Math.min(.6, eye.side / Math.max(1, dist(P, e))));
/* what turns the view besides the player's own hand */
function turn(dt) {
  const P = sim.player; eye.idle += dt; if (P.dead) return;
  if (sim.o.auto) { const L = eye.lock && !eye.lock.dead ? eye.lock : null, T = L || nextFoe(P); if (T) eye.yaw += clamp(angDiff(L ? facing(P, L) : P.moving ? P.dir : headTo(P, T), eye.yaw) * (1 - Math.exp(-3 * dt)), -2.6 * dt, 2.6 * dt); return; }
  if (!inp.touch) { // no pointer lock (a frame may refuse it): the view swings towards the cursor
    if (inp.mouse && !inp.locked && inp.steer && !inp.rmb) { const q = v => Math.sign(v) * Math.pow(clamp((Math.abs(v) - .26) / .7, 0, 1), 1.5); eye.yaw -= q(inp.mx / W * 2 - 1) * 2.4 * OPT.look * dt; eye.pitch = clamp(eye.pitch + q(inp.my / HH * 2 - 1) * .8 * OPT.look * dt, -.2, .7); }
    return;
  }
  if (inp.look) return; const w = smooth((eye.idle - .35) / 1.1); if (!w) return;
  if (inp.stick) { const s = inp.stick.dx; eye.yaw -= s * Math.abs(s) * 1.1 * w * dt; if (eye.idle > 2) eye.pitch += (PITCH - eye.pitch) * Math.min(1, dt * .9); }
  const e = eye.lock; if (e && OPT.aim) { const a = angDiff(facing(P, e), eye.yaw), b = Math.abs(a); if (b > .1 && b < 2.1) eye.yaw += Math.sign(a) * Math.min(2 * dt, (b - .1) * (1 - Math.exp(-(inp.tatk ? 2.6 : isBig(e) ? 1.1 : .4) * w * dt))); }
}
/* 1 = clear view from the hero to the lens, less = the part of the way that is clear. Never so little that the lens sits in his neck: what is left in the way thins out. */
function clearTo(a, b) {
  const n = Math.ceil(a.distanceTo(b) / .35); let wall = 0; for (let i = 1; i <= n; i++) {
    const k = i / n, x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k), z = lerp(a.z, b.z, k), stop = (j) => Math.max(.38, j / n);
    if (edgeDist(x, z) > 3) return stop(i - 1); if (!tallAt(x, z)) wall = 0; else { wall ||= i; if (i - wall > 6 || i === n) return stop(wall - 1); } // a pillar thins out, a wall or a rock pushes the lens in
    for (const u of sim.units) if (!u.dead && (u.kind === 'tower' ? !(u === veil.u && veil.k > .6) : u.kind === 'core' ? u.team !== sim.player.team : u.kind === 'boss' && k > .5) && y < tallOf(u) + .3 && Math.hypot(x - u.x, z - u.z) < u.r + .45) return Math.max(u.kind === 'boss' ? 0 : .62, stop(i - 1));
  }
  return 1;
}
function shoulderCam(dt) {
  const P = sim.player, v = views.get(P.id), por = HH > W, L = por ? LENS.tall : LENS.wide, ease = (r) => 1 - Math.exp(-r * dt);
  let x = v ? v.x : P.x, z = v ? v.z : P.z, y = P.dead ? 0 : P.y; if (P.st.hide > 0 && P.hid === 'tang' && eye.U) { x = eye.U.x0; z = eye.U.z0; y = 0; } // he strikes from every side: hold still and watch
  if (Math.hypot(x - camP.x, z - camP.z) > 15) camP.set(x, 0, z); // a teleport cuts
  const sp = Math.hypot(x - eye.lx, z - eye.lz) / Math.max(dt, .004); eye.lx = x; eye.lz = z; eye.spd += (Math.min(sp, 26) - eye.spd) * ease(5); camP.x += (x - camP.x) * ease(11); camP.z += (z - camP.z) * ease(11);
  eye.g += (lerp(1, P.dead ? 1 : P.scale, .5) - eye.g) * ease(4); eye.y += (y * .6 - eye.y) * ease(7); const g = eye.g;
  let near = 99; for (const e of sim.units) if (!e.dead && !e.sleep && e.team !== P.team && isBig(e) && !sim.unseen(e)) near = Math.min(near, dist(e, P) - e.r + .6); eye.close += ((near < 5 ? 1 : 0) - eye.close) * ease(2.2);
  if (ultT <= 0) eye.U = null; eye.ult += ((ultT > 0 ? eye.U ? 1 : .35 : 0) - eye.ult) * ease(ultT > 0 ? 5 : 2.4); eye.down += ((P.dead ? 1 : 0) - eye.down) * ease(1.6);
  const A = inp.aim && !P.dead ? P.D.ab[inp.aim.i] : null; eye.lift += ((A && (inp.touch || inp.locked) ? A.aim === 'spot' ? 1 : .45 : 0) - eye.lift) * ease(6);
  turn(dt); eye.drift += eye.down * dt * (CALM ? 0 : .09); const t = clockT, sw = CALM ? 0 : 1, yaw = eye.yaw + sw * Math.sin(t * .43) * .0035 + eye.drift, pitch = clamp(eye.pitch + sw * Math.sin(t * .61 + 1) * .0025 + eye.down * .22, -.35, 1.1), cp = Math.cos(pitch), S = Math.sin(yaw), C = Math.cos(yaw), f = ev1.set(S * cp, -Math.sin(pitch), C * cp);
  const D = L.d * zoom * g * (1 + .13 * eye.close), side = eye.side = L.side * g * (1 + .35 * eye.close), up = (L.up + L.rise * eye.close) * g, H = 1.85 * g + eye.y, head = ev2.set(camP.x, H + .25, camP.z);
  // the steady pose, then the shown one: raised and drawn back for aiming at the ground, ultimates and defeat, but turned to the same point
  const at = (o, d, u, s) => { o.set(camP.x - C * s - f.x * d, H + u - f.y * d, camP.z + S * s - f.z * d); o.y = Math.max(o.y, .7, groundH(o.x, o.z) + .55); return o; }, base = at(ev3, D, up, side), far = at(ev4, D + 3 * eye.ult + 1.3 * eye.lift + 3 * eye.down, up + 1.5 * eye.ult + 1.5 * eye.lift + 1.4 * eye.down, side + 1.3 * eye.ult);
  const free = clearTo(head, far); if (free < eye.pull - .02) eye.held = .35; else eye.held -= dt; if (free < eye.pull) eye.pull = Math.max(free, eye.pull - clamp((eye.pull - free) * 7, .5, 1.7) * dt); else if (eye.held < 0) eye.pull += (free - eye.pull) * ease(2.2); const q = eye.pull; // slides in, waits, eases out; what it slides past is thinned anyway
  eye.p.copy(base).lerp(head, 1 - Math.min(1, q * 1.02)); eye.f.copy(f); const T = eye.t = clamp(f.y < -.02 ? eye.p.y / -f.y : 40, 7, 40);
  const pos = far.lerp(head, 1 - q); pos.y += (1 - q) * .9; cam.position.copy(pos);
  let roll = 0; if (sw && !P.dead) { eye.step += Math.min(eye.spd, 9) * dt * 1.25; const b = clamp(eye.spd / 7, 0, 1) * (P.dash ? 0 : 1); cam.position.y += Math.sin(eye.step * 2) * .022 * b; roll = Math.sin(eye.step) * .0022 * b; }
  const s = CALM ? 0 : Math.min(1.1, fx.shake) ** 1.5 * .3; if (s > .001) { const k = t * 38, j = Math.sin(k * 1.1) * s; cam.position.x += -C * j; cam.position.z += S * j; cam.position.y += Math.sin(k * 1.7 + 2) * s * .8; roll += Math.sin(k * 1.3) * s * .05; }
  ev2.copy(eye.p).addScaledVector(f, T); if (eye.land > 0) swingIn(dt, x, z, ev2); cam.lookAt(ev2); cam.rotation.z += roll;
  const go = CALM ? 0 : clamp((eye.spd - 6) / 12, 0, 1); eye.fov += (L.fov + 7 * go + 5 * eye.ult - eye.fov) * ease(5); cam.fov = eye.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // the soft window around the hero
  ev3.set(x, 1.15 * g + (P.dead ? 0 : P.y), z); const deep = -ev4.copy(ev3).applyMatrix4(cam.matrixWorldInverse).z, th = lensMath(); ev3.project(cam); WF[0] = (ev3.x * .3 + .5) * Post.main.width; WF[1] = (ev3.y * .4 + .5) * Post.main.height; WF[2] = 2.1 * g / (Math.max(1, deep) * th) * Post.main.height / 2; /* leans from the hero towards the reticle, so neither is hidden */ WF[3] = P.dead ? 0 : deep - .9 * P.scale; 
  world.focus(camP.x + S * 9, camP.z + C * 9 + 3);
}
/* a building that stands in the way thins out quietly with the same fine dither: all of it on the lens side of the hero, all above the plinth beyond him. The glowing dissolve is for deaths only. */
const veil = { u: null, k: 0 };
function showAll() { for (const q of views.values()) if (q.b && q.b.fxg) q.b.fxg.visible = true; }
function inTheWay() { // your own pagoda when it hides the field; any building the line from the hero to the lens runs through
  if (camFocus || intro) return null; const P = sim.player, S = shoulder(), c = cam.position; let best = null, bd = 1e9; for (const u of sim.structs) {
    if (u.dead) continue; const home = u.kind === 'core' && u.team === P.team, dx = u.x - camP.x, dz = u.z - camP.z, l = Math.hypot(dx, dz); let on = !S && home && l < 14; if (!on && l < 16) {
      const r = u.kind === 'core' ? 4 : 1.8, ex = c.x - camP.x, ez = c.z - camP.z, k = clamp((dx * ex + dz * ez) / (ex * ex + ez * ez || 1), 0, 1); on = Math.hypot(dx - ex * k, dz - ez * k) < r + (u === veil.u ? .9 : .4) || S && home && Math.abs(angDiff(Math.atan2(dx, dz), eye.yaw)) < (u === veil.u ? 1.1 : .9); }
    if (on && l < bd) { bd = l; best = u; } } return best;
}
function thinOut(dt) {
  const u = inTheWay(); if (u && u !== veil.u && veil.k <= 0) veil.u = u; const on = u && u === veil.u; veil.k = clamp(veil.k + (on ? 4.5 : u ? -8 : -2.5) * dt, 0, 1); const V = veil.u; if (V && veil.k > 0) { WH[0] = V.x; WH[1] = V.z; WH[2] = V.kind === 'core' ? 6.4 : 2.9; WH[3] = smooth(veil.k); }
  for (const q of views.values()) if (q.b && q.b.fxg) q.b.fxg.visible = !(q.u === V && veil.k > .4);
}
/* what the shader needs to turn a pixel into a place */
function lensMath() { const th = Math.tan(cam.fov * Math.PI / 360); WG[0] = th * cam.aspect; WG[1] = th; WG[2] = Post.main.width; WG[3] = Post.main.height; return th; }
/* the high camera: steep, pulled back, always facing the enemy's side, with the hero a little below the middle. OPT.far = the player's distance setting, zoom = the mouse wheel */
const HIGH = { wide: { fov: 38, d: 20.5, pitch: .93, ahead: 1.1 }, tall: { fov: 52, d: 27.5, pitch: 1, ahead: .6 } };
function overCam(dt) {
  const por = HH > W, L = por ? HIGH.tall : HIGH.wide, P = sim.player, v = views.get(P.id), F = { x: v ? v.x : P.x, z: v ? v.z : P.z }, k = 1 - Math.exp(-9 * dt); if (Math.hypot(F.x - camP.x, F.z - camP.z) > 15) camP.set(F.x, 0, F.z); camP.x += (F.x - camP.x) * k; camP.z += (F.z - camP.z) * k;
  const gi = v && P.st.giant > 0 ? 1.12 : 1, big = v ? (v.cz = lerp(v.cz || 1, gi, dt * 3)) : 1; if (ultT <= 0) eye.U = null; else if (eye.U) eye.uz = 2 + clamp((F.z - eye.U.z) * .3, -2, 2); ultK += ((ultT > 0 ? eye.U ? 1 : .25 : 0) - ultK) * Math.min(1, dt * (ultT > 0 ? 4 : 2.2)); if (eye.land > 0) eye.land -= dt; const come = eye.land > 0 ? 1 - .42 * smooth(eye.land / .85) : 1;
  const D = L.d * OPT.far * zoom * big * (1 + ultK * .26) * come, pit = (L.pitch - ultK * .15) * (come < 1 ? lerp(.7, 1, (come - .58) / .42) : 1), h = D * Math.sin(pit), b = D * Math.cos(pit), ty = .8; cam.fov = L.fov; cam.updateProjectionMatrix(); const ahead = L.ahead + ultK * eye.uz; cam.position.set(camP.x, ty + h, camP.z - ahead + b); cam.lookAt(camP.x, ty, camP.z - ahead);
  const s = CALM ? 0 : Math.min(1.1, fx.shake) ** 1.6 * .5; if (s > .001) { const t = clockT * 38; cam.position.x += Math.sin(t * 1.1) * s; cam.position.y += Math.sin(t * 1.7 + 2) * s * .8; cam.rotation.z += Math.sin(t * 1.3) * s * .02; } cam.updateMatrixWorld();
  const th = lensMath(), top = pit - L.fov * Math.PI / 360, low = pit + L.fov * Math.PI / 360; eye.reach[0] = (h + ty) / Math.tan(Math.max(.2, top)) - b + ahead + 3; eye.reach[1] = b - ahead - (h + ty) / Math.tan(low) + 4; eye.reach[2] = th * cam.aspect * Math.hypot(h, eye.reach[0] + b) + 3; // how far the picture reaches up, down and sideways
  // whatever hides the ground near the hero opens up from two metres above it; inside a hall the whole roof does
  const Z = world.K.roof, inn = Z ? 1 - smooth((Math.hypot(F.x - Z[0], F.z - Z[1]) - Z[2]) / 4) : 0; eye.dome += (lerp(por ? 8.5 : 9.5, 30, inn) - eye.dome) * Math.min(1, dt * 3); WR[0] = F.x; WR[1] = F.z - .8; WR[2] = eye.dome; WR[3] = 1;
  ev3.set(F.x, .9, F.z).project(cam); Post.high(ev3.x * .5 + .5, ev3.y * .5 + .5, world.K.high || 1);
  world.focus(camP.x, camP.z - 2);
}
/* the last blow: stand back from the falling pagoda and drift round it */
function endCam(dt) { const F = camFocus, L = MAP.lanes[0], e = F.z < 0 ? L[L.length - 14] : L[13]; F.a ??= Math.atan2(e[0] - F.x, e[1] - F.z) - .28; F.t = (F.t || 0) + dt; const a = F.a + (CALM ? .2 : F.t * .09), R = HH > W ? 24 : 15.5, x = F.x + Math.sin(a) * R, z = F.z + Math.cos(a) * R; cam.fov = 48; cam.updateProjectionMatrix(); cam.position.set(x, Math.max(4.6, groundH(x, z) + 1.5), z); const s = CALM ? 0 : Math.min(1.1, fx.shake) ** 1.6 * .35, t = clockT * 38; cam.position.x += Math.sin(t * 1.1) * s; cam.position.y += Math.sin(t * 1.7 + 2) * s; cam.lookAt(F.x, 4.6, F.z); camP.set(F.x, 0, F.z); world.focus(F.x, F.z + 3); }
function menuCam(dt) {
  const por = HH > W, flat = !por && HH < 520, o = Math.sin(clockT * .2) * .5, m = MENU_AT, op = $('menu').classList.contains('open') && state === 'menu' ? 1 : 0; cam.fov = por ? 40 : 34; cam.updateProjectionMatrix(); menuK += (op - menuK) * Math.min(1, dt * 7);
  if (por) { cam.position.set(m.x + o * .6, 1.55, m.z + 6.3); cam.lookAt(m.x, lerp(.84, .42, menuK), m.z); } else { const d = flat ? 6.7 : 6.1, hw = Math.tan(cam.fov * Math.PI / 360) * d * W / HH; cam.position.set(m.x + o * .8, 1.75, m.z + d); cam.lookAt(m.x - hw * lerp(flat ? .04 : .16, -.18, menuK), flat ? lerp(.78, 1.15, menuK) : 1.2, m.z); } { const q = wardCam(dt); if (q) { const f = ev4.set(0, 0, -1).applyQuaternion(cam.quaternion).multiplyScalar(6).add(ev1).lerp(q[1], q[0]); cam.lookAt(f); } } world.focus(m.x, m.z); if (state === 'menu') Air.follow(); // on a short wide screen the feet stand above the bottom row
}
function camera(dt) {
  WF[3] = WH[3] = WR[3] = 0; Post.high(); if (intro && !CALM && introCam()) return showAll(); if (state === 'menu' || !sim) return menuCam(dt); if (Air.up) Air.hide(); if (world.G.children.length !== viewN) viewLate(); thinOut(dt);
  if (camFocus) endCam(dt); else if (!shoulder()) overCam(dt); else shoulderCam(dt);
}

/* ---------- battle intro: sweep in from the enemy's gate, a close-up on each drum hit, then swing in behind the hero ---------- */
let intro = null;
function startIntro() {
  const P = sim.player, foes = sim.units.filter(u => u.kind === 'hero' && u.team !== P.team), L = MAP.lanes[0], n = L.length - 1, B = sim.boss, at = (f, s, y) => { const q = clamp((1 - f) * n, 0, n), i = Math.min(n - 1, q | 0), k = q - i, a = L[i], b = L[i + 1]; return V3(lerp(a[0], b[0], k) + lerp(a[2], b[2], k) * s, y, lerp(a[1], b[1], k) + lerp(a[3], b[3], k) * s); }, W9 = [0, 1, 2, 3, 4, 5, 6, 7, 8], near = [0, 0, .12, .34, .5, .34, .1, 0, 0]; /* a bow towards the boss as it passes */
  intro = { t: CALM ? 0 : -LEAD, i: -1, hits: null, shots: [foes[0], foes[1] || foes[0], P], way: new THREE.CatmullRomCurve3(W9.map(k => at(lerp(.15, .9, k / 8), 2.4 * Math.cos(k * .55), [1.8, 4, 6, 7, 7, 6.2, 5.2, 4.2, 3][k]))), aim: new THREE.CatmullRomCurve3(W9.map(k => at(Math.max(0, lerp(-.06, .7, k / 8)), 0, [6.4, 5, 3.4, 2.4, 2, 1.8, 1.6, 1.5, 1.5][k]).lerp(V3(B ? B.x : 0, 2.6, B ? B.z : 0), B ? near[k] : 0))) };
  $('game').classList.add('intro'); eyeHome(); if (!CALM) say(MAP.name, MAP.d);
}
function skipIntro() { if (intro && intro.t < -.05) intro.t = -.01; }
function runIntro(raw) {
  const I = intro; if (!I.hits) { I.t += raw; if (I.t < 0) return; I.t = 0; I.hits = Snd.sting(1); } else I.t = Snd.stingAt != null && Snd.ctx.state === 'running' ? Snd.ctx.currentTime - Snd.stingAt : I.t + raw;
  let i = -1; I.hits.forEach((h, k) => { if (I.t >= h) i = k; }); if (i === I.i) return; I.i = i; if (i < 0) return; hitFx = 1; fx.kick(i === 3 ? 1.1 : .5);
  if (i < 3) { const u = I.shots[i]; say(u.D.name, u === sim.player ? 'You' : i === 1 && u === I.shots[0] ? u.D.title : 'Enemy'); return; }
  const P = sim.player; if (!CALM) { eye.land = .85; eye.L = { r: Math.hypot(cam.position.x - P.x, cam.position.z - P.z), y: cam.position.y, a: Math.atan2(cam.position.x - P.x, cam.position.z - P.z) }; }
  intro = null; $('game').classList.remove('intro'); { const C = sim.structs.find(u => u.kind === 'core' && u.team === P.team); veil.u = C; veil.k = dist(C, P) < 13 ? 1 : 0; } fx.impact(P.x, P.z, 4.5, P.D.col, '#ffb04a', { shake: 1.1, rocks: 26 }); if (!shoulder()) fx.pillar(P.x, P.z, 1.6, 12, fx.col(P.D.col, 1.8), fx.col('#ffb04a', 1.2), .9); say('Battle!'); coachStart(); grab();
}
function introCam() { // low, close and pushing in
  const I = intro; if (I.t < 0) { const p = clamp(1 + I.t / LEAD, 0, 1), k = lerp(p, smooth(p), .7); I.way.getPoint(k, cam.position); I.aim.getPoint(k, ev1); cam.position.y = Math.max(cam.position.y, groundH(cam.position.x, cam.position.z) + .6); cam.fov = (HH > W ? 62 : 50) + 6 * Math.sin(p * Math.PI); cam.updateProjectionMatrix(); cam.lookAt(ev1); world.focus(lerp(cam.position.x, ev1.x, .5), lerp(cam.position.z, ev1.z, .5) + 3); return true; }
  const v = I.i >= 0 && views.get(I.shots[I.i].id); if (!v) return I.t < .05; const h = v.rig.B.head.getWorldPosition(tv4), p = I.t - I.hits[I.i], S = Math.sin(v.dir), K = Math.cos(v.dir), sd = I.i % 2 ? -.75 : .75, d = (HH > W ? 3.7 : 2.9) - p * 1.1, wide = I.i === 1 && I.shots[0] === I.shots[1] ? 2.2 : 1; const s = Math.max(0, .5 - p * 2) * .12; cam.fov = 34; cam.updateProjectionMatrix(); cam.position.set(h.x + S * d * wide + K * sd + Math.sin(clockT * 70) * s, h.y - .28 + Math.cos(clockT * 83) * s, h.z + K * d * wide - S * sd); world.fill.position.set(S * 6 + K * 3, 3, K * 6 - S * 3); cam.lookAt(h.x, h.y - .05, h.z); cam.rotation.z += sd * .11; world.focus(h.x, h.z); return true;
}
/* from the last close-up, round the hero and into the shoulder view. It ends exactly on the pose already in cam.position. */
function swingIn(dt, x, z, look) {
  eye.land = Math.max(0, eye.land - dt); const L = eye.L, k = 1 - Math.pow(eye.land / .85, 2.4), c = cam.position, r1 = Math.hypot(c.x - x, c.z - z), a1 = Math.atan2(c.x - x, c.z - z), a = L.a + angDiff(a1, L.a) * k, r = lerp(L.r, r1, k) + Math.sin(k * Math.PI) * .8; c.set(x + Math.sin(a) * r, lerp(L.y, c.y, k) + Math.sin(k * Math.PI) * .3, z + Math.cos(a) * r); look.lerp(tv4.set(x, 1.9, z), (1 - k) * .95); eye.fov = lerp(40, eye.fov, k);
}

/* ---------- aiming ---------- */
const ray = new THREE.Raycaster(), plane = new THREE.Plane(V3(0, 1, 0), 0), ndc = new THREE.Vector2(), gp = V3(); function groundAt(x, y) { ndc.set(x / W * 2 - 1, 1 - y / HH * 2); ray.setFromCamera(ndc, cam); return ray.ray.intersectPlane(plane, gp) ? gp : null; }
/* what the reticle (or a cursor that could not be locked) points at: a foe close to the line of sight, else the ground */
function sight() {
  const P = sim.player, free = !inp.locked && inp.mouse; let o = eye.p, f = eye.f; if (free) { ndc.set(inp.mx / W * 2 - 1, 1 - inp.my / HH * 2); ray.setFromCamera(ndc, cam); o = ray.ray.origin; f = ray.ray.direction; }
  let U = null, b = 1; for (const e of sim.units) {
    if (e.dead || e.sleep || e.team === P.team || sim.unseen(e) || !sim.attackable(e)) continue; const top = tallOf(e), cx = e.x - o.x, cz = e.z - o.z, l = f.x * f.x + f.z * f.z || 1, t = (cx * f.x + cz * f.z) / l; if (t < 3.5 || t > 60) continue;
    const y = o.y + f.y * t, q = Math.hypot(f.x * t - cx, f.z * t - cz, Math.max(0, y - top, -y - .6)) / (e.r + .2 + t * .02 * OPT.aim) - (isBig(e) ? .15 : 0); if (q < b) { b = q; U = e; }
  }
  const t = Math.min(70, f.y < -.01 ? o.y / -f.y : 70); return { u: U, x: U ? U.x : o.x + f.x * t, z: U ? U.z : o.z + f.z * t };
}
/* the foe in front of you. It turns the view a little on phones, steadies attacks, and wears the red ring. */
function pickLock(dt) {
  const P = sim.player; eye.keep -= dt; if (P.dead) { eye.lock = eye.hot = null; return; } const reach = (P.D.range + (P.D.lunge || 0)) * (P.st.giant > 0 ? 1.5 : 1);
  if (!inp.touch && inp.mouse && shoulder()) { const q = eye.hot = sight().u; if (q) { eye.lock = q; eye.keep = .3; } else if (eye.keep < 0 || eye.lock && eye.lock.dead) eye.lock = null; return; }
  if (eye.keep > 0 && eye.lock && !eye.lock.dead && dist(eye.lock, P) < 20) return; const yaw = shoulder() && !sim.o.auto ? eye.yaw : null, R = Math.max(11, reach + 2.5); let b = null, bs = 1e9;
  for (const e of sim.units) { if (e.dead || e.sleep || e.team === P.team || sim.unseen(e) || !sim.attackable(e)) continue; const d = dist(e, P) - e.r; if (d > R) continue; if (e.kind === 'boss' && e.team > 1 && e.hp >= e.max && d > reach) continue; const a = yaw == null ? 0 : Math.abs(angDiff(bearing(P, e), yaw)); if (a > 1.3 && d > 3) continue; const s = d + a * 5 + (isBig(e) ? -4 : isTeam(e) ? 1 : 1.5) - (e === eye.lock ? 2.5 : 0); if (s < bs) { bs = s; b = e; } }
  eye.lock = b;
}
/* where ability i goes: A = a drag from its button { a: angle on screen, k: 0..1 of its range }. The guide on the ground and the cast both ask here. */
function aimFor(i, A) {
  const P = sim.player, a = P.D.ab[i], S = shoulder(), R = a.range || 6, m = inp.move, go = m[2] > .2, fwdA = S ? eye.yaw : P.dir, at = (e, lead) => { const mv = lead && e.cmd ? e.moving * .22 : 0, x = e.x + (e.cmd ? e.cmd.mx * mv : 0) - P.x, z = e.z + (e.cmd ? e.cmd.mz * mv : 0) - P.z; return { d: Math.atan2(x, z), ad: Math.hypot(x, z), u: e }; };
  if (A && A.a != null) { const d = (S ? eye.yaw : Math.PI) - A.a, ad = A.k * R; if (!OPT.aim) return { d, ad }; let b = null, bs = 1; for (const e of sim.units) { if (e.dead || e.sleep || e.team === P.team || !isBig(e) || sim.unseen(e)) continue; const q = at(e, 1), l = a.aim === 'spot' ? Math.hypot(Math.sin(d) * ad - Math.sin(q.d) * q.ad, Math.cos(d) * ad - Math.cos(q.d) * q.ad) / (1.7 * OPT.aim) : q.ad > R + 2 ? 9 : Math.abs(angDiff(q.d, d)) / (.14 * OPT.aim); if (l < bs) { bs = l; b = q; } } return b || { d, ad }; }
  if (!inp.touch && inp.mouse) {
    if (a.aim === 'dash' && go && S && Math.abs(angDiff(Math.atan2(m[0], m[1]), eye.yaw)) > 1) return { d: Math.atan2(m[0], m[1]), ad: R }; // holding back or sideways: go that way
    const g = S ? sight() : groundAt(inp.mx, inp.my); if (!g) return { d: P.dir, ad: R }; if (g.u && OPT.aim) return at(g.u, isBig(g.u)); return { d: Math.atan2(g.x - P.x, g.z - P.z), ad: Math.hypot(g.x - P.x, g.z - P.z) };
  }
  if (a.ai === 'flee' && go) return { d: Math.atan2(m[0], m[1]), ad: R }; const L = eye.lock, e = L && dist(L, P) - L.r < R + 3 ? L : sim.bestTarget(P, R + 3, null), f = sim.helpAim(P, i, e); if (f) return at(f, 0); // a hurt friend the ability would otherwise miss
  if (e && !(a.aim === 'dash' && go && P.hp < P.max * .3)) { const q = at(e, 1); if (a.wall) q.ad = Math.max(2.2, q.ad * .6); return q; } return go ? { d: Math.atan2(m[0], m[1]), ad: R * .8 } : { d: fwdA, ad: R * .7 };
}
function command(dt) {
  const P = sim.player; pickLock(dt); if (sim.o.auto) return; const c = P.cmd, K = inp.keys, S = shoulder(); let sx = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0), sy = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0); if (inp.stick) { sx = inp.stick.dx; sy = -inp.stick.dy; }
  const a = S ? eye.yaw : Math.PI, s = Math.sin(a), k = Math.cos(a); let mx = sy * s - sx * k, mz = sy * k + sx * s; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
  if (inp.go && !l) { const dx = inp.go.x - P.x, dz = inp.go.z - P.z, q = Math.hypot(dx, dz); if (q < .3) inp.go = null; else { const w = steer(P.x, P.z, inp.go.x, inp.go.z); mx = w.x; mz = w.z; } } c.mx = mx; c.mz = mz; c.tid = null; inp.move = [mx, mz, l]; inp.far += Math.hypot(P.x - (inp.px ?? P.x), P.z - (inp.pz ?? P.z)); inp.px = P.x; inp.pz = P.z;
  const T = inp.touch, L = eye.lock; let d = null, ad = 6; if (!T && inp.mouse) { const g = S ? sight() : groundAt(inp.mx, inp.my); if (g) { d = Math.atan2(g.x - P.x, g.z - P.z); ad = Math.hypot(g.x - P.x, g.z - P.z); } }
  if (d == null) d = S && L ? bearing(P, L) : l > .2 ? Math.atan2(mx, mz) : S ? eye.yaw : P.dir; c.ax = Math.sin(d); c.az = Math.cos(d); c.ad = ad; c.free = T || !inp.mouse; if (S && L && dist(L, P) - L.r < P.D.range + (P.D.lunge || 0) + (T ? 1 : .4)) c.tid = L.id;
  c.atk = inp.atk || inp.tatk || K.KeyJ; if (c.atk) { inp.go = inp.rmb && !S ? inp.go : null; inp.did |= 1; }
  if (S && !T && !l && !P.act && !P.dash && !P.casting && !P.dead && !(P.st.stun > 0) && eye.idle < 1.2) P.dir += angDiff(d, P.dir) * Math.min(1, dt * 7); // standing still, the hero turns to look where you look
  if (inp.dodge) { c.dodge = true; inp.dodge = false; }
  if (want) { want.t -= dt; if (want.t <= 0) want = null; else if (!sim.canCast(P, want.i)) { const q = aimFor(want.i, want.a); c.ax = Math.sin(q.d); c.az = Math.cos(q.d); c.ad = q.ad; c.cast = want.i; inp.did |= 2; want = null; } }
}

/* ---------- controls ---------- */
const inp = { keys: {}, mx: 0, my: 0, mouse: false, atk: false, tatk: false, dodge: false, stick: null, look: null, aim: null, go: null, locked: false, steer: false, move: [0, 0, 0], far: 0, did: 0, touch: COARSE }; if (COARSE) $('game').classList.add('touch');
const setTouch = (v) => { if (inp.touch !== v) { inp.touch = v; $('game').classList.toggle('touch', v); } };
const KEYAB = { KeyQ: 0, Digit1: 0, KeyE: 1, Digit2: 1, KeyR: 2, Digit3: 2, KeyF: 3, Digit4: 3 };
const C0 = $('hud'); C0.style.pointerEvents = 'auto'; C0.addEventListener('contextmenu', e => e.preventDefault()); $('game').classList.toggle('over', !shoulder());
/* Pointer lock is asked for, never needed. Escape always frees the mouse and pauses; if a frame refuses the lock, the cursor steers instead. */
const PL = { no: 0, yes: 0, at: -9 };
function grab() { if (inp.touch || !shoulder() || inp.locked || PL.no > 2 || state !== 'play' || paused || !C0.requestPointerLock) return; try { const r = C0.requestPointerLock(); r && r.catch && r.catch(() => { }); } catch { PL.no = 9; } }
function letCursor() { if (document.pointerLockElement) document.exitPointerLock(); }
document.addEventListener('pointerlockerror', () => { if (!PL.yes) PL.no++; });
document.addEventListener('pointerlockchange', () => { const on = document.pointerLockElement === C0, was = inp.locked; inp.locked = on; if (on) { PL.yes = 1; inp.mouse = true; inp.steer = true; return; } PL.at = performance.now(); inp.atk = false; if (was && state === 'play' && !paused && !intro && shoulder() && !document.hidden) pause(true); });
/* the back key of the Android app: true when the game used it (android/, GameActivity.back) */
window.appBack = () => { if (state === 'busy') return true; if (state === 'play') { if (sim.over) return true; if (paused && !$('dlg').hidden) pause(false); else pause(true); return true; } if (!$('dlg').hidden) { const b = $('dbox').querySelector('.main') || $('dbox').querySelector('[data-a]'); b ? b.click() : $('dlg').hidden = true; return true; } if (!$('sheet').hidden) { sheet(); return true; } return false; };
addEventListener('keydown', e => { if (state === 'play') { if (e.code === 'Escape' && !e.repeat) { if (performance.now() - PL.at < 400) return; return pause(!paused); } if (paused || e.repeat) { if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code) && !paused) e.preventDefault(); return; } setTouch(false); if (intro) skipIntro(); inp.keys[e.code] = 1; if (/^Arrow|Space/.test(e.code)) e.preventDefault(); if (/^Key[WASD]|Arrow/.test(e.code)) inp.go = null; if (e.code in KEYAB) { const i = KEYAB[e.code], a = sim.player.D.ab[i]; if (a.aim === 'self' || a.aim === 'dash') press(i); else inp.aim = { i, key: e.code }; } if (e.code === 'Space' || e.code === 'ShiftLeft') inp.dodge = true; if (!$('boon').hidden && /^Key[ZXC]$/.test(e.code)) { sim.choose('ZXC'.indexOf(e.code[3])); Snd.play('ui'); boons(); } } });
addEventListener('keyup', e => { inp.keys[e.code] = 0; if (inp.aim && inp.aim.key === e.code) { const i = inp.aim.i; inp.aim = null; if (state === 'play' && !paused) press(i); } }); addEventListener('blur', () => { inp.keys = {}; inp.atk = false; inp.aim = null; });
let want = null; function press(i, a) { want = { i, a, t: .35 }; const w = sim.canCast(sim.player, i); if (w && w !== 'busy' && w !== 'cd') { const P = sim.player; if (!press.l || clockT - press.l > .6) texts.push({ x: P.x, z: P.z, y: 2.6, kind: 't', own: 1, s: i === 3 && P.lvl < 4 ? 'Unlocks at level 4' : w, t: 0, c: '#ffd0a0', z2: .85, vx: 0 }); press.l = clockT; Snd.play('nope'); } }
C0.addEventListener('pointerdown', e => {
  if (state !== 'play' || paused) return; e.preventDefault(); Snd.start(); if (intro) skipIntro();
  if (e.pointerType === 'mouse') { setTouch(false); inp.mouse = true; if (!inp.locked) { inp.mx = e.clientX; inp.my = e.clientY; } inp.steer = true; if (e.button === 0) inp.atk = true; if (e.button === 2) { inp.rmb = true; if (!shoulder()) { const g = groundAt(e.clientX, e.clientY); if (g) { inp.go = { x: g.x, z: g.z }; fx.ring(g.x, g.z, .9, fx.col('#8affea', 1.6), fx.col('#35d6c4'), .4); } } } grab(); return; }
  setTouch(true); const tall = HH > W, left = shoulder() ? tall ? e.clientX < W * .5 && e.clientY > HH * .42 : e.clientX < W * .42 : e.clientX < W * .55;
  if (left && !inp.stick) { inp.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; const s = $('stick'); s.style.display = 'block'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.firstChild.style.transform = ''; } else if (!inp.look) inp.look = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() };
});
/* touch: a drag on the right turns the view about half a circle per screen width */
const lookDrag = (o, e) => { const dx = e.clientX - o.x, dy = e.clientY - o.y; o.x = e.clientX; o.y = e.clientY; if (shoulder()) lookBy(dx, dy, HH > W ? .0075 : .0052); };
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { inp.mouse = true; if (inp.locked) { if (!paused && !intro && Math.abs(e.movementX) + Math.abs(e.movementY) < 700) lookBy(e.movementX, e.movementY, .0023); } else { if (shoulder() && inp.rmb && state === 'play' && !paused) lookBy(e.clientX - inp.mx, e.clientY - inp.my, .005); inp.mx = e.clientX; inp.my = e.clientY; if (state === 'play' && Math.abs(inp.mx / W - .5) < .2 && Math.abs(inp.my / HH - .5) < .25) inp.steer = true; if (inp.rmb && !shoulder() && state === 'play') { const g = groundAt(e.clientX, e.clientY); if (g) inp.go = { x: g.x, z: g.z }; } } }
  const k = inp.look; if (k && k.id === e.pointerId) lookDrag(k, e);
  const s = inp.stick; if (s && s.id === e.pointerId) { let dx = e.clientX - s.x, dy = e.clientY - s.y, l = Math.hypot(dx, dy), m = 52; if (l > m) { s.x += dx * (1 - m / l) * .5; s.y += dy * (1 - m / l) * .5; $('stick').style.left = s.x + 'px'; $('stick').style.top = s.y + 'px'; dx *= m / l; dy *= m / l; } s.dx = dx / m; s.dy = dy / m; $('stick').firstChild.style.transform = `translate(${dx}px,${dy}px)`; }
});
document.addEventListener('pointerleave', () => { if (!inp.locked) inp.steer = false; }); document.addEventListener('mouseleave', () => { if (!inp.locked) inp.steer = false; });
/* a quick tap on a foe makes it the target for a while */
function tapFoe(x, y) { let b = null, bs = 60; for (const e of sim.units) { if (e.dead || e.sleep || e.team === sim.player.team || sim.unseen(e) || !sim.attackable(e) || dist(e, sim.player) > 20) continue; const s = proj(e.x, tallOf(e) * .55, e.z); if (!s) continue; const d = Math.hypot(s[0] - x, s[1] - y); if (d < bs) { bs = d; b = e; } } if (b) { eye.lock = b; eye.keep = 6; Snd.play('ui', .5); } }
const up = e => { if (e.pointerType === 'mouse') { if (e.button === 0) inp.atk = false; if (e.button === 2) inp.rmb = false; } const k = inp.look; if (k && k.id === e.pointerId) { inp.look = null; if (sim && state === 'play' && e.type === 'pointerup' && performance.now() - k.t < 260 && Math.hypot(e.clientX - k.x0, e.clientY - k.y0) < 12) tapFoe(e.clientX, e.clientY); } if (inp.stick && inp.stick.id === e.pointerId) { inp.stick = null; $('stick').style.display = 'none'; } }; addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('wheel', e => { if (state === 'play') zoom = clamp(zoom * (e.deltaY > 0 ? 1.07 : .93), .6, 1.5); }, { passive: true });
const letGo = new Set(); function dropInput() { want = null; inp.keys = {}; inp.atk = inp.tatk = inp.dodge = inp.rmb = false; inp.aim = inp.stick = inp.look = inp.go = null; $('stick').style.display = 'none'; document.querySelectorAll('#abs .hold').forEach(b => b.classList.remove('hold')); for (const f of letGo) f(); }
/* an ability button: tap to aim by itself, or drag. Up on the screen is always ahead of the camera. */
function bindAbility(b, i) { let st = null; letGo.add(() => { st = null; b.classList.remove('hold'); }); b.onpointerdown = e => { if (paused || !sim) return; e.preventDefault(); e.stopPropagation(); Snd.start(); if (e.pointerType === 'mouse') { press(i); return; } setTouch(true); b.setPointerCapture(e.pointerId); st = { x: e.clientX, y: e.clientY }; b.classList.add('hold'); }; b.onpointermove = e => { if (!st) return; const dx = e.clientX - st.x, dy = e.clientY - st.y, l = Math.hypot(dx, dy); inp.aim = l > 14 ? { i, a: Math.atan2(dx, -dy), k: clamp((l - 10) / 70, .15, 1) } : null; }; b.onpointerup = () => { if (!st) return; st = null; b.classList.remove('hold'); const a = inp.aim; inp.aim = null; press(i, a && a.i === i ? a : null); }; b.onpointercancel = () => { st = null; inp.aim = null; b.classList.remove('hold'); }; }
/* the attack button: hold to fight, and slide the same thumb to turn the view */
function bindAttack(k) { let o = null; k.onpointerdown = e => { e.preventDefault(); if (e.pointerType !== 'mouse') setTouch(true); k.setPointerCapture(e.pointerId); inp.tatk = true; o = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; k.classList.add('hold'); }; k.onpointermove = e => { if (!o) return; if (o.go || Math.hypot(e.clientX - o.x0, e.clientY - o.y0) > 10) { if (!o.go) { o.go = 1; o.x = e.clientX; o.y = e.clientY; } lookDrag(o, e); } }; k.onpointerup = k.onpointercancel = () => { o = null; inp.tatk = false; k.classList.remove('hold'); }; }

/* ---------- marks on the ground: flat shapes for the plan, low glowing walls so they read from behind the shoulder ---------- */
const WALLT = { value: 0 }, wallM = (c, k = 1) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...VEIL, uniforms: { c: { value: new THREE.Color(c) }, k: { value: k }, t: WALLT }, vertexShader: 'varying vec2 u;varying float d;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec2 u;varying float d;uniform vec3 c;uniform float k,t;void main(){float a=pow(1.-u.y,1.8)*(.72+.28*sin(u.x*75.+t*5.))+smoothstep(.1,.0,u.y)*.7;a=clamp(a*k*smoothstep(.6,2.6,d),0.,.9);gl_FragColor=vec4(c*a*1.25,a*.8);}' });
const rimG = () => { const g = new THREE.CylinderGeometry(1, 1, 1, 56, 1, true); g.translate(0, .5, 0); return g; }, discG = () => { const g = new THREE.CircleGeometry(1, 48); g.rotateX(-Math.PI / 2); return g; }, laneG = () => { const P = [], U = [], I = []; for (const s of [-.5, .5]) { const n = P.length / 3; P.push(s, 0, 0, s, 0, 1, s, 1, 0, s, 1, 1); U.push(0, 0, 1, 0, 0, 1, 1, 1); I.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; };
const stripG = () => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); g.translate(0, 0, .5); return g; }, flatM = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
const G3 = { rim: rimG(), disc: discG(), lane: laneG(), strip: stripG() };
function fxGuide(g, m) { const q = new THREE.Mesh(g, m); q.position.y = .09; q.visible = false; q.renderOrder = 3; q.frustumCulled = false; scene.add(q); return q; }
const ring01 = (a) => { const g = new THREE.RingGeometry(a, 1, 64); g.rotateX(-Math.PI / 2); return g; };
const guide = { line: fxGuide(G3.strip, flatM('#8affea', .3)), edge: fxGuide(G3.lane, wallM('#7dffe6', .8)), circ: fxGuide(ring01(.93), flatM('#c8fff4', .75)), fill: fxGuide(G3.disc, flatM('#8affea', .2)), wall: fxGuide(G3.rim, wallM('#7dffe6', 1)), rng: fxGuide(ring01(.985), flatM('#8affea', .34)), cone: fxGuide(new THREE.PlaneGeometry(1, 1), flatM('#8affea', .32)) };
const you = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: .8, map: canvasTex(128, 128, g => { g.translate(64, 64); g.strokeStyle = '#8dffe8'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.stroke(); g.fillStyle = '#ffe9a8'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(42, -7); g.lineTo(62, 0); g.lineTo(42, 7); g.fill(); } }) })); you.renderOrder = 2; you.visible = false; scene.add(you);
const foeRing = fxGuide(ring01(.86), flatM('#ff5a3a', .7));
function guides() {
  WALLT.value = clockT; const P = sim && sim.player, v = P && views.get(P.id), play = !intro && state === 'play', S = shoulder(); you.visible = !!v && play && !S && !P.dead && !(P.st.hide > 0); if (you.visible) { you.position.set(v.x, .06, v.z); you.scale.setScalar(1.15 * (P.scale || 1)); you.rotation.y = CALM ? 0 : clockT * .5; }
  const L = play && S && eye.lock, lv = L && !L.dead && views.get(L.id); foeRing.visible = !!lv; if (lv) { foeRing.position.set(lv.x ?? L.x, .07, lv.z ?? L.z); foeRing.scale.setScalar(L.r + .45); foeRing.material.opacity = dist(L, P) - L.r < P.D.range + (P.D.lunge || 0) ? .8 : .35; }
  for (const k in guide) guide[k].visible = false; const A = inp.aim; if (A && play && !P.dead) {
    const a = P.D.ab[A.i], q = aimFor(A.i, A), d = q.d, put = (m, s, y = .09, x = P.x, z = P.z) => { m.visible = true; m.position.set(x, y, z); m.rotation.y = d; Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s); };
    if (a.aim === 'line' || a.aim === 'dash') { const w = Math.max(.8, a.width || 1); put(guide.line, [w, 1, a.range]); put(guide.edge, [w, .55, a.range], .04); } else if (a.wall) { const ad = clamp(q.ad, 1.5, a.range), x = P.x + Math.sin(d) * ad, z = P.z + Math.cos(d) * ad, W = a.radius * 2; put(guide.line, [W, 1, 1], .09, x - Math.sin(d) * .5, z - Math.cos(d) * .5); put(guide.edge, [W, 1.2, .5], .04, x, z); put(guide.rng, a.range); } else if (a.aim === 'spot') { const ad = clamp(q.ad, 1.5, a.range), x = P.x + Math.sin(d) * ad, z = P.z + Math.cos(d) * ad; put(guide.fill, a.radius, .08, x, z); put(guide.circ, a.radius, .1, x, z); put(guide.wall, [a.radius, .9, a.radius], .03, x, z); put(guide.rng, a.range); } else if (a.aim === 'cone') { guide.cone.geometry = sector(.4, a.range, a.angle); put(guide.cone, 1); } else put(guide.rng, a.radius || a.range || 3);
  }
  dangers(play && P);
}
/* ---------- where a blow is about to land: every entry of sim.warn, enemy ground abilities, and a guardian's reach ----------
   A flat patch that fills up until it lands, inside a low wall of light that can be read from behind the shoulder. */
const HOT = { circle: ['#ff4a22', '#ff3a1a'], mate: ['#5fe8ff', '#35b8d6'] }, conesG = {}; const hot = { list: [], pool: {}, used: {} };
const coneWall = (h) => conesG[h] || (conesG[h] = (() => { const P = [], U = [], I = [], n = 18, seg = (x0, z0, x1, z1, a, b) => { const k = P.length / 3; P.push(x0, 0, z0, x1, 0, z1, x0, 1, z0, x1, 1, z1); U.push(a, 0, b, 0, a, 1, b, 1); I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }; for (let i = 0; i < n; i++) { const a = lerp(-h, h, i / n), b = lerp(-h, h, (i + 1) / n); seg(Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), i / n, (i + 1) / n); } for (const k of [-1, 1]) seg(0, 0, Math.sin(k * h), Math.cos(k * h), 0, 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; })());
const ringG = {}; const ringFlat = (k) => ringG[k] || (ringG[k] = (() => { const g = new THREE.RingGeometry(k, 1, 48); g.rotateX(-Math.PI / 2); return g; })());
function hotMesh(kind, wall) { const L = hot.pool[kind] ||= [], n = hot.used[kind] = (hot.used[kind] || 0) + 1; return L[n - 1] || (L[n - 1] = fxGuide(G3.disc, wall ? wallM('#ff4a22') : flatM('#ff3a1a', .2))); }
function hotPut(geo, wall, x, z, d, sc, k, mate, o) { const m = hotMesh(wall ? 'wall' : 'flat', wall); m.geometry = geo; m.visible = true; m.position.set(x, wall ? .03 : .08, z); m.rotation.y = d; m.scale.set(...sc); const c = HOT[mate ? 'mate' : 'circle'][wall ? 0 : 1]; if (wall) { m.material.uniforms.c.value.set(o || c); m.material.uniforms.k.value = (o ? .42 : .6 + .4 * k) * (mate ? .5 : 1); } else { m.material.color.set(c); m.material.opacity = mate ? .08 : .1 + .17 * k; } }
/* one warning: circle r, ring r0 r, cone r half, line len w. k runs from 0 to 1 as it lands */
function hotShape(w, k, mate) {
  const { x, z, d = 0 } = w, h = .75 + .5 * k; if (offCam(x, z) && dist(w, sim.player) > 14) return;
  if (w.shape === 'line') { hotPut(G3.lane, 1, x, z, d, [w.w, h * .8, w.len], k, mate); hotPut(G3.strip, 0, x, z, d, [w.w, 1, w.len], 0, mate); hotPut(G3.strip, 0, x, z, d, [w.w, 1, w.len * k], k, mate); }
  else if (w.shape === 'cone') { const q = Math.round(w.half * 20) / 20, f = sector(.02, 1, q); hotPut(coneWall(q), 1, x, z, d, [w.r, h, w.r], k, mate); hotPut(f, 0, x, z, d, [w.r, .02, w.r], 0, mate); hotPut(f, 0, x, z, d, [w.r * k, .02, w.r * k], k, mate); }
  else if (w.shape === 'ring') { hotPut(G3.rim, 1, x, z, 0, [w.r, h, w.r], k, mate); hotPut(G3.rim, 1, x, z, 0, [w.r0, h * .6, w.r0], k, mate); hotPut(ringFlat(Math.round(w.r0 / w.r * 20) / 20), 0, x, z, 0, [w.r, 1, w.r], k, mate); }
  else { hotPut(G3.rim, 1, x, z, 0, [w.r, h, w.r], k, mate); hotPut(G3.disc, 0, x, z, 0, [w.r, 1, w.r], 0, mate); hotPut(G3.disc, 0, x, z, 0, [w.r * k, 1, w.r * k], k, mate); }
}
function warnAt(e) { if (!e.vent) hot.list.push({ x: e.x, z: e.z, r: e.r, T: e.t || .5, at: clockT }); }
function dangers(P) {
  hot.used = {}; if (P) {
    for (const w of sim.warn) hotShape(w, clamp(1 - w.t / Math.max(.05, w.dur || 1.25), 0, 1), w.team === P.team);
    hot.list = hot.list.filter(q => clockT - q.at < q.T); for (const q of hot.list) hotShape(q, clamp((clockT - q.at) / q.T, .05, 1));
    for (const z of sim.zones) if (z.team !== P.team && !offCam(z.x, z.z)) hotPut(G3.rim, 1, z.x, z.z, 0, [z.r, .9, z.r], .6);
    for (const u of sim.units) {
      if (u.dead || u.sleep || u.team === P.team) continue; const c = u.casting; if (c && u.D) { const a = u.D.ab[c.i], k = clamp(1 - c.t / Math.max(.05, a.wind), .1, 1); if (a.aim === 'spot') hotShape({ x: c.x, z: c.z, r: a.radius || 2 }, k); else if (a.aim === 'line') hotShape({ shape: 'line', x: u.x, z: u.z, d: c.d, w: a.width || 1, len: a.range }, k); }
      if (isTeam(u) && dist(u, P) < 14.5 && !offCam(u.x, u.z) && sim.attackable(u)) hotPut(G3.rim, 1, u.x, u.z, 0, [sim.storm ? 6.8 : 9.5, .55, sim.storm ? 6.8 : 9.5], 0, 0, '#ff8a3a'); // a guardian's reach
    }
  }
  for (const k in hot.pool) for (let i = hot.used[k] || 0; i < hot.pool[k].length; i++) hot.pool[k][i].visible = false;
}
