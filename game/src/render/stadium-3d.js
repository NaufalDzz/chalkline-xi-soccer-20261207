// CHALKLINE XI V3 — Atmospheric stadium bowl: sky, cantilevered steel truss roof,
// under-roof light strips, floodlight towers, & volumetric god-rays.

import { PITCH } from '../sim/ball-flight.js';
import { projectPoint } from './camera-3d.js';
import { dot, line } from './draw-utils.js';
import { drawCrowdStands3D, drawFasciaBoards3D } from './crowd-stands-3d.js';

export function drawStadium3D(ctx, match, cam, w, h) {
  const st = match.stadium;
  drawSkyAndGlow(ctx, st, w, h);
  drawCantileverRoof(ctx, st, cam);
  drawCrowdStands3D(ctx, match, cam);
  drawFloodlightTowers(ctx, st, cam, w);
  drawVolumetricBeams(ctx, st, cam, h);
  if (match.phase === 'play') {
    for (const [x0, x1] of [[0, 210], [w, w - 210]]) {
      const vg = ctx.createLinearGradient(x0, 0, x1, 0);
      vg.addColorStop(0, 'rgba(10,12,22,0.52)'); vg.addColorStop(1, 'rgba(10,12,22,0)');
      ctx.fillStyle = vg; ctx.fillRect(Math.min(x0, x1), 70, 210, 260);
    }
  }
  drawFasciaBoards3D(ctx, match, cam);
}

