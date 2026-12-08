// 3D parabolic + Magnus-spin ball physics, turf bounce, and goal-frame / net collisions.

export const PITCH = {
  w: 105, h: 68, goalMinY: 28.4, goalMaxY: 39.6, goalDepth: 3.6, crossbarZ: 2.75,
  penDepth: 16.5, penHalfW: 18.0, sixDepth: 6.0, sixHalfW: 9.2, centerR: 9.15,
};

const GRAVITY = 15.8;
const GROUND_DRAG = 1.65;
const AIR_DRAG = 0.28;
const MAGNUS_ACCEL = 0.44;

export function createBall() {
  return {
    x: PITCH.w * 0.5, y: PITCH.h * 0.5, z: 0, vx: 0, vy: 0, vz: 0, spin: 0, rollAngle: 0,
    ownerId: null, lastTouchTeam: 0, lastTouchPlayerId: null, kind: 'dribble',
    passTargetId: null, passOrigin: null, peakZ: 0, trail: [], inGoalSide: null,
  };
}

export function resetBallCenter(ball) {
  Object.assign(ball, {
    x: PITCH.w * 0.5, y: PITCH.h * 0.5, z: 0, vx: 0, vy: 0, vz: 0, spin: 0,
    ownerId: null, passTargetId: null, passOrigin: null, kind: 'loose', peakZ: 0, trail: [], inGoalSide: null,
  });
}

export function stepBallPhysics(ball, dt, events) {
  if (ball.ownerId !== null) {
    if (ball.trail.length > 0) ball.trail.shift();
    return;
  }
  const speedXY = Math.hypot(ball.vx, ball.vy);
  if (Math.abs(ball.spin) > 0.05 && speedXY > 2.5) {
    const curveForce = ball.spin * speedXY * MAGNUS_ACCEL * (ball.z > 0.08 ? 1.0 : 0.35);
    ball.vx += (-ball.vy / speedXY) * curveForce * dt;
    ball.vy += (ball.vx / speedXY) * curveForce * dt;
    ball.spin *= Math.exp(-0.55 * dt);
  }
  ball.vz -= GRAVITY * dt;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  if (ball.z > ball.peakZ) ball.peakZ = ball.z;

  if (ball.z <= 0) {
    ball.z = 0;
    if (ball.vz < -2.2) { ball.vz = -ball.vz * 0.54; ball.vx *= 0.90; ball.vy *= 0.90; }
    else ball.vz = 0;
    const drag = Math.exp(-GROUND_DRAG * dt);
    ball.vx *= drag;
    ball.vy *= drag;
  } else {
    const drag = Math.exp(-AIR_DRAG * dt);
    ball.vx *= drag;
    ball.vy *= drag;
  }
  ball.rollAngle += Math.hypot(ball.vx, ball.vy) * dt * 0.55;

  if (speedXY > 3.5 || ball.z > 0.12) {
    ball.trail.push({ x: ball.x, y: ball.y, z: ball.z, kind: ball.kind, spin: ball.spin });
    if (ball.trail.length > 26) ball.trail.shift();
  } else if (ball.trail.length > 0) ball.trail.shift();

  if (ball.y < 1.0) { ball.y = 1.0; ball.vy = Math.abs(ball.vy) * 0.65; }
  else if (ball.y > PITCH.h - 1.0) { ball.y = PITCH.h - 1.0; ball.vy = -Math.abs(ball.vy) * 0.65; }

  resolveGoalLines(ball, events);
}

function resolveGoalLines(ball, events) {
  const inMouthY = ball.y > PITCH.goalMinY + 0.3 && ball.y < PITCH.goalMaxY - 0.3;
  const nearPostY = Math.abs(ball.y - PITCH.goalMinY) < 0.55 || Math.abs(ball.y - PITCH.goalMaxY) < 0.55;

  for (const [isRight, lineX, dir, team, side] of [[true, PITCH.w, 1, 0, 'right'], [false, 0, -1, 1, 'left']]) {
    if (isRight ? ball.x < lineX : ball.x > lineX) continue;
    if (inMouthY && ball.z <= PITCH.crossbarZ) {
      if (!ball.inGoalSide) {
        ball.inGoalSide = side;
        events.push({ type: 'goal', scoringTeam: team, side, x: ball.x, y: ball.y, z: ball.z });
      }
      const backX = lineX + dir * (PITCH.goalDepth - 0.35);
      if (isRight ? ball.x > backX : ball.x < backX) {
        ball.x = backX;
        ball.vx = -dir * Math.abs(ball.vx) * 0.22;
        ball.vy *= 0.45;
      }
      ball.y = Math.max(PITCH.goalMinY + 0.35, Math.min(PITCH.goalMaxY - 0.35, ball.y));
    } else if ((nearPostY && ball.z <= PITCH.crossbarZ + 0.25) || (inMouthY && Math.abs(ball.z - PITCH.crossbarZ) < 0.32)) {
      ball.x = lineX - dir * 0.4;
      ball.vx = -dir * Math.abs(ball.vx) * 0.62;
      ball.vy += (ball.y - PITCH.h * 0.5) * 0.4;
      events.push({ type: 'woodwork', side, x: lineX, y: ball.y, z: ball.z });
    } else {
      ball.x = lineX - dir * 0.5;
      ball.vx = -dir * Math.abs(ball.vx) * 0.48;
    }
  }
}
