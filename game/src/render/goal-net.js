// Left & Right 3D-perspective netted goals with stanchions, bold posts & crossbar,
// and dramatic bulging net-ripple waves + golden shockwave impact burst on GOAL.

import { PITCH } from '../sim/ball-flight.js';

export function drawBothGoals(ctx, match, vp) {
  drawSingleGoal(ctx, match, vp, 'left');
  drawSingleGoal(ctx, match, vp, 'right');
}

function drawSingleGoal(ctx, match, vp, side) {
  const isLeft = side === 'left';
  const gx = isLeft ? 0 : PITCH.w;
  const backX = isLeft ? -PITCH.goalDepth : PITCH.w + PITCH.goalDepth;

  const topFront = vp.toScreen(gx, PITCH.goalMinY, 0);
  const botFront = vp.toScreen(gx, PITCH.goalMaxY, 0);
  const topCross = vp.toScreen(gx, PITCH.goalMinY, PITCH.crossbarZ * 0.55);
  const botCross = vp.toScreen(gx, PITCH.goalMaxY, PITCH.crossbarZ * 0.55);

  const ripple = match.netRipple[side] || 0;
  const hitScreen = vp.toScreen(backX, match.netRipple.hitY || PITCH.h * 0.5, 0.5);
  const dir = isLeft ? -1 : 1;

  const topBack = vp.toScreen(backX, PITCH.goalMinY + 0.35, 0);
  const botBack = vp.toScreen(backX, PITCH.goalMaxY - 0.35, 0);
  const topBackHigh = vp.toScreen(backX, PITCH.goalMinY + 0.35, PITCH.crossbarZ * 0.42);
  const botBackHigh = vp.toScreen(backX, PITCH.goalMaxY - 0.35, PITCH.crossbarZ * 0.42);

  // Dramatic golden impact shockwave rings + burst halo when ball hits the net!
  if (ripple > 0.08) {
    const glow = ctx.createRadialGradient(
      hitScreen.x,
      hitScreen.y,
      6,
      hitScreen.x,
      hitScreen.y,
      88 * ripple + 28,
    );
    glow.addColorStop(0, `rgba(255, 240, 148, ${0.86 * ripple})`);
    glow.addColorStop(0.45, `rgba(245, 118, 54, ${0.44 * ripple})`);
    glow.addColorStop(1, 'rgba(245, 118, 54, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(hitScreen.x, hitScreen.y, 88 * ripple + 28, 0, Math.PI * 2);
    ctx.fill();

    // Crisp concentric shockwave rings radiating from net impact
    ctx.save();
    ctx.strokeStyle = `rgba(255, 240, 168, ${0.85 * ripple})`;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(hitScreen.x, hitScreen.y, 26 + (1 - ripple) * 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 206, 98, ${0.55 * ripple})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(hitScreen.x, hitScreen.y, 46 + (1 - ripple) * 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Interior goal depth shadow
  ctx.fillStyle = 'rgba(12, 22, 16, 0.40)';
  ctx.beginPath();
  ctx.moveTo(topFront.x, topFront.y);
  ctx.lineTo(topBack.x, topBack.y);
  ctx.lineTo(botBack.x, botBack.y);
  ctx.lineTo(botFront.x, botFront.y);
  ctx.closePath();
  ctx.fill();

  // Dynamic bulging net mesh cords (dramatic +26px stretch on goal impact!)
  ctx.save();
  ctx.strokeStyle = ripple > 0.1 ? 'rgba(255, 252, 236, 0.96)' : 'rgba(240, 236, 224, 0.58)';
  ctx.lineWidth = ripple > 0.1 ? 2.1 : 1.2;

  const bulgeOffset = (yPos) => {
    if (ripple <= 0.01) return 0;
    const dist = Math.abs(yPos - hitScreen.y);
    const wave = Math.exp(-dist * 0.028) * Math.sin(match.time * 24 - dist * 0.08);
    return dir * ripple * (24 * Math.exp(-dist * 0.022) + wave * 7);
  };

  const rows = 9;
  for (let i = 0; i <= rows; i++) {
    const f = i / rows;
    const fy = topFront.y + (botFront.y - topFront.y) * f;
    const cy = topCross.y + (botCross.y - topCross.y) * f;
    const by = topBack.y + (botBack.y - topBack.y) * f;
    const bhy = topBackHigh.y + (botBackHigh.y - topBackHigh.y) * f;
    const bx = topBack.x + bulgeOffset(by);

    ctx.beginPath();
    ctx.moveTo(topCross.x, cy);
    ctx.quadraticCurveTo((topCross.x + bx) * 0.5 + bulgeOffset(bhy) * 0.55, bhy, bx, by);
    ctx.stroke();

    if (i === 0 || i === rows) {
      ctx.beginPath();
      ctx.moveTo(topFront.x, fy);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
  }

  const cols = 5;
  for (let c = 1; c <= cols; c++) {
    const f = c / cols;
    const cx = topCross.x + (topBack.x - topCross.x) * f;
    ctx.beginPath();
    for (let s = 0; s <= 12; s++) {
      const sf = s / 12;
      const sy = topCross.y + (botCross.y - topCross.y) * sf + f * 12;
      const sx = cx + bulgeOffset(sy) * f;
      if (s === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Rear metal stanchions
  ctx.strokeStyle = 'rgba(220, 216, 206, 0.74)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(topCross.x, topCross.y);
  ctx.lineTo(topBackHigh.x, topBackHigh.y);
  ctx.lineTo(topBack.x, topBack.y);
  ctx.moveTo(botCross.x, botCross.y);
  ctx.lineTo(botBackHigh.x, botBackHigh.y);
  ctx.lineTo(botBack.x, botBack.y);
  ctx.stroke();

  // Bold white goal posts & raised 3D crossbar
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(topFront.x, topFront.y);
  ctx.lineTo(topCross.x, topCross.y);
  ctx.lineTo(botCross.x, botCross.y);
  ctx.lineTo(botFront.x, botFront.y);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  for (const pt of [topFront, botFront]) {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
