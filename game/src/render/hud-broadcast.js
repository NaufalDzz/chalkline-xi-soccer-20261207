// CHALKLINE XI V3 — Translucent TV broadcast HUD: scorebug, lower strip, & GOAL third.

import { FORMATIONS } from '../data/tactics.js';
import { formatMatchClock } from '../sim/match-clock.js';
import { PITCH } from '../sim/ball-flight.js';
import { box, dot, txt } from './draw-utils.js';

export function drawBroadcastHUD(ctx, match, w, h) {
  match.uiHitboxes = [];
  if (match.phase === 'fulltime') {
    box(ctx, (w - 530) * 0.5, 12, 530, 28, 14, 'rgba(12,18,30,0.78)', 'rgba(248,206,94,0.72)', 1.4);
    txt(ctx, `CHALKLINE XI  ·  ${match.stadium.name}  ·  ${match.stadium.subtitle}`, w * 0.5, 26.5, 12.5, '#fff5d6', 'center');
    return;
  }
  drawTopScorebug(ctx, match, w);
  if (match.phase === 'play') drawBottomStrip(ctx, match, w, h);
  else if (match.phase === 'goal') drawGoalThird(ctx, match, w, h);
}

function drawTopScorebug(ctx, match, w) {
  const clk = formatMatchClock(match.clockMinutes, match.stoppageMinutes, match.inExtraTime), bx = 16, by = 12;
  box(ctx, bx, by, 418, 38, 8, 'rgba(12,15,22,0.84)', 'rgba(248,204,96,0.58)', 1.4);
  box(ctx, bx + 5, by + 5, 6, 28, 3, match.homeClub.primary);
  txt(ctx, match.homeClub.short, bx + 18, by + 20, 15.5, '#fff8e8');
  box(ctx, bx + 76, by + 5, 70, 28, 5, '#f8f2e0');
  txt(ctx, `${match.scoreHome}–${match.scoreAway}`, bx + 111, by + 20, 19, '#14151a', 'center');
  txt(ctx, match.awayClub.short, bx + 154, by + 20, 15.5, '#fff8e8');
  box(ctx, bx + 224, by + 5, 6, 28, 3, match.awayClub.primary);
  box(ctx, bx + 238, by + 5, 72, 28, 5, 'rgba(245,190,72,0.18)', 'rgba(245,190,72,0.55)', 1.1);
  txt(ctx, clk.main, bx + 274, by + 20, 15, '#ffe494', 'center');
  txt(ctx, match.inExtraTime ? 'EXTRA TIME' : 'CUP FINAL', bx + 362, by + 20, 11, '#c8d6ea', 'center', 'middle', 800);
  if (match.phase !== 'dilemma' && match.phase !== 'tactics') {
    const rx = w - 172;
    box(ctx, rx, 12, 156, 36, 8, 'rgba(12,15,22,0.78)', 'rgba(245,198,92,0.45)', 1.2);
    txt(ctx, '[P] TACTICS & CUP', rx + 78, 30.5, 11.5, '#f8f0dc', 'center', 'middle', 800);
    match.uiHitboxes.push({ id: 'open-tactics', x: rx, y: 12, w: 156, h: 36 });
  }
}

function drawBottomStrip(ctx, match, w, h) {
  const bh = 46, by = h - bh - 10, bx = 16, bw = w - 32;
  box(ctx, bx, by, bw, bh, 9, 'rgba(11,15,22,0.78)', 'rgba(245,198,92,0.38)', 1.2);
  const cP = Math.round(match.triangle.curveCharge || 0), sP = Math.round(match.lineStamina || 80);
  slimBar(ctx, bx + 14, by + 9, 152, `CURVE ×${Math.max(1, match.triangle.chainCount || 0)}`, `${cP}%`, cP / 100, '#f7c544');
  slimBar(ctx, bx + 182, by + 9, 152, 'LINE STAMINA', `${sP}%`, sP / 100, sP < 42 ? '#ef4d42' : sP < 68 ? '#f5b841' : '#3ed684');

  FORMATIONS.slice(0, 4).forEach((f, i) => {
    const px = bx + 354 + i * 124, py = by + 7, act = i === match.homeFormationIndex;
    box(ctx, px, py, 118, 32, 6, act ? '#d93626' : 'rgba(255,255,255,0.07)', act ? '#ffe294' : 'rgba(255,255,255,0.16)', act ? 1.6 : 1);
    txt(ctx, `[${f.key}] ${f.code}`, px + 59, py + 11, 11, act ? '#ffffff' : '#d8deea', 'center');
    txt(ctx, f.label, px + 59, py + 23.5, 8.8, act ? '#ffe6a3' : '#96a5ba', 'center', 'middle', 800);
    match.uiHitboxes.push({ id: `form-${i}`, x: px, y: py, w: 118, h: 32 });
  });

  txt(ctx, 'WASD Move · SPACE Curl · J Pass', bx + 862, by + 16, 10.5, '#c8d3e4', 'left', 'middle', 700);
  txt(ctx, 'K Press · Q Switch · [1–8] Shape', bx + 862, by + 31, 10.5, '#c8d3e4', 'left', 'middle', 700);
  const rx = bx + bw - 118, ry = by + 5;
  box(ctx, rx, ry, 108, 36, 4, 'rgba(22,78,44,0.88)', 'rgba(255,255,255,0.48)', 1);
  ctx.beginPath(); ctx.moveTo(rx + 54, ry); ctx.lineTo(rx + 54, ry + 36); ctx.stroke();
  for (const p of match.players) dot(ctx, rx + (p.x / PITCH.w) * 108, ry + (p.y / PITCH.h) * 36, p.id === match.controlledId ? 2.8 : 1.9, p.team === 0 ? '#ff5542' : '#5897ff');
  dot(ctx, rx + (match.ball.x / PITCH.w) * 108, ry + (match.ball.y / PITCH.h) * 36, 2.5, '#fff599');
}

function slimBar(ctx, x, y, w, lbl, val, f, col) {
  txt(ctx, lbl, x, y, 10.5, '#d4dceb', 'left', 'top', 800);
  txt(ctx, val, x + w, y, 10.5, col, 'right', 'top', 800);
  box(ctx, x, y + 16, w, 10, 5, 'rgba(255,255,255,0.14)');
  box(ctx, x, y + 16, Math.max(8, w * Math.max(0, Math.min(1, f))), 10, 5, col);
}

function drawGoalThird(ctx, match, w, h) {
  const gb = match.goalBanner || { clubShort: 'VALE', scorer: '#10 FENWICK', minute: 84, peakZ: 2.6, chain: 3 };
  const bw = 860, bx = (w - bw) * 0.5, by = h - 92;
  const bg = ctx.createLinearGradient(bx, by, bx + bw, by);
  bg.addColorStop(0, 'rgba(196,36,26,0.94)'); bg.addColorStop(0.24, 'rgba(13,17,26,0.92)'); bg.addColorStop(1, 'rgba(18,23,35,0.90)');
  box(ctx, bx, by, bw, 76, 11, bg, '#f8c84b', 2.2);
  txt(ctx, `GOAL!  ${gb.clubShort} ${match.scoreHome}–${match.scoreAway}`, bx + 24, by + 26, 32, '#ffffff');
  txt(ctx, `${gb.minute}' ${gb.scorer}  ·  ${gb.peakZ.toFixed(1)}m TOP-CORNER CURL  ·  ×${gb.chain} TRIANGLE`, bx + 24, by + 56, 18.5, '#ffe594');
}
