// Sleek TV broadcast top scoreboard, bold 10-second rule strip, minimal bottom
// broadcast bar (CURVE x3, LINE STAMINA, 4 formations, 11v11 pitch radar), & GOAL banner.

import { FORMATIONS } from '../data/tactics.js';
import { formatMatchClock } from '../sim/match-clock.js';
import { PITCH } from '../sim/ball-flight.js';

export function drawBroadcastHUD(ctx, match, width, height) {
  match.uiHitboxes = [];
  if (match.phase === 'fulltime') {
    drawTopVenuePill(ctx, match, width);
    return;
  }
  drawTopScoreboard(ctx, match, width);
  if (match.phase === 'play') {
    drawRuleStrip(ctx, width);
    drawBottomBar(ctx, match, width, height);
  } else if (match.phase === 'goal') {
    drawGoalLowerThird(ctx, match, width, height);
  }
}

function drawTopVenuePill(ctx, match, width) {
  ctx.save();
  const pw = 548;
  fillPill(ctx, (width - pw) * 0.5, 12, pw, 30, 15, 'rgba(14, 22, 36, 0.82)', 'rgba(248, 206, 94, 0.72)', 1.4);
  ctx.fillStyle = '#fff5d6';
  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`CHALKLINE XI · ${match.stadium.name} · ${match.stadium.subtitle}`, width * 0.5, 27.5);
  ctx.restore();
}

function drawTopScoreboard(ctx, match, width) {
  const clock = formatMatchClock(match.clockMinutes, match.stoppageMinutes);
  ctx.save();

  fillPill(ctx, 18, 12, 248, 42, 8, 'rgba(14, 16, 22, 0.78)', 'rgba(245, 198, 92, 0.42)');
  ctx.fillStyle = '#fff5dc';
  ctx.font = '900 17px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CHALKLINE XI', 30, 30);
  ctx.fillStyle = '#f2c15a';
  ctx.font = '700 10.5px "Trebuchet MS", sans-serif';
  ctx.fillText(`11v11 · ${match.stadium.name}`, 30, 46);

  const bx = (width - 468) * 0.5;
  fillPill(ctx, bx, 10, 468, 44, 9, 'rgba(15, 17, 24, 0.88)', 'rgba(245, 198, 92, 0.62)', 1.5);

  ctx.fillStyle = match.homeClub.primary;
  ctx.beginPath();
  ctx.roundRect(bx + 6, 16, 8, 32, 3);
  ctx.fill();
  ctx.fillStyle = '#fff7e6';
  ctx.font = '900 17px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(match.homeClub.short, bx + 22, 33);

  ctx.fillStyle = '#f8f1de';
  ctx.beginPath();
  ctx.roundRect(bx + 114, 16, 94, 32, 6);
  ctx.fill();
  ctx.fillStyle = '#181414';
  ctx.font = '900 22px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${match.scoreHome} – ${match.scoreAway}`, bx + 161, 33.5);

  ctx.fillStyle = '#fff7e6';
  ctx.font = '900 17px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(match.awayClub.short, bx + 324, 33);
  ctx.fillStyle = match.awayClub.primary;
  ctx.beginPath();
  ctx.roundRect(bx + 332, 16, 8, 32, 3);
  ctx.fill();

  fillPill(ctx, bx + 350, 16, 110, 32, 6, 'rgba(245, 190, 72, 0.16)', 'rgba(245, 190, 72, 0.58)');
  ctx.fillStyle = '#ffe394';
  ctx.font = '900 18px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(clock.main, bx + 405, 33.5);

  // Hide top-right [P] button when right touchline dock is open (avoids duplicate RESUME [P])
  if (match.phase !== 'dilemma' && match.phase !== 'tactics') {
    const rx = width - 178;
    fillPill(ctx, rx, 13, 160, 38, 8, 'rgba(15, 18, 25, 0.80)', 'rgba(245, 198, 92, 0.45)');
    ctx.fillStyle = '#f8f0dc';
    ctx.font = '800 12px "Trebuchet MS", sans-serif';
    ctx.fillText('[P] TACTICS & CUP', rx + 80, 33);
    match.uiHitboxes.push({ id: 'open-tactics', x: rx, y: 13, w: 160, h: 38 });
  }
  ctx.restore();
}

function drawRuleStrip(ctx, width) {
  ctx.save();
  fillPill(ctx, (width - 740) * 0.5, 60, 740, 26, 13, 'rgba(14, 16, 22, 0.72)', 'rgba(248, 206, 94, 0.45)');
  ctx.fillStyle = '#fff3cf';
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SHAPE THE TRIANGLE — ONE-TOUCH PASSES CHARGE RISING CURL · OVER-PRESSING BREAKS YOUR LINE', width * 0.5, 73.5);
  ctx.restore();
}

