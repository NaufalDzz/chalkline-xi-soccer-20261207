// CHALKLINE XI V3 — Crisp dark-glass bottom-35% Full-Time broadcast report.

import { computeMatchGrade } from '../sim/match-clock.js';
import { PITCH } from '../sim/ball-flight.js';
import { box, dot, line, txt } from './draw-utils.js';

export function drawFullTimeStrip(ctx, match, w, h) {
  const sy = 520, sh = h - sy - 12, sx = 16, sw = w - 32, grade = computeMatchGrade(match);
  ctx.save();
  const bg = ctx.createLinearGradient(sx, sy, sx, sy + sh);
  bg.addColorStop(0, 'rgba(11,18,32,0.94)'); bg.addColorStop(1, 'rgba(8,13,24,0.98)');
  box(ctx, sx, sy, sw, sh, 13, bg, '#f8ca4e', 2.2);

  txt(ctx, `FT ${match.inExtraTime ? '120:00 AET' : '90:00'}  ·  SOLARIS BOWL  ·  CUP FINAL`, sx + 18, sy + 10, 12.5, '#ffd85c', 'left', 'top');
  txt(ctx, `${match.homeClub.short} ${match.scoreHome}–${match.scoreAway} ${match.awayClub.short}`, sx + 18, sy + 27, 30, '#ffffff', 'left', 'top');
  txt(ctx, 'CHAMPIONS', sx + 300, sy + 38, 15.5, '#ffe388', 'left', 'top');

  const poss = Math.round((match.stats.homePossessionSec / Math.max(1, match.stats.homePossessionSec + match.stats.awayPossessionSec)) * 100);
  statPill(ctx, sx + 424, sy + 11, 188, 'EXPECTED GOALS', `${match.stats.homeXG.toFixed(2)} – ${match.stats.awayXG.toFixed(2)}`, '#ffe58f');
  statPill(ctx, sx + 622, sy + 11, 182, 'CHALK TRIANGLES', `${match.triangle.completedTriangles} TRIANGLES`, '#80f8bc');
  statPill(ctx, sx + 814, sy + 11, 178, 'POSSESSION', `${poss}% POSS`, '#9ad2ff');

  box(ctx, sx + 1004, sy + 11, 58, 50, 9, '#d93626', '#ffe288', 2.0);
  txt(ctx, grade.grade, sx + 1033, sy + 37, 26, '#ffffff', 'center');
  btn(ctx, match, 'rematch', sx + 1074, sy + 11, 156, 23, 'REMATCH [R]', '#d93626');
  btn(ctx, match, 'open-tactics', sx + 1074, sy + 38, 156, 23, 'CUP & TACTICS [P]', '#234c8f');

  const bY = sy + 70, bH = sh - 80;
  drawTriMap(ctx, match, sx + 16, bY, 344, bH);
  drawShotChart(ctx, match, sx + 374, bY, 370, bH);
  drawCupPath(ctx, match, sx + 758, bY, 474, bH);
  ctx.restore();
}

function statPill(ctx, x, y, w, lbl, val, col) {
  box(ctx, x, y, w, 50, 8, 'rgba(255,255,255,0.08)', 'rgba(255,255,255,0.18)', 1.1);
  txt(ctx, lbl, x + 12, y + 6, 10.5, '#c2d0e4', 'left', 'top', 800);
  txt(ctx, val, x + 12, y + 21, 21.5, col, 'left', 'top');
}
function btn(ctx, match, id, x, y, w, h, lbl, bg) { box(ctx, x, y, w, h, 5, bg); txt(ctx, lbl, x + w * 0.5, y + h * 0.5 + 0.5, 11.5, '#ffffff', 'center'); match.uiHitboxes.push({ id, x, y, w, h }); }
function subCard(ctx, x, y, w, h, title) { box(ctx, x, y, w, h, 9, 'rgba(255,255,255,0.05)', 'rgba(248,204,96,0.34)', 1.2); txt(ctx, title, x + 12, y + 8, 12.5, '#ffe8a4', 'left', 'top'); }

