// Deterministic shot scenario presets (?shot=cover|goal|tactics|fulltime&seed=1)
// producing 4 visually alive, distinct 2.5D broadcast stadium scenes across 3 venues.

import { getStadiumById } from './data/stadiums.js';
import { recordFinalResult } from './data/cup-dilemmas.js';
import { spawnGoalConfetti } from './sim/match-clock.js';
import { PITCH } from './sim/ball-flight.js';

export function applyShotPreset(match, shotName) {
  match.isShotPreview = true;
  match.shotMode = shotName;
  match.time = 4.2;
  if (shotName === 'cover') setupCoverShot(match);
  else if (shotName === 'goal') setupGoalShot(match);
  else if (shotName === 'tactics') setupTacticsShot(match);
  else if (shotName === 'fulltime') setupFulltimeShot(match);
}

function setPos(match, list) {
  for (const [id, x, y, extra] of list) {
    const p = match.players.find((pl) => pl.id === id);
    if (p) Object.assign(p, { x, y, zOffset: 0, pose: null, celebrating: false, armsUp: false }, extra || {});
  }
}

function buildCurveTrail(sx, sy, ex, ey, peakZ, bendY, steps = 22) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push({
      x: sx + (ex - sx) * t,
      y: sy + (ey - sy) * t + Math.sin(t * Math.PI) * bendY,
      z: Math.max(0.1, Math.sin(t * Math.PI * 0.78) * peakZ),
      kind: 'shot',
      spin: -4.2,
    });
  }
  return pts;
}

function setupCoverShot(match) {
  match.stadium = getStadiumById('vale');
  match.phase = 'play';
  match.scoreHome = 1;
  match.scoreAway = 1;
  match.clockMinutes = 84.2;
  match.homeFormationIndex = 1;
  match.crowdExcitement = 0.68;
  match.lineStamina = 74;
  match.controlledId = 'h-7';
  match.highlightedTargetId = 'h-10';

  setPos(match, [
    ['h-0', 4.2, 34, { facing: 0 }], ['h-1', 26, 13, { vx: 3.5 }], ['h-2', 24, 28, { vx: 2.8 }],
    ['h-3', 25, 44, { vx: 2.8 }], ['h-4', 32, 57, { vx: 4.1 }],
    ['h-5', 52, 20, { vx: 3.8, facing: 0.4, stamina: 76 }], ['h-6', 58, 35, { vx: 4.2, stamina: 72 }],
    ['h-7', 76.5, 43.0, { vx: 4.5, facing: -0.35, kickAnim: 0.28, stamina: 78 }],
    ['h-8', 64.5, 54.0, { vx: 5.2, facing: -0.45, stamina: 74 }],
    ['h-9', 83.0, 18.5, { vx: 6.4, facing: 0.25, stamina: 80 }],
    ['h-10', 89.5, 48.0, { vx: 5.8, facing: -0.32, stamina: 71 }],
    ['a-0', 101.8, 33.8, { facing: Math.PI, diveTimer: 0.55, diveDir: -1 }],
    ['a-1', 88.5, 17.5, { vx: -4.2, facing: Math.PI }], ['a-2', 88.0, 29.0, { vx: -4.5, facing: Math.PI }],
    ['a-3', 84.5, 42.5, { vx: -3.2, facing: 2.8, isPressing: true, stamina: 31 }],
    ['a-4', 82.0, 55.5, { vx: -3.6, facing: 2.6 }], ['a-5', 71.0, 27.0, { vx: -4.8, facing: Math.PI }],
    ['a-6', 69.0, 49.0, { vx: -4.1, facing: 2.9 }], ['a-7', 59.0, 39.0, { vx: -3.4, facing: Math.PI }],
    ['a-8', 46.0, 16.0, { vx: -2.2, facing: Math.PI }], ['a-9', 45.0, 54.0, { vx: -2.5, facing: Math.PI }],
    ['a-10', 39.0, 34.0, { vx: -1.8, facing: Math.PI }],
  ]);

  match.triangle.chainCount = 3;
  match.triangle.curveCharge = 100;
  match.triangle.completedTriangles = 5;
  match.triangle.nodes = [
    { playerId: 'h-5', num: 6, x: 52, y: 20, time: 83.8 },
    { playerId: 'h-8', num: 7, x: 64.5, y: 54.0, time: 84.0 },
    { playerId: 'h-7', num: 10, x: 76.5, y: 43.0, time: 84.15 },
  ];

  // Rising 2.4m curler placed cleanly off the penalty spot (94, 34) so shadow never collides!
  Object.assign(match.ball, {
    ownerId: null, kind: 'shot', x: 91.8, y: 30.8, z: 2.44, spin: -4.6, rollAngle: 3.2,
    trail: buildCurveTrail(76.8, 42.6, 91.8, 30.8, 2.48, 5.4, 22),
  });
}

