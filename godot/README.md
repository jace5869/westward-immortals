# Westward Immortals in Godot

The whole game as an Android app: ten arenas and their bosses, eight heroes with both versions of every ability, outfits, trophies, charms and sets, hero levels, the opening scene, settings and saved progress. It takes over from the app in `android/`, which shows the web game. The web game in `src/` stays the original. **Nothing here is written twice by hand if a tool can carry it over.**

| What | Comes from | Tool | Ends up in |
|---|---|---|---|
| Match rules | `src/sim.js`, `arts.js`, `support` | `node godot/tools/js2gd.js` | `game/rules.gd` (do not edit) |
| Hero and ability numbers and texts for the menus | `src/sim.js`, `arts.js` | `node godot/tools/sync-numbers.js` (or the exporter of outfits below, which writes them too) | `heroes` and `alts` in `data/gear.json` |
| Arenas, their shadows and light, the things in them | the running web game | `tools/export-arena.js`, `build_arena.gd` | `arenas/` |
| Materials only one arena or boss has (water, lava, ice, silk) | the running web game | `tools/gl2gd.js` translates them | `shaders/arena/` |
| Fighters, bosses and every movement | the running web game | `tools/export-rigs.js` (`"boss":"flame"` for a boss), `build_rigs.gd` | `models/*.res` |
| Glowing effect programs | `src/fx.js` MODES | `tools/export-fx.js` | `shaders/fx/` |
| Abilities: every shape, spark, stone, flash and sound of them | the running web game, filmed | `tools/export-fx-films.js`, `film-shaders.js`, `build_films.gd` | `films/*.res`, `shaders/film/` |
| Outfits, armors, weapon finishes, trophies, charms: shapes, colours, texts, pictures; and every hero in three finenesses | `src/wear.js`, `armor.js`, `grow.js` in the running web game; `assets/models/<hero>.glb`, `-light`, `-close` | `tools/export-wear.js`, `build_wear.gd` | `models/wear/`, `models/lod/`, `data/gear.json`, `art/wear/` |
| Sounds | `tools/sound.sh bench` | `tools/sounds.py` | `sound/` |

