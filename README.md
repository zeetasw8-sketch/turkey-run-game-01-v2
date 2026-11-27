# Turkey Run — Make the best turkey escape game

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/zeetasw8-sketch/turkey-run-game-01-v2/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/zeetasw8-sketch/turkey-run-game-01-v2/reward.svg)](https://make.fun/c/turkey-run-game-01)

A turkey escapes the farmer across a farmyard before Thanksgiving dinner.
You are the turkey: run left-to-right through a scrolling farmyard, dodge
the hot ovens and the carving knives sweeping across the yard, grab corn for
points, and reach the forest gate to escape. The farmer chases you the whole
way — and he gets faster.

## How to play

- **Arrows / WASD** or **mouse** to run (click a spot and the turkey runs there)
- **Enter** to start, **R** to restart after being caught or escaping
- **P** pause, **M** mute
- 3 lives. An oven, a knife or the farmer's hands costs one life (with a
  short invulnerability window). Reach the forest gate at the far right to
  escape — plus a 500-point escape bonus.

## The game

- Complete, original game: desktop browser, static files only, no network
  request, no library. Open `game/index.html` in Chrome.
- Title screen, a run in play with a HUD (score, distance, lives, time),
  and end screens for both outcomes (caught / escaped) with restart.
- Seeded and deterministic: the same seed always builds the same yard
  (ovens, corn, knife timing), so every run is fair and replayable.
- Synthesized WebAudio sounds (gobble, sizzle, thud, pickup, fanfare) —
  no audio files.
- An autopilot (`game/src/autopilot.js`, `?autoplay=1`) plays the game
  itself for demos and screenshots.

## Files

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`.
- `game/` — the playable game: `index.html` + `src/` (config, random,
  world, render, input, audio, autopilot, shots, main).
- `screenshots/` — 4 real renders of the game's own code.
- `vendor/makefun-game.ts` — the make.fun game library, copied unchanged
  from the kit.
- `serve.ts` — tiny static server for local play (`node serve.ts`,
  http://localhost:8080/).

## Screenshots

1. `1-title.jpg` — title screen
2. `2-ready.jpg` — ready to run
3. `3-play.jpg` — mid-run: farmer closing in, a knife sweeping across, corn ahead
4. `4-escaped.jpg` — escaped at the forest gate
