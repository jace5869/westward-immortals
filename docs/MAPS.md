# Arena maps: the rules side

One file per arena, `src/maps/<id>.js`. It is plain data: the rules (`src/sim.js`), the graphics and the minimap all read the same file, so moving a wall here moves it everywhere. Only `src/sim.js` may define how the data is used.

## Before you start
- **You list half; the other half is made for you**, so both sides are always fair. `sym: 'mirror'` copies (x, z) to (x, -z). `sym: 'point'` copies (x, z) to (-x, -z). Things on the centre line are not doubled.
- Units are metres. **+z is your side (team 0), -z the enemy.** The player looks towards -z, so +x is right. The ground is flat at y = 0 where heroes walk.
- Angles are in degrees in map files (0 = towards +z, 90 = towards +x). In events and units `d` / `dir` are radians, facing (sin d, cos d).
- **Safe to change while polishing an arena:** `solids` that touch a wall or gap, `look` notes, heights, lamps and scenery, small bends in an outline. **Ask first:** `paths`, `towers`, `core`, shrine and boss positions, and anything that changes the area by more than 5%, because match length was measured on them.
- After any change run `node tools/check-maps.js <id>`. It must print `ok`. It checks size, fairness, that everything stands on open ground, that every spot can be reached, and plays matches to find units that get stuck. `node tools/check-maps.js <id> --draw` also writes `shots/map-<id>.svg`, a plan you can open in a browser.

## Fields
| Field | Meaning |
|---|---|
| `name`, `short`, `d` | Names and the one-line rule shown in the menu |
| `sym` | `'mirror'` or `'point'`, see above |
| `gim` | The local rule: `vents`, `current`, `brush`, `pads`, `storm`, `ice`, `webs`, `kegs`, `souls`, or left out |
| `ground` | Shapes that together make the walkable floor |
| `holes` | Shapes cut out of it: ponds, lava, chasms. Shots and leaps cross them, feet do not. Empty space between ground shapes is also a gap |
| `solids` | Shapes that stand on the floor: rocks, pillars, walls. `{ h: 8, look: 'hall wall' }` at the end gives the height and a note on what it is. `h` of 2.5 or more also stops shots and blocks sight for ranged heroes |
| `walls` | `true` when everything that is not floor is a tall wall (Cave, Market): it stops shots and sight. Without it, empty space is an open drop you can shoot across |
| `core` | Distance of the two pagodas from the middle; they stand at (0, core) and (0, -core) |
| `spawn` | Where team 0 comes back to life |
| `towers` | Team 0's two guardians, `[outer, inner]` |
| `paths` | Where troops march: points from your pagoda to the middle, or all the way to the enemy pagoda. The line is curved through the points. A full path that is not its own mirror image gives two paths, and whole waves take turns on them (Palace, Desert) |
| `peaches` | `[x, z]` of the healing peaches |
| `shrines` | `[x, z, radius]` of the capture shrines. With their copies there must be two |
| `boss` | `{ at: [x, z], r: how far it will chase, name, special }`. `at` must be equally far from both pagodas |
| `zone` | Shapes: the area of the local rule (ice in the Pass, currents in the Palace) |
| `brush`, `webs`, `kegs` | `[x, z, radius]` spots for those rules |
| `pads` | `{ x, z, r, to: [x, z] }`: cloud pads and where each one lands you |

**Shapes** (x, z, then sizes): `['circle', x, z, r]`, `['cap', x1, z1, x2, z2, r1, r2]` a fat line whose width may change, `['line', [[x, z], ...], r]`, `['box', x, z, halfWidth, halfDepth, degrees, cornerRadius]`, `['ring', x, z, r, halfThickness]`, `['poly', [[x, z], ...], rounding]`. `arcPts(x, z, r, fromDegrees, toDegrees, steps)` gives points along a circle, for `line` and `paths`.

`special.kind`: `rain` (n circles of radius r on and round the heroes), `cone` (len, half = half angle in radians), `line` (len, w), `fan` (n lines, spread), `rings` (r: [inner, outer], inside first and then outside), `leap` (r, jumps on to someone), `charge` (len, w, runs down the line). `o` is what it does besides damage: `slow slowT root stun air kb pull burn burnT`.

**Keep to these**
- Walkable area 3900 to 5000 square metres; pagoda to pagoda 95 to 120 m along the path.
- No way through narrower than 5 m, and 9 m or more along the troop path. Walls and gaps at least 1.5 m thick.
- Guardians 3 to 6 m from the path. Either 3.2 m of floor all round, or pushed against the edge so nobody can squeeze behind.
- Shrines and the boss stay off the troop path.
- Keep the general plan of an arena when you polish it: balance was measured on it.

