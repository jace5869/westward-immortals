#!/bin/bash
cd "$(dirname "$0")/.." && node build.js >/dev/null && exec flock /tmp/wi-render.lock node tools/test-controls.js
