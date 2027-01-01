# Working notes

Start with `AGENTS.md`. This file is the detail behind it.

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

## Editing
- Lines are very long and many hold several functions. A short script that asserts each old string is found exactly once, then replaces it, works well.
- The test tools use these globals: `step`, `startMatch`, `sim`, `scene`, `fx`, `sel`, `inp`, `intro`, `camP`, `texts`, `Post.render`, `Pack`, `loadMap`, `gl`, `slowT`, `eye`, `setOpt`. Keep them working, or fix the tools in the same change.
- `sim.js` stays free of graphics: it runs in Node, and is deterministic for a given seed.

## Tests
- `node test/test-round-1-fixes.js` must keep giving: misses 0, pillar kill credited to 1 team 1, spirit 0.0, siege 12.98 / 13.00.
- `node test/test-win-rates.js 24` (casual bot, one arena; `MP=<arena id>`), `node test/test-match-length.js 16`.
- `node tools/winrate-all-arenas-3v3.js 1` (0 easy, 1 normal, 2 hard) and `node tools/winrate-all-arenas-duel-and-length.js duel` or `len`. Those numbers are from before the tuning pass of 29 Dec; `node tools/tune.js curve 2 all` is the measure now, and its table is in `docs/SUPPORT.md` (casual player: 3v3 99, 68, 29; duel 99, 67, 30).
- `tools/smoke.sh` opens the game offline: expect all 8 `packs` true, music true, and no `[err]` line. Picture: `shots/smoke.jpg`.
- `tools/shoot.sh <scene.js> '<json>'` rebuilds and photographs the game with a stepped clock. Ready scenes: `tools/scene-ultimates.js`, `scene-attacks.js`, `scene-title-and-arenas.js`, `scene-triangles.js`. Write your own in `tools/`. Look at the pictures with the Read tool before you claim anything about looks.
- Without a graphics card a picture takes 1 to 3 seconds a frame, so take few, and judge speed by comparing two versions, not by the clock.
- To drive the player in a scene use `inp` (for example `inp.atk = true`) or `sim.o.auto = true`: the game overwrites `P.cmd` every step. CSS animations run in real time while the clock is stopped, so hide `#cut` in stills.

- `tools/shoot.sh tools/scene-eye.js` (KIT.md, section 14) films from behind the hero. `tools/scene-shoulder.js` is the same idea.
- All ten boss models exist in `src/bosses/`. `node tools/check-maps.js <id> --draw` checks a map.

## Outfits and trophies (25 Dec)
- `src/wear.js`: DYES names each hero's own colours, LOOKS says what an outfit turns them into (`paint` rewrites the vertex colours, the hero file stays as it is), GEARS holds the extra shapes, FITS their size and place per hero. `dressUp(rig, { skin, head, back })` puts everything on.
- Powers of the trophies: TROPHIES in `src/sim.js`, given to the player only through `o.gear`. Check with `node tools/test-trophies.js`.
- `src/wardrobe.js`: the screen. Saved under `wi.wear` in the browser. Computer heroes get a random outfit, never a trophy.
- Pictures: `tools/scene-wear.js` (one hero on a plain stage), `tools/scene-ward.js` (the screen), `tools/flow-wear.js` (a whole session with taps).

## Second versions, sets, levels (25 Dec, evening)
- `ALTS` in `src/arts.js` holds the second version of all 32 abilities, `fireAlt` what they do. A hero with swapped abilities gets its own copy of `D` (`kitOf`), so `u.D.ab[i]` is always right. `a.alt` marks a second version, `a.s` is the word on its button, `a.snd` its cast sound, `a.reach` how near a computer hero must be to use it.
- Computer heroes take each second version with a chance of `o.alts` (.35 in the game, 0 in the tests unless asked).
- Charms (`CHARMS`) and sets (`SETS`) work only for the player: `o.gear` and `o.charm`. `u.set2` and `u.set3` name the set.
- New effects: `ARTFX` (one-off), `ARTZONE` (stays or circles), `ARTPROJ` (flies) in `src/fx2.js`. Sounds are matched by effect name in `FXSND` (`audio.js`).
- Hero levels: `src/grow.js`, saved as `wi.grow`. `Grow.gifts(hero, level)` is the unlock ladder.
- Checks: `test/test-sets.js` (rules), `tools/test-arts.js` (strength of each version), `tools/test-sets-strength.js`, `tools/sweep-dressed.js` (ten whole matches with everything on), `tools/scene-arts.js` and `tools/scene-grow.js` (pictures), `tools/flow-grow.js` (a session with taps).
- Strength on Normal with a casual bot (60 matches each, so about 6 points of noise): first versions 58 to 77%, second versions 48 to 78%, full sets 63 to 82% against 62% with nothing.

