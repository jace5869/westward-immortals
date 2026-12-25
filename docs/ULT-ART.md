# Making one ultimate unforgettable

You own one hero's ultimate: `src/ults/<hero>.js`. Read AGENTS.md and docs/NOTES.md first.

**The owner's words:** "I want flashier ultimate abilities." "I want the abilities to be impactful and stunning." His favourites are the giant staff, the temple bell and the Buddha hand.

**The bar:** it should look like the moment in a film where the music drops. The player waits most of a minute for it, and it should make them grin every time.

**What makes it land**
- A clear story in time: gather (the world reacts, light drains or bends), strike (one huge readable shape, fast), consequence (ground, dust, light and debris answer), afterglow (something remains for a few seconds).
- One hero shape, sculpted and lit like a real object, not a glow. Particles support it.
- Scale against the world: it should tower over the fighters from the shoulder camera.
- The world reacts: ground cracks or floods or freezes, a shock travels through dust and grass, the light changes colour, nearby things tremble.
- Its own silhouette, colour, rhythm and direction. No two ultimates may feel alike.
- The player can still see their hero, the enemies and the danger area. Thin out what is close to the camera, and never fill the whole screen with one flat bright colour for more than about a tenth of a second. No rapid full-screen flashing.

**Rules**
- Timing, size and damage belong to `sim.js`. Your effects must match when and where damage really happens: read this hero's ultimate in `sim.js` and the events it sends. If the look needs a longer wind-up or different timing, describe the change in your reply and do not make it.
- Phone cost: honour `F.q` and `F.low`; peak extra cost up to 250 thousand triangles and 40 draw calls on desktop, a third of that on phones. Free everything you create.
- It must also look right when the computer casts it at the player, and when two are cast together.
- Edit only your file. New sculpted pieces go in it too, as `PIECES.<hero>...`.

**How to work:** `tools/shoot.sh tools/scene-ultimates.js '{"heroes":["<hero>"],"ult":[0.2,0.5,0.8,1.2,1.8,2.6]}'` shows the overhead view; the shoulder scene in AGENTS.md and docs/NOTES.md shows the view most players have. Judge both, mostly the shoulder one. Look at the frames in order, as a sequence.

Commit on your branch. Reply in under 200 words: the sequence in one or two sentences, paths of your best four pictures, peak cost, and what is still weak.