Written for Godot: `match.gd` (one match: thread, camera, events), `views.gd` (who looks how), `fx.gd` (light, sparks, dust, stones), `arts.gd` (abilities) with `film_play.gd` (shows a film), `ways.gd` (shields, guarding skulls, stolen bones, one hero helping another),
`hud.gd` (screen, touch, keys, controller, hints, pins at the edge), `menu.gd` (title and every sheet; `look.gd` is how buttons and plates look), `keep.gd` (what is won, worn, learnt and set, saved in `user://keep.json`), `dress.gd` (puts it on), `opening.gd` (the flight before a match), `life.gd` (what lives in an arena), `film.gd` (the web game's colours), `snd.gd`, `main.gd`.

## Things to know
- **The rules run on their own thread.** They may only be read or changed in `Match._process`, before the next job starts. `_draw()` paints a copy.
- **Never compare two units with `==` or use one as a key.** A dictionary is compared by content, and units point at each other: it never ends. Compare `id`.
- **`if a: x; if b: y` on one line, then `else` on the next, belongs to the second `if`.**
- Animation is a table of bone matrices per picture, read by the graphics chip. A fighter costs the processor three numbers per frame; all soldiers of one kind are one drawing.
- Colours match the web game through one table per arena (`film.gd`). `test/film.gd` checks it.
- `project.godot` asks for the Mobile renderer (Vulkan). The colours are only right there.

## Checks
```
node godot/tools/parity.js 14400 10                    # ten matches, web rules against these, step by step
godot --headless --path godot -s test/play.gd -- dry=1 at=700 hero=fan        # a whole match, errors only
godot --headless --path godot -s test/play.gd -- dry=1 touch still            # fingers, from the title into the fight
godot --headless --path godot -s test/play.gd -- dry=1 pad still              # a controller
godot --headless --path godot -s test/pad.gd                                  # every sheet with a controller only
godot --headless --path godot -s test/keep.gd                                 # levels, prizes, saving
godot --headless --path godot -s test/prizes.gd                               # win, wear, play again
godot --path godot -s test/menus.gd -- out=/tmp/m w=540 h=1170 rich=1          # photographs of every sheet
godot --path godot -s test/wear.gd -- out=/tmp/w.jpg "wear=sha:skin=1;tang:head=flame charm=heaven"
godot --path godot -s test/play.gd -- out=/tmp/p at=20,60 w=1280 h=590        # photographs
godot --path godot -s test/play.gd -- out=/tmp/c casts=0,1,2,3 hero=tang still=1 [alts=1]  # every ability beside a foe, two photographs each
godot --headless --path godot -s test/suit.gd                                 # how sharp the field is drawn on a phone that is slow now and then
```

## The app
`tools/android-setup.sh` once, then `tools/apk.sh` → `build/westward-godot.apk`. With `xvfb-run` and a Vulkan driver (lavapipe will do) it also builds the graphics programs in advance, which a phone would otherwise do before the first match; that takes about 10 GB of memory. It installs beside the current app (blue icon), shows up on Android TV, and wants a controller there.
The key in `icons/test.keystore` is public on purpose: it is for tests only.

## A new or changed arena
```
node build.js && node tools/cap.js godot/tools/export-arena.js '{"touch":1,"w":390,"h":844,"map":"flame"}'      # Cloud Terrace also writes the guardians and the peach that all arenas share
godot --path godot -s tools/build_arena.gd -- flame
godot --path godot -s test/arena_shaders.gd -- flame_      # do its materials compile?
godot --path godot -s test/shot.gd -- flame -4 6 /tmp/x.jpg  # a picture from the game's camera
```
`game/life.gd` holds what moves in an arena: the air, passers-by, the sandstorm, webs, powder kegs, souls. It is written by hand after `src/arenas/*.js`.

## A new or changed ability
The web game stays the place where an ability is made. This films it there and plays it back in Godot:
```
node build.js && node tools/cap.js godot/tools/export-fx-films.js '{"touch":1,"w":844,"h":390,"map":"court","only":["wheel","ult_tang"]}'   # without "only": all, about four minutes
node godot/tools/film-shaders.js                              # translates their materials
godot --path godot -s test/arena_shaders.gd -- all film       # do they compile?
godot --headless --path godot -s tools/build_films.gd -- wheel ult_tang
godot --path godot -s test/ability.gd -- wheel /tmp/x 0.1,0.3 # pictures of it, 0.1 and 0.3 s in
```
- A new name needs a line in `EV`, `ZONES` or `PROJS` of the exporter, and its hero in `data/films.json` (what is loaded before a match).
- An ultimate's film starts with the wind-up, waits for the rules, and strikes when they say so (`Arts.strike`).
- A film is told in its own space (`film_m` lays it into the arena); light, haze, shadows and the ground come from the arena it is played in.

## A new or changed outfit, trophy or text
```
node build.js && node tools/cap.js godot/tools/export-wear.js '{"w":960,"h":600}'      # not the phone setting: pictures and fine shapes want the full game
godot --headless --path godot --import && godot --headless --path godot -s tools/build_wear.gd
```
An outfit is the hero's own shape in other colours, so a changed hero needs `export-rigs.js` first. A trophy is one stiff piece on the head or chest bone (`shaders/gear.gdshader`); its flicker or sway is written in `Dress.live`.

## How fine a hero is drawn
`lite` (about 13,000 triangles) is the shape in `models/<hero>.res`, `mid` (32,000) is used in battle, `fine` (90,000, with the woven relief) on the title stage; Settings, Picture: Fast goes back to `lite` in battle. `Dress.shape` repaints whichever is asked for (`models/wear/<hero>_<fineness>.res` holds how each look repaints it).

## Glow
A phone's picture cannot carry real bloom (bright sky would bloom with it), so what glows on a hero is drawn a second time, a little larger, as light only: `shaders/hero_glow.gdshader`, `gear_glow.gdshader`, hung on as `next_pass` for armors and on the title stage. An armor's own light (cracks, scale seams, veins, stars) is `plate_light` in `shaders/fighter.gdshaderinc`, the same arithmetic as `GLOWF` in `src/sculpt.js`; where it shows is the fourth number of a corner's colour.

## Left out
The view from behind the hero, a player's own battle music and own hero models. Progress of the web game is not carried over.