## Music
`Snd.score(mode)` in `src/music.js` picks the recording: `a_<arena>` in the match, `a_boss` while a boss fight is near the player (`Snd.bossOn`, set in `step`), `PUSH` (`a_market`, the battle version of the main theme) from the surge on, starting at its last chorus. `sting` ("dun dun dun DUNN") belongs to the opening before the first blow and must not play during a match (the owner, 31 Dec). A score that was interrupted goes on where it stopped. `score/seams.py` checks the loop points. The app takes the same loop points from `godot/data/loops.json` (`node godot/tools/sync-numbers.js` after a change to `TRACK`); until 31 Dec it jumped from the end of the file to its opening. `godot/test/loop.gd` plays every piece across its join and compares.

## Heroes in the hand of their posters (31 Dec)
The owner asked how close the 3D heroes could get to the poster art. All eight now carry their poster's face, colours and cloth, in both versions.
- **`tools/poster/bake.py`** does it. It fits the painted face to the head with landmarks, reshapes the head and body (smaller head, longer legs), carves real relief (brow, eyes, nose, cheeks), and writes the hero models plus `face-<hero>.webp` and `cloth-<hero>.webp`. It needs the poster pictures and the models as they were before the first bake (git: `dbc21b4`), never a baked model. `scene-poster.js` photographs the result next to the poster.
- **The owner's own notes on faces, keep them:** Tang's eyes and nose at an angle that gives depth, a shorter face; Wukong's fur closing in around the eyes, chops and a long chin tuft; Bull's red eyes; Iron Fan's face is not taken from her poster (it looks up at her) but painted on the same base as White Bone's, with her own skin, jade eyes and red lips.
- **Wukong's side hair and beard** (31 Dec, second round, the owner asked for a change): `tools/poster/fur.py` grows locks from the skin that sweep away from the face, in rows like shingles, with a long pointed beard over the scarf. `LINE` in it says where the hair starts, which way it goes and how long it is. The old side tufts, the round ears and their rings are gone.
- **Arms** (1 Jan): the owner found every hero's arms broken except Wukong's and Bajie's, so those two keep the old solver (`Rig.arm`) and everyone in `ARMS` (`src/anim.js`) gets `Rig.reach`: the elbow hangs down and out and swings away from the trunk, whose size is in `ARMS`; a long shaft is pushed in front of the body; `wrist` turns the fist round the shaft; the second hand takes the nearer side of it and lets go of what it cannot reach. `POISE` holds each one's own stance and run. `loosen` gives shoulder armour (`padR`, `padL`, 42% of the arm's turn) and wide sleeves (`slvR`, `slvL`, hang by weight) bones of their own when a hero's file is read. Look with `tools/scene-stances.js`, measure with `tools/check-arms.js` (should stay under 1%). After a change: `export-rigs.js`, `export-wear.js`, `build_rigs.gd`, `build_wear.gd`.
- **Tang's head** was built new (31 Dec): the owner found every patched version strange, and he was right. On the poster Tang looks down by about 33 degrees, and that picture had been laid flat on an upright head. `tools/poster/monk.py` starts from his face measured in 3D (`tang_face.npy`, 468 points found with MediaPipe's face mesh), sets it upright, grows a skull round it and projects the poster back at the angle it was painted. It also makes his neck, ears and the white crossed collar. Check the angle of a poster's head before painting any other hero from one.
- Every colour on a model is matched to the nearest name in `src/wear.js` and repainted by the outfit. `linen` (his collar) and `stubble` (his shaved hair) were added there for that reason: a new part in a colour without a name turns red or brown.
- **"One side is flat"** was light, not shape: the heads measure the same left and right to 0.2 mm. The painted light on a face is evened left to right, so do not put one-sided shadow back into a face picture.
- **In the shader**: `brocade()` in `src/models.js` and `godot/shaders/hero.gdshader`. The model's `_FACE` values say where the face picture and the cloth go. Only the first outfit wears the poster's colours (`dye` in `src/wear.js`); the others keep their own.
- **Painted sky behind the title and wardrobe**: `src/air.js` (camera layer 3) and `breathe()` in `godot/game/main.gd` (cull layer 11).

