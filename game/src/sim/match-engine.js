// Central 11v11 match state creation & fixed-step coordinator connecting 3D ball flight,
// chalk pass triangles, press stamina, curved shooting, keeper dives, AI, and camera tracking.

import { getClubById } from '../data/clubs.js';
import { getStadiumById } from '../data/stadiums.js';
import { getFormation, getMirroredAnchor } from '../data/tactics.js';
import { createCupBracket, createLeagueLadder } from '../data/cup-dilemmas.js';
import { PITCH, createBall, stepBallPhysics } from './ball-flight.js';
import { createTriangleState, giveBallToPlayer, launchPass, resolveBallControlAndTackles, stepTriangleDecay } from './pass-triangle.js';
import { findSecondPresser, getStaminaPaceFactor, stepPressAndStamina } from './press-stamina.js';
import { executeCurvedShot, stepGoalkeepers } from './shot-keeper.js';
import { autoSelectControlledPlayer, cycleControlledPlayer, findBestPassTarget, stepTeammateAndOpponentAI } from './team-ai.js';
import { handleMatchEvents, stepMatchClock, updateConfetti } from './match-clock.js';

export function createMatchState(seed = 1, stadiumId = 'vale') {
  const match = {
    seed, time: 0, phase: 'play', isShotPreview: false, shotMode: null,
    stadium: getStadiumById(stadiumId),
    homeClub: getClubById('vale'), awayClub: getClubById('harbor'),
    homeFormationIndex: 1, awayFormationIndex: 0,
    tacticalMods: { curlMult: 1.0, passAssist: 1.0, pressEfficiency: 1.0, counterRisk: 1.0 },
    scoreHome: 0, scoreAway: 0, clockMinutes: 0, stoppageMinutes: 2,
    players: [], ball: createBall(), triangle: createTriangleState(),
    controlledId: 'h-7', secondPresserId: 'h-5', highlightedTargetId: 'h-10',
    shotCharge: 0, chargingShot: false, activePress: false, pressHeat: 0,
    lineStamina: 92, awayLineStamina: 90, lineExposed: false,
    dilemmaResolved: false, activeDilemmaChoice: null,
    goalCelebrationTimer: 0, goalBanner: null, bannerText: '', bannerTimer: 0,
    crowdExcitement: 0.24, confetti: [], trophyLift: false,
    netRipple: { left: 0, right: 0, hitY: PITCH.h * 0.5, hitZ: 1.9 },
    camera: { camX: 60, camY: 108, camZ: 23, focusX: 64, focusY: 32, focusZ: 1, focal: 1140, centerX: 640, centerY: 452 },
    cup: createCupBracket(), ladder: createLeagueLadder(),
    shotLog: [], activeShotRecord: null,
    staminaHistory: [{ min: 0, home: 100, away: 100 }],
    stats: { homePasses: 0, awayPasses: 0, homeTurnovers: 0, homeShots: 0, awayShots: 0, homeXG: 0, awayXG: 0, homePossessionSec: 1, awayPossessionSec: 1 },
    uiHitboxes: [],
  };
  spawnTeams(match);
  giveBallToPlayer(match, match.players.find((p) => p.id === 'h-7'));
  return match;
}

export function spawnTeams(match) {
  match.players = [];
  const homeForm = getFormation(match.homeFormationIndex);
  const awayForm = getFormation(match.awayFormationIndex);
  const addTeam = (club, team, form, facing) => {
    club.squad.forEach((member, idx) => {
      const a = getMirroredAnchor(form.anchors[idx] || form.anchors[5], team);
      match.players.push({
        id: `${team === 0 ? 'h' : 'a'}-${idx}`,
        team, slotIndex: idx, ...member,
        x: a.x * PITCH.w, y: a.y * PITCH.h, zOffset: 0, vx: 0, vy: 0, facing,
        stamina: team === 0 ? 94 : 92, stridePhase: idx * 1.15,
        kickCooldown: 0, kickAnim: 0, diveTimer: 0, diveDir: 0, diveVy: 0,
        isPressing: false, celebrating: false, slumped: false, armsUp: false,
      });
    });
  };
  addTeam(match.homeClub, 0, homeForm, 0);
  addTeam(match.awayClub, 1, awayForm, Math.PI);
}

