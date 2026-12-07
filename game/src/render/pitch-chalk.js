// Pitch viewport projection, golden-hour mowed turf stripes, diagonal corner floodlight
// beams, crisp bone-chalk area markings, corner flags, and vintage touchline boards.

import { PITCH } from '../sim/ball-flight.js';

export function getPitchViewport() {
  const x = 112;
  const y = 150;
  const w = 1056;
  const h = 528;
  return {
    x,
    y,
    w,
    h,
    sx: w / PITCH.w,
    sy: h / PITCH.h,
    toScreen(wx, wy, wz = 0) {
      return {
        x: x + (wx / PITCH.w) * w,
        y: y + (wy / PITCH.h) * h - wz * 20.5,
      };
    },
    toWorld(px, py) {
      return {
        x: ((px - x) / w) * PITCH.w,
        y: ((py - y) / h) * PITCH.h,
      };
    },
  };
}

export function drawPitchAndChalk(ctx, match, vp) {
  ctx.fillStyle = '#25211e';
  ctx.fillRect(vp.x - 36, vp.y - 20, vp.w + 72, vp.h + 40);

  ctx.fillStyle = '#1f4a2c';
  ctx.fillRect(vp.x - 14, vp.y - 10, vp.w + 28, vp.h + 20);

  // 12 vertical mowed emerald-and-sage grass stripes
  const stripes = 12;
  const stripeW = vp.w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2c6f3d' : '#378248';
    ctx.fillRect(vp.x + i * stripeW, vp.y, stripeW + 0.6, vp.h);
  }

  // Subtle horizontal cross-cut mow sheen
  ctx.fillStyle = 'rgba(255, 240, 200, 0.036)';
  for (let r = 0; r < 6; r += 2) {
    ctx.fillRect(vp.x, vp.y + (r * vp.h) / 6, vp.w, vp.h / 6);
  }

  // Warm late-afternoon golden-hour sun-wash + 4 diagonal corner floodlight beams!
  const sunWash = ctx.createRadialGradient(
    vp.x + vp.w * 0.74,
    vp.y + vp.h * 0.28,
    50,
    vp.x + vp.w * 0.56,
    vp.y + vp.h * 0.5,
    vp.w * 0.8,
  );
  sunWash.addColorStop(0, 'rgba(255, 218, 134, 0.24)');
  sunWash.addColorStop(0.5, 'rgba(255, 198, 118, 0.08)');
  sunWash.addColorStop(1, 'rgba(14, 24, 20, 0.30)');
  ctx.fillStyle = sunWash;
  ctx.fillRect(vp.x, vp.y, vp.w, vp.h);

  drawFloodlightBeams(ctx, vp, match.phase === 'goal' ? 1.45 : 1.0);

  // Subtle goal-mouth turf wear patina
  drawGoalWear(ctx, vp, 0);
  drawGoalWear(ctx, vp, PITCH.w);

  if (match.lineExposed) {
    const gapGrad = ctx.createLinearGradient(vp.x, 0, vp.x + vp.w * 0.34, 0);
    gapGrad.addColorStop(0, 'rgba(220, 56, 44, 0.24)');
    gapGrad.addColorStop(1, 'rgba(220, 56, 44, 0)');
    ctx.fillStyle = gapGrad;
    ctx.fillRect(vp.x, vp.y, vp.w * 0.34, vp.h);
  }

  // Crisp bone-cream chalk markings
  ctx.save();
  ctx.strokeStyle = 'rgba(250, 244, 226, 0.92)';
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.strokeRect(vp.x, vp.y, vp.w, vp.h);

  const midX = vp.x + vp.w * 0.5;
  ctx.beginPath();
  ctx.moveTo(midX, vp.y);
  ctx.lineTo(midX, vp.y + vp.h);
  ctx.stroke();

  const cY = vp.y + vp.h * 0.5;
  ctx.beginPath();
  ctx.ellipse(midX, cY, PITCH.centerR * vp.sx, PITCH.centerR * vp.sy, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(250, 244, 226, 0.96)';
  ctx.beginPath();
  ctx.arc(midX, cY, 4.4, 0, Math.PI * 2);
  ctx.fill();

  drawPenaltyArea(ctx, vp, true);
  drawPenaltyArea(ctx, vp, false);

  const cr = 18;
  drawCornerArc(ctx, vp.x, vp.y, cr, 0, Math.PI * 0.5);
  drawCornerArc(ctx, vp.x + vp.w, vp.y, cr, Math.PI * 0.5, Math.PI);
  drawCornerArc(ctx, vp.x + vp.w, vp.y + vp.h, cr, Math.PI, Math.PI * 1.5);
  drawCornerArc(ctx, vp.x, vp.y + vp.h, cr, Math.PI * 1.5, Math.PI * 2);

  drawCornerFlag(ctx, vp.x, vp.y, '#d93829', match.time);
  drawCornerFlag(ctx, vp.x, vp.y + vp.h, '#d93829', match.time + 1.2);
  drawCornerFlag(ctx, vp.x + vp.w, vp.y, '#e8ba48', match.time + 0.6);
  drawCornerFlag(ctx, vp.x + vp.w, vp.y + vp.h, '#e8ba48', match.time + 2.1);

  drawTouchlineBoards(ctx, vp);
  ctx.restore();
}