## What graphics can ask (all cheap, from `sim.js`, for the arena that is loaded)
| Call | Answer |
|---|---|
| `walkDist(x, z)` | Distance to where a hero cannot go: below 0 on open ground, above 0 in walls, holes and past the edge |
| `edgeDist(x, z)` | The same but ignoring `solids`: above 0 where the floor ends. Use it for ground height and for placing scenery (`edgeDist > 1`) |
| `pathDist(x, z)` | Distance to the nearest troop path. Paint the road with it. Loops over the path, so use it while building, not every frame |
| `zoneDist(x, z)` | Below 0 inside `zone` |
| `holeDist(x, z)` | Below 0 inside a listed `hole` |
| `tallAt(x, z)` | True inside a tall solid. Good for camera checks |
| `halfWidth(z)` | The furthest walkable distance from x = 0 at this z, on the wider side. Things at `±(halfWidth(z) + d)` are always outside |
| `mapOutline()` | The edge of the floor and of its holes as closed loops of `[x, z]`, half a metre apart, for rails, cliffs and kerbs. `mapOutline(MAP.walk)` also goes round the solids: use that for the minimap with an `evenodd` fill |
| `MAP` | The map itself. Lists are complete (both halves): `floor`, `cuts`, `solid`, `area` (shapes), `shrines`, `peaches`, `brush`, `webs`, `kegs`, `pads` (objects with x, z, r). `lanes`: each path as points `[x, z, sideX, sideZ]` every 1.5 m from your pagoda to the enemy's. `wide`, `end`: greatest \|x\| and \|z\| of the floor |
| `steer(x0, z0, x1, z1)` | Unit vector `{ x, z }` for the first step of the way there, round corners |

`world.js` draws plain blocks for `solids` until the arena sets `ownSolids: true` beside `look` and draws its own. Match the shapes: what blocks a hero must be visible, and nothing that looks solid may be walkable.

## Live state (`sim`)
- `sim.shrines[i]`: `x z r`, `own` (0, 1, or 2 = nobody), `p` from -1 (enemy) to 1 (yours), `cap` (the team taking it now, or 2), `contest` (both teams inside: frozen).
- `sim.held`: how many shrines each team holds. Each one is +10% damage for the whole team. Shrines open after 20 seconds.
- `sim.structs`: the six guardians and pagodas, in order: yours outer, inner, pagoda, then the enemy's.
- `sim.boss`: the boss unit: `kind 'boss'`, `boss` (arena id), `name`, `team` (2 = neutral), `sleep`, `x z y dir hp max dead st mv act`. `act.n` is `atk slam special roar`; the blow lands at half of `act.d`. It wakes at 75 seconds. Whoever lands the last blow gets it: it gets up with three quarters of its health and marches with their troops for about a minute.
- `sim.warn[]`: ground about to be hit: `shape` (`circle` r, `ring` r0 r, `cone` r half, `line` len w), `x z d`, `t` seconds left of `dur`, `team`, `look`.
- `unit.ride` 0 to 1: a hero on their cloud (3 seconds without a fight; 90% faster). `unit.y` lifts them. Unit `moving` is their speed.

## Events (`sim.ev`)
New ones. Everything the game already sent is unchanged.

| Event | Fields | When |
|---|---|---|
| `shrinetake` | `s` shrine, `team` | A team starts taking it |
| `shrine` | `s`, `team` new holder (2 = nobody), `from`, `by` | It changes hands. Taking an enemy shrine sends two: first to nobody, then to the taker |
| `bosswake` | `u` | The boss wakes |
| `bossact` | `u`, `n` (`atk slam special`), `kind`, `d` | It starts a move |
| `tele` | `w` (an entry of `sim.warn`), `u` | A warning appears on the ground. One move may send several |
| `bosshit` | `u`, and all of `w` | That patch of ground is hit, `w.dur` seconds later |
| `bosstame` | `u`, `team`, `by` | Beaten: it now fights for `team` |
| `bossdown` | `u`, `by` | The tamed boss falls or its time is up |
| `cloud` | `u` id, `on` | A hero's cloud comes or goes |
| `bump` | `u` id, `x z` | A dash runs into a wall |
| `block` | `x z`, `look` | A shot breaks on something tall |
