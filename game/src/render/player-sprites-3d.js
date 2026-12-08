// Athletic 2.5D broadcast footballers (11v11), depth-sorted back-to-front.
// Broader silhouettes, sunset rim-light, +35% diving neon-lime keeper,
// varied celebration poses (lift/fist/kneel/scarf/slide/despair), & under-boot rings.

import { projectPoint } from './camera-3d.js';

export function drawPlayers3D(ctx, match, cam) {
  const list = match.players
    .map((p) => {
      const z0 = p.zOffset || 0;
      return { p, foot: projectPoint(p.x, p.y, z0, cam), head: projectPoint(p.x, p.y, z0 + 3.45, cam) };
    })
    .filter((i) => i.foot.visible && i.foot.x > -90 && i.foot.x < 1370 && i.foot.y > -40 && i.foot.y < 860)
    .sort((a, b) => b.foot.depth - a.foot.depth);
  for (const item of list) drawPlayer(ctx, match, item.p, item.foot, item.head);
}

function drawPlayer(ctx, match, p, foot, head) {
  const club = p.team === 0 ? match.homeClub : match.awayClub;
  const h = Math.max(32, Math.min(136, foot.y - head.y));
  const w = h * 0.49;
  const isCtrl = p.id === match.controlledId;
  const speed = Math.hypot(p.vx || 0, p.vy || 0);
  const faceDir = Math.cos(p.facing || 0) >= 0 ? 1 : -1;
  const pose = p.pose || (p.celebrating ? 'cheer' : 'run');

  ctx.save();
  ctx.fillStyle = `rgba(6, 14, 8, ${(match.stadium.shadowAlpha || 0.36) + 0.08})`;
  ctx.beginPath();
  ctx.ellipse(foot.x + h * 0.07, foot.y + h * 0.02, w * 0.80, w * 0.30, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isCtrl || p.id === match.highlightedTargetId || p.isPressing) drawRing(ctx, foot.x, foot.y, w, p, isCtrl);
  if (p.role === 'GK' && (p.diveTimer > 0 || p.slumped)) {
    drawKeeperDive(ctx, foot.x, foot.y, h * (p.slumped ? 1.08 : 1.34), club, p);
    ctx.restore();
    return;
  }

  const stride = speed > 0.6 ? Math.sin(p.stridePhase || 0) : 0;
  const lean = pose === 'slide' ? -0.18 : pose === 'despair' ? 0.16 : p.kickAnim > 0 ? faceDir * 0.18 : speed > 1.5 ? faceDir * 0.10 : 0;
  ctx.translate(foot.x, foot.y - Math.abs(stride) * h * 0.03 + (pose === 'kneel' || pose === 'slide' ? h * 0.16 : 0));

  const hipY = -h * 0.40;
  if (pose === 'kneel' || pose === 'slide') {
    const lw = Math.max(3, h * 0.115);
    ctx.lineCap = 'round';
    strokeLn(ctx, -w * 0.16, hipY, -w * 0.34, hipY + h * 0.22, club.shorts, lw * 1.1);
    strokeLn(ctx, -w * 0.34, hipY + h * 0.22, pose === 'slide' ? -w * 0.68 : -w * 0.12, hipY + h * 0.24, club.socks || club.primary, lw * 0.9);
    strokeLn(ctx, w * 0.16, hipY, w * 0.36, hipY + h * 0.22, p.skin, lw * 0.95);
    strokeLn(ctx, w * 0.36, hipY + h * 0.22, pose === 'slide' ? w * 0.10 : w * 0.42, hipY + h * 0.24, club.socks || club.primary, lw * 0.9);
  } else {
    drawLeg(ctx, -w * 0.15, hipY, -stride * h * 0.24, h, p.skin, club.socks || club.primary, club.shorts, true);
    drawLeg(ctx, w * 0.15, hipY, p.kickAnim > 0 ? faceDir * h * 0.30 : stride * h * 0.24, h, p.skin, club.socks || club.primary, club.shorts, false);
  }

  ctx.fillStyle = p.role === 'GK' ? club.gkSecondary : club.shorts;
  ctx.beginPath();
  ctx.roundRect(-w * 0.35, hipY - h * 0.06, w * 0.70, h * 0.18, Math.max(2, w * 0.12));
  ctx.fill();

  ctx.save();
  ctx.translate(0, hipY - h * 0.03);
  ctx.rotate(lean);

  const tw = w * 0.78;
  const th = h * 0.36;
  const pri = p.role === 'GK' ? (p.team === 1 ? '#b8f230' : club.gkPrimary) : club.primary;
  const sec = p.role === 'GK' ? '#132418' : club.secondary;

  drawArm(ctx, -tw * 0.48, -th * 0.78, h, p, pri, faceDir, true, pose);
  ctx.fillStyle = pri;
  ctx.beginPath();
  ctx.moveTo(-tw * 0.43, 0);
  ctx.lineTo(-tw * 0.56, -th * 0.88);
  ctx.quadraticCurveTo(0, -th * 1.05, tw * 0.56, -th * 0.88);
  ctx.lineTo(tw * 0.43, 0);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();
  if (p.role !== 'GK') {
    if (club.pattern === 'hoops') {
      ctx.fillStyle = sec;
      ctx.fillRect(-tw, -th * 0.74, tw * 2, th * 0.26);
      ctx.fillRect(-tw, -th * 0.30, tw * 2, th * 0.22);
    } else if (club.pattern === 'sash') {
      strokeLn(ctx, -tw * 0.62, -th * 0.96, tw * 0.62, th * 0.05, sec, tw * 0.28);
    } else {
      ctx.fillStyle = sec;
      ctx.fillRect(-tw * 0.16, -th, tw * 0.32, th * 1.1);
    }
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(14, 16, 22, 0.62)';
  ctx.lineWidth = Math.max(1.1, h * 0.025);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 240, 198, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-tw * 0.48, -th * 0.86);
  ctx.quadraticCurveTo(0, -th * 1.04, tw * 0.48, -th * 0.86);
  ctx.stroke();

  if (h >= 30) {
    const ns = Math.max(9, Math.min(19, Math.round(h * 0.22)));
    ctx.font = `900 ${ns}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(2.2, ns * 0.24);
    ctx.strokeStyle = 'rgba(12, 14, 20, 0.88)';
    ctx.strokeText(String(p.num), 0, -th * 0.46);
    ctx.fillStyle = '#fffaf0';
    ctx.fillText(String(p.num), 0, -th * 0.46);
  }

  drawArm(ctx, tw * 0.48, -th * 0.78, h, p, pri, faceDir, false, pose);

  if (pose === 'scarf') {
    const sy = -th * 0.78 - h * 0.27;
    const span = tw * 0.48 + h * 0.15;
    strokeLn(ctx, -span, sy, span, sy, '#e03c2b', Math.max(4, h * 0.075));
    ctx.setLineDash([h * 0.08, h * 0.06]);
    strokeLn(ctx, -span + 2, sy, span - 2, sy, '#ffe794', Math.max(3, h * 0.055));
    ctx.setLineDash([]);
  }

  const hr = h * 0.115;
  const hy = -th - hr * 0.95;
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.arc(0, hy, hr, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(18, 16, 16, 0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.arc(-faceDir * hr * 0.08, hy - hr * 0.22, hr * 0.98, Math.PI * 0.95, Math.PI * 2.15);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawLeg(ctx, ox, hipY, swingX, h, skin, sock, shorts, isBack) {
  const kx = ox + swingX * 0.50;
  const ky = hipY + h * 0.20;
  const ax = ox + swingX;
  const ay = -h * 0.03;
  const lw = Math.max(2.8, h * 0.115);
  ctx.lineCap = 'round';
  strokeLn(ctx, ox, hipY, kx, ky - h * 0.04, isBack ? '#1c1e22' : shorts, lw * 1.15);
  strokeLn(ctx, kx, ky - h * 0.05, kx + (ax - kx) * 0.3, ky + (ay - ky) * 0.25, skin, lw * 0.92);
  strokeLn(ctx, kx + (ax - kx) * 0.25, ky + (ay - ky) * 0.2, ax, ay, sock, lw * 0.9);
  ctx.fillStyle = '#15171c';
  ctx.beginPath();
  ctx.ellipse(ax + (swingX >= 0 ? lw * 0.35 : -lw * 0.2), ay + 1, lw * 0.74, lw * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawArm(ctx, sx, sy, h, p, sleeve, faceDir, isBack, pose) {
  const swing = Math.sin((p.stridePhase || 0) + (isBack ? 0 : Math.PI)) * h * 0.13;
  let ex = sx + (isBack ? -swing : swing) * 0.9 + faceDir * h * 0.05;
  let ey = sy + h * 0.20;
  if (pose === 'lift') {
    ex = isBack ? -h * 0.15 : h * 0.15;
    ey = sy - h * 0.44;
  } else if (pose === 'scarf' || pose === 'cheer') {
    ex = sx + (isBack ? -h * 0.15 : h * 0.15);
    ey = sy - h * 0.27;
  } else if (pose === 'fist' || pose === 'slide' || pose === 'kneel') {
    ex = sx + (isBack ? -h * 0.10 : h * 0.14);
    ey = sy + (isBack ? h * 0.12 : -h * 0.28);
  } else if (pose === 'despair') {
    ex = sx + (isBack ? h * 0.05 : -h * 0.05);
    ey = sy + h * 0.24;
  }
  const aw = Math.max(2.4, h * 0.092);
  ctx.lineCap = 'round';
  strokeLn(ctx, sx, sy, (sx + ex) * 0.5, (sy + ey) * 0.5, sleeve, aw * 1.05);
  strokeLn(ctx, (sx + ex) * 0.5, (sy + ey) * 0.5, ex, ey, p.skin, aw * 0.85);
  if (p.role === 'GK') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex, ey, aw * 0.82, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKeeperDive(ctx, fx, fy, h, club, p) {
  const len = h * 0.94;
  const col = p.team === 1 ? '#b8f230' : club.gkPrimary;
  ctx.save();
  ctx.translate(fx, fy - (p.slumped ? h * 0.10 : h * 0.36));
  ctx.rotate(p.slumped ? 0.04 : -0.34 * ((p.diveDir || -1) < 0 ? 1 : -1));
  ctx.lineCap = 'round';
  strokeLn(ctx, -len * 0.44, 0, 0, 0, '#142419', h * 0.13);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.roundRect(-len * 0.12, -h * 0.14, len * 0.45, h * 0.28, h * 0.09);
  ctx.fill();
  ctx.strokeStyle = 'rgba(12, 22, 16, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  strokeLn(ctx, len * 0.27, -h * 0.07, len * 0.66, -h * 0.18, col, h * 0.10);
  strokeLn(ctx, len * 0.27, h * 0.07, len * 0.62, h * 0.02, col, h * 0.10);
  fillDot(ctx, len * 0.68, -h * 0.18, h * 0.088, '#ffffff');
  fillDot(ctx, len * 0.64, h * 0.02, h * 0.082, '#ffffff');
  fillDot(ctx, len * 0.37, -h * 0.01, h * 0.105, p.skin);
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.arc(len * 0.36, -h * 0.05, h * 0.095, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRing(ctx, fx, fy, w, p, isCtrl) {
  ctx.save();
  ctx.strokeStyle = p.isPressing ? 'rgba(255,92,72,0.92)' : isCtrl ? 'rgba(255,220,96,0.96)' : 'rgba(130,240,175,0.82)';
  ctx.lineWidth = isCtrl ? 2.6 : 1.9;
  ctx.beginPath();
  ctx.ellipse(fx, fy + 1, w * 0.85, w * 0.34, 0, 0, Math.PI * 2);
  ctx.stroke();
  const f = Math.max(0.08, Math.min(1, (p.stamina || 80) / 100));
  ctx.strokeStyle = f < 0.35 ? '#ff5247' : f < 0.62 ? '#f5be48' : '#4be388';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(fx, fy + 1, w * 0.85 + 3.5, w * 0.34 + 1.5, 0, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * f);
  ctx.stroke();
  ctx.restore();
}

function fillDot(ctx, x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function strokeLn(ctx, x0, y0, x1, y1, color, lw) { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
