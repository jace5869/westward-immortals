#!/bin/bash
cd "$(dirname "$0")/.." && mkdir -p shots && node build.js >/dev/null && exec flock /tmp/wi-render.lock node tools/smoke.js
