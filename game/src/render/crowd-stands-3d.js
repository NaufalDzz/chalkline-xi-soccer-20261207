// CHALKLINE XI V3 — Multi-tier stadium bowl: concrete decks, glowing vomitories,
// painterly clustered crowd silhouettes, atmospheric upper haze, & integrated LED.

import { PITCH } from '../sim/ball-flight.js';
import { projectPoint } from './camera-3d.js';
import { dot, line, poly, shadeHex } from './draw-utils.js';
import { drawBalustradeBanners, drawFasciaBoards3D, drawIntegratedRibbonLED } from './stadium-fascia-3d.js';

export { drawFasciaBoards3D };
export function drawCrowdStands3D(ctx, match, cam) { for (const s of ['north','east','west']) drawBowlSide(ctx, match, cam, s); }

function drawBowlSide(ctx, match, cam, side) {
  const st = match.stadium, corners = getStandQuad(side);
  const p = corners.map((c) => projectPoint(c.x, c.y, c.z, cam));
  if (p.some((pt) => !pt.visible)) return;

  ctx.save();
  const grad = ctx.createLinearGradient(p[0].x, p[0].y, p[3].x, p[3].y);
  grad.addColorStop(0, st.standBack); grad.addColorStop(0.48, st.standTier); grad.addColorStop(1, st.standBack);
  poly(ctx, p, grad);

  const blocks = side === 'north' ? 6 : 4;
  for (let b = 1; b < blocks; b++) {
    const u = b / blocks;
    const sT = projectPoint(...Object.values(lerpQuad(corners, u, 0.04)), cam);
    const sB = projectPoint(...Object.values(lerpQuad(corners, u, 0.96)), cam);
    line(ctx, sT.x, sT.y, sB.x, sB.y, st.weather === 'rain' ? 'rgba(130,198,255,0.30)' : 'rgba(255,224,152,0.26)', Math.max(4, sB.scale * 0.34));
    const vom = projectPoint(...Object.values(lerpQuad(corners, u, 0.66)), cam);
    if (vom.visible) dot(ctx, vom.x, vom.y, Math.max(4, vom.scale * 0.35), st.weather === 'rain' ? 'rgba(116,196,255,0.32)' : 'rgba(255,214,128,0.30)');
  }

  drawPainterlyCrowd(ctx, match, cam, corners, side, 0, 5, 11, true);
  const hazeG = ctx.createLinearGradient(p[0].x, p[0].y, p[3].x, p[3].y);
  hazeG.addColorStop(0, st.standHaze || 'rgba(24,18,36,0.50)'); hazeG.addColorStop(0.5, st.standHaze || 'rgba(24,18,36,0.28)'); hazeG.addColorStop(1, 'rgba(0,0,0,0)');
  poly(ctx, [lerpQuad(corners,0,0),lerpQuad(corners,1,0),lerpQuad(corners,1,0.48),lerpQuad(corners,0,0.48)].map((pt) => projectPoint(pt.x, pt.y, pt.z, cam)), hazeG);

  drawIntegratedRibbonLED(ctx, match, cam, corners, lerpQuad);
  drawPainterlyCrowd(ctx, match, cam, corners, side, 6, 11, 11, false);
  drawBalustradeBanners(ctx, cam, corners, side, lerpQuad);
  ctx.restore();
}