function drawSkyAndGlow(ctx, st, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.50);
  sky.addColorStop(0, st.skyTop); sky.addColorStop(0.55, st.skyMid); sky.addColorStop(1, st.skyHorizon);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h * 0.55);

  const sx = w * st.sunX, sy = h * st.sunY;
  const rad = ctx.createRadialGradient(sx, sy, 10, sx, sy, 360);
  rad.addColorStop(0, st.sunGlow); rad.addColorStop(0.45, st.sunGlow.replace(/[\d.]+\)$/, '0.20)')); rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad; ctx.fillRect(0, 0, w, h * 0.58);

  if (st.weather === 'sunlit') {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = -3; i <= 3; i++) {
      const ang = Math.PI * 0.5 + i * 0.19;
      const g = ctx.createLinearGradient(sx, sy, sx + Math.cos(ang) * 520, sy + Math.sin(ang) * 520);
      g.addColorStop(0, 'rgba(255,248,206,0.24)'); g.addColorStop(1, 'rgba(255,244,180,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(ang - 0.05) * 560, sy + Math.sin(ang - 0.05) * 560);
      ctx.lineTo(sx + Math.cos(ang + 0.05) * 560, sy + Math.sin(ang + 0.05) * 560);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  ctx.fillStyle = st.turfEdge; ctx.fillRect(0, h * 0.44, w, h * 0.56);
}

function drawCantileverRoof(ctx, st, cam) {
  ctx.save();
  if (cam.forward.x <= 0.42) {
    const lO = projectPoint(-20, -28, 22.5, cam), mO = projectPoint(PITCH.w * 0.5, -28, 29, cam), rO = projectPoint(PITCH.w + 20, -28, 22.5, cam);
    const lI = projectPoint(-14, -13, 18.2, cam), mI = projectPoint(PITCH.w * 0.5, -13, 21.8, cam), rI = projectPoint(PITCH.w + 14, -13, 18.2, cam);
    const rg = ctx.createLinearGradient(0, mO.y - 30, 0, lI.y + 40);
    rg.addColorStop(0, st.archColor); rg.addColorStop(1, st.standBack);
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(lO.x - 160, lO.y + 18); ctx.quadraticCurveTo(mO.x, mO.y - 34, rO.x + 160, rO.y + 18);
    ctx.lineTo(rI.x + 140, rI.y + 52); ctx.lineTo(lI.x - 140, lI.y + 52); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = st.weather === 'sunlit' ? 'rgba(65,92,122,0.34)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.6;
    for (let i = 0; i <= 14; i++) {
      const f = i / 14, wx = -14 + f * (PITCH.w + 28), aZ = Math.sin(f * Math.PI) * 5.2;
      const pT = projectPoint(wx, -26, 22.5 + aZ, cam), pL = projectPoint(wx, -13, 18 + aZ * 0.5, cam), pB = projectPoint(wx, -22, 15.5, cam);
      ctx.beginPath(); ctx.moveTo(pT.x, pT.y); ctx.lineTo(pL.x, pL.y); ctx.lineTo(pB.x, pB.y); ctx.stroke();
    }
    ctx.strokeStyle = st.archHighlight; ctx.lineWidth = st.id === 'solaris' ? 5.5 : 3.2;
    ctx.beginPath(); ctx.moveTo(lO.x - 120, lO.y + 16); ctx.quadraticCurveTo(mO.x, mO.y - 36, rO.x + 120, rO.y + 16); ctx.stroke();

    ctx.strokeStyle = st.floodlightCore; ctx.globalAlpha = st.weather === 'sunlit' ? 0.32 : 0.72;
    ctx.lineWidth = 2; ctx.setLineDash([18, 12]);
    ctx.beginPath(); ctx.moveTo(lI.x - 60, lI.y + 4); ctx.quadraticCurveTo(mI.x, mI.y - 16, rI.x + 60, rI.y + 4); ctx.stroke();
    ctx.setLineDash([]);
  } else {
    const tL = projectPoint(PITCH.w + 26, -18, 22.5, cam), tR = projectPoint(PITCH.w + 26, PITCH.h + 18, 22.5, cam);
    const bR = projectPoint(PITCH.w + 18, PITCH.h + 16, 15.2, cam), bL = projectPoint(PITCH.w + 18, -16, 15.2, cam);
    if (tL.visible && tR.visible) {
      ctx.fillStyle = st.archColor;
      ctx.beginPath(); ctx.moveTo(tL.x - 60, tL.y - 40); ctx.lineTo(tR.x + 60, tR.y - 40);
      ctx.lineTo(bR.x + 40, bR.y + 8); ctx.lineTo(bL.x - 40, bL.y + 8); ctx.closePath(); ctx.fill();
      line(ctx, bL.x - 40, bL.y + 8, bR.x + 40, bR.y + 8, st.archHighlight, 3);
    }
  }
  ctx.restore();
}

function drawFloodlightTowers(ctx, st, cam, w) {
  for (const [tx, ty, tz] of [[-19,-24,30.5],[31,-26,29.5],[74,-26,29.5],[124,-24,30.5],[PITCH.w+25,10,26.5],[PITCH.w+25,58,26.5]]) {
    const base = projectPoint(tx, ty, 14, cam), top = projectPoint(tx, ty, tz, cam);
    if (!top.visible || top.x < -100 || top.x > w + 100 || top.y < -60) continue;
    line(ctx, base.x, base.y, top.x, top.y, st.archColor, 3.5);
    const bw = Math.max(18, Math.min(44, 3.2 * top.scale)), bh = Math.max(8, Math.min(18, 1.3 * top.scale));
    ctx.fillStyle = st.archColor; ctx.fillRect(top.x - bw * 0.56, top.y - bh * 0.62, bw * 1.12, bh * 1.24);
    ctx.fillStyle = st.floodlightCore; ctx.fillRect(top.x - bw * 0.46, top.y - bh * 0.42, bw * 0.92, bh * 0.80);
    const halo = ctx.createRadialGradient(top.x, top.y, 2, top.x, top.y, bw * 2.1);
    halo.addColorStop(0, st.floodlightCore); halo.addColorStop(0.32, st.floodlightColor); halo.addColorStop(1, 'rgba(0,0,0,0)');
    dot(ctx, top.x, top.y, bw * 2.1, halo);
  }
}

function drawVolumetricBeams(ctx, st, cam, h) {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (const [x, y, z, tx, ty] of [[-19,-24,30.5,22,34],[31,-26,29.5,48,42],[74,-26,29.5,84,36],[124,-24,30.5,96,30]]) {
    const src = projectPoint(x, y, z, cam), dst = projectPoint(tx, ty, 0, cam);
    if (!src.visible || src.y < -80) continue;
    const g = ctx.createLinearGradient(src.x, src.y, dst.x, dst.y);
    g.addColorStop(0, st.floodlightColor); g.addColorStop(0.55, st.floodlightColor.replace(/[\d.]+\)$/, '0.05)')); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(src.x - 14, src.y); ctx.lineTo(src.x + 14, src.y);
    ctx.lineTo(dst.x + 185, Math.min(h, dst.y + 90)); ctx.lineTo(dst.x - 185, Math.min(h, dst.y + 90));
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
