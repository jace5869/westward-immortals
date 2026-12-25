# Westward Immortals: notes for every agent

A browser arena game (League of Legends / Smite style, *Journey to the West*, versus the computer). Plain JavaScript and Three.js r160, no framework, one page. Background: `/home/claude/export/Westward-Challenge-Round-2.md` (goals, abilities, known weaknesses, baseline numbers).

## What the owner asked for now (his words, 25 Dec)
> I want realistic stylized graphics. WOW me. I want to be in the world. I want arenas to be unique to their names. I want flashier ultimate abilities. I want bigger maps and more objectives.

What that means here:
- **Realistic stylised:** physically believable light, materials and depth on characterful shapes, like a modern stylised console game. Not flat, not toy-like, not early-2000s, never sprite-like. Judge your own pictures hard: would a stranger believe this is a 2026 game?
- **In the world:** the default camera is behind and above the hero's shoulder, looking down the lane to a horizon. The overhead camera stays as an option. Scenery must hold up from eye level, close and far.
- **Unique arenas:** a stranger shown an unlabelled picture should be able to name the arena. Different ground plan, landmark, skyline, light and boss, not a repaint.
- **Bigger maps, more objectives**, while matches stay 3 to 5 minutes.

## Standing rules from the owner
- Keep what he loves: Wukong's giant staff, the temple bell, the Buddha hand, a blue Sha Wujing, the Codex hero models, the battle theme.
- Ability names stay as they are. He once found the computer too hard.
- He plays on a phone too. Original work only: nothing copied from other games or films. Everything is generated in code: no downloads.

## Budgets
Desktop: up to 2.5 million triangles and 350 draw calls a frame. Phone (`LOW` / `world.low`): up to 1.1 million and 180. Phone texture memory matters: prefer shared and tiled textures. Loading an arena must not freeze the page for long: spread heavy work.

## Who owns what (edit only your part; if you need something elsewhere, add the smallest hook and say so)
| Part | Files |
|---|---|
| Rules, maps, objectives, computer players | `sim.js`, `maps/` |
| Light, sky, ground, materials, post effects, scenery kit | `world.js` (not `building`, `lionDef`, `pagodaDef`), `Post` in `main.js`, material shaders in `sculpt.js` and `models.js` |
| Camera, controls, HUD, menus | `view.js`, `hud.js`, the rest of `main.js`, `index.html` |
| Troops, guardians, pagodas | `heroes.js` `TROOPS`, `world.js` `building`, `lionDef`, `pagodaDef` |
| One arena | `arenas/<id>.js` and `maps/<id>.js` |
| One ultimate | `ults/<hero>.js` |
| One boss model | `bosses/<id>.js` |
| Sound | `audio.js`, `music.js` |

`build.js` joins every file into one scope, so top-level names must be unique across files. It picks up new files in `arenas/` and `ults/` by itself; add any new folder the same way.

## Bosses: the contract
- Rules side: a unit with `kind: 'boss'`, `boss: '<id>'` (the arena id), `team` (2 while neutral), `x z dir hp max dead st`, `mv` (current speed), and `act` = null or `{ n: 'atk' | 'slam' | 'special' | 'roar', t, d }` (seconds in, seconds long).
- Model side: `BOSSES.<id> = { name, h, build(low) }`, where `build` returns `{ root, mats, update(dt, unit) }`. `root` stands on the ground facing +z at `rotation.y = 0`; `h` is its height; `mats` are its materials, for the hit flash and fade.
- `BOSSES` is declared once, in `src/bosses/_index.js`. Do not declare it again.
- Viewer: `tools/shoot.sh tools/scene-boss.js '{"boss":"snow","w":800,"h":600,"views":["front","face"]}'` makes `shots/boss_<id>_<view>.jpg` and prints triangles, meshes and build time. Views: front three side back face walk atk1 atk2 slam1 slam2 special1 special2 roar dead fight. Add `"low":1` for the phone version.
- Who they are: terrace: the Cloud Crane Elder. flame: Red Boy, the Fire Child. palace: the Dragon Turtle. bamboo: the Tiger Vanguard. court: the Mighty Miracle God. desert: the Scorpion Demon. snow: the Rhinoceros King. webs: the Spider Queen. market: the Lantern Lion. hell: Ox-Head.

