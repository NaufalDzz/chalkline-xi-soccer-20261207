// CHALKLINE XI V3 — Luminous chalk passing triangle & High-Press Trap Corridor.

import { projectPoint } from './camera-3d.js';
import { box, line, poly, txt } from './draw-utils.js';

export function drawChalkTriangle3D(ctx, match, cam) {
  if (match.trophyLift) return;
  const tri = match.triangle;
  ctx.save();

  if (tri && tri.nodes && tri.nodes.length >= 2) {
    const pts = tri.nodes.map((n) => ({ ...n, sp: projectPoint(n.x, n.y, 0.04, cam) }));
    if (pts.length === 3) {
      const g = ctx.createLinearGradient(pts[0].sp.x, pts[0].sp.y, pts[2].sp.x, pts[2].sp.y);
      g.addColorStop(0, 'rgba(255,246,200,0.08)'); g.addColorStop(0.5, 'rgba(255,224,118,0.18)'); g.addColorStop(1, 'rgba(255,196,68,0.28)');
      poly(ctx, pts.map((p) => p.sp), g);
      ctx.setLineDash([8, 7]); line(ctx, pts[0].sp.x, pts[0].sp.y, pts[2].sp.x, pts[2].sp.y, 'rgba(255,242,196,0.48)', 2.1); ctx.setLineDash([]);
    }
    for (let i = 0; i < pts.length - 1; i++) drawEdge(ctx, pts[i].sp, pts[i + 1].sp, i === pts.length - 2);
    for (const pt of pts) {
      const r = Math.max(9, pt.sp.scale * 1.18);
      ctx.strokeStyle = 'rgba(255,232,134,0.88)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(pt.sp.x, pt.sp.y, r, r * 0.44, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (tri.chainCount >= 2 && pts.length === 3 && match.phase !== 'goal') {
      const cx = (pts[0].sp.x + pts[1].sp.x + pts[2].sp.x) / 3 - 4, cy = (pts[0].sp.y + pts[1].sp.y + pts[2].sp.y) / 3 + 10;
      const lbl = tri.chainCount >= 3 ? '×3 CURVE MAX' : `×${tri.chainCount} TRIANGLE`;
      ctx.font = '900 12.5px "Trebuchet MS", sans-serif';
      const bw = ctx.measureText(lbl).width + 20;
      box(ctx, cx - bw * 0.5, cy - 11.5, bw, 23, 11.5, 'rgba(18,17,16,0.88)', '#ffd452', 1.8);
      txt(ctx, lbl, cx, cy + 0.5, 12.5, '#ffea9c', 'center');
    }
  }
  if (match.activePress || match.phase === 'dilemma') drawPressTrap(ctx, match, cam);
  ctx.restore();
}

function drawEdge(ctx, a, b, hot) {
  ctx.lineCap = 'round';
  line(ctx, a.x, a.y, b.x, b.y, hot ? 'rgba(255,212,86,0.45)' : 'rgba(255,245,210,0.30)', hot ? 9.5 : 6.5);
  line(ctx, a.x, a.y, b.x, b.y, hot ? '#ffeb9c' : '#fff8e2', hot ? 3.4 : 2.6);
  const dx = b.x - a.x, dy = b.y - a.y, ang = Math.atan2(dy, dx);
  for (const f of [0.40, 0.68]) {
    ctx.save(); ctx.translate(a.x + dx * f, a.y + dy * f); ctx.rotate(ang);
    ctx.strokeStyle = hot ? '#ffd866' : '#fff8e2'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(-7.5, -5.5); ctx.lineTo(2.5, 0); ctx.lineTo(-7.5, 5.5); ctx.stroke();
    ctx.restore();
  }
}

function drawPressTrap(ctx, match, cam) {
  const b = match.ball, bp = projectPoint(b.x, b.y, 0.05, cam);
  if (!bp.visible) return;
  const pts = [projectPoint(b.x-10,b.y-10,0.03,cam),projectPoint(b.x+11,b.y-9,0.03,cam),projectPoint(b.x+11,b.y+11,0.03,cam),projectPoint(b.x-10,b.y+11,0.03,cam)];
  const g = ctx.createRadialGradient(bp.x, bp.y, 12, bp.x, bp.y, 155);
  g.addColorStop(0, 'rgba(255,86,64,0.38)'); g.addColorStop(0.6, 'rgba(255,126,64,0.20)'); g.addColorStop(1, 'rgba(255,82,62,0.11)');
  ctx.setLineDash([8, 6]); poly(ctx, pts, g, 'rgba(255,126,92,0.68)', 2.0); ctx.setLineDash([]);
  // Crisp tactical L-brackets at trap zone corners for 256x160 pop
  for (let i = 0; i < 4; i++) {
    const p = pts[i], nA = pts[(i + 1) % 4], nB = pts[(i + 3) % 4];
    line(ctx, p.x, p.y, p.x + (nA.x - p.x) * 0.14, p.y + (nA.y - p.y) * 0.14, '#ffb07c', 2.6);
    line(ctx, p.x, p.y, p.x + (nB.x - p.x) * 0.14, p.y + (nB.y - p.y) * 0.14, '#ffb07c', 2.6);
  }

  for (const p of match.players) {
    if (p.team !== 0 || !p.isPressing) continue;
    const pp = projectPoint(p.x, p.y, 0.05, cam);
    if (!pp.visible) continue;
    const dx = bp.x - pp.x, dy = bp.y - pp.y;
    if (Math.hypot(dx, dy) < 18) continue;
    ctx.setLineDash([7, 5]); line(ctx, pp.x, pp.y, pp.x + dx * 0.78, pp.y + dy * 0.78, 'rgba(255,98,76,0.92)', 3.2); ctx.setLineDash([]);
    const ang = Math.atan2(dy, dx), tx = pp.x + dx * 0.80, ty = pp.y + dy * 0.80;
    poly(ctx, [{ x: tx, y: ty }, { x: tx - Math.cos(ang - 0.5) * 12, y: ty - Math.sin(ang - 0.5) * 12 }, { x: tx - Math.cos(ang + 0.5) * 12, y: ty - Math.sin(ang + 0.5) * 12 }], '#ff6d59');
  }
  const lbl = `HIGH-PRESS TRAP · ${match.awayClub.short} LINE ${Math.round(match.awayLineStamina || 31)}%`;
  ctx.font = '900 12px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(lbl).width + 20, tp = projectPoint(b.x + 2.5, b.y + 16.5, 0.05, cam);
  if (tp.visible) { box(ctx, tp.x - tw * 0.5, tp.y - 11, tw, 22, 11, 'rgba(14,12,18,0.88)', 'rgba(255,116,86,0.88)', 1.5); txt(ctx, lbl, tp.x, tp.y + 0.5, 12, '#ffd5c8', 'center'); }
}
