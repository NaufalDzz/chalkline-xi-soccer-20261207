# CHALKLINE XI — Broadcast 11v11 Edition

[![MakeFun Competition](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Live Rank](https://make.fun/badge/best-soccer-game-20261207-1600/NaufalDzz/chalkline-xi-soccer-20261207/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Reward](https://make.fun/badge/best-soccer-game-20261207-1600/NaufalDzz/chalkline-xi-soccer-20261207/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

Tactical 2.5D/3D projective broadcast 11v11 soccer built for MakeFun (`best-soccer-game-20261207-1600`) as pure static ES modules with zero external requests and zero build step.

> **SHAPE THE TRIANGLE — ONE-TOUCH PASSES CHARGE RISING CURL · OVER-PRESSING BREAKS YOUR LINE**

## Core Gameplay & Features
- **True 2.5D Broadcast Perspective Stadiums:** Projective 3D camera (`camera-3d.js`) across 4 distinct venues (`STADIUM VALE` golden-hour twilight, `IRONWORKS ARENA` rain-slicked floodlit night, `SOLARIS BOWL` sunlit championship trophy lift, and `HARBOR TERRACE` coastal dusk).
- **11v11 Full Squads & Real Content Scale:** 22 players on the pitch, 16 original fictional clubs, 4 live formations (`[1] 4-3-3`, `[2] 4-4-2`, `[3] 4-2-3-1`, `[4] 3-5-2`), 18 tactical plays, 16-club Continental Cup (`R16 -> QF -> SF -> FINAL`), and 65' Touchline Gamble (`[A / B / C]`).
- **Chalk Passing Triangles & Rising Magnus Curl:** Chain one-touch passes (`J`/RMB) to trace glowing chalk triangles on mowed turf, charging Curve (`×3`) for rising lofted shots (`Space`/LMB) that bend past diving goalkeepers into a physically bulging 3D goal net.
- **Stamina-Gated High Press:** Hold `K` to trigger double-pressing traps at the cost of Team Line Stamina; switch players with `Q`/`Tab`, cycle stadiums with `V`, open tactics with `P`, mute Web Audio with `M`, and start a rematch with `R`.

## Running Locally
- `node serve.ts` serves `game/` locally (`?shot=cover|goal|tactics|fulltime&seed=1` for deterministic views).
- `node main.ts` packages `game/`, `screenshots/`, and deterministic `dossier.json` into `/output` (or `MAKEFUN_OUTPUT_DIR`).
