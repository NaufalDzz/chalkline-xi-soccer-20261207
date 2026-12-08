// True 3D perspective goal posts, crossbar, depth stanchions, and dramatic billowing
// upper-90 net pocket with radial impact displacement & warm golden impact burst.

import { PITCH } from '../sim/ball-flight.js';
import { projectPoint } from './camera-3d.js';

export function drawGoal3D(ctx, match, cam, side) {
  const isRight = side === 'right';
  const gx = isRight ? PITCH.w : 0;
  const dir = isRight ? 1 : -1;
  const depth = PITCH.goalDepth;
  const y0 = PITCH.goalMinY;
  const y1 = PITCH.goalMaxY;
  const h = PITCH.crossbarZ;
  const ripple = match.netRipple[side] || 0;
  const hitY = match.netRipple.hitY ?? PITCH.h * 0.5;
  const hitZ = match.netRipple.hitZ ?? 2.0;
  const t = match.time || 0;

  const midCheck = projectPoint(gx, (y0 + y1) * 0.5, h * 0.5, cam);
  if (!midCheck.visible || midCheck.x < -280 || midCheck.x > 1560) return;

  ctx.save();
  // Turf shadow under goal cage
  const sh = [
    projectPoint(gx, y0, 0, cam), projectPoint(gx + dir * depth, y0, 0, cam),
    projectPoint(gx + dir * depth, y1, 0, cam), projectPoint(gx, y1, 0, cam),
  ];
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  sh.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fill();

  // Deep 3D billowing pocket displacement when rising shot hits upper-90 net!
  const bulgeAt = (wy, wz) => {
    if (ripple <= 0.01) return { dx: 0, dz: 0 };
    const d = Math.hypot((wy - hitY) * 0.85, (wz - hitZ) * 1.15);
    const wave = Math.exp(-d * 0.36) * (2.65 + Math.sin(t * 20 - d * 1.4) * 0.22);
    return { dx: dir * ripple * wave, dz: ripple * Math.exp(-d * 0.45) * 0.55 };
  };

  // Subtle translucent net backdrop fill
  const backPts = [
    projectPoint(gx + dir * (depth * 0.88), y0, h, cam), projectPoint(gx + dir * (depth * 0.88), y1, h, cam),
    projectPoint(gx + dir * depth, y1, 0, cam), projectPoint(gx + dir * depth, y0, 0, cam),
  ];
  ctx.fillStyle = 'rgba(240, 246, 255, 0.14)';
  ctx.beginPath();
  backPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fill();

  // Radiant warm impact burst behind the ball inside the bulging net pocket
  if (ripple > 0.12) {
    const b = bulgeAt(hitY, hitZ);
    const imp = projectPoint(gx + dir * (depth * 0.85) + b.dx * 0.6, hitY, hitZ + b.dz * 0.5, cam);
    const burst = ctx.createRadialGradient(imp.x, imp.y, 6, imp.x, imp.y, Math.max(28, imp.scale * 2.0));
    burst.addColorStop(0, `rgba(255, 244, 188, ${ripple * 0.52})`);
    burst.addColorStop(0.45, `rgba(255, 200, 76, ${ripple * 0.24})`);
    burst.addColorStop(1, 'rgba(255, 190, 60, 0)');
    ctx.fillStyle = burst;
    ctx.beginPath();
    ctx.arc(imp.x, imp.y, Math.max(28, imp.scale * 2.0), 0, Math.PI * 2);
    ctx.fill();
  }

  // Bowed 3D diamond/grid net cords
  const cols = 16;
  const rows = 8;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
  ctx.lineWidth = Math.max(0.95, Math.min(1.9, midCheck.scale * 0.068));

  for (let c = 0; c <= cols; c++) {
    const wy = y0 + ((y1 - y0) * c) / cols;
    ctx.beginPath();
    for (let r = 0; r <= rows; r++) {
      const f = r / rows;
      const wz = h * (1 - f);
      const b = bulgeAt(wy, wz);
      const p = projectPoint(gx + dir * (depth * (0.86 + f * 0.14)) + b.dx, wy, wz + b.dz, cam);
      if (r === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    const f = r / rows;
    const wz = h * (1 - f);
    ctx.beginPath();
    for (let c = 0; c <= cols; c++) {
      const wy = y0 + ((y1 - y0) * c) / cols;
      const b = bulgeAt(wy, wz);
      const p = projectPoint(gx + dir * (depth * (0.86 + f * 0.14)) + b.dx, wy, wz + b.dz, cam);
      if (c === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  // Roof & side net panels
  for (let c = 1; c < cols; c++) {
    const wy = y0 + ((y1 - y0) * c) / cols;
    const b = bulgeAt(wy, h);
    strokeSeg(ctx, cam, gx, wy, h, gx + dir * depth * 0.86 + b.dx, wy, h + b.dz);
  }
  for (const sy of [y0, y1]) {
    for (let dStep = 1; dStep <= 4; dStep++) {
      const f = dStep / 4;
      strokeSeg(ctx, cam, gx + dir * depth * 0.86 * f, sy, h, gx + dir * depth * f, sy, 0);
    }
    for (let zStep = 1; zStep <= 4; zStep++) {
      const wz = (h * zStep) / 5;
      const b = bulgeAt(sy, wz);
      strokeSeg(ctx, cam, gx, sy, wz, gx + dir * depth * (1 - (wz / h) * 0.14) + b.dx, sy, wz + b.dz);
    }
  }

  // Metallic rear stanchions
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = Math.max(2.2, midCheck.scale * 0.11);
  strokeSeg(ctx, cam, gx, y0, h, gx + dir * depth * 0.86, y0, h);
  strokeSeg(ctx, cam, gx, y1, h, gx + dir * depth * 0.86, y1, h);
  strokeSeg(ctx, cam, gx + dir * depth * 0.86, y0, h, gx + dir * depth, y0, 0);
  strokeSeg(ctx, cam, gx + dir * depth * 0.86, y1, h, gx + dir * depth, y1, 0);
  strokeSeg(ctx, cam, gx + dir * depth, y0, 0, gx + dir * depth, y1, 0);

  // Bright white front posts & crossbar
  const postW = Math.max(3.6, midCheck.scale * 0.20);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(20, 26, 36, 0.45)';
  ctx.lineWidth = postW + 2.5;
  strokeGoalFrame(ctx, cam, gx, y0, y1, h);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = postW;
  strokeGoalFrame(ctx, cam, gx, y0, y1, h);
  ctx.restore();
}

function strokeGoalFrame(ctx, cam, gx, y0, y1, h) {
  const pts = [projectPoint(gx, y0, 0, cam), projectPoint(gx, y0, h, cam), projectPoint(gx, y1, h, cam), projectPoint(gx, y1, 0, cam)];
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
}

function strokeSeg(ctx, cam, x0, y0, z0, x1, y1, z1) {
  const a = projectPoint(x0, y0, z0, cam);
  const b = projectPoint(x1, y1, z1, cam);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}
