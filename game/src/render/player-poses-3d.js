// CHALKLINE XI V3 — Painterly tapered limb kinematics, stylized heads/hair,
// varied defender/celebration poses, flowing scarves, & sculpted GK dive.

import { dot, poly, shadeHex } from './draw-utils.js';

function limb(ctx, x0, y0, x1, y1, r0, r1, color) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x0 + nx * r0, y0 + ny * r0);
  ctx.lineTo(x1 + nx * r1, y1 + ny * r1);
  ctx.arc(x1, y1, r1, Math.atan2(ny, nx), Math.atan2(-ny, -nx));
  ctx.lineTo(x0 - nx * r0, y0 - ny * r0);
  ctx.arc(x0, y0, r0, Math.atan2(-ny, -nx), Math.atan2(ny, nx));
  ctx.closePath();
  ctx.fill();
}

export function drawHingedLeg(ctx, ox, hipY, swingX, bend, h, skin, sock, shorts, back) {
  const dir = swingX >= 0 ? 1 : -1;
  const kx = ox + swingX * 0.50 + dir * Math.abs(swingX) * 0.14;
  const ky = hipY + h * 0.205 - Math.abs(swingX) * 0.09 - bend * h * 0.04;
  const ax = ox + swingX * 0.92, ay = -h * 0.025 - bend * h * 0.06;
  const rH = Math.max(2.6, h * 0.068), rK = rH * 0.78, rA = rH * 0.56, f = back ? 0.78 : 1.0;

  limb(ctx, ox, hipY, kx, ky, rH, rK * 1.05, shadeHex(shorts, f * 0.94));
  const cx = kx + (ax - kx) * 0.36, cy = ky + (ay - ky) * 0.36;
  limb(ctx, kx, ky, cx, cy, rK * 0.92, rK * 0.80, shadeHex(skin, f));
  limb(ctx, cx, cy, ax, ay, rK * 0.82, rA, shadeHex(sock, f));
  limb(ctx, cx, cy, cx + (ax - kx) * 0.13, cy + (ay - ky) * 0.13, rK * 0.84, rK * 0.82, '#f6f2e8');

  ctx.fillStyle = back ? '#181c24' : '#11141b';
  ctx.beginPath();
  ctx.ellipse(ax + dir * rA * 0.85, ay + 1, rA * 1.75, rA * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,248,224,0.72)';
  ctx.fillRect(ax + dir * rA * 0.2 - rA * 0.5, ay + rA * 0.35, rA * 1.4, Math.max(1.2, rA * 0.3));
}

export function drawSlideOrKneelLegs(ctx, w, hipY, h, p, club, pose) {
  const sock = club.socks || club.primary, rH = Math.max(2.8, h * 0.068);
  if (pose === 'slide') {
    limb(ctx, -w * 0.14, hipY, w * 0.04, hipY + h * 0.17, rH, rH * 0.78, shadeHex(club.shorts, 0.82));
    limb(ctx, w * 0.04, hipY + h * 0.17, -w * 0.36, hipY + h * 0.21, rH * 0.76, rH * 0.55, shadeHex(sock, 0.84));
    limb(ctx, w * 0.12, hipY, w * 0.26, hipY + h * 0.18, rH, rH * 0.80, club.shorts);
    limb(ctx, w * 0.26, hipY + h * 0.18, -w * 0.10, hipY + h * 0.23, rH * 0.76, rH * 0.56, sock);
    dot(ctx, -w * 0.38, hipY + h * 0.21, rH * 0.65, '#14171f');
    dot(ctx, -w * 0.12, hipY + h * 0.23, rH * 0.65, '#14171f');
    for (let i = 0; i < 8; i++) dot(ctx, -w * (0.28 + i * 0.14), hipY + h * (0.21 - (i % 3) * 0.045), 1.8 + (i % 2), i % 2 === 0 ? 'rgba(148,224,128,0.85)' : 'rgba(240,250,232,0.72)');
  } else {
    limb(ctx, -w * 0.16, hipY, -w * 0.28, hipY + h * 0.19, rH, rH * 0.76, shadeHex(club.shorts, 0.85));
    limb(ctx, -w * 0.28, hipY + h * 0.19, -w * 0.08, hipY + h * 0.23, rH * 0.72, rH * 0.54, shadeHex(sock, 0.86));
    limb(ctx, w * 0.14, hipY, w * 0.32, hipY + h * 0.13, rH, rH * 0.78, club.shorts);
    limb(ctx, w * 0.32, hipY + h * 0.13, w * 0.30, hipY + h * 0.23, rH * 0.72, rH * 0.54, sock);
    dot(ctx, w * 0.33, hipY + h * 0.24, rH * 0.65, '#14171f');
  }
}

