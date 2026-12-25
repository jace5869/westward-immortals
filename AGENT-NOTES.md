# Westward Immortals: notes for every agent

A browser arena game (League of Legends / Smite style, *Journey to the West*, versus the computer, 3 to 5 minute matches). Plain JavaScript and Three.js r160. The full brief, with goals and known weaknesses, is `/home/claude/export/Westward-Challenge-Round-2.md`.

## The owner's rules
- Keep what he loves: Wukong's giant staff, the temple bell, the Buddha hand, a blue Sha Wujing, the Codex hero models, the battle theme.
- Ability names stay as they are. Heroes must never look like sprites. Pretty and stylised, not early-2000s.
- He plays on a phone too, so phone cost matters. Original work only: nothing copied from other games or films.

## Your copy
You have your own git worktree on your own branch. Work only inside it. Never touch `/root/game`, `/home/claude`, another agent's `/root/wi-*` folder, or anything online. Do not publish anything.
- `src/` source. `node build.js` makes `playable.html`. `assets.js` and `assets-closeups.js` are shared links: read only.
- Lines are very long and many hold several functions. Make small exact-text edits (a short Python script that asserts each old string is found once works well), or merging will conflict. Do not reformat or rename things you do not own.
- Every edit must keep `sim.js` free of graphics: it runs in Node, and is deterministic for a given seed.

## Tests
- `node test-round-1-fixes.js` must keep giving: misses 0, pillar kill credited to 1 team 1, spirit 0.0, siege 12.98 / 13.00.
- `node test-win-rates.js 24` (casual bot, one arena; `MP=<arena id>`), `node test-match-length.js 16`.
- `node tools/winrate-all-arenas-3v3.js 1` (0 easy, 1 normal, 2 hard) and `node tools/winrate-all-arenas-duel-and-length.js duel` or `len`. Baseline: 3v3 Easy 160, Normal 129, Hard 80 of 160; duel Normal 116, Hard 64 of 160.
- `tools/smoke.sh` opens the game offline: expect all 8 `packs` true, music true, and no `[err]` line. Picture: `shots/smoke.jpg`.
- `tools/shoot.sh <scene.js> '<json>'` rebuilds and photographs the game with a stepped clock. Ready scenes: `tools/scene-ultimates.js`, `scene-attacks.js`, `scene-title-and-arenas.js`, `scene-triangles.js`. Write your own in `tools/`. Look at the pictures with the Read tool before you claim anything about looks.
- Two CPU cores, no GPU, four agents. A frame takes 1 to 3 seconds. The scripts already queue for the browser, so use them, take few pictures, and run at most one long job at a time.
- To drive the player in a scene use `inp` (for example `inp.atk = true`) or `sim.o.auto = true`: the game overwrites `P.cmd` every step. CSS animations run in real time while the clock is stopped, so hide `#cut` in stills.

## When you finish
Commit on your branch. Reply in under 300 words: what changed (file and function), numbers or picture paths that prove it, what you tried and dropped, what is still weak, and anything the other agents' work could break. Say plainly if something did not work.
