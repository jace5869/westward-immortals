# Westward Immortals

A browser arena game in the style of *Journey to the West*: eight heroes, ten arenas, ten bosses, matches of 3 to 5 minutes against the computer. Works on a computer and on a phone.

## Play it from here
You need [Node.js](https://nodejs.org) 20 or newer.
```
node build.js
```
Then open `playable.html`. It works offline.

## Change it
Read [AGENTS.md](AGENTS.md) first. It is written for AI helpers (Codex reads it by itself; Gemini and Claude are pointed to it) and for people.

## What is in here
- `src/` the game, `assets/` hero models and music, `score/` the scripts that compose the music
- `test/` checks of the rules, `tools/` scripts that photograph the game and measure speed and balance
- `godot/` the same game as an Android app, made in Godot from what the web game exports ([how](godot/README.md)). `android/` is the older app that shows the web game
- `docs/` how to make arenas, bosses and ultimates

## Made with
Three.js (MIT). Fonts Alegreya Sans and Yuji Boku (SIL Open Font License, texts in `lib/`). Music recorded from VCSL and VSCO-2-CE (CC0) and MS Basic from MuseScore (MIT).
