/* ============================================================
   WARDROBE — try on, wear, and see how to win the rest.
   The hero on the title stage is the mirror: tapping a card puts it on
   at once; something not yet won is only tried on.
   ============================================================ */
const WD = { tab: 'skin', on: null, pick: null, thumbs: {}, job: 0, turn: 0, spin: 0, k: 0, drag: null };
const TABS = [['skin', 'Outfit'], ['head', 'Head'], ['back', 'Back']];
/* a small picture of a scene, as a canvas */
function shotOf(s, c, w, h) { const rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, colorSpace: THREE.SRGBColorSpace }); gl.setRenderTarget(rt); gl.render(s, c); const px = new Uint8Array(w * h * 4); gl.readRenderTargetPixels(rt, 0, 0, w, h, px); gl.setRenderTarget(null); rt.dispose(); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), I = x.createImageData(w, h); for (let j = 0; j < h; j++) I.data.set(px.subarray((h - 1 - j) * w * 4, (h - j) * w * 4), j * w * 4); for (let i = 3; i < I.data.length; i += 4) I.data[i] = 255; x.putImageData(I, 0, 0); return cv; }
const shotStage = (bg) => { const s = new THREE.Scene(); s.background = new THREE.Color(bg); s.environment = scene.environment; const L = new THREE.DirectionalLight('#ffe9c8', 3); L.position.set(2, 4, 4); s.add(L, new THREE.HemisphereLight('#bfe0ff', '#7a5a40', 1.3)); return s; };
/* cards: outfits show the hero to the knee, trophies show the thing itself. Trophies look the same for every hero, so they are drawn once */
function cardShot(h, slot, v) {
  const key = slot === 'skin' ? h + v : 'w' + v; if (WD.thumbs[key]) return WD.thumbs[key]; const W0 = 168, H0 = slot === 'skin' ? 200 : 136, s = shotStage(slot === 'skin' ? '#6f8f98' : '#5b2a2a'), c = new THREE.PerspectiveCamera(22, W0 / H0, .1, 40); let m;
  if (slot === 'skin') { const r = new Rig(h, heroMaterial({ rim: '#ffd9a0', rimS: .9 })); dressUp(r, { skin: v }); s.add(r.root); r.root.rotation.y = .35; r.root.updateMatrixWorld(true); for (let i = 0; i < 30; i++) r.update(1 / 30, {}); r.root.updateMatrixWorld(true); r.B.head.getWorldPosition(tv); const big = h === 'bull' ? .5 : 0; c.position.set(tv.x * .6, tv.y - .1, 4.15 + big); c.lookAt(tv.x * .6, tv.y - .24, 0); m = shotOf(s, c, W0, H0); r.mesh.material.dispose(); r.wearM && r.wearM.dispose(); }
  else { const g = wearGeo(v), M = heroMaterial({ rim: '#ffd9a0', rimS: .8 }), o = new THREE.Mesh(g, M), back = GEARS[v].bone === 'chest'; g.computeBoundingBox(); const b = g.boundingBox.getCenter(V3()), z = g.boundingBox.getSize(V3()); o.position.set(-b.x, -b.y, -b.z); const p = new THREE.Group(); p.add(o); p.rotation.y = back ? Math.PI - .5 : .45; s.add(p); const R = Math.max(z.y, (z.x * .86 + z.z * .5) / (W0 / H0)) * .56; c.position.set(0, R * 1.1, R / Math.tan(11 * Math.PI / 180) + z.z * .4); c.lookAt(0, 0, 0); m = shotOf(s, c, W0, H0); M.dispose(); }
  return WD.thumbs[key] = m;
}
/* the cards on the current tab */
const wardList = () => WD.tab === 'skin' ? [0, 1, 2] : [null, ...Object.keys(TROPHIES).filter(k => TROPHIES[k].slot === WD.tab)];
function wardOpen() { WD.on = Object.assign({}, Wear.on(sel.hero)); WD.pick = WD.on[WD.tab] ?? (WD.tab === 'skin' ? 0 : null); wardrobe(); }
function wardrobe() {
  const h = sel.hero, L = wardList(), w = Wear.on(h), cur = w[WD.tab] ?? (WD.tab === 'skin' ? 0 : null), el = $('wr'); el.style.setProperty('--n', L.length > 3 ? 3 : 3);
  el.innerHTML = `<div class="seg" id="wtab">${TABS.map(([k, n]) => `<button data-v="${k}" aria-pressed="${k === WD.tab}">${n}</button>`).join('')}</div><div class="cards ${WD.tab}">${L.map(v => { const own = Wear.has(h, WD.tab, v), key = WD.tab + (WD.tab === 'skin' ? h : '') + v, isNew = own && v && !Wear.s.seen[key]; return `<button data-v="${v ?? ''}" class="${own ? '' : 'lock'} ${v === cur ? 'worn' : ''}" aria-pressed="${v === WD.pick}"><span class="pic"></span><b>${Wear.name(h, WD.tab, v)}</b>${v === cur ? '<em>Worn</em>' : isNew ? '<em class="new">New</em>' : own ? '' : '<em class="lk">Locked</em>'}</button>`; }).join('')}</div><div id="wsay" aria-live="polite"></div>`;
  el.querySelectorAll('#wtab button').forEach(b => b.onclick = () => { Snd.play('ui'); WD.tab = b.dataset.v; WD.spin = 0; WD.on = Object.assign({}, Wear.on(h)); WD.pick = WD.on[WD.tab] ?? (WD.tab === 'skin' ? 0 : null); mirror2(); wardrobe(); });
  el.querySelectorAll('.cards button').forEach(b => b.onclick = () => { const v = b.dataset.v === '' ? null : WD.tab === 'skin' ? +b.dataset.v : b.dataset.v; wardPick(v); });
  wardSay(); const job = ++WD.job; (async () => { for (const b of el.querySelectorAll('.cards button')) { const v = b.dataset.v; if (v === '') { b.querySelector('.pic').classList.add('none'); continue; } const key = WD.tab === 'skin' ? h + v : 'w' + v; if (!WD.thumbs[key]) await tick(); if (job !== WD.job || state !== 'menu') return; try { b.querySelector('.pic').replaceChildren(cardShot(h, WD.tab, WD.tab === 'skin' ? +v : v)); } catch (e) { console.warn(e); } } })();
  for (const v of L) if (v && Wear.has(h, WD.tab, v)) Wear.s.seen[WD.tab + (WD.tab === 'skin' ? h : '') + v] = 1; Wear.save(); wardLabel();
}
function wardSay() { const h = sel.hero, v = WD.pick, own = Wear.has(h, WD.tab, v), T = v && WD.tab !== 'skin' ? TROPHIES[v] : null; $('wsay').innerHTML = `<b>${Wear.name(h, WD.tab, v)}</b>${T ? `<span class="pow">${T.d}</span>` : WD.tab === 'skin' ? `<span>${LOOKS[h][v || 0].d || 'As he set out.'.replace('he', /fan|bone/.test(h) ? 'she' : 'he')}</span>` : `<span>No trophy, no extra power.</span>`}${own ? '' : `<span class="how">${Wear.how(h, WD.tab, v)}</span>`}`; }
function wardPick(v) { const h = sel.hero, own = Wear.has(h, WD.tab, v); WD.pick = v; WD.on[WD.tab] = v || undefined; Snd.play(own ? 'ui' : 'ui'); if (own) { Wear.put(h, WD.tab, v || undefined); if (stage) { fx.ring(MENU_AT.x, MENU_AT.z, 1.3, fx.col('#fff0c0', 1.5), fx.col('#ffb84a', 1), .5); } refreshPick(h); } mirror2(); wardrobe(); }
/* dress the hero on the stage */
function mirror2() { if (stage) dressUp(stage, WD.on && !$('sheet').hidden && $('sheet').dataset.k === 'wear' ? WD.on : Wear.on(sel.hero)); }
function refreshPick(h) { const b = document.querySelector(`#picks [data-h=${h}]`), c = b && b.querySelector('canvas'); if (c) c.replaceWith(thumb(h)); }
/* how many things are won but not looked at yet */
function wardLabel() { const h = sel.hero; let n = 0; for (const i of [1, 2]) if (Wear.has(h, 'skin', i) && !Wear.s.seen['skin' + h + i]) n++; for (const k in TROPHIES) if (Wear.s.won[k] && !Wear.s.seen[TROPHIES[k].slot + k]) n++; $('wearb').innerHTML = 'Wardrobe' + (n ? `<i>${n}</i>` : ''); $('wearb').setAttribute('aria-label', n ? `Wardrobe, ${n} new` : 'Wardrobe'); }
/* drag the hero round while the wardrobe is open */
addEventListener('pointerdown', e => { if (state === 'menu' && !$('sheet').hidden && $('sheet').dataset.k === 'wear' && !e.target.closest('#sheet')) { WD.drag = e.clientX; e.stopPropagation(); } }, { capture: true });
addEventListener('pointermove', e => { if (WD.drag != null) { WD.spin += (e.clientX - WD.drag) * .011; WD.drag = e.clientX; } }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { WD.drag = null; });
/* the camera for the wardrobe: whole figure, face, or back, clear of the panel */
function wardCam(dt) {
  const S = $('sheet'), open = state === 'menu' && !S.hidden && S.dataset.k === 'wear', e = 1 - Math.exp(-6 * dt); WD.k += ((open ? 1 : 0) - WD.k) * e; if (stage) { const t = open && WD.tab === 'back' ? 2.7 : 0; WD.turn += (t - WD.turn) * e; if (!open) WD.spin *= 1 - e; stage.turn = WD.turn + WD.spin; } if (WD.k < .003) return false;
  const por = HH > W, tall = sel.hero === 'bull' ? 1.12 : 1, f = { skin: [por ? 7.2 : 5.3, 1.24], head: [por ? 4.3 : 3.5, 1.9], back: [por ? 6.8 : 5.2, 1.4] }[WD.tab]; WD.d = lerp(WD.d ?? f[0], f[0] * tall, e); WD.y = lerp(WD.y ?? f[1], f[1] * tall, e); const m = MENU_AT, vh = 2 * WD.d * Math.tan(cam.fov * Math.PI / 360), b = S.getBoundingClientRect(), sh = por ? (b.height || HH * .5) / HH / 2 : 0, sw = por ? 0 : (b.width || 440) / W / 2, q = smooth(clamp(WD.k, 0, 1));
  ev1.copy(cam.position); ev2.set(m.x + vh * cam.aspect * sw, WD.y + .32, m.z + WD.d); ev3.set(m.x + vh * cam.aspect * sw, WD.y - vh * sh, m.z); cam.position.lerpVectors(ev1, ev2, q); return [q, ev3];
}