## The view: what to know
- Default camera since 25 Dec: `overCam` in `view.js`, from above (about 53 degrees down, 20 m away; 27 m in portrait). Scenery above two metres opens up within ~9 m of the hero (`WI_SCN`, `WR`); `look.high` lifts an arena's light for this view and `look.roof` = [x, z, r] opens a whole hall. Pictures: `tools/scene-high.js`. The shoulder camera below is the option 'Behind the hero'.
- Default camera: `shoulderCam` in `view.js`, behind and right of the hero, lens about 2.5 m up and 6.5 m back (7.6 m in portrait), field of view 54 (62 in portrait), horizon a third of the way down the screen. `OPT.cam === 'over'` is the old overhead camera. `eye` holds yaw, pitch and the foe in focus; `camP` is still the smoothed point the camera follows.
- **Photograph from it** with `tools/scene-shoulder.js` (usage is at the top of the file). Arenas: `tools/shoot.sh tools/scene-shoulder.js '{"maps":["hell"],"spots":["start","lane","mid","shrine","boss","gate"]}'`. Ultimates: `'{"ult":["wukong"],"map":"court","T":[0.35,0.8,1.4,2.2]}'`. Add `"hud":1` for the interface, `"w":390,"h":844,"touch":1` for a phone. `tools/scene-play.js` walks through the intro, a fight, aiming, a ground warning, defeat and settings.
- **Things in the way thin out by themselves.** Every built-in Three material gets a soft window around the hero and reticle for whatever stands nearer than he does, and fades within 2 m of the lens (a patch of `ShaderChunk.clipping_planes_fragment`). `eMat` effects and particles do the same more gently. A custom `ShaderMaterial` does not: multiply its alpha by `smoothstep(.6, 3.4, depth)`. Meshes with a radius over 30 m are skipped; set `material.defines.WI_SOLID = ''` to skip another.
- The camera may stand 3 m past the walkable edge, so keep solid walls and roofs further out than that, or accept that they thin out. It stays above `groundH`.
- An own ultimate draws the camera 3 m back, 1.5 m up and 1.3 m right for 2.1 s, turned to the same point. The space left of centre is the hero's; the middle of the screen is where the target is.
- **Warnings:** every entry of `sim.warn` (circle, ring, cone, line) and every `fx` event `mark` from another side is drawn as a patch that fills up inside a low wall of light, readable from a low angle. So a new blow only has to add to `sim.warn`.
- **The map and markers draw what they find:** the outline is `mapOutline(MAP.walk)`; shrines, boss, peaches, lanes and buildings come from `MAP` and `sim`. `sim.hint(P)`, if it exists, returns `{ s: 'short line', x, z, urgent }` for the "what to do now" line.
- **Friendly effects:** put the giver in the event and the interface does the rest: `heal` with `by` (unit or id) and a new `shield` event `{ x, z, to, by, n }`. It shows who helped you above your health bar, numbers on the friend you helped, and shields in the team strip under the map. `aid('haste' | 'cleanse', 0, unit)` in `hud.js` is there for effects without a number.
- `tools/test-controls.sh` plays with a real mouse, keys and two thumbs: expect `all good`. `tools/scene-view-numbers.js` measures how often the hero hides his target, camera jumps and overlapping bars.

## Your copy
You have your own git worktree on your own branch. Work only inside it. Never touch `/root/game`, `/home/claude`, another agent's `/root/wi-*` folder, or anything online. Do not publish anything.
- `src/` source. `node build.js` makes `playable.html`. `assets.js` and `assets-closeups.js` are shared links: read only.
- Lines are very long and many hold several functions. Make small exact-text edits (a short Python script that asserts each old string is found once works well), or merging will conflict. Do not reformat or rename things you do not own.
- The test tools use these globals: `step`, `startMatch`, `sim`, `scene`, `fx`, `sel`, `inp`, `intro`, `camP`, `texts`, `Post.render`, `Pack`, `loadMap`, `gl`, `slowT`, `eye`, `setOpt`. Keep them working, or fix the tools in the same commit.
- Every edit must keep `sim.js` free of graphics: it runs in Node, and is deterministic for a given seed.

## Tests
- `node test-round-1-fixes.js` must keep giving: misses 0, pillar kill credited to 1 team 1, spirit 0.0, siege 12.98 / 13.00.
- `node test-win-rates.js 24` (casual bot, one arena; `MP=<arena id>`), `node test-match-length.js 16`.
- `node tools/winrate-all-arenas-3v3.js 1` (0 easy, 1 normal, 2 hard) and `node tools/winrate-all-arenas-duel-and-length.js duel` or `len`. Baseline: 3v3 Easy 160, Normal 129, Hard 80 of 160; duel Normal 116, Hard 64 of 160.
- `tools/smoke.sh` opens the game offline: expect all 8 `packs` true, music true, and no `[err]` line. Picture: `shots/smoke.jpg`.
- `tools/shoot.sh <scene.js> '<json>'` rebuilds and photographs the game with a stepped clock. Ready scenes: `tools/scene-ultimates.js`, `scene-attacks.js`, `scene-title-and-arenas.js`, `scene-triangles.js`. Write your own in `tools/`. Look at the pictures with the Read tool before you claim anything about looks.
- Two CPU cores and no GPU, shared by many agents. Give Bash calls that take pictures a timeout of 600000 ms, because they wait in a queue. A frame takes 1 to 3 seconds. The scripts already queue for the browser, so use them, take few pictures, and run at most one long job at a time.
- To drive the player in a scene use `inp` (for example `inp.atk = true`) or `sim.o.auto = true`: the game overwrites `P.cmd` every step. CSS animations run in real time while the clock is stopped, so hide `#cut` in stills.

- Keep scratch files inside your worktree, not in /tmp: other agents overwrite it.
- `tools/shoot.sh tools/scene-eye.js` (KIT.md, section 14) films from behind the hero. `tools/scene-shoulder.js` is the same idea; a better version with the final camera is coming from the camera agent.
- All ten boss models exist in `src/bosses/`. `node tools/check-maps.js <id> --draw` checks a map.

## When you finish
Commit on your branch. Reply in under 350 words: what changed (file and function), numbers or picture paths that prove it, what you tried and dropped, what is still weak, and anything the other agents' work could break. Say plainly if something did not work.

## Outfits and trophies (25 Dec)
- `src/wear.js`: DYES names each hero's own colours, LOOKS says what an outfit turns them into (`paint` rewrites the vertex colours, the hero file stays as it is), GEARS holds the extra shapes, FITS their size and place per hero. `dressUp(rig, { skin, head, back })` puts everything on.
- Powers of the trophies: TROPHIES in `src/sim.js`, given to the player only through `o.gear`. Check with `node tools/test-trophies.js`.
- `src/wardrobe.js`: the screen. Saved under `wi.wear` in the browser. Computer heroes get a random outfit, never a trophy.
- Pictures: `tools/scene-wear.js` (one hero on a plain stage), `tools/scene-ward.js` (the screen), `tools/flow-wear.js` (a whole session with taps).