function drawFloodlightBeams(ctx, vp, boost) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(vp.x, vp.y, vp.w, vp.h);
  ctx.clip();

  const beams = [
    [vp.x - 40, vp.y - 40, vp.x + vp.w * 0.42, vp.y + vp.h * 0.72, 0.08 * boost],
    [vp.x + vp.w + 40, vp.y - 40, vp.x + vp.w * 0.62, vp.y + vp.h * 0.68, 0.13 * boost],
    [vp.x + vp.w + 40, vp.y + vp.h + 40, vp.x + vp.w * 0.68, vp.y + vp.h * 0.34, 0.09 * boost],
  ];
  for (const [x0, y0, x1, y1, alpha] of beams) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, `rgba(255, 232, 166, ${Math.min(0.24, alpha)})`);
    g.addColorStop(1, 'rgba(255, 224, 148, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1 - 110, y1);
    ctx.lineTo(x1 + 110, y1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawGoalWear(ctx, vp, gx) {
  const pt = vp.toScreen(gx, PITCH.h * 0.5);
  const g = ctx.createRadialGradient(pt.x, pt.y, 4, pt.x, pt.y, 68);
  g.addColorStop(0, 'rgba(136, 114, 76, 0.24)');
  g.addColorStop(1, 'rgba(136, 114, 76, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(pt.x, pt.y, 68, 0, Math.PI * 2);
  ctx.fill();
}

function drawPenaltyArea(ctx, vp, isLeft) {
  const penW = PITCH.penDepth * vp.sx;
  const penH = PITCH.penHalfW * 2 * vp.sy;
  const penY = vp.y + (vp.h - penH) * 0.5;
  const penX = isLeft ? vp.x : vp.x + vp.w - penW;
  ctx.strokeRect(penX, penY, penW, penH);

  const sixW = PITCH.sixDepth * vp.sx;
  const sixH = PITCH.sixHalfW * 2 * vp.sy;
  const sixY = vp.y + (vp.h - sixH) * 0.5;
  const sixX = isLeft ? vp.x : vp.x + vp.w - sixW;
  ctx.strokeRect(sixX, sixY, sixW, sixH);

  const spotX = isLeft ? vp.x + 11 * vp.sx : vp.x + vp.w - 11 * vp.sx;
  const spotY = vp.y + vp.h * 0.5;
  ctx.beginPath();
  ctx.arc(spotX, spotY, 3.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  const arcR = 9.15 * vp.sx;
  if (isLeft) ctx.arc(spotX, spotY, arcR, -0.66, 0.66);
  else ctx.arc(spotX, spotY, arcR, Math.PI - 0.66, Math.PI + 0.66);
  ctx.stroke();
}

function drawCornerArc(ctx, cx, cy, r, a0, a1) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, a0, a1);
  ctx.stroke();
}

function drawCornerFlag(ctx, x, y, color, t) {
  const wave = Math.sin(t * 5.2) * 3;
  ctx.strokeStyle = '#f6eedc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 16);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - 16);
  ctx.lineTo(x + 11, y - 13 + wave * 0.4);
  ctx.lineTo(x, y - 9);
  ctx.closePath();
  ctx.fill();
}

function drawTouchlineBoards(ctx, vp) {
  const boards = [
    { txt: 'CHALKLINE PARK', bg: '#2c221d', fg: '#f4d38c' },
    { txt: 'VALE ATHLETIC', bg: '#8a231c', fg: '#f6ebd4' },
    { txt: 'CHALKLINE CUP FINAL', bg: '#1e2c3d', fg: '#f4d38c' },
    { txt: 'HARBOR UNITED', bg: '#183466', fg: '#e8ba48' },
    { txt: 'EST. 1898', bg: '#2c221d', fg: '#f6ebd4' },
  ];
  const bw = vp.w / boards.length;
  ctx.font = '700 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  boards.forEach((b, i) => {
    const bx = vp.x + i * bw;
    ctx.fillStyle = b.bg;
    ctx.fillRect(bx + 2, vp.y - 16, bw - 4, 12);
    ctx.strokeStyle = 'rgba(246, 235, 212, 0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 2, vp.y - 16, bw - 4, 12);
    ctx.fillStyle = b.fg;
    ctx.fillText(b.txt, bx + bw * 0.5, vp.y - 10);
  });
}
