# Flower-Fruit Mountain and the demon host

![Six original troop models in a studio render](troops/lineup.jpg)

Teal monkeys have round ears, tails and gold shields. Red demons have ivory horns, tusks and swept blades. Look for the plumes on swordsmen, the broad hats and quivers on archers, and the twin standards on captains. The studio lineup above uses smaller captains for comparison.

## Models

Each file in `assets/models/` contains a single indexed, skinned primitive. Each army shares one 1024 × 1024 sRGB sheet across all three ranks. Keep the matching PNG beside the GLBs when importing them into other tools. The game reads the metalness, roughness and emission values from vertex data.

| Role | Teal GLB | Triangles | Bytes | Red GLB | Triangles | Bytes |
| --- | --- | ---: | ---: | --- | ---: | ---: |
| Swordsman | troop-monkey.glb | 2,718 | 100,492 | troop-imp.glb | 2,552 | 96,292 |
| Archer | troop-monkeyB.glb | 2,666 | 98,308 | troop-impB.glb | 2,672 | 99,204 |
| Captain | troop-monkeyC.glb | 2,908 | 108,296 | troop-impC.glb | 2,883 | 109,084 |

The sheets are `troop-monkey.png` (237,779 bytes) and `troop-imp.png` (236,146 bytes). The two armies together use 1,085,601 bytes before the hosted JSON wrapper.

![The six ranks with Wukong in the game engine](troops/ranks.jpg)

## How loading works

- `troopId()` in `src/heroes.js` maps the existing melee, cast and big units to the three ranks. Captains use the original large melee fallback.
- `TroopPack` in `src/models.js` uses the hero loader's `Pack.read`. A role switches when both its GLB and sheet are ready. Active and pooled soldiers keep their skeleton, current pose, hit effects and animation timing. A failed download leaves the fallback in place until reload.
- The existing game code animates the bones. Archers use the old two-handed ranged stance and the same magical shot. Movement, attacks, stun and fall come from the game, so standalone viewers show the bind pose.
- Loaded models use one mesh at all distances. The 40-soldier scene below uses six shared geometries and two sheets for 106,601 triangles in the main pass. Shadows add work.

![Two ranks of 20 on Cloud Terrace at the game's wide camera setting](troops/wave.jpg)

## Check the assets

Run from the repository root. The troop test is included in `npm test`. Run it directly to see individual counts.

```sh
npm test
node test/test-troops.js
node build.js hosted
```

With the project's Playwright and Chromium setup, stage a comparison with Wukong and the 40-soldier formation. The results in `shots/` show the game shaders. The close view reduces the captains to fit. The overhead view uses match sizes. The touch setting exercises the LOW renderer in Chromium. Measure frame rate separately on real phones.

```sh
bash tools/shoot.sh tools/scene-company.js '{"w":1570,"h":820}'
bash tools/shoot.sh tools/scene-company.js '{"w":930,"h":484,"touch":true,"name":"pocket"}'
```

## Edit the designs

`tools/troops/forge.js` defines the silhouettes and equipment, `mesh.js` binds them to the existing skeletons and writes GLBs, and `atlas.js` draws the two texture sheets. These tools overwrite the corresponding assets. The game, tests and mesh-only export use the checked-in Three.js library. Only repainting the PNGs requires Sharp.

```sh
node tools/troops/forge.js --mesh-only
# For a full bake including the two sheets
npm install --no-save --package-lock=false sharp@0.35.6
node tools/troops/forge.js
node test/test-troops.js
```
