# The scenery kit

How to build an arena in `src/arenas/<id>.js`. Copy `court.js` (stone, sky, gold) or `terrace.js` (earth, trees, cliffs) and change everything. `this` is the `World`; `KIT` makes meshes.

**The one rule that keeps it fast:** everything made by `KIT.*` uses one shared material, `KIT.mat()`. Its 24 surfaces are drawn by the GPU at load, so using all of them costs no more than using one. Do not make your own `MeshStandardMaterial` unless the thing truly glows, moves or is see-through.

Contents: 1 Shape of the file. 2 `look`. 3 Ground. 4 Finding places. 5 Putting things down. 6 Buildings. 7 Stonework and small things. 8 Rocks, peaks, trees, grass. 9 Water, sky, mist, far away. 10 Light. 11 Particles. 12 Your own shapes. 13 Costs. 14 Checking your work.

## 1. The file

```js
ARENAS.demo = {
  look: { /* section 2 */ },
  props() {                                   // runs once, this = World
    this.road.line([[0, -50], [8, 0], [0, 50]], 7);          // paint a road
    this.fence({ kind: 'stone', col: '#cfc8b8' });           // railing round the whole edge
    this.place(KIT.hall({ style: 'red', eaves: 2 }), -24, -10, { turn: 1.2 });
    this.trees('pine', this.spots(14, 2, 6, 5));
    this.grass({ n: 9000 });
    this.lanterns([[-6, 2.6, 12, 0, 1]], { col: '#e0452a' });
  },
  air(fx, at, x, z, r, P) { },                // one drifting particle, section 11
};
```

Coordinates: metres, +y up, the player's side is +z, he looks towards -z. The walkable ground is flat at `y = 0`. Heroes are about 2 m tall.

**The map** (`src/maps/<id>.js`, explained in `MAPS.md`) decides the shape; the kit follows it. `edgeDist(x, z)` (also `walkD`) is the distance to the edge of the floor, **negative on it**. `walkDist` also counts solids, `holeDist`, `pathDist`, `zoneDist` and `MAP` are there too. `groundH(x, z)` is the height of the land. Narrow gaps between platforms fall away by themselves.

You get these without asking, and take over each when you are ready:
- **Road** along the troop paths, courts round pagodas, shrines, boss and peaches (`ground.pathW` = width, 8.4). `ground.paint: false` to paint all of it yourself.
- **Solids** of the map, as columns, trees, lamps, crags or walls, guessed from their `look` words. Take over some: `this.solids({ 'dragon column': (x, z, r, h, s) => KIT.column({ r: r * .7, h, dragon: '#e0b040' }) })` with `ownSolids: true` beside `look`. For bars the function gets `(x, z, w, h, s, length, turn)`. Return a mesh (feet at 0, placed for you) or `true` if you placed it. **Match the size: what blocks a hero must be visible, and nothing that looks solid may be walkable.**
- **Holes** filled with water, lava or spirit river: `this.fillHoles({ kind, y, ... })` with any `this.water` options. `ground.hole` = depth.
- **Ice and currents**: `special: 'ice'` or `'current'` fills the map's `zone`.
- **Shrines**: `shrine(i, s)` in `w-old.js` is a stand-in lamp-altar.

## 2. `look`