export function drawHingedArm(ctx, sx, sy, h, p, sleeve, faceDir, back, pose) {
  const sw = Math.sin((p.stridePhase || 0) + (back ? 0 : Math.PI)) * h * 0.14, s = back ? -1 : 1;
  let mx = sx + s * h * 0.06 + sw * 0.44, my = sy + h * 0.12;
  let ex = mx + faceDir * h * 0.08 + sw * 0.44, ey = my + h * 0.08 - Math.abs(sw) * 0.34;
  if (pose === 'lift') { mx = sx + s * h * 0.08; my = sy - h * 0.20; ex = s * h * 0.14; ey = sy - h * 0.48; }
  else if (pose === 'jump') { mx = sx + s * h * 0.12; my = sy - h * 0.13; ex = sx + s * h * 0.17; ey = sy - h * (back ? 0.32 : 0.36); }
  else if (pose === 'roar' || pose === 'arms-wide') { mx = sx + s * h * 0.14; my = sy - h * 0.04; ex = sx + s * h * 0.25; ey = sy - h * 0.14; }
  else if (pose === 'scarf') { mx = sx + s * h * 0.10; my = sy - h * 0.16; ex = sx + s * h * 0.15; ey = sy - h * 0.37; }
  else if (pose === 'fist' || pose === 'slide' || pose === 'kneel') { mx = sx + s * h * 0.11; my = sy + (back ? h * 0.09 : -h * 0.10); ex = sx + s * h * 0.15; ey = sy + (back ? h * 0.14 : -h * 0.29); }
  else if (pose === 'strike') { mx = sx + s * faceDir * h * 0.13; my = sy + h * 0.04; ex = sx + s * faceDir * h * 0.20; ey = sy + (back ? -h * 0.05 : h * 0.13); }
  else if (pose === 'despair') { mx = sx + s * h * 0.11; my = sy - h * 0.05; ex = s * h * 0.05; ey = sy - h * 0.17; }
  else if (pose === 'hips') { mx = sx + s * h * 0.11; my = sy + h * 0.11; ex = sx * 0.72; ey = sy + h * 0.23; }
  else if (pose === 'knees') { mx = sx + s * h * 0.04; my = sy + h * 0.15; ex = sx * 0.65; ey = sy + h * 0.30; }
  else if (pose === 'turn-back') { mx = sx + s * h * 0.07; my = sy + h * 0.11; ex = sx + (back ? -h * 0.04 : h * 0.14); ey = sy + h * (back ? 0.22 : 0.04); }

  const rS = Math.max(2.0, h * 0.054), f = back ? 0.82 : 1.0;
  limb(ctx, sx, sy, mx, my, rS, rS * 0.80, shadeHex(sleeve, f));
  limb(ctx, mx, my, ex, ey, rS * 0.74, rS * 0.56, shadeHex(p.skin, f));
  if (p.role === 'GK') {
    ctx.fillStyle = '#f2f7f4';
    ctx.beginPath();
    ctx.ellipse(ex, ey, rS * 0.92, rS * 0.72, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,36,26,0.65)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

export function drawFlowingScarf(ctx, sx, sy, span, h) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#d93626';
  ctx.lineWidth = Math.max(4.5, h * 0.068);
  ctx.beginPath();
  ctx.moveTo(-span, sy);
  ctx.quadraticCurveTo(0, sy + h * 0.055, span, sy);
  ctx.stroke();
  ctx.strokeStyle = '#ffe58f';
  ctx.lineWidth = Math.max(2.8, h * 0.040);
  ctx.setLineDash([h * 0.07, h * 0.06]);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const dir of [-1, 1]) {
    ctx.strokeStyle = '#d93626';
    ctx.lineWidth = Math.max(3.6, h * 0.052);
    ctx.beginPath();
    ctx.moveTo(dir * span, sy);
    ctx.quadraticCurveTo(dir * (span + h * 0.05), sy + h * 0.10, dir * (span + h * 0.02), sy + h * 0.19);
    ctx.stroke();
    dot(ctx, dir * (span + h * 0.02), sy + h * 0.20, Math.max(1.8, h * 0.022), '#ffe58f');
  }
  ctx.restore();
}

