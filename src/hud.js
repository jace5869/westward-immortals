/* ============================================================
   HUD — bars, numbers, reticle, markers, the map, what to do now,
   and the settings panel.
   ============================================================ */
const UIF = '"Alegreya Sans","Segoe UI",sans-serif', TEAMC = (u) => u.team > 1 ? '#c79bff' : u.team !== sim.player.team ? '#ff4a3d' : '#35d6c4';
const pv = V3(); const proj = (x, y, z) => { pv.set(x, y, z).project(cam); return pv.z > 1 ? null : [(pv.x * .5 + .5) * W, (-pv.y * .5 + .5) * HH]; };
const inkText = (s, x, y, c, f, w = 3) => { hx.font = f; hx.lineWidth = w; hx.strokeStyle = '#1a0506'; hx.strokeText(s, x, y); hx.fillStyle = c; hx.fillText(s, x, y); };
const camDist = (x, y, z) => Math.hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z);

function overlay(dt) {
  hx.setTransform(hdpr, 0, 0, hdpr, 0, 0); hx.clearRect(0, 0, W, HH); if (state !== 'play' || !sim || intro) { goalLine(null); return; }
  hx.textAlign = 'center'; hx.lineJoin = 'round'; lifeBars(dt); numbers(dt); markers(); reticle(); minimap(); goalLine(advise());
}

