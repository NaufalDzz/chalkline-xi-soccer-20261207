// Atmospheric weather & stadium ceremony FX: layered slanting rain sheets + crisp turf
// water spray, golden-hour light motes, confetti, podium base, & hand-gripped Golden Cup.

import { PITCH } from '../sim/ball-flight.js';
import { projectPoint } from './camera-3d.js';

export function drawTrophyPodiumBase3D(ctx, match, cam) {
  if (!match.trophyLift) return;
  const cx = PITCH.w * 0.5;
  const cy = PITCH.h * 0.5;

  const pFL = projectPoint(cx - 5.4, cy + 2.0, 0, cam);
  const pFR = projectPoint(cx + 5.4, cy + 2.0, 0, cam);
  const topL = projectPoint(cx - 5.0, cy - 1.4, 0.92, cam);
  const topR = projectPoint(cx + 5.0, cy - 1.4, 0.92, cam);
  const topFR = projectPoint(cx + 5.4, cy + 2.0, 0.92, cam);
  const topFL = projectPoint(cx - 5.4, cy + 2.0, 0.92, cam);

  ctx.save();
  ctx.fillStyle = 'rgba(10, 22, 12, 0.36)';
  ctx.beginPath();
  ctx.ellipse((pFL.x + pFR.x) * 0.5, (pFL.y + pFR.y) * 0.5 + 8, (pFR.x - pFL.x) * 0.58, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  const frontGrad = ctx.createLinearGradient(topFL.x, topFL.y, pFL.x, pFL.y);
  frontGrad.addColorStop(0, '#2a3752');
  frontGrad.addColorStop(1, '#121928');
  ctx.fillStyle = frontGrad;
  ctx.beginPath();
  ctx.moveTo(topFL.x, topFL.y);
  ctx.lineTo(topFR.x, topFR.y);
  ctx.lineTo(pFR.x, pFR.y);
  ctx.lineTo(pFL.x, pFL.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f5c449';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.fillStyle = '#c92e20';
  ctx.beginPath();
  ctx.moveTo(topL.x, topL.y);
  ctx.lineTo(topR.x, topR.y);
  ctx.lineTo(topFR.x, topFR.y);
  ctx.lineTo(topFL.x, topFL.y);
  ctx.closePath();
  ctx.fill();

  const midX = (topFL.x + topFR.x) * 0.5;
  const midY = (topFL.y + pFL.y) * 0.5;
  ctx.fillStyle = '#ffe596';
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CONTINENTAL CUP CHAMPIONS · VALE ATHLETIC', midX, midY);
  ctx.restore();
}

export function drawHoistedCup3D(ctx, match, cam) {
  if (!match.trophyLift) return;
  // Anchor trophy base DIRECTLY inside Captain #10's raised hands!
  const captain = match.players.find((p) => p.id === 'h-7');
  const cx = captain ? captain.x : PITCH.w * 0.5;
  const cy = captain ? captain.y : PITCH.h * 0.5;
  const z0 = captain ? captain.zOffset || 0 : 0.92;
  const foot = projectPoint(cx, cy, z0, cam);
  const head = projectPoint(cx, cy, z0 + 3.45, cam);
  const h = Math.max(32, Math.min(136, foot.y - head.y));

  // Position cup base cleanly above Captain #10's hair while raised hands grip base/handles
  const x = foot.x;
  const handY = foot.y - h * 1.13;
  const s = h * 0.50;
  const y = handY - s * 0.36;

  ctx.save();
  const glow = ctx.createRadialGradient(x, y - s * 0.15, s * 0.1, x, y - s * 0.15, s * 1.55);
  glow.addColorStop(0, 'rgba(255, 250, 206, 0.92)');
  glow.addColorStop(0.45, 'rgba(255, 212, 76, 0.42)');
  glow.addColorStop(1, 'rgba(255, 208, 72, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y - s * 0.15, s * 1.55, 0, Math.PI * 2);
  ctx.fill();

  const gold = ctx.createLinearGradient(x - s * 0.5, y - s * 0.6, x + s * 0.5, y + s * 0.4);
  gold.addColorStop(0, '#fff4ba');
  gold.addColorStop(0.45, '#f5c036');
  gold.addColorStop(1, '#b87614');

  ctx.strokeStyle = '#f8cc4e';
  ctx.lineWidth = Math.max(3, s * 0.11);
  ctx.beginPath();
  ctx.arc(x - s * 0.46, y - s * 0.28, s * 0.24, Math.PI * 0.45, Math.PI * 1.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + s * 0.46, y - s * 0.28, s * 0.24, -Math.PI * 0.55, Math.PI * 0.55);
  ctx.stroke();

  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.48, y - s * 0.62);
  ctx.lineTo(x + s * 0.48, y - s * 0.62);
  ctx.quadraticCurveTo(x + s * 0.42, y + s * 0.04, x + s * 0.14, y + s * 0.12);
  ctx.lineTo(x - s * 0.14, y + s * 0.12);
  ctx.quadraticCurveTo(x - s * 0.42, y + s * 0.04, x - s * 0.48, y - s * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7d4d08';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = gold;
  ctx.fillRect(x - s * 0.10, y + s * 0.10, s * 0.20, s * 0.26);
  ctx.fillStyle = '#241a14';
  ctx.beginPath();
  ctx.roundRect(x - s * 0.30, y + s * 0.34, s * 0.60, s * 0.14, 4);
  ctx.fill();

  // Captain's gripping hands wrapping around the Cup base/handles!
  ctx.fillStyle = captain ? captain.skin : '#edd1b5';
  ctx.beginPath();
  ctx.arc(x - s * 0.34, handY, s * 0.11, 0, Math.PI * 2);
  ctx.arc(x + s * 0.34, handY, s * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWeatherAndConfettiFX(ctx, match, cam, width, height) {
  const weather = match.stadium.weather;
  const t = match.time || 0;

  if (weather === 'rain') {
    ctx.save();
    // Layered slanting floodlit rain sheets (boosted contrast inside floodlight beams)
    for (const [count, alpha, lw, baseLen] of [[200, 0.30, 1.15, 20], [150, 0.56, 1.75, 30]]) {
      ctx.strokeStyle = `rgba(218, 240, 255, ${alpha})`;
      ctx.lineWidth = lw;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const rx = ((i * 113 + t * 260) % (width + 160)) - 80;
        const ry = ((i * 79 + t * 920) % (height + 120)) - 60;
        const len = baseLen + (i % 14);
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - len * 0.30, ry + len);
      }
      ctx.stroke();
    }

    // Crisp micro water spray around the ball & sprinting boots in rain!
    if (match.ball && cam) {
      const bp = projectPoint(match.ball.x, match.ball.y, 0.05, cam);
      if (bp.visible) {
        ctx.fillStyle = 'rgba(220, 244, 255, 0.68)';
        for (let k = 0; k < 10; k++) {
          const ang = -Math.PI * 0.85 + k * 0.26;
          const dist = 6 + (k % 4) * 5;
          ctx.beginPath();
          ctx.arc(bp.x + Math.cos(ang) * dist, bp.y + Math.sin(ang) * dist * 0.55 - 2, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  if (weather === 'twilight') {
    ctx.save();
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = 'rgba(255, 224, 152, 0.24)';
      ctx.beginPath();
      ctx.arc((i * 149 + t * 18) % width, 70 + ((i * 61) % 340), 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (match.confetti && match.confetti.length > 0) {
    ctx.save();
    for (const c of match.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
      ctx.restore();
    }
    ctx.restore();
  }
}
