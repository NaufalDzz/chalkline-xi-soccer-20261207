// CHALKLINE XI V3 — Deterministic shot presets (?shot=cover|goal|tactics|fulltime&seed=1).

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
  for (const [id, x, y, ex] of list) {
    const p = match.players.find((pl) => pl.id === id);
    if (p) Object.assign(p, { x, y, zOffset: 0, pose: null, celebrating: false, armsUp: false, showGapTag: false }, ex || {});
  }
}

function buildCurveTrail(sx, sy, ex, ey, peakZ, bendY, steps = 22) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push({ x: sx + (ex - sx) * t, y: sy + (ey - sy) * t + Math.sin(t * Math.PI) * bendY, z: Math.max(0.1, Math.sin(t * Math.PI * 0.78) * peakZ), kind: 'shot', spin: -4.4 });
  }
  return pts;
}

function setupCoverShot(match) {
  Object.assign(match, { stadium: getStadiumById('vale'), phase: 'play', scoreHome: 1, scoreAway: 1, clockMinutes: 84.2, homeFormationIndex: 1, crowdExcitement: 0.72, lineStamina: 74, awayLineStamina: 46, controlledId: 'h-7', highlightedTargetId: 'h-10' });
  setPos(match, [
    ['h-0',4.5,34,{facing:0}],['h-1',25,13,{vx:3.5}],['h-2',23,28,{vx:2.8}],['h-3',24,44,{vx:2.8}],['h-4',31,57,{vx:4.1}],
    ['h-5',50,20,{vx:4,facing:0.4,stamina:76}],['h-6',57,35,{vx:4.5,stamina:72}],['h-7',74.5,43,{vx:4.6,facing:-0.35,pose:'strike',kickAnim:0.3,stamina:78}],
    ['h-8',62.5,55,{vx:5.4,facing:-0.45,stamina:74}],['h-9',82,17.5,{vx:6.4,facing:0.25,stamina:80}],['h-10',93,49.5,{vx:5.8,facing:-0.32,stamina:71}],
    ['a-0',101.6,33.8,{facing:Math.PI,diveTimer:0.55,diveDir:-1}],['a-1',88,17,{vx:-4.2,facing:Math.PI}],['a-2',87.5,28.5,{vx:-4.5,facing:Math.PI}],
    ['a-3',84.5,43,{vx:-3.2,facing:2.8,isPressing:true,stamina:24,showGapTag:true}],['a-4',81.5,56.5,{vx:-3.6,facing:2.6}],['a-5',70,26.5,{vx:-4.8,facing:Math.PI}],
    ['a-6',68,49,{vx:-4.1,facing:2.9}],['a-7',58,39,{vx:-3.4,facing:Math.PI}],['a-8',45,16,{vx:-2.2,facing:Math.PI}],['a-9',44.5,54,{vx:-2.5,facing:Math.PI}],['a-10',38,34,{vx:-1.8,facing:Math.PI}],
  ]);
  Object.assign(match.triangle, { chainCount: 3, curveCharge: 100, completedTriangles: 5, nodes: [{ playerId: 'h-5', num: 6, x: 50, y: 20, time: 83.8 }, { playerId: 'h-8', num: 7, x: 62.5, y: 55, time: 84.0 }, { playerId: 'h-7', num: 10, x: 74.5, y: 43, time: 84.15 }] });
  Object.assign(match.ball, { ownerId: null, kind: 'shot', x: 91.2, y: 30.6, z: 2.62, spin: -4.8, rollAngle: 3.2, trail: buildCurveTrail(74.8, 42.6, 91.2, 30.6, 2.66, 5.6, 24) });
}

function setupGoalShot(match) {
  setupCoverShot(match);
  Object.assign(match, { phase: 'goal', scoreHome: 2, scoreAway: 1, clockMinutes: 84.28, crowdExcitement: 1.0, controlledId: 'h-7', highlightedTargetId: null });
  match.triangle.nodes = [];
  Object.assign(match.ball, { x: PITCH.w + 2.8, y: 37.2, z: 2.34, inGoalSide: 'right', trail: buildCurveTrail(80.8, 41.2, PITCH.w + 2.8, 37.2, 2.64, 5.2, 24) });
  match.netRipple = { left: 0, right: 1.0, hitY: 37.2, hitZ: 2.34 };
  setPos(match, [
    ['a-0',100.8,32.6,{slumped:false,diveTimer:0.50,diveDir:-1}],
    ['a-2',98.2,21.5,{vx:0,vy:0,facing:0.2,pose:'despair'}],
    ['a-3',91.4,47.2,{vx:0,vy:0,facing:-0.2,pose:'knees',isPressing:false}],
    ['a-1',95.0,18.0,{vx:0,vy:0,facing:0.4,pose:'turn-back'}],
    ['a-4',95.2,50.8,{vx:0,vy:0,facing:-0.5,pose:'hips'}],
    ['h-7',89.0,40.8,{facing:0.7,vx:3.6,vy:1.5,celebrating:true,pose:'slide',kickAnim:0}],
    ['h-10',93.8,33.2,{facing:2.2,vx:-4.2,vy:2.8,celebrating:true,pose:'jump'}],
    ['h-8',84.2,37.2,{facing:0.2,vx:5.2,vy:1.0,celebrating:true,pose:'arms-wide'}],
    ['h-9',87.8,26.8,{facing:1.0,vx:2.8,vy:4.5,celebrating:true,pose:'fist'}],
  ]);
  match.goalBanner = { team: 0, clubShort: 'VALE', scorer: '#10 FENWICK', minute: 84, peakZ: 2.6, curlDeg: 36, chain: 3 };
  spawnGoalConfetti(match, 0, false);
}