/* ---------- health bars: smaller and fainter with distance, nearest first, never on top of each other ---------- */
function lifeBars(dt) {
  const P = sim.player, S = shoulder(), L = [], top = HH > W ? 176 : 74;
  for (const u of sim.units) {
    if (u.dead || u.st.hide > 0 || u.veil && u.team !== P.team || u.kind === 'pet' && u.team === P.team || S && u === P) continue; const v = views.get(u.id); if (!v) continue; const foe = u.team !== P.team, str = isTeam(u), big = isBig(u), lock = S && u === eye.lock; if (u.kind === 'minion' && u.hp > u.max * .995 || S && str && !foe && (u.hp > u.max * .98 || !sim.attackable(u))) continue;
    const x = v.x ?? u.x, z = v.z ?? u.z; if (offCam(x, z)) continue; const H0 = u.kind === 'hero' || u.kind === 'pet' ? 2.55 * (u.scale || 1) + u.y : u.kind === 'minion' ? (u.big ? 2.5 : 1.55) : u.kind === 'boss' ? tallOf(u) + .5 : u.kind === 'tower' ? 5.2 : 11, s = proj(x, H0, z), D = S ? camDist(x, H0, z) : 14; if (!s || s[0] < -60 || s[0] > W + 60 || s[1] > HH) continue; if (!S && s[1] < -30) continue;
    const k = S ? clamp(12 / D, .5, 1.05) : 1, a = !S ? 1 : lock ? 1 : big ? 1 - .75 * smooth((D - 26) / 24) : str ? D < 7 && !foe ? 0 : 1 - smooth((D - 28) / 10) : 1 - smooth((D - 13) / 9); if (a < .06) continue;
    const w = (u.kind === 'boss' ? 130 : big ? 74 : str ? 96 : u.kind === 'pet' ? 44 : u.big ? 44 : 28) * k, h = (big ? 9 : str ? 8 : 4) * (k + 1) / 2, name = big && u !== P && (!S || D < 30 || lock) || str && (!S || D < 32); let y = s[1]; if (S && y < top && (str || u.kind === 'boss') && D < 24) y = top; if (y < -20 || mini.right && s[0] - w / 2 < mini.right + 14 && y < mini.low + 4) continue; L.push({ u, v, x: s[0], y, w, h, k, a, D, foe, str, big, lock, name });
  }
  L.sort((a, b) => a.D - b.D); const put = []; // the nearest keeps its place; the rest step up, and small troops give way
  const out = L.filter(q => { const pad = q.big ? 12 : 3, up = q.name ? 17 : 3; let y = q.y; for (let n = 0; n < 5; n++) { const hit = put.find(p => Math.abs(p.x - q.x) < (p.w + q.w) / 2 + pad && y + q.h > p.y - p.up && y - up < p.y + p.h); if (!hit) break; if (q.u.kind === 'minion') return false; y = hit.y - hit.up - q.h - 1; } const o = y - q.y; q.v.oy = q.v.oy == null ? o : q.v.oy + (o - q.v.oy) * Math.min(1, dt * 12); put.push({ x: q.x, w: q.w, h: q.h, y, up }); q.y += q.v.oy; return true; }); lifeBars.put = put;
  for (let i = out.length - 1; i >= 0; i--) {
    const { u, v, w, h, k, a, foe, str, big, lock, name } = out[i], x = out[i].x - w / 2, y = out[i].y, cx = out[i].x, ok = !str || sim.attackable(u), col = u === P ? '#7dff7a' : TEAMC(u); hx.globalAlpha = a;
    hx.fillStyle = '#1a0506d8'; hx.fillRect(x - 2, y - 2, w + 4, h + 4); if (lock) { hx.strokeStyle = '#ffcf6b'; hx.lineWidth = 1.5; hx.strokeRect(x - 3, y - 3, w + 6, h + 6); } const T = Math.max(u.max, u.hp + u.sh); v.sh = v.sh == null ? u.hp : Math.max(u.hp, v.sh - u.max * dt * .5); hx.fillStyle = '#ffd9a0'; hx.fillRect(x, y, w * v.sh / T, h); hx.fillStyle = ok ? col : '#8d9aa6'; hx.fillRect(x, y, w * u.hp / T, h); if (u.sh > 0) { hx.fillStyle = '#f2f6ff'; hx.fillRect(x + w * u.hp / T, y, w * u.sh / T, h); }
    if (big) { if (k > .7) { hx.fillStyle = '#0006'; for (let q = 250; q < u.max && u.kind === 'hero'; q += 250) hx.fillRect(x + w * q / T, y, 1, h); } hx.fillStyle = '#fff2'; hx.fillRect(x, y, w, h * .33); if (u.lvl && k > .6) { const r = 10 * (k + .4) / 1.4; hx.fillStyle = '#2b0709'; hx.beginPath(); hx.arc(x - r * .6, y + h / 2, r, 0, 7); hx.fill(); hx.strokeStyle = '#ffcf6b'; hx.lineWidth = 1.5; hx.stroke(); hx.fillStyle = '#fff3d8'; hx.font = `800 ${12 * r / 10 | 0}px ${UIF}`; hx.fillText(u.lvl, x - r * .6, y + h / 2 + 4 * r / 10); } }
    if (name) { const s = big ? u.D ? u.D.name : typeof BOSSES !== 'undefined' && BOSSES[u.boss]?.name || 'Guardian of the arena' : ok ? '' : 'Warded'; if (s) inkText(s, cx + 3, y - 5, ok ? foe ? u.team > 1 ? '#e6d0ff' : '#ffb3aa' : '#b6fff6' : '#dfe8ee', `700 ${Math.round(13 * Math.max(.88, k))}px ${UIF}`); } hx.globalAlpha = 1;
  }
}
/* numbers rise beside the body, not across the face */
function numbers(dt) {
  const S = shoulder(), P = sim.player, por = HH > W, m = {}; for (let i = texts.length - 1; i >= 0; i--) {
    const t = texts[i]; t.t += dt; if (t.t > .95) { texts.splice(i, 1); continue; } if (S && offCam(t.x, t.z)) continue; const own = t.own || t.to === P.id, num = t.kind === 'd'; const s = proj(t.x, S && num ? 1.75 : t.y, t.z); if (!s) continue; const D = S ? camDist(t.x, 1.5, t.z) : 14, z = S ? clamp(11 / D, .62, 1.05) : 1, k = t.t / .95, pop = t.t < .1 ? 1.6 - t.t * 6 : 1, sz = (num ? clamp(17 + Math.sqrt(t.n || 0) * .85, 18, 38) : 17) * t.z2 * pop * z; hx.globalAlpha = (k > .65 ? 1 - (k - .65) / .35 : 1) * (S && D > 34 ? .4 : 1);
    let x = s[0] + (t.vx || 0) * k, y = s[1] - 46 * Math.sin(k * 1.9) - 8; if (S && num) { const px = HH / (2 * Math.tan(cam.fov * Math.PI / 360) * D), key = t.to + (t.mine ? 'a' : 'b'), n = m[key] = (m[key] || 0) + 1, sd = own ? -1 : 1; x = s[0] + sd * (px * .75 + 15 * z + (own ? 0 : 8 * k)); y = s[1] - 34 * Math.sin(k * 1.7) * z - (n - 1) * 17 * z; } else if (S && own) { x = s[0]; y = Math.max(por ? 190 : 100, s[1] - 16 - 14 * k); }
    inkText(t.s, x, y, t.c, `800 ${sz | 0}px ${UIF}`, 4); hx.globalAlpha = 1;
  }
}
function reticle() {
  if (!shoulder() || inp.touch || !inp.locked || sim.player.dead) return; const P = sim.player, h = eye.hot, inR = h && dist(h, P) - h.r < P.D.range + (P.D.lunge || 0), c = h ? inR ? '#ff5a3a' : '#ffcf6b' : '#ffffff', r = h ? 9 : 12, x = W / 2, y = HH / 2; for (const [col, w] of [['#0009', 4.5], [c, 2]]) { hx.strokeStyle = col; hx.lineWidth = w; hx.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + (h ? Math.PI / 4 : 0), s = Math.sin(a), k = Math.cos(a); hx.moveTo(x + s * r, y + k * r); hx.lineTo(x + s * (r + 7), y + k * (r + 7)); } hx.stroke(); } hx.fillStyle = '#0009'; hx.beginPath(); hx.arc(x, y, 3, 0, 7); hx.fill(); hx.fillStyle = c; hx.beginPath(); hx.arc(x, y, 1.8, 0, 7); hx.fill();
}

