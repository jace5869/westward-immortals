#!/bin/sh
# Fetches the free instrument recordings the music is made from (about 450 MB). They are not kept in this project.
cd "$(dirname "$0")" && set -e
get() { [ -d "$1" ] || git clone --filter=blob:none --no-checkout --depth 1 "https://github.com/sgossner/$1.git" "$1"; (cd "$1" && shift && git sparse-checkout set --no-cone "$@" && git checkout); }
get VCSL "/Chordophones/Zithers/Dan Tranh/" "/Idiophones/Struck Idiophones/" "/Membranophones/Struck Membranophones/"
get VSCO-2-CE /Strings/ /Percussion/
[ -f msbasic.sf3 ] || curl -fL -o msbasic.sf3 "https://raw.githubusercontent.com/musescore/MuseScore/main/share/sound/MS%20Basic.sf3"
pip install numpy scipy soundfile tinysoundfont
