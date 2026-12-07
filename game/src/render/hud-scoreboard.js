// Top Broadcast Scoreboard + Match Clock, ONE 10-second physical rule ribbon,
// Goal Eruption Banner, and clean Bottom Editorial Tactical Dock (zero pitch clutter).

import { FORMATIONS } from '../data/tactics.js';
import { formatMatchClock } from '../sim/match-clock.js';

export function drawMatchHUD(ctx, match, W, H) {
  match.uiHitboxes = [];
  drawScoreboard(ctx, match, W);
  drawRuleRibbon(ctx, W);
  if (match.phase === 'goal' && match.goalBanner) drawGoalBanner(ctx, match, W);
  else if (match.bannerTimer > 0 && match.bannerText) drawStatusToast(ctx, match.bannerText, W);
  drawBottomDock(ctx, match, W, H);
}

function drawScoreboard(ctx, match, W) {
  const bw = 540;
  const bx = (W - bw) * 0.5;
  ctx.fillStyle = 'rgba(20, 17, 16, 0.95)';
  ctx.strokeStyle = 'rgba(244, 211, 140, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(bx, 6, bw, 40, 8);
  ctx.fill();
  ctx.stroke();

  drawClubCrest(ctx, bx + 24, 26, match.homeClub.primary, match.homeClub.secondary);
  ctx.font = '800 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8f0dc';
  ctx.fillText(match.homeClub.short, bx + 42, 26.5);

  ctx.fillStyle = '#f5ebd4';
  ctx.beginPath();
  ctx.roundRect(bx + 158, 10, 96, 32, 6);
  ctx.fill();
  ctx.font = '900 22px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1a1513';
  ctx.fillText(`${match.scoreHome}  –  ${match.scoreAway}`, bx + 206, 27);

  ctx.font = '800 16px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f8f0dc';
  ctx.fillText(match.awayClub.short, bx + 368, 26.5);
  drawClubCrest(ctx, bx + 386, 26, match.awayClub.primary, match.awayClub.secondary);

  const clk = formatMatchClock(match.clockMinutes, match.stoppageMinutes);
  ctx.fillStyle = '#2d2521';
  ctx.strokeStyle = 'rgba(245, 190, 72, 0.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(bx + 412, 11, 118, 30, 6);
  ctx.fill();
  ctx.stroke();
  ctx.font = '800 17px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe285';
  ctx.fillText(clk.extra ? `${clk.main} ${clk.extra}` : clk.main, bx + 471, 27);

  // Commanding editorial top-left game title + gold Cup Final tag
  ctx.font = '900 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff7e2';
  ctx.fillText('CHALKLINE XI', 22, 20);
  ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffdf6b';
  ctx.fillText('CUP FINAL · FLOODLIT 6V6', 23, 37);

  const btnX = W - 134;
  ctx.fillStyle = 'rgba(28, 23, 20, 0.92)';
  ctx.strokeStyle = 'rgba(244, 211, 140, 0.45)';
  ctx.beginPath();
  ctx.roundRect(btnX, 11, 112, 28, 6);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f6ebd4';
  ctx.fillText('[P] TACTICS & CUP', btnX + 56, 25.5);
  match.uiHitboxes.push({ id: 'open-tactics', x: btnX, y: 11, w: 112, h: 28 });
}

function drawClubCrest(ctx, cx, cy, c1, c2) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - 11);
  ctx.lineTo(cx + 10, cy - 7);
  ctx.lineTo(cx + 9, cy + 5);
  ctx.lineTo(cx, cy + 12);
  ctx.lineTo(cx - 9, cy + 5);
  ctx.lineTo(cx - 10, cy - 7);
  ctx.closePath();
  ctx.fillStyle = c1;
  ctx.fill();
  ctx.strokeStyle = c2;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawRuleRibbon(ctx, W) {
  const rw = 776;
  const rx = (W - rw) * 0.5;
  ctx.fillStyle = 'rgba(26, 20, 17, 0.94)';
  ctx.strokeStyle = 'rgba(245, 190, 72, 0.72)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(rx, 50, rw, 24, 12);
  ctx.fill();
  ctx.stroke();
  ctx.font = '800 12.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe896';
  ctx.fillText('SHAPE THE TRIANGLE — ONE-TOUCH PASSES CHARGE CURVE · OVER-PRESSING DRAINS THE LINE', W * 0.5, 62.5);
}

