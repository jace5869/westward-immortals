/* ============================================================
   ANIM — poses, two-hand weapon grip, footwork, and springy cloth/hair.
   Hands are placed by position (metres from the chest) and the weapon
   by direction; arms are solved to reach. R/L hands, W = [yaw, pitch, roll].
   ============================================================ */
const PK = { hp: 3, sp: 3, ch: 3, hd: 3, R: 3, L: 3, W: 3, g: 1, lR: 2, kR: 1, fR: 1, lL: 2, kL: 1, fL: 1, y: 1, pz: 1, ws: 1 }, PO = {}; let PN = 0; for (const k in PK) { PO[k] = PN; PN += PK[k]; }
const packPose = (o, base) => { const a = base ? base.slice() : new Float32Array(PN); for (const k in o) { const v = o[k], i = PO[k]; if (typeof v === 'number') a[i] = v; else for (let j = 0; j < v.length; j++) a[i + j] = v[j]; } return a; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), Q4 = () => new THREE.Quaternion();

const STYLES = {
  staff: { idle: { ch: [.05, -.3, 0], sp: [.05, -.12, 0], hp: [0, -.25, 0], hd: [0, .55, 0], R: [-.3, -.26, .1], L: [.12, -.12, .32], W: [.75, .42, 0], g: 1, lR: [.12, -.14], kR: .22, fR: -.1, lL: [-.32, .16], kL: .4, fL: -.08, y: -.05, ws: 1 }, off: .5,
    run: { ch: [.18, -.2, 0], sp: [.14, 0, 0], hd: [-.2, .25, 0], R: [-.34, -.32, -.12], L: [.2, -.2, .3], W: [2.6, .12, 0], g: 0 } },
  fists: { idle: { ch: [.04, -.35, 0], sp: [.05, -.12, 0], hp: [0, -.25, 0], hd: [0, .6, 0], R: [-.12, -.06, .3], L: [.16, .06, .42], W: [0, 0, 0], g: 0, lR: [.14, -.14], kR: .3, fR: -.14, lL: [-.36, .14], kL: .45, fL: -.08, y: -.06, ws: 1 }, off: 0,
    run: { ch: [.2, 0, 0], sp: [.16, 0, 0], hd: [-.2, 0, 0], R: [-.3, -.28, -.22], L: [.3, -.28, -.22] } },
  heavy: { idle: { ch: [.1, -.25, 0], sp: [.08, -.1, 0], hp: [0, -.2, 0], hd: [-.05, .45, 0], R: [-.36, -.36, .06], L: [.24, -.22, .32], W: [1.0, .34, 0], g: 1, lR: [.1, -.2], kR: .25, fR: -.1, lL: [-.3, .22], kL: .42, fL: -.1, y: -.06, ws: 1 }, off: .52,
    run: { ch: [.22, -.1, 0], sp: [.16, 0, 0], hd: [-.22, .15, 0], R: [-.36, -.12, .16], L: [.34, -.3, .05], W: [.1, 2.5, 0], g: 0 } },
  caster: { idle: { ch: [0, -.2, 0], sp: [.02, -.08, 0], hp: [0, -.12, 0], hd: [0, .3, 0], R: [-.3, -.3, .2], L: [.22, .02, .36], W: [0, 0, 0], g: 0, lR: [.08, -.06], kR: .1, fR: 0, lL: [-.14, .06], kL: .15, y: -.015, ws: 1 }, off: 0,
    run: { ch: [.12, 0, 0], sp: [.1, 0, 0], hd: [-.14, 0, 0], R: [-.36, -.38, -.22], L: [.36, -.38, -.22] } },
  fan: { idle: { ch: [0, -.2, 0], sp: [.02, -.08, 0], hp: [0, -.12, 0], hd: [.03, .3, 0], R: [-.36, -.1, .3], L: [.26, -.3, .2], W: [-.75, 1.05, 0], g: 0, lR: [.08, -.05], kR: .1, lL: [-.14, .05], kL: .15, y: -.015, ws: 1 }, off: 0,
    run: { ch: [.12, 0, 0], sp: [.1, 0, 0], hd: [-.14, 0, 0], R: [-.4, -.3, -.2], L: [.36, -.38, -.22], W: [-2.7, .1, 0] } },
};
/* soldiers: sabre and shield, and the standard held upright in both hands */
STYLES.sabre = { idle: { ch: [.06, -.4, 0], sp: [.04, -.1, 0], hp: [0, -.22, 0], hd: [0, .55, 0], R: [-.3, -.2, .14], L: [.2, .1, .3], W: [.45, .55, 0], g: 0, lR: [.12, -.14], kR: .25, fR: -.1, lL: [-.34, .16], kL: .45, fL: -.08, y: -.05, ws: 1 }, off: 0,
  run: { ch: [.16, -.2, 0], sp: [.1, 0, 0], hd: [-.14, .2, 0], R: [-.33, -.06, .02], L: [.2, .08, .3], W: [.25, 1.75, 0], g: 0 } };
STYLES.banner = { idle: { ch: [.02, -.12, 0], sp: [.02, -.05, 0], hp: [0, -.08, 0], hd: [0, .15, 0], R: [-.27, -.06, .2], L: [.1, -.2, .2], W: [0, 1.5, 0], g: 1, lR: [.06, -.1], kR: .12, fR: -.04, lL: [-.16, .1], kL: .2, fL: -.04, y: -.02, ws: 1 }, off: -.34,
  run: { ch: [.12, -.08, 0], sp: [.08, 0, 0], hd: [-.1, .08, 0], R: [-.25, 0, .24], L: [.1, -.2, .2], W: [0, 1.36, 0], g: 1 } };
