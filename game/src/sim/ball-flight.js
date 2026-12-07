// 3D parabolic + Magnus-spin ball physics, turf bounce, and goal-frame / net collisions.
// Pitch world space is in meters: x in [0, 105], y in [0, 68], z >= 0 (altitude).

export const PITCH = {
  w: 105,
  h: 68,
  goalMinY: 28.4,
  goalMaxY: 39.6,
  goalDepth: 3.6,
  crossbarZ: 2.75,
  penDepth: 16.5,
  penHalfW: 18.0,
  sixDepth: 6.0,
  sixHalfW: 9.2,
  centerR: 9.15,
};

const GRAVITY = 15.8;
const GROUND_DRAG = 1.65;
const AIR_DRAG = 0.28;
const MAGNUS_ACCEL = 0.44;

export function createBall() {
  return {
    x: PITCH.w * 0.5,
    y: PITCH.h * 0.5,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    spin: 0,
    rollAngle: 0,
    ownerId: null,
    lastTouchTeam: 0,
    lastTouchPlayerId: null,
    kind: 'dribble', // 'dribble' | 'pass' | 'shot' | 'loose'
    passTargetId: null,
    passOrigin: null,
    peakZ: 0,
    trail: [],
    inGoalSide: null, // 'left' | 'right' | null
  };
}

export function resetBallCenter(ball) {
  ball.x = PITCH.w * 0.5;
  ball.y = PITCH.h * 0.5;
  ball.z = 0;
  ball.vx = 0;
  ball.vy = 0;
  ball.vz = 0;
  ball.spin = 0;
  ball.ownerId = null;
  ball.passTargetId = null;
  ball.passOrigin = null;
  ball.kind = 'loose';
  ball.peakZ = 0;
  ball.trail = [];
  ball.inGoalSide = null;
}

export function stepBallPhysics(ball, dt, events) {
  if (ball.ownerId !== null) {
    if (ball.trail.length > 0) ball.trail.shift();
    return;
  }

  // Apply Magnus lateral curve force while ball is moving in flight
  const speedXY = Math.hypot(ball.vx, ball.vy);
  if (Math.abs(ball.spin) > 0.05 && speedXY > 2.5) {
    const nx = -ball.vy / speedXY;
    const ny = ball.vx / speedXY;
    const liftFactor = ball.z > 0.08 ? 1.0 : 0.35;
    const curveForce = ball.spin * speedXY * MAGNUS_ACCEL * liftFactor;
    ball.vx += nx * curveForce * dt;
    ball.vy += ny * curveForce * dt;
    ball.spin *= Math.exp(-0.55 * dt);
  }

  // Vertical gravity & ground bounce
  ball.vz -= GRAVITY * dt;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;

  if (ball.z > ball.peakZ) ball.peakZ = ball.z;

  if (ball.z <= 0) {
    ball.z = 0;
    if (ball.vz < -2.2) {
      ball.vz = -ball.vz * 0.54;
      ball.vx *= 0.90;
      ball.vy *= 0.90;
    } else {
      ball.vz = 0;
    }
    const drag = Math.exp(-GROUND_DRAG * dt);
    ball.vx *= drag;
    ball.vy *= drag;
  } else {
    const drag = Math.exp(-AIR_DRAG * dt);
    ball.vx *= drag;
    ball.vy *= drag;
  }

  ball.rollAngle += Math.hypot(ball.vx, ball.vy) * dt * 0.55;

  // Record crisp trail samples for passing comet / rising curved shot ribbon
  if (speedXY > 3.5 || ball.z > 0.12) {
    ball.trail.push({
      x: ball.x,
      y: ball.y,
      z: ball.z,
      kind: ball.kind,
      spin: ball.spin,
    });
    if (ball.trail.length > 26) ball.trail.shift();
  } else if (ball.trail.length > 0) {
    ball.trail.shift();
  }

  // Top & bottom touchlines (keep play flowing crisply with soft chalk rebound)
  if (ball.y < 1.0) {
    ball.y = 1.0;
    ball.vy = Math.abs(ball.vy) * 0.65;
  } else if (ball.y > PITCH.h - 1.0) {
    ball.y = PITCH.h - 1.0;
    ball.vy = -Math.abs(ball.vy) * 0.65;
  }

  resolveGoalLines(ball, events);
}

function resolveGoalLines(ball, events) {
  const inMouthY = ball.y > PITCH.goalMinY + 0.3 && ball.y < PITCH.goalMaxY - 0.3;
  const nearPostY =
    Math.abs(ball.y - PITCH.goalMinY) < 0.55 || Math.abs(ball.y - PITCH.goalMaxY) < 0.55;

  // Right goal (scored by VALE, team 0)
  if (ball.x >= PITCH.w) {
    if (inMouthY && ball.z <= PITCH.crossbarZ) {
      if (!ball.inGoalSide) {
        ball.inGoalSide = 'right';
        events.push({ type: 'goal', scoringTeam: 0, side: 'right', x: ball.x, y: ball.y, z: ball.z });
      }
      if (ball.x > PITCH.w + PITCH.goalDepth - 0.35) {
        ball.x = PITCH.w + PITCH.goalDepth - 0.35;
        ball.vx = -Math.abs(ball.vx) * 0.22;
        ball.vy *= 0.45;
      }
      if (ball.y < PITCH.goalMinY + 0.35) ball.y = PITCH.goalMinY + 0.35;
      if (ball.y > PITCH.goalMaxY - 0.35) ball.y = PITCH.goalMaxY - 0.35;
    } else if (
      (nearPostY && ball.z <= PITCH.crossbarZ + 0.25) ||
      (inMouthY && Math.abs(ball.z - PITCH.crossbarZ) < 0.32)
    ) {
      ball.x = PITCH.w - 0.4;
      ball.vx = -Math.abs(ball.vx) * 0.62;
      ball.vy += (ball.y - PITCH.h * 0.5) * 0.4;
      events.push({ type: 'woodwork', side: 'right', x: PITCH.w, y: ball.y, z: ball.z });
    } else {
      ball.x = PITCH.w - 0.5;
      ball.vx = -Math.abs(ball.vx) * 0.48;
    }
  }

  // Left goal (scored by HARBOR, team 1)
  if (ball.x <= 0) {
    if (inMouthY && ball.z <= PITCH.crossbarZ) {
      if (!ball.inGoalSide) {
        ball.inGoalSide = 'left';
        events.push({ type: 'goal', scoringTeam: 1, side: 'left', x: ball.x, y: ball.y, z: ball.z });
      }
      if (ball.x < -PITCH.goalDepth + 0.35) {
        ball.x = -PITCH.goalDepth + 0.35;
        ball.vx = Math.abs(ball.vx) * 0.22;
        ball.vy *= 0.45;
      }
      if (ball.y < PITCH.goalMinY + 0.35) ball.y = PITCH.goalMinY + 0.35;
      if (ball.y > PITCH.goalMaxY - 0.35) ball.y = PITCH.goalMaxY - 0.35;
    } else if (
      (nearPostY && ball.z <= PITCH.crossbarZ + 0.25) ||
      (inMouthY && Math.abs(ball.z - PITCH.crossbarZ) < 0.32)
    ) {
      ball.x = 0.4;
      ball.vx = Math.abs(ball.vx) * 0.62;
      events.push({ type: 'woodwork', side: 'left', x: 0, y: ball.y, z: ball.z });
    } else {
      ball.x = 0.5;
      ball.vx = Math.abs(ball.vx) * 0.48;
    }
  }
}