/* ---------- pointing at things that are out of sight ----------
   Anything the rules add shows up here by itself: sim.shrines and sim.objectives are lists of { x, z, up, team, name }. */
const bossName = (u) => typeof BOSSES !== 'undefined' && BOSSES[u.boss]?.name || 'the arena guardian';
const shrinesOf = () => [...(sim.peaches || []).map(p => ({ x: p.x, z: p.z, up: p.up, kind: 'peach' })), ...[...(sim.shrines || []), ...(sim.objectives || [])].map(p => ({ x: p.x, z: p.z, up: p.up ?? p.active ?? true, team: p.team, kind: 'shrine', name: p.name }))];
let goal = null, siege = null; // what to do now, and the building of ours under attack
function markers() {
  if (!shoulder()) return; const P = sim.player, L = [], hurt = P.hp < P.max * .55; if (P.dead) return;
  for (const u of sim.units) { if (u.dead || u.team === P.team) continue; if (u.kind === 'hero' && !sim.unseen(u) && dist(u, P) < 20) L.push({ x: u.x, z: u.z, y: 1.4, c: '#ff4a3d', g: 'foe', n: 2 }); else if (u.kind === 'boss' && dist(u, P) < 60) L.push({ x: u.x, z: u.z, y: tallOf(u), c: '#c79bff', g: 'boss', n: 1 }); }
  if (siege) L.push({ x: siege.x, z: siege.z, y: 3, c: '#35d6c4', g: 'help', n: 3 }); for (const p of shrinesOf()) if (p.up && dist(p, P) < (hurt ? 45 : 22)) L.push({ x: p.x, z: p.z, y: 1.5, c: p.kind === 'peach' ? '#ff9dbb' : '#ffd76a', g: p.kind, n: 0 });
  if (goal && goal.x != null && !L.some(q => Math.hypot(q.x - goal.x, q.z - goal.z) < 2)) L.push({ x: goal.x, z: goal.z, y: (goal.y || 3) + .6, c: '#ffcf6b', g: 'goal', n: 1, on: 1 });
  const por = HH > W, used = []; L.sort((a, b) => b.n - a.n); for (const q of L.slice(0, 6)) {
    const s = proj(q.x, q.y, q.z), seen = s && s[0] > 24 && s[0] < W - 24 && s[1] > 30 && s[1] < HH - 20, d = dist(q, P); if (seen) { if (q.on && d > 15) { const y = Math.max(por ? 200 : 100, s[1] - 34); glyph('goal', s[0], y, 7, q.c, .9); inkText(Math.round(d) + ' m', s[0], y + 21, '#ffe9c0', `700 12px ${UIF}`); } continue; }
    const a = -angDiff(bearing({ x: camP.x, z: camP.z }, q), eye.yaw), fwd = Math.cos(a), rx = W / 2 - 30; let x = W / 2 + (fwd < -.6 ? Math.sign(Math.sin(a) || 1) * Math.max(.45, Math.abs(Math.sin(a))) : Math.sin(a)) * rx, y = HH * (por ? .5 : .47) - fwd * HH * (fwd > 0 ? por ? .2 : .24 : por ? .16 : .3); if (inp.touch) { if (x > W - 262 && y > HH - 268) y = Math.max(por ? HH - 285 : 84, HH - 285); if (!por && x < 80 && y < 190) y = 200; } while (used.some(u => Math.hypot(u[0] - x, u[1] - y) < 32)) y -= 33; used.push([x, y]);
    hx.save(); hx.translate(x, y); hx.rotate(a); hx.fillStyle = q.c; hx.strokeStyle = '#1a0506'; hx.lineWidth = 2; hx.beginPath(); hx.moveTo(0, -23); hx.lineTo(7, -13); hx.lineTo(-7, -13); hx.closePath(); hx.stroke(); hx.fill(); hx.restore(); hx.fillStyle = '#2b0709e0'; hx.beginPath(); hx.arc(x, y, 13, 0, 7); hx.fill(); hx.strokeStyle = q.c; hx.lineWidth = 2; if (q.g === 'help' || q.g === 'foe') hx.lineWidth += CALM ? 0 : 1 + Math.sin(clockT * 9); hx.stroke(); glyph(q.g, x, y, 6.5, q.c, 1);
  }
}
function glyph(g, x, y, r, c, a) { hx.save(); hx.globalAlpha = a; hx.translate(x, y); hx.fillStyle = c; hx.strokeStyle = '#1a0506'; hx.lineWidth = 2; hx.beginPath(); if (g === 'foe') { for (const s of [-1, 1]) { hx.moveTo(-s * r * .8, -r * .8); hx.lineTo(s * r * .8, r * .8); } hx.strokeStyle = c; hx.lineWidth = 2.6; hx.lineCap = 'round'; hx.stroke(); hx.restore(); return; } if (g === 'peach') { hx.arc(0, r * .15, r * .85, 0, 7); } else if (g === 'help') { hx.moveTo(-r, -r * .8); hx.lineTo(r, -r * .8); hx.lineTo(r * .85, r * .2); hx.lineTo(0, r); hx.lineTo(-r * .85, r * .2); hx.closePath(); } else if (g === 'boss') { hx.moveTo(-r, -r); hx.lineTo(-r * .35, -r * .3); hx.lineTo(r * .35, -r * .3); hx.lineTo(r, -r); hx.lineTo(r * .7, r * .5); hx.lineTo(0, r); hx.lineTo(-r * .7, r * .5); hx.closePath(); } else { hx.moveTo(0, -r * 1.15); hx.lineTo(r * .8, 0); hx.lineTo(0, r * 1.15); hx.lineTo(-r * .8, 0); hx.closePath(); } if (g === 'goal') hx.stroke(); hx.fill(); hx.restore(); }