function drawGoalBanner(ctx, match, W) {
  const g = match.goalBanner;
  const bw = 650;
  const bx = (W - bw) * 0.5;
  const by = 162;
  const teamCol = g.team === 0 ? '#d93829' : '#1b3f82';

  ctx.save();
  ctx.fillStyle = 'rgba(18, 14, 13, 0.94)';
  ctx.strokeStyle = '#ffdf6b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, 78, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = teamCol;
  ctx.fillRect(bx + 3, by + 3, 14, 72);
  ctx.fillRect(bx + bw - 17, by + 3, 14, 72);

  ctx.font = '900 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe684';
  ctx.fillText(`GOAL!  ${g.clubShort}  ${match.scoreHome} – ${match.scoreAway}`, W * 0.5, by + 29);

  ctx.font = '800 14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fff5e0';
  ctx.fillText(
    `${g.scorer}  ·  ${g.peakZ.toFixed(1)}m TOP-CORNER ARC  ·  ${g.curlDeg}° CURL  ·  ×${Math.max(1, g.chain)} TRIANGLE`,
    W * 0.5,
    by + 58,
  );
  ctx.restore();
}

function drawStatusToast(ctx, text, W) {
  ctx.save();
  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(text).width + 32;
  ctx.fillStyle = 'rgba(20, 17, 15, 0.92)';
  ctx.strokeStyle = '#f5be48';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect((W - tw) * 0.5, 166, tw, 30, 15);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe585';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, W * 0.5, 181);
  ctx.restore();
}

function drawBottomDock(ctx, match, W, H) {
  const dy = H - 52;
  ctx.fillStyle = 'rgba(18, 15, 14, 0.96)';
  ctx.fillRect(0, dy, W, 52);
  ctx.strokeStyle = 'rgba(244, 211, 140, 0.38)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, dy);
  ctx.lineTo(W, dy);
  ctx.stroke();

  drawDockMeter(ctx, 22, dy + 10, 196, `CURVE CHARGE · ×${Math.max(1, match.triangle.chainCount)}`, `${Math.round(match.triangle.curveCharge)}%`, match.triangle.curveCharge / 100, '#f5be48');
  const stamCol = match.lineExposed ? '#e84838' : match.lineStamina < 62 ? '#f2b844' : '#5ad47d';
  drawDockMeter(ctx, 236, dy + 10, 206, match.lineExposed ? 'LINE STAMINA · GAP OPEN!' : 'TEAM LINE STAMINA', `${Math.round(match.lineStamina)}%`, match.lineStamina / 100, stamCol);

  let fx = 466;
  const pillW = 140;
  FORMATIONS.forEach((f, idx) => {
    const active = idx === match.homeFormationIndex;
    ctx.fillStyle = active ? '#d93829' : '#2a2320';
    ctx.strokeStyle = active ? '#ffe285' : 'rgba(246, 235, 212, 0.28)';
    ctx.lineWidth = active ? 2 : 1.2;
    ctx.beginPath();
    ctx.roundRect(fx, dy + 10, pillW, 32, 7);
    ctx.fill();
    ctx.stroke();
    ctx.font = '800 11.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = active ? '#fff8e6' : '#cfc2ac';
    ctx.fillText(`[${f.key}] ${f.label}`, fx + pillW * 0.5, dy + 26.5);
    match.uiHitboxes.push({ id: `form-${idx}`, x: fx, y: dy + 10, w: pillW, h: 32 });
    fx += pillW + 8;
  });

  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f2e6cf';
  ctx.fillText('WASD Move · SPACE/LMB Shoot · J/RMB Pass · K Press', W - 20, dy + 26.5);
}

function drawDockMeter(ctx, x, y, w, label, valText, frac, barColor) {
  const clamped = Math.max(0, Math.min(1, frac));
  ctx.font = '800 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#e7dac2';
  ctx.fillText(label, x, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = barColor;
  ctx.fillText(valText, x + w, y);
  ctx.fillStyle = '#2d2623';
  ctx.beginPath();
  ctx.roundRect(x, y + 17, w, 13, 6);
  ctx.fill();
  if (clamped > 0.01) {
    ctx.fillStyle = barColor;
    ctx.beginPath();
    ctx.roundRect(x, y + 17, Math.max(10, w * clamped), 13, 6);
    ctx.fill();
  }
}
