// CHALKLINE XI V3 — 3D goal posts, crossbar, stanchions, & bulging upper-90 net.

import { PITCH } from '../sim/ball-flight.js';
import { projectPoint } from './camera-3d.js';
import { dot, poly } from './draw-utils.js';

export function drawGoal3D(ctx, match, cam, side) {
  const isR = side === 'right', gx = isR ? PITCH.w : 0, dir = isR ? 1 : -1;
  const depth = PITCH.goalDepth, y0 = PITCH.goalMinY, y1 = PITCH.goalMaxY, h = PITCH.crossbarZ;
  const rip = match.netRipple[side] || 0, hitY = match.netRipple.hitY ?? PITCH.h * 0.5, hitZ = match.netRipple.hitZ ?? 2.2, t = match.time || 0;

  const mid = projectPoint(gx, (y0 + y1) * 0.5, h * 0.5, cam);
  if (!mid.visible || mid.x < -300 || mid.x > 1580) return;

  ctx.save();
  poly(ctx, [projectPoint(gx,y0,0,cam),projectPoint(gx+dir*depth,y0,0,cam),projectPoint(gx+dir*depth,y1,0,cam),projectPoint(gx,y1,0,cam)], 'rgba(0,0,0,0.28)');

  const bulge = (wy, wz) => {
    if (rip <= 0.01) return { dx: 0, dz: 0 };
    const d = Math.hypot((wy - hitY) * 0.80, (wz - hitZ) * 1.05);
    return { dx: dir * rip * Math.exp(-d * 0.30) * (3.45 + Math.sin(t * 22 - d * 1.5) * 0.26), dz: rip * Math.exp(-d * 0.38) * 0.82 };
  };

  poly(ctx, [projectPoint(gx+dir*depth*0.88,y0,h,cam),projectPoint(gx+dir*depth*0.88,y1,h,cam),projectPoint(gx+dir*depth,y1,0,cam),projectPoint(gx+dir*depth,y0,0,cam)], 'rgba(242,248,255,0.16)');

  if (rip > 0.12) {
    const b = bulge(hitY, hitZ);
    const imp = projectPoint(gx + dir * depth * 0.88 + b.dx * 0.65, hitY, hitZ + b.dz * 0.5, cam);
    const rad = Math.max(36, imp.scale * 2.4);
    const burst = ctx.createRadialGradient(imp.x, imp.y, 6, imp.x, imp.y, rad);
    burst.addColorStop(0, `rgba(255,252,214,${rip * 0.78})`); burst.addColorStop(0.42, `rgba(255,206,78,${rip * 0.36})`); burst.addColorStop(1, 'rgba(255,190,60,0)');
    dot(ctx, imp.x, imp.y, rad, burst);
    dot(ctx, imp.x, imp.y, rad * 0.48, null, `rgba(255,245,196,${rip * 0.72})`, 2.2);
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2 + 0.3, d = rad * (0.34 + (k % 3) * 0.24);
      dot(ctx, imp.x + Math.cos(a) * d, imp.y + Math.sin(a) * d * 0.75, 2.2 + (k % 2), `rgba(255,250,230,${rip * 0.9})`);
    }
  }

  const cols = 18, rows = 9;
  ctx.strokeStyle = rip > 0.2 ? 'rgba(255,253,242,0.78)' : 'rgba(255,255,255,0.65)';
  ctx.lineWidth = Math.max(1.0, Math.min(2.1, mid.scale * 0.072));
  for (let c = 0; c <= cols; c++) {
    const wy = y0 + ((y1 - y0) * c) / cols;
    ctx.beginPath();
    for (let r = 0; r <= rows; r++) {
      const f = r / rows, wz = h * (1 - f), b = bulge(wy, wz);
      const p = projectPoint(gx + dir * (depth * (0.86 + f * 0.14)) + b.dx, wy, wz + b.dz, cam);
      if (r === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    const f = r / rows, wz = h * (1 - f);
    ctx.beginPath();
    for (let c = 0; c <= cols; c++) {
      const wy = y0 + ((y1 - y0) * c) / cols, b = bulge(wy, wz);
      const p = projectPoint(gx + dir * (depth * (0.86 + f * 0.14)) + b.dx, wy, wz + b.dz, cam);
      if (c === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
  for (let c = 1; c < cols; c++) { const wy = y0 + ((y1 - y0) * c) / cols, b = bulge(wy, h); seg(ctx, cam, gx, wy, h, gx + dir * depth * 0.86 + b.dx, wy, h + b.dz); }
  for (const sy of [y0, y1]) {
    for (let d = 1; d <= 4; d++) seg(ctx, cam, gx + dir * depth * 0.86 * (d / 4), sy, h, gx + dir * depth * (d / 4), sy, 0);
    for (let z = 1; z <= 4; z++) { const wz = (h * z) / 5, b = bulge(sy, wz); seg(ctx, cam, gx, sy, wz, gx + dir * depth * (1 - (wz / h) * 0.14) + b.dx, sy, wz + b.dz); }
  }

  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = Math.max(2.2, mid.scale * 0.11);
  seg(ctx, cam, gx, y0, h, gx + dir * depth * 0.86, y0, h); seg(ctx, cam, gx, y1, h, gx + dir * depth * 0.86, y1, h);
  seg(ctx, cam, gx + dir * depth * 0.86, y0, h, gx + dir * depth, y0, 0); seg(ctx, cam, gx + dir * depth * 0.86, y1, h, gx + dir * depth, y1, 0);
  seg(ctx, cam, gx + dir * depth, y0, 0, gx + dir * depth, y1, 0);

  const pW = Math.max(3.8, mid.scale * 0.22);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(18,24,34,0.50)'; ctx.lineWidth = pW + 2.8; frame(ctx, cam, gx, y0, y1, h);
  ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = pW; frame(ctx, cam, gx, y0, y1, h);
  ctx.restore();
}

function frame(ctx, cam, gx, y0, y1, h) {
  const pts = [projectPoint(gx,y0,0,cam),projectPoint(gx,y0,h,cam),projectPoint(gx,y1,h,cam),projectPoint(gx,y1,0,cam)];
  ctx.beginPath(); pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.stroke();
}
function seg(ctx, cam, x0, y0, z0, x1, y1, z1) {
  const a = projectPoint(x0, y0, z0, cam), b = projectPoint(x1, y1, z1, cam);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
}
