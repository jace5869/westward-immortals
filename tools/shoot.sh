#!/bin/bash
# tools/shoot.sh <scene.js> '<json>'  : rebuilds playable.html, then runs a scene. One browser at a time across all agents.
cd "$(dirname "$0")/.." && mkdir -p shots && node build.js >/dev/null && exec flock /tmp/wi-render-$((RANDOM % 2)).lock node tools/cap.js "$@"
