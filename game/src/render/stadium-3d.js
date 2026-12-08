// 3D perspective broadcast stadium backdrop: atmospheric sky, sweeping roof arches,
// floodlight stanchion towers, NW & NE corner jumbo-screen pylons, and light beams.

import { PITCH } from '../sim/ball-flight.js';
import { projectPoint } from './camera-3d.js';
import { drawCrowdStands3D, drawFasciaBoards3D } from './crowd-stands-3d.js';

export function drawStadium3D(ctx, match, cam, width, height) {
  const st = match.stadium;
  drawSkyAndSun(ctx, st, width, height);
  drawRoofAndTowers(ctx, st, cam, width);
  drawCrowdStands3D(ctx, match, cam);
  drawCornerPylon(ctx, match, cam, 'east');
  drawCornerPylon(ctx, match, cam, 'west');
  drawFloodlightBeams(ctx, st, cam, height);
  drawFasciaBoards3D(ctx, match, cam);
}

function drawSkyAndSun(ctx, st, width, height) {
  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.56);
  sky.addColorStop(0, st.skyTop);
  sky.addColorStop(0.55, st.skyMid);
  sky.addColorStop(1, st.skyHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const sx = width * st.sunX;
  const sy = height * st.sunY;
  const rad = ctx.createRadialGradient(sx, sy, 8, sx, sy, 320);
  rad.addColorStop(0, st.sunGlow);
  rad.addColorStop(0.5, st.sunGlow.replace(/[\d.]+\)$/, '0.18)'));
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, width, height * 0.65);

  ctx.fillStyle = st.turfEdge;
  ctx.fillRect(0, height * 0.52, width, height * 0.48);
}