| Field | Meaning |
|---|---|
| `sky: [top, middle, horizon]` | sky colours |
| `sunDir: [x, y, z]` | where the sun or moon stands in the sky. The hero mostly looks to -z, so z near -0.8 puts it in view |
| `at: [x, y, z]` | where the light comes from. Use nearly the same direction as `sunDir`, but higher (y at least 0.5 of the length) so faces are not all black |
| `sun: [colour, strength]` | 2.5 to 4.5 |
| `sunC, disc, discK, moon` | glow colour, size of the glow (kept for old arenas), disc brightness, `moon: 1` for a moon |
| `hemi: [sky, ground, strength]` | shadow light. 0.3 to 0.9. Low = more contrast |
| `clouds: { cover, tall, scale, sharp, seed, amount, lit, shade, drift }` | cover 0 to 1, tall 0.6 to 2, `lit` and `shade` colours |
| `stars, aurora, band` | 0 to 1; `band` is how much haze lies on the horizon |
| `fog: [colour, near, far]` | always needed: the colour is used by storms and as the default haze |
| `haze: { color, sun, sunK, density, start, fall, floor, max, tight }` | density 0.004 clear to 0.03 thick; `fall` 0.01 even to 0.08 lying low; `sun` tints it towards the sun |
| `ground: {...}` | section 3 |
| `below: { kind: 'sea' \| 'lava' \| 'none', y, amp, lit, shade }` | what lies under the cliffs. `sea` is a sea of clouds |
| `cover: { tex, tint, k, soft }` | what settles on every upward face of the kit: snow, sand, moss, ash. `k` 0 to 1 |
| `grime: { tint, k }` | dirt climbing the foot of walls |
| `env` | strength of reflected sky light on everything, default 1. Lower it (0.6) under a very bright sky, or white stone goes flat |
| `wind: [x, z, speed]` | sway of grass, leaves, banners |
| `post: { ev, contrast, sat, bloom, shafts, ao, vignette }` | exposure 0.7 to 1.4, contrast 0.95 to 1.15, light shafts 0 to 1 |
| `grade: [[r, g, b], [r, g, b], n]` | tint of the shadows, tint of the lights. Stay within 0.9 to 1.1 |
| `far: false` | leave out the default ring of mountains (then add your own) |
| `rock: [dark, light]`, `deep`, `peak`, `lamp` | old fields; `rock` is still read for bounce light, keep it |

## 3. Ground

```js
ground: { base: 'grass', tint: '#6f7f42', second: 'moss', secondTint: '#5d6e38', secondK: .4,
  wear: 'dirt', wearTint: '#7d6a4e', road: 'slabs', roadTint: '#a89c88', joint: .5, jointTint: '#55652f',
  slope: 'rock', slopeTint: '#85796a', wet: 0, team: .15, special: null, bounce: '#7a7050',
  edge: { kind: 'cliff', verge: 3, drop: 40 } }
```

- `base` everywhere, `second` in patches (`secondK` 0 to 1), `wear` under the wear mask, `road` under the road mask, `slope` on anything steep. Each takes a surface name and a tint. Sizes: `scale, secondScale, wearScale, roadScale, slopeScale` (2 = pattern twice as big). `roadRough` below 1 = more polished.
- `joint`: moss (or gold, or ash) in the joints of the road. `wet`: damp everywhere, 0 to 1. `team`: warm tint on the enemy side.
- `special`, shown where the fourth mask is painted: `'ice'`, `'magma'` (glowing cracks: use with `base: 'crack'`), `'current'` (flowing light).
- `edge.kind`: `cliff` (`verge, drop, steep, lip`), `shore` (`verge, span, drop`), `rise` (hills: `verge, span, up, drift`), `flat` (a plaza that goes on), or `h(x, z, d, n, m)` returning your own height at `d` metres outside. `edge.margin` = how far land reaches.
- `paint: false` stops the default roads so you can paint your own. `hole` = depth of the map's holes, `edge.gap` = depth of narrow gaps (9). `fuzz` = how ragged painted edges are: 1 earth, 0.15 for cut stone and inlays. `edge.reach` = metres past the edge where the land mesh stops.

**Masks**: `this.road`, `this.wear`, `this.wet`, `this.spec`. Each has `line(points, width, soft, k)`, `disc(x, z, r, soft, k)`, `ring(x, z, r, width)`, `box(x, z, w, h)`, `fn((x, z, d, v) => 0..1)` and `at(x, z)`. A negative `k` rubs out. Paint before you scatter grass: it avoids roads. Puddles: `this.wet.disc(4, 10, 2, 2)`.

**Surfaces** (for ground and for shapes): grass dirt slabs cobble rock sand snow brick wood planks lacquer plaster tile metal cloth bark paper litter crack marble pave moss carve fret. Tints multiply a mid-grey picture, so the tint is roughly the colour you get.

## 4. Finding places

Every list of places is `[[x, y, z, turn, scale, tiltX, tiltZ], ...]`; scale may be `[x, y, z]`.

