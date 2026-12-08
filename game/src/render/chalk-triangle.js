// Luminous chalk passing triangle (#6 -> #7 -> #10) traced on perspective mowed turf
// with glowing directional chevrons, compact x3 CURVE MAX glint, and high-press arrows.

import { projectPoint } from './camera-3d.js';

export function drawChalkTriangle3D(ctx, match, cam) {
  if (match.trophyLift) return;
  const tri = match.triangle;
  ctx.save();

  // 1. Draw glowing chalk triangle polygon & pass legs
  if (tri && tri.nodes && tri.nodes.length >= 2) {
    const pts = tri.nodes.map((n) => ({
      ...n,
      sp: projectPoint(n.x, n.y, 0.04, cam),
    }));

    if (pts.length === 3) {
      // Soft glowing chalk fill on grass
      const grad = ctx.createLinearGradient(pts[0].sp.x, pts[0].sp.y, pts[2].sp.x, pts[2].sp.y);
      grad.addColorStop(0, 'rgba(255, 246, 200, 0.07)');
      grad.addColorStop(0.5, 'rgba(255, 224, 118, 0.16)');
      grad.addColorStop(1, 'rgba(255, 198, 72, 0.24)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(pts[0].sp.x, pts[0].sp.y);
      ctx.lineTo(pts[1].sp.x, pts[1].sp.y);
      ctx.lineTo(pts[2].sp.x, pts[2].sp.y);
      ctx.closePath();
      ctx.fill();

      // Dashed closing hypotenuse
      ctx.strokeStyle = 'rgba(255, 242, 196, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 7]);
      ctx.beginPath();
      ctx.moveTo(pts[0].sp.x, pts[0].sp.y);
      ctx.lineTo(pts[2].sp.x, pts[2].sp.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Active glowing pass edges with crisp directional chevrons
    for (let i = 0; i < pts.length - 1; i++) {
      drawChalkEdge(ctx, pts[i].sp, pts[i + 1].sp, i === pts.length - 2);
    }

    // Node anchor chalk rings on turf
    for (const pt of pts) {
      const r = Math.max(8, pt.sp.scale * 1.15);
      ctx.strokeStyle = 'rgba(255, 232, 134, 0.85)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(pt.sp.x, pt.sp.y, r, r * 0.44, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Sleek compact "×3 CURVE MAX" glint pill tucked cleanly near striker's boot
    if (tri.chainCount >= 2 && pts.length === 3 && match.phase !== 'goal') {
      const tip = pts[2].sp;
      const badgeText = tri.chainCount >= 3 ? '×3 CURVE MAX' : `×${tri.chainCount} TRIANGLE`;
      ctx.font = '800 12px "Trebuchet MS", sans-serif';
      const bw = ctx.measureText(badgeText).width + 18;
      const bx = tip.x - bw * 0.5;
      const by = tip.y + 18;
      ctx.fillStyle = 'rgba(22, 19, 17, 0.82)';
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 22, 11);
      ctx.fill();
      ctx.strokeStyle = '#f8c84b';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#ffe58f';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, bx + bw * 0.5, by + 11.5);
    }
  }

  // 2. Highlighted pressing trap arrows on grass when high-pressing (especially dramatic in Shot 3!)
  if (match.activePress || match.phase === 'dilemma') {
    drawPressArrows(ctx, match, cam);
  }

  ctx.restore();
}

function drawChalkEdge(ctx, a, b, isHot) {
  // Soft outer golden glow
  ctx.strokeStyle = isHot ? 'rgba(255, 212, 86, 0.42)' : 'rgba(255, 245, 210, 0.28)';
  ctx.lineWidth = isHot ? 9 : 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();

  // Crisp bright chalk core
  ctx.strokeStyle = isHot ? '#ffe896' : '#fff8e2';
  ctx.lineWidth = isHot ? 3.2 : 2.5;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();

  // Two directional chevrons along the pass leg
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const ang = Math.atan2(dy, dx);
  for (const frac of [0.42, 0.68]) {
    const mx = a.x + dx * frac;
    const my = a.y + dy * frac;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(ang);
    ctx.strokeStyle = isHot ? '#ffd866' : '#fff8e2';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-7, -5.5);
    ctx.lineTo(2, 0);
    ctx.lineTo(-7, 5.5);
    ctx.stroke();
    ctx.restore();
  }
}

function drawPressArrows(ctx, match, cam) {
  const ball = match.ball;
  const bp = projectPoint(ball.x, ball.y, 0.05, cam);
  if (!bp.visible) return;

  for (const p of match.players) {
    if (p.team !== 0 || !p.isPressing) continue;
    const pp = projectPoint(p.x, p.y, 0.05, cam);
    if (!pp.visible) continue;
    const dx = bp.x - pp.x;
    const dy = bp.y - pp.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 18) continue;

    ctx.strokeStyle = 'rgba(255, 92, 74, 0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(pp.x, pp.y);
    ctx.lineTo(pp.x + dx * 0.78, pp.y + dy * 0.78);
    ctx.stroke();
    ctx.setLineDash([]);

    const ang = Math.atan2(dy, dx);
    const tx = pp.x + dx * 0.80;
    const ty = pp.y + dy * 0.80;
    ctx.fillStyle = '#ff6552';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx - Math.cos(ang - 0.5) * 11, ty - Math.sin(ang - 0.5) * 11);
    ctx.lineTo(tx - Math.cos(ang + 0.5) * 11, ty - Math.sin(ang + 0.5) * 11);
    ctx.closePath();
    ctx.fill();
  }
}
