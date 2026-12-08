// CHALKLINE XI V3 — Perspective mowed pitch, floodlight pools, worn scuffs,
// wet-turf vertical floodlight reflections, chalk lines, & fluttering corner flags.

import { PITCH } from '../sim/ball-flight.js';
import { projectPoint } from './camera-3d.js';
import { line, poly } from './draw-utils.js';

export function drawPitch3D(ctx, match, cam) {
  const st = match.stadium, sW = PITCH.w / 18;
  fillQuad3D(ctx, cam, -12, -5.5, PITCH.w + 12, PITCH.h + 18, st.turfEdge);
  for (let i = 0; i < 18; i++) fillQuad3D(ctx, cam, i * sW, 0, (i + 1) * sW, PITCH.h, i % 2 === 0 ? st.turfLight : st.turfDark);

  ctx.save(); ctx.globalAlpha = 0.06;
  for (let j = 0; j < 10; j += 2) fillQuad3D(ctx, cam, 0, (j / 10) * PITCH.h, PITCH.w, ((j + 1) / 10) * PITCH.h, '#ffffff');
  ctx.restore();

  ctx.save(); tracePitchPoly(ctx, cam, 0, 0, PITCH.w, PITCH.h); ctx.clip();
  const topP = projectPoint(PITCH.w * 0.5, 0, 0, cam), midP = projectPoint(PITCH.w * 0.5, PITCH.h * 0.42, 0, cam);
  const sh = ctx.createLinearGradient(0, topP.y, 0, midP.y);
  sh.addColorStop(0, 'rgba(6,14,10,0.28)'); sh.addColorStop(0.5, 'rgba(6,14,10,0.07)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh; ctx.fillRect(0, topP.y - 20, 1280, Math.max(40, midP.y - topP.y + 40));

  for (const [lx, ly, r, a] of [[52.5,34,240,0.13],[84,34,210,0.16],[24,34,180,0.09]]) {
    const lp = projectPoint(lx, ly, 0, cam);
    if (!lp.visible) continue;
    const lg = ctx.createRadialGradient(lp.x, lp.y, 10, lp.x, lp.y, r);
    lg.addColorStop(0, st.weather === 'rain' ? `rgba(176,232,255,${a})` : `rgba(255,248,206,${a})`); lg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(lp.x, lp.y, r, r * 0.48, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (const [wx, wy, rx, ry, a] of [[3.2,34,4,5.6,0.16],[PITCH.w-3.2,34,4,5.6,0.18],[PITCH.w-11,34,2,2,0.14],[11,34,2,2,0.12]]) {
    const c = projectPoint(wx, wy, 0.01, cam);
    if (!c.visible) continue;
    const sx = Math.max(4, Math.abs(projectPoint(wx + rx, wy, 0.01, cam).x - c.x)), sy = Math.max(2, Math.abs(projectPoint(wx, wy + ry, 0.01, cam).y - c.y));
    const g = ctx.createRadialGradient(c.x, c.y, sx * 0.15, c.x, c.y, Math.max(sx, sy));
    g.addColorStop(0, `rgba(126,98,58,${a})`); g.addColorStop(1, 'rgba(126,98,58,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(c.x, c.y, sx, sy, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (st.wetSheen > 0.06) {
    for (const wx of [14, 30, 44, 58, 72, 86]) {
      const pT = projectPoint(wx, 2, 0, cam), pB = projectPoint(wx, PITCH.h - 2, 0, cam);
      const g = ctx.createLinearGradient(pT.x, pT.y, pB.x, pB.y);
      g.addColorStop(0, `rgba(182,232,255,${st.wetSheen * 0.52})`); g.addColorStop(0.55, `rgba(196,238,255,${st.wetSheen * 0.30})`); g.addColorStop(1, 'rgba(120,180,230,0)');
      poly(ctx, [{ x: pT.x - 18, y: pT.y }, { x: pT.x + 18, y: pT.y }, { x: pB.x + 68, y: pB.y }, { x: pB.x - 68, y: pB.y }], g);
    }
  }
  ctx.restore();
  drawPitchMarkings3D(ctx, st, cam);
  drawCornerFlags3D(ctx, match, cam);
}

function drawPitchMarkings3D(ctx, st, cam) {
  ctx.save(); ctx.strokeStyle = st.chalkColor; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const mY = PITCH.h * 0.5;
  strokePoly(ctx, cam, [[0,0],[PITCH.w,0],[PITCH.w,PITCH.h],[0,PITCH.h],[0,0]]);
  strokePoly(ctx, cam, [[PITCH.w * 0.5, 0], [PITCH.w * 0.5, PITCH.h]]);
  strokeArc(ctx, cam, PITCH.w * 0.5, mY, PITCH.centerR, 0, Math.PI * 2, 44);
  drawSpot(ctx, cam, PITCH.w * 0.5, mY, 0.42, st.chalkColor);
  for (const [gx, dir, a0, a1] of [[0,1,-0.92,0.92],[PITCH.w,-1,Math.PI-0.92,Math.PI+0.92]]) {
    strokePoly(ctx, cam, [[gx, mY - PITCH.penHalfW], [gx + dir * PITCH.penDepth, mY - PITCH.penHalfW], [gx + dir * PITCH.penDepth, mY + PITCH.penHalfW], [gx, mY + PITCH.penHalfW]]);
    strokePoly(ctx, cam, [[gx, mY - PITCH.sixHalfW], [gx + dir * PITCH.sixDepth, mY - PITCH.sixHalfW], [gx + dir * PITCH.sixDepth, mY + PITCH.sixHalfW], [gx, mY + PITCH.sixHalfW]]);
    drawSpot(ctx, cam, gx + dir * 11, mY, 0.36, st.chalkColor);
    strokeArc(ctx, cam, gx + dir * 11, mY, 9.15, a0, a1, 20);
  }
  for (const [cx, cy, a0] of [[0,0,0],[PITCH.w,0,Math.PI*0.5],[PITCH.w,PITCH.h,Math.PI],[0,PITCH.h,Math.PI*1.5]]) strokeArc(ctx, cam, cx, cy, 1.4, a0, a0 + Math.PI * 0.5, 8);
  ctx.restore();
}

function drawCornerFlags3D(ctx, match, cam) {
  const fl = Math.sin((match.time || 0) * 6.5) * 0.25;
  for (const [cx, cy] of [[0,0],[PITCH.w,0],[PITCH.w,PITCH.h],[0,PITCH.h]]) {
    const b = projectPoint(cx, cy, 0, cam);
    if (!b.visible || b.x < -40 || b.x > 1320) continue;
    const t = projectPoint(cx, cy, 1.6, cam), tip = projectPoint(cx + (cx === 0 ? 0.78 : -0.78), cy + fl, 1.36, cam), low = projectPoint(cx, cy, 1.10, cam);
    line(ctx, b.x, b.y, t.x, t.y, '#f8f5eb', Math.max(1.5, b.scale * 0.08));
    poly(ctx, [t, tip, low], '#e63f2e');
  }
}

export function tracePitchPoly(ctx, cam, x0, y0, x1, y1) {
  const pts = [projectPoint(x0,y0,0,cam),projectPoint(x1,y0,0,cam),projectPoint(x1,y1,0,cam),projectPoint(x0,y1,0,cam)];
  ctx.beginPath(); pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.closePath();
}
function fillQuad3D(ctx, cam, x0, y0, x1, y1, color) { tracePitchPoly(ctx, cam, x0, y0, x1, y1); ctx.fillStyle = color; ctx.fill(); }
function strokePoly(ctx, cam, pts) { ctx.beginPath(); pts.forEach(([x,y],i)=>{ const p = projectPoint(x,y,0.02,cam); if(i===0) ctx.moveTo(p.x,p.y); else ctx.lineTo(p.x,p.y); }); ctx.stroke(); }
function strokeArc(ctx, cam, cx, cy, r, a0, a1, n) { ctx.beginPath(); for(let i=0;i<=n;i++){ const a=a0+((a1-a0)*i)/n, p=projectPoint(cx+Math.cos(a)*r,cy+Math.sin(a)*r,0.02,cam); if(i===0) ctx.moveTo(p.x,p.y); else ctx.lineTo(p.x,p.y); } ctx.stroke(); }
function drawSpot(ctx, cam, cx, cy, r, color) { const p = projectPoint(cx,cy,0.02,cam); if(!p.visible) return; ctx.fillStyle=color; ctx.beginPath(); ctx.ellipse(p.x,p.y,Math.max(2.2,p.scale*r),Math.max(1.3,p.scale*r*0.52),0,0,Math.PI*2); ctx.fill(); }
