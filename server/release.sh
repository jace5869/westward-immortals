#!/bin/bash
# Packs everything the game's own machine needs into one file: server/westward-online.tar.gz
set -euo pipefail
cd "$(dirname "$0")/.."
for f in assets.js assets-closeups.js; do [ -e "$f" ] || { echo "$f is missing"; exit 1; }; done
# -h: the two asset files may be links; the package needs the files themselves
tar -czhf server/westward-online.tar.gz --transform 's,^,westward/,' .containerignore build.js assets.js assets-closeups.js lib src \
  server/{index,room,site,health}.js server/package.json server/package-lock.json server/Containerfile server/compose.yaml server/Caddyfile server/env.example server/westward.service server/README.md
ls -lh server/westward-online.tar.gz
