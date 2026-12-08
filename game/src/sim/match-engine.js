// CHALKLINE XI V3 — 11v11 match state & fixed-step simulation coordinator.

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
    stadium: getStadiumById(stadiumId), homeClub: getClubById('vale'), awayClub: getClubById('harbor'),
    homeFormationIndex: 1, awayFormationIndex: 0,
    tacticalMods: { curlMult: 1, passAssist: 1, pressEfficiency: 1, counterRisk: 1 },
    scoreHome: 0, scoreAway: 0, clockMinutes: 0, stoppageMinutes: 2, inExtraTime: false, penaltyResult: null,
    players: [], ball: createBall(), triangle: createTriangleState(),
    controlledId: 'h-7', secondPresserId: 'h-5', highlightedTargetId: 'h-10',
    shotCharge: 0, chargingShot: false, activePress: false, pressTrapActive: false, pressHeat: 0,
    lineStamina: 92, awayLineStamina: 90, lineExposed: false, awayGapOpen: false,
    dilemmaResolved: false, activeDilemmaChoice: null, goalCelebrationTimer: 0, goalBanner: null,
    bannerText: '', bannerTimer: 0, crowdExcitement: 0.24, confetti: [], trophyLift: false,
    netRipple: { left: 0, right: 0, hitY: PITCH.h * 0.5, hitZ: 1.9 },
    camera: { camX: 52.5, camY: 112, camZ: 34, focusX: 52.5, focusY: 36, focusZ: 0.8, focal: 960, centerX: 640, centerY: 454 },
    cup: createCupBracket(), ladder: createLeagueLadder(), shotLog: [], activeShotRecord: null,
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
  const add = (club, team, form, facing) => club.squad.forEach((m, idx) => {
    const a = getMirroredAnchor(form.anchors[idx] || form.anchors[5], team);
    match.players.push({
      id: `${team === 0 ? 'h' : 'a'}-${idx}`, team, slotIndex: idx, ...m,
      x: a.x * PITCH.w, y: a.y * PITCH.h, zOffset: 0, vx: 0, vy: 0, facing,
      stamina: team === 0 ? 94 : 92, stridePhase: idx * 1.15,
      kickCooldown: 0, kickAnim: 0, diveTimer: 0, diveDir: 0, diveVy: 0,
      isPressing: false, celebrating: false, slumped: false, armsUp: false,
    });
  });
  add(match.homeClub, 0, getFormation(match.homeFormationIndex), 0);
  add(match.awayClub, 1, getFormation(match.awayFormationIndex), Math.PI);
}

export function stepMatch(match, input, dt, audio) {
  const cdt = Math.min(0.05, dt);
  match.time += cdt;
  if (match.bannerTimer > 0) match.bannerTimer = Math.max(0, match.bannerTimer - cdt);
  match.netRipple.left = Math.max(0, match.netRipple.left - cdt * 1.1);
  match.netRipple.right = Math.max(0, match.netRipple.right - cdt * 1.1);
  updateConfetti(match, cdt);

  const evs = [];
  stepMatchClock(match, cdt, evs);
  const resetAfterGoal = () => { spawnTeams(match); giveBallToPlayer(match, match.players.find((p) => p.id === 'h-7')); match.controlledId = 'h-7'; };

  if (match.phase === 'goal') {
    match.crowdExcitement = Math.min(1, match.crowdExcitement + cdt * 2.2);
    stepBallPhysics(match.ball, cdt, evs);
    handleMatchEvents(match, evs, audio, resetAfterGoal);
    return;
  }
  if (match.phase !== 'play') { match.crowdExcitement = Math.max(0.22, match.crowdExcitement - cdt * 0.35); return; }

  match.crowdExcitement = Math.max(0.22, match.crowdExcitement - cdt * 0.3);
  if (input.formationRequest !== null) { match.homeFormationIndex = input.formationRequest; input.formationRequest = null; }
  if (input.switchRequested) { input.switchRequested = false; cycleControlledPlayer(match); }

  match.secondPresserId = findSecondPresser(match);
  stepPressAndStamina(match, input, cdt);
  stepTriangleDecay(match.triangle, cdt);

  const ctrl = match.players.find((p) => p.id === match.controlledId) || match.players[7];
  stepControlledPlayer(match, ctrl, input, cdt, evs);

  const acts = [];
  stepTeammateAndOpponentAI(match, cdt, acts);
  for (const a of acts) {
    if (a.type === 'pass') launchPass(match, a.player, a.target, evs);
    if (a.type === 'shoot') { executeCurvedShot(match, a.player, a.charge, a.aimX, a.aimY); evs.push({ type: 'shot', team: a.player.team }); }
  }

  stepBallPhysics(match.ball, cdt, evs);
  stepGoalkeepers(match, cdt, evs);
  resolveBallControlAndTackles(match, cdt, evs);
  autoSelectControlledPlayer(match);

  if (match.ball.lastTouchTeam === 0) match.stats.homePossessionSec += cdt; else match.stats.awayPossessionSec += cdt;
  const dx = input.aimWorldX - ctrl.x, dy = input.aimWorldY - ctrl.y, len = Math.hypot(dx, dy) || 1;
  const mate = findBestPassTarget(match, ctrl, dx / len, dy / len);
  match.highlightedTargetId = mate ? mate.id : null;
  handleMatchEvents(match, evs, audio, resetAfterGoal);
}

function stepControlledPlayer(match, p, input, dt, evs) {
  const spd = (10.8 + (p.pace - 75) * 0.16) * getStaminaPaceFactor(p.stamina) * (match.activePress ? 1.14 : 1);
  const len = Math.hypot(input.moveX, input.moveY);
  if (len > 0.05) {
    p.vx += ((input.moveX / len) * spd - p.vx) * Math.min(1, dt * 11);
    p.vy += ((input.moveY / len) * spd - p.vy) * Math.min(1, dt * 11);
    p.facing = Math.atan2(p.vy, p.vx);
  } else { p.vx *= Math.exp(-9 * dt); p.vy *= Math.exp(-9 * dt); }
  p.x = Math.max(2.5, Math.min(PITCH.w - 2.5, p.x + p.vx * dt));
  p.y = Math.max(2.0, Math.min(PITCH.h - 2.0, p.y + p.vy * dt));
  p.stridePhase += Math.hypot(p.vx, p.vy) * dt * 1.5;

  if (match.ball.ownerId === p.id) {
    match.ball.x = p.x + Math.cos(p.facing) * 1.45; match.ball.y = p.y + Math.sin(p.facing) * 1.45;
    match.ball.vx = p.vx; match.ball.vy = p.vy;
    if (input.passPressed) {
      input.passPressed = false;
      const t = match.players.find((pl) => pl.id === match.highlightedTargetId) || findBestPassTarget(match, p, Math.cos(p.facing), Math.sin(p.facing));
      if (t) launchPass(match, p, t, evs);
    }
    if (input.shootHeld) { match.chargingShot = true; match.shotCharge = Math.min(1, match.shotCharge + dt * 1.55); }
    else if (match.chargingShot) {
      executeCurvedShot(match, p, Math.max(0.35, match.shotCharge), PITCH.w, input.pointerActive ? input.aimWorldY : p.y + Math.sin(p.facing) * 12, input.lobHeld ? 'lob' : 'curl');
      match.chargingShot = false; match.shotCharge = 0; evs.push({ type: 'shot', team: 0 });
    }
  } else { match.chargingShot = false; match.shotCharge = 0; input.passPressed = false; }
}
