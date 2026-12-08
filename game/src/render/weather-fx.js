// CHALKLINE XI V3 — Layered floodlit rain + boot puddle rings, alpine snow, goal flare,
// confetti clear of LED ribbons, championship dais, & gleaming high-hoisted Golden Cup.

import { PITCH } from '../sim/ball-flight.js';
import { projectPoint } from './camera-3d.js';
import { box, dot, poly, txt } from './draw-utils.js';

export function drawTrophyPodiumBase3D(ctx, match, cam) {
  if (!match.trophyLift) return;
  const cx = PITCH.w * 0.5, cy = PITCH.h * 0.5;
  const pFL = projectPoint(cx - 5.8, cy + 2.2, 0, cam), pFR = projectPoint(cx + 5.8, cy + 2.2, 0, cam);
  const topL = projectPoint(cx - 5.4, cy - 1.5, 0.96, cam), topR = projectPoint(cx + 5.4, cy - 1.5, 0.96, cam);
  const topFR = projectPoint(cx + 5.8, cy + 2.2, 0.96, cam), topFL = projectPoint(cx - 5.8, cy + 2.2, 0.96, cam);
  ctx.save();
  ctx.fillStyle = 'rgba(10,22,12,0.38)';
  ctx.beginPath(); ctx.ellipse((pFL.x + pFR.x) * 0.5, (pFL.y + pFR.y) * 0.5 + 8, (pFR.x - pFL.x) * 0.58, 16, 0, 0, Math.PI * 2); ctx.fill();
  const fg = ctx.createLinearGradient(topFL.x, topFL.y, pFL.x, pFL.y);
  fg.addColorStop(0, '#2a3854'); fg.addColorStop(1, '#101726');
  poly(ctx, [topFL, topFR, pFR, pFL], fg, '#f5c449', 2.6);
  poly(ctx, [topL, topR, topFR, topFL], '#c92e20');
  txt(ctx, 'CONTINENTAL CUP CHAMPIONS · VALE ATHLETIC', (topFL.x + topFR.x) * 0.5, (topFL.y + pFL.y) * 0.5, 13.5, '#ffe596', 'center');
  ctx.restore();
}

export function drawHoistedCup3D(ctx, match, cam) {
  if (!match.trophyLift) return;
  const cap = match.players.find((p) => p.id === 'h-7');
  const cx = cap ? cap.x : PITCH.w * 0.5, cy = cap ? cap.y : PITCH.h * 0.5, z0 = cap ? cap.zOffset || 0 : 0.96;
  const foot = projectPoint(cx, cy, z0, cam), head = projectPoint(cx, cy, z0 + 3.72, cam);
  const h = Math.max(36, Math.min(152, foot.y - head.y)), x = foot.x, handY = foot.y - h * 1.19, s = h * 0.48, y = handY - s * 0.46;

  ctx.save();
  const glow = ctx.createRadialGradient(x, y - s * 0.16, s * 0.1, x, y - s * 0.16, s * 1.9);
  glow.addColorStop(0, 'rgba(255,252,212,0.94)'); glow.addColorStop(0.42, 'rgba(255,212,76,0.44)'); glow.addColorStop(1, 'rgba(255,208,72,0)');
  dot(ctx, x, y - s * 0.16, s * 1.9, glow);

  const gold = ctx.createLinearGradient(x - s * 0.52, y - s * 0.65, x + s * 0.52, y + s * 0.42);
  gold.addColorStop(0, '#fff9d2'); gold.addColorStop(0.36, '#ffd652'); gold.addColorStop(0.75, '#e5a41e'); gold.addColorStop(1, '#9c600b');

  ctx.strokeStyle = '#ffd65c'; ctx.lineWidth = Math.max(3.2, s * 0.11);
  ctx.beginPath(); ctx.arc(x - s * 0.46, y - s * 0.28, s * 0.24, Math.PI * 0.45, Math.PI * 1.55); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + s * 0.46, y - s * 0.28, s * 0.24, -Math.PI * 0.55, Math.PI * 0.55); ctx.stroke();

  ctx.fillStyle = gold;
  ctx.beginPath(); ctx.moveTo(x - s * 0.48, y - s * 0.62); ctx.lineTo(x + s * 0.48, y - s * 0.62);
  ctx.quadraticCurveTo(x + s * 0.42, y + s * 0.04, x + s * 0.14, y + s * 0.12); ctx.lineTo(x - s * 0.14, y + s * 0.12);
  ctx.quadraticCurveTo(x - s * 0.42, y + s * 0.04, x - s * 0.48, y - s * 0.62); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#754606'; ctx.lineWidth = 1.5; ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,242,0.60)';
  ctx.beginPath(); ctx.ellipse(x - s * 0.18, y - s * 0.30, s * 0.09, s * 0.26, -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = gold; ctx.fillRect(x - s * 0.10, y + s * 0.10, s * 0.20, s * 0.26);
  box(ctx, x - s * 0.30, y + s * 0.34, s * 0.60, s * 0.14, 4, '#201610');
  const skin = cap ? cap.skin : '#edd1b5';
  dot(ctx, x - s * 0.28, handY, s * 0.095, skin); dot(ctx, x + s * 0.28, handY, s * 0.095, skin);
  ctx.restore();
}