function setupGoalShot(match) {
  setupCoverShot(match);
  match.phase = 'goal';
  match.scoreHome = 2;
  match.scoreAway = 1;
  match.clockMinutes = 84.28;
  match.crowdExcitement = 1.0;
  match.triangle.nodes = [];
  match.controlledId = 'h-7';
  match.highlightedTargetId = null;

  Object.assign(match.ball, {
    x: PITCH.w + 3.1, y: 30.0, z: 2.18, inGoalSide: 'right',
    trail: buildCurveTrail(82.0, 40.5, PITCH.w + 3.1, 30.0, 2.48, 5.5, 24),
  });
  match.netRipple = { left: 0, right: 1.0, hitY: 30.0, hitZ: 2.18 };

  // Well-separated dynamic celebrations (#10 knee-slide, #9 charging, #7/#11 fist-pump) + despairing defenders!
  setPos(match, [
    ['a-0', 102.0, 35.4, { slumped: true, diveTimer: 0, diveDir: -1 }],
    ['a-2', 99.0, 24.8, { vx: 0, vy: 0, facing: 0.2, pose: 'despair' }],
    ['a-3', 93.8, 44.5, { vx: 0, vy: 0, facing: -0.2, pose: 'despair', isPressing: false }],
    ['a-1', 95.4, 18.2, { vx: 0, vy: 0, facing: 0.4, pose: 'despair' }],
    ['a-4', 94.0, 47.0, { vx: 0, vy: 0, facing: -0.5, pose: 'despair' }],
    ['h-7', 90.0, 41.2, { facing: 0.7, vx: 3.2, vy: 1.5, celebrating: true, pose: 'slide', kickAnim: 0 }],
    ['h-10', 94.2, 34.4, { facing: 2.2, vx: -4.8, vy: 3.2, celebrating: true, pose: 'cheer' }],
    ['h-8', 84.8, 37.2, { facing: 0.2, vx: 5.5, vy: 1.0, celebrating: true, pose: 'fist' }],
    ['h-9', 88.2, 27.6, { facing: 1.0, vx: 2.8, vy: 4.5, celebrating: true, pose: 'fist' }],
  ]);

  match.goalBanner = { team: 0, clubShort: 'VALE', scorer: '#10 FENWICK', minute: 84, peakZ: 2.4, curlDeg: 34, chain: 3 };
  spawnGoalConfetti(match, 0, false);
}

function setupTacticsShot(match) {
  match.stadium = getStadiumById('ironworks');
  match.phase = 'dilemma';
  match.scoreHome = 1;
  match.scoreAway = 1;
  match.clockMinutes = 65.0;
  match.homeFormationIndex = 0;
  match.crowdExcitement = 0.56;
  match.activePress = true;
  match.lineStamina = 52;
  match.controlledId = 'h-5';
  match.highlightedTargetId = null;

  setPos(match, [
    ['h-0', 6, 34, { facing: 0 }], ['h-1', 31, 14, { vx: 3 }], ['h-2', 29, 28, { vx: 2.8 }],
    ['h-3', 29, 43, { vx: 2.6 }], ['h-4', 33, 56, { vx: 3.2 }],
    ['h-5', 46.5, 31.8, { vx: 6.2, vy: 2.1, facing: 0.35, isPressing: true, stamina: 38 }],
    ['h-6', 43.2, 43.8, { vx: 5.4, vy: -3.2, facing: -0.5, isPressing: true, stamina: 44 }],
    ['h-7', 55.6, 38.2, { vx: -5.2, vy: -2.6, facing: -2.6, isPressing: true, stamina: 34 }],
    ['h-8', 60.5, 18.5, { vx: 4.5, stamina: 62 }], ['h-9', 60.8, 51.5, { vx: 4.8, stamina: 60 }],
    ['h-10', 64.5, 32.2, { vx: 3.4, stamina: 64 }],
    ['a-0', 98, 34, { facing: Math.PI }], ['a-1', 64.0, 14.5, { vx: -2, facing: Math.PI }],
    ['a-2', 84, 29, { vx: -2.2, facing: Math.PI }], ['a-3', 84, 43, { vx: -2.2, facing: Math.PI }],
    ['a-4', 86, 55, { vx: -1.8, facing: Math.PI }],
    ['a-5', 52.0, 35.8, { vx: -2.8, vy: 1.4, facing: 2.9, stamina: 56 }],
    ['a-6', 58.5, 25.0, { vx: -3.0, facing: 2.8 }], ['a-7', 57.5, 47.4, { vx: -3.4, facing: -2.7 }],
    ['a-8', 45.0, 20.0, { vx: -4.6, facing: Math.PI }], ['a-9', 46.5, 54.0, { vx: -4.2, facing: Math.PI }],
    ['a-10', 37.5, 36.0, { vx: -4.8, facing: Math.PI }],
  ]);

  Object.assign(match.ball, { ownerId: 'a-5', x: 50.8, y: 35.6, z: 0, kind: 'dribble', trail: [] });
  match.triangle.nodes = [];
}