function setupTacticsShot(match) {
  Object.assign(match, { stadium: getStadiumById('ironworks'), phase: 'dilemma', scoreHome: 1, scoreAway: 1, clockMinutes: 65.0, homeFormationIndex: 0, crowdExcitement: 0.60, activePress: true, pressTrapActive: true, lineStamina: 52, awayLineStamina: 31, controlledId: 'h-5', highlightedTargetId: null });
  setPos(match, [
    ['h-0',6,34,{facing:0}],['h-1',31,14,{vx:3}],['h-2',29,28,{vx:2.8}],['h-3',29,43,{vx:2.6}],['h-4',33,56,{vx:3.2}],
    ['h-5',45.8,31.4,{vx:6.2,vy:2.1,facing:0.35,isPressing:true,stamina:38}],['h-6',42.8,44.2,{vx:5.4,vy:-3.2,facing:-0.5,isPressing:true,stamina:44}],
    ['h-7',56.4,38.6,{vx:-5.2,vy:-2.6,facing:-2.6,isPressing:true,stamina:34}],['h-8',60.5,18.5,{vx:4.5,stamina:62}],['h-9',62,52.5,{vx:4.8,stamina:60}],['h-10',64.5,32.2,{vx:3.4,stamina:64}],
    ['a-0',98,34,{facing:Math.PI}],['a-1',64,14.5,{vx:-2,facing:Math.PI}],['a-2',84,29,{vx:-2.2,facing:Math.PI}],['a-3',84,43,{vx:-2.2,facing:Math.PI}],['a-4',86,55,{vx:-1.8,facing:Math.PI}],
    ['a-5',51.8,35.8,{vx:-2.8,vy:1.4,facing:2.9,stamina:31}],['a-6',58.5,25,{vx:-3,facing:2.8,stamina:33}],['a-7',58.2,46.8,{vx:-3.4,facing:-2.7,stamina:29}],
    ['a-8',45,20,{vx:-4.6,facing:Math.PI}],['a-9',34,55,{vx:-4.2,facing:Math.PI}],['a-10',37.5,36,{vx:-4.8,facing:Math.PI}],
  ]);
  Object.assign(match.ball, { ownerId: 'a-5', x: 50.8, y: 35.6, z: 0, kind: 'dribble', trail: [] });
  match.triangle.nodes = [];
}

function setupFulltimeShot(match) {
  Object.assign(match, { stadium: getStadiumById('solaris'), phase: 'fulltime', trophyLift: true, scoreHome: 3, scoreAway: 1, clockMinutes: 90, crowdExcitement: 1.0, lineStamina: 62, controlledId: null, highlightedTargetId: null });
  match.triangle.completedTriangles = 7;
  match.stats = { homePasses: 68, awayPasses: 47, homeTurnovers: 11, homeShots: 12, awayShots: 6, homeXG: 2.48, awayXG: 0.94, homePossessionSec: 59, awayPossessionSec: 41 };
  match.triangle.links = [[36,26,54,18],[54,18,68,46],[68,46,80,36],[48,48,66,24],[66,24,84,42],[56,21,68,53],[68,53,79,42]].map(([ax,ay,bx,by]) => ({ ax, ay, bx, by, oneTouch: true }));
  match.shotLog = [[1.9,false],[2.35,true],[2.15,true],[1.6,false],[2.6,true]].map(([peakZ,goal]) => ({ team: 0, peakZ, goal }));
  recordFinalResult(match.cup, match.ladder, 3, 1);

  const cx = PITCH.w * 0.5, cy = PITCH.h * 0.5;
  setPos(match, [
    ['h-7',cx,cy+0.1,{zOffset:0.96,celebrating:true,pose:'lift',facing:0.1}],
    ['h-10',cx-3.1,cy+0.4,{zOffset:0.96,celebrating:true,pose:'fist',facing:0.3}],
    ['h-8',cx+3.1,cy+0.4,{zOffset:0.96,celebrating:true,pose:'arms-wide',facing:-0.3}],
    ['h-5',cx-6.8,cy+1.0,{celebrating:true,pose:'jump',facing:0.4}],
    ['h-9',cx+6.8,cy+1.0,{celebrating:true,pose:'scarf',facing:-0.4}],
    ['h-3',cx-11.5,cy+1.5,{celebrating:true,pose:'scarf',facing:0.4}],
    ['h-0',cx+11.5,cy+1.5,{celebrating:true,pose:'arms-wide',facing:-0.4}],
    ['h-6',cx-4.6,cy+3.2,{celebrating:true,pose:'kneel',facing:0.3}],
    ['h-2',cx+4.6,cy+3.2,{celebrating:true,pose:'kneel',facing:-0.3}],
    ['h-1',cx-8.4,cy+3.6,{celebrating:true,pose:'kneel',facing:0.2}],
    ['h-4',cx+8.4,cy+3.6,{celebrating:true,pose:'kneel',facing:-0.2}],
  ]);
  for (let i = 0; i < 11; i++) {
    const p = match.players.find((pl) => pl.id === `a-${i}`);
    if (p) Object.assign(p, { x: 8 + i * 2, y: 63, vx: 0, vy: 0, pose: 'run', celebrating: false });
  }
  spawnGoalConfetti(match, 0, true);
}
