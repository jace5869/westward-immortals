# Making an arena boss

You are the character artist for one boss. Your file is `src/bosses/<id>.js` and nothing else (plus a tool scene of your own if you need one). Follow the boss contract in AGENTS.md and docs/NOTES.md.

**The bar:** the player stands two metres from this creature with a camera behind the shoulder. It should make someone say "wow", sit naturally beside the detailed hero models, and read as this one character from its silhouette alone. Realistic stylised: believable anatomy, weight, layered armour, cloth, fur, scales or stone, on a bold shape. Not a toy, not a pile of ellipsoids, not smooth plastic.

**How**
- `src/sculpt.js` has the SDF sculpting used for the older characters (`sculpt`, `sdf`, `E` ellipsoid, `C` capsule, `B` box, `strand`, `lock`, `mirror`, `M` material by position, `heroMaterial`), and `src/heroes.js` shows it in use. Use it, or build geometry directly, or both, whichever gives the best result. Look at how the Codex heroes read on screen for the standard to match.
- Work in passes: big shape and pose, then secondary forms, then face and hands, then materials, then motion. Look at pictures after each pass and fix what looks wrong. Get the face right: it is what people look at.
- Surface: real variation in colour, roughness and metal, worn edges, darker recesses. Generate small tiled detail textures if they help (share them; keep phone memory in mind). A few glowing parts are fine; glow is not a substitute for form.
- Motion without a mocap rig: parts on a small hierarchy of groups or bones, driven in `update`. Breathing idle with weight shift, a heavy walk scaled by `unit.mv`, and `act` moves with a clear wind-up in the first 45% (the player must be able to read it and dodge), a fast hit, and a recovery. `atk` is a quick single blow, `slam` hits the ground around it, `special` is its signature, `roar` is its entrance. A death collapse from `unit.dead`, finished within 2 seconds and then still. Everything must come from the time in `act.t` and `dt`, with no random jitter that breaks with a stepped clock.
- No gameplay, sound or ground effects: others do those.

**Budget:** up to 45,000 triangles on desktop and 16,000 when `low` is true, at most 12 draw calls, and under about 1.5 seconds to build here (`build` may cache geometry). Only one boss is loaded per match.

**Original work only.** These characters come from a 16th century novel, so invent your own look for them. Do not reproduce a design from any film, show or game.

Commit on your branch when done. Reply in under 200 words with the numbers from the viewer, the paths of your best three pictures, and what is still weak.
