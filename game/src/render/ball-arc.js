// Rising 3D Magnus shot ribbon, turf strike-origin ring, bold dark ground shadow,
// vertical 2.4m altitude drop-line, and high-contrast stitched spinning match ball.

export function drawBallAndArc(ctx, match, vp) {
  const ball = match.ball;
  const groundPt = vp.toScreen(ball.x, ball.y, 0);
  const airPt = vp.toScreen(ball.x, ball.y, ball.z);

  // 1. Curved ground-shadow projection + luminous airborne golden Magnus ribbon
  if (ball.trail && ball.trail.length >= 2) {
    const isShot = ball.kind === 'shot' || ball.z > 0.35;

    // On GOAL replay, anchor shot trail origin with a glowing chalk strike ring (#10 STRIKE)
    if (isShot && match.phase === 'goal') {
      const origin = vp.toScreen(ball.trail[0].x, ball.trail[0].y, 0);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 114, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(origin.x, origin.y, 16, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 240, 176, 0.92)';
      ctx.beginPath();
      ctx.arc(origin.x, origin.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(18, 26, 20, 0.85)';
      ctx.strokeText('#10 STRIKE', origin.x, origin.y + 18);
      ctx.fillStyle = '#ffe896';
      ctx.fillText('#10 STRIKE', origin.x, origin.y + 18);
      ctx.restore();
    }

    if (isShot) {
      ctx.save();
      ctx.strokeStyle = 'rgba(8, 18, 12, 0.56)';
      ctx.lineWidth = 5.4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ball.trail.forEach((pt, idx) => {
        const gp = vp.toScreen(pt.x, pt.y, 0);
        if (idx === 0) ctx.moveTo(gp.x, gp.y);
        else ctx.lineTo(gp.x, gp.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    for (let i = 1; i < ball.trail.length; i++) {
      const a = ball.trail[i - 1];
      const b = ball.trail[i];
      const frac = i / ball.trail.length;
      const pa = vp.toScreen(a.x, a.y, a.z);
      const pb = vp.toScreen(b.x, b.y, b.z);

      ctx.strokeStyle = isShot
        ? `rgba(255, ${Math.round(182 + frac * 64)}, 76, ${0.22 + frac * 0.78})`
        : `rgba(248, 242, 218, ${0.18 + frac * 0.78})`;
      ctx.lineWidth = isShot ? 3.2 + frac * 10.2 : 2.2 + frac * 5.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Bold high-contrast dark ground shadow + crisp vertical altitude drop-line
  const shadowScale = Math.max(0.68, 1.05 - ball.z * 0.11);
  ctx.fillStyle = 'rgba(6, 15, 9, 0.64)';
  ctx.beginPath();
  ctx.ellipse(groundPt.x, groundPt.y + 4, 13.5 * shadowScale, 6.8 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (ball.z > 0.35 && match.phase === 'play') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 240, 168, 0.88)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(groundPt.x, groundPt.y);
    ctx.lineTo(airPt.x, airPt.y + 10);
    ctx.stroke();
    ctx.setLineDash([]);

    const midY = (groundPt.y + airPt.y) * 0.5;
    ctx.font = '800 11.5px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#fff3b8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(14, 24, 16, 0.85)';
    ctx.strokeText(`${ball.z.toFixed(1)}m`, groundPt.x + 8, midY);
    ctx.fillText(`${ball.z.toFixed(1)}m`, groundPt.x + 8, midY);
    ctx.restore();
  }

  // 3. Shot charge meter arc around ball carrier
  if (match.chargingShot && match.shotCharge > 0.04) {
    ctx.strokeStyle = '#ffcf54';
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(groundPt.x, groundPt.y, 28, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * match.shotCharge);
    ctx.stroke();
  }

  // 4. High-visibility stitched spinning match ball (scales cleanly with altitude!)
  const radius = 9.4 + Math.min(5.8, ball.z * 2.15);
  ctx.save();
  ctx.translate(airPt.x, airPt.y);

  if (ball.z > 0.45 || Math.hypot(ball.vx, ball.vy) > 18) {
    const glow = ctx.createRadialGradient(0, 0, radius * 0.5, 0, 0, radius * 2.3);
    glow.addColorStop(0, 'rgba(255, 232, 140, 0.72)');
    glow.addColorStop(1, 'rgba(255, 224, 126, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  const sphere = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, 1, 0, 0, radius);
  sphere.addColorStop(0, '#ffffff');
  sphere.addColorStop(0.75, '#f6efe0');
  sphere.addColorStop(1, '#c8bba4');
  ctx.fillStyle = sphere;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.rotate(ball.rollAngle);
  ctx.fillStyle = '#1b191e';
  drawPentagon(ctx, 0, 0, radius * 0.43);
  for (let k = 0; k < 5; k++) {
    const ang = (k * Math.PI * 2) / 5;
    drawPentagon(ctx, Math.cos(ang) * radius * 0.88, Math.sin(ang) * radius * 0.88, radius * 0.35);
  }
  ctx.restore();

  ctx.strokeStyle = '#141210';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 5. Crisp peak-altitude & curl callout tag cleanly above unobstructed airborne ball
  if (match.phase === 'play' && ball.kind === 'shot' && ball.z > 0.7 && match.activeShotRecord) {
    const rec = match.activeShotRecord;
    const tag = `${rec.peakZ.toFixed(1)}m ARC · ${rec.curlDeg}° CURL`;
    ctx.save();
    ctx.font = '800 13px "Trebuchet MS", sans-serif';
    const tw = ctx.measureText(tag).width + 20;
    const tx = Math.max(130, Math.min(1110, airPt.x - 10));
    const ty = Math.max(176, airPt.y - 34);
    ctx.fillStyle = 'rgba(20, 17, 14, 0.90)';
    ctx.strokeStyle = '#ffdf6b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(tx - tw * 0.5, ty - 13, tw, 25, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff2be';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, tx, ty - 0.5);
    ctx.restore();
  }
}

function drawPentagon(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI * 0.5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}
