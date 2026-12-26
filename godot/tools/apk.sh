#!/bin/bash
# tools/apk.sh  builds godot/build/westward-godot.apk (needs Godot 4.8 with its Android templates, Java 17+, Android SDK build-tools 36.1)
cd "$(dirname "$0")/.." && mkdir -p build music && cp ../assets/music/{battle,sting,win,lose,sage,a_*}.mp3 music/; export GODOT_ANDROID_KEYSTORE_RELEASE_PATH="$PWD/icons/test.keystore" GODOT_ANDROID_KEYSTORE_RELEASE_USER=androiddebugkey GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD=android
v=$(( ($(date +%s) - 1767225600) / 60 )); sed -i "s#^version/code=.*#version/code=$v#" export_presets.cfg
"${GODOT:-/opt/godot/godot}" --headless --path . --export-release Android build/westward-godot.apk 2>&1 | grep -E "ERROR|WARNING|at:" ; ls -la build/*.apk
