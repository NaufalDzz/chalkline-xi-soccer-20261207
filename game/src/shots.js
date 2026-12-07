// Deterministic showcase states for ?shot=cover|goal|tactics|fulltime&seed=1.
// Populates genuine match state objects rendered by the exact live game pipeline.

import { TOUCHLINE_DILEMMAS, recordFinalResult } from './data/cup-dilemmas.js';
import { spawnGoalConfetti } from './sim/match-clock.js';

export function applyShotPreset(match, shotName) {
  match.isShotPreview = true;
  match.time = 4.25;
  if (shotName === 'cover') buildCoverRisingCurler(match);
  else if (shotName === 'goal') buildGoalCrowdEruption(match);
  else if (shotName === 'tactics') buildTacticsDilemmaScene(match);
  else if (shotName === 'fulltime') buildFullTimeDebriefScene(match);
}

function setTeamPos(match, prefix, coords, step) {
  coords.forEach(([x, y, stam, facing], idx) => {
    const p = match.players.find((pl) => pl.id === `${prefix}-${idx}`);
    if (!p) return;
    p.x = x;
    p.y = y;
    p.stamina = stam;
    p.facing = facing;
    p.stridePhase = idx * step + 0.6;
    p.isPressing = false;
    p.celebrating = false;
    p.slumped = false;
    p.kickAnim = 0;
  });
}

function buildCoverRisingCurler(match) {
  match.phase = 'play';
  match.scoreHome = 1;
  match.scoreAway = 1;
  match.clockMinutes = 84.2;
  match.homeFormationIndex = 1;
  match.lineStamina = 64;
  match.crowdExcitement = 0.62;
  match.controlledId = 'h-4';
  match.highlightedTargetId = 'h-5';

  setTeamPos(match, 'h', [
    [4.8, 34, 96, 0],
    [33, 39, 78, 0.1],
    [51, 18, 76, 0.45],
    [58, 54, 72, -0.48],
    [73, 41, 66, -0.35],
    [81, 16.5, 70, 0.15],
  ], 1.4);
  setTeamPos(match, 'a', [
    [101.0, 34.4, 94, Math.PI],
    [80.5, 45.5, 28, Math.PI],
    [68, 26, 36, Math.PI],
    [61, 47, 44, Math.PI],
    [44, 34, 58, Math.PI],
    [36, 22, 65, Math.PI],
  ], 1.7);

  const fenwick = match.players.find((p) => p.id === 'h-4');
  if (fenwick) fenwick.kickAnim = 0.25;
  const redmayne = match.players.find((p) => p.id === 'a-1');
  if (redmayne) redmayne.isPressing = true;
  const awayGK = match.players.find((p) => p.id === 'a-0');
  if (awayGK) { awayGK.diveTimer = 0.52; awayGK.diveDir = -1; }

  match.triangle.nodes = [
    { playerId: 'h-2', num: 6, x: 51, y: 18, time: 84.0 },
    { playerId: 'h-3', num: 7, x: 58, y: 54, time: 84.1 },
    { playerId: 'h-4', num: 10, x: 73, y: 41, time: 84.2 },
  ];
  match.triangle.chainCount = 3;
  match.triangle.curveCharge = 100;
  match.triangle.fadeTimer = 6.5;
  match.triangle.completedTriangles = 5;

  const ball = match.ball;
  ball.ownerId = null;
  ball.kind = 'shot';
  ball.x = 92.4;
  ball.y = 32.0;
  ball.z = 2.42;
  ball.vx = 28;
  ball.vy = -5.5;
  ball.vz = 1.4;
  ball.spin = -5.5;
  ball.rollAngle = 2.4;
  ball.trail = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const tx = 74.2 + (92.4 - 74.2) * t;
    const ty = 40.6 + (32.0 - 40.6) * t + Math.sin(t * Math.PI) * 5.6;
    const tz = Math.sin(t * Math.PI * 0.72) * 2.48;
    ball.trail.push({ x: tx, y: ty, z: tz, kind: 'shot', spin: -5.5 });
  }
  match.activeShotRecord = {
    id: 4, team: 0, scorer: '#10 Fenwick', minute: 84, x: 73, y: 41,
    targetY: 29.8, peakZ: 2.4, curlDeg: 34, chain: 3, xg: 0.54, goal: false,
  };
}