- `this.spots(n, d0, d1, gap, { skip(x, z, d), minY })`: n scattered places d0 to d1 metres outside the edge, on the land.
- `this.inner(n, gap, deep)`: small places just inside the edge, off roads and clear of shrines, cores and pads.
- `this.lampSpots({ every: 8, off: 5.7 })`: pairs beside the troop path, turned to face it, clear of guardians and shrines. Use it for lamps, banners, statues.
- `this.along(step, off, { skip(x, z) })`: a place every `step` metres along the edge, `off` metres outside, **turned to face in**. For walls, lamps, banners, statues.
- `this.contour(off, step)`: the edge itself as loops of `[x, z]`.
- `this.rim(x, z, dx, dz)`: walk that way until the floor ends; where a bridge or stair should start.
- `this.inward(x, z)`: the turn that faces the arena. `this.kept(x, z, m)`: true near a core, shrine or pad. `this.B`: the box `{ x0, x1, z0, z1 }` round the walkable ground. `this.rnd()`: repeatable random.

## 5. Putting things down

- `this.place(mesh, x, z, { y, turn, scale, far, shade })`: one building. `far: true` for things on the horizon (no shadow, cheaper).
- `this.put(mesh, KIT.mat(), places, { shadow, tint(i, p), shade, dyn })`: many copies in few draw calls. `shade` = radius of the soft dark patch at the foot: always give small things one, it is what makes them stand on the ground. `dyn: true` if it moves.
- `this.split(geo)`: a big one-off `Geo` (section 12), cut so off-screen parts are skipped.

- `this.later(() => { ... })`: build it a frame or two after the arena opens. Put the palace on the horizon, islands and mountains in there, one big thing per call, so the page never stalls. Things near the start belong outside it.

Shadows of everything still are taken once, so they cost nothing per frame, on phones too. If you change scenery during a match set `this.stale = true` once. Anything you animate needs `userData.dyn = 1`.

## 6. Buildings

All return a mesh with its front to +z. `detail`: 0 far, 1 middle (default), 2 for the one or two the hero walks past. Phones never go above 1. `style`: `'red' 'gold' 'jade' 'dark' 'wood'` or your own `{ col, beam, trim, tile, ridge, wall, base, door, paper, glow, eave }` (`glow` 0.2 by day, 1.5 to 3 for lit windows at night).

- `KIT.hall({ w: 11, d: 7, h: 3.6, eaves: 1 | 2, kind: 'gablehip' | 'hip' | 'gable', base: .9, steps, margin, front, back, side, nx, nz, over, lift, roof, rails, sign })`: `front/back/side` = `'hall' 'door' 'window' 'wall' 'open'` or a list per bay. `h` post height, `roof` roof height, `over` how far the eaves reach, `lift` corner upturn. `mesh.userData.top` = ridge height.
- `KIT.gate({ w, h, bays: 1 | 3, style, detail })`: free-standing ceremonial arch. `KIT.gate({ kind: 'wall', w: 14, d: 6, h: 5, arch: 3.4, tint, house: 0 | {...} , crenels })`: gatehouse on a pierced base.
- `KIT.tower({ r: 3.4, n: 4 | 6 | 8, floors: 5, h: 2.6, taper: .87, base, over })`: pagoda.
- `KIT.pavilion({ r: 2.6, n: 4 | 6 | 8, h: 3, tiers: 1 | 2, base, seat })`: open pavilion.

## 7. Stonework and small things

- `KIT.wall(points, { h: 2.8, t: .42, kind: 'plaster' | 'brick' | 'palace', tint, moon: [segment numbers with a round gate], close })`
- `this.fence({ kind: 'stone' | 'wood' | 'rope' | 'gold', col, top, h, off, step, skip(x, z) })` round every edge and hole of the floor, or `KIT.rail(points, {...})` for one run.
- `KIT.stairs({ w, h, run, cheeks, col })` climbs towards -z, top edge at z = 0. `KIT.terrace({ r: [9, 7, 5], h: .9, stairs: 4, turn, rails, floor, col })`: round altar terraces; `userData.top` = height.
- `KIT.bridge({ w: 4, l: 12, rise: 1.8, foot, col, rail })` stone arch along z; `{ kind: 'plank', w, l, sag }` rope bridge.
- `KIT.plinth({ w, d, h, col, kind: 'square' | 'lotus' })`, `KIT.column({ r, h, col, base, trim, surf, dragon: '#e0b040', turns })`, `KIT.censer({ r, h, col, lit })`, `KIT.stoneLamp({ tint, light, glow })`, `KIT.lantern({ col, r, h, glow })` (hangs from its middle).
- `this.banners(places, { text: '天宫', col, trim, w, h, pole })`: cloth in the wind.

