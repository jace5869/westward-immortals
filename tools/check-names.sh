#!/bin/bash
# every file ends up in one scope: this finds syntax errors and names used twice in a second, without a browser
cd "$(dirname "$0")/.." && node build.js >/dev/null && T=$(mktemp --suffix=.js) && node -e 'const h=require("fs").readFileSync("playable.html","utf8"),i=h.lastIndexOf("<script>\n\"use strict\"");process.stdout.write(h.slice(i+8,h.lastIndexOf("</script>")))' > "$T" && if E=$(node --check "$T" 2>&1); then echo "names ok"; else echo "$E" | grep Error | cut -c1-200; fi; rm -f "$T"