/* ---------- what to do now: one short line, the most urgent thing first ---------- */
const COACH = [['far', 'WASD to walk, mouse to look around', 'Left thumb walks, drag on the right to look', () => inp.far > 7], ['hit', 'Left click to strike', 'Hold Attack to strike', () => inp.did & 1], ['cast', 'Q, E and R are your abilities', 'Tap an ability, or drag it to aim', () => inp.did & 2]]; let coach = 9;
function coachStart() { inp.far = 0; inp.did = 0; inp.px = inp.pz = null; coach = store.get('coached', false) && !sim.o.practice ? 9 : 0; }
function advise() {
  const P = sim.player; siege = null; if (sim.over || P.dead || !$('boon').hidden) return null; const hint = sim.hint && sim.hint(P); if (hint && hint.urgent) return hint; let near = 99; for (const e of sim.units) if (e.kind === 'hero' && !e.dead && e.team !== P.team) near = Math.min(near, dist(e, P));
  const up = shrinesOf().filter(p => p.up && p.kind === 'peach').sort((a, b) => dist(a, P) - dist(b, P))[0]; if (P.hp < P.max * .3 && near < 24) return up && dist(up, P) < 24 ? { s: 'Badly hurt: take the peach', x: up.x, z: up.z, y: 1.6, hot: 1 } : { s: 'Badly hurt: fall back', hot: 1 };
  siege = sim.units.filter(u => isTeam(u) && u.team === P.team && !u.dead && sim.t - u.dmgT < 2.5 && u.hp < u.max * .9 && sim.units.some(e => e.team !== P.team && e.kind === 'hero' && !e.dead && dist(e, u) < 12)).sort((a, b) => a.hp / a.max - b.hp / b.max)[0] || null; if (siege && (siege.hp < siege.max * .5 || siege.kind === 'core') && dist(siege, P) > 10) return { s: siege.kind === 'core' ? 'Defend your pagoda!' : 'Defend your guardian', x: siege.x, z: siege.z, y: 3, hot: 1 };
  if (coach < COACH.length) { if (COACH[coach][3]()) { if (++coach === COACH.length) store.set('coached', true); inp.did &= 2; } else return { s: COACH[coach][inp.touch ? 2 : 1] }; }
  if (sim.o.practice) return { s: 'Practice: everything recharges fast' }; if (hint) return hint; const B = sim.units.find(u => u.kind === 'boss' && !u.dead); if (B && dist(B, P) < 20) return { s: 'Bring down ' + bossName(B), x: B.x, z: B.z, y: tallOf(B) };
  const T = nextFoe(P); if (!T) return null; const d = dist(T, P), help = sim.units.some(m => !m.dead && m.team === P.team && m.kind === 'minion' && dist(m, T) < 11), n = sim.units.filter(u => u.kind === 'tower' && u.team !== P.team && !u.dead).length, who = T.kind === 'core' ? 'the enemy pagoda' : n > 1 ? 'the first guardian' : 'the last guardian', at = { x: T.x, z: T.z, y: T.kind === 'core' ? 8 : 5 };
  if (d < 15 && !help) return { s: 'Wait for your troops', ...at }; if (d < 15) return { s: `Strike ${who} now`, ...at }; return { s: `March on ${who}`, ...at };
}
let goalK = '', goalAt = -9; function goalLine(g) { const e = $('goal'); if (!g) { if (!e.hidden) e.hidden = true; goalK = ''; goal = null; return; } const k = g.s; if (k !== goalK && (clockT - goalAt > 1.4 || g.hot || !goalK)) { goalK = k; goalAt = clockT; e.lastElementChild.textContent = g.s; e.classList.toggle('hot', !!g.hot); e.classList.remove('new'); void e.offsetWidth; e.classList.add('new'); } if (e.hidden) e.hidden = false; goal = g; }

