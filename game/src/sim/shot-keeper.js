// Rising 3D Magnus curved shot solver, xG telemetry, and goalkeeper dive/parry physics.

import { PITCH } from './ball-flight.js';
import { consumeCurveForShot } from './pass-triangle.js';

export function executeCurvedShot(match, shooter, chargeFrac, aimX, aimY) {
  const ball = match.ball;
  const isHome = shooter.team === 0;
  const targetGoalX = isHome ? PITCH.w : 0;
  const clampedAimY = Math.max(PITCH.goalMinY + 0.65, Math.min(PITCH.goalMaxY - 0.65, aimY));

  const dx = targetGoalX - shooter.x;
  const dy = clampedAimY - shooter.y;
  const dist = Math.max(4, Math.hypot(dx, dy));

  const triInfo = isHome ? consumeCurveForShot(match.triangle) : { charge: 24, chain: 1 };
  const curveFactor = 0.25 + (triInfo.charge / 100) * 0.95;
  const curlMod = isHome && match.tacticalMods ? match.tacticalMods.curlMult : 1.0;

  const cornerSign = clampedAimY < PITCH.h * 0.5 ? -1 : 1;
  const spin = cornerSign * (2.2 + curveFactor * 3.8) * curlMod;

  const power = Math.max(0.32, Math.min(1.0, chargeFrac));
  const shotSpeed = 24 + power * 14 + (shooter.shot - 70) * 0.12;
  const loftVz = 6.2 + power * 4.4 + (triInfo.charge / 100) * 1.4;

  const baseAngle = Math.atan2(dy, dx);
  const preBend = -cornerSign * (0.08 + (triInfo.charge / 100) * 0.14);
  const launchAngle = baseAngle + preBend;

  ball.ownerId = null;
  ball.passTargetId = null;
  ball.passOrigin = null;
  ball.kind = 'shot';
  ball.lastTouchTeam = shooter.team;
  ball.lastTouchPlayerId = shooter.id;
  ball.peakZ = 0.2;
  ball.z = 0.22;
  ball.vx = Math.cos(launchAngle) * shotSpeed;
  ball.vy = Math.sin(launchAngle) * shotSpeed;
  ball.vz = loftVz;
  ball.spin = spin;
  ball.trail = [{ x: ball.x, y: ball.y, z: ball.z, kind: 'shot', spin }];

  const xg = estimateShotXG(dist, clampedAimY, triInfo.charge, shooter.stamina);
  const curlDeg = Math.round(Math.abs(spin) * 6.2);
  const estPeakM = Number(Math.min(2.65, 0.95 + loftVz * 0.15).toFixed(1));

  const record = {
    id: match.shotLog.length + 1,
    team: shooter.team,
    scorer: `#${shooter.num} ${shooter.name}`,
    minute: Math.floor(match.clockMinutes),
    x: shooter.x,
    y: shooter.y,
    targetY: clampedAimY,
    peakZ: estPeakM,
    curlDeg,
    chain: triInfo.chain,
    xg,
    goal: false,
  };
  match.shotLog.push(record);
  match.activeShotRecord = record;

  if (isHome) {
    match.stats.homeShots += 1;
    match.stats.homeXG += xg;
  } else {
    match.stats.awayShots += 1;
    match.stats.awayXG += xg;
  }

  shooter.kickCooldown = 0.45;
  shooter.kickAnim = 0.34;
  return record;
}

export function estimateShotXG(dist, targetY, curveCharge, stamina) {
  const distTerm = Math.max(0.04, 0.56 - dist * 0.014);
  const angleOffset = Math.abs(targetY - PITCH.h * 0.5) / 14;
  const curveTerm = (curveCharge / 100) * 0.19;
  const fatiguePenalty = stamina < 35 ? -0.07 : 0;
  return Number(
    Math.max(0.05, Math.min(0.84, distTerm + curveTerm - angleOffset * 0.05 + fatiguePenalty)).toFixed(2),
  );
}

export function stepGoalkeepers(match, dt, events) {
  const ball = match.ball;

  for (const gk of match.players) {
    if (gk.role !== 'GK') continue;
    const isLeft = gk.team === 0;
    const goalX = isLeft ? 2.4 : PITCH.w - 2.4;
    const facingBall = isLeft ? ball.vx < -9 : ball.vx > 9;
    const distToGoal = Math.abs(ball.x - goalX);

    if (gk.diveTimer > 0) {
      gk.diveTimer = Math.max(0, gk.diveTimer - dt);
      gk.y += gk.diveVy * dt;
      gk.y = Math.max(PITCH.goalMinY + 0.6, Math.min(PITCH.goalMaxY - 0.6, gk.y));
    } else if (ball.ownerId === null && ball.kind === 'shot' && facingBall && distToGoal < 28) {
      const timeToLine = Math.max(0.08, Math.abs((goalX - ball.x) / (ball.vx || 1)));
      const predictedY = Math.max(
        PITCH.goalMinY + 0.5,
        Math.min(PITCH.goalMaxY - 0.5, ball.y + ball.vy * timeToLine),
      );
      const dy = predictedY - gk.y;
      if (Math.abs(dy) > 1.2) {
        gk.diveDir = Math.sign(dy);
        gk.diveTimer = 0.68;
        gk.diveVy = gk.diveDir * Math.min(11.5, Math.abs(dy) / Math.max(0.24, timeToLine));
      }
    } else {
      const desiredY = Math.max(
        PITCH.goalMinY + 1.2,
        Math.min(PITCH.goalMaxY - 1.2, PITCH.h * 0.5 + (ball.y - PITCH.h * 0.5) * 0.34),
      );
      gk.y += (desiredY - gk.y) * Math.min(1, dt * 5.2);
      gk.x += (goalX - gk.x) * Math.min(1, dt * 6.0);
      gk.diveDir = 0;
    }

    if (ball.ownerId === null && !ball.inGoalSide) {
      const reach = gk.diveTimer > 0 ? 2.55 : 1.75;
      const dist = Math.hypot(ball.x - gk.x, ball.y - gk.y);
      const highTopBin = ball.z > 2.05 && Math.abs(ball.spin) > 3.2;
      if (dist < reach && ball.z < 2.45 && !highTopBin) {
        const outX = isLeft ? 1 : -1;
        ball.vx = outX * (13 + Math.abs(ball.vx) * 0.35);
        ball.vy = (ball.y - PITCH.h * 0.5) * 0.9 + (gk.diveDir || 1) * 4.2;
        ball.vz = 3.4;
        ball.spin *= 0.3;
        ball.kind = 'loose';
        ball.lastTouchTeam = gk.team;
        events.push({ type: 'save', team: gk.team, x: gk.x, y: gk.y });
      }
    }
  }
}