export function stepMatch(match, input, dt, audio) {
  const cdt = Math.min(0.05, dt);
  match.time += cdt;
  if (match.bannerTimer > 0) match.bannerTimer = Math.max(0, match.bannerTimer - cdt);
  match.netRipple.left = Math.max(0, match.netRipple.left - cdt * 1.1);
  match.netRipple.right = Math.max(0, match.netRipple.right - cdt * 1.1);
  updateConfetti(match, cdt);

  const events = [];
  stepMatchClock(match, cdt, events);
  const resetAfterGoal = () => {
    spawnTeams(match);
    giveBallToPlayer(match, match.players.find((p) => p.id === 'h-7'));
    match.controlledId = 'h-7';
  };

  if (match.phase === 'goal') {
    match.crowdExcitement = Math.min(1, match.crowdExcitement + cdt * 2.2);
    stepBallPhysics(match.ball, cdt, events);
    handleMatchEvents(match, events, audio, resetAfterGoal);
    return;
  }
  if (match.phase !== 'play') {
    match.crowdExcitement = Math.max(0.22, match.crowdExcitement - cdt * 0.35);
    return;
  }

  match.crowdExcitement = Math.max(0.22, match.crowdExcitement - cdt * 0.3);
  if (input.formationRequest !== null) {
    match.homeFormationIndex = input.formationRequest;
    input.formationRequest = null;
  }
  if (input.switchRequested) {
    input.switchRequested = false;
    cycleControlledPlayer(match);
  }

  match.secondPresserId = findSecondPresser(match);
  stepPressAndStamina(match, input, cdt);
  stepTriangleDecay(match.triangle, cdt);

  const controlled = match.players.find((p) => p.id === match.controlledId) || match.players[7];
  stepControlledPlayer(match, controlled, input, cdt, events);

  const aiActions = [];
  stepTeammateAndOpponentAI(match, cdt, aiActions);
  for (const act of aiActions) {
    if (act.type === 'pass') launchPass(match, act.player, act.target, events);
    if (act.type === 'shoot') {
      executeCurvedShot(match, act.player, act.charge, act.aimX, act.aimY);
      events.push({ type: 'shot', team: act.player.team });
    }
  }

  stepBallPhysics(match.ball, cdt, events);
  stepGoalkeepers(match, cdt, events);
  resolveBallControlAndTackles(match, cdt, events);
  autoSelectControlledPlayer(match);

  if (match.ball.lastTouchTeam === 0) match.stats.homePossessionSec += cdt;
  else match.stats.awayPossessionSec += cdt;

  const aimDx = input.aimWorldX - controlled.x;
  const aimDy = input.aimWorldY - controlled.y;
  const aimLen = Math.hypot(aimDx, aimDy) || 1;
  const bestMate = findBestPassTarget(match, controlled, aimDx / aimLen, aimDy / aimLen);
  match.highlightedTargetId = bestMate ? bestMate.id : null;
  handleMatchEvents(match, events, audio, resetAfterGoal);
}

function stepControlledPlayer(match, p, input, dt, events) {
  const moveSpeed = (10.8 + (p.pace - 75) * 0.16) * getStaminaPaceFactor(p.stamina);
  const pressBoost = match.activePress ? 1.14 : 1.0;
  let mx = input.moveX;
  let my = input.moveY;
  const len = Math.hypot(mx, my);
  if (len > 0.05) {
    mx /= len;
    my /= len;
    p.vx += (mx * moveSpeed * pressBoost - p.vx) * Math.min(1, dt * 11);
    p.vy += (my * moveSpeed * pressBoost - p.vy) * Math.min(1, dt * 11);
    p.facing = Math.atan2(p.vy, p.vx);
  } else {
    p.vx *= Math.exp(-9 * dt);
    p.vy *= Math.exp(-9 * dt);
  }
  p.x = Math.max(2.5, Math.min(PITCH.w - 2.5, p.x + p.vx * dt));
  p.y = Math.max(2.0, Math.min(PITCH.h - 2.0, p.y + p.vy * dt));
  p.stridePhase += Math.hypot(p.vx, p.vy) * dt * 1.5;

  if (match.ball.ownerId === p.id) {
    match.ball.x = p.x + Math.cos(p.facing) * 1.45;
    match.ball.y = p.y + Math.sin(p.facing) * 1.45;
    match.ball.vx = p.vx;
    match.ball.vy = p.vy;
    if (input.passPressed) {
      input.passPressed = false;
      const target = match.players.find((pl) => pl.id === match.highlightedTargetId) || findBestPassTarget(match, p, Math.cos(p.facing), Math.sin(p.facing));
      if (target) launchPass(match, p, target, events);
    }
    if (input.shootHeld) {
      match.chargingShot = true;
      match.shotCharge = Math.min(1, match.shotCharge + dt * 1.55);
    } else if (match.chargingShot) {
      const aimY = input.pointerActive ? input.aimWorldY : p.y + Math.sin(p.facing) * 12;
      executeCurvedShot(match, p, Math.max(0.35, match.shotCharge), PITCH.w, aimY);
      match.chargingShot = false;
      match.shotCharge = 0;
      events.push({ type: 'shot', team: 0 });
    }
  } else {
    match.chargingShot = false;
    match.shotCharge = 0;
    input.passPressed = false;
  }
}