/* ---------- the map: north up, whatever shape the walkable ground has ---------- */
const mini = { id: null, c: null, x0: 0, z0: 0, w: 0, h: 0 };
function miniBase() { // walkable ground is wherever offEdge says so; its true extent is measured, not assumed
  const S = 90; let x0 = S, x1 = -S, z0 = S, z1 = -S; for (let z = -S; z <= S; z += 1.5) for (let x = -S; x <= S; x += 1.5) if (offEdge(x, z) <= 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } x0 -= 3; x1 += 3; z0 -= 3; z1 += 3;
  const r = 3, w = (x1 - x0) * r | 0, h = (z1 - z0) * r | 0, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), I = g.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = offEdge(x0 + (i + .5) / r, z0 + (j + .5) / r), k = (j * w + i) * 4, e = clamp(1 - Math.abs(d + .5) / 1.1, 0, 1), a = clamp(.5 - d * 1.5, 0, 1); I.data[k] = 216 + 39 * e; I.data[k + 1] = 185 + 40 * e; I.data[k + 2] = 138 + 30 * e; I.data[k + 3] = 255 * Math.max(a * .3, e * .75); } g.putImageData(I, 0, 0); Object.assign(mini, { id: MAP.id, c, x0, z0, w: x1 - x0, h: z1 - z0 });
}
function minimap() {
  if (mini.id !== MAP.id) miniBase(); const P = sim.player, por = HH > W, mh = Math.min(196, HH * (por ? .24 : .42)), mw = Math.min(150, W * .3), k = Math.min(mh / mini.h, mw / mini.w), w = mini.w * k, h = mini.h * k, mx = 10, my = 10, X = x => mx + 4 + (x - mini.x0) * k, Z = z => my + 4 + (z - mini.z0) * k, dot = (x, z, r, c, o) => { hx.fillStyle = c; hx.beginPath(); hx.arc(X(x), Z(z), r, 0, 7); hx.fill(); if (o) { hx.strokeStyle = '#1a0506'; hx.lineWidth = 1.3; hx.stroke(); } };
  mini.right = mx + w + 8; mini.low = my + h + 8; hx.fillStyle = '#2b0709b8'; hx.strokeStyle = '#b9812c'; hx.lineWidth = 1.5; hx.beginPath(); hx.roundRect(mx, my, w + 8, h + 8, 10); hx.fill(); hx.stroke(); hx.drawImage(mini.c, mx + 4, my + 4, w, h);
  if (shoulder() && !P.dead) { const a = eye.yaw, R = 20 * k, f = Math.min(.62, Math.atan(Math.tan(cam.fov * Math.PI / 360) * W / HH)), x = X(P.x), z = Z(P.z), g = hx.createRadialGradient(x, z, 1, x, z, R); g.addColorStop(0, '#fff6d8a0'); g.addColorStop(1, '#fff6d800'); hx.fillStyle = g; hx.beginPath(); hx.moveTo(x, z); hx.arc(x, z, R, Math.PI / 2 - a - f, Math.PI / 2 - a + f); hx.fill(); }
  for (const p of shrinesOf()) { if (p.kind === 'peach') { if (p.up) dot(p.x, p.z, 3.2, '#ff9dbb'); continue; } hx.globalAlpha = p.up ? 1 : .4; hx.fillStyle = p.team === 0 || p.team === 1 ? PAL.team[p.team] : '#ffd76a'; hx.save(); hx.translate(X(p.x), Z(p.z)); hx.rotate(Math.PI / 4); hx.fillRect(-3, -3, 6, 6); hx.restore(); hx.globalAlpha = 1; }
  for (const u of sim.units) { if (u.dead || u.kind === 'pet' || u.veil && u.team !== P.team) continue; const c = TEAMC(u); if (isTeam(u)) { const r = u.kind === 'core' ? 4.5 : 3.6, q = u.team === P.team && sim.t - u.dmgT < 1.5 && Math.sin(clockT * 12) > 0; hx.fillStyle = q ? '#fff' : c; hx.fillRect(X(u.x) - r, Z(u.z) - r, r * 2, r * 2); } else if (u.kind === 'boss') { hx.save(); glyph('boss', X(u.x), Z(u.z), 6, c, 1); hx.restore(); } else if (u !== P) dot(u.x, u.z, u.kind === 'hero' ? 4 : 1.4, c, u.kind === 'hero'); }
  if (goal && goal.x != null) { const r = 6 + (CALM ? 0 : 2.5 * ((clockT * 1.2) % 1)); hx.strokeStyle = goal.hot ? '#ff6a4a' : '#ffcf6b'; hx.lineWidth = 1.6; hx.beginPath(); hx.arc(X(goal.x), Z(goal.z), r, 0, 7); hx.stroke(); }
  if (!P.dead) { const a = shoulder() ? eye.yaw : P.dir; hx.save(); hx.translate(X(P.x), Z(P.z)); hx.rotate(Math.PI - a); hx.fillStyle = '#fff'; hx.strokeStyle = '#1a0506'; hx.lineWidth = 1.4; hx.beginPath(); hx.moveTo(0, -7); hx.lineTo(5, 5); hx.lineTo(0, 2.6); hx.lineTo(-5, 5); hx.closePath(); hx.stroke(); hx.fill(); hx.restore(); }
}

