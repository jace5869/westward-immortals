#!/bin/bash
# tools/apk.sh  builds godot/build/westward-godot.apk (needs Godot 4.8 with its Android templates, Java 17+, Android SDK build-tools 36.1)
cd "$(dirname "$0")/.." && mkdir -p build music && cp ../assets/music/{battle,sting,win,lose,vibes,a_*,u_*}.mp3 music/; export GODOT_ANDROID_KEYSTORE_RELEASE_PATH="$PWD/icons/test.keystore" GODOT_ANDROID_KEYSTORE_RELEASE_USER=androiddebugkey GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD=android
v=$(( ($(date +%s) - 1767225600) / 60 )); sed -i "s#^version/code=.*#version/code=$v#" export_presets.cfg
# the graphics programs are built here and not on the phone, which needs a screen with Vulkan (a pretended one will do: xvfb and lavapipe)
run="--headless"; pre=""; if command -v xvfb-run >/dev/null; then pre="xvfb-run -a -s '-screen 0 1280x720x24'"; run="--rendering-driver vulkan --rendering-method mobile --audio-driver Dummy"; fi
eval $pre '"${GODOT:-/opt/godot/godot}"' $run --path . --export-release Android build/westward-godot.apk 2>&1 | grep -E "ERROR|WARNING|at:" ; ls -la build/*.apk
