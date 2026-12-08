// 3D parabolic + Magnus-spin ball physics, turf bounce, & goal-frame / net collisions.

export const PITCH = {
  w: 105, h: 68, goalMinY: 28.4, goalMaxY: 39.6, goalDepth: 3.6, crossbarZ: 2.75,
  penDepth: 16.5, penHalfW: 18.0, sixDepth: 6.0, sixHalfW: 9.2, centerR: 9.15,
};

export function createBall() {
  return {
    x: PITCH.w * 0.5, y: PITCH.h * 0.5, z: 0, vx: 0, vy: 0, vz: 0, spin: 0, rollAngle: 0,
    ownerId: null, lastTouchTeam: 0, lastTouchPlayerId: null, kind: 'dribble',
    passTargetId: null, passOrigin: null, peakZ: 0, trail: [], inGoalSide: null,
  };
}

export function resetBallCenter(b) {
  Object.assign(b, {
    x: PITCH.w * 0.5, y: PITCH.h * 0.5, z: 0, vx: 0, vy: 0, vz: 0, spin: 0,
    ownerId: null, passTargetId: null, passOrigin: null, kind: 'loose', peakZ: 0, trail: [], inGoalSide: null,
  });
}

export function stepBallPhysics(b, dt, events) {
  if (b.ownerId !== null) { if (b.trail.length > 0) b.trail.shift(); return; }
  const spd = Math.hypot(b.vx, b.vy);
  if (Math.abs(b.spin) > 0.05 && spd > 2.5) {
    const f = b.spin * spd * 0.44 * (b.z > 0.08 ? 1.0 : 0.35);
    b.vx += (-b.vy / spd) * f * dt;
    b.vy += (b.vx / spd) * f * dt;
    b.spin *= Math.exp(-0.55 * dt);
  }
  b.vz -= 15.8 * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.z += b.vz * dt;
  if (b.z > b.peakZ) b.peakZ = b.z;

  if (b.z <= 0) {
    b.z = 0;
    if (b.vz < -2.2) { b.vz = -b.vz * 0.54; b.vx *= 0.90; b.vy *= 0.90; } else b.vz = 0;
    const d = Math.exp(-1.65 * dt);
    b.vx *= d; b.vy *= d;
  } else {
    const d = Math.exp(-0.28 * dt);
    b.vx *= d; b.vy *= d;
  }
  b.rollAngle += Math.hypot(b.vx, b.vy) * dt * 0.55;

  if (spd > 3.5 || b.z > 0.12) {
    b.trail.push({ x: b.x, y: b.y, z: b.z, kind: b.kind, spin: b.spin });
    if (b.trail.length > 26) b.trail.shift();
  } else if (b.trail.length > 0) b.trail.shift();

  if (b.y < 1.0) { b.y = 1.0; b.vy = Math.abs(b.vy) * 0.65; }
  else if (b.y > PITCH.h - 1.0) { b.y = PITCH.h - 1.0; b.vy = -Math.abs(b.vy) * 0.65; }
  resolveGoalLines(b, events);
}

function resolveGoalLines(b, events) {
  const inMouth = b.y > PITCH.goalMinY + 0.3 && b.y < PITCH.goalMaxY - 0.3;
  const post = Math.abs(b.y - PITCH.goalMinY) < 0.55 || Math.abs(b.y - PITCH.goalMaxY) < 0.55;

  for (const [isR, lx, dir, team, side] of [[true, PITCH.w, 1, 0, 'right'], [false, 0, -1, 1, 'left']]) {
    if (isR ? b.x < lx : b.x > lx) continue;
    if (inMouth && b.z <= PITCH.crossbarZ) {
      if (!b.inGoalSide) { b.inGoalSide = side; events.push({ type: 'goal', scoringTeam: team, side, x: b.x, y: b.y, z: b.z }); }
      const backX = lx + dir * (PITCH.goalDepth - 0.35);
      if (isR ? b.x > backX : b.x < backX) { b.x = backX; b.vx = -dir * Math.abs(b.vx) * 0.22; b.vy *= 0.45; }
      b.y = Math.max(PITCH.goalMinY + 0.35, Math.min(PITCH.goalMaxY - 0.35, b.y));
    } else if ((post && b.z <= PITCH.crossbarZ + 0.25) || (inMouth && Math.abs(b.z - PITCH.crossbarZ) < 0.32)) {
      b.x = lx - dir * 0.4;
      b.vx = -dir * Math.abs(b.vx) * 0.62;
      b.vy += (b.y - PITCH.h * 0.5) * 0.4;
      events.push({ type: 'woodwork', side, x: lx, y: b.y, z: b.z });
    } else {
      b.x = lx - dir * 0.5;
      b.vx = -dir * Math.abs(b.vx) * 0.48;
    }
  }
}