function drawPainterlyCrowd(ctx, match, cam, corners, side, rStart, rEnd, totalRows, isUpper) {
  const st = match.stadium, cols = side === 'north' ? 112 : 66, excite = match.crowdExcitement || 0.34, t = match.time || 0;
  const aisleStep = Math.floor(cols / (side === 'north' ? 6 : 4));

  for (let r = rStart; r < rEnd; r++) {
    const v = (r + 0.5) / totalRows;
    const a = projectPoint(...Object.values(lerpQuad(corners, 0, v + 0.04)), cam);
    const b = projectPoint(...Object.values(lerpQuad(corners, 1, v + 0.04)), cam);
    line(ctx, a.x, a.y, b.x, b.y, 'rgba(0,0,0,0.34)', 2.2);
    const cL = projectPoint(...Object.values(lerpQuad(corners, 0.01, v - 0.02)), cam);
    const cR = projectPoint(...Object.values(lerpQuad(corners, 0.99, v - 0.02)), cam);
    line(ctx, cL.x, cL.y, cR.x, cR.y, isUpper ? 'rgba(18,16,26,0.55)' : 'rgba(24,20,30,0.46)', Math.max(4, cL.scale * 0.48));

    for (let c = 0; c < cols; c++) {
      if (c > 2 && c < cols - 2 && c % aisleStep === 0) continue;
      const hash = (r * 41 + c * 23 + (side === 'east' ? 17 : side === 'west' ? 7 : 3)) % 37;
      const u = (c + 0.5 + ((r % 2) * 0.38 - 0.19) + ((hash % 7) - 3) * 0.11) / cols;
      const pt = lerpQuad(corners, u, v);
      const jump = excite > 0.52 ? Math.abs(Math.sin(t * 8.5 + hash * 0.8)) * (0.34 + excite * 0.50) : Math.sin(t * 2.0 + hash) * 0.07;
      const sp = projectPoint(pt.x, pt.y, pt.z + jump + ((hash % 5) - 2) * 0.11, cam);
      if (!sp.visible || sp.x < -20 || sp.x > 1300 || sp.y < -20 || sp.y > 760) continue;

      const s = Math.max(2.6, Math.min(9.2, sp.scale * (isUpper ? 0.42 : 0.52))), wS = 0.86 + (hash % 4) * 0.11;
      const jersey = st.crowdColors[hash % st.crowdColors.length];
      ctx.fillStyle = isUpper ? shadeHex(jersey, 0.62) : shadeHex(jersey, 0.90);
      ctx.beginPath();
      ctx.moveTo(sp.x - s * wS, sp.y + s * 0.72);
      ctx.quadraticCurveTo(sp.x - s * wS, sp.y - s * 0.10, sp.x - s * 0.44, sp.y - s * 0.24);
      ctx.lineTo(sp.x + s * 0.44, sp.y - s * 0.24);
      ctx.quadraticCurveTo(sp.x + s * wS, sp.y - s * 0.10, sp.x + s * wS, sp.y + s * 0.72);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = isUpper ? '#7a6252' : hash % 3 === 0 ? '#d8b18e' : hash % 3 === 1 ? '#a87450' : '#6c442e';
      ctx.beginPath(); ctx.ellipse(sp.x, sp.y - s * 0.52, s * 0.34, s * 0.38, 0, 0, Math.PI * 2); ctx.fill();

      if (!isUpper && excite > 0.58 && hash % 9 === 0) {
        line(ctx, sp.x - s * 0.48, sp.y - s * 0.1, sp.x - s * 0.80, sp.y - s * 1.05, jersey, Math.max(1.2, s * 0.20));
        line(ctx, sp.x + s * 0.48, sp.y - s * 0.1, sp.x + s * 0.80, sp.y - s * 1.05, jersey, Math.max(1.2, s * 0.20));
        ctx.strokeStyle = hash % 2 === 0 ? '#e64232' : '#f7c544'; ctx.lineWidth = Math.max(1.7, s * 0.28);
        ctx.beginPath(); ctx.moveTo(sp.x - s * 0.88, sp.y - s * 1.04); ctx.quadraticCurveTo(sp.x, sp.y - s * 1.24, sp.x + s * 0.88, sp.y - s * 1.04); ctx.stroke();
      } else if (excite > 0.65 && hash % 19 === 2) {
        line(ctx, sp.x + s * 0.38, sp.y, sp.x + s * 0.52, sp.y - s * 2.2, '#efe9dc', 1.1);
        poly(ctx, [{ x: sp.x + s * 0.52, y: sp.y - s * 2.2 }, { x: sp.x + s * 1.9, y: sp.y - s * 1.8 }, { x: sp.x + s * 0.52, y: sp.y - s * 1.4 }], hash % 2 === 0 ? '#e63e2e' : '#f7c544');
      }
      if (excite > 0.44 && r !== 6 && hash === Math.floor((t * 9 + r * 5) % 37)) dot(ctx, sp.x, sp.y - s * 0.6, s * 0.68, 'rgba(255,252,232,0.92)');
    }
  }
}

function getStandQuad(side) {
  if (side === 'north') return [{ x: -18, y: -23, z: 16.2 }, { x: PITCH.w + 18, y: -23, z: 16.2 }, { x: PITCH.w + 13, y: -5.0, z: 1.4 }, { x: -13, y: -5.0, z: 1.4 }];
  if (side === 'east') return [{ x: PITCH.w + 22, y: -14, z: 15.2 }, { x: PITCH.w + 22, y: PITCH.h + 14, z: 15.2 }, { x: PITCH.w + 6.2, y: PITCH.h + 6, z: 1.35 }, { x: PITCH.w + 6.2, y: -6, z: 1.35 }];
  return [{ x: -22, y: PITCH.h + 14, z: 15.2 }, { x: -22, y: -14, z: 15.2 }, { x: -6.2, y: -6, z: 1.35 }, { x: -6.2, y: PITCH.h + 6, z: 1.35 }];
}

function lerpQuad(q, u, v) {
  const tx = q[0].x + (q[1].x - q[0].x) * u, ty = q[0].y + (q[1].y - q[0].y) * u, tz = q[0].z + (q[1].z - q[0].z) * u;
  const bx = q[3].x + (q[2].x - q[3].x) * u, by = q[3].y + (q[2].y - q[3].y) * u, bz = q[3].z + (q[2].z - q[3].z) * u;
  return { x: tx + (bx - tx) * v, y: ty + (by - ty) * v, z: tz + (bz - tz) * v };
}
