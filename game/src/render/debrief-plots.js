// Post-match visual telemetry plots for Full-Time Debrief:
// Bold thumbnail-legible Pass-Triangle Map, Shot Elevation Profile, and Stamina Burn Curve.

import { PITCH } from '../sim/ball-flight.js';

export function drawPassTriangleMap(ctx, match, x, y, w, h) {
  drawChartFrame(ctx, x, y, w, h, 'PASS-TRIANGLE NETWORK MAP');
  const px = x + 16;
  const py = y + 46;
  const pw = w - 32;
  const ph = h - 78;

  ctx.fillStyle = '#256135';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = 'rgba(248, 242, 224, 0.78)';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(px, py, pw, ph);
  ctx.beginPath();
  ctx.moveTo(px + pw * 0.5, py);
  ctx.lineTo(px + pw * 0.5, py + ph);
  ctx.stroke();

  for (const lk of match.triangle.links || []) {
    ctx.strokeStyle = lk.oneTouch ? '#ffe478' : 'rgba(245, 238, 218, 0.5)';
    ctx.lineWidth = lk.oneTouch ? 4.2 : 2.0;
    ctx.beginPath();
    ctx.moveTo(px + (lk.ax / PITCH.w) * pw, py + (lk.ay / PITCH.h) * ph);
    ctx.lineTo(px + (lk.bx / PITCH.w) * pw, py + (lk.by / PITCH.h) * ph);
    ctx.stroke();
  }

  const nodes = [
    { num: 4, x: 0.28, y: 0.48 },
    { num: 6, x: 0.48, y: 0.26 },
    { num: 7, x: 0.56, y: 0.78 },
    { num: 10, x: 0.68, y: 0.46 },
    { num: 9, x: 0.84, y: 0.42 },
  ];
  for (const n of nodes) {
    const nx = px + n.x * pw;
    const ny = py + n.y * ph;
    ctx.fillStyle = '#d93829';
    ctx.strokeStyle = '#fff8e6';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(nx, ny, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '900 12.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fffaf0';
    ctx.fillText(String(n.num), nx, ny + 0.5);
  }
  ctx.font = '800 11.5px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#dfd2bc';
  ctx.textAlign = 'left';
  ctx.fillText('Gold edges = ×2/×3 One-Touch Triangles', px, y + h - 16);
}

export function drawShotElevationChart(ctx, match, x, y, w, h) {
  drawChartFrame(ctx, x, y, w, h, 'SHOT ELEVATION & CURL ARC PROFILE');
  const gx = x + 48;
  const gy = y + 52;
  const gw = w - 68;
  const gh = h - 92;
  const barY = gy + gh * 0.14;

  // Goal-mouth side-profile post + net shading
  ctx.fillStyle = 'rgba(246, 238, 220, 0.14)';
  ctx.fillRect(gx + gw - 18, barY, 18, gy + gh - barY);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(gx + gw - 18, gy + gh);
  ctx.lineTo(gx + gw - 18, barY);
  ctx.lineTo(gx + gw, barY);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 228, 136, 0.65)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(gx, barY);
  ctx.lineTo(gx + gw - 18, barY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(246, 235, 212, 0.72)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(gx, gy);
  ctx.lineTo(gx, gy + gh);
  ctx.lineTo(gx + gw, gy + gh);
  ctx.stroke();

  const shots = match.shotLog.slice(-6);
  shots.forEach((s, idx) => {
    const startX = gx + 12 + idx * 14;
    const endX = gx + gw - 18;
    const peakY = gy + gh - (Math.min(2.75, s.peakZ) / 3.0) * gh;
    ctx.strokeStyle = s.goal ? '#ffe478' : s.team === 0 ? '#f0825a' : '#76adff';
    ctx.lineWidth = s.goal ? 4.4 : 2.2;
    ctx.beginPath();
    ctx.moveTo(startX, gy + gh);
    ctx.quadraticCurveTo((startX + endX) * 0.52, peakY - 16, endX, peakY + 10);
    ctx.stroke();

    ctx.fillStyle = s.goal ? '#ffe478' : '#d2c6b2';
    ctx.beginPath();
    ctx.arc(endX, peakY + 10, s.goal ? 7.2 : 4.6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe896';
  ctx.textAlign = 'left';
  ctx.fillText('2.7m', x + 9, barY + 4);
  ctx.font = '800 11px "Trebuchet MS", sans-serif';
  ctx.fillText('CROSSBAR', gx + 6, barY - 10);

  // Peak 2.4m goal badge beside highest golden goal dot on goal line
  const peakGoalY = gy + gh - (2.4 / 3.0) * gh + 10;
  ctx.fillStyle = 'rgba(24, 19, 16, 0.9)';
  ctx.strokeStyle = '#ffe478';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(gx + gw - 104, peakGoalY - 24, 82, 20, 10);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe896';
  ctx.fillText('2.4m GOAL', gx + gw - 63, peakGoalY - 13.5);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#dcd0ba';
  ctx.fillText('0.0m', x + 9, gy + gh);
  ctx.fillText('Gold = Goals · Peak 2.4m / 34° Curl', gx, y + h - 16);
}

export function drawStaminaBurnChart(ctx, match, x, y, w, h) {
  drawChartFrame(ctx, x, y, w, h, "TEAM LINE STAMINA BURN (0'–90')");
  const gx = x + 48;
  const gy = y + 52;
  const gw = w - 66;
  const gh = h - 92;

  const dangerY = gy + gh * (1 - 0.42);
  ctx.fillStyle = 'rgba(217, 56, 41, 0.22)';
  ctx.fillRect(gx, dangerY, gw, gy + gh - dangerY);

  ctx.strokeStyle = 'rgba(246, 235, 212, 0.72)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(gx, gy);
  ctx.lineTo(gx, gy + gh);
  ctx.lineTo(gx + gw, gy + gh);
  ctx.stroke();

  const hist = match.staminaHistory.length > 2 ? match.staminaHistory : [
    { min: 0, home: 100, away: 100 },
    { min: 45, home: 76, away: 71 },
    { min: 90, home: 58, away: 44 },
  ];

  plotLine(ctx, hist, gx, gy, gw, gh, 'home', '#72f295', 4.2);
  plotLine(ctx, hist, gx, gy, gw, gh, 'away', '#74b0ff', 3.4);

  const m65 = gx + (65 / 90) * gw;
  ctx.strokeStyle = '#ffe478';
  ctx.lineWidth = 2.0;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(m65, gy);
  ctx.lineTo(m65, gy + gh);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe896';
  ctx.textAlign = 'center';
  ctx.fillText("65' CALL", m65, gy - 9);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#dcd0ba';
  ctx.fillText('100%', x + 7, gy + 5);
  ctx.fillStyle = '#ff9d8f';
  ctx.fillText('42%', x + 12, dangerY + 5);

  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#72f295';
  ctx.fillText('VALE', gx, y + h - 16);
  ctx.fillStyle = '#74b0ff';
  ctx.fillText('HARBOR', gx + 54, y + h - 16);
  ctx.fillStyle = '#ffa394';
  ctx.fillText('<42% GAP ZONE', gx + 126, y + h - 16);
}

function plotLine(ctx, hist, gx, gy, gw, gh, key, color, lw) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  hist.forEach((pt, i) => {
    const px = gx + (pt.min / 90) * gw;
    const py = gy + gh * (1 - pt[key] / 100);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();
}

function drawChartFrame(ctx, x, y, w, h, title) {
  ctx.fillStyle = '#201a17';
  ctx.strokeStyle = 'rgba(244, 211, 140, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe896';
  ctx.fillText(title, x + 16, y + 23);
}