## 8. Rocks, peaks, trees, grass

Rocks need the other mapping: `KIT.mat({ tri: 1 })`. The `this.` calls do it for you.

- `this.boulders({ n, d0, d1, gap, min, max, tint, size: [w, h, d], band, wear, layer }, places)`; `KIT.rock({...})` for one.
- `this.crags({ off: 4.5, step: 6.5, w, h, d, tint, y, sink, skip })`: blocks of cliff under the lip, so an edge looks like rock and not like a slope. `KIT.crag({ w, h, d, seed, foot: 1 })` for one standing up (cave walls, canyons).
- `this.peaks3({ n, near, far, foot, h, r, slim, tint, green, skip })` a ring of limestone towers; `this.peaks3({ list: [{ x, z, y, h, r, seed, slim, detail }] })` chosen ones. `KIT.island({ r, h, top })`: floating rock.
- `this.trees(kind, places, { h, seed, spread, lean, dense, cols, leaf, bark, thin })`. Kinds: peach plum maple ginkgo broad pine cypress willow dead. `cols` = your own leaf colours. `leaf`: blossom needles oval maple fan blade willow.
- `this.grass({ n: 9000, h: .42, cols: [root, tip, dry], wide, lean, where(x, z, d, road) => 0..1 })`: real blades that bend in the wind and part round heroes. n is for desktop; phones plant 30%. `at: places` to plant exact clumps (tall thickets, reeds).

## 9. Water, sky, mist, far away

- `this.water({ y: -1.1, kind: 'water' | 'lava' | 'spirit', deep, shallow, foam, clear, wave, speed, flow, box | poly | disc | holes | beyond })`: finds its own shoreline from the land, with foam. Lake round the arena: `edge: { kind: 'shore', drop: 3 }` and `this.water({ y: -.9, beyond: 90 })`. A pool in a basin: `disc: [x, z, r], depth: () => 1`.
- `this.waterfall(x, y, z, width, height, turn, { col, foam, out })`.
- `this.mist([[x, y, z, width, depth], ...], colour, strength)`: lying mist. Few and large; it is see-through and costs fill.
- `this.puffs([[x, y, z, size], ...], { lit, shade, k })`: heaps of soft cloud, lit by the sun. Good lapping at an edge.
- `this.skyline({ n, near, far, foot, style, kinds, scale, skip })`: roofs and towers in the haze. One landmark you want people to remember is worth more: `this.place(KIT.tower({...}), x, z, { far: true, scale: 3 })`.

## 10. Light

There is one sun. Do not add point lights. Instead:

- `this.glow(x, z, colour, reach = 5, strength = 1)` paints coloured lamp light onto ground, walls, grass and heroes near it. Free per frame. `this.lanterns(places, { col, light, reach, bright })` hangs lanterns and paints their glow. `this.lanternString([x, y, z], [x, y, z], { n, sag, col })`.
- `this.shade(x, z, r, k)` paints soft darkness: under eaves, between rocks, beside walls.
- Anything can shine: `new Geo().mat('paper', '#ffb050', { glow: 3 })`. Glow above about 1.8 blooms.
- `this.fires = [[x, y, z], ...]` gives living flames there.

## 11. Particles

`air(fx, at, x, z, r, P)` is called for each drifting particle near the camera; call `fx.nor.spawn` (petals, leaves, dust) or `fx.add.spawn` (sparks, fireflies) with `(x, y, z, vx, vy, vz, life, size, endSize, colour, alpha, shape, gravity, drag, wobble, spin)`. Shapes: 0 soft dot, 2 petal, 3 star, 4 paper. See the old arenas for petals, embers, snow, bubbles, fireflies and ash.

