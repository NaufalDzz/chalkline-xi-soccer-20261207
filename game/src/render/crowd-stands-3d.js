// 3D perspective tiered grandstands: stepped concrete terraces, club tifo banners,
// shoulder-to-shoulder roaring spectators, fluttering hand-held scarves & flags,
// camera strobe flashes, and unclipped LED perimeter fascia boards.

import { PITCH } from '../sim/ball-flight.js';
import { projectPoint } from './camera-3d.js';

export function drawCrowdStands3D(ctx, match, cam) {
  drawStandTier(ctx, match, cam, 'north');
  drawStandTier(ctx, match, cam, 'east');
  drawStandTier(ctx, match, cam, 'west');
}

function drawStandTier(ctx, match, cam, side) {
  const st = match.stadium;
  const corners = getStandQuad(side);
  const p = corners.map((c) => projectPoint(c.x, c.y, c.z, cam));
  if (p.some((pt) => !pt.visible)) return;

  ctx.save();
  ctx.beginPath();
  p.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.closePath();
  const grad = ctx.createLinearGradient(p[0].x, p[0].y, p[3].x, p[3].y);
  grad.addColorStop(0, st.standBack);
  grad.addColorStop(1, st.standTier);
  ctx.fillStyle = grad;
  ctx.fill();

  // Stepped concrete terrace benches so there is zero empty dark void
  const rows = side === 'north' ? 14 : 12;
  for (let r = 1; r < rows; r++) {
    const v = r / rows;
    const a = projectPoint(...Object.values(lerpQuad(corners, 0, v)), cam);
    const b = projectPoint(...Object.values(lerpQuad(corners, 1, v)), cam);
    ctx.strokeStyle = r === Math.floor(rows * 0.5) ? 'rgba(248, 212, 128, 0.36)' : 'rgba(255, 255, 255, 0.075)';
    ctx.lineWidth = r === Math.floor(rows * 0.5) ? 3.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // Club tifo banners draped cleanly along mid-tier concrete rail
  const railV = 0.52;
  for (let b = 0; b < 5; b++) {
    const u0 = 0.07 + b * 0.19;
    const u1 = u0 + 0.12;
    const bPts = [
      lerpQuad(corners, u0, railV), lerpQuad(corners, u1, railV),
      lerpQuad(corners, u1, railV + 0.06), lerpQuad(corners, u0, railV + 0.06),
    ].map((pt) => projectPoint(pt.x, pt.y, pt.z, cam));
    ctx.fillStyle = b % 2 === 0 ? 'rgba(186, 42, 30, 0.85)' : 'rgba(26, 62, 128, 0.85)';
    ctx.beginPath();
    bPts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.closePath();
    ctx.fill();
  }

  // Shoulder-to-shoulder dense overlapping packed stadium crowd
  const cols = side === 'north' ? 104 : 62;
  const excite = match.crowdExcitement || 0.32;
  const t = match.time || 0;

  for (let r = 0; r < rows; r++) {
    const v = (r + 0.45) / rows;
    for (let c = 0; c < cols; c++) {
      if (c % 22 === 11) continue; // crisp concrete stairwell aisles
      const u = (c + 0.5 + ((r % 2) * 0.36 - 0.18)) / cols;
      const hash = (r * 37 + c * 19 + (side === 'east' ? 11 : 3)) % 31;
      const pt = lerpQuad(corners, u, v);
      const jump = excite > 0.55 ? Math.abs(Math.sin(t * 9 + hash * 0.7)) * (0.55 + excite * 0.65) : Math.sin(t * 2.2 + hash) * 0.1;
      const sp = projectPoint(pt.x, pt.y, pt.z + jump, cam);
      if (!sp.visible || sp.x < -25 || sp.x > 1305 || sp.y < -20 || sp.y > 820) continue;

      const s = Math.max(3.2, sp.scale * 0.62);
      const jersey = st.crowdColors[hash % st.crowdColors.length];
      ctx.fillStyle = jersey;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y + s * 0.34, s * 1.05, s * 0.86, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = hash % 3 === 0 ? '#e5be9b' : hash % 3 === 1 ? '#b87f58' : '#7b4d33';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y - s * 0.36, s * 0.44, 0, Math.PI * 2);
      ctx.fill();

      // Attached hand-held fluttering team scarves & waving corner flags (NO floating eyebrows!)
      if (excite > 0.58 && hash % 6 === 0) {
        ctx.strokeStyle = jersey;
        ctx.lineWidth = Math.max(1.4, s * 0.22);
        ctx.beginPath();
        ctx.moveTo(sp.x - s * 0.55, sp.y + s * 0.05);
        ctx.lineTo(sp.x - s * 0.85, sp.y - s * 0.88);
        ctx.moveTo(sp.x + s * 0.55, sp.y + s * 0.05);
        ctx.lineTo(sp.x + s * 0.85, sp.y - s * 0.88);
        ctx.stroke();

        // Striped team scarf stretched between both raised hands
        ctx.strokeStyle = hash % 2 === 0 ? '#e03e2d' : '#f5be48';
        ctx.lineWidth = Math.max(2.0, s * 0.34);
        ctx.beginPath();
        ctx.moveTo(sp.x - s * 0.92, sp.y - s * 0.88);
        ctx.lineTo(sp.x + s * 0.92, sp.y - s * 0.88);
        ctx.stroke();
        ctx.strokeStyle = '#fff5db';
        ctx.setLineDash([s * 0.32, s * 0.28]);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (excite > 0.65 && hash % 13 === 1) {
        // Waving club flag on pole rising out of cheering crowd
        ctx.strokeStyle = '#e8e4dc';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sp.x + s * 0.5, sp.y);
        ctx.lineTo(sp.x + s * 0.6, sp.y - s * 2.5);
        ctx.stroke();
        ctx.fillStyle = hash % 2 === 0 ? '#e63e2e' : '#f7c544';
        ctx.beginPath();
        ctx.moveTo(sp.x + s * 0.6, sp.y - s * 2.5);
        ctx.lineTo(sp.x + s * 2.1, sp.y - s * 2.1);
        ctx.lineTo(sp.x + s * 0.6, sp.y - s * 1.55);
        ctx.closePath();
        ctx.fill();
      }
      if (excite > 0.45 && hash === Math.floor((t * 8 + r * 5) % 31)) {
        ctx.fillStyle = 'rgba(255, 250, 224, 0.92)';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y - s * 0.5, s * 0.82, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

export function drawFasciaBoards3D(ctx, match, cam) {
  const st = match.stadium;
  const segs = st.banners;
  const segW = PITCH.w / segs.length;
  ctx.save();
  for (let i = 0; i < segs.length; i++) {
    const x0 = i * segW;
    const x1 = (i + 1) * segW;
    const zTop = match.trophyLift ? 2.15 : 1.55;
    const zBot = match.trophyLift ? 0.55 : 0;
    const pts = [
      projectPoint(x0, -4.6, zTop, cam), projectPoint(x1, -4.6, zTop, cam),
      projectPoint(x1, -4.6, zBot, cam), projectPoint(x0, -4.6, zBot, cam),
    ];
    if (!pts[0].visible || !pts[1].visible) continue;
    ctx.fillStyle = i === 1 || i === 4 ? '#8c231b' : i === 3 ? '#18366e' : st.fasciaBg;
    ctx.beginPath();
    pts.forEach((pt, k) => (k === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 198, 92, 0.52)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const segLen = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    const mid = projectPoint((x0 + x1) * 0.5, -4.6, (zTop + zBot) * 0.5, cam);
    if (segLen > 82 && pts[0].x >= 12 && pts[1].x <= 1268) {
      ctx.fillStyle = '#f8efd9';
      ctx.font = `800 ${Math.max(8, Math.min(13, Math.round(mid.scale * 0.80)))}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(segs[i], mid.x, mid.y);
    } else if (i === 4 && pts[1].x > 110 && pts[1].x < 340) {
      // Crisp non-clipped club crest bar on far-left Shot 2 end board
      ctx.fillStyle = '#ffe28f';
      ctx.font = '800 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText('STADIUM VALE · 1898', pts[1].x - 12, (pts[1].y + pts[2].y) * 0.5);
    }
  }
  const ePts = [
    projectPoint(PITCH.w + 5.8, -5, 1.4, cam), projectPoint(PITCH.w + 5.8, PITCH.h + 5, 1.4, cam),
    projectPoint(PITCH.w + 5.8, PITCH.h + 5, 0, cam), projectPoint(PITCH.w + 5.8, -5, 0, cam),
  ];
  if (ePts.every((pt) => pt.visible)) {
    ctx.fillStyle = '#7d1f18';
    ctx.beginPath();
    ePts.forEach((pt, k) => (k === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(248, 204, 96, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();
}

function getStandQuad(side) {
  if (side === 'north') {
    return [
      { x: -16, y: -22, z: 16.5 }, { x: PITCH.w + 16, y: -22, z: 16.5 },
      { x: PITCH.w + 12, y: -5.5, z: 1.5 }, { x: -12, y: -5.5, z: 1.5 },
    ];
  }
  if (side === 'east') {
    return [
      { x: PITCH.w + 22, y: -14, z: 15.5 }, { x: PITCH.w + 22, y: PITCH.h + 14, z: 15.5 },
      { x: PITCH.w + 6.4, y: PITCH.h + 6, z: 1.4 }, { x: PITCH.w + 6.4, y: -6, z: 1.4 },
    ];
  }
  return [
    { x: -22, y: PITCH.h + 14, z: 15.5 }, { x: -22, y: -14, z: 15.5 },
    { x: -6.4, y: -6, z: 1.4 }, { x: -6.4, y: PITCH.h + 6, z: 1.4 },
  ];
}

function lerpQuad(q, u, v) {
  const tx = q[0].x + (q[1].x - q[0].x) * u;
  const ty = q[0].y + (q[1].y - q[0].y) * u;
  const tz = q[0].z + (q[1].z - q[0].z) * u;
  const bx = q[3].x + (q[2].x - q[3].x) * u;
  const by = q[3].y + (q[2].y - q[3].y) * u;
  const bz = q[3].z + (q[2].z - q[3].z) * u;
  return { x: tx + (bx - tx) * v, y: ty + (by - ty) * v, z: tz + (bz - tz) * v };
}
