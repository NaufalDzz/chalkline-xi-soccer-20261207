// Perspective-scaled +35% hero 3D pentagon soccer ball, crisp turf ground shadow,
// radiant golden-white Magnus curl ribbon, exact ground-path lock, & elevation tick.

import { projectPoint } from './camera-3d.js';

export function drawBall3D(ctx, match, cam) {
  const ball = match.ball;
  if (!ball || match.trophyLift) return;

  const ground = projectPoint(ball.x, ball.y, 0, cam);
  const air = projectPoint(ball.x, ball.y, ball.z, cam);
  if (!air.visible) return;

  ctx.save();
  if (ball.trail && ball.trail.length > 2) drawCurlRibbon(ctx, ball, cam);

  // Larger unmistakable hero soccer ball scaled cleanly by perspective
  const baseR = ball.inGoalSide
    ? Math.max(11.0, Math.min(22, air.scale * 0.66))
    : Math.max(7.8, Math.min(22, air.scale * 0.58));
  const shadowScale = Math.max(0.54, 1 - ball.z * 0.12);
  ctx.fillStyle = `rgba(6, 14, 8, ${Math.max(0.24, 0.54 - ball.z * 0.08)})`;
  ctx.beginPath();
  ctx.ellipse(ground.x, ground.y, baseR * 1.10 * shadowScale, baseR * 0.45 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp vertical elevation drop-tick locked directly between ground shadow & airborne ball
  if (ball.z > 0.65 && !ball.inGoalSide) {
    ctx.strokeStyle = 'rgba(255, 246, 200, 0.85)';
    ctx.lineWidth = 1.7;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(ground.x, ground.y);
    ctx.lineTo(air.x, air.y + baseR);
    ctx.stroke();
    ctx.setLineDash([]);

    const midY = (ground.y + air.y) * 0.52;
    const tag = `${ball.z.toFixed(1)}m`;
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    const tw = ctx.measureText(tag).width + 14;
    ctx.fillStyle = 'rgba(16, 18, 24, 0.82)';
    ctx.beginPath();
    ctx.roundRect(air.x + baseR + 7, midY - 10, tw, 20, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 218, 102, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#fff5cc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, air.x + baseR + 7 + tw * 0.5, midY + 0.5);
  }

  if (ball.kind === 'shot' && Math.abs(ball.spin) > 1.2) {
    const aura = ctx.createRadialGradient(air.x, air.y, baseR * 0.4, air.x, air.y, baseR * 2.4);
    aura.addColorStop(0, 'rgba(255, 236, 148, 0.78)');
    aura.addColorStop(0.55, 'rgba(255, 192, 72, 0.26)');
    aura.addColorStop(1, 'rgba(255, 190, 72, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(air.x, air.y, baseR * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPentagonBall(ctx, air.x, air.y, baseR, ball.rollAngle || 0);
  ctx.restore();
}

function drawCurlRibbon(ctx, ball, cam) {
  const trail = ball.trail;
  const isShot = trail[trail.length - 1].kind === 'shot';

  // Dashed ground-path curve terminates PRECISELY at (ball.x, ball.y, 0) ground shadow!
  if (isShot && !ball.inGoalSide) {
    ctx.strokeStyle = 'rgba(8, 16, 10, 0.42)';
    ctx.lineWidth = 4;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    trail.forEach((pt, idx) => {
      const gp = projectPoint(pt.x, pt.y, 0.02, cam);
      if (idx === 0) ctx.moveTo(gp.x, gp.y);
      else ctx.lineTo(gp.x, gp.y);
    });
    const endG = projectPoint(ball.x, ball.y, 0.02, cam);
    ctx.lineTo(endG.x, endG.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  for (let i = 1; i < trail.length; i++) {
    const t = i / trail.length;
    const p0 = projectPoint(trail[i - 1].x, trail[i - 1].y, trail[i - 1].z, cam);
    const p1 = projectPoint(trail[i].x, trail[i].y, trail[i].z, cam);
    if (!p0.visible || !p1.visible) continue;
    ctx.strokeStyle = isShot
      ? `rgba(255, ${Math.round(205 + t * 48)}, ${Math.round(92 + t * 140)}, ${t * 0.92})`
      : `rgba(245, 250, 232, ${t * 0.65})`;
    ctx.lineWidth = isShot ? 2.8 + t * 11.5 : 1.6 + t * 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }
}

function drawPentagonBall(ctx, x, y, r, angle) {
  const grad = ctx.createRadialGradient(x - r * 0.32, y - r * 0.35, r * 0.12, x, y, r);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.7, '#eef1f5');
  grad.addColorStop(1, '#bcc4cf');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(x, y);
  ctx.rotate(angle * 0.35);
  ctx.fillStyle = '#181d26';
  drawPoly(ctx, 0, 0, r * 0.40, 5);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    drawPoly(ctx, Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92, r * 0.33, 5);
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(14, 18, 26, 0.90)';
  ctx.lineWidth = Math.max(1.2, r * 0.12);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPoly(ctx, cx, cy, r, sides) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = -Math.PI * 0.5 + (i * Math.PI * 2) / sides;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}
