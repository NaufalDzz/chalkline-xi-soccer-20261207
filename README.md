# CHALKLINE XI

[![MakeFun Competition](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Live Rank](https://make.fun/badge/best-soccer-game-20261207-1600/NaufalDzz/chalkline-xi-soccer-20261207/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Reward](https://make.fun/badge/best-soccer-game-20261207-1600/NaufalDzz/chalkline-xi-soccer-20261207/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

**CHALKLINE XI** is an original tactical floodlit 6v6 browser soccer game built as pure static ES modules with zero external requests and zero build step.

> **SHAPE THE TRIANGLE — ONE-TOUCH PASSES CHARGE CURVE · OVER-PRESSING DRAINS THE LINE**

## Core Mechanics
- **Chalk Passing Triangles (`×1 / ×2 / ×3 ONE-TOUCH`)**: Threading consecutive passes between teammates sketches glowing chalk triangles on the mowed pitch and charges your Curve / Loft multiplier for rising top-corner curlers.
- **Active Press & Team Line Stamina**: Hold `K` or `E` for high press + second-man press to win turnovers high up the pitch—at the risk of draining per-player stamina rings and opening counter lanes behind your backline.
- **3D Parabolic & Magnus Ball Flight**: Rising shots climb cleanly above their turf shadow with curved golden arcs, diving keepers, and rippling 3D goal nets.
- **Animated Stadium Crowd**: Four-sided golden-hour floodlit terraces physically leap, wave scarves, pop camera flashes, and launch ticker-tape when the ball crosses the goal line.
- **65' Touchline Tactical Decision Card (`PICK 1 OF 3`) & Cup Mode**: Live formation shapes (`1` `2-2-1`, `2` `1-3-1`, `3` `3-1-1`), 18 tactical plans, an 8-club Knockout Cup bracket, 6-match League Ladder, and Full-Time (`90:00`) Debrief Charts.

## Controls
- `WASD` / Arrow Keys: Move active player
- `Space` / Left Mouse Button (hold & release): Charge rising curved shot
- `J` / `Shift` / Right Mouse Button: Thread pass to highlighted teammate run-lane
- `K` / `E`: Active Press + Second-Man Press
- `1` / `2` / `3`: Switch live formation (`2-2-1`, `1-3-1`, `3-1-1`)
- `P`: Touchline Tactics & 8-Club Cup Board
- `R`: Rematch · `M`: Mute procedural Web Audio

## Local Run & Hand-In
```bash
node serve.ts
# Open http://localhost:8080

mkdir -p /tmp/soccer_out
MAKEFUN_OUTPUT_DIR=/tmp/soccer_out node main.ts
```
