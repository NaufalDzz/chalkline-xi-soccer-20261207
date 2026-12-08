// Sleek bottom-37% editorial TV broadcast Full-Time summary strip leaving the top 63%
// 100% open for the Sunlit Solaris Bowl Championship Trophy Lift!

import { computeMatchGrade } from '../sim/match-clock.js';
import { PITCH } from '../sim/ball-flight.js';

export function drawFullTimeStrip(ctx, match, width, height) {
  const sy = 504;
  const sh = height - sy - 12;
  const sx = 16;
  const sw = width - 32;
  const grade = computeMatchGrade(match);

  ctx.save();
  const bg = ctx.createLinearGradient(sx, sy, sx, sy + sh);
  bg.addColorStop(0, 'rgba(15, 22, 36, 0.94)');
  bg.addColorStop(1, 'rgba(11, 16, 26, 0.97)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, 14);
  ctx.fill();
  ctx.strokeStyle = '#f5c449';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = '#f8c84b';
  ctx.font = '900 12.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('FULL TIME · 90:00 · SOLARIS BOWL · CUP FINAL', sx + 20, sy + 12);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px "Trebuchet MS", sans-serif';
  ctx.fillText(`VALE ${match.scoreHome} – ${match.scoreAway} HARBOR`, sx + 20, sy + 30);
  ctx.fillStyle = '#ffe182';
  ctx.font = '900 16px "Trebuchet MS", sans-serif';
  ctx.fillText('CHAMPIONS', sx + 332, sy + 41);

  const poss = Math.round((match.stats.homePossessionSec / Math.max(1, match.stats.homePossessionSec + match.stats.awayPossessionSec)) * 100);
  drawStatPill(ctx, sx + 468, sy + 14, 182, 'EXPECTED GOALS', `${match.stats.homeXG.toFixed(2)} – ${match.stats.awayXG.toFixed(2)}`, '#ffe28c');
  drawStatPill(ctx, sx + 662, sy + 14, 174, 'CHALK TRIANGLES', `${match.triangle.completedTriangles} COMPLETED`, '#7cf2b4');
  drawStatPill(ctx, sx + 848, sy + 14, 154, 'POSSESSION', `${poss}% – ${100 - poss}%`, '#92cbff');

  ctx.fillStyle = '#d93626';
  ctx.beginPath();
  ctx.roundRect(sx + 1016, sy + 14, 56, 52, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffe082';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 25px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(grade.grade, sx + 1044, sy + 41);

  drawActionBtn(ctx, match, 'rematch', sx + 1086, sy + 14, 146, 24, 'REMATCH [R]', '#d93626');
  drawActionBtn(ctx, match, 'open-tactics', sx + 1086, sy + 42, 146, 24, 'CUP & TACTICS [P]', '#234c8f');

  const bodyY = sy + 76;
  const bodyH = sh - 88;
  drawMiniTriangleMap(ctx, match, sx + 18, bodyY, 376, bodyH);
  drawMiniShotArcChart(ctx, match, sx + 412, bodyY, 404, bodyH);
  drawCupPathStrip(ctx, match, sx + 834, bodyY, 396, bodyH);
  ctx.restore();
}

function drawStatPill(ctx, x, y, w, label, val, color) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 52, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#b4c2d6';
  ctx.font = '800 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(label, x + 12, y + 7);
  ctx.fillStyle = color;
  ctx.font = '900 21px "Trebuchet MS", sans-serif';
  ctx.fillText(val, x + 12, y + 23);
}

function drawActionBtn(ctx, match, id, x, y, w, h, label, bg) {
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w * 0.5, y + h * 0.5 + 0.5);
  match.uiHitboxes.push({ id, x, y, w, h });
}

