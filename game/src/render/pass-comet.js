// Directional Chalk Passing Triangles: glowing tapered pass-comet streaks,
// travel chevrons (#6 -> #7 -> #10), vertex rings, and ×3 CURVE MAX callout.

export function drawChalkTriangles(ctx, match, vp) {
  const tri = match.triangle;
  if (!tri || tri.nodes.length < 2) return;
  if (match.phase === 'goal') return;

  const alpha = Math.min(1, Math.max(0.28, tri.fadeTimer / 4.5));
  const pts = tri.nodes.map((n) => vp.toScreen(n.x, n.y, 0));

  ctx.save();
  if (pts.length === 3) {
    ctx.fillStyle = `rgba(255, 224, 114, ${0.14 * alpha})`;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.lineTo(pts[2].x, pts[2].y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `rgba(255, 232, 142, ${0.46 * alpha})`;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.moveTo(pts[2].x, pts[2].y);
    ctx.lineTo(pts[0].x, pts[0].y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  for (let i = 0; i < pts.length - 1; i++) {
    drawPassCometLeg(ctx, pts[i], pts[i + 1], alpha);
  }

  for (let i = 0; i < pts.length; i++) {
    ctx.fillStyle = `rgba(255, 246, 206, ${0.95 * alpha})`;
    ctx.beginPath();
    ctx.arc(pts[i].x, pts[i].y, 6.2, 0, Math.PI * 2);
    ctx.fill();
  }

  if (pts.length === 3 && tri.chainCount >= 2) {
    const cx = (pts[0].x + pts[1].x + pts[2].x) / 3;
    const cy = (pts[0].y + pts[1].y + pts[2].y) / 3;
    const label =
      tri.chainCount >= 3
        ? '×3 ONE-TOUCH · CURVE MAX'
        : `×${tri.chainCount} CHALK TRIANGLE`;

    ctx.font = '800 12.5px "Trebuchet MS", sans-serif';
    const tw = ctx.measureText(label).width + 22;
    ctx.fillStyle = 'rgba(22, 18, 15, 0.88)';
    ctx.strokeStyle = '#ffdf6b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - tw * 0.5, cy - 14, tw, 26, 13);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe88e';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy - 0.5);
  }
  ctx.restore();
}

function drawPassCometLeg(ctx, a, b, alpha) {
  const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  grad.addColorStop(0, `rgba(255, 232, 148, ${0.28 * alpha})`);
  grad.addColorStop(0.55, `rgba(255, 236, 160, ${0.85 * alpha})`);
  grad.addColorStop(1, `rgba(255, 250, 218, ${0.98 * alpha})`);

  ctx.strokeStyle = grad;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();

  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  for (const frac of [0.46, 0.68]) {
    const mx = a.x + (b.x - a.x) * frac;
    const my = a.y + (b.y - a.y) * frac;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(ang);
    ctx.strokeStyle = '#fff9df';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-7, -6);
    ctx.lineTo(2, 0);
    ctx.lineTo(-7, 6);
    ctx.stroke();
    ctx.restore();
  }
}
