# The music

Every piece is written as Python and played by free recorded instruments. Nothing is copied from a film or another game.

- `band.py`: the orchestra (players, room, mixing, mastering). `arrange.py`: the title themes. `battle.py`: the first battle theme, its layers, and the short pieces (call to battle, win, lose). `arenas.py`: one battle score per arena, and the boss music. `ults.py`: the ultimate signatures and the two endings. `score.json`: the shared tunes.
- First time: `sh get-samples.sh` (needs git, curl, Python 3 and ffmpeg).
- `python3 arenas.py snow` writes `out/a_snow.mp3` and `out/a_snow.json` (loop points). Copy the mp3 to `assets/music/`; the loop points go in `TRACK` in `src/music.js`.
- `python3 ults.py wukong tang sha bajie dragon fan bull bone` writes `out/u_<hero>.mp3`: a two to three second signature for each hero's ultimate, played over the score when it is cast. Their long notes are only A, D and E (no thirds), so they sit over any arena's key. `python3 ults.py win lose` writes the two endings: the first line of the main theme with everybody and a last chord in the major, and the same line on one fiddle that the piano starts again and does not finish.
- `python3 seams.py` checks the loop points of the arena scores for clicks and holes.
- `python3 tunecheck.py` lists long notes that clash with the chord under them.
- **The main theme is the owner's own tune** (31 Dec 2026): `vibes.py` holds his 22-second sample note for note and the two pieces grown from it, `python3 vibes.py battle beat`. The beat version is the title music (`vibes.mp3`), the battle version is the Lantern Night Market (`a_market.mp3`). Every other arena and the boss play it in their own colours (`vibesF` note for note, `vibesS` for slow speakers such as the choir), and `ults.py win lose` open with it.
- **In a match only this theme and its relatives play** (the owner, 31 Dec): every arena opens with it, repeats it in the middle and at the end (`I V1 A V B K V` in `arenas.py`), and the battle version takes over for the final push. The "dun dun dun DUNN" (`sting.mp3`) is the call before the fight and must not come during it; the first battle theme (`battle.py`) was full of it and has left the game.
- **Keep:** "Five Hundred Years" (`years.mp3`), the title music before, still a choice on the web title screen.
- **Loops:** the players start the looped part with the same random numbers both times, so the end and the beginning are the same performance and are blended over 0.9 s.

Recordings: VCSL and VSCO-2-CE (CC0), MS Basic from MuseScore (MIT).