function drawMiniTriangleMap(ctx, match, x, y, w, h) {
  drawSubCard(ctx, x, y, w, h, 'PASS-TRIANGLE NETWORK MAP');
  const px = x + 14;
  const py = y + 32;
  const pw = w - 28;
  const ph = h - 42;
  ctx.fillStyle = '#24683a';
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px + pw * 0.5, py);
  ctx.lineTo(px + pw * 0.5, py + ph);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(px + pw * 0.5, py + ph * 0.5, ph * 0.16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(px, py + ph * 0.24, pw * 0.15, ph * 0.52);
  ctx.strokeRect(px + pw * 0.85, py + ph * 0.24, pw * 0.15, ph * 0.52);

  for (const lk of (match.triangle.links || []).slice(-16)) {
    const ax = px + (lk.ax / PITCH.w) * pw;
    const ay = py + (lk.ay / PITCH.h) * ph;
    const bx = px + (lk.bx / PITCH.w) * pw;
    const by = py + (lk.by / PITCH.h) * ph;
    ctx.strokeStyle = lk.oneTouch ? '#ffe078' : 'rgba(255,255,255,0.55)';
    ctx.lineWidth = lk.oneTouch ? 2.6 : 1.5;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.fillStyle = '#e04231';
    ctx.beginPath();
    ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff8e0';
    ctx.stroke();
  }
}

function drawMiniShotArcChart(ctx, match, x, y, w, h) {
  drawSubCard(ctx, x, y, w, h, 'SHOT-ELEVATION & CURL ARC PROFILE');
  const px = x + 20;
  const py = y + 34;
  const pw = w - 36;
  const ph = h - 46;

  ctx.strokeStyle = 'rgba(255, 224, 120, 0.60)';
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(px, py + 12);
  ctx.lineTo(px + pw, py + 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffe082';
  ctx.font = '800 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CROSSBAR 2.75m', px + 4, py);

  ctx.strokeStyle = 'rgba(255,255,255,0.34)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(px, py + ph);
  ctx.lineTo(px + pw, py + ph);
  ctx.stroke();
  ctx.fillStyle = '#9bb0c9';
  ctx.font = '800 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('0m', px + pw - 2, py + ph - 12);
  ctx.fillText('2.75m', px + pw - 2, py);

  (match.shotLog || []).filter((s) => s.team === 0).slice(-5).forEach((s, idx) => {
    const peakNorm = Math.min(0.95, (s.peakZ || 2.1) / 2.75);
    const peakY = py + ph - peakNorm * (ph - 12);
    ctx.strokeStyle = s.goal ? '#ffd857' : 'rgba(146, 203, 255, 0.72)';
    ctx.lineWidth = s.goal ? 3.5 : 2.0;
    ctx.beginPath();
    ctx.moveTo(px + 10 + idx * 14, py + ph);
    ctx.quadraticCurveTo(px + pw * 0.56, peakY - 12, px + pw - 8, py + ph - peakNorm * (ph - 22));
    ctx.stroke();
    if (s.goal) {
      ctx.fillStyle = '#fff5bd';
      ctx.beginPath();
      ctx.arc(px + pw - 8, py + ph - peakNorm * (ph - 22), 5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawCupPathStrip(ctx, match, x, y, w, h) {
  drawSubCard(ctx, x, y, w, h, '16-CLUB CONTINENTAL CUP PATH');
  const path = match.cup.r16Path || [];
  const stepW = (w - 46) / Math.max(1, path.length);
  const cy = y + h * 0.57;

  path.forEach((stage, i) => {
    const sx = x + 16 + i * (stepW + 6);
    const isFinal = i === path.length - 1;
    ctx.fillStyle = isFinal ? 'rgba(245, 196, 73, 0.24)' : 'rgba(255, 255, 255, 0.09)';
    ctx.beginPath();
    ctx.roundRect(sx, cy - 36, stepW, 80, 9);
    ctx.fill();
    ctx.strokeStyle = isFinal ? '#f8c84b' : 'rgba(138, 224, 174, 0.6)';
    ctx.lineWidth = isFinal ? 2.2 : 1.3;
    ctx.stroke();

    ctx.fillStyle = isFinal ? '#ffe07d' : '#93e8b9';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stage.stage, sx + stepW * 0.5, cy - 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 14.5px "Trebuchet MS", sans-serif';
    ctx.fillText(`vs ${stage.opp}`, sx + stepW * 0.5, cy + 1);
    ctx.fillStyle = isFinal ? '#ffd966' : '#e2ecfa';
    ctx.font = '900 18px "Trebuchet MS", sans-serif';
    ctx.fillText(stage.score, sx + stepW * 0.5, cy + 24);
  });
}

function drawSubCard(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#d4e0f0';
  ctx.font = '900 12.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(title, x + 12, y + 9);
}
