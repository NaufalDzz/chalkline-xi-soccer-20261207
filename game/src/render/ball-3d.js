// CHALKLINE XI V3 — Hero 3D pentagon ball, spin rings, ground shadow arc, & curl ribbon.

import { projectPoint } from './camera-3d.js';
import { box, dot, line, txt } from './draw-utils.js';

export function drawBall3D(ctx, match, cam) {
  const b = match.ball;
  if (!b || match.trophyLift) return;
  const gnd = projectPoint(b.x, b.y, 0, cam), air = projectPoint(b.x, b.y, b.z, cam);
  if (!air.visible) return;

  ctx.save();
  if (b.trail && b.trail.length > 2) drawRibbon(ctx, b, cam);
  const r = b.inGoalSide ? Math.max(13.5, Math.min(26, air.scale * 0.74)) : Math.max(9.5, Math.min(24, air.scale * 0.68));
  const shS = Math.max(0.55, 1 - b.z * 0.11);
  ctx.fillStyle = `rgba(3,10,5,${Math.max(0.32, 0.62 - b.z * 0.08)})`;
  ctx.beginPath(); ctx.ellipse(gnd.x, gnd.y, r * 1.18 * shS, r * 0.48 * shS, 0, 0, Math.PI * 2); ctx.fill();

  if (b.z > 0.65 && !b.inGoalSide) {
    ctx.setLineDash([4, 3]); line(ctx, gnd.x, gnd.y, air.x, air.y + r, 'rgba(255,248,206,0.94)', 2); ctx.setLineDash([]);
    const mY = (gnd.y + air.y) * 0.5, tag = `${b.z.toFixed(1)}m`;
    ctx.font = '900 13.5px "Trebuchet MS", sans-serif';
    const tw = ctx.measureText(tag).width + 16, bx = air.x + r + 9;
    box(ctx, bx, mY - 11, tw, 22, 11, 'rgba(14,17,24,0.90)', '#ffd966', 1.6);
    txt(ctx, tag, bx + tw * 0.5, mY + 0.5, 13.5, '#fff5cc', 'center');
  }
  if (b.kind === 'shot' && Math.abs(b.spin) > 1.2) {
    const aura = ctx.createRadialGradient(air.x, air.y, r * 0.3, air.x, air.y, r * 3.1);
    aura.addColorStop(0, 'rgba(255,248,188,0.92)'); aura.addColorStop(0.45, 'rgba(255,196,68,0.42)'); aura.addColorStop(1, 'rgba(255,190,72,0)');
    dot(ctx, air.x, air.y, r * 3.1, aura);
    ctx.save(); ctx.translate(air.x, air.y); ctx.rotate(-0.42);
    ctx.strokeStyle = 'rgba(255,250,210,0.92)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.56, r * 0.56, 0, Math.PI * 0.08, Math.PI * 1.48); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,212,96,0.74)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 2.02, r * 0.74, 0, Math.PI * 0.95, Math.PI * 2.08); ctx.stroke();
    ctx.restore();
  }
  drawPentagonBall(ctx, air.x, air.y, r, b.rollAngle || 0);
  ctx.restore();
}

function drawRibbon(ctx, b, cam) {
  const tr = b.trail, isShot = tr[tr.length - 1].kind === 'shot';
  if (isShot && !b.inGoalSide) {
    ctx.setLineDash([7, 5]); ctx.beginPath();
    tr.forEach((pt, idx) => { const gp = projectPoint(pt.x, pt.y, 0.02, cam); if (idx === 0) ctx.moveTo(gp.x, gp.y); else ctx.lineTo(gp.x, gp.y); });
    const eG = projectPoint(b.x, b.y, 0.02, cam); ctx.lineTo(eG.x, eG.y);
    ctx.strokeStyle = 'rgba(4,14,6,0.62)'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,244,188,0.38)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.lineCap = 'round';
  for (let i = 1; i < tr.length; i++) {
    const t = i / tr.length, p0 = projectPoint(tr[i - 1].x, tr[i - 1].y, tr[i - 1].z, cam), p1 = projectPoint(tr[i].x, tr[i].y, tr[i].z, cam);
    if (!p0.visible || !p1.visible) continue;
    if (isShot) line(ctx, p0.x, p0.y, p1.x, p1.y, `rgba(255,206,82,${t * 0.36})`, 6 + t * 18);
    line(ctx, p0.x, p0.y, p1.x, p1.y, isShot ? `rgba(255,${Math.round(214 + t * 41)},${Math.round(112 + t * 138)},${t * 0.96})` : `rgba(245,250,232,${t * 0.65})`, isShot ? 3.2 + t * 10.5 : 1.6 + t * 5);
  }
}

function drawPentagonBall(ctx, x, y, r, angle) {
  const g = ctx.createRadialGradient(x - r * 0.34, y - r * 0.36, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.66, '#f2f5f9'); g.addColorStop(1, '#aeb8c6');
  dot(ctx, x, y, r, g);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y); ctx.rotate(angle * 0.35); ctx.fillStyle = '#151a24';
  drawPoly(ctx, 0, 0, r * 0.42, 5);
  for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; drawPoly(ctx, Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92, r * 0.34, 5); }
  ctx.fillStyle = 'rgba(255,255,255,0.78)'; ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.34, r * 0.25, r * 0.15, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  dot(ctx, x, y, r, null, 'rgba(12,16,24,0.92)', Math.max(1.4, r * 0.12));
}

function drawPoly(ctx, cx, cy, r, sides) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) { const a = -Math.PI * 0.5 + (i * Math.PI * 2) / sides; if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  ctx.closePath(); ctx.fill();
}