const STANCE = { lR: [.45, -.16], kR: .25, fR: -.2, lL: [-.62, .14], kL: .7, fL: -.1, y: -.13 };
/* moves: [time 0..1, pose]; times past the last key hold it */
const MV = {
  staff: [
    [[0, {}], [.24, { ch: [0, -1, 0], hp: [0, -.35, 0], R: [-.42, .05, -.1], L: [-.1, .02, .32], W: [-1.9, .2, 0], ...STANCE }], [.42, { ch: [.12, .8, 0], hp: [0, .3, 0], R: [.02, -.02, .42], L: [.3, -.05, .22], W: [1.25, -.05, 0], pz: .16, ...STANCE }], [.7, { ch: [.1, .9, 0], R: [.1, -.05, .36], L: [.34, -.1, .1], W: [1.9, -.05, 0], pz: .12, ...STANCE }], [1, {}]],
    [[0, {}], [.26, { ch: [-.22, .3, 0], sp: [-.12, 0, 0], R: [-.12, .5, .02], L: [.12, .3, .15], W: [.1, 2.3, 0], ...STANCE }], [.42, { ch: [.45, -.1, 0], sp: [.2, 0, 0], R: [-.08, -.12, .46], L: [.06, -.02, .3], W: [0, -.35, 0], pz: .2, ...STANCE }], [.7, { ch: [.45, -.1, 0], sp: [.2, 0, 0], R: [-.08, -.16, .44], W: [0, -.32, 0], pz: .18, ...STANCE }], [1, {}]],
    [[0, { ry: 0 }], [.2, { ry: -.7, ch: [.1, -.5, 0], R: [-.4, .05, .1], W: [-1.4, .05, 0], g: 0, L: [.3, .1, -.2], ...STANCE }], [.62, { ry: 6.6, ch: [.12, .4, 0], R: [-.28, .02, .4], W: [-.4, 0, 0], g: 0, L: [.42, .15, -.25], y: -.2, ...STANCE }], [.8, { ry: 6.283, ch: [.12, .3, 0], R: [-.2, 0, .42], W: [.2, 0, 0], g: 0, ...STANCE }], [1, { ry: 6.283 }]]],
  heavy: [
    [[0, {}], [.3, { ch: [-.1, -1.05, 0], R: [-.45, .2, -.1], L: [-.1, .12, .3], W: [-1.8, .55, 0], ...STANCE }], [.46, { ch: [.25, .75, 0], sp: [.15, 0, 0], R: [.05, -.1, .5], L: [.32, -.1, .25], W: [1.2, -.2, 0], pz: .2, ...STANCE }], [.72, { ch: [.25, .9, 0], sp: [.15, 0, 0], R: [.1, -.15, .42], L: [.36, -.15, .12], W: [1.7, -.25, 0], pz: .15, ...STANCE }], [1, {}]],
    [[0, {}], [.3, { ch: [-.1, .95, 0], R: [.12, .05, .4], L: [.4, .1, .1], W: [1.9, .3, 0], ...STANCE }], [.46, { ch: [.2, -.7, 0], sp: [.1, 0, 0], R: [-.4, -.1, .36], L: [-.02, -.1, .46], W: [-1.15, -.1, 0], pz: .2, ...STANCE }], [.72, { ch: [.2, -.8, 0], R: [-.45, -.12, .2], L: [-.1, -.12, .42], W: [-1.6, -.1, 0], pz: .15, ...STANCE }], [1, {}]],
    [[0, {}], [.34, { ch: [-.4, 0, 0], sp: [-.2, 0, 0], R: [-.14, .58, .02], L: [.12, .4, .15], W: [0, 2.6, 0], y: .05, lR: [.3, -.16], lL: [-.3, .16] }], [.47, { ch: [.62, 0, 0], sp: [.35, 0, 0], R: [-.1, -.3, .46], L: [.1, -.16, .36], W: [0, -.4, 0], pz: .3, ...STANCE, y: -.24, kL: 1 }], [.75, { ch: [.6, 0, 0], sp: [.35, 0, 0], R: [-.1, -.32, .44], L: [.1, -.18, .36], W: [0, -.42, 0], pz: .28, ...STANCE, y: -.24, kL: 1 }], [1, {}]]],
  fists: [
    [[0, {}], [.18, { ch: [0, -.8, 0], R: [-.34, -.05, -.05], L: [.14, .1, .4], ...STANCE }], [.36, { ch: [.12, .75, 0], hp: [0, .3, 0], R: [-.02, .12, .62], L: [.3, -.05, .02], pz: .22, ...STANCE }], [.62, { ch: [.12, .75, 0], R: [-.02, .12, .62], L: [.3, -.05, .02], pz: .2, ...STANCE }], [1, {}]],
    [[0, {}], [.18, { ch: [0, .8, 0], R: [-.14, .1, .4], L: [.34, -.05, -.05], ...STANCE }], [.36, { ch: [.12, -.8, 0], hp: [0, -.3, 0], L: [.02, .14, .62], R: [-.3, -.05, .02], pz: .22, ...STANCE }], [.62, { ch: [.12, -.8, 0], L: [.02, .14, .62], R: [-.3, -.05, .02], pz: .2, ...STANCE }], [1, {}]],
    [[0, { ry: 0 }], [.2, { ry: -.5, ch: [.05, -.4, 0], R: [-.2, -.2, .1], L: [.2, -.2, .1], y: -.2, ...STANCE }], [.42, { ry: 6.283, ch: [.2, 0, 0], sp: [.12, 0, 0], R: [-.12, .12, .58], L: [.12, .12, .58], pz: .35, ...STANCE, y: -.16 }], [.75, { ry: 6.283, ch: [.2, 0, 0], sp: [.12, 0, 0], R: [-.12, .12, .58], L: [.12, .12, .58], pz: .32, ...STANCE, y: -.16 }], [1, { ry: 6.283 }]]],
  caster: [
    [[0, {}], [.2, { ch: [0, -.6, 0], R: [-.36, .12, -.08], L: [.18, .1, .36] }], [.34, { ch: [.08, .5, 0], R: [-.06, .16, .58], L: [.3, -.12, .06], pz: .06, lR: [.3, -.08], lL: [-.3, .08], kL: .3 }], [.65, { ch: [.08, .5, 0], R: [-.06, .16, .56], L: [.3, -.12, .06] }], [1, {}]],
    [[0, {}], [.2, { ch: [0, .6, 0], L: [.36, .12, -.08], R: [-.18, .1, .36] }], [.34, { ch: [.08, -.5, 0], L: [.06, .16, .58], R: [-.3, -.12, .06], pz: .06, lR: [.3, -.08], lL: [-.3, .08], kL: .3 }], [.65, { ch: [.08, -.5, 0], L: [.06, .16, .56], R: [-.3, -.12, .06] }], [1, {}]],
    [[0, {}], [.22, { ch: [-.12, 0, 0], R: [-.46, .24, .16], L: [.46, .24, .16], y: .04 }], [.36, { ch: [.2, 0, 0], R: [-.12, .1, .56], L: [.12, .1, .56], pz: .1, lR: [.35, -.08], lL: [-.4, .08], kL: .45, y: -.06 }], [.68, { ch: [.2, 0, 0], R: [-.12, .1, .54], L: [.12, .1, .54], lR: [.35, -.08], lL: [-.4, .08], kL: .45, y: -.06 }], [1, {}]]],
  fan: [
    [[0, {}], [.22, { ch: [0, -.8, 0], R: [-.45, .2, -.05], W: [-1.9, .8, 0] }], [.38, { ch: [.08, .6, 0], R: [.12, .02, .5], W: [1.1, .1, 0], pz: .06, lR: [.3, -.06], lL: [-.3, .06], kL: .3 }], [.7, { ch: [.08, .7, 0], R: [.2, 0, .42], W: [1.6, 0, 0] }], [1, {}]],
    [[0, {}], [.2, { ch: [0, .7, 0], R: [.2, .1, .36], W: [1.7, .3, 0] }], [.38, { ch: [.05, -.6, 0], R: [-.42, .12, .36], W: [-1.1, .3, 0], pz: .06, lR: [.3, -.06], lL: [-.3, .06], kL: .3 }], [.7, { ch: [.05, -.7, 0], R: [-.48, .1, .2], W: [-1.6, .3, 0] }], [1, {}]],
    [[0, { ry: 0 }], [.2, { ry: -.5, R: [-.4, .3, .05], W: [-1, 1.6, 0], L: [.4, .2, .1] }], [.46, { ry: 6.283, ch: [.2, 0, 0], R: [-.08, .1, .56], W: [0, .1, 0], L: [.42, .15, -.15], pz: .1, lR: [.3, -.06], lL: [-.3, .06], kL: .3 }], [.72, { ry: 6.283, ch: [.2, 0, 0], R: [-.08, .04, .54], W: [0, -.2, 0], L: [.42, .15, -.15] }], [1, { ry: 6.283 }]]],
  // shared ability motions
  thrust: [[0, {}], [.28, { ch: [0, -1.05, 0], R: [-.42, .02, -.2], L: [-.02, .05, .3], W: [0, 0, 0], g: 1, ...STANCE }], [.36, { ch: [.15, .5, 0], R: [-.05, .08, .6], L: [.15, .05, .3], W: [0, 0, 0], g: 0, pz: .3, ...STANCE }], [.8, { ch: [.15, .5, 0], R: [-.05, .08, .58], L: [.3, .05, -.1], W: [0, 0, 0], g: 0, pz: .28, ...STANCE }], [1, {}]],
  raise: [[0, {}], [.3, { ch: [-.25, 0, 0], sp: [-.1, 0, 0], hd: [-.28, 0, 0], R: [-.47, .4, .16], L: [.48, .36, .16], W: [0, 1.5, 0], g: 0, y: .05, lR: [.2, -.12], lL: [-.2, .12] }], [.5, { ch: [.25, 0, 0], sp: [.12, 0, 0], R: [-.22, .02, .5], L: [.26, .02, .5], W: [0, .2, 0], g: 0, ...STANCE }], [.85, { ch: [.22, 0, 0], R: [-.22, .02, .48], L: [.26, .02, .48], W: [0, .2, 0], g: 0, ...STANCE }], [1, {}]],
  roar: [[0, {}], [.22, { ch: [.4, 0, 0], sp: [.2, 0, 0], hd: [.3, 0, 0], R: [-.2, -.1, .35], L: [.2, -.1, .35], g: 0, y: -.15, ...STANCE }], [.42, { ch: [-.4, 0, 0], sp: [-.25, 0, 0], hd: [-.5, 0, 0], R: [-.62, .02, .05], L: [.62, .02, .05], W: [-1.2, .5, 0], g: 0, ...STANCE, y: -.08 }], [.85, { ch: [-.38, 0, 0], sp: [-.25, 0, 0], hd: [-.45, 0, 0], R: [-.62, .05, .05], L: [.62, .05, .05], W: [-1.2, .5, 0], g: 0, ...STANCE, y: -.08 }], [1, {}]],
  eat: [[0, {}], [.2, { L: [.06, .3, .34], hd: [.1, .1, 0], g: 0, ch: [-.1, .2, 0] }], [.35, { L: [.03, .24, .3], hd: [.3, 0, 0], g: 0 }], [.5, { L: [.08, .34, .32], hd: [-.1, 0, 0], g: 0 }], [.7, { L: [.03, .24, .3], hd: [.3, 0, 0], g: 0 }], [1, {}]],
  puff: [[0, {}], [.3, { L: [.04, .3, .32], hd: [.1, .1, 0], g: 0 }], [.6, { L: [.12, .3, .5], hd: [.25, 0, 0], ch: [.15, 0, 0], g: 0 }], [1, {}]],
  spin: [[0, { ry: 0 }], [.7, { ry: 12.566, lR: [-1.5, -.2], kR: .1, R: [-.5, .15, 0], L: [.5, .15, 0], W: [-1.5, 0, 0], g: 0, y: .1, ch: [.1, 0, 0] }], [1, { ry: 12.566 }]],
  slam: [[0, {}], [.3, { ch: [-.4, 0, 0], sp: [-.2, 0, 0], R: [-.14, .58, .0], L: [.12, .4, .15], W: [0, 2.7, 0], y: .06 }], [.42, { ch: [.65, 0, 0], sp: [.35, 0, 0], R: [-.1, -.32, .46], L: [.1, -.18, .36], W: [0, -.42, 0], pz: .3, ...STANCE, y: -.24, kL: 1 }], [.85, { ch: [.6, 0, 0], sp: [.35, 0, 0], R: [-.1, -.32, .44], L: [.1, -.18, .36], W: [0, -.42, 0], pz: .28, ...STANCE, y: -.24, kL: 1 }], [1, {}]],
  dash: { ch: [.35, .15, 0], sp: [.3, 0, 0], hd: [-.4, 0, 0], R: [-.3, -.18, -.42], L: [.12, .05, .5], W: [2.9, .1, 0], g: 0, lR: [.95, -.05], kR: .35, fR: .5, lL: [-1.15, .05], kL: 1.1, y: -.16 },
  leap: { ch: [-.2, 0, 0], sp: [-.1, 0, 0], hd: [.1, 0, 0], R: [-.16, .55, -.05], L: [.14, .42, .1], W: [0, 2.5, 0], g: 1, lR: [-.3, -.15], kR: 1.5, lL: [-1.2, .15], kL: 1.7, y: 0 },
  glide: { ch: [.1, 0, 0], sp: [.05, 0, 0], hd: [-.15, 0, 0], R: [-.52, .12, -.12], L: [.52, .12, -.12], W: [-2.4, .2, 0], g: 0, lR: [-.3, -.1], kR: 1.1, lL: [-.9, .1], kL: 1.4, y: 0 },
  belly: { ch: [.9, 0, 0], sp: [.45, 0, 0], hd: [-.9, 0, 0], R: [-.7, .1, .1], L: [.7, .1, .1], W: [-1.4, 0, 0], g: 0, lR: [.8, -.4], kR: .5, lL: [.8, .4], kL: .5, hp: [.5, 0, 0], y: 0 },
  air: { ch: [-.5, .2, 0], sp: [-.3, 0, 0], hd: [-.4, 0, 0], R: [-.6, .2, .1], L: [.6, .15, .2], W: [-1, .8, 0], g: 0, lR: [-.7, -.3], kR: .6, lL: [-.3, .3], kL: .9, y: 0 },
  stun: { ch: [.35, 0, .1], sp: [.15, 0, 0], hd: [.4, .1, .15], R: [-.3, -.42, .1], L: [.3, -.42, .1], W: [.2, -.5, 0], g: 0, lR: [.05, -.12], kR: .3, lL: [-.15, .12], kL: .4, y: -.07 },
};
const ABANIM = { wukong: ['thrust', 'puff', 'leap', 'roar'], tang: ['dash', 'spin', 'raise', 'roar'], sha: ['roar', 'slam', 'dash', 'raise'], bajie: ['slam', 'eat', 'dash', 'leap'], dragon: [['caster', 2], 'raise', 'dash', 'raise'], fan: [['fan', 0], ['fan', 2], 'dash', 'raise'], bull: ['slam', 'roar', 'dash', 'raise'], bone: ['raise', ['caster', 0], ['caster', 2], 'raise'] };
/* the Bone Spirit keeps her hand on whoever she feeds on; the pull comes in pulses */
MV.drain = [0, 1, 2].map(i => { const o = { hd: [-.08, .1, 0], lR: [.34, -.1], kR: .16, lL: [-.36, .1], kL: .36, y: -.05 }; return [[0, { ch: [.1, .34, 0], R: [-.16, .1, .55], L: [.33, -.14, .2], ...o }], [.45, { ch: [-.04, .2, .03 * (i - 1)], sp: [-.05, 0, 0], R: [-.2, .17 + i * .02, .44], L: [.36, -.04, .14], ...o }], [1, { ch: [.1, .34, 0], R: [-.16, .1, .55], L: [.33, -.14, .2], ...o }]]; });