function drawTriMap(ctx, match, x, y, w, h) {
  subCard(ctx, x, y, w, h, 'PASS-TRIANGLE MAP');
  const px = x + 12, py = y + 29, pw = w - 24, ph = h - 38;
  box(ctx, px, py, pw, ph, 6, '#1f6436', 'rgba(255,246,212,0.62)', 1.3);
  line(ctx, px + pw * 0.5, py, px + pw * 0.5, py + ph, 'rgba(255,246,212,0.55)', 1.2);
  dot(ctx, px + pw * 0.5, py + ph * 0.5, ph * 0.16, null, 'rgba(255,246,212,0.55)', 1.2);
  ctx.strokeRect(px, py + ph * 0.24, pw * 0.15, ph * 0.52);
  ctx.strokeRect(px + pw * 0.85, py + ph * 0.24, pw * 0.15, ph * 0.52);
  for (const lk of (match.triangle.links || []).slice(-16)) {
    const ax = px + (lk.ax / PITCH.w) * pw, ay = py + (lk.ay / PITCH.h) * ph;
    const bx = px + (lk.bx / PITCH.w) * pw, by = py + (lk.by / PITCH.h) * ph;
    line(ctx, ax, ay, bx, by, lk.oneTouch ? '#ffe482' : 'rgba(255,255,255,0.65)', lk.oneTouch ? 3.4 : 1.8);
    dot(ctx, bx, by, 5.2, '#e84432', '#fff8e0', 1.5);
  }
}

function drawShotChart(ctx, match, x, y, w, h) {
  subCard(ctx, x, y, w, h, 'SHOT-ARC PROFILE');
  const px = x + 16, py = y + 32, pw = w - 32, ph = h - 42;
  ctx.setLineDash([5, 4]); line(ctx, px, py + 11, px + pw, py + 11, 'rgba(255,228,128,0.72)', 1.6); ctx.setLineDash([]);
  txt(ctx, 'CROSSBAR 2.75m', px + 4, py + 2, 11, '#ffe48c', 'left', 'middle', 800);
  line(ctx, px, py + ph, px + pw, py + ph, 'rgba(255,255,255,0.44)', 1.4);
  txt(ctx, '0m', px + pw - 2, py + ph - 8, 10.5, '#a8bdd6', 'right', 'middle', 800);
  txt(ctx, '2.75m', px + pw - 2, py + 2, 10.5, '#a8bdd6', 'right', 'middle', 800);
  (match.shotLog || []).filter((s) => s.team === 0).slice(-5).forEach((s, idx) => {
    const pN = Math.min(0.95, (s.peakZ || 2.2) / 2.75), pY = py + ph - pN * (ph - 12);
    ctx.strokeStyle = s.goal ? '#ffdc5e' : 'rgba(154,210,255,0.80)'; ctx.lineWidth = s.goal ? 4.2 : 2.4;
    ctx.beginPath(); ctx.moveTo(px + 10 + idx * 14, py + ph);
    ctx.quadraticCurveTo(px + pw * 0.56, pY - 12, px + pw - 8, py + ph - pN * (ph - 20)); ctx.stroke();
    if (s.goal) dot(ctx, px + pw - 8, py + ph - pN * (ph - 20), 5.6, '#fff7c4', '#f59e0b', 1.2);
  });
}

function drawCupPath(ctx, match, x, y, w, h) {
  subCard(ctx, x, y, w, h, '32-CLUB CUP PATH');
  const path = match.cup.r32Path || [], gap = 6, stepW = (w - 24 - gap * (path.length - 1)) / Math.max(1, path.length), cy = y + h * 0.58;
  path.forEach((st, i) => {
    const sx = x + 12 + i * (stepW + gap), fin = i === path.length - 1;
    box(ctx, sx, cy - 36, stepW, 78, 8, fin ? 'rgba(245,196,73,0.28)' : 'rgba(255,255,255,0.09)', fin ? '#ffd85c' : 'rgba(138,224,174,0.62)', fin ? 2.2 : 1.3);
    txt(ctx, st.stage, sx + stepW * 0.5, cy - 22, 12.5, fin ? '#ffe284' : '#96f0be', 'center');
    txt(ctx, `vs ${st.opp}`, sx + stepW * 0.5, cy, 12, '#ffffff', 'center');
    txt(ctx, st.score, sx + stepW * 0.5, cy + 22, 17.5, fin ? '#ffdf6e' : '#e8f1ff', 'center');
  });
}