export function drawWeatherAndConfettiFX(ctx, match, cam, w, h) {
  const weather = match.stadium.weather, t = match.time || 0;

  if (weather === 'rain') {
    ctx.save();
    for (const [cnt, a, lw, bLen] of [[280,0.22,0.9,18],[210,0.38,1.3,28],[110,0.62,1.9,40]]) {
      ctx.strokeStyle = `rgba(216,240,255,${a})`; ctx.lineWidth = lw; ctx.beginPath();
      for (let i = 0; i < cnt; i++) {
        const rx = ((i * 113 + t * 260) % (w + 160)) - 80, ry = ((i * 79 + t * 920) % (h + 120)) - 60, len = bLen + (i % 15);
        ctx.moveTo(rx, ry); ctx.lineTo(rx - len * 0.32, ry + len);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(205,238,255,0.48)'; ctx.lineWidth = 1.25;
    for (const p of match.players) {
      if (Math.hypot(p.vx || 0, p.vy || 0) < 3.5) continue;
      const sp = projectPoint(p.x, p.y, 0.02, cam);
      if (!sp.visible || sp.x > w - 385) continue;
      for (const r of [11, 18]) { ctx.beginPath(); ctx.ellipse(sp.x, sp.y + 2, r, r * 0.38, 0, 0, Math.PI * 2); ctx.stroke(); }
    }
    if (match.ball && cam) {
      const bp = projectPoint(match.ball.x, match.ball.y, 0.05, cam);
      if (bp.visible) for (let k = 0; k < 12; k++) {
        const ang = -Math.PI * 0.85 + k * 0.24, dist = 6 + (k % 4) * 5;
        dot(ctx, bp.x + Math.cos(ang) * dist, bp.y + Math.sin(ang) * dist * 0.55 - 2, 1.9, 'rgba(220,244,255,0.76)');
      }
    }
    ctx.restore();
  }
  if (weather === 'snow') for (let i = 0; i < 120; i++) dot(ctx, (i * 97 + t * 42) % w, (i * 67 + t * 110) % h, 1.6 + (i % 3) * 0.8, 'rgba(240,248,255,0.78)');
  if (weather === 'twilight' || match.phase === 'goal') {
    if (match.phase === 'goal') {
      const fg = ctx.createRadialGradient(w * 0.66, h * 0.34, 10, w * 0.66, h * 0.34, 340);
      fg.addColorStop(0, 'rgba(255,224,118,0.28)'); fg.addColorStop(0.5, 'rgba(255,162,64,0.09)'); fg.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = fg; ctx.fillRect(0, 0, w, h);
      // Warm crimson/gold supporter flare bursts rising from lower stands behind goal!
      for (const [fx, fy, fr, c0, c1] of [[410,362,64,'rgba(255,232,148,0.55)','rgba(230,66,46,0.22)'],[760,348,72,'rgba(255,240,168,0.60)','rgba(245,176,56,0.22)'],[1060,382,66,'rgba(255,226,142,0.52)','rgba(224,62,42,0.20)']]) {
        const fl = ctx.createRadialGradient(fx, fy, 4, fx, fy, fr);
        fl.addColorStop(0, c0); fl.addColorStop(0.45, c1); fl.addColorStop(1, 'rgba(0,0,0,0)');
        dot(ctx, fx, fy, fr, fl);
      }
    }
    for (let i = 0; i < 24; i++) dot(ctx, (i * 149 + t * 18) % w, 68 + ((i * 61) % 340), 1.5 + (i % 3), 'rgba(255,226,156,0.22)');
  }
  if (match.confetti && match.confetti.length > 0) {
    for (const c of match.confetti) {
      if (match.phase === 'goal' && c.y > 210 && c.y < 328 && c.x > 460 && c.x < 1180) continue;
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.fillStyle = c.color;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h); ctx.restore();
    }
  }
}