## White Bone: grave rot (31 Dec)
The owner agreed to make her the hero of damage over time.
- Her abilities leave **marks of rot** (up to 5, 3.5 s each time, `TUNE.rot` in `src/sim.js`). More marks, more damage each second. A target that dies rotten passes half its marks (rounded up) to up to 3 enemies within 5 m. Her ultimate reaps every mark at once, and the computer waits for marks before using it.
- Five small marks under a health bar show the count; rot's numbers are violet. A cleanse takes all of it.
- **Balance**, computer against computer: she wins 50% of team fights and 54% of duels (before: 44% and 52%).
- `test/test-rot.js` checks the rule.

## Computer heroes and their escapes (31 Dec)
A `//` comment inside a one-line function had switched off every escape ability of computer heroes since the 1.6 work. Fixed, and tested in `test/test-rot.js`. Use `/* */` inside one-line functions. Difficulty after both changes (casual stand-in, 3 v 3, Easy / Normal / Hard): 99 / 66 / 34; duels 99 / 74 / 29.

## The ultimate fills with what you do (30 Dec, evening)
The owner asked for it "like Overwatch": the ultimate comes back faster the more damage and healing a hero does, and abilities count 20% more than blows.
- **The rule** is `fill(u, n, k)` in `src/sim.js`. `cds[3]` is still the seconds to go, so the CPU, the buttons and the Godot translation needed nothing new. The clock alone takes half of each second off (`TUNE.ult.idle`); the rest comes from damage dealt, healing and shields given to friends, and blows taken for them.
- **What counts:** health dealt to a hero in full; to soldiers, bosses and buildings 35% (`rest`); healing a friend, a shield that actually holds, a skull or Bajie's guard taking a blow. Abilities count 1.2 times (`ab`), damage over time counts as whatever lit it. Healing yourself does not count. The ultimate's own damage and healing never fill the next one.
- **Only what a blow really takes counts**: the health that was there and the shield it used up, not the part of a blow past the last of a target's health. What an ultimate leaves behind is still the ultimate (Sha's pools take the ability's mark through `pour`, a slam into a wall through `slamAb`). A friend's shield on Bajie that takes a guarded blow counts for its giver.
- **Every hero has a price** (`TUNE.ult.per`: health for one second at level 1), because a tank deals less than a fighter. The prices are set with `node tools/ult.js` so that an average match fills the ultimate as fast as the 46-second clock used to: about 3.5 to 4 ultimates a hero a match, 51 to 57 seconds apart, as before. Change an ability's numbers by much and run it again.
- **The price rises with the average level of all heroes in the match** (`lvA`). Two things were tried first. No rise at all: ultimates came faster and faster as heroes grew, matches ended 12 seconds sooner and two of 80 ended before three minutes. Each hero's own level: whoever was behind got a cheaper ultimate, and the casual player's wins on Normal fell from 71% to 60%.
- **Difficulty is where it was** (80 matches each, casual stand-in, 3 v 3: 98 / 71 / 21 against 100 / 71 / 31; duel 100 / 73 / 33 against 99 / 69 / 26; Hard 3 v 3 over 240 matches: 26% against 29%). What did change on Hard: the side that is ahead gets its ultimates sooner and closes the match about 15 seconds earlier (median 242 s against 260 s; 15% of matches go to the clock against 31%; 3% end a few seconds before three minutes against 1%). A larger `idle` softens that.
- **On screen** the ultimate's button shows a percentage, not seconds, and the first time you use it a line in the news says what refills it. The first one still comes at level 4.
- `test/test-ult.js` checks each part of the rule.