function drawBottomBar(ctx, match, width, height) {
  const by = height - 72;
  const bx = 16;
  const bw = width - 32;
  ctx.save();
  fillPill(ctx, bx, by, bw, 62, 10, 'rgba(14, 17, 24, 0.84)', 'rgba(245, 198, 92, 0.36)');

  const curvePct = Math.round(match.triangle.curveCharge || 0);
  drawMiniBar(ctx, bx + 16, by + 13, 162, `CURVE ×${Math.max(1, match.triangle.chainCount || 0)}`, `${curvePct}%`, curvePct / 100, '#f7c544');
  const stamPct = Math.round(match.lineStamina || 80);
  drawMiniBar(ctx, bx + 196, by + 13, 162, 'LINE STAMINA', `${stamPct}%`, stamPct / 100, stamPct < 42 ? '#ef4d42' : stamPct < 68 ? '#f5b841' : '#3ed684');

  FORMATIONS.forEach((f, idx) => {
    const px = bx + 378 + idx * 140;
    const py = by + 13;
    const active = idx === match.homeFormationIndex;
    fillPill(ctx, px, py, 132, 36, 7, active ? '#d93626' : 'rgba(255, 255, 255, 0.08)', active ? '#ffe294' : 'rgba(255, 255, 255, 0.18)', active ? 1.8 : 1);
    ctx.fillStyle = active ? '#ffffff' : '#d8deea';
    ctx.font = '800 11.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`[${f.key}] ${f.code}`, px + 66, py + 13);
    ctx.fillStyle = active ? '#ffe6a3' : '#96a5ba';
    ctx.font = '700 9.5px "Trebuchet MS", sans-serif';
    ctx.fillText(f.id.replace('-', ' ').toUpperCase(), px + 66, py + 27);
    match.uiHitboxes.push({ id: `form-${idx}`, x: px, y: py, w: 132, h: 36 });
  });

  ctx.fillStyle = '#c5cfde';
  ctx.font = '700 10.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD Move · SPACE Curl', bx + 940, by + 23);
  ctx.fillText('J Pass · K Press · Q Switch', bx + 940, by + 42);
  drawMiniRadar(ctx, match, bx + bw - 134, by + 8, 120, 46);
  ctx.restore();
}

function drawMiniBar(ctx, x, y, w, label, val, frac, color) {
  ctx.fillStyle = '#cfd7e6';
  ctx.font = '800 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 8);
  ctx.fillStyle = color;
  ctx.textAlign = 'right';
  ctx.fillText(val, x + w, y + 8);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.roundRect(x, y + 18, w, 13, 6);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y + 18, Math.max(8, w * Math.max(0, Math.min(1, frac))), 13, 6);
  ctx.fill();
}

function drawMiniRadar(ctx, match, x, y, w, h) {
  fillPill(ctx, x, y, w, h, 4, '#1b5732', 'rgba(255, 255, 255, 0.5)');
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y);
  ctx.lineTo(x + w * 0.5, y + h);
  ctx.stroke();
  for (const p of match.players) {
    ctx.fillStyle = p.team === 0 ? '#ff5542' : '#5897ff';
    ctx.beginPath();
    ctx.arc(x + (p.x / PITCH.w) * w, y + (p.y / PITCH.h) * h, p.id === match.controlledId ? 3.0 : 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff599';
  ctx.beginPath();
  ctx.arc(x + (match.ball.x / PITCH.w) * w, y + (match.ball.y / PITCH.h) * h, 2.7, 0, Math.PI * 2);
  ctx.fill();
}

function drawGoalLowerThird(ctx, match, width, height) {
  const gb = match.goalBanner || { clubShort: 'VALE', scorer: '#10 FENWICK', minute: 84, peakZ: 2.4, chain: 3 };
  const bw = 880;
  const bx = (width - bw) * 0.5;
  const by = height - 102;
  ctx.save();
  const bg = ctx.createLinearGradient(bx, by, bx + bw, by);
  bg.addColorStop(0, 'rgba(188, 34, 24, 0.95)');
  bg.addColorStop(0.26, 'rgba(16, 19, 28, 0.94)');
  bg.addColorStop(1, 'rgba(22, 26, 38, 0.92)');
  fillPill(ctx, bx, by, bw, 84, 12, bg, '#f8c84b', 2.4);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 35px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`GOAL!  ${gb.clubShort} ${match.scoreHome}–${match.scoreAway}`, bx + 26, by + 30);
  ctx.fillStyle = '#ffe594';
  ctx.font = '900 20px "Trebuchet MS", sans-serif';
  ctx.fillText(`${gb.scorer}  ${gb.minute}'  ·  ${gb.peakZ.toFixed(1)}m TOP-CORNER CURL  ·  ×${gb.chain} TRIANGLE`, bx + 26, by + 62);
  ctx.restore();
}

function fillPill(ctx, x, y, w, h, r, fill, stroke, lw = 1.2) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.stroke();
}
