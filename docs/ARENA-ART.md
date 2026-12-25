# Making one arena

You own one arena: `src/arenas/<id>.js` (look, scenery, air) and `src/maps/<id>.js` (ground plan, obstacles, objective spots). Read AGENTS.md and docs/NOTES.md, KIT.md (scenery kit) and MAPS.md (map format) first.

**The owner's words:** "I want realistic stylized graphics. WOW me. I want to be in the world. I want arenas to be unique to their names. I want bigger maps."

**The test:** a stranger who sees one unlabelled picture from behind the hero's shoulder should be able to name the place, and should want to walk into it. Two arenas must never look like the same kit with new colours.

**What makes it a place**
- One unforgettable landmark, big, visible from most of the map, that belongs to the name. Then a skyline, a middle distance and close detail, so the eye always has three depths.
- A route that tells a story from your pagoda to theirs: each stretch has its own space, light and view (open, tight, high, sheltered). Both sides stay fair.
- Ground you would recognise by itself. Edges that are real edges: cliffs, water, walls, crowds, trees.
- Light with a clear idea: time of day, one dominant source, where the shade falls, what glows and why.
- Signs of life and history: things moving, things worn, things left behind. Small stories from the novel for people who look.
- Fighters must still stand out: calmer, slightly darker ground in the lane, no strong pattern at body height behind the fight, warnings on the ground still readable.

**Rules**
- Keep the walkable ground flat at y = 0. Height is for everything around it. If you change the ground plan or obstacles, rerun the stuck test and win rates named in MAPS.md for your map and keep them in range.
- Shapes near the camera path must not block the shoulder view: tall things go outside the walkable edge or are marked as obstacles as KIT.md and MAPS.md describe.
- Budget for the whole arena without fighters: desktop up to 1.6 million triangles and 200 draw calls, phone (`this.low`) up to 600 thousand and 100. Use instancing, and fewer, better things. Build in small steps so that loading does not freeze the page.
- Edit only your two files. If the kit lacks something you need, write it inside your arena file. Prefix any top-level helper with your arena id.
- Everything original and generated in code.

**How to work:** look at the arena as it is now from the shoulder and from above, decide the picture you want, build big to small, and look after every pass from at least four spots along the route. Be your own harshest critic. When you think it is done, list its three weakest things and fix them.

Commit on your branch. Reply in under 250 words: what the place is now, the paths of your four best pictures (three from the shoulder, one from above), triangles and draw calls for desktop and phone, win rates if the plan changed, and what is still weak.