/* ---------- settings: one short panel, the same from the title and from the pause screen ---------- */
function settings(back) {
  const seg = (k, v, L) => `<div class="seg" data-k="${k}">${L.map(([a, t]) => `<button data-v='${JSON.stringify(a)}' aria-pressed="${a === v}">${t}</button>`).join('')}</div>`, row = (t, h) => `<div class="set"><b>${t}</b>${h}</div>`;
  dialog(`<h2>Settings</h2>${row('Camera', seg('cam', shoulder() ? 'shoulder' : 'over', [['shoulder', 'Behind the hero'], ['over', 'Overhead']]))}<div class="set" id="sens" ${shoulder() ? '' : 'hidden'}><b>Turning speed</b><input type="range" id="lk" min="0.4" max="2.2" step="0.1" value="${OPT.look}" aria-label="Turning speed"></div>${row('Aim help', seg('aim', OPT.aim, [[0, 'Off'], [1, 'Normal'], [1.8, 'Strong']]))}${row('Camera shake and sway', seg('calm', !!CALM, [[false, 'On'], [true, 'Off']]))}${row('Sound', seg('snd', Snd.on, [[true, 'On'], [false, 'Off']]))}${row('Music', seg('mus', Snd.music, [[true, 'On'], [false, 'Off']]))}<div class="row"><button class="main" data-a="x">Done</button></div>`, () => { back ? back() : $('dlg').hidden = true; });
  $('dbox').querySelectorAll('.seg').forEach(s => s.querySelectorAll('button').forEach(b => b.onclick = () => { const k = s.dataset.k, v = JSON.parse(b.dataset.v); if (k === 'snd') { if (Snd.on !== v) toggleSnd(); } else if (k === 'mus') { Snd.start(); Snd.setMusic(v); store.set('music', v); } else setOpt(k, v); if (k === 'cam') $('sens').hidden = !shoulder(); Snd.play('ui'); s.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === b)); }));
  $('lk').oninput = e => setOpt('look', +e.target.value);
}
