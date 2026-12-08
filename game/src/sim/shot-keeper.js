// Rising 3D Magnus curved, driven, & lobbed shot solver, xG telemetry, and keeper dives.

import { PITCH } from './ball-flight.js';
import { consumeCurveForShot } from './pass-triangle.js';

export function executeCurvedShot(match, shooter, chargeFrac, aimX, aimY, flightMode = 'curl') {
  const b = match.ball;
  const home = shooter.team === 0;
  const aimYClamped = Math.max(PITCH.goalMinY + 0.65, Math.min(PITCH.goalMaxY - 0.65, aimY));
  const dx = (home ? PITCH.w : 0) - shooter.x;
  const dy = aimYClamped - shooter.y;
  const dist = Math.max(4, Math.hypot(dx, dy));

  const tri = home ? consumeCurveForShot(match.triangle) : { charge: 24, chain: 1 };
  const cFac = 0.25 + (tri.charge / 100) * 0.95;
  const cMod = home && match.tacticalMods ? match.tacticalMods.curlMult : 1.0;
  const sgn = aimYClamped < PITCH.h * 0.5 ? -1 : 1;
  const pwr = Math.max(0.32, Math.min(1.0, chargeFrac));
  const lob = flightMode === 'lob';
  const drv = flightMode === 'driven' || (!lob && pwr < 0.42 && tri.charge < 35);
  const spin = drv ? sgn * 1.1 : lob ? sgn * 1.4 : sgn * (2.3 + cFac * 3.9) * cMod;
  const spd = lob ? 18 + pwr * 7 : (drv ? 29 : 24.5) + pwr * 14 + (shooter.shot - 70) * 0.12;
  const vz = lob ? 10.6 + pwr * 2.4 : drv ? 3.2 + pwr * 1.8 : 6.4 + pwr * 4.4 + (tri.charge / 100) * 1.5;
  const ang = Math.atan2(dy, dx) - (drv ? 0.02 : sgn * (0.08 + (tri.charge / 100) * 0.14));

  Object.assign(b, {
    ownerId: null, passTargetId: null, passOrigin: null, kind: 'shot', flightMode: lob ? 'lob' : drv ? 'driven' : 'curl',
    lastTouchTeam: shooter.team, lastTouchPlayerId: shooter.id, peakZ: 0.2, z: 0.22,
    vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, vz, spin,
    trail: [{ x: b.x, y: b.y, z: 0.22, kind: 'shot', spin }],
  });

  const xg = estimateShotXG(dist, aimYClamped, tri.charge, shooter.stamina, home && match.awayGapOpen ? 0.08 : 0);
  const rec = {
    id: match.shotLog.length + 1, team: shooter.team, scorer: `#${shooter.num} ${shooter.name}`,
    minute: Math.floor(match.clockMinutes), x: shooter.x, y: shooter.y, targetY: aimYClamped,
    peakZ: Number(Math.min(2.68, 0.95 + vz * 0.15).toFixed(1)),
    curlDeg: Math.round(Math.abs(spin) * 6.2), chain: tri.chain, xg, goal: false,
  };
  match.shotLog.push(rec);
  match.activeShotRecord = rec;
  if (home) { match.stats.homeShots++; match.stats.homeXG += xg; } else { match.stats.awayShots++; match.stats.awayXG += xg; }
  shooter.kickCooldown = 0.45;
  shooter.kickAnim = 0.34;
  return rec;
}

export function estimateShotXG(dist, targetY, curve, stam, gap = 0) {
  const v = Math.max(0.04, 0.56 - dist * 0.014) + (curve / 100) * 0.19 - (Math.abs(targetY - PITCH.h * 0.5) / 14) * 0.05 + gap + (stam < 35 ? -0.07 : 0);
  return Number(Math.max(0.05, Math.min(0.86, v)).toFixed(2));
}

export function stepGoalkeepers(match, dt, events) {
  const b = match.ball;
  for (const gk of match.players) {
    if (gk.role !== 'GK') continue;
    const left = gk.team === 0;
    const gx = left ? 2.4 : PITCH.w - 2.4;
    if (gk.diveTimer > 0) {
      gk.diveTimer = Math.max(0, gk.diveTimer - dt);
      gk.y = Math.max(PITCH.goalMinY + 0.6, Math.min(PITCH.goalMaxY - 0.6, gk.y + gk.diveVy * dt));
    } else if (b.ownerId === null && b.kind === 'shot' && (left ? b.vx < -9 : b.vx > 9) && Math.abs(b.x - gx) < 28) {
      const ttl = Math.max(0.08, Math.abs((gx - b.x) / (b.vx || 1)));
      const dy = Math.max(PITCH.goalMinY + 0.5, Math.min(PITCH.goalMaxY - 0.5, b.y + b.vy * ttl)) - gk.y;
      if (Math.abs(dy) > 1.2) {
        gk.diveDir = Math.sign(dy);
        gk.diveTimer = 0.68;
        gk.diveVy = gk.diveDir * Math.min(11.5, Math.abs(dy) / Math.max(0.24, ttl));
      }
    } else {
      gk.y += (Math.max(PITCH.goalMinY + 1.2, Math.min(PITCH.goalMaxY - 1.2, PITCH.h * 0.5 + (b.y - PITCH.h * 0.5) * 0.34)) - gk.y) * Math.min(1, dt * 5.2);
      gk.x += (gx - gk.x) * Math.min(1, dt * 6.0);
      gk.diveDir = 0;
    }

    if (b.ownerId === null && !b.inGoalSide) {
      const reach = gk.diveTimer > 0 ? 2.55 : 1.75;
      const topBin = b.z > 2.02 && Math.abs(b.spin) > 3.1;
      if (Math.hypot(b.x - gk.x, b.y - gk.y) < reach && b.z < 2.48 && !topBin) {
        b.vx = (left ? 1 : -1) * (13 + Math.abs(b.vx) * 0.35);
        b.vy = (b.y - PITCH.h * 0.5) * 0.9 + (gk.diveDir || 1) * 4.2;
        b.vz = 3.4;
        b.spin *= 0.3;
        b.kind = 'loose';
        b.lastTouchTeam = gk.team;
        events.push({ type: 'save', team: gk.team, x: gk.x, y: gk.y });
      }
    }
  }
}