## 12. Your own shapes

```js
const G = new Geo().mat('lacquer', '#8c1f16').box(2, .4, 1, 0, 0, 0, { bev: .05 })
  .mat('metal', '#d8a040').lathe([[.5, .4], [.3, 1], [0, 1.2]], 16)       // [radius, height] from the foot up
  .mat('cloth', '#b8281a').tube([[0, 1, 0], [.4, 1.6, 0], [1, 1.4, .3]], .1, .02)
  .at(2, 0, 0, Math.PI / 4, 1, g => g.cyl(.2, .15, 2));                   // moved, turned
this.place(G.build(), 12, 8);
```

`mat(surface, colour, { rough, metal, glow, scale, ao })`, `box(w, h, d, x, y, z, { bev, top, grain })`, `lathe(profile, sides, { flat, x, y, z })`, `cyl(r0, r1, h, x, y, z, sides)`, `sheet(nu, nv, (u, v) => [x, y, z])`, `tube(points, r0, r1, sides, smooth)`, `quad(a, b, c, d)`, `add(geometry)`, `at(x, y, z, turn, scale, fn)`. Smooth sculpted forms: `this.shape([sdf(...)])` as in the old arenas, then `new Geo().mat('marble', '#ddd').add(shape)`.

## 13. Costs (thousand triangles at detail 0 | 1 | 2)

| Piece | | Piece | |
|---|---|---|---|
| hall | 5 \| 25 \| 65 | terrace | 4 \| 26 \| 26 |
| hall, two eaves | 9 \| 39 \| 105 | bridge | 4 \| 5 \| 5 |
| gate, arch | 7 \| 17 \| 38 | column with dragon | 3 |
| gate, wall | 5 \| 14 \| 40 | lantern, stone lamp | 0.4 |
| tower | 17 \| 57 \| 108 | crag | 0.6 \| 2 \| 4 |
| pavilion | 3 \| 9 \| 20 | peak | 1 \| 4 \| 9 |
| wall, per 10 m | 0.4 \| 2.6 | tree | about 2.5 (phone 1.7) |
| railing, per 10 m | 0.8 \| 1.8 | grass, 9000 clumps | 315, thinned with distance |
| boulder | 1.3 (phone 0.5) | island | 2.2 (phone 0.8) |

`node tools/kit-cost.js` prints this table fresh. Aim for scenery of 0.9 million triangles and 120 draw calls in view on desktop, 0.4 million and 70 on a phone: heroes and effects need the rest.

## 14. Checking your work

What went wrong while building the first two, so you can skip it:
- **Too white, too even.** Pick stone tints around 75 to 80% brightness and leave the last fifth to the sun. Lower `hemi` before you raise `sun`.
- **Grey sky.** `clouds.cover` above about 0.6 is overcast. 0.45 to 0.55 leaves blue between the heaps.
- **Milky distance.** `haze.density` 0.004 to 0.006 is already misty over 100 m.
- **Phones:** give far buildings `detail: this.low ? 0 : 1`; three towers on the horizon cost as much as the whole near scene.
- The title screen films the hero from (0, 1.7, 15.6) towards (0, 1.2, 9.5). Keep that line clear.


- `tools/shoot.sh tools/scene-eye.js '{"M":[["court","dragon"]],"at":[[0,30],[6,0],[0,-30]],"ov":1,"tag":"me"}'`: eye level behind the hero at each place, plus the overhead view. `"cam":[[x,y,z, tx,ty,tz]]` for free cameras, `tools/scene-all.js '{"M":["court"],"k":[[1,12],[2,0.5]]}'` = the plan from above and the hero on the path at step 12 and half way, `"fight":60` for a real fight after 60 seconds, `"touch":1,"w":844,"h":390` for the phone, `"mem":1` for texture memory.
- `tools/shoot.sh tools/scene-kit.js '{"flat":40,"set":[["hall","KIT.hall({detail:2})",0,-8]],"cam":[[0,2.6,8,0,3,-8]]}'`: look at one piece on a plain floor.
- Judge at eye level first. Ask: is there something near, something in the middle and something far? Does the light have a direction? Could a stranger name the place?