MV.sabre = [
  [[0, {}], [.24, { ch: [0, -.85, 0], hp: [0, -.3, 0], R: [-.46, .26, -.06], L: [.16, -.02, .4], W: [-1.5, .9, 0], ...STANCE }], [.42, { ch: [.14, .65, 0], hp: [0, .25, 0], R: [.1, -.06, .5], L: [.3, -.1, .16], W: [1.15, -.15, 0], pz: .14, ...STANCE }], [.7, { ch: [.12, .75, 0], R: [.2, -.1, .4], L: [.32, -.1, .12], W: [1.7, -.2, 0], pz: .1, ...STANCE }], [1, {}]],
  [[0, {}], [.24, { ch: [0, .7, 0], R: [.2, .1, .34], L: [.34, -.05, .1], W: [1.8, .4, 0], ...STANCE }], [.42, { ch: [.1, -.6, 0], hp: [0, -.2, 0], R: [-.42, .02, .4], L: [.12, -.02, .42], W: [-1.1, .1, 0], pz: .14, ...STANCE }], [.7, { ch: [.1, -.7, 0], R: [-.48, -.04, .24], L: [.1, -.02, .42], W: [-1.6, .05, 0], pz: .1, ...STANCE }], [1, {}]],
  [[0, {}], [.2, { ch: [.1, -.5, 0], L: [.1, .02, .56], R: [-.3, .3, -.1], W: [0, 1.9, 0], pz: .12, ...STANCE }], [.34, { ch: [-.2, -.2, 0], sp: [-.1, 0, 0], L: [.14, -.02, .46], R: [-.2, .5, .02], W: [0, 2.3, 0], pz: .1, ...STANCE }], [.48, { ch: [.42, .2, 0], sp: [.2, 0, 0], L: [.24, -.1, .2], R: [-.06, -.14, .48], W: [0, -.35, 0], pz: .2, ...STANCE, y: -.18 }], [.74, { ch: [.4, .2, 0], sp: [.2, 0, 0], L: [.24, -.1, .2], R: [-.06, -.16, .46], W: [0, -.32, 0], pz: .18, ...STANCE, y: -.18 }], [1, {}]]];
