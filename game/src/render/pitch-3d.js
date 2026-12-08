// 3D perspective mowed grass pitch, wet-turf vertical floodlight specular reflections,
// crisp white field markings (boxes, arcs, center circle, spots), and corner flags.

import { PITCH } from '../sim/ball-flight.js';
import { projectPoint } from './camera-3d.js';

export function drawPitch3D(ctx, match, cam) {
  const st = match.stadium;
  fillQuad3D(ctx, cam, -9, -5, PITCH.w + 9, PITCH.h + 9, st.turfEdge);

  const stripeW = PITCH.w / 16;
  for (let i = 0; i < 16; i++) {
    fillQuad3D(ctx, cam, i * stripeW, 0, (i + 1) * stripeW, PITCH.h, i % 2 === 0 ? st.turfLight : st.turfDark);
  }

  ctx.save();
  ctx.globalAlpha = 0.06;
  for (let j = 0; j < 8; j += 2) {
    fillQuad3D(ctx, cam, 0, (j / 8) * PITCH.h, PITCH.w, ((j + 1) / 8) * PITCH.h, '#ffffff');
  }
  ctx.restore();

  // Realistic wet-turf vertical floodlight specular reflections (Ironworks rain night!)
  if (st.wetSheen > 0.05) {
    ctx.save();
    tracePitchPoly(ctx, cam, 0, 0, PITCH.w, PITCH.h);
    ctx.clip();
    for (const wx of [26, 44, 56, 74, 90]) {
      const pTop = projectPoint(wx, 4, 0, cam);
      const pBot = projectPoint(wx, PITCH.h - 4, 0, cam);
      const grad = ctx.createLinearGradient(pTop.x, pTop.y, pBot.x, pBot.y);
      grad.addColorStop(0, `rgba(176, 226, 255, ${st.wetSheen * 0.42})`);
      grad.addColorStop(0.5, `rgba(196, 236, 255, ${st.wetSheen * 0.24})`);
      grad.addColorStop(1, 'rgba(120, 180, 230, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(pTop.x - 24, pTop.y);
      ctx.lineTo(pTop.x + 24, pTop.y);
      ctx.lineTo(pBot.x + 68, pBot.y);
      ctx.lineTo(pBot.x - 68, pBot.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawPitchMarkings3D(ctx, st, cam);
  drawCornerFlags3D(ctx, match, cam);
}

function drawPitchMarkings3D(ctx, st, cam) {
  ctx.save();
  ctx.strokeStyle = st.chalkColor;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  strokePolyline3D(ctx, cam, [[0, 0], [PITCH.w, 0], [PITCH.w, PITCH.h], [0, PITCH.h], [0, 0]]);
  strokePolyline3D(ctx, cam, [[PITCH.w * 0.5, 0], [PITCH.w * 0.5, PITCH.h]]);
  strokeArc3D(ctx, cam, PITCH.w * 0.5, PITCH.h * 0.5, PITCH.centerR, 0, Math.PI * 2, 40);
  drawSpot3D(ctx, cam, PITCH.w * 0.5, PITCH.h * 0.5, 0.42, st.chalkColor);

  const midY = PITCH.h * 0.5;
  strokePolyline3D(ctx, cam, [[0, midY - PITCH.penHalfW], [PITCH.penDepth, midY - PITCH.penHalfW], [PITCH.penDepth, midY + PITCH.penHalfW], [0, midY + PITCH.penHalfW]]);
  strokePolyline3D(ctx, cam, [[0, midY - PITCH.sixHalfW], [PITCH.sixDepth, midY - PITCH.sixHalfW], [PITCH.sixDepth, midY + PITCH.sixHalfW], [0, midY + PITCH.sixHalfW]]);
  drawSpot3D(ctx, cam, 11.0, midY, 0.36, st.chalkColor);
  strokeArc3D(ctx, cam, 11.0, midY, 9.15, -0.92, 0.92, 18);

  strokePolyline3D(ctx, cam, [[PITCH.w, midY - PITCH.penHalfW], [PITCH.w - PITCH.penDepth, midY - PITCH.penHalfW], [PITCH.w - PITCH.penDepth, midY + PITCH.penHalfW], [PITCH.w, midY + PITCH.penHalfW]]);
  strokePolyline3D(ctx, cam, [[PITCH.w, midY - PITCH.sixHalfW], [PITCH.w - PITCH.sixDepth, midY - PITCH.sixHalfW], [PITCH.w - PITCH.sixDepth, midY + PITCH.sixHalfW], [PITCH.w, midY + PITCH.sixHalfW]]);
  drawSpot3D(ctx, cam, PITCH.w - 11.0, midY, 0.36, st.chalkColor);
  strokeArc3D(ctx, cam, PITCH.w - 11.0, midY, 9.15, Math.PI - 0.92, Math.PI + 0.92, 18);

  strokeArc3D(ctx, cam, 0, 0, 1.4, 0, Math.PI * 0.5, 8);
  strokeArc3D(ctx, cam, PITCH.w, 0, 1.4, Math.PI * 0.5, Math.PI, 8);
  strokeArc3D(ctx, cam, PITCH.w, PITCH.h, 1.4, Math.PI, Math.PI * 1.5, 8);
  strokeArc3D(ctx, cam, 0, PITCH.h, 1.4, Math.PI * 1.5, Math.PI * 2, 8);
  ctx.restore();
}

function drawCornerFlags3D(ctx, match, cam) {
  const flutter = Math.sin((match.time || 0) * 6.5) * 0.25;
  ctx.save();
  for (const [cx, cy] of [[0, 0], [PITCH.w, 0], [PITCH.w, PITCH.h], [0, PITCH.h]]) {
    const base = projectPoint(cx, cy, 0, cam);
    const top = projectPoint(cx, cy, 1.55, cam);
    const tip = projectPoint(cx + (cx === 0 ? 0.75 : -0.75), cy + flutter, 1.32, cam);
    const low = projectPoint(cx, cy, 1.08, cam);
    if (!base.visible || base.x < -40 || base.x > 1320) continue;
    ctx.strokeStyle = '#f8f5eb';
    ctx.lineWidth = Math.max(1.5, base.scale * 0.08);
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(top.x, top.y);
    ctx.stroke();
    ctx.fillStyle = '#e63f2e';
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.lineTo(low.x, low.y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function tracePitchPoly(ctx, cam, x0, y0, x1, y1) {
  const pts = [projectPoint(x0, y0, 0, cam), projectPoint(x1, y0, 0, cam), projectPoint(x1, y1, 0, cam), projectPoint(x0, y1, 0, cam)];
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
}

function fillQuad3D(ctx, cam, x0, y0, x1, y1, color) {
  tracePitchPoly(ctx, cam, x0, y0, x1, y1);
  ctx.fillStyle = color;
  ctx.fill();
}

function strokePolyline3D(ctx, cam, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    const p = projectPoint(x, y, 0.02, cam);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
}

function strokeArc3D(ctx, cam, cx, cy, r, a0, a1, steps) {
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    const p = projectPoint(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.02, cam);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
}

function drawSpot3D(ctx, cam, cx, cy, r, color) {
  const p = projectPoint(cx, cy, 0.02, cam);
  if (!p.visible) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, Math.max(2.2, p.scale * r), Math.max(1.3, p.scale * r * 0.52), 0, 0, Math.PI * 2);
  ctx.fill();
}
