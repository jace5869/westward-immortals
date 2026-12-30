# Westward Immortals: notes for every AI and person working here

A browser arena game (League of Legends / Smite style) set in *Journey to the West*, played against the computer in matches of 3 to 5 minutes. Plain JavaScript and Three.js r160, no framework, no server, one page. It must run well on a phone.

## Start here
```
node build.js            # makes playable.html: open it in a browser, works offline
npm test                 # builds, then checks the rules (about 20 seconds). Must pass before you hand anything in
node build.js hosted     # makes dist/: the version that goes online
node build.js desktop    # makes desktop/Westward Immortals.html: one file with everything inside, for a computer
npm run build:android    # makes the Android app (needs the Android SDK, see android/README.md)
```
Only the picture tools need `npm install` (Playwright). The game itself has no dependencies to install.

## How we share the work
Claude, Codex, Gemini and the owner all work in this repo, so:
1. Start from a fresh `main`. Make a branch named after you and the job: `codex/scorpion-model`, `gemini/minimap`, `claude/abilities`.
2. **Look at the open pull requests first, and open a draft one as soon as you start**, saying which files you will touch. If somebody already has a file open, pick another job.
3. One job per pull request. Never push to `main` and never rewrite its history: the owner merges.
4. In the pull request say what changed, how you checked it (numbers, pictures), and what is still weak. Say plainly if something did not work.
5. Do not reformat, rename or tidy files you were not asked to change. Lines here are long and hold several functions, so make small exact edits or merging will hurt.
6. This repo is public. Never commit keys, passwords, personal details or files somebody else owns. (`android/app/test.keystore` is the one exception: a test key that is public on purpose.)
7. The live game is updated from `main` only, after the owner has said yes. Do not publish it elsewhere.

## What the owner wants
- **Looks:** realistic but stylised, like a modern console game: believable light and materials on characterful shapes. Never flat, toy-like or like sprites. "WOW me. I want to be in the world."
- **Arenas:** each one true to its name. A stranger should be able to name it from an unlabelled picture.
- **Abilities:** impactful and stunning. Names in English, with character, not generic. Ultimates as big as Wukong's giant staff, the temple bell and the Buddha's hand, which he loves.
- **Keep:** those three, a blue Sha Wujing, the eight hero models in `assets/models/`, the title theme and the first battle theme.
- **Camera:** from high above like Diablo 4, so you can see around you. The camera behind the hero is an option.
- **Difficulty:** he found the computer too hard once. Normal should be a fair win for a casual player.
- **Original work only.** Characters come from the 16th-century novel. Nothing copied from films, other games or songs.
- **Music:** every arena has its own battle score in the style of its place, boss fights have one too, and the first battle theme comes back for the finish.
- No shop, no paid items, no random loot. What you unlock, you earn by playing.

## How it is put together
`build.js` joins everything in `src/` into **one shared scope**, so every top-level name must be unique across all files; it stops with an error if not. Files in `maps/`, `kit/`, `arenas/`, `ults/` and `bosses/` are picked up by themselves. A new file directly in `src/` must be added to `order` in `build.js`.

| Part | Files |
|---|---|
| Rules, objectives, computer players, balance (`TUNE`) | `sim.js`: no graphics, runs in Node, same seed gives the same match |
| Ground plans and objective spots | `maps/<arena>.js`, explained in `docs/MAPS.md` |
| Scenery | `arenas/<arena>.js`, with the building kit in `kit/` (`docs/KIT.md`, `docs/ARENA-ART.md`) |
| Light, materials, picture effects | `world.js`, `kit/a-light.js`, `kit/b-mats.js`, `post.js` |
| How Iron Fan, the Bone Spirit and Sha fight | `ways.js` (rules), `fx3.js` (looks) |
| Smooth play: shaders kept and warmed up, abilities rehearsed before a match | `keep.js` |
| Phone versions of the heroes (`*-light.glb`) | made by `tools/lighter/make.mjs`, never edited by hand |
| Second versions of abilities, charms, sets, runs | `arts.js` (rules), `fx2.js` (looks); hero levels and what they unlock: `grow.js` |
| Heroes | `heroes.js` (built from code), `models.js` (loads the GLB models), `anim.js`, `faces.js`, `sculpt.js` |
| Outfits and trophies | `wear.js`, `wardrobe.js` |
| Armors: the two highest outfits of each hero, with light of their own, shoulder guards, a back piece and an aura | `armor.js` (the glow itself is in `sculpt.js`: `GLOWF`) |
| Ability effects | `fx.js`; ultimates in `ults/<hero>.js` (`docs/ULT-ART.md`) |
| Bosses | `bosses/<arena>.js` (`docs/BOSS-ART.md`) |
| Sound and music | `audio.js`, `music.js`; the scores are in `score/` |
| How the ultimate refills (damage and healing) | `fill` and `TUNE.ult` in `sim.js`; bench `tools/ult.js`; test `test/test-ult.js` |
| Cel shading and ink lines on heroes | `TOON`, `RIM`, `inkMaterial` in `sculpt.js`; in the app `godot/shaders/fighter.gdshaderinc`, `hero_ink.gdshader`, `Dress.ink` |
| Posters (title, opening, ultimates) | `assets/art/`, `ART` and `cut` in `main.js`; in the app `godot/art/poster/` and `Hud.strip` |
| Camera and controls | `view.js` |
| Match screen, menus | `main.js`, `hud.js`, `wardrobe.js` (wardrobe and abilities sheets), `index.html` |

The rules never draw. They put events in a list (`emit('fx', ...)`, `'cast'`, `'kill'`) and `main.js` turns each one into effects and sound. Keep it that way: online play depends on it (the unfinished branch `online` has a match server).

More detail, test tools and what we learned the hard way: `docs/NOTES.md`.

## Limits
- A frame: up to 2.5 million triangles and 350 draw calls on a computer, 1.1 million and 180 on a phone (`LOW`, `world.low`).
- Loading an arena must not freeze the page: spread heavy work over frames.
- No downloads while playing except what is in `assets/`. The online version may load Three.js and fonts from a CDN only.
- After a change to the rules run `npm run test:balance`, and for anything about strength `node tools/tune.js curve 2 all` (20 minutes). On Normal a casual player should win about two matches in three; on Easy a beginner about nine in ten; on Hard a good player about half in 3v3. Then `node godot/tools/js2gd.js` and `node godot/tools/sync-numbers.js` carry the numbers into the app. If a number in an ability's text changes (seconds, how many), change the text with it: two were left wrong once.
