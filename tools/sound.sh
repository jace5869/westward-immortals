#!/bin/bash
# tools/sound.sh check           pass or fail tests of the engine
# tools/sound.sh bench '<json>'  draws every sound to shots/snd (then python3 tools/sound-measure.py shots/snd)
# tools/sound.sh fight '<json>'  records a real match in the game (then python3 tools/sound-mix.py shots/sound_<map>.wav)
cd "$(dirname "$0")/.." && mkdir -p shots; k=$1; shift
if [ "$k" = fight ]; then node build.js >/dev/null && exec flock /tmp/wi-render.lock node tools/cap.js tools/scene-sound.js "$@"; else exec flock /tmp/wi-render.lock node tools/sound-$k.js "$@"; fi