MV.banner = [0, .12, -.12].map(a => [[0, {}], [.22, { ch: [-.2, a, 0], sp: [-.08, 0, 0], hd: [-.15, 0, 0], R: [-.24, .24, .1], W: [a, 1.78, 0], g: 1, y: .03 }], [.42, { ch: [.26, -a, 0], sp: [.12, 0, 0], R: [-.16 + a * .3, .06, .46], W: [-a, .8, 0], g: 1, pz: .1, lR: [.4, -.12], kR: .2, lL: [-.5, .12], kL: .6, y: -.1 }], [.72, { ch: [.24, -a, 0], sp: [.12, 0, 0], R: [-.16 + a * .3, .05, .44], W: [-a, .86, 0], g: 1, pz: .08, lR: [.4, -.12], kR: .2, lL: [-.5, .12], kL: .6, y: -.1 }], [1, {}]]);
MV.die = { ch: [-.55, .35, .12], sp: [-.3, 0, 0], hd: [-.55, .25, 0], R: [-.58, .22, -.12], L: [.56, .3, -.04], W: [-1.3, -.5, .6], g: 0, lR: [-.55, -.28], kR: 1.0, fR: .3, lL: [.25, .3], kL: .55, fL: .3, y: -.12 };
/* ---- arms that keep out of the body (all heroes but Wukong and Bajie, whose old arms the owner likes) ----
   x, f, b: half width, front and back of the trunk in metres from the chest joint; g: thickness of the forearm with what it wears. */
const ARMS = {
  tang: { x: .17, f: .2, b: .13, g: .075 }, sha: { x: .2, f: .2, b: .14, g: .075 }, dragon: { x: .17, f: .16, b: .13, g: .07 },
  fan: { x: .15, f: .15, b: .11, g: .06 }, bull: { x: .24, f: .23, b: .18, g: .09 }, bone: { x: .15, f: .14, b: .11, g: .06 },
};
/* Shoulder armour follows the arm only part of the way, and wide sleeves hang by their weight: each gets a bone of its own (pad, slv), put in when a hero's file is read.
   Pieces are found by their shape: whole loose parts that hang on the upper arm and stand out from it, or on the forearm and reach far back. */