function buildGoalCrowdEruption(match) {
  buildCoverRisingCurler(match);
  match.phase = 'goal';
  match.scoreHome = 2;
  match.scoreAway = 1;
  match.clockMinutes = 84.3;
  match.crowdExcitement = 1.0;
  match.netRipple.right = 1.0;
  match.netRipple.hitY = 32.2;
  match.netRipple.hitZ = 1.1;

  // Clear #10 STRIKE origin: move slumped Harbor #5 well above/left, keeper sprawled cleanly below arc!
  const fenwick = match.players.find((p) => p.id === 'h-4');
  const torrance = match.players.find((p) => p.id === 'h-5');
  const corvus = match.players.find((p) => p.id === 'h-3');
  const redmayne = match.players.find((p) => p.id === 'a-1');
  const awayGK = match.players.find((p) => p.id === 'a-0');
  if (fenwick) { fenwick.x = 81; fenwick.y = 53; fenwick.celebrating = true; fenwick.kickAnim = 0; }
  if (torrance) { torrance.x = 88; torrance.y = 18; torrance.celebrating = true; }
  if (corvus) { corvus.x = 64; corvus.y = 56; corvus.celebrating = true; }
  if (redmayne) { redmayne.x = 71.5; redmayne.y = 29.5; redmayne.isPressing = false; redmayne.slumped = true; }
  if (awayGK) { awayGK.x = 100.2; awayGK.y = 39.2; awayGK.diveTimer = 0.45; awayGK.diveDir = -1; }

  const ball = match.ball;
  ball.x = 107.2;
  ball.y = 32.0;
  ball.z = 0.92;
  ball.inGoalSide = 'right';
  ball.trail = [];
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const tx = 74.2 + (107.2 - 74.2) * t;
    const ty = 40.6 + (32.0 - 40.6) * t + Math.sin(t * Math.PI) * 5.8;
    const tz = Math.sin(t * Math.PI * 0.88) * 2.45;
    ball.trail.push({ x: tx, y: ty, z: tz, kind: 'shot', spin: -5.5 });
  }

  match.goalBanner = { team: 0, clubShort: 'VALE', scorer: '#10 Fenwick', peakZ: 2.4, curlDeg: 34, chain: 3 };
  spawnGoalConfetti(match, 0);
}

function buildTacticsDilemmaScene(match) {
  buildCoverRisingCurler(match);
  match.phase = 'dilemma';
  match.clockMinutes = 65.0;
  match.scoreHome = 1;
  match.scoreAway = 1;
  match.homeFormationIndex = 1;
  match.activeDilemmaChoice = TOUCHLINE_DILEMMAS[0].choices[0];
}

function buildFullTimeDebriefScene(match) {
  buildCoverRisingCurler(match);
  match.phase = 'fulltime';
  match.clockMinutes = 90.0;
  match.scoreHome = 3;
  match.scoreAway = 1;
  match.activeDilemmaChoice = TOUCHLINE_DILEMMAS[0].choices[0];
  match.triangle.completedTriangles = 7;
  match.triangle.links = [
    { fromNum: 4, toNum: 6, ax: 29, ay: 33, bx: 50, by: 18, oneTouch: true },
    { fromNum: 6, toNum: 10, ax: 50, ay: 18, bx: 71, by: 31, oneTouch: true },
    { fromNum: 10, toNum: 4, ax: 71, ay: 31, bx: 29, by: 33, oneTouch: false },
    { fromNum: 6, toNum: 7, ax: 50, ay: 18, bx: 59, by: 53, oneTouch: true },
    { fromNum: 7, toNum: 10, ax: 59, ay: 53, bx: 71, by: 31, oneTouch: true },
    { fromNum: 10, toNum: 9, ax: 71, ay: 31, bx: 88, by: 29, oneTouch: true },
    { fromNum: 7, toNum: 9, ax: 59, ay: 53, bx: 88, by: 29, oneTouch: true },
  ];
  match.stats = {
    homePasses: 46, awayPasses: 31, homeTurnovers: 9, homeShots: 8,
    awayShots: 4, homeXG: 2.48, awayXG: 0.94, homePossessionSec: 59, awayPossessionSec: 41,
  };
  match.shotLog = [
    { id: 1, team: 0, scorer: '#9 Torrance', minute: 19, peakZ: 1.9, curlDeg: 26, xg: 0.44, goal: true },
    { id: 2, team: 1, scorer: '#9 Gable', minute: 38, peakZ: 1.5, curlDeg: 14, xg: 0.36, goal: true },
    { id: 3, team: 0, scorer: '#7 Corvus', minute: 54, peakZ: 2.2, curlDeg: 28, xg: 0.31, goal: false },
    { id: 4, team: 0, scorer: '#10 Fenwick', minute: 84, peakZ: 2.4, curlDeg: 34, xg: 0.54, goal: true },
    { id: 5, team: 0, scorer: '#9 Torrance', minute: 89, peakZ: 2.1, curlDeg: 30, xg: 0.62, goal: true },
  ];
  match.staminaHistory = [
    { min: 0, home: 100, away: 100 }, { min: 15, home: 91, away: 88 },
    { min: 30, home: 82, away: 78 }, { min: 45, home: 74, away: 68 },
    { min: 60, home: 66, away: 56 }, { min: 65, home: 52, away: 52 },
    { min: 75, home: 58, away: 45 }, { min: 90, home: 55, away: 38 },
  ];
  recordFinalResult(match.cup, match.ladder, 3, 1);
}