function setupFulltimeShot(match) {
  match.stadium = getStadiumById('solaris');
  match.phase = 'fulltime';
  match.trophyLift = true;
  match.scoreHome = 3;
  match.scoreAway = 1;
  match.clockMinutes = 90;
  match.crowdExcitement = 1.0;
  match.lineStamina = 62;
  match.triangle.completedTriangles = 7;
  match.stats = { homePasses: 68, awayPasses: 47, homeTurnovers: 11, homeShots: 12, awayShots: 6, homeXG: 2.48, awayXG: 0.94, homePossessionSec: 59, awayPossessionSec: 41 };
  match.triangle.links = [
    { ax: 36, ay: 26, bx: 54, by: 18, oneTouch: true }, { ax: 54, ay: 18, bx: 68, by: 46, oneTouch: true },
    { ax: 68, ay: 46, bx: 80, by: 36, oneTouch: true }, { ax: 48, ay: 48, bx: 66, by: 24, oneTouch: true },
    { ax: 66, ay: 24, bx: 84, by: 42, oneTouch: true }, { ax: 56, ay: 21, bx: 68, by: 53, oneTouch: true },
    { ax: 68, ay: 53, bx: 79, by: 42, oneTouch: true },
  ];
  match.shotLog = [
    { team: 0, peakZ: 1.9, goal: false }, { team: 0, peakZ: 2.3, goal: true },
    { team: 0, peakZ: 2.1, goal: true }, { team: 0, peakZ: 1.6, goal: false }, { team: 0, peakZ: 2.45, goal: true },
  ];
  recordFinalResult(match.cup, match.ladder, 3, 1);

  // Authentic staggered championship squad huddle (ZERO clone poses!)
  const cx = PITCH.w * 0.5;
  const cy = PITCH.h * 0.5;
  setPos(match, [
    ['h-7', cx, cy + 0.2, { zOffset: 0.92, celebrating: true, pose: 'lift' }],
    ['h-10', cx - 1.9, cy + 0.5, { zOffset: 0.92, celebrating: true, pose: 'fist' }],
    ['h-8', cx + 1.9, cy + 0.4, { zOffset: 0.92, celebrating: true, pose: 'fist' }],
    ['h-5', cx - 3.7, cy + 0.8, { zOffset: 0.92, celebrating: true, pose: 'cheer' }],
    ['h-9', cx + 3.7, cy + 0.7, { zOffset: 0.92, celebrating: true, pose: 'scarf' }],
    // Front kneeling champions flanking podium cleanly so engraving stays 100% legible
    ['h-6', cx - 5.1, cy + 4.3, { celebrating: true, pose: 'kneel' }],
    ['h-2', cx + 5.1, cy + 4.3, { celebrating: true, pose: 'kneel' }],
    ['h-1', cx - 7.1, cy + 2.5, { celebrating: true, pose: 'scarf' }],
    ['h-4', cx + 7.2, cy + 2.4, { celebrating: true, pose: 'fist' }],
    ['h-3', cx - 9.8, cy + 3.8, { celebrating: true, pose: 'cheer' }],
    ['h-0', cx + 9.8, cy + 3.6, { celebrating: true, pose: 'cheer' }],
  ]);
  for (let i = 0; i < 11; i++) {
    const p = match.players.find((pl) => pl.id === `a-${i}`);
    if (p) Object.assign(p, { x: 8 + i * 2, y: 63, vx: 0, vy: 0, pose: 'run', celebrating: false });
  }
  match.controlledId = null;
  match.highlightedTargetId = null;
  spawnGoalConfetti(match, 0, true);
}
