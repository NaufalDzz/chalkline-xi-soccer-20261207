// Full-Time Matchday Debrief (90:00): Golden Cup Trophy Chalice, Scoreline,
// Match Grade Crest, high-impact KPI cards, and action buttons.

import { computeMatchGrade } from '../sim/match-clock.js';
import {
  drawPassTriangleMap,
  drawShotElevationChart,
  drawStaminaBurnChart,
} from './debrief-plots.js';

export function drawFullTimeDebrief(ctx, match, W, H) {
  match.uiHitboxes = [];

  ctx.fillStyle = 'rgba(17, 14, 13, 0.90)';
  ctx.fillRect(0, 0, W, H);

  const bx = 34;
  const by = 26;
  const bw = W - 68;
  const bh = H - 52;

  const panelGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
  panelGrad.addColorStop(0, '#241d19');
  panelGrad.addColorStop(1, '#191412');
  ctx.fillStyle = panelGrad;
  ctx.strokeStyle = '#e8c474';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 14);
  ctx.fill();
  ctx.stroke();

  const gradeInfo = computeMatchGrade(match);
  const homeWins = match.scoreHome >= match.scoreAway;

  // Illustrated golden Cup Trophy chalice right beside the headline scoreline!
  drawCupTrophy(ctx, bx + 58, by + 72);

  ctx.font = '800 13.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f5be48';
  ctx.fillText('FULL TIME · 90:00 · CHALKLINE CUP FINAL DEBRIEF', bx + 104, by + 30);

  ctx.font = '900 46px Georgia, serif';
  ctx.fillStyle = '#fff8e6';
  ctx.fillText(
    `${match.homeClub.short}  ${match.scoreHome} – ${match.scoreAway}  ${match.awayClub.short}`,
    bx + 104,
    by + 74,
  );

  ctx.font = '800 16px "Trebuchet MS", sans-serif';
  ctx.fillStyle = homeWins ? '#92fcb7' : '#ffb0a3';
  ctx.fillText(
    homeWins ? `CUP CHAMPIONS · ${gradeInfo.verdict}` : `FULL TIME · ${gradeInfo.verdict}`,
    bx + 104,
    by + 112,
  );

  drawGradeCrest(ctx, bx + bw - 104, by + 72, gradeInfo.grade);

  // 4 Big High-Contrast Editorial KPI Cards (24px numbers readable at 256x160!)
  const poss = Math.round(
    (match.stats.homePossessionSec /
      Math.max(1, match.stats.homePossessionSec + match.stats.awayPossessionSec)) *
      100,
  );
  const kpis = [
    { label: 'EXPECTED GOALS (xG)', val: `${match.stats.homeXG.toFixed(2)} – ${match.stats.awayXG.toFixed(2)}` },
    { label: 'CHALK TRIANGLES', val: `${match.triangle.completedTriangles} COMPLETED` },
    { label: 'POSSESSION', val: `${poss}% – ${100 - poss}%` },
    { label: 'PRESS TURNOVERS', val: `${match.stats.homeTurnovers} WON` },
  ];
  const kw = Math.floor((bw - 92) / 4);
  kpis.forEach((k, i) => {
    const kx = bx + 28 + i * (kw + 12);
    const ky = by + 136;
    ctx.fillStyle = '#2f2621';
    ctx.strokeStyle = 'rgba(244, 211, 140, 0.48)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(kx, ky, kw, 60, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = '800 11.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#dcd0ba';
    ctx.fillText(k.label, kx + 14, ky + 19);
    ctx.font = '900 24px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffe896';
    ctx.fillText(k.val, kx + 14, ky + 43);
  });

  // 3 Visual Telemetry Charts
  const cy = by + 214;
  const ch = bh - 296;
  const cw = Math.floor((bw - 80) / 3);
  drawPassTriangleMap(ctx, match, bx + 28, cy, cw, ch);
  drawShotElevationChart(ctx, match, bx + 40 + cw, cy, cw, ch);
  drawStaminaBurnChart(ctx, match, bx + 52 + cw * 2, cy, cw, ch);

  const btnY = by + bh - 62;
  drawActionButton(ctx, bx + 28, btnY, 224, 42, 'PLAY REMATCH [R]', '#d93829', '#ffe58f');
  match.uiHitboxes.push({ id: 'rematch', x: bx + 28, y: btnY, w: 224, h: 42 });

  drawActionButton(ctx, bx + 268, btnY, 240, 42, 'VIEW CUP BRACKET [P]', '#2c4239', '#e8c474');
  match.uiHitboxes.push({ id: 'open-tactics', x: bx + 268, y: btnY, w: 240, h: 42 });

  ctx.font = '800 13.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e0d3bc';
  ctx.fillText(
    `65' DECISION: ${match.activeDilemmaChoice ? match.activeDilemmaChoice.title : 'OVERLOAD HALF-SPACE'}`,
    bx + bw - 28,
    btnY + 21,
  );
}

function drawCupTrophy(ctx, cx, cy) {
  ctx.save();
  // Warm radial trophy glow
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 42);
  glow.addColorStop(0, 'rgba(255, 224, 114, 0.45)');
  glow.addColorStop(1, 'rgba(255, 224, 114, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fill();

  // Handles
  ctx.strokeStyle = '#ffdf6b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx - 18, cy - 12, 10, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 18, cy - 12, 10, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();

  // Chalice bowl
  const gold = ctx.createLinearGradient(cx - 18, cy - 28, cx + 18, cy + 10);
  gold.addColorStop(0, '#fff2b2');
  gold.addColorStop(0.5, '#f4bc42');
  gold.addColorStop(1, '#b87c18');
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(cx - 20, cy - 28);
  ctx.lineTo(cx + 20, cy - 28);
  ctx.quadraticCurveTo(cx + 18, cy + 4, cx, cy + 10);
  ctx.quadraticCurveTo(cx - 18, cy + 4, cx - 20, cy - 28);
  ctx.closePath();
  ctx.fill();

  // Stem & wooden-brass pedestal
  ctx.fillRect(cx - 5, cy + 10, 10, 14);
  ctx.fillStyle = '#e8b648';
  ctx.beginPath();
  ctx.roundRect(cx - 18, cy + 23, 36, 9, 3);
  ctx.fill();
  ctx.fillStyle = '#523421';
  ctx.fillRect(cx - 22, cy + 31, 44, 9);
  ctx.restore();
}

function drawGradeCrest(ctx, cx, cy, grade) {
  ctx.save();
  ctx.fillStyle = '#d93829';
  ctx.strokeStyle = '#ffe285';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.arc(cx, cy, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.font = '900 38px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff9e6';
  ctx.fillText(grade, cx, cy - 8);

  ctx.fillStyle = '#1b1614';
  ctx.strokeStyle = '#ffe285';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cx - 48, cy + 22, 96, 21, 10);
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe896';
  ctx.fillText('MATCH GRADE', cx, cy + 33);
  ctx.restore();
}

function drawActionButton(ctx, x, y, w, h, text, bg, border) {
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fill();
  ctx.stroke();
  ctx.font = '800 14.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fffaf0';
  ctx.fillText(text, x + w * 0.5, y + h * 0.5);
}