## Cel shading and ink lines (30 Dec, afternoon)
The owner chose this look over new models. It is the same in both versions.
- **Light in bands.** The sun's light on a fighter is two flat tones and one of shade, with a thin warm line where they meet; highlights have a hard edge; the edge light is one hard band on the sunny side. Web: `TOON` and `RIM` in `src/sculpt.js`. App: `cel_turn`, `light()` and `edge()` in `godot/shaders/fighter.gdshaderinc`. Heroes, what they wear, soldiers and bosses all get it.
- **Faces keep the soft turn.** Hard shade across a nose and a mouth reads as dirt. Each corner knows how much of it belongs to the head bone (`vHd` on the web, `face_w` in the app; the bone's number is `uHeadB` / `head_b`), and the light blends back to the old painted turn by that much.
- **The ink line** is the hero's own shape pushed out along its normals and drawn inside-out, dark with a breath of the colour under it. It is set back from the eye, and more on the head, so it shows round the outside and stays out of noses, mouths and folds. Nothing that glows gets a line. Web: `inkMaterial` in `src/sculpt.js`; a hero has `rig.ink`, what it wears gets one from `inkOn` in `src/wear.js`, and `inked(rig, false)` hides them while a hero dissolves. App: `hero_ink.gdshader` and `gear_ink.gdshader`, attached by `Dress.ink`.
- **Only heroes are inked** (and what they wear, and their doubles). Soldiers are not, so that heroes stand out in a crowd. Bosses are not: their shapes are many thin overlapping pieces, and the line turns them into hatching (tried on the Cloud Crane Elder).
- **Cost.** In the app's battles a hero is about 100,000 triangles (`mid`), so the line is drawn from the coarse shape (`lite`, 12,000) as one more worn `Piece` named `_ink`: an outline does not need more, and drawing the fine shape twice nearly doubled the picture's triangles. On the title, in the wardrobe and with the picture set to Fast, the line is a `next_pass` of the hero's own material. On the web the line adds about 3% to a battle's triangles.
- If the line ever needs to be a setting, `wide` on the two ink shaders and `w` on `inkMaterial` scale it; 0 switches it off.

## Posters and ultimates (30 Dec)
- **The posters** are eight tall paintings of the heroes and one night landscape that Codex made for its own version of the game. They are in `assets/art/` (web, `.webp`) and `godot/art/poster/` (app, `.jpg`). Web: `ART[hero]` in `src/main.js`, loaded by `loadArt`. App: `Hud.poster(hero)`. `FACE` in both says how far down each picture the eyes are.
- They are shown on the title screen (down the left edge, behind the words), in the opening scene (one strip on each drum, foes right, you left; app only so far), when you cast your ultimate (`cut` in both versions) and, as a small face card, when a foe casts one near you (`warn`).
- **An ultimate's blows are marked**: `ab` is 2 for an ultimate and 1 for any other ability (never `true`: the Godot rules compare it), so a `dmg` event carries `ult: 1`. Those numbers are gold, a little bigger, drawn above everything else that is said, and gathered on their target for 0.45 s so that nine tolls do not make nine numbers. The running total stands above the health bar (`tally`).
- **Sounds**: `cutin` (your ultimate), `warn` (a foe's), `ulthit` (yours lands on a hero), and `ready`, which the app never played before. New sounds: draw them with `tools/sound.sh bench '{"only":"^(cutin|warn)$"}'`, add them to `sfx` in `godot/data/names.json`, then `python3 godot/tools/sounds.py cutin warn`.
- The old banner across the top third covered the very numbers it announced. `say` is still used for the arena's name, kill streaks and the like.
- **A signature for every ultimate** (`assets/music/u_<hero>.mp3`, written in `score/ults.py`): `Snd.motif(hero, who)` in `src/music.js` and `Snd.motif` in `godot/game/snd.gd`. who 0 = you, 1 = a friend near you, 2 = a foe near you (played three semitones lower). The score steps back 6 dB under it. A friend's or foe's is skipped while another is still playing. With music off, the old gong plays instead. `godot/test/sig.gd` checks it.
- **The endings** (`win.mp3` 20 s, `lose.mp3` 16 s) are new, also from `score/ults.py`. The short ones they replace are in the git history.
- **The app's sound clock** (`Snd.clock`) is set by the match to its own clock, which starts again at zero with every match. The setter forgets the kept times when the clock goes backwards; before 1.4 a second match in one sitting lost most of its sounds for as long as the first had lasted.
- With animations off (`html.calm`: reduced motion, or camera shake turned off) the cut-in and the warning card are shown plainly and taken away by a timer in `cut` and `warn`.
- `test/play.gd casts=3 shout=1` photographs the cut-in and the warning held still; `flight=0.2,0.8,1.4` the opening's posters.

## Three heroes with their own way of fighting (25 Dec, evening)
- Rules in `src/ways.js`, looks in `src/fx3.js`, checks in `test/test-ways.js`, pictures with `tools/scene-ways.js`, cost per frame with `tools/cost-ways.js`.
- Meters: `D.res` is now `qi`, `spirit` (Tang), `gale` (Iron Fan: filled by moving), `bones` (Bone Spirit: 20 a bone, filled by deaths near her) or `tide` (Sha: filled by blows on him and friends within 9 m). `METER` has the names, `meterAt` what a hero starts with, `Sim.meter` the slow filling.
- Iron Fan: `D.sweep` + `D.arc` (one beat hits everyone in front), `D.glide` (attacks don't slow her), full Gale adds a blade down the lane. `o.slam` on a hit = stunned and hurt if knocked into a wall or edge. `sim.walls` are walls of wind: `sendBack` turns enemy shots round, guardians' shots just stop. `a.hops` = how many times an ability can be used for one price.
- Bone Spirit: `D.drain` (a `drain` event each pulse, `k` 0 to 5 = how long it has held). `a.all` = spends every bone. Skeletons are pets with `hid: 'skel'` (model: `TROOPS.skel`). `st.guise` = disguised: `unseen()` for the other side, drawn as one of their soldiers; `u.ambush` marks the first blow out of it. `st.fear` = runs away.
- Sha: `u.ward` skulls (`guardWith`, `skull`), `pour` leaves river water (zone look `stream`; pools on one spot count once through `wetT`), `st.sink` = under the ground.
- Strength, computer against computer, 3v3: every hero between 40% and 65% on Normal and Hard (320 matches).

- 25 Dec, late: the six soldier models from `codex/troops` are in. The Bone Spirit's skeletons (`skel`) are sculpted in the game, so `troopModel` never looks for a download for them.

## Looks, sound and speed (26 December)
- **Fighters stay readable.** The picture's alpha says who stands where: ground 1, sky up to 1.25, heroes .36, troops .6 (`uMark`). Every effect is drawn with `...VEIL` (src/post.js), which multiplies its light by that note. New effects should use `VEIL` too. A new arena's sky must write alpha 1 to 1.25: check with `node tools/cap.js tools/marks.js '{"w":480,"h":270}'`.
- **Dust and smoke** are lit puffs. Their colour comes from the arena's sun and sky (`PUFF`, set in `World.settle`).
- **Labels**: plates fade under the fixed panels (`underPanel`), damage numbers stand in a column beside the body, pins sit on the edge of the screen.
- **Sound**: `node tools/cap.js tools/sound-gaps.js` plays matches and lists every event that makes no sound. `whose()` brings the player's own blows forward.
- **Speed**: `src/keep.js` keeps one material per shader program so nothing is compiled twice, and plays each hero's abilities once behind the loading screen. Compare before and after with `tools/budget.js` and `tools/compiles.js`.
- **Light heroes**: after changing a hero's GLB, run `node tools/lighter/make.mjs` (needs `meshoptimizer`) and commit both files.
- **Whole matches**: `tools/play-through.js` plays every arena to the end and prints errors.

## The sky's soft light has always read zero (found 26 Dec 2026)
`World.ambient()` (src/kit/d-sky.js) measures the sky with a flat camera, and the lens window in src/view.js throws that picture away because it lies "at the lens".
So `AMBP`/`AMBN` are zero in every arena, on every device, and all ten arenas were tuned that way. Giving its material `defines = { WI_SOLID: '' }` would fix the
measurement and brighten every shadow in the game: do it only together with a fresh look at each arena's light.