function drawRoofAndTowers(ctx, st, cam, width) {
  const lookingEast = cam.forward.x > 0.42;
  ctx.save();
  if (!lookingEast) {
    const lR = projectPoint(-14, -24, 24, cam);
    const mR = projectPoint(PITCH.w * 0.5, -24, 34, cam);
    const rR = projectPoint(PITCH.w + 14, -24, 24, cam);
    ctx.beginPath();
    ctx.moveTo(lR.x - 140, lR.y + 38);
    ctx.quadraticCurveTo(mR.x, mR.y - 36, rR.x + 140, rR.y + 38);
    ctx.lineTo(rR.x + 160, rR.y + 92);
    ctx.lineTo(lR.x - 160, lR.y + 92);
    ctx.closePath();
    ctx.fillStyle = st.archColor;
    ctx.fill();

    ctx.strokeStyle = st.archHighlight;
    ctx.lineWidth = st.id === 'solaris' ? 6.5 : 3.5;
    ctx.beginPath();
    ctx.moveTo(lR.x - 100, lR.y + 28);
    ctx.quadraticCurveTo(mR.x, mR.y - 46, rR.x + 100, rR.y + 28);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 10; i++) {
      const wx = -10 + (i / 10) * (PITCH.w + 20);
      const pT = projectPoint(wx, -24, 25 + Math.sin((i / 10) * Math.PI) * 7, cam);
      const pB = projectPoint(wx, -10, 14, cam);
      ctx.beginPath();
      ctx.moveTo(pT.x, pT.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();
    }
  }

  for (const [tx, ty, tz] of [[-18, -20, 33], [33, -23, 32], [72, -23, 32], [123, -20, 33]]) {
    const base = projectPoint(tx, ty, 12, cam);
    const top = projectPoint(tx, ty, tz, cam);
    if (!top.visible || top.x < -120 || top.x > width + 120) continue;
    ctx.strokeStyle = st.archColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(top.x, top.y);
    ctx.stroke();
    const bw = Math.max(18, 3.5 * top.scale);
    const bh = Math.max(8, 1.35 * top.scale);
    ctx.fillStyle = st.archColor;
    ctx.fillRect(top.x - bw * 0.55, top.y - bh * 0.6, bw * 1.1, bh * 1.2);
    ctx.fillStyle = st.floodlightCore;
    ctx.fillRect(top.x - bw * 0.46, top.y - bh * 0.4, bw * 0.92, bh * 0.78);
    const halo = ctx.createRadialGradient(top.x, top.y, 2, top.x, top.y, bw * 1.85);
    halo.addColorStop(0, st.floodlightCore);
    halo.addColorStop(0.35, st.floodlightColor);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(top.x, top.y, bw * 1.85, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCornerPylon(ctx, match, cam, side) {
  const isE = side === 'east';
  const xA = isE ? PITCH.w + 10 : -22;
  const xB = isE ? PITCH.w + 22 : -10;
  const yA = isE ? -21 : -13;
  const yB = isE ? -13 : -21;
  const q = [
    projectPoint(xA, yA, 16.5, cam), projectPoint(xB, yB, 16.0, cam),
    projectPoint(xB, yB, 1.4, cam), projectPoint(xA, yA, 1.4, cam),
  ];
  if (q.some((p) => !p.visible)) return;

  ctx.save();
  ctx.fillStyle = match.stadium.standBack;
  ctx.beginPath();
  q.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fill();

  const sXA = xA + (xB - xA) * 0.14;
  const sXB = xA + (xB - xA) * 0.86;
  const sYA = yA + (yB - yA) * 0.14;
  const sYB = yA + (yB - yA) * 0.86;
  const scr = [
    projectPoint(sXA, sYA, 14.8, cam), projectPoint(sXB, sYB, 14.5, cam),
    projectPoint(sXB, sYB, 7.2, cam), projectPoint(sXA, sYA, 7.4, cam),
  ];
  const ledBg = ctx.createLinearGradient(scr[0].x, scr[0].y, scr[3].x, scr[3].y);
  ledBg.addColorStop(0, match.phase === 'goal' ? '#4a1212' : '#121d33');
  ledBg.addColorStop(1, '#0a101c');
  ctx.fillStyle = ledBg;
  ctx.beginPath();
  scr.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = match.phase === 'goal' ? '#ffd859' : 'rgba(248, 204, 96, 0.78)';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  const scrW = Math.hypot(scr[1].x - scr[0].x, scr[1].y - scr[0].y);
  const midTop = projectPoint((sXA + sXB) * 0.5, (sYA + sYB) * 0.5, 12.2, cam);
  const midBot = projectPoint((sXA + sXB) * 0.5, (sYA + sYB) * 0.5, 9.4, cam);
  if (midTop.x > 36 && midTop.x < 1244 && scrW > 46) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (match.phase === 'goal' && isE) {
      ctx.fillStyle = '#ffd95e';
      ctx.font = `900 ${Math.min(26, Math.max(12, Math.round(scrW * 0.19)))}px "Trebuchet MS", sans-serif`;
      ctx.fillText('GOAL!', midTop.x, midTop.y);
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.min(18, Math.max(10, Math.round(scrW * 0.13)))}px "Trebuchet MS", sans-serif`;
      ctx.fillText(`${match.homeClub.short} ${match.scoreHome}–${match.scoreAway}`, midBot.x, midBot.y);
    } else {
      const fSize = Math.min(11, Math.max(8, Math.floor(scrW * 0.125)));
      ctx.fillStyle = '#ffe594';
      ctx.font = `900 ${fSize}px "Trebuchet MS", sans-serif`;
      ctx.fillText(isE ? `${match.homeClub.short} ${match.scoreHome}–${match.scoreAway}` : 'CUP FINAL', midTop.x, midTop.y);
      ctx.fillStyle = '#b9d4f5';
      ctx.font = `800 ${Math.max(7.5, fSize - 1.5)}px "Trebuchet MS", sans-serif`;
      ctx.fillText(isE ? `${Math.floor(match.clockMinutes)}' LIVE` : 'STADIUM VALE', midBot.x, midBot.y);
    }
  }
  ctx.restore();
}

function drawFloodlightBeams(ctx, st, cam, height) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const [x, y, z, tx, ty] of [[-18, -20, 33, 24, 34], [33, -23, 32, 48, 44], [72, -23, 32, 82, 38], [123, -20, 33, 94, 30]]) {
    const src = projectPoint(x, y, z, cam);
    const dst = projectPoint(tx, ty, 0, cam);
    if (!src.visible) continue;
    const grad = ctx.createLinearGradient(src.x, src.y, dst.x, dst.y);
    grad.addColorStop(0, st.floodlightColor);
    grad.addColorStop(0.65, st.floodlightColor.replace(/[\d.]+\)$/, '0.06)'));
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(src.x - 16, src.y);
    ctx.lineTo(src.x + 16, src.y);
    ctx.lineTo(dst.x + 170, Math.min(height, dst.y + 80));
    ctx.lineTo(dst.x - 170, Math.min(height, dst.y + 80));
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