/* the bone a corner belongs to most, by its name before loosen: colours and pictures are chosen by it */
const boneNames = spec => spec.bones.map(b => b[0].replace(/^pad/, 'armU').replace(/^slv/, 'armL'));
function mainBone(names, J, W, i) { let best = '', m = -1; for (let c = 0; c < 4; c++) { const n = names[J[i * 4 + c]]; let q = 0; for (let k = 0; k < 4; k++) if (names[J[i * 4 + k]] === n) q += W[i * 4 + k]; if (q > m) { m = q; best = n; } } return best; }
function loosen(id, g, spec) {
  if (!ARMS[id]) return; const R = spec.R, A = g.attributes, N = A.position.count, I = g.index.array, up = new Int32Array(N).map((_, i) => i), f = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, at = new Map();
  if (!spec.bones.some(b => b[0] === 'padR')) spec.bones = [...spec.bones, ['padR', 'chest', [-R.sh, R.shY, 0]], ['padL', 'chest', [R.sh, R.shY, 0]], ['slvR', 'armLR', [0, -R.al * .85, 0]], ['slvL', 'armLL', [0, -R.al * .85, 0]]];
  const { B, list } = makeBones(spec), ix = {}; list.forEach((b, i) => ix[b.name] = i); bindPose(B); B.hips.updateMatrixWorld(true);
  for (let i = 0; i < N; i++) { const k = [0, 1, 2].map(c => Math.round(A.position.getComponent(i, c) * 2000)).join(); const j = at.get(k); if (j === undefined) at.set(k, i); else up[f(i)] = f(j); } for (let i = 0; i < I.length; i += 3) { up[f(I[i])] = f(I[i + 1]); up[f(I[i + 2])] = f(I[i + 1]); }
  const inv = {}, v = V3(), P = {}; for (const b of ['armUR', 'armUL', 'armLR', 'armLL']) inv[b] = B[b].matrixWorld.clone().invert();
  const w = (i, b) => { let q = 0; for (let k = 0; k < 4; k++) if (A.skinIndex.getComponent(i, k) === ix[b]) q += A.skinWeight.getComponent(i, k); return q; };
  for (let i = 0; i < N; i++) { const c = P[f(i)] ||= { n: 0, UR: 0, UL: 0, LR: 0, LL: 0, v: [] }; c.n++; c.v.push(i); for (const k of ['UR', 'UL', 'LR', 'LL']) c[k] += w(i, 'arm' + k); }
  for (const c of Object.values(P)) for (const s of ['R', 'L']) {
    if (c['U' + s] > c.n * .8) { let out = 0, y = 0; for (const i of c.v) { v.fromBufferAttribute(A.position, i).applyMatrix4(inv['armU' + s]); out = Math.max(out, Math.hypot(v.x, v.z)); y += v.y / c.n; } if (out > .085 && y > -.17) for (const i of c.v) for (let k = 0; k < 4; k++) if (A.skinIndex.getComponent(i, k) === ix['armU' + s]) A.skinIndex.setComponent(i, k, ix['pad' + s]); }
    else if (c['L' + s] > c.n * .5) { let far = 0; for (const i of c.v) far = Math.min(far, v.fromBufferAttribute(A.position, i).applyMatrix4(inv['armL' + s]).z); if (far > -.17) continue;
      for (const i of c.v) { const q = w(i, 'armL' + s); if (q < .05) continue; v.fromBufferAttribute(A.position, i).applyMatrix4(inv['armL' + s]); const t = smooth((-v.y - .01) / .13) * q; let k0 = -1, k1 = -1; for (let k = 0; k < 4; k++) { const j = A.skinIndex.getComponent(i, k); if (j === ix['armL' + s]) k0 = k; else if (k1 < 0 && A.skinWeight.getComponent(i, k) < .004) k1 = k; } if (k0 < 0) continue; if (t > q * .98 || k1 < 0) { if (t > q * .5) A.skinIndex.setComponent(i, k0, ix['slv' + s]); } else { A.skinWeight.setComponent(i, k0, q - t); A.skinIndex.setComponent(i, k1, ix['slv' + s]); A.skinWeight.setComponent(i, k1, t); } } }
  }
}
/* each one's own way to stand and run; what is not named comes from the style */
const POISE = {
  tang: { idle: { ch: [.03, -.16, 0], sp: [.04, -.05, 0], hp: [0, -.14, 0], hd: [0, .26, 0], R: [-.25, -.2, .24], L: [.2, .03, .42] } },
  sha: { idle: { ch: [.03, -.1, 0], sp: [.04, -.04, 0], hp: [0, -.1, 0], hd: [0, .2, 0], R: [-.42, -.13, .2], L: [.38, -.36, .1], W: [0, 1.5, 0], g: 0 }, run: { R: [-.42, -.26, .02], L: [.38, -.24, .16], W: [2.75, .1, 0] } },
  dragon: { idle: { ch: [0, -.1, 0], sp: [.02, -.04, 0], hp: [0, -.08, 0], hd: [0, .16, 0], R: [-.36, -.34, .1], L: [.27, -.08, .36] } },
  fan: { idle: { ch: [0, -.1, 0], sp: [.02, -.04, 0], hp: [0, -.08, 0], hd: [.03, .17, 0], R: [-.34, -.08, .32], L: [.34, -.34, .1] } },
  bull: { idle: { ch: [.1, -.1, 0], sp: [.08, -.05, 0], hp: [0, -.1, 0], hd: [-.08, .2, 0], R: [-.5, -.34, .16], L: [.48, -.34, .16], W: [-.5, -.5, 0], g: 0 }, run: { R: [-.48, -.14, .16], L: [.46, -.28, .1], W: [-.1, 2.5, 0] } },
  bone: { idle: { ch: [0, .1, 0], sp: [.02, .04, 0], hp: [0, .08, 0], hd: [0, -.16, 0], R: [-.27, -.04, .36], L: [.36, -.34, .1] } },
};
const tv = V3(), tv2 = V3(), tv3 = V3(), tv4 = V3(), tq = Q4(), tq2 = Q4(), tq3 = Q4(), te = new THREE.Euler(), aT = V3(), aN = V3(), aP = V3(), aQ = V3(), aC = V3(), aE = V3(), aM = V3(), aF = V3(), aX = V3(), aY = V3(), aZ = V3(), aV = V3(), YN = V3(0, -1, 0), tm = new THREE.Matrix4();
class Rig {
  constructor(id, mat) {
    const S = getSculpt(id), { B, list } = makeBones(S.spec); this.S = S; this.B = B; this.id = id; this.style = S.def.style; this.R = S.spec.R; bindPose(B);
    this.mesh = new THREE.SkinnedMesh(S.geo, S.pack && !(mat && mat.transparent) ? brocade(mat || heroMaterial()) : mat || heroMaterial()); this.mesh.add(B.hips); this.mesh.updateMatrixWorld(true); this.mesh.bind(new THREE.Skeleton(list)); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.root = new THREE.Group(); this.root.add(this.mesh); { const U = this.mesh.material.userData.U, t = faceTex(id, S.def); if (U && t) { U.uFace.value = t; U.uEye.value = S.def.eyeGlow ?? .22; } this.U = U; if (U && U.uHeadB && S.pack) U.uHeadB.value = list.indexOf(B.head); if (U && U.uPaint && S.pack && HEROES[id]) { U.uPaint.value = Pack.face(id); U.uSilk.value = Pack.silk(id); U.uSilkA.value = .85; U.uEyeG.value = id === 'bull' ? 5 : 0; } } this.blink = 2 + Math.random() * 3; if (S.def.ink === 1 && !this.mesh.material.transparent) { const k = this.ink = new THREE.SkinnedMesh(S.geo, inkMaterial(S.pack ? list.indexOf(B.head) : -1)); k.frustumCulled = false; k.bind(this.mesh.skeleton, this.mesh.bindMatrix); this.mesh.add(k); } /* inked(false) hides the line while the hero dissolves */ if (S.parts) dressRig(this); this.A = ARMS[id]; { const o = POISE[id] || {}; this.idle = packPose(o.idle || {}, packPose(STYLES[this.style].idle)); this.run = packPose(o.run || {}, packPose(STYLES[this.style].run, this.idle)); } this.cur = this.idle.slice(); this.tgt = this.idle.slice(); this.ph = Math.random() * 6; this.t = Math.random() * 10; this.ry = 0;
    this.dyn = list.filter(b => b.userData.dyn).map(b => { const d = b.userData.dyn, i = +b.name.match(/\d+$/)[0], be = d.bend || [0, 0, 0], dir = V3(d.out[0] + be[0] * i, d.out[1] + be[1] * i, d.out[2] + be[2] * i).normalize(); return { b, len: d.len, dir, world: d.world, stiff: d.stiff, i, root: i ? null : b.parent, tip: V3(), vel: V3(), init: false }; }); let r = null; for (const d of this.dyn) { if (d.root) r = d.root; d.root = r; }
    this.keys = {}; if (S.rigged) S.rigged(this);
  }
  /* hands that go up go past the face, not through it */
  wide(a) { if (this.A) for (const [i, o] of [[PO.R, -1], [PO.L, 1]]) { const y = a[i + 1]; if (y > .24 && this.B.weapon && a[i] * o < .42) { a[i] = o * lerp(a[i] * o, .42, smooth((y - .2) / .2)); a[i + 1] = Math.min(y, .46); } } return a; }
  sample(keys, p) { // keyed move -> this.tgt
    let K = this.keys[keys.id ||= ++Rig.n]; if (!K) K = this.keys[keys.id] = keys.map(([t, o]) => { const { ry = 0, ...q } = o; return [t, this.wide(packPose(q, this.idle)), ry]; });
    let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], f = smooth((p - a[0]) / (b[0] - a[0])); for (let k = 0; k < PN; k++) this.tgt[k] = lerp(a[1][k], b[1][k], f); this.ry = lerp(a[2], b[2], f);
  }
  /* s: {moving, act:{n,t,d}, dash, dodge, air, stun, x-rate} */
  update(dt, s) {
    this.t += dt; const T = this.tgt, c = this.cur, O = PO, t = this.t; let rate = 13; this.ry = 0; const mv = s.moving || 0; let legs = mv > .3, k = legs ? 1 : 0;
    for (let i = 0; i < PN; i++) T[i] = k ? this.run[i] : this.idle[i];
    const br = Math.sin(t * 1.9); if (!k) { T[O.R + 1] += br * .012; T[O.L + 1] += br * .014; T[O.ch] += br * .02; T[O.y] += br * .006; T[O.hd + 1] += Math.sin(t * .6) * .1; }
    const a = s.act; let mvset = null; if (a) { const p = clamp(a.t / a.d, 0, 1); if (a.n.startsWith('atk')) mvset = this.id === 'bone' ? MV.drain[+a.n[3]] : MV[this.style][+a.n[3]]; else if (a.n.startsWith('ab')) { let q = (ABANIM[this.id] || [])[+a.n[2]]; if (Array.isArray(q)) mvset = MV[q[0]][q[1]]; else if (q && Array.isArray(MV[q])) mvset = MV[q]; } if (mvset) { this.sample(mvset, p); rate = 26; } }
    if (s.dash) { const P = s.belly ? MV.belly : s.h ? (this.A && !STYLES[this.style].idle.g ? MV.glide : MV.leap) : MV.dash; const q = this.pd || (this.pd = {}), key = s.belly ? 'b' : s.h ? 'l' : 'd'; T.set(q[key] || (q[key] = this.wide(packPose(P, this.idle)))); rate = 24; legs = false; if (s.dodge) this.ry = 0; this.flip = s.h && !s.belly ? (s.dp * TAU) : s.dodge ? s.dp * TAU : 0; } else this.flip = 0;
    if (s.air) { T.set(this.pa || (this.pa = packPose(MV.air, this.idle))); rate = 14; legs = false; } else if (s.stun) { T.set(this.ps || (this.ps = packPose(MV.stun, this.idle))); T[O.hd + 2] += Math.sin(t * 5) * .15; rate = 12; legs = false; }
    // footwork
    if (legs) {
      this.ph += dt * mv * 1.75 / Math.max(.6, this.R.hip * (s.scale || 1)); const w = this.ph, A = Math.min(1, mv / 5) * .85 + .1, sn = Math.sin(w), cs = Math.cos(w), up = mvset ? .75 : 1; const L = (q, off) => { const si = Math.sin(w + off), co = Math.cos(w + off); T[O['l' + q]] = -si * A * .95 * up - .12; T[O['k' + q]] = (.25 + Math.max(0, co) * 1.35) * A; T[O['f' + q]] = clamp(si * .5, -.3, .5); }; L('R', 0); L('L', Math.PI); T[O.lR + 1] = -.06; T[O.lL + 1] = .06;
      T[O.y] = -.06 + Math.abs(cs) * .055 * A; if (!mvset) { T[O.hp + 1] = sn * .16 * A; T[O.ch + 1] += -sn * .3 * A; if (this.style === 'fists' || this.style === 'caster') { T[O.R + 2] = .12 + sn * .3 * A; T[O.L + 2] = .12 - sn * .3 * A; } else T[O.L + 2] += sn * .1; } rate = Math.max(rate, 18);
    }
    if (this.U) { this.blink -= dt; if (this.blink < -.12) this.blink = 1.6 + Math.random() * 3.5; const at = a && (a.n[1] === 'b' || a.t / a.d > .12); this.U.uMood.value = s.stun || s.air ? 1 : at || s.dash ? 2 : this.blink < 0 ? 1 : 0; if (this.ink) this.ink.visible = !(this.U.uDis.value > 0) && !this.noInk; }
    if (this.S.def.troop) rate = this.troop(dt, s, rate);
    const f = 1 - Math.exp(-rate * dt); for (let i = 0; i < PN; i++) c[i] += (T[i] - c[i]) * f; this.apply(dt); if (this.worn && this.worn.length) wearLive(this, mv);
  }
  /* soldiers flinch when struck (the hit flash tells us) and crumple when they fall */
  troop(dt, s, rate) {
    const T = this.tgt, O = PO, fl = this.U ? this.U.uFlash.value : 0; if (fl > (this.fl0 || 0) + .2) this.hitT = .26; this.fl0 = fl;
    if (s.moving === undefined && s.stun) { T.set(this.pdie || (this.pdie = packPose(MV.die, this.idle))); return 16; }
    if (this.hitT > 0) { this.hitT -= dt; const k = Math.sin(clamp(this.hitT / .26, 0, 1) * Math.PI); T[O.ch] -= .5 * k; T[O.sp] -= .2 * k; T[O.hd] += .5 * k; T[O.hd + 2] += .25 * k; T[O.y] -= .05 * k; T[O.pz] -= .08 * k; return 32; } return rate;
  }
  apply(dt) {
    const c = this.cur, O = PO, B = this.B, R = this.R, e = (b, k) => B[b].rotation.set(c[O[k]], c[O[k] + 1], c[O[k] + 2]); e('hips', 'hp'); e('spine', 'sp'); e('chest', 'ch'); e('head', 'hd'); B.head.rotation.y -= c[O.ch + 1] * .55; B.hips.position.set(0, R.hip + c[O.y], c[O.pz]);
    B.legUR.rotation.set(c[O.lR], 0, c[O.lR + 1]); B.legUL.rotation.set(c[O.lL], 0, c[O.lL + 1]); B.legLR.rotation.x = c[O.kR]; B.legLL.rotation.x = c[O.kL]; B.footR.rotation.x = c[O.fR] - (c[O.lR] + c[O.kR]) * .35; B.footL.rotation.x = c[O.fL] - (c[O.lL] + c[O.kL]) * .35;
    this.mesh.rotation.y = this.ry; const fl = this.flip || 0; this.mesh.rotation.x = fl; this.mesh.position.set(0, fl ? .9 - Math.cos(fl) * .9 : 0, fl ? -Math.sin(fl) * .9 : 0);
    const k = (R.au + R.al) / .56; this.adt = dt; tv.set(c[O.R], c[O.R + 1] + .02, c[O.R + 2]).multiplyScalar(k);
    if (this.A && B.weapon && STYLES[this.style].idle.g) { // a long shaft passes in front of the body, never through it
      te.set(-c[O.W + 1], c[O.W], c[O.W + 2], 'YXZ'); tq.copy(B.hips.quaternion).multiply(B.spine.quaternion).multiply(B.chest.quaternion).invert(); aV.set(0, 0, 1).applyEuler(te).applyQuaternion(tq); let z = 0; for (let i = 0; i < 6; i++) { let m = 1; for (let q = -.8; q < .85; q += .1) m = Math.min(m, this.free(aQ.copy(tv).addScaledVector(aV, q).setZ(tv.z + aV.z * q + z), .035)); if (m > .99) break; z += .07; }
      this.fore = (this.fore || 0) + (z - (this.fore || 0)) * (1 - Math.exp(-18 * dt)); tv.z += this.fore; }
    this.arm('R', tv, k);
    B.hips.updateMatrixWorld(true); this.root.updateMatrixWorld(true);
    if (B.weapon) { // weapon direction is relative to the body's facing, not the hand
      te.set(-c[O.W + 1], c[O.W], c[O.W + 2], 'YXZ'); tq.setFromEuler(te); this.mesh.getWorldQuaternion(tq2); tq.premultiply(tq2); if (this.A) { aV.set(0, 0, 1).applyQuaternion(tq); this.wrist('R', aV, 1); } B.handR.getWorldQuaternion(tq3).invert(); B.weapon.quaternion.copy(tq3.multiply(tq)); B.weapon.scale.set(1, 1, c[O.ws] || 1); B.weapon.updateMatrixWorld(true);
    }
    let g = c[O.g], off = STYLES[this.style].off; if (this.A && g > .02) { // the second hand takes the side of the shaft that is nearer to its shoulder, and lets go of what it cannot reach
      const near = q => B.chest.worldToLocal(tv2.set(0, 0, q * k).applyMatrix4(B.weapon.matrixWorld)).sub(tv3.set(R.sh * .6, 0, .3)).length(), o = near(off) <= near(-off) + (this.offT < 0 ? -.06 : .06) ? off : -off; this.offT = o; this.off = this.off === undefined ? o : this.off + (o - this.off) * (1 - Math.exp(-16 * dt)); off = this.off;
      const l = B.chest.worldToLocal(tv2.set(0, 0, off * k).applyMatrix4(B.weapon.matrixWorld)).sub(B.armUL.position).length(); g *= smooth(((R.au + R.al) * 1.22 - l) / .14); }
    tv.set(c[O.L], c[O.L + 1] + .02, c[O.L + 2]).multiplyScalar(k); if (g > .02) { tv2.set(0, 0, off * k).applyMatrix4(B.weapon.matrixWorld); B.chest.worldToLocal(tv2); tv.lerp(tv2, g); } this.arm('L', tv, k); B.armUL.updateMatrixWorld(true); if (this.A && B.weapon && STYLES[this.style].idle.g) this.wrist('L', aV, g);
    this.cloth(dt);
  }
  /* how deep a ball of radius r at p (from the chest joint) is in the trunk: above 1 it is free */
  free(p, r) { const A = this.A, y = p.y > .22 ? Math.max(.25, 1 - (p.y - .22) * 4) : p.y < -.3 ? 1 + (-.3 - p.y) * .9 : 1, z = p.z / ((p.z > 0 ? A.f : A.b) * y + r), x = p.x / (A.x * y + r); return Math.sqrt(x * x + z * z); }
  /* the arm as a two-bone chain: the elbow hangs down and out, and swings further out when it or the forearm would touch the trunk */
  reach(s, q) {
    const B = this.B, R = this.R, A = this.A, U = B['armU' + s], S = U.position, o = s === 'R' ? -1 : 1, l1 = R.au, l2 = R.al + .06, t = aT.copy(q);
    { const hy = R.nk + R.hd + .17, r = (this.S.def.headR || .24) * .8; const X = t.x, Y = t.y - hy, Z = t.z, l = Math.hypot(X, Y, Z); if (l < r) { const k = r / (l || .01); t.set((X || o * .05) * k, hy + Y * k, Math.max(Z, .03) * k); } }
    for (let i = 0; i < 2; i++) { const k = this.free(t, A.g); if (k < 1 && t.y < .3) { if (t.z > -.05) { const m = (this.free(aQ.copy(t).setX(0), A.g) || .01); t.z = Math.max(t.z, 0) + (1 - k) * (A.f + A.g) * (m < 1 ? 1 : .6); } else t.x += o * (1 - k) * (A.x + A.g); } }
    const n = aN.copy(t).sub(S); let d = n.length(); n.multiplyScalar(1 / (d || .01)); d = clamp(d, Math.abs(l1 - l2) + .04, (l1 + l2) * .985); const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const p = aP.set(o * .42, -.55, -.72), w = smooth((n.dot(p) - .6) / .36); p.lerp(aQ.set(o, .25, .1), w); p.addScaledVector(n, -n.dot(p)).normalize(); const c = aC.crossVectors(n, p), way = (c.x * o > 0 ? 1 : -1); // turning p towards c (or away) swings the elbow outwards
    const at = th => { aE.copy(p).multiplyScalar(Math.cos(th)).addScaledVector(c, way * Math.sin(th)); aQ.copy(S).addScaledVector(n, a).addScaledVector(aE, h); let m = this.free(aQ, .06); aM.copy(S).addScaledVector(n, d); for (let i = 1; i < 4; i++) m = Math.min(m, this.free(aF.lerpVectors(aQ, aM, i / 4), A.g * .8)); return m; };
    let th = 0, m = at(0); if (m < 1) { let best = 0, bm = m; for (let i = 1; i < 9; i++) { const k = at(i * .2); if (k > bm) { bm = k; best = i * .2; } if (k >= 1) break; } th = best; if (bm >= 1) { let lo = th - .2, hi = th; for (let i = 0; i < 4; i++) { const k = (lo + hi) / 2; if (at(k) >= 1) hi = k; else lo = k; } th = hi; } }
    const K = 'th' + s, dt = this.adt || .016; this[K] = this[K] === undefined ? th : this[K] + (th - this[K]) * (1 - Math.exp(-22 * dt)); at(this[K]);
    const y = aY.copy(aQ).sub(S).multiplyScalar(-1 / l1), z = aZ.copy(aE).negate(); z.addScaledVector(y, -z.dot(y)).normalize(); aX.crossVectors(y, z); U.quaternion.setFromRotationMatrix(tm.makeBasis(aX, y, z));
    const cosE = clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1); B['armL' + s].rotation.set(-(Math.PI - Math.acos(cosE)), 0, 0);
    if (B['pad' + s]) { tq.setFromAxisAngle(aE.set(0, 0, 1), o * .3); B['pad' + s].quaternion.copy(tq).slerp(U.quaternion, .42); }
    if (B['slv' + s]) { // the sleeve's deep side turns round the forearm until it is underneath; on a raised forearm it also slides back towards the elbow
      U.updateMatrixWorld(true); B['armL' + s].getWorldQuaternion(tq3).invert(); const w = aQ.set(0, -1, 0).applyQuaternion(tq3), l = Math.hypot(w.x, w.z), K = 'sl' + s, c = this[K] || (this[K] = [0, 0]), roll = Math.atan2(-w.x, -w.z) * smooth((l - .12) / .35), tilt = clamp(w.y, 0, 1) * .85, e = 1 - Math.exp(-11 * dt); let q = roll - c[0]; q -= TAU * Math.round(q / TAU); c[0] += q * e; c[1] += (tilt - c[1]) * e; te.set(c[1], c[0], 0, 'YXZ'); B['slv' + s].quaternion.setFromEuler(te);
    }
  }
  /* turn the wrist so that the fist closes round the shaft; v is the shaft's direction in the world */
  wrist(s, v, k) {
    const H = this.B['hand' + s]; H.parent.getWorldQuaternion(tq3).invert(); const q = aQ.copy(v).applyQuaternion(tq3).normalize(), flip = q.z < 0; if (flip) q.negate(); const a = Math.acos(clamp(q.z, -1, 1)), m = Math.min(a, 1.05) * smooth((1.5 - a) / .35) * k;
    aE.set(0, 0, 1); aC.crossVectors(aE, q); if (aC.lengthSq() < 1e-8) H.quaternion.identity(); else H.quaternion.setFromAxisAngle(aC.normalize(), m); H.updateMatrixWorld(true);
  }
  arm(s, target) {
    if (this.A) return this.reach(s, target);
    const B = this.B, R = this.R, U = B['armU' + s], l1 = R.au, l2 = R.al + .06, hr = this.S.def.headR || .24; { const hy = R.nk + R.hd + hr * .7, X = target.x, Y = target.y - hy, Z = target.z, q = X * X + Y * Y + Z * Z, m = hr + .07; if (q < m * m) { const l = Math.sqrt(q) || .01, k = m / l; target.set((Math.abs(X) < .05 ? (s === 'R' ? -.05 : .05) : X) * k, hy + Y * k, Math.max(Z, .02) * k); } } const t = tv3.copy(target).sub(U.position); let d = clamp(t.length(), Math.abs(l1 - l2) + .03, (l1 + l2) * .992); const cosE = clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1), el = -(Math.PI - Math.acos(cosE)); B['armL' + s].rotation.set(el, 0, 0);
    tv4.set(0, -l1 - l2 * Math.cos(el), -l2 * Math.sin(el)).normalize(); t.normalize(); tq.setFromUnitVectors(tv4, t); tq2.setFromAxisAngle(t, s === 'R' ? .55 : -.55); U.quaternion.copy(tq2.multiply(tq));
  }
  cloth(dt) {
    dt = Math.min(dt, .033); const sc = this.root.scale.y || 1, wind = Math.sin(this.t * 1.7) * .5 + Math.sin(this.t * 2.9) * .3; let pq = Q4.p || (Q4.p = Q4()), last = null;
    for (const d of this.dyn) {
      const b = d.b, par = b.parent; if (d.root !== last) { last = d.root; d.root.matrixWorld.decompose(tv4, pq, tv3); d.sw = 1; } const ps = d.root === this.B.head || b.name.length && d.root.name === 'head' ? this.R.head : 1;
      const org = tv.copy(b.position).applyMatrix4(par.matrixWorld), len = d.len * sc * ps, tg = tv2.copy(d.dir).applyQuaternion(d.world ? this.root.quaternion : pq); tg.x += wind * .035 * (d.i + 1); tg.multiplyScalar(len).add(org);
      if (!d.init || d.tip.distanceToSquared(org) > len * len * 16) { d.tip.copy(tg); d.vel.set(0, 0, 0); d.init = true; }
      const s2 = d.stiff * 9; d.vel.addScaledVector(tv3.copy(tg).sub(d.tip), s2 * dt); d.vel.y -= 1.5 * dt; d.vel.multiplyScalar(Math.exp(-7 * dt)); d.tip.addScaledVector(d.vel, dt);
      tv3.copy(d.tip).sub(org); const l = tv3.length() || 1; tv3.multiplyScalar(1 / l); const td = tv2.sub(org).normalize(), dt2 = tv3.dot(td); if (dt2 < .35) tv3.lerp(td, (.35 - dt2) * .8).normalize(); d.tip.copy(org).addScaledVector(tv3, len);
      par.getWorldQuaternion ? tm.extractRotation(par.matrixWorld) : 0; tq.setFromRotationMatrix(tm); tq2.copy(tq).invert(); b.quaternion.setFromUnitVectors(YN, tv3.applyQuaternion(tq2)); b.updateMatrix(); b.matrixWorld.multiplyMatrices(par.matrixWorld, b.matrix);
    }
  }
}
Rig.n = 0;