export function drawSculptedHead(ctx, hy, hr, p, faceDir, pose) {
  ctx.fillStyle = shadeHex(p.skin, 0.82);
  ctx.fillRect(-hr * 0.34, hy + hr * 0.60, hr * 0.68, hr * 0.50);
  const fg = ctx.createRadialGradient(-hr * 0.28, hy - hr * 0.22, hr * 0.12, 0, hy, hr * 1.15);
  fg.addColorStop(0, shadeHex(p.skin, 1.06));
  fg.addColorStop(0.65, p.skin);
  fg.addColorStop(1, shadeHex(p.skin, 0.74));
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.ellipse(0, hy, hr * 0.90, hr * 1.03, 0, 0, Math.PI * 2);
  ctx.fill();

  if (hr >= 5.8) {
    const ex = faceDir * hr * 0.16;
    ctx.fillStyle = 'rgba(42,24,18,0.28)';
    ctx.beginPath();
    ctx.ellipse(ex, hy - hr * 0.06, hr * 0.52, hr * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    if (['slide','roar','lift','jump','fist','arms-wide','scarf','kneel'].includes(pose)) {
      // Warm joyful arched grin + subtle celebratory smile highlight!
      ctx.strokeStyle = 'rgba(255,248,236,0.88)';
      ctx.lineWidth = Math.max(1.3, hr * 0.14);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, hy + hr * 0.24, hr * 0.26, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }

  const st = p.hairStyle || 'fade';
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  if (st === 'curly') {
    for (let i = -2; i <= 2; i++) { ctx.moveTo(i * hr * 0.32 + hr * 0.34, hy - hr * 0.72 + Math.abs(i) * hr * 0.11); ctx.arc(i * hr * 0.32, hy - hr * 0.72 + Math.abs(i) * hr * 0.11, hr * 0.36, 0, Math.PI * 2); }
  } else if (st === 'swept') {
    ctx.moveTo(-hr * 0.90, hy - hr * 0.20);
    ctx.quadraticCurveTo(-hr * 0.62, hy - hr * 1.22, hr * 0.28, hy - hr * 1.14);
    ctx.quadraticCurveTo(hr * 0.98, hy - hr * 0.88, hr * 0.86, hy - hr * 0.24);
    ctx.quadraticCurveTo(0, hy - hr * 0.60, -hr * 0.90, hy - hr * 0.20);
  } else if (st === 'buzz') {
    ctx.arc(0, hy - hr * 0.14, hr * 0.89, Math.PI * 1.08, Math.PI * 1.92);
    ctx.quadraticCurveTo(0, hy - hr * 0.50, -hr * 0.86, hy - hr * 0.32);
  } else {
    ctx.moveTo(-hr * 0.86, hy - hr * 0.30);
    ctx.quadraticCurveTo(-hr * 0.74, hy - hr * 1.10, 0, hy - hr * 1.12);
    ctx.quadraticCurveTo(hr * 0.82, hy - hr * 1.08, hr * 0.86, hy - hr * 0.30);
    ctx.quadraticCurveTo(0, hy - hr * 0.58, -hr * 0.86, hy - hr * 0.30);
  }
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,242,206,0.30)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, hy - hr * 0.22, hr * 0.82, Math.PI * 1.18, Math.PI * 1.72);
  ctx.stroke();
}

export function drawKeeperDive(ctx, fx, fy, h, club, p) {
  const len = h * 0.96, col = p.team === 1 ? '#a8e828' : club.gkPrimary;
  ctx.save();
  ctx.translate(fx, fy - (p.slumped ? h * 0.12 : h * 0.42));
  ctx.rotate(p.slumped ? 0.05 : -0.32 * ((p.diveDir || -1) < 0 ? 1 : -1));
  limb(ctx, -len * 0.06, -h * 0.04, -len * 0.34, -h * 0.08, h * 0.072, h * 0.052, '#142419');
  limb(ctx, -len * 0.34, -h * 0.08, -len * 0.56, -h * 0.03, h * 0.050, h * 0.036, col);
  limb(ctx, -len * 0.04, h * 0.05, -len * 0.30, h * 0.11, h * 0.068, h * 0.048, '#1b3022');
  limb(ctx, -len * 0.30, h * 0.11, -len * 0.50, h * 0.14, h * 0.048, h * 0.035, shadeHex(col, 0.82));

  const tg = ctx.createLinearGradient(0, -h * 0.15, 0, h * 0.15);
  tg.addColorStop(0, '#d8ff66');
  tg.addColorStop(0.55, col);
  tg.addColorStop(1, '#5d8e12');
  poly(ctx, [{ x: -len * 0.10, y: -h * 0.10 }, { x: len * 0.30, y: -h * 0.14 }, { x: len * 0.33, y: h * 0.14 }, { x: -len * 0.10, y: h * 0.10 }], tg, 'rgba(12,24,16,0.45)', 1.2);
  poly(ctx, [{ x: len * 0.12, y: -h * 0.12 }, { x: len * 0.22, y: 0 }, { x: len * 0.12, y: h * 0.12 }, { x: len * 0.06, y: h * 0.11 }, { x: len * 0.14, y: 0 }, { x: len * 0.06, y: -h * 0.11 }], 'rgba(18,36,22,0.36)');

  limb(ctx, len * 0.26, -h * 0.09, len * 0.62, -h * 0.17, h * 0.050, h * 0.034, col);
  limb(ctx, len * 0.26, h * 0.08, len * 0.58, -h * 0.01, h * 0.048, h * 0.032, shadeHex(col, 0.86));
  for (const [gx, gy] of [[len * 0.65, -h * 0.18], [len * 0.61, -h * 0.01]]) {
    ctx.fillStyle = '#f8fbf9';
    ctx.beginPath();
    ctx.ellipse(gx, gy, h * 0.066, h * 0.042, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#182b1e';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  dot(ctx, len * 0.38, -h * 0.01, h * 0.096, p.skin);
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.arc(len * 0.36, -h * 0.04, h * 0.090, Math.PI * 0.92, Math.PI * 2.02);
  ctx.fill();
  ctx.restore();
}
