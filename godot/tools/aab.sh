#!/bin/bash
# tools/aab.sh  builds godot/build/westward-play.aab, the bundle for Google Play. It is NOT signed: the owner signs it with his own upload key (docs/PLAY.md). No key ever belongs in this repository.
cd "$(dirname "$0")/.." && mkdir -p build music && cp ../assets/music/{battle,sting,win,lose,vibes,a_*,u_*}.mp3 music/
v=$(( ($(date +%s) - 1767225600) / 60 )); sed -i "s#^version/code=.*#version/code=$v#" export_presets.cfg
run="--headless"; pre=""; if command -v xvfb-run >/dev/null; then pre="xvfb-run -a -s '-screen 0 1280x720x24'"; run="--rendering-driver vulkan --rendering-method mobile --audio-driver Dummy"; fi
eval $pre '"${GODOT:-/opt/godot/godot}"' $run --path . --export-release Play build/westward-play.aab 2>&1 | grep -E "ERROR|WARNING|at:" ; ls -la build/*.aab
